/* Un paseo por Gouda.
   La calle se dibuja a baja resolución (1 pixel = 4 px de pantalla) en capas:
   lejos (canal y árboles, muy borroso), medio (fachadas, apenas borroso),
   cerca (adoquín, faroles, personajes), oscuridad con huecos de luz y brillo. */

{
  const PX = 4;
  const OUTLINE = '#2B2734';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const layers = {};
  for (const id of ['far', 'mid', 'near', 'dark', 'glow']) {
    const c = document.getElementById(id);
    layers[id] = { c, x: c.getContext('2d') };
  }

  /* ---------- utilidades ---------- */

  let seed = 7;
  const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const hash = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const smooth = (a, b, v) => { const k = clamp((v - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
  const absTop = (el) => el.getBoundingClientRect().top + scrollY;

  function canvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const g = c.getContext('2d');
    g.imageSmoothingEnabled = false;
    return [c, g];
  }

  // Dibujo de letras a sprite con contorno de un pixel
  function sprite(rows, pal, outline = true) {
    const w = Math.max(...rows.map((r) => r.length));
    rows = rows.map((r) => r.padEnd(w, '.'));
    const h = rows.length;
    const [c, g] = canvas(w + 2, h + 2);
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

  function line(g, x0, y0, x1, y1) {
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy2 = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      g.fillRect(x0, y0, 1, 1);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy2; }
    }
  }

  function shadow(g, x, y, w) {
    g.fillStyle = 'rgba(46, 34, 68, 0.18)';
    g.fillRect(x + 1, y, w - 2, 1);
    g.fillRect(x, y + 1, w, 1);
    g.fillRect(x + 1, y + 2, w - 2, 1);
  }

  /* ---------- dibujos ---------- */

  const LAMP_ROWS = [
    '......kk......',
    '.....kkkk.....',
    '....khkkkk....',
    '...khkkkkkk...',
    '..kkkkkkkkkk..',
    '...kyyYYyyk...',
    '...kyYWWYyk...',
    '...kyYWWYyk...',
    '...kyyYYyyk...',
    '...kyyyyyyk...',
    '..kkkkkkkkkk..',
    '...kkkkkkkk...',
    '.....kkkk.....',
    '......kk......',
    '..k...kk...k..',
    '...kk.kk.kk...',
    '.gfFgFkkFfFgf.',
    'fFgfFfkkfFgFfF',
    'gFfFgFkkFgfFfg',
    'FfgFfgkkgFfFgF',
    '.gFfFgkkFgfFg.',
    '..ggfbkkbfgg..',
    '...gbbkkbbg...',
    '....bbkkbb....',
    ...Array(6).fill('......hk......'),
    '.....kkkk.....',
    ...Array(8).fill('......hk......'),
    '.....hkkk.....',
    '....hkkkkk....',
    '...hkkkkkkk...',
    '..kkkkkkkkkk..'
  ];
  const lampPal = (lit) => ({
    k: '#2B2734', h: '#4A4458', b: '#6B4A33', g: '#5E8A4E', f: '#EE8FAC', F: '#C9364F',
    y: lit ? '#FFC867' : '#B9B4A6', Y: lit ? '#FFE3A1' : '#CFCABB', W: lit ? '#FFF7DE' : '#DDD9CC'
  });
  const LAMP = { off: sprite(LAMP_ROWS, lampPal(false)), on: sprite(LAMP_ROWS, lampPal(true)) };
  const GLASS = { x: 7, y: 8 };

  const PLANTER = sprite([
    '..F.f..P.f.F..',
    '.fFgPFgfFgfPf.',
    'gfgFgfgPFgfgFg',
    'wwwwwwwwwwwwww',
    'wWwwwwwwwwwwWw',
    'wWwwwwwwwwwwWw',
    '.WWWWWWWWWWWW.'
  ], { f: '#F0A8C0', F: '#E05A7A', P: '#F6E7A8', g: '#5E8A4E', w: '#A9805A', W: '#7C5A3D' });

  const BENCH = sprite([
    'wwwwwwwwwwwwwwww',
    'WWWWWWWWWWWWWWWW',
    'wwwwwwwwwwwwwwww',
    '.k............k.',
    'kkkkkkkkkkkkkkkk',
    '.k............k.',
    '.k............k.'
  ], { w: '#A9805A', W: '#7C5A3D', k: '#2B2734' });

  function makeBike(color, flip) {
    const [c, g] = canvas(20, 13);
    const wheel = (cx, cy) => {
      g.fillStyle = '#2B2734';
      for (const [dx, dy] of [[0, -3], [1, -3], [-1, -3], [2, -2], [-2, -2], [3, -1], [-3, -1], [3, 0], [-3, 0], [3, 1], [-3, 1], [2, 2], [-2, 2], [0, 3], [1, 3], [-1, 3]]) g.fillRect(cx + dx, cy + dy, 1, 1);
      g.fillStyle = '#8C8597';
      g.fillRect(cx, cy, 1, 1);
    };
    wheel(4, 8); wheel(15, 8);
    g.fillStyle = color;
    line(g, 4, 8, 8, 4); line(g, 8, 4, 13, 4); line(g, 13, 4, 15, 8); line(g, 8, 4, 10, 8); line(g, 4, 8, 10, 8);
    g.fillStyle = '#2B2734';
    g.fillRect(7, 2, 3, 1); g.fillRect(8, 3, 1, 1);
    g.fillRect(13, 2, 1, 2); g.fillRect(12, 1, 3, 1);
    g.fillStyle = '#9A7650'; g.fillRect(15, 2, 4, 3);
    g.fillStyle = '#7C5A3D'; g.fillRect(15, 4, 4, 1);
    if (!flip) return { c, w: 20, h: 13 };
    const [m, mg] = canvas(20, 13);
    mg.translate(20, 0); mg.scale(-1, 1); mg.drawImage(c, 0, 0);
    return { c: m, w: 20, h: 13 };
  }

  const catPal = { g: '#8C879A', G: '#6A6579', w: '#F3F0F6', p: '#E8A3B0', e: '#2B2734' };
  const CAT_ROWS = {
    walkA: ['............g.g.', '...........ggggg', 'g..........gegeg', '.g.........ggpgg', '.gGgGgGgGgggwgg.', '..gGgGgGgGgwwg..', '..gggggggggww...', '..g.g.....g.g...', '..w.w.....w.w...'],
    walkB: ['............g.g.', '...........ggggg', 'g..........gegeg', '.g.........ggpgg', '.gGgGgGgGgggwgg.', '..gGgGgGgGgwwg..', '..gggggggggww...', '...g.g.....g.g..', '...w.w.....w.w..'],
    sit: ['.......g.g..', '......ggggg.', '......gegeg.', '......ggpgg.', '.......wgg..', '.....gggwg..', '....ggggwwg.', '...gGgGgwwg.', 'g..ggggggwg.', '.gggggggwwg.', '...ww...ww..'],
    run: ['.............g.g', '............gggg', 'gg..........gegg', '..ggGgGgGgGggpgg', '...gGgGgGgGgggg.', '..g.gggggggg.g..', '.w............w.']
  };
  CAT_ROWS.blink = CAT_ROWS.sit.map((r, i) => (i === 2 ? '......ggggg.' : r));
  const cat = {};
  for (const [name, rows] of Object.entries(CAT_ROWS)) cat[name] = { r: sprite(rows, catPal), l: sprite(mirror(rows), catPal) };

  const PERSON = (face) => ['..hhh..', '.hhhhh.', face ? '.hsssh.' : '.hhhhh.', face ? '..sss..' : '..hhh..', '.ccccc.', 'ccCcccc', 'scCcccs', '.cCccc.', '.ccccc.', '.dd.dd.', '.dd.dd.'];
  const peoplePal = [
    { h: '#3B2B26', s: '#E2B49A', c: '#7A5C9E', C: '#5E4580', d: '#3C3A4A', k: '#2B2734' },
    { h: '#C9A06A', s: '#F0CDB8', c: '#D9A441', C: '#B5852D', d: '#4A4A5E', k: '#2B2734' },
    { h: '#1F1C24', s: '#B9876A', c: '#3E7A7A', C: '#2E5E5E', d: '#2F2D3B', k: '#2B2734' },
    { h: '#8A4B3A', s: '#E9C2A8', c: '#B8435A', C: '#933446', d: '#3C3A4A', k: '#2B2734' }
  ];
  const personSprites = (pal, face) => {
    const base = PERSON(face);
    return [sprite([...base, '.kk..d.'], pal), sprite([...base, '..d.kk.'], pal)];
  };
  const UMBRELLA = sprite(['..uuuuu..', '.uUuuuUu.', 'uuuuuuuuu', '....k....', '....k....'], { u: '#4E3D73', U: '#6A58A0', k: '#2B2734' });
  const cyclist = (pal) => [
    sprite([...PERSON(true).slice(0, 8), 'kkkkkkk', '...k...', '..kkk..', '...k...', '...k...'], pal),
    sprite([...PERSON(true).slice(0, 8), 'kkkkkkk', '...k...', '..kkk..', '...k...', '..k.k..'], pal)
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
  const DUCK = sprite(['.ww.', 'wwwo', 'www.', 'wwww', '.ww.'], { w: '#F4F1EA', o: '#E99A3A' });

  /* ---------- adoquín y banqueta ---------- */

  function makeBrickTile() {
    const [c, g] = canvas(16, 16);
    const tones = ['#B37A6B', '#A87063', '#BC8577', '#9F675B', '#B07668'];
    g.fillStyle = '#86574D';
    g.fillRect(0, 0, 16, 16);
    let s = 3;
    const tone = () => { s = (s * 31 + 7) % 97; return tones[s % tones.length]; };
    const brick = (x, y, w, h) => {
      g.fillStyle = tone(); g.fillRect(x, y, w, h);
      g.fillStyle = 'rgba(255, 236, 224, 0.16)'; g.fillRect(x, y, w, 1);
      g.fillStyle = 'rgba(60, 28, 24, 0.16)'; g.fillRect(x, y + h - 1, w, 1);
    };
    for (let by = 0; by < 2; by++) {
      for (let bx = 0; bx < 2; bx++) {
        const ox = bx * 8, oy = by * 8;
        for (let i = 0; i < 2; i++) {
          if ((bx + by) % 2 === 0) brick(ox, oy + i * 4, 7, 3);
          else brick(ox + i * 4, oy, 3, 7);
        }
      }
    }
    return c;
  }

  function drawWalk(g, x0, x1) {
    if (x1 <= x0) return;
    const T = 10, top = Math.floor(sy / T) - 1;
    for (let row = top; row < top + Math.ceil(H / T) + 2; row++) {
      const y = row * T - Math.round(sy);
      const off = row % 2 ? 5 : 0;
      for (let x = x0 - off; x < x1; x += T) {
        const a = Math.max(x, x0), b = Math.min(x + T, x1);
        if (b <= a) continue;
        const h = hash(x + off + 1000, row);
        g.fillStyle = h < 0.33 ? '#DCD8E4' : h < 0.66 ? '#D7D2E0' : '#E0DCE8';
        g.fillRect(a, y, b - a, T);
        g.fillStyle = '#C6C0D2';
        g.fillRect(a, y, b - a, 1);
        if (x >= x0) g.fillRect(x, y, 1, T);
        if (h > 0.9) { g.fillStyle = '#C0B9CC'; g.fillRect(a + 3, y + 4, 1, 1); g.fillRect(a + 4, y + 5, 1, 1); g.fillRect(a + 5, y + 5, 1, 1); }
      }
    }
  }

  /* ---------- fachadas holandesas ---------- */

  const FACADE_H = 66;
  const facadeColors = ['#9C4F42', '#6E5180', '#56688A', '#B78D5E', '#7E3C3F', '#5F7563'];

  function buildFacade(fw, idx) {
    const [c, g] = canvas(fw, FACADE_H);
    const base = facadeColors[idx % facadeColors.length];
    const trim = '#EFE8F0';
    const type = idx % 3;
    const mid = Math.floor(fw / 2);
    const gable = [];
    for (let r = 0; r < 13; r++) {
      let half;
      if (type === 0) half = r < 4 ? fw * 0.16 : r < 8 ? fw * 0.28 : fw * 0.4;
      else if (type === 1) half = r < 9 ? fw * 0.2 + (r > 6 ? (r - 6) * 2 : 0) : fw * 0.42;
      else half = 2 + r * (fw * 0.42 / 12);
      gable.push(Math.round(half));
    }
    g.fillStyle = base;
    for (let r = 0; r < 13; r++) g.fillRect(mid - gable[r], r, gable[r] * 2, 1);
    g.fillRect(0, 13, fw, FACADE_H - 13);
    // textura de ladrillo
    g.fillStyle = 'rgba(30, 18, 30, 0.12)';
    for (let y = 15; y < FACADE_H; y += 3) {
      g.fillRect(0, y, fw, 1);
      for (let x = (Math.floor(y / 3) % 2) * 3; x < fw; x += 6) g.fillRect(x, y + 1, 1, 2);
    }
    // coronamientos blancos
    g.fillStyle = trim;
    for (let r = 0; r < 13; r++) {
      if (r === 0 || gable[r] !== gable[r - 1]) g.fillRect(mid - gable[r], r, gable[r] * 2, 1);
      g.fillRect(mid - gable[r], r, 1, 1);
      g.fillRect(mid + gable[r] - 1, r, 1, 1);
    }
    g.fillRect(0, 13, fw, 1);
    g.fillRect(0, 38, fw, 1);
    // viga de carga
    g.fillStyle = '#2B2734';
    g.fillRect(mid - 1, 3, 2, 1);
    g.fillRect(mid, 4, 1, 2);
    // ventanas y puerta
    const cols = fw >= 52 ? 3 : 2;
    const cw = Math.floor((fw - 6) / cols);
    const wins = [];
    for (let floor = 0; floor < 2; floor++) {
      for (let k = 0; k < cols; k++) {
        const wx = 4 + k * cw + Math.floor((cw - 7) / 2), wy = floor === 0 ? 18 : 42;
        if (floor === 1 && k === 0) {
          const dx = 4, dy = 44;
          g.fillStyle = trim; g.fillRect(dx - 1, dy - 1, 9, FACADE_H - dy + 1);
          g.fillStyle = idx % 2 ? '#2F4A3F' : '#3B2A44';
          g.fillRect(dx, dy, 7, FACADE_H - dy - 2);
          g.fillStyle = base; g.fillRect(dx - 1, dy - 1, 1, 1); g.fillRect(dx + 7, dy - 1, 1, 1);
          g.fillStyle = 'rgba(255,255,255,0.12)'; g.fillRect(dx + 1, dy + 2, 2, 6); g.fillRect(dx + 4, dy + 2, 2, 6);
          g.fillStyle = '#F4C27A'; g.fillRect(dx + 5, dy + 10, 1, 1);
          g.fillStyle = '#BDB6C9'; g.fillRect(dx - 2, FACADE_H - 2, 11, 2);
          g.fillStyle = '#2B2734'; g.fillRect(dx + 9, dy + 2, 2, 3);
          g.fillStyle = '#F4D79A'; g.fillRect(dx + 9, dy + 3, 2, 1);
          wins.push({ x: dx + 9, y: dy + 3, w: 2, h: 1, lamp: true, at: 0.35 });
          continue;
        }
        g.fillStyle = trim;
        g.fillRect(wx - 1, wy - 1, 9, 12);
        g.fillStyle = '#9FB0CA';
        g.fillRect(wx, wy, 7, 10);
        g.fillStyle = '#C9D4E4';
        g.fillRect(wx, wy, 2, 1); g.fillRect(wx, wy, 1, 2);
        g.fillStyle = trim;
        g.fillRect(wx + 3, wy, 1, 10); g.fillRect(wx, wy + 4, 7, 1);
        if (floor === 0) {
          g.fillStyle = '#3F6B55';
          g.fillRect(wx - 3, wy - 1, 2, 12); g.fillRect(wx + 8, wy - 1, 2, 12);
          g.fillStyle = '#335744';
          g.fillRect(wx - 3, wy + 5, 2, 1); g.fillRect(wx + 8, wy + 5, 2, 1);
        } else {
          g.fillStyle = '#7C5A3D'; g.fillRect(wx - 1, wy + 11, 9, 2);
          g.fillStyle = '#5E8A4E'; g.fillRect(wx - 1, wy + 10, 9, 1);
          g.fillStyle = idx % 2 ? '#E05A7A' : '#F0C24A';
          g.fillRect(wx, wy + 10, 1, 1); g.fillRect(wx + 3, wy + 10, 1, 1); g.fillRect(wx + 6, wy + 10, 1, 1);
        }
        wins.push({ x: wx, y: wy, w: 7, h: 10, at: 0.3 + hash(idx, k * 7 + floor) * 0.6 });
      }
    }
    g.fillStyle = 'rgba(30, 18, 30, 0.25)';
    g.fillRect(0, FACADE_H - 1, fw, 1);
    return { c, wins };
  }

  /* ---------- estado ---------- */

  let W = 0, H = 0, worldH = 0, sy = 0;
  let pathX0 = 0, pathX1 = 0;
  const lane = { L: 0, R: 0 }, zone = { L: 0, R: 0 };
  let lamps = [], planters = [], trees = [], facades = [], bikes = [], bench = null, chapo = null, hamster = null;
  let brick = null;
  let night = 0, mode = 'auto', t = 0;
  const pointer = { x: -999, y: -999 };
  const kitty = { state: 'hidden', next: 5 * 30 };
  let npc = null, npcNext = 8 * 30;
  let duck = null, duckNext = 20 * 30;
  const flies = Array.from({ length: 9 }, (_, i) => ({ x: hash(i, 3), y: hash(i, 9), p: hash(i, 5) * 6.28 }));

  /* ---------- composición ---------- */

  function layout() {
    W = Math.ceil(innerWidth / PX);
    H = Math.ceil(innerHeight / PX);
    for (const l of Object.values(layers)) {
      l.c.width = W; l.c.height = H;
      l.x.imageSmoothingEnabled = false;
    }
    worldH = Math.ceil(document.documentElement.scrollHeight / PX);

    const panel = Math.min(660, innerWidth - 32);
    const margin = Math.min(72, (innerWidth - panel) / 2);
    const pathW = Math.ceil((panel + margin * 2) / PX);
    pathX0 = Math.floor((W - pathW) / 2);
    pathX1 = pathX0 + pathW;
    const walk = 22;
    zone.L = pathX0 - 3 - walk;
    zone.R = pathX1 + 3 + walk;
    lane.L = pathX0 - 3 - walk / 2;
    lane.R = pathX1 + 3 + walk / 2;
    brick = layers.near.x.createPattern(makeBrickTile(), 'repeat');

    // faroles: uno junto a cada trabajo y otros repartidos por la calle
    seed = 11;
    lamps = [];
    const jobLamps = [...document.querySelectorAll('[data-lamp]')].map((el, i) => ({
      y: Math.floor(absTop(el) / PX) + 34, side: i % 2 ? 'L' : 'R', now: el.classList.contains('now')
    }));
    const place = (y, side, now = false) => lamps.push({ x: side === 'L' ? pathX0 - 12 : pathX1 + 3, y, side, level: now ? 1 : 0, manual: now ? true : null, flick: 0, now });
    for (const j of jobLamps) place(j.y, j.side, j.now);
    let side = 'L';
    for (let y = 70; y < worldH - 20; y += 112) {
      if (!jobLamps.some((j) => Math.abs(j.y - y) < 95)) place(y, side);
      side = side === 'L' ? 'R' : 'L';
    }
    lamps.sort((a, b) => a.y - b.y);
    lamps.forEach((l, i) => { l.i = i; });

    bikes = [];
    const bikeColors = ['#3E5C7A', '#7A3E4E', '#3F6B55', '#2B2734'];
    lamps.forEach((l, i) => {
      if (l.now || i % 3 !== 1) return;
      bikes.push({ x: l.side === 'L' ? l.x - 17 : l.x + 11, y: l.y - 1, s: makeBike(bikeColors[i % bikeColors.length], l.side === 'L') });
    });

    planters = [];
    for (let y = 150; y < worldH; y += 170) {
      if (lamps.some((l) => Math.abs(l.y - y) < 22)) continue;
      planters.push({ x: Math.floor(y / 170) % 2 === 0 ? zone.L + 1 : zone.R - 16, y });
    }

    trees = [];
    if (zone.L > 18) {
      for (let y = 20; y < worldH + 40; y += 44 + Math.floor(rand() * 30)) {
        trees.push({ x: 18 + Math.floor(rand() * Math.max(1, zone.L - 34)), y, r: 9 + Math.floor(rand() * 5) });
      }
    }

    facades = [];
    const fw = Math.max(0, W - zone.R);
    if (fw > 10) for (let y = 0, i = 0; y < worldH + 70; y += FACADE_H, i++) facades.push({ y, ...buildFacade(fw, i) });

    const who = document.getElementById('quien-soy');
    hamster = null;
    if (who && facades.length) {
      const wy = Math.floor(absTop(who) / PX);
      const f = facades.reduce((best, q) => (Math.abs(q.y - wy) < Math.abs(best.y - wy) ? q : best), facades[0]);
      const w = f.wins.find((q) => !q.lamp && q.y < 30 && q.x > 10) || f.wins.find((q) => !q.lamp);
      if (w) { w.at = 0.25; hamster = { f, w }; }
    }
    const nowLamp = lamps.find((l) => l.now);
    chapo = nowLamp ? { x: nowLamp.side === 'R' ? pathX1 + 2 : zone.L + 1, y: nowLamp.y + 18 } : null;
    bench = who ? { x: zone.L + 2, y: Math.floor(absTop(who) / PX) + 100 } : null;
  }

  /* ---------- dibujo ---------- */

  const scr = (y) => Math.round(y - sy);
  const visible = (y, h = 60) => y - sy > -h && y - sy < H + h;
  const lightAt = (l) => ({ x: l.x + GLASS.x, y: scr(l.y) - LAMP.on.h + GLASS.y + 1 });

  function drawFar(g) {
    g.clearRect(0, 0, W, H);
    if (zone.L <= 0) return;
    const ry = Math.round(sy);
    g.fillStyle = '#A3BB8E';
    g.fillRect(0, 0, zone.L, H);
    g.fillStyle = '#97B182';
    for (let y = -(ry % 6); y < H; y += 6) for (let x = ((y + ry) / 6) % 2 ? 2 : 8; x < zone.L; x += 12) g.fillRect(x, y, 1, 1);
    if (zone.L > 40) {
      g.fillStyle = '#8199BA'; g.fillRect(0, 0, 13, H);
      g.fillStyle = '#90A8C8'; g.fillRect(1, 0, 10, H);
      g.fillStyle = '#B9C9DE';
      for (let y = -((ry * 0.5) % 9); y < H; y += 9) g.fillRect(2 + Math.round(Math.sin((y + sy + t * 0.4) * 0.2) * 2), Math.round(y), 4, 1);
      g.fillStyle = '#C3BCCE'; g.fillRect(13, 0, 2, H);
      g.fillStyle = '#A9A1B8'; g.fillRect(13, 0, 1, H);
    }
    for (const tr of trees) {
      if (!visible(tr.y, 40)) continue;
      const cx = tr.x, cy = scr(tr.y);
      g.fillStyle = 'rgba(40, 60, 40, 0.25)';
      g.fillRect(cx - tr.r + 2, cy + 9, tr.r * 2 - 2, 3);
      g.fillStyle = '#6B4A33';
      g.fillRect(cx - 1, cy, 3, 11);
      const blobs = [[0, -tr.r, tr.r], [-tr.r * 0.55, -tr.r * 0.6, tr.r * 0.7], [tr.r * 0.55, -tr.r * 0.55, tr.r * 0.65]];
      for (const [bx, by, br] of blobs) {
        for (let yy = -br; yy <= br; yy++) {
          for (let xx = -br; xx <= br; xx++) {
            if (xx * xx + yy * yy > br * br) continue;
            const X = Math.round(cx + bx + xx), Y = Math.round(cy + by + yy);
            g.fillStyle = yy > br * 0.35 ? '#4E7444' : yy < -br * 0.35 && (X + Y) % 2 === 0 ? '#86AC6E' : '#5E8A4E';
            g.fillRect(X, Y, 1, 1);
          }
        }
      }
    }
  }

  function drawMid(g) {
    g.clearRect(0, 0, W, H);
    if (!facades.length) return;
    g.fillStyle = '#A79DBA';
    g.fillRect(zone.R, 0, W - zone.R, H);
    for (const f of facades) {
      if (!visible(f.y, FACADE_H + 10)) continue;
      const x = zone.R, y = scr(f.y);
      g.drawImage(f.c, x, y);
      for (const w of f.wins) {
        if (w.lamp || night <= w.at) continue;
        g.fillStyle = '#FFD27A';
        g.fillRect(x + w.x, y + w.y, w.w, w.h);
        g.fillStyle = '#F3DDB0';
        g.fillRect(x + w.x + 3, y + w.y, 1, w.h); g.fillRect(x + w.x, y + w.y + 4, w.w, 1);
      }
    }
  }

  function drawNear(g) {
    g.clearRect(0, 0, W, H);
    const ry = Math.round(sy);
    drawWalk(g, Math.max(0, zone.L), pathX0 - 3);
    drawWalk(g, pathX1 + 3, Math.min(W, zone.R));
    brick.setTransform(new DOMMatrix().translate(0, -ry));
    g.fillStyle = brick;
    g.fillRect(pathX0, 0, pathX1 - pathX0, H);
    for (const [x, inner] of [[pathX0 - 3, pathX0 - 1], [pathX1, pathX1]]) {
      g.fillStyle = '#CFC8DA'; g.fillRect(x, 0, 3, H);
      g.fillStyle = '#B4ACC2'; g.fillRect(inner, 0, 1, H);
    }
    g.fillStyle = 'rgba(70, 40, 40, 0.22)';
    g.fillRect(pathX0, 0, 1, H); g.fillRect(pathX1 - 1, 0, 1, H);
    g.fillStyle = '#7FA06A';
    for (let row = Math.floor(sy / 7); row < Math.floor(sy / 7) + H / 7 + 1; row++) {
      if (hash(row, 77) > 0.82) g.fillRect(pathX0 - 4, row * 7 - ry, 1, 2);
      if (hash(row, 91) > 0.82) g.fillRect(pathX1 + 3, row * 7 - ry + 3, 1, 2);
    }

    const things = [];
    const add = (y, d) => things.push({ y, d });
    for (const p of planters) if (visible(p.y)) add(p.y, () => { shadow(g, p.x, scr(p.y) - 1, PLANTER.w); g.drawImage(PLANTER.c, p.x, scr(p.y) - PLANTER.h); });
    if (bench && zone.L > 0 && visible(bench.y)) add(bench.y, () => { shadow(g, bench.x, scr(bench.y) - 1, BENCH.w); g.drawImage(BENCH.c, bench.x, scr(bench.y) - BENCH.h); });
    for (const b of bikes) if (visible(b.y)) add(b.y - 0.5, () => { shadow(g, b.x + 1, scr(b.y) - 1, 18); g.drawImage(b.s.c, b.x, scr(b.y) - b.s.h); });
    if (chapo && visible(chapo.y)) {
      const fr = CHAPO[Math.floor(t / 40) % 2];
      add(chapo.y, () => {
        shadow(g, chapo.x, scr(chapo.y) - 1, fr.w);
        g.drawImage(fr.c, chapo.x, scr(chapo.y) - fr.h);
        if (!reduce) {
          const z = t % 90;
          if (z < 60) { g.fillStyle = '#6B6478'; g.fillRect(chapo.x - 2 - Math.floor(z / 30), scr(chapo.y) - 12 - Math.floor(z / 8), 3, 1); }
        }
      });
    }
    for (const l of lamps) {
      if (!visible(l.y, 70)) continue;
      add(l.y, () => {
        shadow(g, l.x + 1, scr(l.y) - 1, 12);
        g.drawImage((l.level > 0.35 ? LAMP.on : LAMP.off).c, l.x - 1, scr(l.y) - LAMP.on.h);
        if (l.level > 0.6 && !reduce) {
          const p = lightAt(l);
          g.fillStyle = '#F7EBD0';
          for (let m = 0; m < 2; m++) {
            const a = t * (0.13 + m * 0.05) + l.i * 2 + m * 3;
            g.fillRect(Math.round(p.x + Math.cos(a) * (5 + m)), Math.round(p.y + Math.sin(a * 1.3) * 4), 1, 1);
          }
        }
      });
    }
    if (npc && visible(npc.y, 30)) add(npc.y, () => drawNpc(g));
    if (kitty.state !== 'hidden' && visible(kitty.y, 20)) add(kitty.y, () => drawCat(g));
    things.sort((a, b) => a.y - b.y).forEach((o) => o.d());

    if (hamster && visible(hamster.f.y, FACADE_H)) {
      const x = zone.R + hamster.w.x, y = scr(hamster.f.y) + hamster.w.y;
      g.drawImage(HAMSTER.c, x - 1, y + 4);
      g.drawImage(JAR.c, x + 4, y + 5);
    }
    if (duck && zone.L > 40) g.drawImage(DUCK.c, 3, scr(duck.y));
  }

  function drawCat(g) {
    const k = kitty, y = scr(k.y);
    let s;
    if (k.state === 'run') s = cat.run;
    else if (k.state === 'sit') s = (t % 120) < 6 ? cat.blink : cat.sit;
    else s = Math.floor(t / 6) % 2 ? cat.walkA : cat.walkB;
    const img = k.dir > 0 ? s.r : s.l;
    shadow(g, Math.round(k.x) + 2, y - 1, img.w - 4);
    g.drawImage(img.c, Math.round(k.x), y - img.h);
  }

  function drawNpc(g) {
    const n = npc, y = scr(n.y);
    const fr = n.frames[Math.floor(t / (n.kind === 'bike' ? 5 : 8)) % 2];
    shadow(g, Math.round(n.x - fr.w / 2) + 1, y - 1, fr.w - 2);
    g.drawImage(fr.c, Math.round(n.x - fr.w / 2), y - fr.h);
    if (n.umbrella) g.drawImage(UMBRELLA.c, Math.round(n.x - UMBRELLA.w / 2), y - fr.h - 4);
  }

  function drawLight(dark, glow) {
    dark.clearRect(0, 0, W, H);
    glow.clearRect(0, 0, W, H);
    const anyLamp = lamps.some((l) => l.level > 0.01 && visible(l.y, 80));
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

    for (const l of lamps) {
      if (l.level < 0.01 || !visible(l.y, 80)) continue;
      const p = lightAt(l);
      hole(p.x, p.y + 18, 44, 0.85 * l.level);
      shine(p.x, p.y, 8, 0.85 * l.level);
      shine(p.x, p.y + 20, 28, (0.12 + 0.12 * night) * l.level);
    }
    for (const f of facades) {
      if (!visible(f.y, FACADE_H)) continue;
      for (const w of f.wins) {
        if (night <= w.at) continue;
        const wx = zone.R + w.x + w.w / 2, wy = scr(f.y) + w.y + w.h / 2;
        hole(wx, wy, w.lamp ? 7 : 10, 0.7);
        shine(wx, wy, w.lamp ? 4 : 6, 0.25);
      }
    }
    if (night > 0.55 && zone.L > 20 && !reduce) {
      for (const f of flies) {
        const x = 18 + f.x * (zone.L - 22) + Math.sin(t * 0.03 + f.p) * 6;
        const y = f.y * H + Math.cos(t * 0.025 + f.p) * 8;
        const a = (Math.sin(t * 0.08 + f.p * 3) + 1) / 2 * Math.min(1, (night - 0.55) * 2.2);
        shine(x, y, 3, 0.9 * a, '214, 245, 138');
        hole(x, y, 3, 0.6 * a);
      }
    }

    dark.globalCompositeOperation = 'source-over';
    for (const l of lamps) {
      if (l.level < 0.01 || !visible(l.y, 80)) continue;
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
    if (reduce || zone.L < 30) { k.state = 'hidden'; return; }
    if (k.state === 'hidden') {
      if (--k.next > 0) return;
      k.side = Math.random() < 0.5 ? 'L' : 'R';
      k.y = sy + H * (0.5 + Math.random() * 0.3);
      k.dir = k.side === 'L' ? 1 : -1;
      k.x = k.side === 'L' ? -18 : W + 2;
      k.home = k.x;
      k.target = k.side === 'L' ? pathX0 - 24 : pathX1 + 6;
      k.state = 'walk';
      k.leaving = false;
      return;
    }
    const near = Math.hypot(pointer.x - (k.x + 8), pointer.y - (scr(k.y) - 5)) < 16;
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
      if (k.x < -20 || k.x > W + 20) { k.state = 'hidden'; k.next = (20 + Math.random() * 25) * 30; }
    }
    if (k.state !== 'hidden' && Math.abs(scr(k.y) - H / 2) > H * 1.2) { k.state = 'hidden'; k.next = 10 * 30; }
  }

  function updateNpc() {
    if (reduce) { npc = null; return; }
    if (!npc) {
      if (--npcNext > 0) return;
      const roll = Math.random(), down = Math.random() < 0.6, pal = pick(peoplePal);
      const walkLanes = [zone.L > 0 ? lane.L : null, zone.R < W ? lane.R : null].filter((x) => x !== null);
      if (roll < 0.2) npc = { kind: 'bike', frames: cyclist(pal), x: pick([pathX0 + 5, pathX1 - 5]), speed: 0.9, dir: 1 };
      else if (roll < 0.38 && walkLanes.length) npc = { kind: 'nala', frames: NALA, x: walkLanes[0], speed: 0.4, dir: 1 };
      else if (walkLanes.length) npc = { kind: 'person', frames: personSprites(pal, down), x: pick(walkLanes), speed: 0.3, dir: down ? 1 : -1, umbrella: Math.random() < 0.25 };
      else { npcNext = 8 * 30; return; }
      npc.y = npc.dir > 0 ? sy - 6 : sy + H + 20;
      return;
    }
    npc.y += npc.speed * npc.dir;
    if (scr(npc.y) > H + 30 || scr(npc.y) < -40) { npc = null; npcNext = (10 + Math.random() * 14) * 30; }
  }

  function updateDuck() {
    if (reduce || zone.L <= 40) { duck = null; return; }
    if (!duck) { if (--duckNext <= 0) duck = { y: sy - 6 }; return; }
    duck.y += 0.12;
    if (scr(duck.y) > H + 10) { duck = null; duckNext = (35 + Math.random() * 30) * 30; }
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

  function nightTarget() {
    if (mode === 'night') return 1;
    if (mode === 'day') return 0;
    const max = document.documentElement.scrollHeight - innerHeight;
    return smooth(0.06, 0.85, max > 0 ? scrollY / max : 0);
  }

  /* ---------- ciclo ---------- */

  function frame() {
    sy = scrollY / PX;
    const target = nightTarget();
    night += (target - night) * (reduce ? 1 : 0.06);
    if (Math.abs(target - night) < 0.002) night = target;
    updateLamps();
    updateCat();
    updateNpc();
    updateDuck();
    drawFar(layers.far.x);
    drawMid(layers.mid.x);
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
  document.addEventListener('pointerleave', () => { pointer.x = pointer.y = -999; });

  addEventListener('click', (e) => {
    if (e.target.closest('.panel, .side, .controls, a, button')) return;
    const x = e.clientX / PX, y = e.clientY / PX;
    for (const l of lamps) {
      const p = lightAt(l);
      if (Math.abs(x - p.x) < 8 && y > p.y - 10 && y < p.y + 40) {
        l.manual = !(l.manual === null ? l.level > 0.5 : l.manual);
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
    for (const l of lamps) if (!l.now) l.manual = null;
    if (reduce) frame();
  });

  const stops = [...document.querySelectorAll('#inicio, #quien-soy, #experiencia .chapter-title, .job, #fin')];
  const current = () => {
    const middle = scrollY + innerHeight / 2;
    let idx = 0;
    stops.forEach((s, i) => { if (absTop(s) <= middle) idx = i; });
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
  document.querySelectorAll('.stop[id]').forEach((s) => io.observe(s));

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

  try {
    console.log('%c /\\_/\\\n( o.o )  si dejas al gato en paz, se sienta junto a un farol.\n > ^ <   los faroles se prenden con un clic.', 'font-family: monospace; color: #6A4C93');
  } catch (e) { /* nada */ }
}
