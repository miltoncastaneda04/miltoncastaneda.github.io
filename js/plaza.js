/* La plaza al final de la calle: se camina con flechas o WASD (o tocando en el celular).
   Cada ciudad trae su mapa (plaza-jalisco.js, plaza-gouda.js). La hora es la real de esa
   ciudad, calculada con la altura del sol, y el clima viene de Open-Meteo cuando hay red. */

{
  const MC = window.MC;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const section = document.getElementById('plaza');
  if (!section) throw new Error('sin plaza');
  const cv = document.getElementById('plaza-canvas');
  const g = cv.getContext('2d');
  const dark = document.createElement('canvas');
  const dg = dark.getContext('2d');
  const $ = (sel) => section.querySelector(sel);
  const ui = {
    title: $('.pz-title'), info: $('.pz-info'), found: $('.pz-found'), bag: $('.pz-bag'),
    start: $('.pz-start'), dialog: $('.pz-dialog'), who: $('.pz-who'), text: $('.pz-text'), tr: $('.pz-tr'),
    card: $('.pz-card'), cardTitle: $('.pz-card-title'), cardPlace: $('.pz-card-place'),
    touch: $('.pz-touch'), stick: $('.pz-stick'), knob: $('.pz-stick i'), act: $('.pz-act'), back: $('.pz-back')
  };
  const coarseMq = matchMedia('(pointer: coarse)');
  const isTouch = () => coarseMq.matches || navigator.maxTouchPoints > 0 || 'ontouchstart' in window;
  const coarse = { get matches() { return isTouch(); } };
  document.documentElement.classList.toggle('touch', isTouch());
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const params = new URLSearchParams(location.search);

  let PX = 4;
  const P = {
    t: 0, W: 0, H: 0, zoom: 1, cam: { x: 0, y: 0 }, night: 0, reduce,
    weather: null, season: 'normal', map: null, city: null,
    player: { x: 0, y: 0, dir: 'up', step: 0, moving: false, kind: Math.random() < 0.5 ? 'milton' : 'nala' },
    trail: [], follower: null, items: [], found: new Set(), active: false, ready: false, p: 0,
    keys: {}, target: null, dialog: null
  };
  P.player.vx = 0; P.player.vy = 0;
  const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const T = (es, en) => (MC.t ? MC.t(es, en) : es);
  MC.plaza = P;

  /* ---------- hora real: altura del sol en la ciudad ---------- */

  function sunElevation(lat, lon, date) {
    const rad = Math.PI / 180;
    const d = date.getTime() / 86400000 + 2440587.5 - 2451545.0;
    const gm = (357.529 + 0.98560028 * d) * rad;
    const q = 280.459 + 0.98564736 * d;
    const L = (q + 1.915 * Math.sin(gm) + 0.020 * Math.sin(2 * gm)) * rad;
    const e = (23.439 - 0.00000036 * d) * rad;
    const ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L));
    const dec = Math.asin(Math.sin(e) * Math.sin(L));
    const gmst = (18.697374558 + 24.06570982441908 * d) % 24;
    const ha = ((gmst * 15 + lon) * rad) - ra;
    return Math.asin(Math.sin(lat * rad) * Math.sin(dec) + Math.cos(lat * rad) * Math.cos(dec) * Math.cos(ha)) / rad;
  }

  function localParts(tz) {
    const f = new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23', weekday: 'short' });
    const o = {};
    for (const p of f.formatToParts(new Date())) o[p.type] = p.value;
    return { month: +o.month, day: +o.day, hour: +o.hour, minute: +o.minute, weekday: o.weekday };
  }

  function seasonOf(map) {
    const forced = params.get('temporada');
    if (forced) return forced;
    const { month, day } = localParts(map.tz);
    if (month === 12 || (month === 1 && day <= 6)) return 'diciembre';
    return 'normal';
  }

  function nightNow() {
    const mode = document.getElementById('daynight')?.dataset.mode;
    if (mode === 'night') return 1;
    if (mode === 'day') return 0;
    const h = params.get('hora');
    let elev;
    if (h !== null) {
      const now = new Date();
      const lp = localParts(P.map.tz);
      elev = sunElevation(P.map.lat, P.map.lon, new Date(now.getTime() + ((+h - lp.hour) * 60 - lp.minute) * 60000));
    } else elev = sunElevation(P.map.lat, P.map.lon, new Date());
    return clamp((4 - elev) / 12, 0, 1);
  }

  /* ---------- clima real ---------- */

  const WEATHER = (code) => {
    if (code === 0) return { text: ['despejado', 'clear'] };
    if (code <= 2) return { text: ['algo nublado', 'partly cloudy'], cloud: 0.25 };
    if (code === 3) return { text: ['nublado', 'cloudy'], cloud: 0.5 };
    if (code === 45 || code === 48) return { text: ['con niebla', 'foggy'], cloud: 0.4, fog: 1 };
    if (code >= 51 && code <= 57) return { text: ['con llovizna', 'drizzle'], cloud: 0.5, rain: 0.35 };
    if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) return { text: ['lloviendo', 'raining'], cloud: 0.6, rain: code === 65 || code === 82 ? 1 : 0.7 };
    if ((code >= 71 && code <= 77) || code === 85 || code === 86) return { text: ['nevando', 'snowing'], cloud: 0.45, snow: 1 };
    if (code >= 95) return { text: ['con tormenta', 'thunderstorm'], cloud: 0.75, rain: 1, storm: 1 };
    return { text: null };
  };
  const FORCED = { lluvia: 63, llovizna: 53, nieve: 73, niebla: 45, nubes: 3, despejado: 0, tormenta: 95 };
  const weatherCache = {};
  async function loadWeather(map) {
    const forced = params.get('clima');
    if (forced && FORCED[forced] !== undefined) { P.weather = { ...WEATHER(FORCED[forced]), temp: null }; return; }
    const cached = weatherCache[map.id];
    if (cached && Date.now() - cached.at < 15 * 60000) { P.weather = cached.w; return; }
    try {
      const ctrl = new AbortController();
      setTimeout(() => ctrl.abort(), 5000);
      const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${map.lat}&longitude=${map.lon}&current=temperature_2m,weather_code&timezone=auto`, { signal: ctrl.signal });
      const j = await r.json();
      const w = { ...WEATHER(j.current.weather_code), temp: Math.round(j.current.temperature_2m) };
      weatherCache[map.id] = { at: Date.now(), w };
      if (P.map === map) P.weather = w;
    } catch (e) { if (P.map === map) P.weather = null; }
  }

  /* ---------- carga del mapa de la ciudad ---------- */

  const built = {};
  function loadCity(id) {
    const make = MC.plazas[id];
    if (!make) return;
    const season = seasonOf({ tz: make.tz });
    const key = id + season;
    if (!built[key]) built[key] = make.build(P, season);
    const map = built[key];
    P.map = map; P.city = id; P.season = season;
    const p = P.player;
    p.x = map.spawn.x; p.y = map.spawn.y; p.dir = map.spawn.dir || 'up'; p.vx = 0; p.vy = 0;
    P.trail = []; P.follower = null;
    P.items = []; P.found = new Set();
    P.weather = null; P.target = null;
    closeDialog(false);
    loadWeather(map);
    labels();
    snapCamera();
  }

  function labels() {
    const m = P.map;
    if (!m) return;
    ui.title.textContent = m.name;
    ui.cardTitle.textContent = m.name;
    ui.cardPlace.textContent = T(m.place, m.placeEn || m.place);
    hud();
    infoLine();
    if (P.dialog) showLine(true);
  }

  /* ---------- tamaño y cámara ---------- */

  // El lienzo va a la resolución de la pantalla y cada pixel del dibujo mide PX:
  // así la cámara se desliza suave entre pixeles en lugar de brincar de 4 en 4.
  // En el celular el lienzo va a dos tercios de la resolución: cada pixel del dibujo
  // sigue midiendo exacto (2 del lienzo, 3 de la pantalla) y el teléfono trabaja mucho menos.
  let RES = 1;
  function resize() {
    PX = innerWidth < 640 ? 3 : 4;
    RES = isTouch() && PX === 3 ? 1.5 : 1;
    const w = Math.round(innerWidth), h = Math.round(innerHeight);
    const cw = Math.round(w / RES), ch = Math.round(h / RES);
    if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; }
    // la plaza mide exactamente la ventana, para que el scroll termine con ella completa
    cv.style.width = w + 'px'; cv.style.height = h + 'px';
    section.style.height = h + 'px';
    P.W = w / PX; P.H = h / PX;
    dark.width = Math.ceil(P.W) + 2; dark.height = Math.ceil(P.H) + 2;
    g.imageSmoothingEnabled = false;
    snapCamera();
  }

  function camTarget() {
    const vw = P.W / P.zoom, vh = P.H / P.zoom, m = P.map;
    let x = P.player.x - vw / 2, y = P.player.y - 12 - vh / 2;
    x = m.W > vw ? clamp(x, 0, m.W - vw) : (m.W - vw) / 2;
    y = m.H > vh ? clamp(y, 0, m.H - vh) : (m.H - vh) / 2;
    return { x, y };
  }
  function snapCamera() { if (!P.map) return; const c = camTarget(); P.cam.x = c.x; P.cam.y = c.y; }

  /* ---------- colisiones ---------- */

  function blocked(x, y, self) {
    const m = P.map;
    if (x < 3 || y < 4 || x > m.W - 3 || y > m.H - 1) return true;
    for (const s of m.solids) {
      if (s.r !== undefined) { const k = s.k || 1; if ((x - s.cx) ** 2 + ((y - s.cy) * k) ** 2 < s.r * s.r) return true; }
      else if (x > s.x - 2 && x < s.x + s.w + 2 && y > s.y - 1 && y < s.y + s.h + 1) return true;
    }
    for (const a of m.actors) if (a !== self && a.solid && Math.hypot(x - a.x, (y - a.y) * 1.6) < a.solid) return true;
    if (m.walkable && !m.walkable(x, y)) return true;
    return false;
  }
  P.blocked = blocked;

  /* ---------- diálogos ---------- */

  // Cada vecino habla su idioma; abajo va la traducción al idioma de la página.
  // Las líneas sin quien hable son del narrador y salen directo en el idioma elegido.
  function view(l) {
    const ul = MC.lang || 'es', lang = l.lang || 'es';
    const who = l.who ? (typeof l.who === 'object' ? l.who[ul] : l.who) : '';
    if (!l.who && lang === 'es') return { who, text: ul === 'en' ? (l.en || l.text) : l.text, tr: '', lang: ul };
    return { who, text: l.text, tr: lang === ul ? '' : (l[ul] || ''), lang };
  }

  let typed = 0, lines = [], lineIdx = 0, onEnd = null, current = null;
  function say(list, done) {
    lines = list; lineIdx = 0; onEnd = done || null;
    P.dialog = true;
    P.dialogAt = { x: P.player.x, y: P.player.y };
    ui.dialog.hidden = false;
    showLine();
    MC.sound?.sfx('blip');
  }
  function showLine(keep) {
    current = view(lines[lineIdx]);
    ui.who.textContent = current.who;
    ui.who.hidden = !current.who;
    ui.tr.textContent = current.tr;
    ui.tr.hidden = !current.tr;
    ui.text.lang = current.lang;
    if (!keep) typed = reduce ? current.text.length : 0;
    else typed = current.text.length;
    ui.text.textContent = current.text.slice(0, typed);
  }
  function advance() {
    if (!P.dialog) return;
    if (typed < current.text.length) { typed = current.text.length; ui.text.textContent = current.text; return; }
    lineIdx++;
    if (lineIdx >= lines.length) { closeDialog(true); return; }
    showLine();
    MC.sound?.sfx('blip');
  }
  // Al cerrar (terminando o alejándose) igual se entrega lo prometido: el queso, la torta.
  function closeDialog(finish) {
    const was = P.dialog;
    P.dialog = null; ui.dialog.hidden = true;
    const f = onEnd; onEnd = null;
    if (was && finish && f) f();
  }
  P.say = say;

  P.find = (id) => {
    if (P.found.has(id)) return false;
    P.found.add(id);
    MC.sound?.sfx('found');
    hud();
    return true;
  };
  P.give = (name) => { if (!P.items.includes(name)) P.items.push(name); hud(); };
  P.has = (name) => P.items.includes(name);

  const ITEMS = {
    'torta ahogada': ['torta ahogada', 'torta ahogada'], 'consomé': ['consomé de birria', 'birria consomé'],
    jericalla: ['jericalla', 'jericalla'], kaas: ['cubito de queso', 'cheese cube'], stroopwafel: ['stroopwafel', 'stroopwafel']
  };
  function hud() {
    if (!P.map) return;
    const total = P.map.spots.filter((s) => s.secret).length;
    ui.found.textContent = T(`Secretos: ${P.found.size} de ${total}`, `Secrets: ${P.found.size} of ${total}`);
    const names = P.items.map((i) => (ITEMS[i] ? T(ITEMS[i][0], ITEMS[i][1]) : i));
    ui.bag.textContent = names.length ? T('Traes: ', 'Carrying: ') + names.join(', ') : '';
    ui.bag.hidden = !names.length;
  }

  function infoLine() {
    const m = P.map;
    if (!m) return;
    const time = new Intl.DateTimeFormat(MC.lang === 'en' ? 'en-GB' : 'es-MX', { timeZone: m.tz, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date());
    const parts = [`${m.city}, ${time}`];
    if (P.weather) {
      if (P.weather.temp !== null && P.weather.temp !== undefined) parts.push(`${P.weather.temp} °C`);
      if (P.weather.text) parts.push(T(P.weather.text[0], P.weather.text[1]));
    }
    const txt = parts.join(', ');
    if (ui.info.textContent !== txt) ui.info.textContent = txt;
  }

  /* ---------- entrada ---------- */

  const DIRS = { ArrowUp: 1, KeyW: 1, ArrowDown: 1, KeyS: 1, ArrowLeft: 1, KeyA: 1, ArrowRight: 1, KeyD: 1 };
  const TALK = ['KeyE', 'Space', 'Enter'];
  function activate() {
    if (!P.ready) return;
    P.active = true; ui.start.hidden = true;
    if (document.activeElement !== cv) cv.focus({ preventScroll: true });
    MC.sound?.unlock();
  }
  function onKey(e) {
    if (e.code === 'Escape') { cv.blur(); return; }
    if (DIRS[e.code] || e.code === 'Space') e.preventDefault();
    if (TALK.includes(e.code)) { if (!e.repeat) { if (P.dialog) advance(); else interact(); } return; }
    if (DIRS[e.code]) { P.keys[e.code] = true; P.target = null; }
    if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') P.keys[e.code] = true;
  }
  cv.addEventListener('keydown', onKey);
  // con la plaza en pantalla, las flechas ya mueven al monito sin tener que hacer clic
  document.addEventListener('keydown', (e) => {
    const t = e.target;
    const free = t === document.body || (t.closest && t.closest('.controls, .plaza'));
    if (!P.ready || P.active || !free || e.altKey || e.ctrlKey || e.metaKey) return;
    if (TALK.includes(e.code) && t !== document.body && t !== cv) return;
    if (!DIRS[e.code] && !TALK.includes(e.code)) return;
    activate();
    onKey(e);
  });
  cv.addEventListener('keyup', (e) => { P.keys[e.code] = false; });
  cv.addEventListener('blur', () => { P.keys = {}; P.active = false; ui.start.hidden = false; });
  cv.addEventListener('focus', () => { if (P.ready) { P.active = true; ui.start.hidden = true; } });
  ui.start.addEventListener('click', activate);
  ui.dialog.addEventListener('click', () => { advance(); if (P.ready) cv.focus({ preventScroll: true }); });

  /* ---------- en el celular: joystick donde pones el dedo, botón de hablar y de volver ---------- */

  P.stick = null;
  const STICK_R = 42;
  let stickId = null, stickO = null;
  ui.touch.addEventListener('pointerdown', (e) => {
    if (!P.ready) return;
    e.preventDefault();
    activate();
    stickId = e.pointerId;
    try { ui.touch.setPointerCapture(e.pointerId); } catch (err) { /* sin captura */ }
    const r = section.getBoundingClientRect();
    stickO = { x: e.clientX - r.left, y: e.clientY - r.top };
    ui.stick.classList.remove('rest');
    ui.stick.style.transform = `translate(${stickO.x}px, ${stickO.y}px)`;
    ui.knob.style.transform = 'translate(0px, 0px)';
    ui.stick.classList.add('on');
    P.stick = { x: 0, y: 0, m: 0 };
    P.target = null;
  });
  ui.touch.addEventListener('pointermove', (e) => {
    if (e.pointerId !== stickId || !stickO) return;
    const r = section.getBoundingClientRect();
    let dx = e.clientX - r.left - stickO.x, dy = e.clientY - r.top - stickO.y;
    const d = Math.hypot(dx, dy);
    if (d > STICK_R) { dx = dx / d * STICK_R; dy = dy / d * STICK_R; }
    ui.knob.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
    const m = Math.min(1, d / STICK_R);
    P.stick = m < 0.18 ? { x: 0, y: 0, m: 0 } : { x: dx / STICK_R, y: dy / STICK_R, m };
  });
  // en reposo, el joystick espera abajo a la izquierda
  function stickRest() {
    const r = section.getBoundingClientRect();
    ui.stick.classList.add('rest');
    ui.stick.style.transform = `translate(76px, ${Math.round(r.height - 120)}px)`;
    ui.knob.style.transform = 'translate(0px, 0px)';
  }
  const stickUp = (e) => {
    if (e.pointerId !== stickId) return;
    stickId = null; stickO = null; P.stick = null;
    ui.stick.classList.remove('on');
    stickRest();
  };
  addEventListener('resize', stickRest);
  stickRest();
  ui.touch.addEventListener('pointerup', stickUp);
  ui.touch.addEventListener('pointercancel', stickUp);
  ui.act.addEventListener('click', () => { activate(); if (P.dialog) advance(); else interact(); });
  ui.back.addEventListener('click', () => { if (document.activeElement === cv) cv.blur(); MC.goTo && MC.goTo('#fin'); });
  let actState = '';
  function actLabel() {
    const near = !P.dialog && P.map && nearestSpot();
    const st = P.dialog ? 'next' : near ? 'talk' : 'idle';
    if (st === actState && ui.act.dataset.lang === MC.lang) return;
    actState = st; ui.act.dataset.lang = MC.lang;
    ui.act.textContent = st === 'next' ? T('Seguir', 'Next') : T('Hablar', 'Talk');
    ui.act.classList.toggle('dim', st === 'idle');
  }

  // en pantallas táctiles, tocar a alguien te lleva con él; tocar cerca con diálogo abierto lo avanza
  cv.addEventListener('click', (e) => {
    if (!P.ready || !coarse.matches) return;
    activate();
    const r = cv.getBoundingClientRect();
    const wx = P.cam.x + (e.clientX - r.left) / PX / P.zoom, wy = P.cam.y + (e.clientY - r.top) / PX / P.zoom;
    if (P.dialog) { advance(); return; }
    const spot = P.map.spots.find((q) => (!q.when || q.when(P)) && Math.hypot(q.x - wx, q.y - wy) < (q.r || 14) + 6);
    if (spot) P.target = { x: spot.x, y: spot.y, spot, stuck: 0 };
  });

  cv.addEventListener('pointerdown', (e) => {
    if (!P.ready || e.pointerType === 'touch') return;
    activate();
    const r = cv.getBoundingClientRect();
    const wx = P.cam.x + (e.clientX - r.left) / PX / P.zoom, wy = P.cam.y + (e.clientY - r.top) / PX / P.zoom;
    // tocar cerca de ti con un diálogo abierto lo avanza; tocar lejos te hace caminar (y se cierra solo)
    if (P.dialog && Math.hypot(wx - P.player.x, wy - P.player.y + 8) < 22) { advance(); return; }
    const spot = P.map.spots.find((s) => (!s.when || s.when(P)) && Math.hypot(s.x - wx, s.y - wy) < (s.r || 14) + 4);
    P.target = { x: wx, y: wy, spot, stuck: 0 };
  });

  function nearestSpot() {
    let best = null, bd = 1e9;
    for (const s of P.map.spots) {
      if (s.when && !s.when(P)) continue;
      const d = Math.hypot(s.x - P.player.x, s.y - P.player.y);
      if (d < (s.r || 14) && d < bd) { best = s; bd = d; }
    }
    return best;
  }
  function interact() {
    const s = nearestSpot();
    if (s) s.use(P, s);
  }

  /* ---------- movimiento: cada cuadro de pantalla, con arranque y frenado suaves ---------- */

  const WALK = 0.95, RUN = 1.6;
  function movePlayer(dt) {
    const p = P.player;
    let dx = 0, dy = 0;
    if (P.ready) {
      if (P.keys.ArrowUp || P.keys.KeyW) dy -= 1;
      if (P.keys.ArrowDown || P.keys.KeyS) dy += 1;
      if (P.keys.ArrowLeft || P.keys.KeyA) dx -= 1;
      if (P.keys.ArrowRight || P.keys.KeyD) dx += 1;
      if (P.stick && P.stick.m > 0) { dx = P.stick.x; dy = P.stick.y; P.target = null; }
      if (!dx && !dy && P.target) {
        const tx = P.target.x - p.x, ty = P.target.y - p.y, d = Math.hypot(tx, ty);
        const reach = P.target.spot ? (P.target.spot.r || 14) - 3 : 1.5;
        if (d < reach) {
          const s = P.target.spot; P.target = null;
          if (s) {
            p.dir = Math.abs(s.x - p.x) > Math.abs(s.y - p.y) ? (s.x > p.x ? 'right' : 'left') : (s.y > p.y ? 'down' : 'up');
            if (!P.dialog) s.use(P, s);
          }
        } else { dx = tx / d; dy = ty / d; }
      }
    }
    const run = P.keys.ShiftLeft || P.keys.ShiftRight;
    const sp = (run ? RUN : WALK) * (p.kind === 'nala' ? 1.08 : 1);
    let wx = 0, wy = 0;
    if (dx || dy) {
      const len = Math.hypot(dx, dy);
      // con el joystick, la velocidad sigue qué tanto empujas
      const amt = P.stick && P.stick.m > 0 ? 0.35 + 0.65 * Math.min(1, P.stick.m / 0.9) : 1;
      wx = dx / len * sp * amt; wy = dy / len * sp * amt;
    }
    // aceleración: alcanza la velocidad en unos 4 cuadros y frena en 3
    const k = 1 - Math.pow(wx || wy ? 0.62 : 0.5, dt);
    p.vx += (wx - p.vx) * k; p.vy += (wy - p.vy) * k;
    if (Math.abs(p.vx) < 0.01) p.vx = 0;
    if (Math.abs(p.vy) < 0.01) p.vy = 0;
    if (dx || dy) {
      if (Math.abs(dx) > Math.abs(dy) + 0.01) p.dir = dx > 0 ? 'right' : 'left'; else if (dy) p.dir = dy > 0 ? 'down' : 'up';
    }
    const ox = p.x, oy = p.y;
    const mx = p.vx * dt, my = p.vy * dt;
    if (mx && !blocked(p.x + mx, p.y)) p.x += mx; else if (mx) p.vx = 0;
    if (my && !blocked(p.x, p.y + my)) p.y += my; else if (my) p.vy = 0;
    const moved = Math.hypot(p.x - ox, p.y - oy);
    p.moving = moved > 0.02 * dt;
    if (!p.moving && P.target && (P.target.stuck += dt) > 25) P.target = null;
    if (p.moving) p.step += moved / WALK;
    // si te alejas, el diálogo se cierra solo
    if (P.dialog && P.dialogAt && Math.hypot(p.x - P.dialogAt.x, p.y - P.dialogAt.y) > 26) closeDialog(true);
  }

  function moveFollower(dt) {
    const f = P.follower;
    if (!f) return;
    const idx = P.trail.length - 16;
    if (idx < 0) return;
    const tgt = P.trail[idx];
    const d = Math.hypot(tgt.x - f.x, tgt.y - f.y);
    if (d > 0.3) {
      const k = 1 - Math.pow(0.75, dt);
      const ox = f.x, oy = f.y;
      f.x += (tgt.x - f.x) * k; f.y += (tgt.y - f.y) * k;
      f.dir = tgt.dir; f.moving = true; f.step += Math.hypot(f.x - ox, f.y - oy) / WALK;
    } else f.moving = false;
  }

  function moveCamera(dt) {
    const c = camTarget();
    if (P.p < 1 || reduce) { P.cam.x = c.x; P.cam.y = c.y; return; }
    const k = 1 - Math.pow(1 - 0.12, dt);
    P.cam.x += (c.x - P.cam.x) * k; P.cam.y += (c.y - P.cam.y) * k;
    if (Math.abs(c.x - P.cam.x) < 0.02) P.cam.x = c.x;
    if (Math.abs(c.y - P.cam.y) < 0.02) P.cam.y = c.y;
  }

  /* ---------- el mundo: 30 veces por segundo ---------- */

  function tick() {
    P.night += (nightNow() - P.night) * 0.05;
    const p = P.player;
    if (p.moving) {
      P.trail.push({ x: p.x, y: p.y, dir: p.dir });
      if (P.trail.length > 60) P.trail.shift();
      if (Math.floor(p.step) % 12 === 0) MC.sound?.sfx('step');
    }
    for (const a of P.map.actors) if (a.update) a.update(P);
    if (P.map.update) P.map.update(P);
    if (P.dialog && typed < current.text.length) {
      typed = Math.min(current.text.length, typed + 3);
      ui.text.textContent = current.text.slice(0, typed);
    }
    if (P.t % 30 === 0) infoLine();
    if (coarse.matches) actLabel();
    if (P.t % 300 === 0 && P.t > 0) loadWeather(P.map);
    const s = P.map.music;
    if (s && MC.sound) {
      const d = Math.hypot(p.x - s.x, p.y - s.y);
      MC.sound.music(P.p > 0.5 ? s.name : null, clamp(1 - d / s.range, 0.08, 1) * smooth(0.5, 1, P.p));
    }
  }

  /* ---------- dibujo ---------- */

  const avatar = () => P.player.kind === 'nala' ? MC.NALA4 : MC.MILTON;
  // el monito y quien lo sigue se dibujan en posición fina, no saltan de pixel en pixel
  function drawWalker(x, y, set, dir, moving, step) {
    const frames = set[dir];
    const fr = frames.length === 2 ? frames[moving ? Math.floor(step / 7) % 2 : 0]
      : moving ? frames[1 + (Math.floor(step / 7) % (frames.length - 1))] : frames[0];
    MC.shadow(g, Math.round(x - fr.w / 2) + 1, Math.round(y) - 1, fr.w - 2);
    g.drawImage(fr.c, x - fr.w / 2, y - fr.h + 1);
  }

  const rain = Array.from({ length: 110 }, (_, i) => ({ x: MC.hash(i, 1), y: MC.hash(i, 2), s: 0.7 + MC.hash(i, 3) * 0.6 }));
  function drawWeather(vw, vh) {
    const w = P.weather;
    if (!w || reduce) return;
    if (w.cloud) { g.fillStyle = `rgba(70, 70, 90, ${w.cloud * 0.18})`; g.fillRect(0, 0, vw, vh); }
    if (w.fog) {
      for (let i = 0; i < 5; i++) {
        g.fillStyle = 'rgba(225, 222, 232, 0.10)';
        const y = ((i * 47 + P.t * 0.1) % (vh + 40)) - 20;
        g.fillRect(0, y, vw, 18);
      }
      g.fillStyle = 'rgba(225, 222, 232, 0.16)'; g.fillRect(0, 0, vw, vh);
    }
    if (w.rain) {
      g.fillStyle = 'rgba(200, 212, 235, 0.55)';
      const n = Math.floor(rain.length * w.rain);
      for (let i = 0; i < n; i++) {
        const d = rain[i];
        const x = ((d.x * vw + P.t * 1.2 * d.s) % (vw + 10)) - 5, y = ((d.y * vh + P.t * 4 * d.s) % (vh + 10)) - 5;
        g.fillRect(Math.round(x), Math.round(y), 1, 3);
        if (i % 7 === 0) { const sy = (d.y * 997 + P.t * 0.5) % vh; if ((P.t + i) % 20 < 3) g.fillRect(Math.round(d.x * vw), Math.round(sy), 2, 1); }
      }
    }
    if (w.snow) {
      g.fillStyle = 'rgba(250, 250, 255, 0.85)';
      for (let i = 0; i < 70; i++) {
        const d = rain[i];
        const x = ((d.x * vw + Math.sin(P.t * 0.03 + i) * 6) % vw + vw) % vw, y = ((d.y * vh + P.t * 0.45 * d.s) % (vh + 4)) - 2;
        g.fillRect(Math.round(x), Math.round(y), d.s > 1 ? 2 : 1, d.s > 1 ? 2 : 1);
      }
    }
    if (w.storm && P.t % 400 < 4) { g.fillStyle = 'rgba(240,240,255,0.35)'; g.fillRect(0, 0, vw, vh); }
  }

  // en el celular, la luz se recalcula un cuadro sí y otro no (se reacomoda con la cámara)
  let lightCache = null, lightFrame = 0;
  function drawLight(vw, vh, ox, oy, s, fx, fy) {
    const night = P.night;
    const cloud = P.weather?.cloud || 0;
    const a = 0.72 * night + cloud * 0.06;
    if (a < 0.01) { lightCache = null; return; }
    const z = P.zoom;
    if (RES > 1 && lightCache && lightCache.z === z && (lightFrame++ % 2 === 1)) { paintLight(lightCache, ox, oy, vw, vh, night); return; }
    dg.setTransform(1, 0, 0, 1, 0, 0);
    dg.globalCompositeOperation = 'source-over';
    dg.clearRect(0, 0, dark.width, dark.height);
    dg.fillStyle = `rgba(20, 14, 36, ${a})`;
    dg.fillRect(0, 0, dark.width, dark.height);
    dg.setTransform(z, 0, 0, z, 0, 0);
    dg.globalCompositeOperation = 'destination-out';
    const glows = [];
    const hole = (x, y, r, al = 0.85) => {
      const sx = x - ox, sy = y - oy;
      if (sx < -r || sy < -r || sx > vw + r || sy > vh + r) return;
      const gr = dg.createRadialGradient(sx, sy, 0, sx, sy, r);
      gr.addColorStop(0, `rgba(0,0,0,${al})`); gr.addColorStop(0.5, `rgba(0,0,0,${al * 0.55})`); gr.addColorStop(1, 'rgba(0,0,0,0)');
      dg.fillStyle = gr; dg.fillRect(sx - r, sy - r, r * 2, r * 2);
    };
    const shine = (x, y, r, al, color = '255, 196, 120') => glows.push([x - ox, y - oy, r, al, color]);
    if (P.map.lights) P.map.lights(P, hole, shine, night);
    lightCache = { ox, oy, z, glows, a };
    paintLight(lightCache, ox, oy, vw, vh, night);
  }
  function paintLight(c, ox, oy, vw, vh, night) {
    const dx = c.ox - ox, dy = c.oy - oy, z = c.z;
    // la oscuridad se pinta suavizada: la luz cae redonda, no en escalones
    g.imageSmoothingEnabled = true;
    g.drawImage(dark, 0, 0, dark.width, dark.height, dx, dy, dark.width / z, dark.height / z);
    g.imageSmoothingEnabled = false;
    if (dx || dy) {
      g.fillStyle = `rgba(20, 14, 36, ${c.a})`;
      if (dx > 0) g.fillRect(-1, -1, dx + 1, vh + 2);
      if (dy > 0) g.fillRect(-1, -1, vw + 2, dy + 1);
      const rx = dx + dark.width / z, by = dy + dark.height / z;
      if (rx < vw) g.fillRect(rx, -1, vw - rx + 1, vh + 2);
      if (by < vh) g.fillRect(-1, by, vw + 2, vh - by + 1);
    }
    g.globalCompositeOperation = 'lighter';
    for (const [gx, gy, r, al, color] of c.glows) {
      const x = gx + dx, y = gy + dy;
      if (x < -r || y < -r || x > vw + r || y > vh + r) continue;
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, `rgba(${color}, ${al * night})`); gr.addColorStop(1, `rgba(${color}, 0)`);
      g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    g.globalCompositeOperation = 'source-over';
  }

  function prompt(s, ox, oy) {
    const x = Math.round(s.x - ox), y = Math.round(s.y - oy - (s.h || 26));
    const bob = reduce ? 0 : Math.round(Math.sin(P.t * 0.15));
    g.fillStyle = MC.OUTLINE; g.fillRect(x - 4, y - 5 + bob, 9, 8);
    g.fillStyle = '#1F1A2B'; g.fillRect(x - 3, y - 4 + bob, 7, 6);
    MC.text(g, matchMedia('(pointer: coarse)').matches ? '!' : 'E', x - 1, y - 4 + bob, '#F4C27A');
  }

  function draw() {
    const m = P.map;
    if (!m) return;
    const z = P.zoom, s = PX * z / RES;
    const vw = P.W / z + 1, vh = P.H / z + 1;
    // la parte entera de la cámara alinea el mundo; la fracción lo desliza suave
    const ox = Math.floor(P.cam.x), oy = Math.floor(P.cam.y);
    const fx = P.cam.x - ox, fy = P.cam.y - oy;
    g.setTransform(s, 0, 0, s, -fx * s, -fy * s);
    g.imageSmoothingEnabled = false;
    g.fillStyle = m.edge || '#2B2734';
    g.fillRect(-1, -1, vw + 2, vh + 2);
    g.drawImage(m.ground, -ox, -oy);
    if (m.under) m.under(g, P, ox, oy, vw, vh);

    const list = [];
    for (const o of m.objects) {
      if (o.x1 < ox - 4 || o.x0 > ox + vw + 4 || o.y < oy - 6 || o.y - o.h > oy + vh + 6) continue;
      list.push(o);
    }
    for (const a of m.actors) if (a.draw && a.x > ox - 40 && a.x < ox + vw + 40 && a.y > oy - 10 && a.y < oy + vh + 60) list.push({ y: a.y, draw: (gg) => a.draw(gg, P, ox, oy) });
    const p = P.player;
    list.push({ y: p.y, draw: () => drawWalker(p.x - ox, p.y - oy, avatar(), p.dir, p.moving, p.step) });
    if (P.follower) {
      const f = P.follower;
      list.push({ y: f.y, draw: () => drawWalker(f.x - ox, f.y - oy, f.set, f.dir, f.moving, f.step) });
    }
    list.sort((a, b) => a.y - b.y);
    for (const o of list) o.draw(g, P, ox, oy);
    if (m.over) m.over(g, P, ox, oy, vw, vh);

    drawWeather(vw, vh);
    drawLight(vw, vh, ox, oy, s, fx, fy);

    if (!P.dialog && P.ready) {
      const sp = nearestSpot();
      if (sp) prompt(sp, ox, oy);
      // los secretos que faltan brillan de vez en cuando
      if (!reduce) for (const q of m.spots) {
        if (!q.secret || P.found.has(q.id) || q === sp) continue;
        const k = (P.t + q.x * 7) % 150;
        if (k < 10) {
          const x = Math.round(q.x - ox), y = Math.round(q.y - oy - (q.h || 26) + 4);
          g.fillStyle = `rgba(244, 194, 122, ${0.9 - k / 12})`;
          g.fillRect(x, y - 2, 1, 5); g.fillRect(x - 2, y, 5, 1);
        }
      }
    }
    g.setTransform(1, 0, 0, 1, 0, 0);
  }

  /* ---------- la transición: la calle se vuelve plaza con el scroll ---------- */

  // p va de 0 (la plaza apenas asoma abajo) a 1 (la plaza llena la pantalla) y abarca
  // 1.6 pantallas de scroll. Lo que se ve sigue a p con un poco de inercia (pv),
  // así los tirones del trackpad no se notan. Si subes, todo se deshace igual.
  const layers = [...document.querySelectorAll('canvas.layer')];
  // curva con arranque y llegada sin brusquedad
  const soft = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * t * (t * (t * 6 - 15) + 10); };
  function progress() {
    const r = section.getBoundingClientRect();
    return clamp(1 - (r.top - 1) / (innerHeight * 1.6), 0, 1);
  }
  P.pv = 0;
  function visuals(v) {
    P.zoom = reduce ? 1 : 1 + 1.1 * (1 - soft(0.15, 1, v));
    cv.style.opacity = soft(0.05, 0.78, v).toFixed(3);
    // la calle se acerca apenas y se hunde un poco mientras la plaza aparece
    const t = reduce ? 0 : soft(0, 0.9, v);
    const tr = t > 0.001 ? `translateY(${(-2.5 * t).toFixed(3)}vh) scale(${(1 + 0.07 * t).toFixed(4)})` : '';
    for (const l of layers) l.style.setProperty('--pz-t', tr || 'translateY(0)');
    document.body.style.setProperty('--pz', v.toFixed(3));
    document.body.classList.toggle('near-plaza', v > 0.4);
    document.body.classList.toggle('in-game', v >= 0.999);
    section.style.setProperty('--pz-ui', soft(0.88, 1, v).toFixed(3));
    section.style.setProperty('--pz-card', reduce ? '0' : (soft(0.38, 0.62, v) * (1 - soft(0.84, 0.97, v))).toFixed(3));
  }
  function applyProgress() {
    const p = progress();
    P.p = p;
    const ready = p >= 0.96;
    if (ready !== P.ready) {
      P.ready = ready;
      cv.classList.toggle('live', ready);
      section.classList.toggle('live', ready);
      if (!ready) { P.keys = {}; P.target = null; if (document.activeElement === cv) cv.blur(); closeDialog(false); }
      ui.start.hidden = ready && P.active;
    }
    P.visible = p > 0 || P.pv > 0.001;
    if (P.visible && !raf && !looping) { lastMs = 0; raf = requestAnimationFrame(loop); }
    if (p <= 0) MC.sound?.music(null);
  }

  /* ---------- ciclo: movimiento a la velocidad de la pantalla, mundo a 30 por segundo ---------- */

  let raf = 0, lastMs = 0, acc = 0, looping = false;
  function loop(ms) {
    raf = 0; looping = true;
    applyProgress();
    looping = false;
    const dt = lastMs ? Math.min(3, (ms - lastMs) / 33.333) : 1;
    lastMs = ms;
    // la parte visible alcanza al scroll con suavidad
    if (reduce) P.pv = P.p;
    else { P.pv += (P.p - P.pv) * (1 - Math.pow(1 - 0.22, dt)); if (Math.abs(P.p - P.pv) < 0.0008) P.pv = P.p; }
    visuals(P.pv);
    if (P.p <= 0 && P.pv <= 0.001) { P.pv = 0; visuals(0); P.visible = false; return; }
    if (P.map) {
      acc += dt;
      let n = 0;
      while (acc >= 1 && n < 3) { acc -= 1; tick(); P.t++; n++; }
      if (n === 3) acc = 0;
      movePlayer(dt);
      moveFollower(dt);
      moveCamera(dt);
      draw();
    }
    raf = requestAnimationFrame(loop);
  }

  addEventListener('scroll', () => { if (!raf) applyProgress(); }, { passive: true });
  addEventListener('resize', () => { resize(); applyProgress(); if (P.p > 0) draw(); });
  document.addEventListener('mc:city', (e) => { if (MC.plazas[e.detail]) { loadCity(e.detail); if (P.p > 0) draw(); } });
  document.addEventListener('mc:lang', labels);

  function boot() {
    loadCity(document.documentElement.dataset.city || 'gouda');
    resize();
    applyProgress();
    draw();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
}
