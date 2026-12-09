/* Un paseo por Gouda.
   La calle se dibuja a baja resolución (1 pixel = 4 px de pantalla) en cuatro capas:
   lejos (borroso), cerca (nítido), oscuridad con huecos de luz y brillo de faroles. */

{
  const PX = 4;
  const OUTLINE = '#2B2734';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const layers = {};
  for (const id of ['far', 'near', 'dark', 'glow']) {
    const c = document.getElementById(id);
    layers[id] = { c, x: c.getContext('2d') };
  }

  /* ---------- utilidades ---------- */

  let seed = 7;
  const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

  // Convierte un dibujo de letras en un sprite con contorno de un pixel
  function sprite(rows, pal, outline = true) {
    const w = Math.max(...rows.map((r) => r.length));
    rows = rows.map((r) => r.padEnd(w, '.'));
    const h = rows.length;
    const c = document.createElement('canvas');
    c.width = w + 2; c.height = h + 2;
    const g = c.getContext('2d');
    const on = (r, k) => r >= 0 && r < h && k >= 0 && k < w && rows[r][k] !== '.';
    if (outline) {
      g.fillStyle = OUTLINE;
      for (let r = -1; r <= h; r++) {
        for (let k = -1; k <= w; k++) {
          if (!on(r, k) && (on(r - 1, k) || on(r + 1, k) || on(r, k - 1) || on(r, k + 1))) g.fillRect(k + 1, r + 1, 1, 1);
        }
      }
    }
    for (let r = 0; r < h; r++) {
      for (let k = 0; k < w; k++) {
        const ch = rows[r][k];
        if (ch !== '.' && pal[ch]) { g.fillStyle = pal[ch]; g.fillRect(k + 1, r + 1, 1, 1); }
      }
    }
    return { c, w: w + 2, h: h + 2 };
  }

  const mirror = (rows) => rows.map((r) => [...r].reverse().join(''));

  /* ---------- dibujos ---------- */

  const LAMP_ROWS = [
    '.....kk.....',
    '....kkkk....',
    '...kkkkkk...',
    '..kkkkkkkk..',
    '...kyyyyk...',
    '...kyYYyk...',
    '...kyYYyk...',
    '...kyyyyk...',
    '..kkkkkkkk..',
    '....kkkk....',
    '.....kk.....',
    '..gfFkkfFg..',
    '.fFgfkkFgfF.',
    'fFfFgkkfFgFf',
    'gfFfFkkFfFfg',
    '.gFfgkkgfFg.',
    '..ggbkkbgg..',
    '...bbkkbb...',
    ...Array(24).fill('.....kk.....'),
    '....kkkk....',
    '...kkkkkk...',
    '..kkkkkkkk..'
  ];
  const lampPal = (lit) => ({
    k: '#2B2734', b: '#6B4A33', g: '#5E8A4E', f: '#EE7FA0', F: '#C9364F',
    y: lit ? '#FFD27A' : '#C9C3B0', Y: lit ? '#FFF2C4' : '#DDD8C8'
  });
  const LAMP = { off: sprite(LAMP_ROWS, lampPal(false)), on: sprite(LAMP_ROWS, lampPal(true)) };
  const LAMP_GLASS = { x: 6, y: 6 };

  const PLANTER = sprite([
    '..F.f..F.f.F..',
    '.fFgfFgfFgfFf.',
    'gfgFgfgfFgfgFg',
    'wwwwwwwwwwwwww',
    'wWwwwwwwwwwwWw',
    'wWwwwwwwwwwwWw',
    '.WWWWWWWWWWWW.'
  ], { f: '#F0A8C0', F: '#E05A7A', g: '#5E8A4E', w: '#A9805A', W: '#7C5A3D' });

  const BENCH = sprite([
    'wwwwwwwwwwwwwwww',
    'WWWWWWWWWWWWWWWW',
    'wwwwwwwwwwwwwwww',
    '.k............k.',
    'kkkkkkkkkkkkkkkk',
    '.k............k.',
    '.k............k.'
  ], { w: '#A9805A', W: '#7C5A3D', k: '#2B2734' });

  const catPal = { g: '#8C879A', G: '#6A6579', w: '#F3F0F6', p: '#E8A3B0', e: '#2B2734' };
  const CAT_WALK_A = [
    '............g.g.',
    '...........ggggg',
    'g..........gegeg',
    '.g.........ggpgg',
    '.gGgGgGgGgggwgg.',
    '..gGgGgGgGgwwg..',
    '..gggggggggww...',
    '..g.g.....g.g...',
    '..w.w.....w.w...'
  ];
  const CAT_WALK_B = [
    '............g.g.',
    '...........ggggg',
    'g..........gegeg',
    '.g.........ggpgg',
    '.gGgGgGgGgggwgg.',
    '..gGgGgGgGgwwg..',
    '..gggggggggww...',
    '...g.g.....g.g..',
    '...w.w.....w.w..'
  ];
  const CAT_SIT = [
    '.......g.g..',
    '......ggggg.',
    '......gegeg.',
    '......ggpgg.',
    '.......wgg..',
    '.....gggwg..',
    '....ggggwwg.',
    '...gGgGgwwg.',
    'g..ggggggwg.',
    '.gggggggwwg.',
    '...ww...ww..'
  ];
  const CAT_BLINK = CAT_SIT.map((r, i) => (i === 2 ? '......ggggg.' : r));
  const CAT_RUN = [
    '.............g.g',
    '............gggg',
    'gg..........gegg',
    '..ggGgGgGgGggpgg',
    '...gGgGgGgGgggg.',
    '..g.gggggggg.g..',
    '.w............w.'
  ];
  const cat = {};
  for (const [name, rows] of Object.entries({ walkA: CAT_WALK_A, walkB: CAT_WALK_B, sit: CAT_SIT, blink: CAT_BLINK, run: CAT_RUN })) {
    cat[name] = { r: sprite(rows, catPal), l: sprite(mirror(rows), catPal) };
  }

  const PERSON = (face) => [
    '..hhh..',
    '.hhhhh.',
    face ? '.hsssh.' : '.hhhhh.',
    face ? '..sss..' : '..hhh..',
    '.ccccc.',
    'ccccccc',
    'scccccs',
    '.ccccc.',
    '.ccccc.',
    '.dd.dd.',
    '.dd.dd.'
  ];
  const LEGS_A = ['.dd.dd.', '.kk..d.'];
  const LEGS_B = ['.dd.dd.', '..d.kk.'];
  const peoplePal = [
    { h: '#3B2B26', s: '#E2B49A', c: '#7A5C9E', d: '#3C3A4A', k: '#2B2734' },
    { h: '#C9A06A', s: '#F0CDB8', c: '#D9A441', d: '#4A4A5E', k: '#2B2734' },
    { h: '#1F1C24', s: '#B9876A', c: '#3E7A7A', d: '#2F2D3B', k: '#2B2734' },
    { h: '#8A4B3A', s: '#E9C2A8', c: '#B8435A', d: '#3C3A4A', k: '#2B2734' }
  ];
  function personSprites(pal, face) {
    const base = PERSON(face);
    return [sprite([...base, ...LEGS_A], pal), sprite([...base, ...LEGS_B], pal)];
  }

  const UMBRELLA = sprite(['..uuuuu..', '.uuuuuuu.', 'uuuuuuuuu', '....k....', '....k....'], { u: '#4E3D73', k: '#2B2734' });

  const CYCLIST = (pal) => [
    sprite([...PERSON(true).slice(0, 8), 'kkkkkkk', '...k...', '...k...', '...k...', '...k...'], pal),
    sprite([...PERSON(true).slice(0, 8), 'kkkkkkk', '...k...', '...k...', '...k...', '..k.k..'], pal)
  ];

  const nalaPal = { w: '#F6F3EE', c: '#E3D5BC', e: '#2B2734', n: '#3A2F2A' };
  const NALA = [
    sprite(['.w....w.', 'cww..wwc', '.wwwwww.', '.wewwew.', '..wwww..', '..wnnw..', '.wwwwww.', '.wcwwcw.', '.w....w.', '.c......'], nalaPal),
    sprite(['.w....w.', 'cww..wwc', '.wwwwww.', '.wewwew.', '..wwww..', '..wnnw..', '.wwwwww.', '.wcwwcw.', '.w....w.', '......c.'], nalaPal)
  ];

  const chapoPal = { b: '#1E1F24', g: '#5E636B', w: '#F3F0F6' };
  const CHAPO = [
    sprite(['..bg...................', '.bbbb..................', 'bbgbbb...............gb', 'bgggbbbgbbbbgbbbbgbbbbb', 'wwbbgbbbbbbgbbbbbbgbbb.', 'wwwbbbbgbbbbbbgbbbbbbb.', 'wwwbbbbbbbbbbbbbbbbbb..', '.w..ww...........ww.ww.'], chapoPal),
    sprite(['..bg...................', '.bbbb..................', 'bbgbbb.bbgbbbbbbgbbb.gb', 'bgggbbbgbbbbgbbbbgbbbbb', 'wwbbgbbbbbbgbbbbbbgbbb.', 'wwwbbbbgbbbbbbgbbbbbbb.', 'wwwbbbbbbbbbbbbbbbbbb..', '.w..ww...........ww.ww.'], chapoPal)
  ];

  const HAMSTER = sprite(['.hh.hh', 'hhhhhh', 'hhhhek', 'HHhhhp', '.HHhh.'], { h: '#A46A3C', H: '#E2B88E', e: '#2B2734', p: '#E08C8C', k: '#A46A3C' });
  const JAR = sprite(['.ll.', 'llll', 'JJJJ', 'JrrJ', 'JJJJ'], { l: '#F6F5EE', J: '#4A2818', r: '#C7372C' });

  /* ---------- estado ---------- */

  let W = 0, H = 0, worldH = 0, sy = 0;
  let pathX0 = 0, pathX1 = 0, lane = { L: 0, R: 0 }, zone = { L: 0, R: 0 };
  let lamps = [], planters = [], trees = [], facades = [], bench = null, chapo = null, hamsterSpot = null;
  let brick = null;
  let night = 0, mode = 'auto';
  let t = 0;
  const pointer = { x: -999, y: -999 };

  const kitty = { state: 'hidden', next: 6 * 30 };
  let npc = null, npcNext = 9 * 30;

  /* ---------- adoquín (aparejo de canasta, como en las plazas holandesas) ---------- */

  function makeBrickTile() {
    const c = document.createElement('canvas');
    c.width = 16; c.height = 16;
    const g = c.getContext('2d');
    const tones = ['#B37A6B', '#A87063', '#BC8577', '#9F675B'];
    g.fillStyle = '#8A5A50';
    g.fillRect(0, 0, 16, 16);
    let s = 3;
    const tone = () => { s = (s * 31 + 7) % 97; return tones[s % tones.length]; };
    for (let by = 0; by < 2; by++) {
      for (let bx = 0; bx < 2; bx++) {
        const ox = bx * 8, oy = by * 8, horizontal = (bx + by) % 2 === 0;
        for (let i = 0; i < 2; i++) {
          g.fillStyle = tone();
          if (horizontal) g.fillRect(ox, oy + i * 4, 7, 3);
          else g.fillRect(ox + i * 4, oy, 3, 7);
        }
      }
    }
    return c;
  }

  /* ---------- composición de la calle ---------- */

  function layout() {
    W = Math.ceil(innerWidth / PX);
    H = Math.ceil(innerHeight / PX);
    for (const l of Object.values(layers)) {
      l.c.width = W; l.c.height = H;
      l.x.imageSmoothingEnabled = false;
    }
    worldH = Math.ceil(document.documentElement.scrollHeight / PX);

    const panel = Math.min(640, innerWidth - 32);
    const margin = Math.min(72, (innerWidth - panel) / 2);
    const pathW = Math.ceil((panel + margin * 2) / PX);
    pathX0 = Math.floor((W - pathW) / 2);
    pathX1 = pathX0 + pathW;
    const walk = 22;
    zone.L = pathX0 - 2 - walk;
    zone.R = pathX1 + 2 + walk;
    lane.L = pathX0 - 2 - walk / 2;
    lane.R = pathX1 + 2 + walk / 2;

    brick = layers.near.x.createPattern(makeBrickTile(), 'repeat');

    seed = 11;
    lamps = [];
    let side = 'L';
    for (let y = 70, i = 0; y < worldH - 20; y += 108, i++) {
      lamps.push({ x: side === 'L' ? pathX0 - 9 : pathX1 + 3, y, i, level: 0, manual: null, flick: 0 });
      side = side === 'L' ? 'R' : 'L';
    }

    planters = [];
    for (let y = 130; y < worldH; y += 160) {
      const L = Math.floor(y / 160) % 2 === 0;
      planters.push({ x: L ? zone.L + 1 : zone.R - 16, y });
    }

    trees = [];
    if (zone.L > 18) {
      for (let y = 20; y < worldH + 40; y += 46 + Math.floor(rand() * 30)) {
        trees.push({ x: 14 + Math.floor(rand() * Math.max(1, zone.L - 30)), y, r: 9 + Math.floor(rand() * 5) });
      }
    }

    facades = [];
    const colors = ['#9B4A3C', '#6E4F7E', '#5A6A86', '#B58A5C', '#8C3F48'];
    for (let y = 0, i = 0; y < worldH + 60; y += 52, i++) {
      const wins = [];
      for (let r = 0; r < 2; r++) for (let k = 0; k < 2; k++) wins.push({ r, k, at: 0.3 + rand() * 0.6 });
      facades.push({ y, color: colors[i % colors.length], gable: i % 3, wins });
    }

    const at = (id) => { const el = document.getElementById(id); return el ? Math.floor(el.offsetTop / PX) : 0; };
    const who = at('quien-soy'), exp = at('experiencia');
    hamsterSpot = facades.reduce((best, f) => (Math.abs(f.y - who) < Math.abs(best.y - who) ? f : best), facades[0]);
    hamsterSpot.wins[1].at = 0;
    chapo = { x: pathX1 + 2, y: exp + 60 };
    bench = { x: zone.L + 2, y: who + 100 };
  }

  /* ---------- dibujo ---------- */

  const scr = (y) => Math.round(y - sy);
  const visible = (y, h = 60) => y - sy > -h && y - sy < H + h;

  function drawFar(g) {
    g.clearRect(0, 0, W, H);
    // lado izquierdo: pasto y canal
    if (zone.L > 0) {
      g.fillStyle = '#A3BB8E';
      g.fillRect(0, 0, zone.L, H);
      if (zone.L > 40) {
        g.fillStyle = '#8FA6C6';
        g.fillRect(0, 0, 12, H);
        g.fillStyle = '#B9C9DE';
        for (let y = -((sy * 0.5) % 9); y < H; y += 9) g.fillRect(3 + Math.round(Math.sin((y + sy + t * 0.4) * 0.2) * 2), Math.round(y), 4, 1);
        g.fillStyle = '#C3BCCE';
        g.fillRect(12, 0, 2, H);
      }
      for (const tr of trees) {
        if (!visible(tr.y, 40)) continue;
        const cx = tr.x, cy = scr(tr.y);
        g.fillStyle = '#6B4A33';
        g.fillRect(cx - 1, cy, 3, 10);
        for (let yy = -tr.r; yy <= tr.r; yy++) {
          for (let xx = -tr.r; xx <= tr.r; xx++) {
            if (xx * xx + yy * yy > tr.r * tr.r) continue;
            g.fillStyle = yy > tr.r * 0.3 ? '#4E7444' : ((xx + yy) % 2 === 0 && yy < 0 ? '#7FA46A' : '#5E8A4E');
            g.fillRect(cx + xx, cy - tr.r + yy, 1, 1);
          }
        }
      }
    }
    // lado derecho: fachadas holandesas
    if (zone.R < W) {
      const fw = W - zone.R;
      for (const f of facades) {
        if (!visible(f.y, 70)) continue;
        const x = zone.R, y = scr(f.y);
        g.fillStyle = f.color;
        g.fillRect(x, y + 10, fw, 52);
        // remate escalonado
        const steps = f.gable === 0 ? [[0.35, 0], [0.25, 4], [0.15, 7]] : f.gable === 1 ? [[0.3, 2], [0.2, 6]] : [[0.4, 3]];
        for (const [inset, top] of steps) g.fillRect(x + Math.round(fw * inset * 0.5), y + top, Math.round(fw * (1 - inset)), 11 - top);
        g.fillStyle = '#F1ECF3';
        g.fillRect(x, y + 10, fw, 1);
        // ventanas
        const ww = 6, wh = 8;
        for (const w of f.wins) {
          const wx = x + 5 + w.k * Math.max(10, Math.floor(fw / 3)), wy = y + 16 + w.r * 14;
          if (wx + ww > W) continue;
          g.fillStyle = '#F1ECF3';
          g.fillRect(wx - 1, wy - 1, ww + 2, wh + 2);
          const lit = night > w.at && w.at > 0;
          g.fillStyle = w.at === 0 ? (night > 0.3 ? '#F7C878' : '#B9C6DA') : lit ? '#FFD27A' : '#A7B7CF';
          g.fillRect(wx, wy, ww, wh);
          g.fillStyle = '#F1ECF3';
          g.fillRect(wx + 3, wy, 1, wh);
        }
        // puerta
        g.fillStyle = '#3A2A3E';
        g.fillRect(x + 4, y + 50, 6, 10);
      }
    }
  }

  function drawNear(g) {
    g.clearRect(0, 0, W, H);
    // banquetas
    g.fillStyle = '#DCD8E4';
    g.fillRect(Math.max(0, zone.L), 0, pathX0 - Math.max(0, zone.L), H);
    g.fillRect(pathX1, 0, Math.min(W, zone.R) - pathX1, H);
    g.fillStyle = '#CBC6D6';
    for (let y = -(Math.round(sy) % 10); y < H; y += 10) {
      g.fillRect(Math.max(0, zone.L), y, pathX0 - Math.max(0, zone.L), 1);
      g.fillRect(pathX1, y, Math.min(W, zone.R) - pathX1, 1);
    }
    // camino de adoquín
    brick.setTransform(new DOMMatrix().translate(0, -Math.round(sy)));
    g.fillStyle = brick;
    g.fillRect(pathX0, 0, pathX1 - pathX0, H);
    g.fillStyle = '#BDB6C9';
    g.fillRect(pathX0 - 2, 0, 2, H);
    g.fillRect(pathX1, 0, 2, H);

    // objetos ordenados por profundidad
    const things = [];
    for (const p of planters) if (visible(p.y)) things.push({ y: p.y, d: () => g.drawImage(PLANTER.c, p.x, scr(p.y) - PLANTER.h) });
    if (bench && zone.L > 0 && visible(bench.y)) things.push({ y: bench.y, d: () => g.drawImage(BENCH.c, bench.x, scr(bench.y) - BENCH.h) });
    if (chapo && zone.R < W - 20 && visible(chapo.y)) {
      const fr = CHAPO[Math.floor(t / 40) % 2];
      things.push({ y: chapo.y, d: () => {
        g.drawImage(fr.c, chapo.x, scr(chapo.y) - fr.h);
        if (!reduce) {
          const z = t % 90;
          if (z < 60) { g.fillStyle = '#6B6478'; g.fillRect(chapo.x - 2 - Math.floor(z / 30), scr(chapo.y) - 12 - Math.floor(z / 8), 3, 1); }
        }
      } });
    }
    for (const l of lamps) if (visible(l.y, 60)) things.push({ y: l.y, d: () => g.drawImage((l.level > 0.35 ? LAMP.on : LAMP.off).c, l.x - 1, scr(l.y) - LAMP.on.h) });
    if (npc && visible(npc.y, 30)) things.push({ y: npc.y, d: () => drawNpc(g) });
    if (kitty.state !== 'hidden' && visible(kitty.y, 20)) things.push({ y: kitty.y, d: () => drawCat(g) });
    things.sort((a, b) => a.y - b.y).forEach((o) => o.d());

    // el hámster en su ventana, nítido sobre la fachada borrosa
    if (hamsterSpot && zone.R < W - 12 && visible(hamsterSpot.y, 60)) {
      const fw = W - zone.R;
      const wx = zone.R + 5 + Math.max(10, Math.floor(fw / 3)), wy = scr(hamsterSpot.y) + 16;
      g.drawImage(HAMSTER.c, wx - 1, wy + 2);
      g.drawImage(JAR.c, wx + 5, wy + 3);
    }
  }

  function drawCat(g) {
    const k = kitty, y = scr(k.y);
    let s;
    if (k.state === 'run') s = cat.run;
    else if (k.state === 'sit') s = (t % 120) < 6 ? cat.blink : cat.sit;
    else s = Math.floor(t / 6) % 2 ? cat.walkA : cat.walkB;
    const img = k.dir > 0 ? s.r : s.l;
    g.drawImage(img.c, Math.round(k.x), y - img.h);
  }

  function drawNpc(g) {
    const n = npc, y = scr(n.y);
    const fr = n.frames[Math.floor(t / (n.kind === 'bike' ? 5 : 8)) % 2];
    g.drawImage(fr.c, Math.round(n.x - fr.w / 2), y - fr.h);
    if (n.umbrella) g.drawImage(UMBRELLA.c, Math.round(n.x - UMBRELLA.w / 2), y - fr.h - 4);
  }

  function lightAt(l) {
    return { x: l.x + LAMP_GLASS.x, y: scr(l.y) - LAMP.on.h + LAMP_GLASS.y + 1 };
  }

  function drawLight(dark, glow) {
    dark.clearRect(0, 0, W, H);
    glow.clearRect(0, 0, W, H);
    if (night < 0.01 && !lamps.some((l) => l.level > 0.01)) return;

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
    const shine = (x, y, r, a) => {
      const gr = glow.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, `rgba(255, 196, 120, ${a})`);
      gr.addColorStop(1, 'rgba(255, 196, 120, 0)');
      glow.fillStyle = gr;
      glow.fillRect(x - r, y - r, r * 2, r * 2);
    };

    for (const l of lamps) {
      if (l.level < 0.01 || !visible(l.y, 80)) continue;
      const p = lightAt(l);
      hole(p.x, p.y + 18, 44, 0.85 * l.level);
      shine(p.x, p.y, 9, 0.9 * l.level);
      shine(p.x, p.y + 20, 30, 0.22 * l.level);
    }
    if (zone.R < W) {
      const fw = W - zone.R;
      for (const f of facades) {
        if (!visible(f.y, 70)) continue;
        for (const w of f.wins) {
          const lit = w.at === 0 ? night > 0.3 : night > w.at;
          if (!lit) continue;
          const wx = zone.R + 5 + w.k * Math.max(10, Math.floor(fw / 3)) + 3, wy = scr(f.y) + 20 + w.r * 14;
          hole(wx, wy, 9, 0.7);
          shine(wx, wy, 5, 0.25);
        }
      }
    }
    // tinte cálido sobre lo que ilumina cada farol
    dark.globalCompositeOperation = 'source-over';
    for (const l of lamps) {
      if (l.level < 0.01 || !visible(l.y, 80)) continue;
      const p = lightAt(l), y = p.y + 16;
      const gr = dark.createRadialGradient(p.x, y, 0, p.x, y, 40);
      gr.addColorStop(0, `rgba(255, 168, 92, ${0.2 * l.level * night + 0.04 * l.level})`);
      gr.addColorStop(1, 'rgba(255, 168, 92, 0)');
      dark.fillStyle = gr;
      dark.fillRect(p.x - 40, y - 40, 80, 80);
    }
  }

  /* ---------- vida en la calle ---------- */

  function updateCat() {
    const k = kitty;
    if (reduce || zone.L < 30) { k.state = 'hidden'; return; }
    if (k.state === 'hidden') {
      if (--k.next > 0) return;
      const side = Math.random() < 0.5 ? 'L' : 'R';
      k.side = side;
      k.y = sy + H * (0.5 + Math.random() * 0.3);
      k.dir = side === 'L' ? 1 : -1;
      k.x = side === 'L' ? -18 : W + 2;
      k.home = k.x;
      k.target = side === 'L' ? pathX0 - 22 : pathX1 + 6;
      k.state = 'walk';
      return;
    }
    const cy = scr(k.y) - 5, cx = k.x + 8;
    const near = Math.hypot(pointer.x - cx, pointer.y - cy) < 16;
    if (near && k.state !== 'run') {
      k.state = 'run';
      k.dir = k.side === 'L' ? -1 : 1;
    }
    if (k.state === 'walk') {
      k.x += 0.32 * k.dir;
      if ((k.dir > 0 && k.x >= k.target) || (k.dir < 0 && k.x <= k.target)) {
        if (k.leaving) { k.state = 'hidden'; k.next = (25 + Math.random() * 25) * 30; k.leaving = false; }
        else { k.state = 'sit'; k.timer = (6 + Math.random() * 6) * 30; }
      }
    } else if (k.state === 'sit') {
      if (--k.timer <= 0) {
        k.state = 'walk'; k.leaving = true;
        k.dir = k.side === 'L' ? -1 : 1;
        k.target = k.home;
      }
    } else if (k.state === 'run') {
      k.x += 2.4 * k.dir;
      if (k.x < -20 || k.x > W + 20) { k.state = 'hidden'; k.next = (20 + Math.random() * 25) * 30; k.leaving = false; }
    }
    if (Math.abs(scr(k.y) - H / 2) > H * 1.2) { k.state = 'hidden'; k.next = 10 * 30; }
  }

  function updateNpc() {
    if (reduce) { npc = null; return; }
    if (!npc) {
      if (--npcNext > 0) return;
      const roll = Math.random();
      const down = Math.random() < 0.6;
      const pal = pick(peoplePal);
      if (roll < 0.2) {
        const lanes = [pathX0 + 4, pathX1 - 4].filter((x) => x > 4 && x < W - 4);
        npc = { kind: 'bike', frames: CYCLIST(pal), x: pick(lanes), speed: 0.9 };
      } else if (roll < 0.38) {
        if (zone.L < 0 && zone.R > W) { npcNext = 8 * 30; return; }
        npc = { kind: 'nala', frames: NALA, x: zone.L > 0 ? lane.L : lane.R, speed: 0.4 };
      } else {
        const lanes = [zone.L > 0 ? lane.L : null, zone.R < W ? lane.R : null].filter((x) => x !== null);
        if (!lanes.length) { npcNext = 8 * 30; return; }
        npc = { kind: 'person', frames: personSprites(pal, down), x: pick(lanes), speed: 0.3, umbrella: Math.random() < 0.25 };
      }
      if (npc.kind === 'nala' || npc.kind === 'bike') {
        npc.dir = 1;
        npc.y = sy - 6;
      } else {
        npc.dir = down ? 1 : -1;
        npc.y = down ? sy - 6 : sy + H + 20;
      }
      return;
    }
    npc.y += npc.speed * npc.dir;
    if (scr(npc.y) > H + 30 || scr(npc.y) < -40) { npc = null; npcNext = (10 + Math.random() * 14) * 30; }
  }

  function updateLamps() {
    for (const l of lamps) {
      const auto = night > 0.28 + (l.i % 4) * 0.05;
      const want = l.manual === null ? auto : l.manual;
      if (reduce) { l.level = want ? 1 : 0; continue; }
      if (want && l.level < 0.05 && l.flick === 0) l.flick = 14;
      if (l.flick > 0) { l.flick--; l.level = l.flick % 4 < 2 ? 0.55 : 0.1; if (l.flick === 0) l.level = 0.6; continue; }
      l.level += ((want ? 1 : 0) - l.level) * 0.08;
    }
  }

  /* ---------- hora del día ---------- */

  function nightTarget() {
    if (mode === 'night') return 1;
    if (mode === 'day') return 0;
    const max = document.documentElement.scrollHeight - innerHeight;
    return smooth(0.06, 0.85, max > 0 ? scrollY / max : 0);
  }

  function applyNight() {
    document.body.classList.toggle('night', night > 0.55);
  }

  /* ---------- ciclo ---------- */

  function frame() {
    sy = scrollY / PX;
    const target = nightTarget();
    night += (target - night) * (reduce ? 1 : 0.06);
    if (Math.abs(target - night) < 0.002) night = target;
    applyNight();
    updateLamps();
    updateCat();
    updateNpc();
    drawFar(layers.far.x);
    drawNear(layers.near.x);
    drawLight(layers.dark.x, layers.glow.x);
    t++;
  }

  let last = 0, running = true;
  function loop(ms) {
    if (!running) return;
    if (ms - last >= 33) { last = ms; frame(); }
    requestAnimationFrame(loop);
  }

  /* ---------- interacción ---------- */

  addEventListener('pointermove', (e) => { pointer.x = e.clientX / PX; pointer.y = e.clientY / PX; });
  addEventListener('pointerleave', () => { pointer.x = pointer.y = -999; });

  addEventListener('click', (e) => {
    if (e.target.closest('.panel, .side, .controls, a, button')) return;
    const x = e.clientX / PX, y = e.clientY / PX;
    for (const l of lamps) {
      const p = lightAt(l);
      if (Math.abs(x - p.x) < 8 && y > p.y - 10 && y < p.y + 40) {
        const on = l.manual === null ? l.level > 0.5 : l.manual;
        l.manual = !on;
        if (reduce) frame();
        break;
      }
    }
  });

  const btn = document.getElementById('daynight');
  const labels = {
    auto: ['Hora del día: automática según el scroll', 'Hora: automática'],
    night: ['Hora del día: siempre de noche', 'Hora: noche'],
    day: ['Hora del día: siempre de día', 'Hora: día']
  };
  btn.addEventListener('click', () => {
    mode = { auto: 'night', night: 'day', day: 'auto' }[mode];
    btn.dataset.mode = mode;
    btn.setAttribute('aria-label', labels[mode][0]);
    btn.title = labels[mode][1];
    for (const l of lamps) l.manual = null;
    if (reduce) frame();
  });

  const stops = [...document.querySelectorAll('main .panel')];
  const current = () => {
    const mid = scrollY + innerHeight / 2;
    let idx = 0;
    stops.forEach((s, i) => { if (s.offsetTop <= mid) idx = i; });
    return idx;
  };
  const go = (d) => stops[clamp(current() + d, 0, stops.length - 1)].scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
  document.getElementById('up').addEventListener('click', () => go(-1));
  document.getElementById('down').addEventListener('click', () => go(1));

  const navLinks = [...document.querySelectorAll('.side a[href]')];
  const io = new IntersectionObserver((entries) => {
    for (const en of entries) {
      if (!en.isIntersecting) continue;
      navLinks.forEach((a) => a.setAttribute('aria-current', a.getAttribute('href') === '#' + en.target.id ? 'true' : 'false'));
    }
  }, { rootMargin: '-45% 0px -45% 0px' });
  stops.forEach((s) => io.observe(s));

  /* ---------- arranque ---------- */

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

  // Para curiosos
  try {
    console.log('%c /\\_/\\\n( o.o )  si dejas al gato en paz, se sienta junto a un farol.\n > ^ <   los faroles se prenden con un clic.', 'font-family: monospace; color: #6A4C93');
  } catch (e) { /* nada */ }
}
