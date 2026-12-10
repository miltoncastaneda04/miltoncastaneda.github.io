/* Herramientas para pintar las plazas vistas desde arriba:
   pisos, árboles, gente sentada o caminando en cuatro direcciones y objetos de calle. */

{
  const MC = window.MC;
  const { sprite, canvas, hash, flip, disc, PERSON, peoplePal } = MC;
  const K = '#2B2734';

  const px = (g, c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };

  // motitas de textura sobre un área
  function speckle(g, x, y, w, h, colors, density, seed = 1) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const v = hash(x + i + seed * 977, y + j);
      if (v < density) { g.fillStyle = colors[Math.floor(v / density * colors.length) % colors.length]; g.fillRect(x + i, y + j, 1, 1); }
    }
  }

  /* ---------- pisos ---------- */

  // ladrillo en espiga, como el Markt
  function herringbone(g, x0, y0, w, h, tones, joint) {
    px(g, joint, x0, y0, w, h);
    for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) {
      const u = ((x - y) % 8 + 8) % 8, v = ((x + y) % 8 + 8) % 8;
      const cell = Math.floor((x + y) / 8) + Math.floor((x - y + 1000) / 8);
      const horiz = cell % 2 === 0;
      const edge = horiz ? v === 0 : u === 0;
      if (edge) continue;
      const tone = tones[Math.floor(hash(Math.floor((x + y) / 8) * 3 + (horiz ? 1 : 0), Math.floor((x - y + 1000) / 8)) * tones.length)];
      g.fillStyle = tone; g.fillRect(x, y, 1, 1);
    }
  }

  // losas de cantera en hilera
  function slabs(g, x0, y0, w, h, tones, joint, sw = 12, sh = 8) {
    px(g, joint, x0, y0, w, h);
    for (let r = 0; r * sh < h + sh; r++) {
      const off = (r % 2) * Math.floor(sw / 2);
      for (let c = -1; c * sw < w + sw; c++) {
        const bx = x0 + c * sw + off, by = y0 + r * sh;
        const a = Math.max(bx, x0), b = Math.min(bx + sw - 1, x0 + w), top = Math.max(by, y0), bot = Math.min(by + sh - 1, y0 + h);
        if (b <= a || bot <= top) continue;
        g.fillStyle = tones[Math.floor(hash(c + 500, r + x0) * tones.length)];
        g.fillRect(a, top, b - a, bot - top);
        g.fillStyle = 'rgba(255,250,240,0.18)'; g.fillRect(a, top, b - a, 1);
      }
    }
  }

  function grass(g, x, y, w, h, base = '#8FB36F', seed = 3) {
    px(g, base, x, y, w, h);
    speckle(g, x, y, w, h, ['#7FA35F', '#9DC07B', '#86AA66', '#A8C983'], 0.22, seed);
  }

  function asphalt(g, x, y, w, h, seed = 7) {
    px(g, '#6C6876', x, y, w, h);
    speckle(g, x, y, w, h, ['#625E6C', '#77737F', '#5D5966'], 0.12, seed);
  }

  /* ---------- árboles, desde arriba ---------- */

  function canopy(g, cx, cy, r, tones, seed = 1) {
    const [dark, mid, light] = tones;
    g.fillStyle = 'rgba(40, 30, 50, 0.22)';
    disc(g, cx + 2, cy + r * 0.55, r, Math.round(r * 0.55));
    const blobs = [[0, 0, r], [-r * 0.5, r * 0.15, r * 0.7], [r * 0.5, r * 0.1, r * 0.7], [0, -r * 0.35, r * 0.75]];
    for (const [bx, by, br] of blobs) { g.fillStyle = dark; disc(g, cx + bx, cy + by, br, br * 0.9); }
    for (const [bx, by, br] of blobs) { g.fillStyle = mid; disc(g, cx + bx - 1, cy + by - 1, br * 0.8, br * 0.7); }
    for (let i = 0; i < r * 3; i++) {
      const a = hash(i, seed) * 6.28, d = hash(seed, i) * r * 0.8;
      px(g, light, cx + Math.cos(a) * d - 1, cy + Math.sin(a) * d * 0.8 - 2, 1, 1);
    }
  }

  // un árbol completo como objeto: tronco con base y copa (opcionalmente sin hojas, en invierno)
  function tree(kind, opts = {}) {
    const r = opts.r || 13;
    const w = r * 2 + 8, h = r * 2 + 18;
    const [c, g] = canvas(w, h);
    const cx = Math.floor(w / 2), base = h - 2;
    px(g, 'rgba(40, 30, 50, 0.25)', cx - 4, base - 1, 9, 2);
    if (kind === 'palm') {
      px(g, '#8A6A4A', cx - 1, base - 26, 3, 26);
      for (let y = base - 26; y < base; y += 3) px(g, '#6E5238', cx - 1, y, 3, 1);
      const fr = [[-1, 0], [1, 0], [0, -1], [-0.7, 0.7], [0.7, 0.7], [-0.7, -0.7], [0.7, -0.7]];
      for (const [dx, dy] of fr) for (let k = 0; k < 12; k++) {
        const x = cx + dx * k, y = base - 28 + dy * k * 0.7 + (k * k) / 24;
        px(g, k % 3 ? '#4F8A3E' : '#3E7032', x, y, 2, 1);
      }
      px(g, '#3E7032', cx - 2, base - 30, 5, 3);
    } else if (kind === 'bare') {
      px(g, '#6B5444', cx - 1, base - 16, 3, 16);
      g.fillStyle = '#6B5444';
      const branch = (x, y, a, len, d) => {
        if (len < 2 || d > 4) return;
        const x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len;
        MC.line(g, Math.round(x), Math.round(y), Math.round(x2), Math.round(y2));
        branch(x2, y2, a - 0.5, len * 0.68, d + 1);
        branch(x2, y2, a + 0.45, len * 0.62, d + 1);
      };
      branch(cx, base - 15, -Math.PI / 2, r * 0.75, 0);
    } else {
      px(g, '#6B4A33', cx - 1, base - 14, 3, 14);
      px(g, '#563A28', cx + 1, base - 14, 1, 14);
      const tones = kind === 'jacaranda' ? ['#6E4FA0', '#9273C9', '#B9A0E6']
        : kind === 'ficus' ? ['#2F5E3A', '#3F7A48', '#5E9A5A']
          : ['#3F6B45', '#58875A', '#7FAA72'];
      canopy(g, cx, base - 14 - r * 0.6, r, tones, opts.seed || 1);
    }
    return { c, w, h, cx, base };
  }

  /* ---------- gente ---------- */

  const SIDE = ['.hhh..', 'hhhhh.', 'hhsses', '.hsss.', '.ccc..', 'ccccc.', 'cCcsc.', '.cCcc.', '.cccc.', '.dd.d.', '.dd.d.'];
  const walker = (pal) => {
    const down = MC.person(pal, true), up = MC.person(pal, false);
    const right = [sprite([...SIDE, 'kk..k.'], pal), sprite([...SIDE, '.kkk..'], pal)];
    return { down, up, right, left: right.map(flip) };
  };
  const SEATED = (face) => ['..hhh..', '.hhhhh.', face ? '.hsssh.' : '.hhhhh.', face ? '..sss..' : '..hhh..', '.ccccc.', 'ccCcccc', 'scCcccs', 'ddddddd', '.d...d.', '.k...k.'];
  const seated = (pal, face = true) => sprite(SEATED(face), pal);

  // paletas extra: gente de Gouda (rubios, abrigos) y de Guadalajara
  const palsGouda = [
    { h: '#E8C987', s: '#F0CDB8', c: '#3E5C7A', C: '#2F4860', d: '#2F2D3B', k: K },
    { h: '#D9B26A', s: '#F2D2BF', c: '#8E3B46', C: '#6E2C36', d: '#3C3A4A', k: K },
    { h: '#F0DCA0', s: '#F4D6C4', c: '#E07A2E', C: '#B85E1C', d: '#2F2D3B', k: K },
    { h: '#B08A5A', s: '#E9C2A8', c: '#4F6B4F', C: '#3C543C', d: '#3C3A4A', k: K },
    { h: '#C8C2BC', s: '#EBCDBA', c: '#6E5180', C: '#57406A', d: '#3C3A4A', k: K }
  ];
  const palsJal = [
    { h: '#1F1C24', s: '#B9876A', c: '#E8487A', C: '#C2305E', d: '#3C4A6A', k: K },
    { h: '#2A1E1A', s: '#C99474', c: '#3EA8B0', C: '#2E858C', d: '#2F2D3B', k: K },
    { h: '#3B2B26', s: '#A8785C', c: '#F2B33D', C: '#CF9420', d: '#3C3A4A', k: K },
    { h: '#1F1C24', s: '#D6A585', c: '#7DB54A', C: '#5E9A3E', d: '#2F3A5A', k: K },
    { h: '#5A5A60', s: '#C08A6C', c: '#F6F1E8', C: '#D9D2C6', d: '#4A4A5E', k: K }
  ];

  // ciclista visto de lado y de frente/espaldas para la Vía RecreActiva y el Markt
  function bikeSide(color) {
    const [c, g] = canvas(18, 11);
    const wheel = (cx, cy) => {
      g.fillStyle = K;
      for (const [dx, dy] of [[0, -3], [1, -3], [-1, -3], [2, -2], [-2, -2], [3, -1], [-3, -1], [3, 0], [-3, 0], [3, 1], [-3, 1], [2, 2], [-2, 2], [0, 3], [1, 3], [-1, 3]]) g.fillRect(cx + dx, cy + dy, 1, 1);
    };
    wheel(4, 7); wheel(13, 7);
    g.fillStyle = color;
    MC.line(g, 4, 7, 7, 3); MC.line(g, 7, 3, 12, 3); MC.line(g, 12, 3, 13, 7); MC.line(g, 7, 3, 9, 7); MC.line(g, 4, 7, 9, 7);
    g.fillStyle = K; g.fillRect(6, 1, 3, 1); g.fillRect(12, 1, 2, 1);
    return { c, w: 18, h: 11 };
  }
  function rider(pal, bikeColor) {
    const b = bikeSide(bikeColor);
    const body = ['.hhh..', 'hhhhh.', 'hhsses', '.hsss.', '.ccc..', 'cccccs', '.cccc.', '..dd..', '..d.d.'];
    const top = sprite(body, pal);
    const make = (lift) => {
      const [c, g] = canvas(20, 22);
      g.drawImage(b.c, 1, 11);
      g.drawImage(top.c, 4, 2 + lift);
      return { c, w: 20, h: 22 };
    };
    const right = [make(0), make(1)];
    const fb = (face) => {
      const rows = [...PERSON(face).slice(0, 8), 'kkkkkkk', '...k...', '..kkk..', '...k...', '...k...'];
      return [sprite(rows, { ...pal, k: K }), sprite([...rows.slice(0, 12), '..k.k..'], { ...pal, k: K })];
    };
    return { right, left: right.map(flip), down: fb(true), up: fb(false) };
  }

  // patinador: como caminante pero con ruedas
  function skater(pal) {
    const w = walker(pal);
    const wheels = (s) => {
      const [c, g] = canvas(s.w, s.h + 1);
      g.drawImage(s.c, 0, 0);
      g.fillStyle = '#E8487A'; g.fillRect(1, s.h - 1, s.w - 2, 1);
      return { c, w: s.w, h: s.h + 1 };
    };
    return { down: w.down.map(wheels), up: w.up.map(wheels), right: w.right.map(wheels), left: w.left.map(wheels) };
  }

  /* ---------- objetos de calle ---------- */

  function stall({ w = 34, awning = ['#C9364F', '#F2E6CF'], counter = '#9DA1AE', front = '#3E8E9A', word = '', board = '#F2C14E', ink = '#A3261F', h = 30 }) {
    const tw0 = word ? MC.textWidth(word) + 8 : 0;
    const cw = Math.max(w + 2, tw0);
    const off = Math.floor((cw - w - 2) / 2);
    const [c, g0] = canvas(cw, h + 12);
    g0.translate(off, 0);
    const g = g0;
    const base = h + 10;
    px(g, 'rgba(40,30,50,0.22)', 1, base - 1, w, 3);
    px(g, '#4A4458', 2, base - h + 4, 1, h - 4); px(g, '#4A4458', w - 1, base - h + 4, 1, h - 4);
    for (let i = 0; i < w; i++) {
      const col = awning[Math.floor(i / 4) % awning.length];
      px(g, col, i + 1, base - h, 1, 5);
      if (i % 4 < 2) px(g, col, i + 1, base - h + 5, 1, 1);
    }
    px(g, 'rgba(0,0,0,0.18)', 1, base - h + 5, w, 1);
    px(g, counter, 2, base - 12, w - 2, 2);
    px(g, 'rgba(255,255,255,0.35)', 2, base - 12, w - 2, 1);
    px(g, front, 2, base - 10, w - 2, 7);
    px(g, 'rgba(0,0,0,0.2)', 2, base - 4, w - 2, 1);
    px(g, '#4A4458', 4, base - 3, 1, 3); px(g, '#4A4458', w - 3, base - 3, 1, 3);
    if (word) {
      const tw = MC.textWidth(word), bx = Math.round((w + 2 - tw) / 2) - 2;
      g.setTransform(1, 0, 0, 1, off, 0);
      px(g, K, bx - 1, base - h - 10, tw + 6, 9);
      px(g, board, bx, base - h - 9, tw + 4, 7);
      MC.text(g, word, bx + 2, base - h - 8, ink);
    }
    g.setTransform(1, 0, 0, 1, 0, 0);
    return { c, w: cw, h: h + 12, base, off, bw: w + 2 };
  }

  function table(umbrella) {
    const [c, g] = canvas(22, 26);
    px(g, 'rgba(40,30,50,0.2)', 3, 22, 16, 3);
    px(g, '#E9E4DA', 5, 17, 12, 3); px(g, '#C9C2B6', 5, 19, 12, 1);
    px(g, '#8D8A97', 10, 20, 2, 4);
    if (umbrella) {
      px(g, '#8D8A97', 10, 6, 1, 11);
      for (let r = 0; r < 5; r++) { const half = 3 + r * 2; for (let k = -half; k <= half; k++) px(g, Math.floor((k + 20) / 3) % 2 ? umbrella[0] : umbrella[1], 10 + k, 2 + r); }
    }
    return { c, w: 22, h: 26 };
  }

  function chair(color) {
    return sprite(['cc.', 'cc.', 'ccc', 'c.c'], { c: color });
  }

  function pigeonFrames() {
    const pal = { g: '#8C879A', G: '#6A6579', w: '#B9B4C6', e: '#2B2734', p: '#D98C6A', n: '#6FA38A' };
    return [sprite(['.gg.', 'gegp', 'nGg.', 'GGGg', '.p.p'], pal), sprite(['.gg.', 'gegp', 'nGgG', 'GGGg', '.pp.'], pal), sprite(['g..g', 'GggG', '.gg.', '....'], pal)];
  }

  MC.pz = { px, speckle, herringbone, slabs, grass, asphalt, canopy, tree, walker, seated, rider, skater, stall, table, chair, bikeSide, pigeonFrames, palsGouda, palsJal, K };
}
