/* Escena en pixel art: Nala le ladra al árbol, el gato no baja,
   Chapo duerme y el hámster tiene su frasco de chocolate. */

(function () {
  'use strict';

  var W = 240, H = 72, GROUND = 61;

  var C = {
    sky: '#B4CADF', skyLow: '#C8D8E6', cloud: '#F4F6F2',
    grass: '#759F59', grassDark: '#587F44', dirt: '#8C6A48',
    leaf: '#628D4F', leafDark: '#416839', leafLight: '#86AE69',
    trunk: '#7A5536', trunkDark: '#583C26',
    ink: '#24302B', paper: '#F7F7F2'
  };

  var PAL = {
    k: C.ink, w: '#F6F5EE', c: '#E1D2B2', b: '#1D1F23', g: '#62676E',
    n: '#2A2420', o: '#D88636', O: '#AE6127', h: '#A46A3C', H: '#E2B88E',
    p: '#E08C8C', J: '#4A2818', l: '#F6F5EE', L: '#EFE9DA', r: '#C7372C'
  };

  var SPRITES = {
    nalaQuiet: [
      '...........ccw....',
      '..........wwwwww..',
      '..........wwkwwww.',
      '..........wwwwwwnn',
      '..........wcwwwwc.',
      '...........wcwcw..',
      '.w....wwwwwwwww...',
      '..wwwwwwwwwwwwc...',
      '..wwcwwwwwwcwww...',
      '..wwwwwwwwwwwwc...',
      '..ww.ww....ww.ww..',
      '..ww.ww....ww.ww..'
    ],
    nalaBark: [
      '..........ccw.....',
      '.........wwwwww...',
      '.........wwkwwwww.',
      '.........wwwwwwwnn',
      '..........wc......',
      '..........wcwwwc..',
      'w.....wwwwwwwww...',
      '..wwwwwwwwwwwwc...',
      '..wwcwwwwwwcwww...',
      '..wwwwwwwwwwwwc...',
      '..ww.ww....ww.ww..',
      '..ww.ww....ww.ww..'
    ],
    chapo: [
      '..bg...................',
      '.bbbb..................',
      'bbgbbb...............gb',
      'bgggbbbgbbbbgbbbbgbbbbb',
      'wwbbgbbbbbbgbbbbbbgbbb.',
      'wwwbbbbgbbbbbbgbbbbbbb.',
      'wwwbbbbbbbbbbbbbbbbbb..',
      '.w..ww...........ww.ww.'
    ],
    chapoBreath: [
      '..bg...................',
      '.bbbb..................',
      'bbgbbb.bbgbbbbbbgbbb.gb',
      'bgggbbbgbbbbgbbbbgbbbbb',
      'wwbbgbbbbbbgbbbbbbgbbb.',
      'wwwbbbbgbbbbbbgbbbbbbb.',
      'wwwbbbbbbbbbbbbbbbbbb..',
      '.w..ww...........ww.ww.'
    ],
    catA: [
      '.o...o...',
      '.oo.oo...',
      '.ooooo...',
      '.kooko...',
      '..opo....',
      '.ooooo...',
      'oOoOooo..',
      'ooOoOoo..',
      '.o...o.o.',
      '.......o.',
      '.......o.',
      '......o..'
    ],
    catB: [
      '.o...o...',
      '.oo.oo...',
      '.ooooo...',
      '.kooko...',
      '..opo....',
      '.ooooo...',
      'oOoOooo..',
      'ooOoOoo..',
      '.o...o.o.',
      '........o',
      '........o',
      '.......o.'
    ],
    hamA: [
      '.hh...hh.',
      '.hhhhhhh.',
      'hhhhhhkhh',
      'hHHhhhhhp',
      'hHHHHhhh.',
      '.hHHHHhh.',
      '..h...h..'
    ],
    hamB: [
      '.hh...hh.',
      '.hhhhhhh.',
      'hhhhhhkhh',
      'hHHhhhhHp',
      'hHHHHhHH.',
      '.hHHHHhh.',
      '..h...h..'
    ],
    jar: [
      '.llll.',
      'llllll',
      'JJJJJJ',
      'JLLLLJ',
      'JLrrLJ',
      'JLLLLJ',
      'JJJJJJ',
      '.JJJJ.'
    ]
  };

  var FONT = {
    G: ['.##', '#..', '#.#', '#.#', '.##'],
    U: ['#.#', '#.#', '#.#', '#.#', '###'],
    A: ['.#.', '#.#', '###', '#.#', '#.#'],
    W: ['#...#', '#...#', '#.#.#', '#.#.#', '.#.#.'],
    O: ['.#.', '#.#', '#.#', '#.#', '.#.'],
    F: ['###', '#..', '##.', '#..', '#..'],
    M: ['#...#', '##.##', '#.#.#', '#...#', '#...#'],
    I: ['###', '.#.', '.#.', '.#.', '###'],
    Z: ['###', '..#', '.#.', '#..', '###'],
    '!': ['#', '#', '#', '.', '#']
  };

  function px(ctx, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  }

  // Dibuja un sprite con contorno de un pixel, al estilo de los juegos indie
  function sprite(ctx, rows, x, y, outline) {
    var h = rows.length, w = rows[0].length, i, j;
    function filled(r, c) { return r >= 0 && r < h && c >= 0 && c < w && rows[r][c] !== '.'; }
    if (outline) {
      ctx.fillStyle = C.ink;
      for (i = -1; i <= h; i++) {
        for (j = -1; j <= w; j++) {
          if (filled(i, j)) continue;
          if (filled(i - 1, j) || filled(i + 1, j) || filled(i, j - 1) || filled(i, j + 1)) {
            ctx.fillRect(x + j, y + i, 1, 1);
          }
        }
      }
    }
    for (i = 0; i < h; i++) {
      for (j = 0; j < w; j++) {
        var k = rows[i][j];
        if (k !== '.') px(ctx, x + j, y + i, 1, 1, PAL[k]);
      }
    }
  }

  function text(ctx, str, x, y, color) {
    ctx.fillStyle = color;
    for (var n = 0; n < str.length; n++) {
      var glyph = FONT[str[n]];
      if (!glyph) { x += 2; continue; }
      for (var r = 0; r < glyph.length; r++) {
        for (var c = 0; c < glyph[r].length; c++) {
          if (glyph[r][c] === '#') ctx.fillRect(x + c, y + r, 1, 1);
        }
      }
      x += glyph[0].length + 1;
    }
    return x;
  }

  function textWidth(str) {
    var w = 0;
    for (var n = 0; n < str.length; n++) w += (FONT[str[n]] ? FONT[str[n]][0].length : 1) + 1;
    return w - 1;
  }

  // Globo de diálogo con colita hacia abajo
  function bubble(ctx, str, x, y, tailX) {
    var w = textWidth(str) + 6, h = 11;
    px(ctx, x + 1, y, w - 2, h, C.ink);
    px(ctx, x, y + 1, w, h - 2, C.ink);
    px(ctx, x + 1, y + 1, w - 2, h - 2, PAL.w);
    px(ctx, tailX, y + h, 2, 1, C.ink);
    px(ctx, tailX + 1, y + h - 1, 1, 1, PAL.w);
    px(ctx, tailX + 1, y + h + 1, 1, 1, C.ink);
    text(ctx, str, x + 3, y + 3, C.ink);
  }

  function cloud(ctx, x, y) {
    px(ctx, x + 4, y, 10, 2, C.cloud);
    px(ctx, x + 1, y + 2, 20, 3, C.cloud);
    px(ctx, x + 9, y - 2, 6, 2, C.cloud);
    px(ctx, x, y + 5, 24, 2, C.cloud);
  }

  function tree(ctx) {
    // tronco
    px(ctx, 209, 30, 8, GROUND - 30, C.trunk);
    px(ctx, 209, 30, 2, GROUND - 30, C.trunkDark);
    px(ctx, 214, 40, 1, 4, C.trunkDark);
    px(ctx, 207, GROUND - 2, 12, 2, C.trunk);
    // rama donde vive el gato
    px(ctx, 190, 35, 20, 2, C.trunk);
    px(ctx, 190, 36, 20, 1, C.trunkDark);
    // copa con tramado
    var blobs = [[213, 17, 15], [200, 22, 9], [226, 22, 10], [214, 6, 9]];
    blobs.forEach(function (b) {
      for (var yy = -b[2]; yy <= b[2]; yy++) {
        for (var xx = -b[2]; xx <= b[2]; xx++) {
          var d = xx * xx + yy * yy;
          if (d > b[2] * b[2]) continue;
          var X = b[0] + xx, Y = b[1] + yy;
          var shade = yy > b[2] * 0.35 ? C.leafDark : (yy < -b[2] * 0.4 && (X + Y) % 2 === 0 ? C.leafLight : C.leaf);
          if (d > (b[2] - 1) * (b[2] - 1) && (X + Y) % 2 === 1) shade = C.leafDark;
          px(ctx, X, Y, 1, 1, shade);
        }
      }
    });
  }

  function background(ctx, t) {
    px(ctx, 0, 0, W, GROUND, C.sky);
    for (var x = 0; x < W; x += 2) px(ctx, x + ((GROUND - 8) % 2), GROUND - 8, 1, 1, C.skyLow);
    px(ctx, 0, GROUND - 6, W, 6, C.skyLow);
    var drift = (t * 0.25) % (W + 60);
    cloud(ctx, Math.round(W - drift), 9);
    cloud(ctx, Math.round(((W * 0.45 - drift * 0.6) % (W + 60) + W + 60) % (W + 60) - 30), 17);
    px(ctx, 0, GROUND, W, H - GROUND, C.grass);
    for (var gx = 0; gx < W; gx += 3) {
      px(ctx, gx, GROUND, 1, 1, C.grassDark);
      if (gx % 7 === 0) px(ctx, gx + 1, GROUND + 4 + (gx % 3), 1, 1, C.grassDark);
    }
  }

  function draw(ctx, t, state) {
    background(ctx, t);
    tree(ctx);

    // Chapo durmiendo
    var breath = Math.floor(t / 10) % 2 === 1;
    sprite(ctx, breath ? SPRITES.chapoBreath : SPRITES.chapo, 34, GROUND - 8, true);
    var zt = t % 30;
    if (zt < 24) text(ctx, 'Z', 30 - Math.floor(zt / 8), GROUND - 13 - Math.floor(zt / 3), C.ink);

    // Hámster con su frasco
    var nibble = (t % 36) < 14 && Math.floor(t / 2) % 2 === 0;
    sprite(ctx, SPRITES.jar, 118, GROUND - 8, true);
    sprite(ctx, nibble ? SPRITES.hamB : SPRITES.hamA, 106, GROUND - 7, true);

    // Gato en la rama
    sprite(ctx, Math.floor(t / 6) % 2 ? SPRITES.catB : SPRITES.catA, 192, 23, true);

    // Nala ladrándole al árbol
    var cycle = (t - state.barkStart) % 56;
    var barking = cycle < 16;
    var mouthOpen = barking && cycle % 4 < 2;
    sprite(ctx, mouthOpen ? SPRITES.nalaBark : SPRITES.nalaQuiet, 166, GROUND - 12, true);
    if (barking) bubble(ctx, state.bark, 152, 34, 177);

    if (state.meowUntil > t) bubble(ctx, 'MIAU', 168, 6, 190);
  }

  function start() {
    var canvas = document.getElementById('scene');
    if (!canvas || !canvas.getContext) return;
    var ctx = canvas.getContext('2d');
    canvas.width = W;
    canvas.height = H;
    ctx.imageSmoothingEnabled = false;

    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var state = { barkStart: 0, meowUntil: -1, bark: 'GUAU!' };
    var t = 0;

    function setLang() {
      state.bark = document.documentElement.lang === 'en' ? 'WOOF!' : 'GUAU!';
      if (reduce) draw(ctx, 4, state);
    }
    setLang();
    new MutationObserver(setLang).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });

    canvas.addEventListener('click', function () { state.barkStart = t; if (reduce) draw(ctx, 0, state); });

    window.mcScene = {
      meow: function () { state.meowUntil = t + 24; if (reduce) { state.meowUntil = 99; draw(ctx, 4, state); } }
    };

    if (reduce) { draw(ctx, 4, state); return; }

    var last = 0;
    function loop(ms) {
      if (ms - last > 125) { t++; draw(ctx, t, state); last = ms; }
      requestAnimationFrame(loop);
    }
    draw(ctx, 0, state);
    requestAnimationFrame(loop);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
