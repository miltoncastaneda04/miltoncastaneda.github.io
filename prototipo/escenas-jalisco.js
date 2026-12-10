/* Escenas de Jalisco para la calle: la taquería de pastor, el tejuinero,
   el trío de mariachis, la Catedral al fondo y una calandria con su propia ruta.
   Cada escena se dibuja a mano, cuadro por cuadro, con su ciclo de animación. */

{
  const MC = window.MC;
  const { sprite, text, textWidth, disc, hash, person, peoplePal, shadow } = MC;
  const K = '#2B2734';

  const px = (g, c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const NOTE = ['.##', '.#.', '.#.', '##.', '##.'];
  const note = (g, x, y, c) => NOTE.forEach((r, i) => { for (let j = 0; j < 3; j++) if (r[j] === '#') px(g, c, x + j, y + i); });

  // Un letrero pintado a mano: tabla con letras de 3x5
  function sign(g, x, y, w, word, board, ink, edge) {
    px(g, edge, x - 1, y - 1, w + 2, 9);
    px(g, board, x, y, w, 7);
    px(g, 'rgba(255,255,255,0.25)', x, y, w, 1);
    text(g, word, x + Math.round((w - textWidth(word)) / 2), y + 1, ink);
  }

  /* ---------- Taquería de pastor ---------- */

  const MEAT = ['#B8402A', '#CC5530', '#D9683A', '#A8361F', '#E27B45'];
  const CHAR = '#6E2716';

  function taqueria(g, x, base, S) {
    const t = S.reduce ? 0 : S.t;
    shadow(g, x, base - 1, 36);
    // postes y lona
    px(g, '#4A4458', x + 1, base - 36, 1, 36);
    px(g, '#4A4458', x + 34, base - 36, 1, 36);
    for (let i = 0; i < 36; i++) {
      const c = Math.floor(i / 4) % 2 ? '#F2E6CF' : '#C9364F';
      px(g, c, x + i, base - 40, 1, 5);
      if (i % 4 < 2) px(g, c, x + i, base - 35, 1, 1);
    }
    px(g, 'rgba(0,0,0,0.18)', x, base - 36, 36, 1);
    sign(g, x + 6, base - 49, 24, 'TACOS', '#F2C14E', '#A3261F', K);
    // foco colgando
    px(g, K, x + 20, base - 35, 1, 2);
    px(g, S.night > 0.25 ? '#FFF1C4' : '#D8D2C0', x + 19, base - 33, 3, 2);

    // quemador con flama detrás del trompo
    px(g, '#3A3542', x + 3, base - 32, 3, 18);
    for (let r = 0; r < 16; r++) {
      const fl = hash(Math.floor(t / 2) + r * 7, r) * 2;
      const len = 1 + Math.round(fl);
      px(g, r % 3 === 0 ? '#FFD36A' : '#F28A2E', x + 6, base - 31 + r, len, 1);
    }
    // trompo: cono de carne que gira (la textura se recorre)
    const tx = x + 9, top = base - 31;
    for (let r = 0; r < 16; r++) {
      const half = Math.round(4 - r * 0.15);
      const cx = tx + 4;
      for (let k = -half; k <= half; k++) {
        const u = (k + half) / (half * 2 + 1);
        let c = MEAT[Math.floor(hash(Math.floor((k + t * 0.25) + 100), r * 3) * MEAT.length)];
        if ((r + Math.floor(t * 0.25 + k)) % 5 === 0) c = CHAR;
        if (u < 0.18) c = '#7E2B19';
        else if (u > 0.82) c = '#F09A5A';
        px(g, c, cx + k, top + r);
      }
    }
    px(g, '#8D8A97', tx + 4, top - 2, 1, 20);
    // piña arriba
    px(g, '#5E9A3E', tx + 3, top - 7, 1, 2); px(g, '#5E9A3E', tx + 5, top - 7, 1, 2); px(g, '#7DB54A', tx + 4, top - 8, 1, 3);
    px(g, '#E8B83A', tx + 2, top - 5, 5, 3);
    px(g, '#B98A24', tx + 3, top - 4, 1, 1); px(g, '#B98A24', tx + 5, top - 4, 1, 1);
    // humito
    if (!S.reduce) for (let i = 0; i < 3; i++) {
      const k = (t + i * 20) % 60;
      px(g, `rgba(240,236,232,${0.55 - k / 120})`, tx + 4 + Math.round(Math.sin((t + i * 13) * 0.08) * 2), top - 9 - Math.floor(k / 5));
    }

    // taquero
    const phase = t % 120;
    const slice = phase < 70 ? Math.floor(phase / 6) % 3 : 0;
    const hx = x + 17, hy = base - 27;
    px(g, '#F6F3EE', hx, hy, 5, 2); px(g, '#DDD6CC', hx, hy + 1, 5, 1);
    px(g, '#C68E6E', hx, hy + 2, 5, 3); px(g, K, hx + 1, hy + 3, 1, 1); px(g, K, hx + 3, hy + 3, 1, 1);
    px(g, '#3B2B26', hx + 1, hy + 4, 3, 1);
    px(g, '#F6F3EE', hx - 1, hy + 5, 7, 8);
    px(g, '#E4DDD2', hx + 2, hy + 6, 1, 7);
    // brazo con cuchillo rebanando el trompo
    const ky = hy + 6 + slice * 2;
    px(g, '#C68E6E', hx - 3, ky, 3, 1);
    px(g, '#C9CCD6', tx + 8, ky - 2, 1, 4);
    if (slice === 2 && !S.reduce) px(g, '#D9683A', tx + 7, ky + 2 + (phase % 6), 1, 1);
    // tortilla en la otra mano
    px(g, '#C68E6E', hx + 6, hy + 8, 2, 1);
    px(g, '#F2DDA6', hx + 7, hy + 7, 4, 2);
    if (phase > 20) px(g, '#CC5530', hx + 8, hy + 7, 2, 1);
    // el piñazo: un trozo de piña vuela al taco
    if (phase >= 74 && phase < 92 && !S.reduce) {
      const u = (phase - 74) / 18;
      const fx = tx + 4 + (hx + 9 - tx - 4) * u, fy = top - 4 - Math.sin(u * Math.PI) * 10 + (hy + 6 - top + 4) * u;
      px(g, '#F6D04A', fx, fy, 2, 1);
    } else if (phase >= 92) px(g, '#F6D04A', hx + 9, hy + 6, 1, 1);

    // mostrador de acero con salsas y comal
    px(g, '#C9CCD6', x + 2, base - 14, 32, 2);
    px(g, '#E6E8EE', x + 2, base - 14, 32, 1);
    px(g, '#9DA1AE', x + 2, base - 12, 32, 6);
    for (let i = 0; i < 32; i += 4) px(g, '#2F5FA3', x + 3 + i, base - 11, 2, 2);
    for (let i = 2; i < 32; i += 4) px(g, '#F2E6CF', x + 3 + i, base - 11, 2, 2);
    px(g, '#7F8391', x + 2, base - 7, 32, 1);
    // comal
    px(g, '#2E2A33', x + 25, base - 15, 8, 1);
    px(g, '#F2DDA6', x + 26, base - 16, 3, 1); px(g, '#F2DDA6', x + 30, base - 16, 2, 1);
    if (!S.reduce) for (let i = 0; i < 2; i++) {
      const k = (t + i * 17) % 34;
      px(g, `rgba(255,255,255,${0.6 - k / 70})`, x + 27 + i * 3 + Math.round(Math.sin((t + i * 9) * 0.2)), base - 17 - Math.floor(k / 4));
    }
    // salsas, limones y cebolla
    px(g, '#C0392B', x + 12, base - 16, 3, 2); px(g, '#4F8A3E', x + 16, base - 16, 3, 2);
    px(g, '#7DB54A', x + 20, base - 15, 1, 1); px(g, '#7DB54A', x + 22, base - 15, 1, 1); px(g, '#F6F3EE', x + 21, base - 15, 1, 1);
    // patas
    px(g, '#4A4458', x + 4, base - 6, 1, 6); px(g, '#4A4458', x + 31, base - 6, 1, 6);

    // cliente comiendo de pie, de espaldas
    const cf = taqueria.client || (taqueria.client = person(peoplePal[2], false));
    const fr = cf[0];
    const bite = phase > 96 && phase < 112 ? -1 : 0;
    shadow(g, x + 12, base + 3, fr.w - 2);
    g.drawImage(fr.c, x + 11, base + 4 - fr.h + bite);
  }
  taqueria.w = 36;

  /* ---------- Tejuinero ---------- */

  function tejuinero(g, x, base, S) {
    const t = S.reduce ? 0 : S.t;
    const cyc = t % 240;
    shadow(g, x + 2, base - 1, 32);
    // sombrilla de rayas
    px(g, '#4A4458', x + 17, base - 40, 1, 26);
    for (let r = 0; r < 6; r++) {
      const half = 3 + r * 3;
      for (let k = -half; k <= half; k++) px(g, Math.floor((k + 30) / 4) % 2 ? '#F2E6CF' : '#3E8E9A', x + 17 + k, base - 46 + r);
    }
    px(g, 'rgba(0,0,0,0.15)', x + 2, base - 40, 31, 1);
    // foquito colgado de la sombrilla
    px(g, K, x + 17, base - 40, 1, 2);
    px(g, S.night > 0.25 ? '#FFF1C4' : '#D8D2C0', x + 16, base - 38, 3, 2);

    // vitrolero con tejuino y hielos
    const vx = x + 3, vy = base - 30;
    px(g, '#BFD9DF', vx, vy, 12, 16);
    px(g, '#9A6A3A', vx + 1, vy + 3, 10, 12);
    px(g, '#B4824A', vx + 1, vy + 3, 10, 1);
    px(g, 'rgba(255,255,255,0.35)', vx + 1, vy + 1, 1, 13);
    for (let i = 0; i < 4; i++) {
      const ix = vx + 2 + ((i * 5 + Math.floor(t / 40)) % 8), iy = vy + 4 + ((i * 3 + Math.floor(t / 25)) % 4);
      px(g, '#E8F4F6', ix, iy, 2, 2);
    }
    px(g, '#8D8A97', vx - 1, vy - 1, 14, 1);
    // cucharón: entra al vitrolero al servir
    const dipping = cyc < 40;
    px(g, '#8D8A97', vx + 9, vy - 6 + (dipping ? 6 : 0), 1, 7);
    px(g, '#8D8A97', vx + 7, vy + (dipping ? 4 : -2), 3, 2);
    // cubeta de nieve de limón y limones
    px(g, '#9DA1AE', x + 17, base - 19, 6, 5);
    px(g, '#EAF5D9', x + 18, base - 20, 4, 2);
    px(g, '#7DB54A', x + 24, base - 16, 2, 2); px(g, '#5E9A3E', x + 26, base - 16, 2, 2); px(g, '#7DB54A', x + 25, base - 17, 2, 1);
    px(g, '#F6F3EE', x + 29, base - 17, 2, 3); px(g, '#C9CCD6', x + 29, base - 18, 2, 1);

    // carrito con letrero
    px(g, '#A9805A', x + 1, base - 14, 32, 1);
    px(g, '#3E8E9A', x + 1, base - 13, 32, 8);
    px(g, '#2F6F79', x + 1, base - 6, 32, 1);
    text(g, 'TEJUINO', x + 3, base - 12, '#F6F1E8');
    // ruedas
    px(g, K, x + 4, base - 4, 4, 4); px(g, '#8D8A97', x + 5, base - 3, 2, 2);
    px(g, K, x + 26, base - 4, 4, 4); px(g, '#8D8A97', x + 27, base - 3, 2, 2);

    // tejuinero detrás, con gorra y bigote
    const hx = x + 20, hy = base - 27;
    px(g, '#C9364F', hx, hy, 6, 2); px(g, '#C9364F', hx + 5, hy + 1, 2, 1);
    px(g, '#B9876A', hx, hy + 2, 6, 4);
    px(g, K, hx + 1, hy + 3, 1, 1); px(g, K, hx + 4, hy + 3, 1, 1);
    px(g, '#3B2B26', hx + 1, hy + 4, 4, 1);
    px(g, '#E9E4DA', hx - 1, hy + 6, 8, 7);
    // manos según el paso: servir, exprimir limón, nieve, entregar
    const cupAt = cyc < 40 ? null : cyc < 170 ? 'hand' : cyc < 190 ? 'moving' : 'client';
    if (cyc < 40) px(g, '#B9876A', hx - 4, hy + 6, 4, 1);
    if (cupAt === 'hand') {
      px(g, '#B9876A', hx - 2, hy + 9, 2, 1);
      px(g, '#E8F0F2', hx - 5, hy + 6, 3, 4); px(g, '#9A6A3A', hx - 5, hy + 8, 3, 2);
      px(g, '#E8487A', hx - 4, hy + 3, 1, 3);
      if (cyc > 80 && cyc < 120) { px(g, '#7DB54A', hx - 3, hy + 3, 2, 2); if (cyc % 10 < 5) px(g, '#B7DB7A', hx - 4, hy + 5, 1, 1); }
      if (cyc >= 120) px(g, '#EAF5D9', hx - 5, hy + 6, 3, 1);
    }
    // cliente esperando, recibe y le da un trago
    const cl = tejuinero.client || (tejuinero.client = person(peoplePal[3], false));
    const fr = cl[0];
    const cx0 = x + 6, cyb = base + 5;
    shadow(g, cx0 + 1, cyb - 1, fr.w - 2);
    g.drawImage(fr.c, cx0, cyb - fr.h);
    if (cupAt === 'moving') {
      const u = (cyc - 170) / 20;
      px(g, '#E8F0F2', hx - 5 + (cx0 + 6 - hx + 5) * u, hy + 6 + (cyb - 9 - hy - 6) * u, 3, 4);
    } else if (cupAt === 'client') {
      const sip = cyc > 210 ? -2 : 0;
      px(g, '#E8F0F2', cx0 + 6, cyb - 9 + sip, 3, 4); px(g, '#9A6A3A', cx0 + 6, cyb - 7 + sip, 3, 2);
      px(g, '#E8487A', cx0 + 7, cyb - 12 + sip, 1, 3);
    }
  }
  tejuinero.w = 34;

  /* ---------- Trío de mariachis ---------- */

  const charro = { S: '#5A3E2A', s: '#C9926E', h: '#1F1C24', k: '#1E1F24', w: '#D6D9E0', R: '#B8303F', g: '#BFC3CC' };
  const MARIACHI_ROWS = [
    '...SSS...',
    '..SgSgS..',
    'SSSSSSSSS',
    '..hsssh..',
    '...sss...',
    '.kkkRkkk.',
    'kkwkkkwkk',
    'kkkkkkkkk',
    '.kwkkkwk.',
    '.kkkkkkk.',
    '.kgk.kgk.',
    '.kgk.kgk.',
    '.kk...kk.'
  ];
  const MARIACHI_SPR = sprite(MARIACHI_ROWS, charro);

  function mariachis(g, x, base, S) {
    const t = S.reduce ? 0 : S.t;
    const beat = Math.floor(t / 8) % 2;
    const H = MARIACHI_SPR.h;
    // sombrero en el suelo para las monedas
    px(g, '#5A3E2A', x + 13, base - 1, 7, 1); px(g, '#6B4A33', x + 15, base - 2, 3, 1);
    if (!S.reduce && t % 50 < 4) px(g, '#FFE3A1', x + 16, base - 2, 1, 1);
    for (let i = 0; i < 3; i++) {
      const mx = x + i * 11, bob = (beat + i) % 2;
      const top = base - H - bob;
      shadow(g, mx + 1, base - 1, MARIACHI_SPR.w - 2);
      g.drawImage(MARIACHI_SPR.c, mx, top);
      if (i === 0) {
        // guitarrón: caja grande y la mano que rasguea
        px(g, '#8A5530', mx + 1, top + 8, 7, 6);
        px(g, '#C58A4A', mx + 2, top + 9, 5, 4);
        px(g, '#3B2B26', mx + 4, top + 10, 2, 2);
        px(g, '#5A3E2A', mx + 7, top + 6, 4, 1);
        px(g, '#C9926E', mx + 3 + (Math.floor(t / 4) % 2), top + 12, 1, 1);
      } else if (i === 1) {
        // violín al hombro y el arco que va y viene
        px(g, '#9A5A2A', mx + 5, top + 6, 3, 2);
        px(g, '#C58A4A', mx + 6, top + 6, 1, 1);
        const a = Math.sin(t * 0.25) * 3;
        g.fillStyle = '#D6D9E0';
        MC.line(g, Math.round(mx + 2 + a), top + 9, Math.round(mx + 8 + a), top + 4);
      } else {
        // trompeta: se levanta en las frases
        const up = Math.floor(t / 48) % 2 === 0;
        px(g, '#E8B83A', mx + 4, top + (up ? 4 : 7), 5, 1);
        px(g, '#F6D86A', mx + 8, top + (up ? 3 : 6), 2, 3);
        px(g, '#C9926E', mx + 4, top + (up ? 5 : 8), 2, 1);
      }
    }
    // notas que suben
    if (!S.reduce) for (let i = 0; i < 3; i++) {
      const k = (t + i * 26) % 78;
      if (k > 60) continue;
      const nx = x + 6 + i * 10 + Math.round(Math.sin((t + i * 20) * 0.08) * 2);
      note(g, nx, base - H - 6 - Math.floor(k / 4), S.night > 0.5 ? '#F4C27A' : K);
    }
  }
  mariachis.w = 31;

  /* ---------- La Catedral al fondo ---------- */

  function catedral(g, cx, base, S) {
    const stone = '#EADFCB', shade = '#C8B89E', tile = '#E9B83A', tileD = '#C28F1E', blue = '#3F6FA8';
    // cuerpo
    px(g, stone, cx - 14, base - 30, 28, 30);
    px(g, shade, cx - 14, base - 30, 28, 1);
    px(g, '#5A4632', cx - 3, base - 12, 6, 12);
    disc(g, cx, base - 12, 3, 2); px(g, '#5A4632', cx - 3, base - 13, 6, 1);
    px(g, shade, cx - 2, base - 22, 4, 4); px(g, '#8FA6C7', cx - 1, base - 21, 2, 2);
    // dos torres con agujas de azulejo amarillo
    for (const sx of [cx - 17, cx + 10]) {
      px(g, stone, sx, base - 46, 7, 46);
      px(g, shade, sx + 5, base - 46, 2, 46);
      for (let y = base - 42; y < base - 8; y += 8) { px(g, '#7A6A55', sx + 2, y, 2, 4); }
      px(g, shade, sx - 1, base - 47, 9, 2);
      for (let r = 0; r < 18; r++) {
        const half = Math.max(0, Math.round(4 - r * 0.24));
        for (let k = -half; k <= half; k++) px(g, (k + r) % 3 === 0 ? tileD : tile, sx + 3 + k, base - 48 - r);
      }
      px(g, blue, sx + 1, base - 52, 5, 1);
      px(g, '#4A4458', sx + 3, base - 70, 1, 4);
      px(g, '#4A4458', sx + 2, base - 69, 3, 1);
    }
  }

  /* ---------- Calandria: carruaje de caballo con su ruta ---------- */

  function calandriaDraw(g, cx, base, dir, t, S) {
    const step = S.reduce ? 0 : Math.floor(t / 7) % 2;
    const white = '#F2EEE6', gold = '#C9A35A', horse = '#8A5A3A', horseD = '#6B4226', mane = '#3B2B26';
    const lit = S.night > 0.35;
    shadow(g, cx - 8, base - 1, 17);
    if (dir > 0) {
      // de frente: carruaje atrás, caballo adelante
      px(g, K, cx - 7, base - 26, 15, 6);
      px(g, '#3E3848', cx - 6, base - 25, 13, 5);
      px(g, '#1F1C24', cx - 2, base - 24, 5, 2);
      px(g, '#E2B49A', cx - 1, base - 22, 3, 2);
      px(g, white, cx - 6, base - 20, 13, 9);
      px(g, gold, cx - 6, base - 15, 13, 1);
      px(g, '#3A2A20', cx - 8, base - 19, 2, 13); px(g, '#3A2A20', cx + 7, base - 19, 2, 13);
      px(g, gold, cx - 8, base - 13, 2, 1); px(g, gold, cx + 7, base - 13, 2, 1);
      px(g, K, cx - 8, base - 22, 2, 3); px(g, lit ? '#FFE3A1' : '#D8D2C0', cx - 8, base - 21, 2, 1);
      px(g, K, cx + 7, base - 22, 2, 3); px(g, lit ? '#FFE3A1' : '#D8D2C0', cx + 7, base - 21, 2, 1);
      // caballo
      const bob = step;
      px(g, '#C9364F', cx - 1, base - 18 + bob, 3, 2);
      px(g, horse, cx - 1, base - 16 + bob, 3, 1);
      px(g, horse, cx - 2, base - 15 + bob, 1, 1); px(g, horse, cx + 2, base - 15 + bob, 1, 1);
      px(g, horse, cx - 2, base - 14 + bob, 5, 5);
      px(g, '#F2EEE6', cx, base - 14 + bob, 1, 4);
      px(g, K, cx - 2, base - 13 + bob, 1, 1); px(g, K, cx + 2, base - 13 + bob, 1, 1);
      px(g, horseD, cx - 1, base - 10 + bob, 3, 1);
      px(g, horse, cx - 3, base - 9, 7, 4);
      px(g, '#C9364F', cx - 3, base - 8, 7, 1);
      px(g, horseD, cx - 2, base - 5, 1, step ? 4 : 5); px(g, horseD, cx + 2, base - 5, 1, step ? 5 : 4);
      px(g, mane, cx - 2, base - (step ? 1 : 0), 1, 1); px(g, mane, cx + 2, base - (step ? 0 : 1), 1, 1);
    } else {
      // de espaldas: caballo adelante (arriba), carruaje atrás (abajo)
      px(g, horse, cx - 3, base - 27, 7, 6);
      px(g, mane, cx, base - 28, 1, 2);
      px(g, '#C9364F', cx - 1, base - 31 + step, 3, 2);
      px(g, mane, cx, base - 22, 1, 4);
      px(g, horseD, cx - 2, base - 21, 1, step ? 3 : 4); px(g, horseD, cx + 2, base - 21, 1, step ? 4 : 3);
      px(g, K, cx - 7, base - 20, 15, 5);
      px(g, '#3E3848', cx - 6, base - 19, 13, 1);
      px(g, white, cx - 6, base - 15, 13, 10);
      px(g, gold, cx - 6, base - 11, 13, 1);
      px(g, '#3A2A20', cx - 8, base - 15, 2, 13); px(g, '#3A2A20', cx + 7, base - 15, 2, 13);
      px(g, gold, cx - 8, base - 9, 2, 1); px(g, gold, cx + 7, base - 9, 2, 1);
      px(g, '#7A2A2A', cx - 1, base - 7, 3, 1);
    }
  }

  // La ruta vive en el tiempo, no en la vista: baja por la orilla izquierda,
  // se detiene en la Minerva, sube por la derecha y descansa arriba.
  function calandriaState(S, now) {
    const len = Math.max(400, (S.anchors.fin || S.worldH) + 40);
    const speed = 0.5, rest = 6 * 30;
    const leg = len / speed;
    const cycle = leg * 2 + rest * 2;
    let k = now % cycle;
    if (k < leg) return { y: -30 + k * speed, dir: 1, x: S.pathX0 + 9, moving: true };
    k -= leg;
    if (k < rest) return { y: len - 30, dir: 1, x: S.pathX0 + 9, moving: false };
    k -= rest;
    if (k < leg) return { y: len - 30 - k * speed + 30, dir: -1, x: S.pathX1 - 9, moving: true };
    return { y: 0, dir: -1, x: S.pathX1 - 9, moving: false };
  }

  MC.jal = { taqueria, tejuinero, mariachis, catedral, calandriaDraw, calandriaState };
}
