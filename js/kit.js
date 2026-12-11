/* Herramientas compartidas por las dos ciudades: sprites, utilidades
   y los personajes que viven en ambas (el gato, Nala, Chapo, el hámster). */

window.MC = window.MC || { themes: {} };

{
  const OUTLINE = '#2B2734';

  const hash = (a, b) => {
    let h = (a * 374761393 + b * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };

  function canvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const g = c.getContext('2d');
    g.imageSmoothingEnabled = false;
    return [c, g];
  }

  // Dibujo de letras a sprite, con contorno de un pixel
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

  function flip(s) {
    const [c, g] = canvas(s.w, s.h);
    g.translate(s.w, 0); g.scale(-1, 1); g.drawImage(s.c, 0, 0);
    return { c, w: s.w, h: s.h };
  }

  function line(g, x0, y0, x1, y1) {
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      g.fillRect(x0, y0, 1, 1);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }

  function shadow(g, x, y, w) {
    g.fillStyle = 'rgba(46, 34, 68, 0.18)';
    g.fillRect(x + 1, y, w - 2, 1);
    g.fillRect(x, y + 1, w, 1);
    g.fillRect(x + 1, y + 2, w - 2, 1);
  }

  /* ---------- personajes de las dos ciudades ---------- */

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
  const person = (pal, face) => {
    const base = PERSON(face);
    return [sprite([...base, '.kk..d.'], pal), sprite([...base, '..d.kk.'], pal)];
  };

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

  const BENCH = sprite([
    'wwwwwwwwwwwwwwww',
    'WWWWWWWWWWWWWWWW',
    'wwwwwwwwwwwwwwww',
    '.k............k.',
    'kkkkkkkkkkkkkkkk',
    '.k............k.',
    '.k............k.'
  ], { w: '#A9805A', W: '#7C5A3D', k: '#2B2734' });

  /* ---------- letras pixel de 3x5 para letreros ---------- */

  const FONT = {
    A: ['.#.', '#.#', '###', '#.#', '#.#'], B: ['##.', '#.#', '##.', '#.#', '##.'], C: ['.##', '#..', '#..', '#..', '.##'],
    D: ['##.', '#.#', '#.#', '#.#', '##.'], E: ['###', '#..', '##.', '#..', '###'], F: ['###', '#..', '##.', '#..', '#..'],
    G: ['.##', '#..', '#.#', '#.#', '.##'], H: ['#.#', '#.#', '###', '#.#', '#.#'], I: ['###', '.#.', '.#.', '.#.', '###'],
    J: ['###', '..#', '..#', '#.#', '.#.'], K: ['#.#', '#.#', '##.', '#.#', '#.#'], L: ['#..', '#..', '#..', '#..', '###'],
    M: ['#...#', '##.##', '#.#.#', '#...#', '#...#'], N: ['#..#', '##.#', '#.##', '#..#', '#..#'], O: ['.#.', '#.#', '#.#', '#.#', '.#.'],
    P: ['##.', '#.#', '##.', '#..', '#..'], Q: ['.#.', '#.#', '#.#', '##.', '.##'], R: ['##.', '#.#', '##.', '#.#', '#.#'],
    S: ['.##', '#..', '.#.', '..#', '##.'], T: ['###', '.#.', '.#.', '.#.', '.#.'], U: ['#.#', '#.#', '#.#', '#.#', '###'],
    V: ['#.#', '#.#', '#.#', '#.#', '.#.'], W: ['#...#', '#...#', '#.#.#', '##.##', '#...#'], X: ['#.#', '#.#', '.#.', '#.#', '#.#'],
    Y: ['#.#', '#.#', '.#.', '.#.', '.#.'], Z: ['###', '..#', '.#.', '#..', '###'],
    0: ['###', '#.#', '#.#', '#.#', '###'], 1: ['.#.', '##.', '.#.', '.#.', '###'], 2: ['##.', '..#', '.#.', '#..', '###'],
    3: ['##.', '..#', '.#.', '..#', '##.'], 4: ['#.#', '#.#', '###', '..#', '..#'], 5: ['###', '#..', '##.', '..#', '##.'],
    6: ['.##', '#..', '###', '#.#', '###'], 7: ['###', '..#', '.#.', '.#.', '.#.'], 8: ['###', '#.#', '###', '#.#', '###'],
    9: ['###', '#.#', '###', '..#', '##.'], ' ': ['..', '..', '..', '..', '..'], '.': ['.', '.', '.', '.', '#'],
    ':': ['.', '#', '.', '#', '.'], '-': ['...', '...', '###', '...', '...'], '!': ['#', '#', '#', '.', '#'],
    '?': ['##.', '..#', '.#.', '...', '.#.'], "'": ['#', '#', '.', '.', '.'], '$': ['.##', '##.', '.#.', '.##', '##.']
  };
  const glyph = (ch) => FONT[ch.toUpperCase()] || FONT[' '];
  const textWidth = (str, s = 1) => [...str].reduce((w, ch) => w + (glyph(ch)[0].length + 1) * s, -s);
  // dot(g, x, y, s) permite dibujar cada punto a mano (por ejemplo, como piedra incrustada)
  function text(g, str, x, y, color, s = 1, dot) {
    let cx = x;
    for (const ch of str) {
      const gl = glyph(ch);
      if (color) g.fillStyle = color;
      gl.forEach((row, r) => { for (let k = 0; k < row.length; k++) if (row[k] === '#') (dot ? dot(g, cx + k * s, y + r * s, s) : g.fillRect(cx + k * s, y + r * s, s, s)); });
      cx += (gl[0].length + 1) * s;
    }
    return cx - x - s;
  }

  // círculo y elipse rellenos, pixel por pixel
  function disc(g, cx, cy, rx, ry = rx) {
    for (let y = -ry; y <= ry; y++) {
      const half = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry))));
      g.fillRect(Math.round(cx - half), Math.round(cy + y), half * 2 + 1, 1);
    }
  }

  /* ---------- Milton y Nala para caminar (vista desde arriba, 4 direcciones) ---------- */

  // Ropa de calle discreta: sudadera gris verdosa, jeans oscuros, tenis claros. Pelo chino oscuro.
  const miltonPal = { h: '#2A1E1A', H: '#4A362C', s: '#D9A68A', S: '#BE8B70', e: '#2B2734', m: '#A8705E', o: '#E9E3D2', c: '#5E6B66', C: '#4C5753', d: '#3A3F55', D: '#2E3247', k: '#E4E1EA', K: '#B8B4C2', z: '#7A8681' };
  const M_HEAD_D = ['..hHhHh..', '.hhHhhhHh', 'hHhhHhhhh', 'hhHssssHh', 'shsessesh', '.sssSssso', '..ssmss..', '...sSs...'];
  const M_HEAD_U = ['..hHhHh..', '.hhHhhhHh', 'hHhhHhhhh', 'hhHhhhHhh', 'shhhHhhhs', 'ohhhhhhh.', '..hhhhh..', '...sSs...'];
  const M_HEAD_R = ['..hHhHh..', '.hhHhhhH.', 'hHhhHhhh.', 'hhhHsssh.', 'hhSssses.', '.hsssssss', '..sssms..', '...sSs...'];
  const M_BODY_D = ['.zcczccz.', 'ccCcCcCcc', 'cCcczccCc', 'cCcczccCc', 'sCcCcCcCs', '.ddddddd.'];
  const M_BODY_U = ['.zcccccz.', 'ccCcCcCcc', 'cCcCcCcCc', 'cCcCcCcCc', 'sCcCcCcCs', '.ddddddd.'];
  const M_BODY_R = ['..zccc...', '.cCcCcc..', '.cCcsCc..', '.cCcsCc..', '.cCcCcc..', '..dddd...'];
  const LEGS_FB = [['.ddd.ddd.', '.dDd.dDd.', '.kkK.kkK.'], ['.ddd.ddd.', '.dDd.kkK.', '.kkK.....'], ['.ddd.ddd.', '.kkK.dDd.', '.....kkK.']];
  const LEGS_R = [['..dddd...', '..dD.dD..', '..kk.kk..'], ['..dddd...', '.dD...dD.', '.kk...kk.'], ['..dddd...', '...dDd...', '...kkk...']];
  const build = (head, body, legs) => sprite([...head, ...body, ...legs], miltonPal);
  const MILTON = {
    down: LEGS_FB.map((l) => build(M_HEAD_D, M_BODY_D, l)),
    up: LEGS_FB.map((l) => build(M_HEAD_U, M_BODY_U, l)),
    right: LEGS_R.map((l) => build(M_HEAD_R, M_BODY_R, l))
  };
  MILTON.left = MILTON.right.map(flip);

  const nalaTop = { w: '#F6F3EE', c: '#E3D5BC', e: '#2B2734', n: '#3A2F2A', t: '#F1C9C2' };
  const N_D = [['w......w', 'cw.ww.wc', '.wwwwww.', '.wewwew.', '.wwnnww.', '..wwww..', '.wwwwww.', '.wcwwcw.', '.w.ww.w.', '.c....c.'], ['w......w', 'cw.ww.wc', '.wwwwww.', '.wewwew.', '.wwnnww.', '..wwww..', '.wwwwww.', '.wcwwcw.', '.w.ww.w.', '..c..c..']];
  const N_U = [['w......w', 'cw.ww.wc', '.wwwwww.', '.wwwwww.', '.wwcwww.', '.wwwwww.', '.wwwwww.', '.wcwwcw.', '.w.ww.w.', '...ww...'], ['w......w', 'cw.ww.wc', '.wwwwww.', '.wwwwww.', '.wwwcww.', '.wwwwww.', '.wwwwww.', '.wcwwcw.', '.w.ww.w.', '..ww....']];
  const N_R = [['.....ww...', '....wwww.c', 'w..wwwewwc', '.wwwwwwwwn', '.wwcwwwww.', '.wwwwwww..', '.w.w..w.w.', '.c.c..c.c.'], ['.....ww...', '....wwww.c', '.w.wwwewwc', '.wwwwwwwwn', '.wwcwwwww.', '.wwwwwww..', '..w.ww.w..', '..c.cc.c..']];
  const NALA4 = {
    down: N_D.map((r) => sprite(r, nalaTop)), up: N_U.map((r) => sprite(r, nalaTop)),
    right: N_R.map((r) => sprite(r, nalaTop))
  };
  NALA4.left = NALA4.right.map(flip);

  Object.assign(window.MC, {
    OUTLINE, hash, canvas, sprite, mirror, flip, line, shadow, text, textWidth, disc,
    cat, person, peoplePal, PERSON, NALA, CHAPO, HAMSTER, JAR, BENCH, MILTON, NALA4
  });
}
