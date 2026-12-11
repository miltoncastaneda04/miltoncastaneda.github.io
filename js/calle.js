/* Motor de la calle: capas, día y noche, faroles, personajes y controles.
   Lo que se ve (suelo, fachadas, faroles, detalles) lo pone el tema de cada ciudad:
   gouda.js o jalisco.js. Un día toca una y al siguiente la otra. */

{
  const MC = window.MC;
  const { cat, CHAPO, HAMSTER, JAR, BENCH, shadow, hash } = MC;
  // en el celular el pixel es más chico para que quepa más calle
  let PX = innerWidth < 700 ? 3 : 4;
  const FACADE_H = 66;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const layers = {};
  for (const id of ['far', 'mid', 'near', 'dark', 'glow']) {
    const c = document.getElementById(id);
    layers[id] = { c, x: c.getContext('2d') };
  }

  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const smooth = (a, b, v) => { const k = clamp((v - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
  const absTop = (el) => el.getBoundingClientRect().top + scrollY;

  /* ---------- ciudad del día ---------- */

  function cityOfDay() {
    const h = location.hash.replace('#', '');
    if (MC.themes[h]) return h;
    const ymd = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Mexico_City' }).format(new Date());
    const day = Math.floor(Date.parse(ymd + 'T00:00:00Z') / 86400000);
    return day % 2 === 0 ? 'gouda' : 'jalisco';
  }
  let T = MC.themes[cityOfDay()];

  /* ---------- estado compartido con los temas ---------- */

  const S = {
    W: 0, H: 0, worldH: 0, sy: 0, t: 0, night: 0, reduce,
    pathX0: 0, pathX1: 0, zone: { L: 0, R: 0 }, lane: { L: 0, R: 0 },
    lamps: [], anchors: { jobs: [] },
    scr: (y) => Math.round(y - S.sy),
    visible: (y, h = 60) => y - S.sy > -h && y - S.sy < S.H + h,
    walkLanes: () => [S.zone.L > 0 ? S.lane.L : null, S.zone.R < S.W ? S.lane.R : null].filter((x) => x !== null),
    get T() { return T; }
  };

  let planters = [], facades = [], props = [], bench = null, chapo = null, hamster = null, brick = null;
  let mode = 'auto';
  const pointer = { x: -999, y: -999 };
  const kitty = { state: 'hidden', next: 5 * 30 };
  let npc = null, npcNext = 8 * 30;
  const flies = Array.from({ length: 9 }, (_, i) => ({ x: hash(i, 3), y: hash(i, 9), p: hash(i, 5) * 6.28 }));

  /* ---------- composición ---------- */

  function layout() {
    PX = innerWidth < 700 ? 3 : 4;
    S.W = Math.ceil(innerWidth / PX);
    // dos renglones de más para deslizar la calle entre pixeles mientras haces scroll
    S.H = Math.ceil(innerHeight / PX) + 2;
    for (const l of Object.values(layers)) {
      l.c.width = S.W; l.c.height = S.H;
      l.c.style.width = S.W * PX + 'px'; l.c.style.height = S.H * PX + 'px';
      l.x.imageSmoothingEnabled = false;
    }
    S.worldH = Math.ceil(document.documentElement.scrollHeight / PX);
    document.body.style.background = T.bg;

    const mainEl = document.querySelector('main');
    const panel = mainEl ? mainEl.getBoundingClientRect().width : Math.min(660, innerWidth - 32);
    const small = innerWidth < 700;
    const margin = small ? 4 : Math.min(72, (innerWidth - panel) / 2);
    const pathW = Math.ceil((panel + margin * 2) / PX);
    S.pathX0 = Math.floor((S.W - pathW) / 2);
    S.pathX1 = S.pathX0 + pathW;
    const walk = small ? 8 : 22;
    S.zone.L = S.pathX0 - 3 - walk;
    S.zone.R = S.pathX1 + 3 + walk;
    S.lane.L = S.pathX0 - 3 - walk / 2;
    S.lane.R = S.pathX1 + 3 + walk / 2;
    brick = layers.near.x.createPattern(T.tile(), 'repeat');

    const at = (sel) => { const el = document.querySelector(sel); return el ? Math.floor(absTop(el) / PX) : null; };
    S.anchors = {
      who: at('#quien-soy'),
      exp: at('#experiencia'),
      fin: at('#fin'),
      jobs: [...document.querySelectorAll('[data-lamp]')].map((el) => Math.floor(absTop(el) / PX))
    };

    // faroles: uno junto a cada trabajo y otros repartidos por la calle
    S.lamps = [];
    const jobLamps = [...document.querySelectorAll('[data-lamp]')].map((el, i) => ({
      y: S.anchors.jobs[i] + 34, side: i % 2 ? 'L' : 'R', now: el.classList.contains('now')
    }));
    const place = (y, side, now = false) => S.lamps.push({ x: side === 'L' ? S.pathX0 - 12 : S.pathX1 + 3, y, side, level: now ? 1 : 0, manual: now ? true : null, flick: 0, now });
    for (const j of jobLamps) place(j.y, j.side, j.now);
    let side = 'L';
    for (let y = 70; y < S.worldH - 20; y += 112) {
      if (!jobLamps.some((j) => Math.abs(j.y - y) < 95)) place(y, side);
      side = side === 'L' ? 'R' : 'L';
    }
    S.lamps.sort((a, b) => a.y - b.y);
    S.lamps.forEach((l, i) => { l.i = i; });

    props = T.setup(S) || [];

    planters = [];
    for (let y = 150; y < S.worldH; y += 170) {
      const sideP = Math.floor(y / 170) % 2 === 0 ? 'L' : 'R';
      if (S.lamps.some((l) => Math.abs(l.y - y) < 22)) continue;
      if (props.some((p) => Math.abs(p.y - y) < 26)) continue;
      planters.push({ x: sideP === 'L' ? S.zone.L + 1 : S.zone.R - T.planter.w - 1, y });
    }

    facades = [];
    const fw = Math.max(0, S.W - S.zone.R);
    if (fw > 10) for (let y = 0, i = 0; y < S.worldH + 70; y += FACADE_H, i++) facades.push({ y, ...T.facade(fw, i) });

    hamster = null;
    if (S.anchors.who !== null && facades.length) {
      const f = facades.reduce((best, q) => (Math.abs(q.y - S.anchors.who) < Math.abs(best.y - S.anchors.who) ? q : best), facades[0]);
      const w = f.wins.find((q) => !q.lamp && q.y < 30 && q.x > 10) || f.wins.find((q) => !q.lamp);
      if (w) { w.at = 0.25; hamster = { f, w }; }
    }
    const nowLamp = S.lamps.find((l) => l.now);
    chapo = nowLamp ? { x: nowLamp.side === 'R' ? S.pathX1 + 2 : S.zone.L + 1, y: nowLamp.y + 18 } : null;
    bench = S.anchors.who !== null ? { x: S.zone.L + 2, y: S.anchors.who + 100 } : null;
    // el nombre va en el hueco entre la última parada y el cierre, donde se ve la calle
    const fin = document.getElementById('fin'), lastJob = fin && fin.previousElementSibling;
    inlayY = lastJob && fin ? Math.floor((lastJob.getBoundingClientRect().bottom + scrollY + absTop(fin)) / 2 / PX) : null;
    if (bench && props.some((p) => p.x < S.pathX0 && Math.abs(p.y - bench.y) < 24)) bench.y += 40;
  }

  /* ---------- dibujo ---------- */

  const lightAt = (l) => ({ x: l.x + T.glass.x, y: S.scr(l.y) - T.lamp.on.h + T.glass.y + 1 });

  function drawWalk(g, x0, x1) {
    if (x1 <= x0) return;
    const TS = 10, top = Math.floor(S.sy / TS) - 1, ry = Math.round(S.sy);
    for (let row = top; row < top + Math.ceil(S.H / TS) + 2; row++) {
      const y = row * TS - ry;
      const off = row % 2 ? 5 : 0;
      for (let x = x0 - off; x < x1; x += TS) {
        const a = Math.max(x, x0), b = Math.min(x + TS, x1);
        if (b <= a) continue;
        const h = hash(x + off + 1000, row);
        g.fillStyle = T.walk.tones[h < 0.33 ? 0 : h < 0.66 ? 1 : 2];
        g.fillRect(a, y, b - a, TS);
        g.fillStyle = T.walk.joint;
        g.fillRect(a, y, b - a, 1);
        if (x >= x0) g.fillRect(x, y, 1, TS);
        if (h > 0.9) { g.fillStyle = T.walk.speck; g.fillRect(a + 3, y + 4, 1, 1); g.fillRect(a + 4, y + 5, 1, 1); g.fillRect(a + 5, y + 5, 1, 1); }
      }
    }
  }

  function drawMid(g) {
    g.clearRect(0, 0, S.W, S.H);
    if (!facades.length) return;
    g.fillStyle = T.midBg;
    g.fillRect(S.zone.R, 0, S.W - S.zone.R, S.H);
    for (const f of facades) {
      if (!S.visible(f.y, FACADE_H + 10)) continue;
      const x = S.zone.R, y = S.scr(f.y);
      g.drawImage(f.c, x, y);
      for (const w of f.wins) {
        if (w.lamp || S.night <= w.at) continue;
        g.fillStyle = T.litGlass;
        g.fillRect(x + w.x, y + w.y, w.w, w.h);
        g.fillStyle = 'rgba(80, 40, 20, 0.35)';
        if (w.bars) for (let b = 0; b < w.w; b += 2) g.fillRect(x + w.x + b, y + w.y, 1, w.h);
        else { g.fillRect(x + w.x + 3, y + w.y, 1, w.h); if (w.cross) g.fillRect(x + w.x, y + w.y + 4, w.w, 1); }
      }
    }
  }

  function drawNear(g) {
    const { W, H, pathX0, pathX1, zone } = S;
    g.clearRect(0, 0, W, H);
    const ry = Math.round(S.sy);
    drawWalk(g, Math.max(0, zone.L), pathX0 - 3);
    drawWalk(g, pathX1 + 3, Math.min(W, zone.R));
    brick.setTransform(new DOMMatrix().translate(0, -ry));
    g.fillStyle = brick;
    g.fillRect(pathX0, 0, pathX1 - pathX0, H);
    for (const [x, inner] of [[pathX0 - 3, pathX0 - 1], [pathX1, pathX1]]) {
      g.fillStyle = T.curb.top; g.fillRect(x, 0, 3, H);
      g.fillStyle = T.curb.edge; g.fillRect(inner, 0, 1, H);
    }
    g.fillStyle = 'rgba(70, 40, 40, 0.22)';
    g.fillRect(pathX0, 0, 1, H); g.fillRect(pathX1 - 1, 0, 1, H);
    drawInlay(g);
    g.fillStyle = T.moss;
    for (let row = Math.floor(S.sy / 7); row < Math.floor(S.sy / 7) + H / 7 + 1; row++) {
      if (hash(row, 77) > 0.82) g.fillRect(pathX0 - 4, row * 7 - ry, 1, 2);
      if (hash(row, 91) > 0.82) g.fillRect(pathX1 + 3, row * 7 - ry + 3, 1, 2);
    }

    const things = [];
    const add = (y, d) => things.push({ y, d });
    for (const p of planters) if (S.visible(p.y)) add(p.y, () => { shadow(g, p.x, S.scr(p.y) - 1, T.planter.w); g.drawImage(T.planter.c, p.x, S.scr(p.y) - T.planter.h); });
    if (bench && zone.L > 0 && S.visible(bench.y)) add(bench.y, () => { shadow(g, bench.x, S.scr(bench.y) - 1, BENCH.w); g.drawImage(BENCH.c, bench.x, S.scr(bench.y) - BENCH.h); });
    for (const p of props) {
      if (!S.visible(p.y, p.h || 40)) continue;
      add(p.y - 0.5, () => {
        if (p.draw) { p.draw(g, p.x, S.scr(p.y), S); return; }
        const y = S.scr(p.y) - p.s.h;
        shadow(g, p.x + 1, S.scr(p.y) - 1, p.s.w - 2);
        g.drawImage(p.s.c, p.x, y);
        if (T.propExtra) T.propExtra(g, p, p.x, y, S);
      });
    }
    if (chapo && S.visible(chapo.y)) {
      const fr = CHAPO[Math.floor(S.t / 40) % 2];
      add(chapo.y, () => {
        shadow(g, chapo.x, S.scr(chapo.y) - 1, fr.w);
        g.drawImage(fr.c, chapo.x, S.scr(chapo.y) - fr.h);
        if (!reduce) {
          const z = S.t % 90;
          if (z < 60) { g.fillStyle = '#6B6478'; g.fillRect(chapo.x - 2 - Math.floor(z / 30), S.scr(chapo.y) - 12 - Math.floor(z / 8), 3, 1); }
        }
      });
    }
    for (const l of S.lamps) {
      if (!S.visible(l.y, 70)) continue;
      add(l.y, () => {
        shadow(g, l.x + 1, S.scr(l.y) - 1, 12);
        g.drawImage((l.level > 0.35 ? T.lamp.on : T.lamp.off).c, l.x - 1, S.scr(l.y) - T.lamp.on.h);
        if (l.level > 0.6 && !reduce) {
          const p = lightAt(l);
          g.fillStyle = '#F7EBD0';
          for (let m = 0; m < 2; m++) {
            const a = S.t * (0.13 + m * 0.05) + l.i * 2 + m * 3;
            g.fillRect(Math.round(p.x + Math.cos(a) * (5 + m)), Math.round(p.y + Math.sin(a * 1.3) * 4), 1, 1);
          }
        }
      });
    }
    if (npc && S.visible(npc.y, 30)) add(npc.y, () => drawNpc(g));
    if (T.things) T.things(g, S, add);
    if (kitty.state !== 'hidden' && S.visible(kitty.y, 20)) add(kitty.y, () => drawCat(g));
    things.sort((a, b) => a.y - b.y).forEach((o) => o.d());

    if (T.overlay) T.overlay(g, S);
    if (hamster && S.visible(hamster.f.y, FACADE_H)) {
      const x = zone.R + hamster.w.x, y = S.scr(hamster.f.y) + hamster.w.y;
      g.drawImage(HAMSTER.c, x - 1, y + 4);
      g.drawImage(JAR.c, x + 4, y + 5);
    }
    if (T.near) T.near(g, S);
  }

  // el nombre de la ciudad incrustado en el empedrado, con piedras de otro tono
  let inlayY = null;
  function drawInlay(g) {
    if (inlayY === null || !S.visible(inlayY, 30)) return;
    const word = T.inlay.word, s = 3;
    const w = MC.textWidth(word, s);
    if (w > S.pathX1 - S.pathX0 - 8) return;
    const x0 = Math.round((S.pathX0 + S.pathX1 - w) / 2), y0 = S.scr(inlayY) - 7;
    MC.text(g, word, x0, y0, null, s, (gg, x, y) => {
      gg.fillStyle = T.inlay.stone; gg.fillRect(x, y, 3, 3);
      gg.fillStyle = T.inlay.lit; gg.fillRect(x, y, 2, 1);
      gg.fillStyle = T.inlay.shade; gg.fillRect(x, y + 2, 3, 1);
    });
  }

  function drawCat(g) {
    const k = kitty, y = S.scr(k.y);
    let s;
    if (k.state === 'run') s = cat.run;
    else if (k.state === 'sit') s = (S.t % 120) < 6 ? cat.blink : cat.sit;
    else s = Math.floor(S.t / 6) % 2 ? cat.walkA : cat.walkB;
    const img = k.dir > 0 ? s.r : s.l;
    shadow(g, Math.round(k.x) + 2, y - 1, img.w - 4);
    g.drawImage(img.c, Math.round(k.x), y - img.h);
  }

  function drawNpc(g) {
    const n = npc, y = S.scr(n.y);
    const fr = n.frames[Math.floor(S.t / n.rate) % 2];
    shadow(g, Math.round(n.x - fr.w / 2) + 1, y - 1, fr.w - 2);
    g.drawImage(fr.c, Math.round(n.x - fr.w / 2), y - fr.h);
    if (T.npcExtra) T.npcExtra(g, n, n.x, y - fr.h, S);
  }

  function drawLight(dark, glow) {
    const { W, H, night } = S;
    dark.clearRect(0, 0, W, H);
    glow.clearRect(0, 0, W, H);
    const anyLamp = S.lamps.some((l) => l.level > 0.01 && S.visible(l.y, 80));
    if (night < 0.01 && !anyLamp) return;

    dark.globalCompositeOperation = 'source-over';
    dark.fillStyle = `rgba(22, 15, 38, ${0.8 * night})`;
    dark.fillRect(0, 0, W, H);
    dark.globalCompositeOperation = 'destination-out';
    glow.globalCompositeOperation = 'lighter';

    const hole = (x, y, r, a) => {
      const gr = dark.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, `rgba(0,0,0,${a})`);
      gr.addColorStop(0.45, `rgba(0,0,0,${a * 0.6})`);
      gr.addColorStop(1, 'rgba(0,0,0,0)');
      dark.fillStyle = gr;
      dark.fillRect(x - r, y - r, r * 2, r * 2);
    };
    const shine = (x, y, r, a, color = '255, 196, 120') => {
      const gr = glow.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, `rgba(${color}, ${a})`);
      gr.addColorStop(1, `rgba(${color}, 0)`);
      glow.fillStyle = gr;
      glow.fillRect(x - r, y - r, r * 2, r * 2);
    };

    for (const l of S.lamps) {
      if (l.level < 0.01 || !S.visible(l.y, 80)) continue;
      const p = lightAt(l);
      hole(p.x, p.y + 18, 44, 0.85 * l.level);
      shine(p.x, p.y, 8, 0.85 * l.level);
      shine(p.x, p.y + 20, 28, (0.12 + 0.12 * night) * l.level);
    }
    for (const f of facades) {
      if (!S.visible(f.y, FACADE_H)) continue;
      for (const w of f.wins) {
        if (night <= w.at) continue;
        const wx = S.zone.R + w.x + w.w / 2, wy = S.scr(f.y) + w.y + w.h / 2;
        hole(wx, wy, w.lamp ? 7 : 10, 0.7);
        shine(wx, wy, w.lamp ? 4 : 6, 0.25);
      }
    }
    if (night > 0.55 && S.zone.L > 20 && !reduce) {
      for (const f of flies) {
        const x = 18 + f.x * (S.zone.L - 22) + Math.sin(S.t * 0.03 + f.p) * 6;
        const y = f.y * H + Math.cos(S.t * 0.025 + f.p) * 8;
        const a = (Math.sin(S.t * 0.08 + f.p * 3) + 1) / 2 * Math.min(1, (night - 0.55) * 2.2);
        shine(x, y, 3, 0.9 * a, '214, 245, 138');
        hole(x, y, 3, 0.6 * a);
      }
    }

    if (T.lights) T.lights(S, hole, shine);

    dark.globalCompositeOperation = 'source-over';
    for (const l of S.lamps) {
      if (l.level < 0.01 || !S.visible(l.y, 80)) continue;
      const p = lightAt(l), y = p.y + 16;
      const gr = dark.createRadialGradient(p.x, y, 0, p.x, y, 40);
      gr.addColorStop(0, `rgba(255, 168, 92, ${0.2 * l.level * night + 0.03 * l.level})`);
      gr.addColorStop(1, 'rgba(255, 168, 92, 0)');
      dark.fillStyle = gr;
      dark.fillRect(p.x - 40, y - 40, 80, 80);
    }
  }

  /* ---------- vida en la calle ---------- */

  function updateCat() {
    const k = kitty;
    if (reduce || S.zone.L < 30) { k.state = 'hidden'; return; }
    if (k.state === 'hidden') {
      if (--k.next > 0) return;
      k.side = Math.random() < 0.5 ? 'L' : 'R';
      k.y = S.sy + S.H * (0.5 + Math.random() * 0.3);
      k.dir = k.side === 'L' ? 1 : -1;
      k.x = k.side === 'L' ? -18 : S.W + 2;
      k.home = k.x;
      k.target = k.side === 'L' ? S.pathX0 - 24 : S.pathX1 + 6;
      k.state = 'walk';
      k.leaving = false;
      return;
    }
    const near = Math.hypot(pointer.x - (k.x + 8), pointer.y - (S.scr(k.y) - 5)) < 16;
    if (near && k.state !== 'run') { k.state = 'run'; k.dir = k.side === 'L' ? -1 : 1; }
    if (k.state === 'walk') {
      k.x += 0.32 * k.dir;
      if ((k.dir > 0 && k.x >= k.target) || (k.dir < 0 && k.x <= k.target)) {
        if (k.leaving) { k.state = 'hidden'; k.next = (25 + Math.random() * 25) * 30; }
        else { k.state = 'sit'; k.timer = (6 + Math.random() * 6) * 30; }
      }
    } else if (k.state === 'sit') {
      if (--k.timer <= 0) { k.state = 'walk'; k.leaving = true; k.dir = k.side === 'L' ? -1 : 1; k.target = k.home; }
    } else if (k.state === 'run') {
      k.x += 2.4 * k.dir;
      if (k.x < -20 || k.x > S.W + 20) { k.state = 'hidden'; k.next = (20 + Math.random() * 25) * 30; }
    }
    if (k.state !== 'hidden' && Math.abs(S.scr(k.y) - S.H / 2) > S.H * 1.2) { k.state = 'hidden'; k.next = 10 * 30; }
  }

  function updateNpc() {
    if (reduce) { npc = null; return; }
    if (!npc) {
      if (--npcNext > 0) return;
      npc = T.npc(S, pick);
      if (!npc) { npcNext = 8 * 30; return; }
      npc.y = npc.dir > 0 ? S.sy - 6 : S.sy + S.H + 20;
      return;
    }
    npc.y += npc.speed * npc.dir;
    if (S.scr(npc.y) > S.H + 30 || S.scr(npc.y) < -40) { npc = null; npcNext = (10 + Math.random() * 14) * 30; }
  }

  function updateLamps() {
    for (const l of S.lamps) {
      const auto = S.night > 0.28 + (l.i % 4) * 0.05;
      const want = l.manual === null ? auto : l.manual;
      if (reduce) { l.level = want ? 1 : 0; continue; }
      if (want && l.level < 0.05 && l.flick === 0) l.flick = 14;
      if (l.flick > 0) { l.flick--; l.level = l.flick % 4 < 2 ? 0.55 : 0.1; if (l.flick === 0) l.level = 0.6; continue; }
      l.level += ((want ? 1 : 0) - l.level) * 0.08;
    }
  }

  function nightTarget() {
    if (mode === 'night') return 1;
    if (mode === 'day') return 0;
    const max = document.documentElement.scrollHeight - innerHeight;
    return smooth(0.06, 0.85, max > 0 ? scrollY / max : 0);
  }

  /* ---------- ciclo ---------- */

  function frame() {
    tick();
    render();
  }

  // dibujar: la parte entera del scroll alinea los pixeles, la fracción desliza los lienzos
  let lastY = -1;
  function render() {
    lastY = scrollY;
    if (MC.plaza && MC.plaza.pv >= 1 && MC.plaza.p >= 1) return;
    S.sy = Math.floor(scrollY / PX);
    const sub = scrollY - S.sy * PX;
    for (const l of Object.values(layers)) l.c.style.setProperty('--sub', (-sub).toFixed(2) + 'px');
    T.far(layers.far.x, S);
    drawMid(layers.mid.x);
    drawNear(layers.near.x);
    drawLight(layers.dark.x, layers.glow.x);
  }

  function tick() {
    if (MC.plaza && MC.plaza.pv >= 1 && MC.plaza.p >= 1) { S.t++; return; }
    S.sy = Math.floor(scrollY / PX);
    const target = nightTarget();
    S.night += (target - S.night) * (reduce ? 1 : 0.06);
    if (Math.abs(target - S.night) < 0.002) S.night = target;
    updateLamps();
    updateCat();
    updateNpc();
    if (T.update) T.update(S);
    if (S.t % 3 === 0) drawMap();
    // los mariachis se oyen más fuerte mientras pasas junto a ellos
    if (S.t % 6 === 0 && MC.sound && MC.sound.on && !(MC.plaza && MC.plaza.visible)) {
      const m = T.id === 'jalisco' && MC.jal ? props.find((p) => p.draw === MC.jal.mariachis) : null;
      if (m) MC.sound.music('mariachi', Math.max(0, 1 - Math.abs(S.scr(m.y) - S.H / 2) / (S.H * 0.8)));
      else MC.sound.music(null);
    }
    S.t++;
  }

  let last = 0, running = true;
  function loop(ms) {
    if (!running) return;
    if (ms - last >= 33) { last = ms; frame(); }
    else if (scrollY !== lastY) render();
    requestAnimationFrame(loop);
  }

  /* ---------- mapa pixel: solo indica dónde estás ---------- */

  // Américas y Europa, de 130°O a 30°E y de 70°N a 10°N; cada celda son 4° por 3°
  const LAND = [
    [[0, 2], [4, 8], [10, 12], [14, 15], [19, 26], [36, 39]], [[0, 16], [19, 25], [27, 28], [35, 39]],
    [[0, 8], [13, 17], [20, 22], [34, 36], [38, 39]], [[0, 8], [12, 17], [21, 21], [31, 31], [34, 36], [38, 39]],
    [[0, 11], [13, 17], [31, 32], [34, 36], [38, 39]], [[0, 16], [18, 18], [30, 32], [34, 39]],
    [[1, 15], [17, 17], [32, 39]], [[1, 16], [32, 39]], [[2, 15], [32, 35], [37, 39]],
    [[2, 14], [30, 33], [35, 36], [38, 39]], [[2, 13], [30, 32], [36, 36], [38, 39]], [[3, 13], [31, 35], [39, 39]],
    [[3, 12], [30, 39]], [[4, 4], [6, 9], [12, 12], [29, 39]], [[4, 4], [6, 8], [12, 12], [29, 39]],
    [[5, 8], [11, 13], [29, 39]], [[6, 8], [10, 10], [14, 15], [28, 39]], [[7, 10], [13, 13], [28, 39]],
    [[9, 11], [28, 39]], [[11, 11], [14, 16], [29, 39]]
  ];
  const PINS = { jalisco: { x: 13, y: 32 }, gouda: { x: 69, y: 11 } };
  const mapCanvas = document.getElementById('mapa');
  const mapG = mapCanvas ? mapCanvas.getContext('2d') : null;
  function drawMap() {
    if (!mapG) return;
    const g = mapG;
    g.clearRect(0, 0, 80, 40);
    LAND.forEach((runs, r) => runs.forEach(([a, b]) => {
      g.fillStyle = '#6A5D85'; g.fillRect(a * 2, r * 2, (b - a + 1) * 2, 2);
    }));
    LAND.forEach((runs, r) => runs.forEach(([a, b]) => {
      g.fillStyle = '#7F72A0'; g.fillRect(a * 2, r * 2, (b - a + 1) * 2, 1);
    }));
    // ruta punteada entre las dos ciudades
    const A = PINS.jalisco, B = PINS.gouda, C = { x: 38, y: 0 };
    g.fillStyle = '#978EAB';
    for (let i = 2; i < 40; i++) {
      if (i % 3 === 0) continue;
      const u = i / 40, x = (1 - u) ** 2 * A.x + 2 * (1 - u) * u * C.x + u * u * B.x, y = (1 - u) ** 2 * A.y + 2 * (1 - u) * u * C.y + u * u * B.y;
      g.fillRect(Math.round(x), Math.round(y), 1, 1);
    }
    const pulse = reduce ? 1 : (Math.sin(S.t * 0.12) + 1) / 2;
    for (const [id, p] of Object.entries(PINS)) {
      const on = id === T.id;
      if (on) {
        g.fillStyle = `rgba(244, 194, 122, ${0.25 + 0.35 * pulse})`;
        g.fillRect(p.x - 2, p.y - 1, 6, 4); g.fillRect(p.x - 1, p.y - 2, 4, 6);
      }
      g.fillStyle = '#1F1A2B'; g.fillRect(p.x - 1, p.y - 1, 4, 4);
      g.fillStyle = on ? '#F4C27A' : '#978EAB'; g.fillRect(p.x, p.y, 2, 2);
    }
  }

  /* ---------- ciudad y textos ---------- */

  const cityBtn = document.getElementById('city');
  function applyCity() {
    document.documentElement.dataset.city = T.id;
    document.querySelectorAll('[data-city]').forEach((el) => { if (el !== document.documentElement) el.hidden = el.dataset.city !== T.id; });
    cityLabels();
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', T.bg);
    drawMap();
    document.dispatchEvent(new CustomEvent('mc:city', { detail: T.id }));
  }
  function cityLabels() {
    if (!cityBtn) return;
    const other = T.id === 'gouda' ? 'Jalisco' : 'Gouda';
    cityBtn.dataset.current = T.id;
    cityBtn.setAttribute('aria-label', MC.t(`Ciudad: ${T.label}. Cambiar a ${other}`, `City: ${T.id === 'gouda' ? 'Gouda' : 'Guadalajara'}. Switch to ${other === 'Jalisco' ? 'Guadalajara' : 'Gouda'}`));
    cityBtn.title = MC.t(`Ir a ${other}`, `Go to ${other === 'Jalisco' ? 'Guadalajara' : 'Gouda'}`);
  }
  if (cityBtn) {
    cityBtn.addEventListener('click', () => {
      T = MC.themes[T.id === 'gouda' ? 'jalisco' : 'gouda'];
      npc = null;
      kitty.state = 'hidden'; kitty.next = 4 * 30;
      applyCity();
      layout();
      frame();
    });
  }

  /* ---------- interacción ---------- */

  addEventListener('pointermove', (e) => { pointer.x = e.clientX / PX; pointer.y = e.clientY / PX; });
  document.addEventListener('pointerleave', () => { pointer.x = pointer.y = -999; });

  addEventListener('click', (e) => {
    if (e.target.closest('.panel, .side, .controls, a, button, .plaza')) return;
    const x = e.clientX / PX, y = e.clientY / PX;
    for (const l of S.lamps) {
      const p = lightAt(l);
      if (Math.abs(x - p.x) < 8 && y > p.y - 10 && y < p.y + 40) {
        l.manual = !(l.manual === null ? l.level > 0.5 : l.manual);
        if (reduce) frame();
        break;
      }
    }
  });

  const btn = document.getElementById('daynight');
  const labels = () => ({
    auto: [MC.t('Hora del día: automática según el scroll', 'Time of day: follows the scroll'), MC.t('Hora: automática', 'Time: automatic')],
    night: [MC.t('Hora del día: siempre de noche', 'Time of day: always night'), MC.t('Hora: noche', 'Time: night')],
    day: [MC.t('Hora del día: siempre de día', 'Time of day: always day'), MC.t('Hora: día', 'Time: day')]
  })[mode];
  const modeLabels = () => { btn.setAttribute('aria-label', labels()[0]); btn.title = labels()[1]; };
  modeLabels();
  document.addEventListener('mc:lang', () => { modeLabels(); cityLabels(); });
  btn.addEventListener('click', () => {
    mode = { auto: 'night', night: 'day', day: 'auto' }[mode];
    btn.dataset.mode = mode;
    modeLabels();
    for (const l of S.lamps) if (!l.now) l.manual = null;
    if (reduce) frame();
  });

  const stops = [...document.querySelectorAll('#inicio, #quien-soy, #experiencia .chapter-title, .job, #estudios, #certificaciones, #proyectos, #herramientas, #fin, #plaza')];
  const current = () => {
    const middle = scrollY + innerHeight / 2;
    let idx = 0;
    stops.forEach((s, i) => { if (absTop(s) <= middle) idx = i; });
    return idx;
  };
  // Viaje lento y elegante: arranca y llega despacito, dura según la distancia.
  // Si tocas el trackpad o la pantalla a medio viaje, se detiene y te deja el control.
  let trip = null;
  const html = document.documentElement;
  const easeInOut = (t) => (t < 0.5 ? 16 * t ** 5 : 1 - Math.pow(-2 * t + 2, 5) / 2) * 0.35 + (t < 0.5 ? 4 * t ** 3 : 1 - Math.pow(-2 * t + 2, 3) / 2) * 0.65;
  function endTrip() { if (!trip) return; cancelAnimationFrame(trip.raf); trip = null; html.style.scrollBehavior = ''; }
  for (const ev of ['wheel', 'touchstart', 'keydown', 'mousedown']) addEventListener(ev, (e) => { if (trip && !(e.target.closest && e.target.closest('.side, .mbar, .msheet'))) endTrip(); }, { passive: true });
  function travel(y, cine) {
    const max = html.scrollHeight - innerHeight;
    y = clamp(y, 0, max);
    if (reduce) { html.style.scrollBehavior = 'auto'; scrollTo(0, y); html.style.scrollBehavior = ''; return; }
    endTrip();
    const y0 = scrollY, dy = y - y0;
    if (Math.abs(dy) < 2) return;
    const dur = cine ? clamp(1800 + Math.sqrt(Math.abs(dy)) * 18, 2200, 3800) : clamp(700 + Math.sqrt(Math.abs(dy)) * 20, 1000, 2500);
    const t0 = performance.now();
    html.style.scrollBehavior = 'auto';
    trip = {};
    const step = (now) => {
      if (!trip) return;
      const k = Math.min(1, (now - t0) / dur);
      scrollTo(0, y0 + dy * easeInOut(k));
      if (k < 1) trip.raf = requestAnimationFrame(step); else endTrip();
    };
    trip.raf = requestAnimationFrame(step);
  }
  // ir a una parada: centrada en pantalla (si cabe); la plaza, hasta el fondo y con viaje largo
  const goTo = (el) => {
    if (typeof el === 'string') el = document.querySelector(el);
    if (!el) return;
    if (el.id === 'plaza') { travel(html.scrollHeight, true); return; }
    const target = el.id === 'experiencia' ? el.querySelector('.chapter-title') : el;
    const top = absTop(target), h = target.offsetHeight;
    travel(h < innerHeight * 0.8 ? top + h / 2 - innerHeight / 2 : top - innerHeight * 0.12);
  };
  MC.goTo = goTo;
  const go = (d) => goTo(stops[clamp(current() + d, 0, stops.length - 1)]);
  document.getElementById('up').addEventListener('click', () => go(-1));
  document.getElementById('down').addEventListener('click', () => go(1));

  const navLinks = [...document.querySelectorAll('.side a[href]')];
  navLinks.forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault();
    goTo(document.querySelector(a.getAttribute('href')));
  }));
  const io = new IntersectionObserver((entries) => {
    for (const en of entries) {
      if (!en.isIntersecting) continue;
      navLinks.forEach((a) => a.setAttribute('aria-current', a.getAttribute('href') === '#' + en.target.id ? 'true' : 'false'));
    }
  }, { rootMargin: '-45% 0px -45% 0px' });
  document.querySelectorAll('.stop[id], #plaza').forEach((s) => io.observe(s));

  /* ---------- arranque ---------- */

  applyCity();
  layout();
  addEventListener('resize', () => { layout(); if (reduce) frame(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { layout(); if (reduce) frame(); });

  if (reduce) {
    frame();
    addEventListener('scroll', frame, { passive: true });
  } else {
    document.addEventListener('visibilitychange', () => {
      running = !document.hidden;
      if (running) requestAnimationFrame(loop);
    });
    requestAnimationFrame(loop);
  }

  try {
    console.log('%c /\\_/\\\n( o.o )  si dejas al gato en paz, se sienta junto a un farol.\n > ^ <   los faroles se prenden con un clic. hoy toca: ' + T.label, 'font-family: monospace; color: #6A4C93');
  } catch (e) { /* nada */ }
}
