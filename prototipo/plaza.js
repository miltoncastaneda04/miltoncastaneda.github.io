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
    card: $('.pz-card'), cardTitle: $('.pz-card-title'), cardPlace: $('.pz-card-place')
  };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const params = new URLSearchParams(location.search);

  let PX = 4;
  const P = {
    t: 0, W: 0, H: 0, zoom: 1, cam: { x: 0, y: 0 }, night: 0, reduce,
    weather: null, season: 'normal', map: null, city: null,
    player: { x: 0, y: 0, dir: 'up', step: 0, moving: false, kind: Math.random() < 0.5 ? 'milton' : 'nala' },
    trail: [], follower: null, items: [], found: new Set(), active: false, intro: null,
    keys: {}, target: null, dialog: null
  };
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
    if (code === 0) return { text: 'despejado' };
    if (code <= 2) return { text: 'algo nublado', cloud: 0.25 };
    if (code === 3) return { text: 'nublado', cloud: 0.5 };
    if (code === 45 || code === 48) return { text: 'con niebla', cloud: 0.4, fog: 1 };
    if (code >= 51 && code <= 57) return { text: 'con llovizna', cloud: 0.5, rain: 0.35 };
    if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) return { text: 'lloviendo', cloud: 0.6, rain: code === 65 || code === 82 ? 1 : 0.7 };
    if ((code >= 71 && code <= 77) || code === 85 || code === 86) return { text: 'nevando', cloud: 0.45, snow: 1 };
    if (code >= 95) return { text: 'con tormenta', cloud: 0.75, rain: 1, storm: 1 };
    return { text: '' };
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
    const season = (() => { const tmp = { tz: make.tz }; return seasonOf(tmp); })();
    const key = id + season;
    if (!built[key]) built[key] = make.build(P, season);
    const map = built[key];
    P.map = map; P.city = id; P.season = season;
    P.player.x = map.spawn.x; P.player.y = map.spawn.y; P.player.dir = map.spawn.dir || 'up';
    P.trail = [];
    if (P.follower) { P.follower = null; }
    P.items = []; P.found = new Set();
    P.weather = null;
    closeDialog();
    loadWeather(map);
    ui.title.textContent = map.name;
    ui.cardTitle.textContent = map.name;
    ui.cardPlace.textContent = map.place;
    snapCamera();
    hud();
  }

  /* ---------- tamaño y cámara ---------- */

  function resize() {
    PX = innerWidth < 640 ? 3 : 4;
    const r = cv.getBoundingClientRect();
    P.W = Math.ceil(r.width / PX); P.H = Math.ceil(r.height / PX);
    cv.width = P.W; cv.height = P.H;
    dark.width = P.W; dark.height = P.H;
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

  let typed = 0, lines = [], lineIdx = 0, onEnd = null;
  function say(list, done) {
    lines = list; lineIdx = 0; onEnd = done || null; typed = 0;
    P.dialog = true;
    ui.dialog.hidden = false;
    showLine();
    MC.sound?.sfx('blip');
  }
  function showLine() {
    const l = lines[lineIdx];
    ui.who.textContent = l.who || '';
    ui.who.hidden = !l.who;
    ui.text.textContent = '';
    ui.tr.textContent = l.tr || '';
    ui.tr.hidden = !l.tr;
    ui.text.lang = l.lang || 'es';
    typed = reduce ? l.text.length : 0;
    if (reduce) ui.text.textContent = l.text;
  }
  function advance() {
    const l = lines[lineIdx];
    if (typed < l.text.length) { typed = l.text.length; ui.text.textContent = l.text; return; }
    lineIdx++;
    if (lineIdx >= lines.length) { closeDialog(); const f = onEnd; onEnd = null; if (f) f(); return; }
    showLine();
    MC.sound?.sfx('blip');
  }
  function closeDialog() { P.dialog = null; ui.dialog.hidden = true; }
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

  function hud() {
    if (!P.map) return;
    const total = P.map.spots.filter((s) => s.secret).length;
    ui.found.textContent = `Secretos: ${P.found.size} de ${total}`;
    ui.bag.textContent = P.items.length ? 'Traes: ' + P.items.join(', ') : '';
    ui.bag.hidden = !P.items.length;
  }

  function infoLine() {
    const m = P.map;
    const time = new Intl.DateTimeFormat('es-MX', { timeZone: m.tz, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date());
    const parts = [`${m.city}, ${time}`];
    if (P.weather) {
      if (P.weather.temp !== null && P.weather.temp !== undefined) parts.push(`${P.weather.temp} °C`);
      if (P.weather.text) parts.push(P.weather.text);
    }
    const txt = parts.join(', ');
    if (ui.info.textContent !== txt) ui.info.textContent = txt;
  }

  /* ---------- entrada ---------- */

  const DIRS = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right' };
  function activate() {
    if (!P.active) { P.active = true; ui.start.hidden = true; }
    if (document.activeElement !== cv) cv.focus({ preventScroll: true });
    MC.sound?.unlock();
  }
  cv.addEventListener('keydown', (e) => {
    if (e.code === 'Escape') { cv.blur(); return; }
    if (DIRS[e.code] || e.code === 'Space') e.preventDefault();
    if (!P.active) activate();
    if (P.dialog) { if (['KeyE', 'Space', 'Enter'].includes(e.code)) advance(); return; }
    if (['KeyE', 'Space', 'Enter'].includes(e.code)) { interact(); return; }
    P.keys[e.code] = true;
    P.target = null;
  });
  cv.addEventListener('keyup', (e) => { P.keys[e.code] = false; });
  cv.addEventListener('blur', () => { P.keys = {}; P.active = false; ui.start.hidden = false; });
  cv.addEventListener('focus', () => { P.active = true; ui.start.hidden = true; });
  ui.start.addEventListener('click', activate);
  ui.dialog.addEventListener('click', () => { advance(); cv.focus({ preventScroll: true }); });

  cv.addEventListener('pointerdown', (e) => {
    activate();
    if (P.dialog) { advance(); return; }
    const r = cv.getBoundingClientRect();
    const wx = P.cam.x + (e.clientX - r.left) / PX / P.zoom, wy = P.cam.y + (e.clientY - r.top) / PX / P.zoom;
    const spot = P.map.spots.find((s) => Math.hypot(s.x - wx, s.y - wy) < (s.r || 14) + 4);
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
    if (!s) return;
    P.keys = {};
    s.use(P, s);
  }

  /* ---------- actualización ---------- */

  function movePlayer() {
    const p = P.player;
    let dx = 0, dy = 0;
    if (!P.dialog && !P.intro) {
      if (P.keys.ArrowUp || P.keys.KeyW) dy -= 1;
      if (P.keys.ArrowDown || P.keys.KeyS) dy += 1;
      if (P.keys.ArrowLeft || P.keys.KeyA) dx -= 1;
      if (P.keys.ArrowRight || P.keys.KeyD) dx += 1;
      if (!dx && !dy && P.target) {
        const tx = P.target.x - p.x, ty = P.target.y - p.y, d = Math.hypot(tx, ty);
        const reach = P.target.spot ? (P.target.spot.r || 14) - 3 : 2;
        if (d < reach) {
          const s = P.target.spot; P.target = null;
          if (s) { if (Math.abs(s.x - p.x) > Math.abs(s.y - p.y)) p.dir = s.x > p.x ? 'right' : 'left'; else p.dir = s.y > p.y ? 'down' : 'up'; s.use(P, s); }
        } else { dx = tx / d; dy = ty / d; }
      }
    }
    const run = P.keys.ShiftLeft || P.keys.ShiftRight;
    const sp = (run ? 1.6 : 0.95) * (p.kind === 'nala' ? 1.1 : 1);
    if (dx || dy) {
      const len = Math.hypot(dx, dy);
      dx = dx / len * sp; dy = dy / len * sp;
      if (Math.abs(dx) > Math.abs(dy) + 0.01) p.dir = dx > 0 ? 'right' : 'left'; else if (dy) p.dir = dy > 0 ? 'down' : 'up';
      const ox = p.x, oy = p.y;
      if (!blocked(p.x + dx, p.y)) p.x += dx;
      if (!blocked(p.x, p.y + dy)) p.y += dy;
      p.moving = Math.abs(p.x - ox) + Math.abs(p.y - oy) > 0.05;
      if (!p.moving && P.target && ++P.target.stuck > 25) P.target = null;
      if (p.moving) {
        p.step += run ? 1.6 : 1;
        P.trail.push({ x: p.x, y: p.y, dir: p.dir });
        if (P.trail.length > 60) P.trail.shift();
        if (Math.floor(p.step) % 12 === 0) MC.sound?.sfx('step');
      }
    } else p.moving = false;
  }

  function moveFollower() {
    const f = P.follower;
    if (!f) return;
    const idx = P.trail.length - 16;
    if (idx >= 0) {
      const tgt = P.trail[idx];
      const d = Math.hypot(tgt.x - f.x, tgt.y - f.y);
      if (d > 0.3) {
        f.x += (tgt.x - f.x) * 0.25; f.y += (tgt.y - f.y) * 0.25;
        f.dir = tgt.dir; f.moving = true; f.step += 1;
      } else f.moving = false;
    }
  }

  function update() {
    if (!P.map) return;
    P.night += (nightNow() - P.night) * 0.05;
    movePlayer();
    moveFollower();
    for (const a of P.map.actors) if (a.update) a.update(P);
    if (P.map.update) P.map.update(P);
    // cámara con intro de cine: baja desde cerca del suelo hasta la vista amplia
    if (P.intro) {
      const k = clamp((performance.now() - P.intro.start) / P.intro.dur, 0, 1);
      const e = 1 - Math.pow(1 - k, 3);
      P.zoom = 3 - 2 * e;
      if (k >= 1) { P.intro = null; P.zoom = 1; ui.card.classList.remove('show'); }
      const c = camTarget();
      P.cam.x = c.x; P.cam.y = c.y;
    } else {
      const c = camTarget();
      P.cam.x += (c.x - P.cam.x) * 0.18; P.cam.y += (c.y - P.cam.y) * 0.18;
      if (Math.abs(c.x - P.cam.x) < 0.3) P.cam.x = c.x;
      if (Math.abs(c.y - P.cam.y) < 0.3) P.cam.y = c.y;
    }
    if (P.dialog && typed < lines[lineIdx].text.length) {
      typed = Math.min(lines[lineIdx].text.length, typed + 2);
      ui.text.textContent = lines[lineIdx].text.slice(0, typed);
    }
    if (P.t % 30 === 0) infoLine();
    if (P.t % 300 === 0 && P.t > 0) loadWeather(P.map);
    const s = P.map.music;
    if (s && MC.sound) {
      const d = Math.hypot(P.player.x - s.x, P.player.y - s.y);
      MC.sound.music(s.name, clamp(1 - d / s.range, 0.08, 1));
    }
  }

  /* ---------- dibujo ---------- */

  const avatar = () => P.player.kind === 'nala' ? MC.NALA4 : MC.MILTON;
  function drawWalker(x, y, set, dir, moving, step) {
    const frames = set[dir];
    const fr = frames.length === 2 ? frames[moving ? Math.floor(step / 7) % 2 : 0]
      : moving ? frames[1 + (Math.floor(step / 7) % (frames.length - 1))] : frames[0];
    MC.shadow(g, Math.round(x - fr.w / 2) + 1, Math.round(y) - 1, fr.w - 2);
    g.drawImage(fr.c, Math.round(x - fr.w / 2), Math.round(y) - fr.h + 1);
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

  function drawLight(vw, vh, ox, oy) {
    const night = P.night;
    const cloud = P.weather?.cloud || 0;
    const a = 0.72 * night + cloud * 0.06;
    if (a < 0.01) return;
    dg.setTransform(1, 0, 0, 1, 0, 0);
    dg.globalCompositeOperation = 'source-over';
    dg.clearRect(0, 0, P.W, P.H);
    dg.fillStyle = `rgba(20, 14, 36, ${a})`;
    dg.fillRect(0, 0, P.W, P.H);
    dg.setTransform(P.zoom, 0, 0, P.zoom, 0, 0);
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
    g.drawImage(dark, 0, 0, P.W, P.H, 0, 0, vw, vh);
    g.globalCompositeOperation = 'lighter';
    for (const [x, y, r, al, color] of glows) {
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
    const z = P.zoom;
    const vw = P.W / z, vh = P.H / z;
    const ox = z === 1 ? Math.round(P.cam.x) : P.cam.x, oy = z === 1 ? Math.round(P.cam.y) : P.cam.y;
    g.setTransform(z, 0, 0, z, 0, 0);
    g.fillStyle = m.edge || '#2B2734';
    g.fillRect(0, 0, vw, vh);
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
    drawLight(vw, vh, ox, oy);
    g.setTransform(z, 0, 0, z, 0, 0);

    if (!P.dialog && !P.intro) {
      const s = nearestSpot();
      if (s) prompt(s, ox, oy);
      // los secretos que faltan brillan de vez en cuando
      if (!reduce) for (const sp of m.spots) {
        if (!sp.secret || P.found.has(sp.id) || sp === s) continue;
        const k = (P.t + sp.x * 7) % 150;
        if (k < 10) {
          const x = Math.round(sp.x - ox), y = Math.round(sp.y - oy - (sp.h || 26) + 4);
          g.fillStyle = `rgba(244, 194, 122, ${0.9 - k / 12})`;
          g.fillRect(x, y - 2, 1, 5); g.fillRect(x - 2, y, 5, 1);
        }
      }
    }
    g.setTransform(1, 0, 0, 1, 0, 0);
  }

  /* ---------- ciclo ---------- */

  let visible = false, last = 0;
  function loop(ms) {
    if (!visible) return;
    if (ms - last >= 33) { last = ms; update(); draw(); P.t++; }
    requestAnimationFrame(loop);
  }

  const io = new IntersectionObserver((entries) => {
    for (const en of entries) {
      const was = visible;
      visible = en.isIntersecting;
      P.visible = visible;
      if (visible && !was) { resize(); requestAnimationFrame(loop); }
      if (!visible) { MC.sound?.music(null); if (document.activeElement === cv) cv.blur(); }
      document.body.classList.toggle('in-plaza', en.intersectionRatio > 0.6);
      // la entrada de cine, una sola vez por ciudad
      if (en.intersectionRatio > 0.6 && !reduce && P.map && !P.map.introDone) {
        P.map.introDone = true;
        P.intro = { start: performance.now(), dur: 2600 };
        P.zoom = 3;
        ui.card.classList.add('show');
      }
    }
  }, { threshold: [0, 0.6, 0.8] });

  addEventListener('resize', () => { if (visible) resize(); });
  document.addEventListener('mc:city', (e) => { if (MC.plazas[e.detail]) { loadCity(e.detail); if (visible) { resize(); draw(); } } });

  function boot() {
    loadCity(document.documentElement.dataset.city || 'gouda');
    resize();
    io.observe(section);
    draw();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
}
