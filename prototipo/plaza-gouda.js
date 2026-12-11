/* El Markt de Gouda: el ayuntamiento gótico con sus contraventanas rojas y blancas y su carillón,
   la Waag donde se pesaba el queso, el mercado de quesos con sus cargadores, el organillo,
   un canal con patos, bicis amarradas y una medio hundida. En diciembre: el árbol que llega
   de Noruega y las velas de Gouda bij Kaarslicht. Los vecinos hablan neerlandés, con traducción. */

{
  const MC = window.MC;
  MC.plazas = MC.plazas || {};
  const { canvas, hash, disc, text, textWidth, shadow, sprite, flip } = MC;

  const W = 560, H = 440;
  const TOP = 110;
  const CANAL = { y0: 372, y1: 412 }, BRIDGE = { x0: 254, x1: 306 };
  const SH = { x: 280, base: 262 };

  function build(P, season) {
    const pz = MC.pz;
    const { px } = pz;
    const T = MC.themes.gouda;
    const dec = season === 'diciembre';
    const [ground, g] = canvas(W, H);
    const wins = [], lamps = [], candles = [], solids = [], objects = [], actors = [], spots = [];
    const obj = (c, x, base, w, h, extra) => objects.push({ x0: x, x1: x + w, y: base, h, draw: (gg, P, ox, oy) => { gg.drawImage(c, Math.round(x - ox), Math.round(base - h + 1 - oy)); if (extra) extra(gg, P, x - ox, base - oy); } });

    /* ---------- piso de ladrillo en espiga ---------- */
    pz.herringbone(g, 0, 0, W, H, ['#B07A6C', '#A67165', '#B98475', '#9E695E', '#AA7568'], '#8A5B50');
    // franjas de piedra clara que marcan el Markt
    for (const y of [TOP + 8, CANAL.y0 - 14]) { px(g, '#CFC3BC', 0, y, W, 3); px(g, '#E2D9D2', 0, y, W, 1); }
    // el nombre, sutil, en piedras más claras frente al ayuntamiento
    {
      const word = 'GOUDA', s = 3, tw = textWidth(word, s);
      text(g, word, Math.round(SH.x - tw / 2), SH.base + 44, null, s, (gg, x, y) => {
        gg.fillStyle = '#C79A8A'; gg.fillRect(x, y, 3, 3);
        gg.fillStyle = '#D7AE9E'; gg.fillRect(x, y, 2, 1);
      });
    }

    /* ---------- techos, la Sint-Janskerk y la hilera de fachadas ---------- */
    const roofY = 44;
    for (let x = 0; x < W; x += 56) {
      const k = x / 56;
      const tone = ['#9E4F3A', '#7A5A6E', '#8A4636', '#6E6A7E'][k % 4];
      px(g, tone, x, 0, 56, roofY);
      for (let y = 2; y < roofY; y += 3) px(g, 'rgba(30,18,30,0.18)', x, y, 56, 1);
      for (let y = 0; y < roofY; y += 3) for (let xx = x + ((y / 3) % 2) * 3; xx < x + 56; xx += 6) px(g, 'rgba(30,18,30,0.12)', xx, y + 1, 1, 2);
      px(g, 'rgba(255,240,230,0.15)', x, roofY - 6, 56, 1);
      if (k % 2 === 0) { px(g, '#6B4A3E', x + 40, 8, 6, 10); px(g, '#4A3438', x + 39, 7, 8, 2); }
      if (k % 3 === 1) { px(g, '#EFE8F0', x + 14, 20, 10, 9); px(g, tone, x + 13, 18, 12, 3); px(g, '#9FB0CA', x + 16, 22, 6, 5); }
      px(g, 'rgba(30,18,30,0.3)', x + 55, 0, 1, roofY);
    }
    // la iglesia de San Juan asoma detrás: nave larga y su torre con reloj
    {
      const cx = 486;
      px(g, '#5E6478', 430, 0, 120, 22); px(g, '#6E7488', 430, 0, 120, 2);
      for (let x = 432; x < 548; x += 8) px(g, '#535A6E', x, 2, 1, 20);
      px(g, '#C9BFB2', cx - 12, 0, 24, 40); px(g, '#A99F94', cx + 8, 0, 4, 40);
      px(g, '#B8AEA2', cx - 12, 12, 24, 1); px(g, '#B8AEA2', cx - 12, 26, 24, 1);
      px(g, '#4A4458', cx - 3, 2, 6, 8); px(g, '#4A4458', cx - 3, 28, 6, 10);
      px(g, '#F2EEE6', cx - 4, 15, 8, 8); px(g, '#2B2734', cx, 16, 1, 4); px(g, '#2B2734', cx, 19, 3, 1);
      px(g, '#8E6B3A', cx - 4, 14, 8, 1);
    }
    let x = 0, idx = 0;
    const row = [];
    while (x < W) {
      const fw = 56;
      const f = T.facade(fw, idx + 2);
      g.drawImage(f.c, x, TOP - 66);
      for (const w of f.wins) wins.push({ x: x + w.x, y: TOP - 66 + w.y, w: w.w, h: w.h, lamp: w.lamp, at: w.at, cross: w.cross });
      row.push({ x, f });
      x += fw; idx++;
    }
    solids.push({ x: 0, y: 0, w: W, h: TOP - 2 });
    // la tienda de queso: letrero, vitrina con quesos y ruedas apiladas afuera
    const shopSign = (sx, word, bg, ink) => {
      const tw = textWidth(word);
      px(g, '#2B2734', sx - 3, TOP - 34, tw + 6, 9); px(g, bg, sx - 2, TOP - 33, tw + 4, 7);
      text(g, word, sx, TOP - 32, ink);
      px(g, '#2B2734', sx + Math.floor(tw / 2), TOP - 37, 1, 3);
    };
    shopSign(row[1].x + 30, 'KAAS', '#F2C14E', '#7A3E1E');
    {
      const sx = row[1].x + 22, sy = TOP - 22;
      px(g, '#EFE8F0', sx - 1, sy - 1, 26, 15); px(g, '#4A3A30', sx, sy, 24, 13);
      for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { px(g, '#E9B23A', sx + 1 + i * 6, sy + 2 + j * 6, 5, 4); px(g, '#F4CE6A', sx + 1 + i * 6, sy + 2 + j * 6, 5, 1); }
      px(g, '#FFE3A1', sx, sy, 24, 1);
    }
    shopSign(row[7].x + 34, 'CAFE', '#3F6B55', '#F6F1E8');
    {
      const ax = row[7].x + 2;
      for (let i = 0; i < 52; i++) { px(g, Math.floor(i / 4) % 2 ? '#F2E6CF' : '#3F6B55', ax + i, TOP - 24, 1, 5); if (i % 4 < 2) px(g, Math.floor(i / 4) % 2 ? '#F2E6CF' : '#3F6B55', ax + i, TOP - 19, 1, 1); }
    }
    shopSign(row[4].x + 20, 'BAKKER', '#EFE8F0', '#7E3C3F');

    /* ---------- el canal, el puente y los muelles ---------- */
    px(g, '#5C7FA0', 0, CANAL.y0, W, CANAL.y1 - CANAL.y0);
    pz.speckle(g, 0, CANAL.y0, W, CANAL.y1 - CANAL.y0, ['#54779A', '#6A8DAE', '#4E6F90'], 0.12, 31);
    px(g, '#46657F', 0, CANAL.y0, W, 3);
    for (const y of [CANAL.y0 - 6, CANAL.y1]) {
      px(g, '#8E8396', 0, y, W, 6); px(g, '#A89DB0', 0, y, W, 1); px(g, '#6E647A', 0, y + 5, W, 1);
      for (let xx = 0; xx < W; xx += 9) px(g, '#7E7388', xx, y + 1, 1, 4);
    }
    // el puente de ladrillo con barandal blanco
    pz.herringbone(g, BRIDGE.x0, CANAL.y0 - 6, BRIDGE.x1 - BRIDGE.x0, CANAL.y1 - CANAL.y0 + 12, ['#B07A6C', '#A67165', '#B98475'], '#8A5B50');
    px(g, 'rgba(30,20,40,0.35)', BRIDGE.x0, CANAL.y1 + 6, BRIDGE.x1 - BRIDGE.x0, 2);
    // banqueta de abajo
    px(g, '#CFC3BC', 0, CANAL.y1 + 6, W, H - CANAL.y1 - 6);
    pz.slabs(g, 0, CANAL.y1 + 6, W, H - CANAL.y1 - 6, ['#D8CEC8', '#CFC3BC', '#DDD3CC'], '#B9ADB2', 10, 7);
    solids.push({ x: 0, y: CANAL.y0 - 2, w: BRIDGE.x0, h: CANAL.y1 - CANAL.y0 + 4 }, { x: BRIDGE.x1, y: CANAL.y0 - 2, w: W - BRIDGE.x1, h: CANAL.y1 - CANAL.y0 + 4 });
    // barandales del puente (objeto, para que se vean encima)
    {
      const [c, a] = canvas(BRIDGE.x1 - BRIDGE.x0 + 4, 8);
      for (const xx of [0, BRIDGE.x1 - BRIDGE.x0]) { a.fillStyle = '#F2EEE6'; a.fillRect(xx, 0, 4, 8); a.fillStyle = '#C9C2B6'; a.fillRect(xx, 6, 4, 2); }
      for (const yy of [0]) { a.fillStyle = '#F2EEE6'; a.fillRect(0, yy, 4, 1); }
      const [c2, a2] = canvas(4, CANAL.y1 - CANAL.y0 + 14);
      a2.fillStyle = '#F2EEE6'; a2.fillRect(1, 0, 2, CANAL.y1 - CANAL.y0 + 14);
      a2.fillStyle = '#C9C2B6'; a2.fillRect(2, 0, 1, CANAL.y1 - CANAL.y0 + 14);
      for (let yy = 0; yy < CANAL.y1 - CANAL.y0 + 14; yy += 5) { a2.fillStyle = '#2B2734'; a2.fillRect(1, yy, 2, 1); }
      for (const xx of [BRIDGE.x0 - 2, BRIDGE.x1 - 2]) {
        objects.push({ x0: xx, x1: xx + 4, y: CANAL.y1 + 7, h: CANAL.y1 - CANAL.y0 + 14, draw: (gg, P, ox, oy) => gg.drawImage(c2, xx - ox, CANAL.y0 - 7 - oy) });
        solids.push({ x: xx, y: CANAL.y0 - 7, w: 4, h: CANAL.y1 - CANAL.y0 + 14 });
      }
    }

    /* ---------- la Waag ---------- */
    {
      const ww = 76, wh = 78;
      const [c, a] = canvas(ww, wh);
      const b = wh - 1, st = '#E8E0D4', stD = '#C9BDAE', br = '#A0604E', brD = '#874C3E';
      a.fillStyle = 'rgba(40,30,50,0.22)'; a.fillRect(2, b - 1, ww - 4, 2);
      a.fillStyle = br; a.fillRect(4, b - 50, ww - 8, 50);
      for (let y = b - 48; y < b; y += 3) { a.fillStyle = brD; a.fillRect(4, y, ww - 8, 1); }
      // pilastras de piedra
      for (const xx of [4, 22, 50, 68]) { a.fillStyle = st; a.fillRect(xx, b - 50, 4, 50); a.fillStyle = stD; a.fillRect(xx + 3, b - 50, 1, 50); }
      // frontón con el relieve de la báscula
      a.fillStyle = st;
      for (let r = 0; r < 16; r++) { const half = Math.round(36 - r * 2.2); a.fillRect(38 - half, b - 51 - r, half * 2, 1); }
      a.fillStyle = stD; a.fillRect(2, b - 52, ww - 4, 2);
      a.fillStyle = '#D9CFC2'; a.fillRect(26, b - 46, 24, 12);
      a.fillStyle = '#A99F94'; a.fillRect(37, b - 45, 2, 8); a.fillRect(31, b - 44, 14, 1);
      a.fillRect(31, b - 43, 3, 2); a.fillRect(42, b - 43, 3, 2);
      a.fillStyle = '#E9B23A'; a.fillRect(31, b - 44, 3, 1);
      for (const xx of [28, 47]) { a.fillStyle = '#A99F94'; a.fillRect(xx, b - 41, 2, 6); a.fillRect(xx - 1, b - 42, 4, 1); }
      // puerta grande y ventanas con contraventanas
      a.fillStyle = '#3B2A44'; a.fillRect(30, b - 26, 16, 26); disc(a, 38, b - 26, 8, 5);
      a.fillStyle = st; a.fillRect(29, b - 27, 1, 27); a.fillRect(46, b - 27, 1, 27);
      a.fillStyle = 'rgba(255,255,255,0.12)'; a.fillRect(32, b - 24, 5, 20);
      for (const xx of [9, 56]) {
        a.fillStyle = '#EFE8F0'; a.fillRect(xx - 1, b - 41, 11, 14); a.fillRect(xx - 1, b - 21, 11, 14);
        a.fillStyle = '#9FB0CA'; a.fillRect(xx, b - 40, 9, 12); a.fillRect(xx, b - 20, 9, 12);
        a.fillStyle = '#EFE8F0'; a.fillRect(xx + 4, b - 40, 1, 12); a.fillRect(xx + 4, b - 20, 1, 12);
      }
      a.fillStyle = st; a.fillRect(36, b - 70, 4, 4); a.fillRect(37, b - 74, 2, 4);
      text(a, 'WAAG', 30, b - 32, '#4A3438');
      obj(c, 18, 200, ww, wh);
      solids.push({ x: 20, y: 160, w: ww - 4, h: 38 });
      wins.push({ x: 18 + 9, y: 200 - wh + 1 + wh - 1 - 40, w: 9, h: 12, at: 0.4, cross: true }, { x: 18 + 56, y: 200 - 40, w: 9, h: 12, at: 0.5, cross: true });
      spots.push({ x: 56, y: 204, r: 16, h: 50, id: 'waag', secret: true, use: (P) => { P.find('waag'); P.say([{ lang: 'nl', text: 'De Waag. Hier werd vroeger de kaas gewogen.', en: "The Waag: cheese used to be weighed here. You can still see the scale on the pediment.", es: 'La Waag: aquí se pesaba el queso. En el frontón todavía se ve la báscula.' }]); } });
    }

    /* ---------- el ayuntamiento ---------- */
    let carillon = 0;
    {
      const sw = 84, sh = 100;
      const [c, a] = canvas(sw, sh);
      const b = sh - 11, cx = 42;
      const st = '#E6E1DA', stD = '#BDB5AE', stL = '#F4F1EC', slate = '#4E5466', slateD = '#3E4456', red = '#C2303A';
      // tejado de pizarra que se va hacia atrás
      a.fillStyle = slate; a.fillRect(cx - 32, b - 74, 64, 34);
      for (let y = b - 73; y < b - 40; y += 3) { a.fillStyle = slateD; a.fillRect(cx - 32, y, 64, 1); }
      a.fillStyle = '#626A80'; a.fillRect(cx - 1, b - 74, 2, 34);
      // fachada
      a.fillStyle = st; a.fillRect(cx - 30, b - 40, 60, 40);
      a.fillStyle = stD; a.fillRect(cx + 26, b - 40, 4, 40);
      a.fillStyle = stL; a.fillRect(cx - 30, b - 40, 1, 40);
      // piñón gótico escalonado con pináculos
      for (let r = 0; r < 34; r++) {
        const half = Math.round(28 - r * 0.78);
        a.fillStyle = st; a.fillRect(cx - half, b - 41 - r, half * 2, 1);
      }
      a.fillStyle = stD;
      for (let r = 0; r < 34; r += 6) { const half = Math.round(28 - r * 0.78); a.fillRect(cx - half - 1, b - 41 - r, 2, 3); a.fillRect(cx + half - 1, b - 41 - r, 2, 3); }
      for (const dx of [-30, -15, 0, 15, 30]) {
        const h = dx === 0 ? 18 : Math.abs(dx) === 15 ? 12 : 10, base = dx === 0 ? b - 74 : Math.abs(dx) === 15 ? b - 60 : b - 40;
        a.fillStyle = stD; a.fillRect(cx + dx - 1, base - h, 3, h);
        a.fillStyle = stL; a.fillRect(cx + dx - 1, base - h, 1, h);
        a.fillStyle = slate; a.fillRect(cx + dx, base - h - 3, 1, 3);
      }
      // torrecillas en las esquinas
      for (const dx of [-31, 27]) {
        a.fillStyle = st; a.fillRect(cx + dx, b - 50, 5, 50);
        a.fillStyle = slate; for (let r = 0; r < 8; r++) a.fillRect(cx + dx + Math.floor(r / 3), b - 50 - r, 5 - Math.floor(r / 3) * 2, 1);
      }
      // ventanas góticas con contraventanas rojas y blancas
      const winAt = [];
      for (const [wy, wh] of [[b - 36, 13], [b - 18, 12]]) for (const dx of [-21, -7, 7]) {
        const wx = cx + dx;
        a.fillStyle = '#5A6A86'; a.fillRect(wx, wy, 6, wh); a.fillRect(wx + 1, wy - 1, 4, 1);
        a.fillStyle = '#7E8FAC'; a.fillRect(wx + 1, wy + 1, 1, 3);
        a.fillStyle = st; a.fillRect(wx + 3, wy, 1, wh);
        for (let yy = 0; yy < wh; yy++) { a.fillStyle = (Math.floor(yy / 2)) % 2 ? red : '#F4F1EC'; a.fillRect(wx - 2, wy + yy, 2, 1); a.fillRect(wx + 6, wy + yy, 2, 1); }
        winAt.push({ x: wx, y: wy, w: 6, h: wh });
      }
      // ventanita del carillón en el lado derecho
      a.fillStyle = '#2B2734'; a.fillRect(cx + 20, b - 34, 6, 7);
      a.fillStyle = '#C9A35A'; a.fillRect(cx + 19, b - 35, 8, 1);
      // la escalinata al frente
      a.fillStyle = stD; a.fillRect(cx - 14, b, 28, 10);
      for (let i = 0; i < 5; i++) { a.fillStyle = i % 2 ? st : stL; a.fillRect(cx - 14 + i, b + i * 2, 28 - i * 2, 2); }
      a.fillStyle = '#5A4A44'; a.fillRect(cx - 4, b - 12, 8, 12);
      a.fillStyle = '#C9A35A'; a.fillRect(cx - 4, b - 13, 8, 1);
      for (const dx of [-15, 13]) { a.fillStyle = '#F4F1EC'; a.fillRect(cx + dx, b - 2, 2, 12); }
      const x0 = SH.x - cx;
      const base = SH.base + 10;
      for (const w of winAt) wins.push({ x: x0 + w.x, y: base - sh + 1 + w.y, w: w.w, h: w.h, at: 0.3, cross: false, candle: true });
      objects.push({ x0, x1: x0 + sw, y: base, h: sh, draw: (gg, P, ox, oy) => {
        gg.drawImage(c, Math.round(x0 - ox), Math.round(base - sh + 1 - oy));
        // figuritas del carillón: salen cuando suena
        if (carillon > 0) {
          const k = Math.min(1, (900 - carillon) / 60, carillon / 60);
          const fx = x0 + cx + 20 - ox, fy = base - sh + 1 + b - 34 - oy;
          px(gg, '#F2EEE6', fx + 1, fy + 1, 4, 5);
          const out = Math.round(k * 3);
          px(gg, '#C2303A', fx + 1 + out, fy + 2, 2, 4); px(gg, '#E9C2A8', fx + 1 + out, fy + 1, 2, 1);
          px(gg, '#3E5C7A', fx + 4 - out, fy + 2, 2, 4); px(gg, '#E9C2A8', fx + 4 - out, fy + 1, 2, 1);
          if (P.t % 30 < 15) px(gg, '#F4C27A', fx + 7, fy - 3 - (P.t % 30) / 5, 1, 2);
        }
      } });
      solids.push({ x: x0 + cx - 31, y: base - 86, w: 62, h: 74 }, { x: x0 + cx - 14, y: base - 12, w: 28, h: 12 });
      spots.push({ x: SH.x, y: base + 3, r: 18, h: 60, id: 'carillon', secret: true, use: (P) => {
        P.find('carillon'); carillon = 900; MC.sound?.sfx('carillon');
        P.say([{ lang: 'nl', text: 'Het carillon speelt. Elk halfuur komen de poppetjes naar buiten.', en: "The carillon is playing: every half hour the little figures come out to the window.", es: 'Suena el carillón: cada media hora salen las figuritas a la ventana.' }]);
      } });
      if (dec) for (let i = 0; i < 5; i++) candles.push({ x: x0 + cx - 12 + i * 6, y: base - 2 - i % 2 });
    }

    /* ---------- árboles, faroles, bancas y bicis ---------- */
    const putTree = (x, y, r, seed) => {
      const t = pz.tree(dec ? 'bare' : 'linden', { r, seed });
      objects.push({ x0: x - t.cx, x1: x - t.cx + t.w, y, h: t.h, draw: (gg, P, ox, oy) => {
        gg.drawImage(t.c, Math.round(x - t.cx - ox), Math.round(y - t.base - oy));
        if (dec) for (let i = 0; i < 9; i++) {
          const a = hash(i, seed) * 6.28, d = hash(seed, i) * r * 0.7;
          if ((P.t + i * 9) % 50 < 38) px(gg, '#FFE3A1', x + Math.cos(a) * d - ox, y - 22 + Math.sin(a) * d * 0.7 - oy);
        }
      } });
      solids.push({ cx: x, cy: y - 1, r: 3 });
    };
    for (const [xx, yy] of [[30, 356], [120, 356], [440, 356], [530, 356], [196, 150], [380, 150]]) putTree(xx, yy, 12, xx);
    const lampS = T.lamp;
    const putLamp = (xx, yy) => {
      lamps.push({ x: xx, y: yy });
      objects.push({ x0: xx - 8, x1: xx + 8, y: yy, h: lampS.on.h, draw: (gg, P, ox, oy) => {
        const s = P.night > 0.3 ? lampS.on : lampS.off;
        shadow(gg, xx - 6 - ox, yy - 1 - oy, 12);
        gg.drawImage(s.c, Math.round(xx - 8 - ox), Math.round(yy - s.h + 1 - oy));
      } });
      solids.push({ cx: xx, cy: yy - 1, r: 3 });
    };
    for (const [xx, yy] of [[80, 356], [230, 356], [330, 356], [490, 356], [130, 140], [440, 140], [200, 290], [360, 290]]) putLamp(xx, yy);

    const bikeColors = ['#3E5C7A', '#7A3E4E', '#3F6B55', '#2B2734', '#C9364F', '#6E5180', '#B78D5E'];
    const bikeRack = (x0, y, n, dir = 1) => {
      for (let i = 0; i < n; i++) {
        const b = pz.bikeSide(bikeColors[(i * 3 + x0) % bikeColors.length]);
        const s = i % 2 ? flip(b) : b;
        const bx = x0 + i * 7 * dir, by = y + (i % 2);
        objects.push({ x0: bx, x1: bx + 18, y: by, h: 11, draw: (gg, P, ox, oy) => gg.drawImage(s.c, Math.round(bx - ox), Math.round(by - 10 - oy)) });
      }
      solids.push({ x: Math.min(x0, x0 + (n - 1) * 7 * dir), y: y - 4, w: Math.abs((n - 1) * 7) + 18, h: 5 });
    };
    bikeRack(186, CANAL.y0 - 8, 9); bikeRack(312, CANAL.y0 - 8, 6); bikeRack(6, TOP + 22, 6); bikeRack(500, TOP + 22, 7);

    // el gato encima de una bici, se va si te acercas
    const gato = { x: 342, y: CANAL.y0 - 16, home: { x: 342, y: CANAL.y0 - 16 }, state: 'sit', vx: 0 };
    actors.push({ get x() { return gato.x; }, get y() { return gato.y + 8; }, update: (P) => {
      const d = Math.hypot(P.player.x - gato.x, P.player.y - gato.y - 8);
      if (gato.state === 'sit' && d < 22) { gato.state = 'run'; gato.vx = P.player.x < gato.x ? 2.2 : -2.2; if (P.find('gato')) MC.sound?.sfx('meow'); }
      if (gato.state === 'run') { gato.x += gato.vx; gato.y = Math.min(gato.y + 1, CANAL.y0 - 10); if (gato.x < -20 || gato.x > W + 20) { gato.state = 'gone'; gato.timer = 30 * 25; } }
      if (gato.state === 'gone' && --gato.timer <= 0) { gato.x = gato.home.x; gato.y = gato.home.y; gato.state = 'sit'; }
    }, draw: (gg, P, ox, oy) => {
      if (gato.state === 'gone') return;
      const s = gato.state === 'run' ? MC.cat.run : (P.t % 120 < 6 ? MC.cat.blink : MC.cat.sit);
      const img = gato.vx < 0 ? s.l : s.r;
      gg.drawImage(img.c, Math.round(gato.x - img.w / 2 - ox), Math.round(gato.y - img.h + 1 - oy));
    } });

    /* ---------- el mercado de quesos ---------- */
    // una rueda de queso vista desde arriba: cara redonda y el canto
    const wheel = (gg, xx, yy) => {
      gg.fillStyle = '#2B2734'; disc(gg, xx + 5, yy + 4, 6, 4);
      gg.fillStyle = '#C8902E'; disc(gg, xx + 5, yy + 4, 5, 3);
      gg.fillStyle = '#F2C24E'; disc(gg, xx + 5, yy + 2, 5, 3);
      px(gg, '#F8DB86', xx + 2, yy, 4, 1);
      px(gg, '#B8822A', xx + 6, yy + 3, 2, 1);
    };
    // filas de quesos sobre lonas, como en el mercado de los jueves
    for (let r = 0; r < 3; r++) {
      px(g, '#D9CBA8', 86, 232 + r * 17, 104, 13); px(g, '#C9BA95', 86, 244 + r * 17, 104, 1);
      for (let k = 0; k < 8; k++) wheel(g, 88 + k * 13, 233 + r * 17);
    }
    // una pila de quesos
    for (let k = 0; k < 3; k++) wheel(g, 196, 248 - k * 4);
    solids.push({ x: 84, y: 230, w: 124, h: 52 });
    // cargadores de queso con su camilla, de ida y vuelta
    const carrierPal = { h: '#E3C27A', s: '#F0CDB8', c: '#F4F1EC', C: '#D9D2C6', d: '#F4F1EC', k: '#2B2734' };
    const carriers = pz.walker(carrierPal);
    const berrie = { x: 110, dir: 1, y: 300, pause: 0 };
    actors.push({ get x() { return berrie.x + 12; }, get y() { return berrie.y; }, update: (P) => {
      if (berrie.pause > 0) { berrie.pause--; return; }
      berrie.x += 0.35 * berrie.dir;
      if (berrie.x > 200 || berrie.x < 70) { berrie.dir *= -1; berrie.pause = 90; }
    }, draw: (gg, P, ox, oy) => {
      const dir = berrie.dir > 0 ? 'right' : 'left';
      const moving = berrie.pause === 0;
      const fr = carriers[dir][moving ? Math.floor(P.t / 8) % 2 : 0];
      const X = berrie.x - ox, Y = berrie.y - oy;
      for (const dx of [0, 26]) {
        shadow(gg, Math.round(X + dx - fr.w / 2) + 1, Math.round(Y) - 1, fr.w - 2);
        gg.drawImage(fr.c, Math.round(X + dx - fr.w / 2), Math.round(Y - fr.h + 1));
        // sombrero de paja con listón de color
        px(gg, '#E3C27A', X + dx - 4, Y - fr.h, 8, 2); px(gg, dx ? '#C2303A' : '#3E5C7A', X + dx - 3, Y - fr.h + 1, 6, 1);
      }
      px(gg, '#8A5A3A', X + 2, Y - 7, 22, 2); px(gg, '#6B4226', X + 2, Y - 5, 22, 1);
      for (let i = 0; i < 3; i++) { px(gg, '#E9B23A', X + 5 + i * 6, Y - 10, 5, 3); px(gg, '#F4CE6A', X + 5 + i * 6, Y - 10, 5, 1); }
    } });
    spots.push({ get x() { return berrie.x + 12; }, get y() { return berrie.y + 2; }, r: 18, h: 26, id: 'kaasdrager', secret: true, use: (P) => {
      berrie.pause = Math.max(berrie.pause, 200);
      P.find('kaasdrager');
      P.say([{ who: 'Kaasdrager', lang: 'nl', text: 'Honderdzestig kilo op de berrie, en jij klaagt over je rugzak?', en: "A hundred and sixty kilos on the barrow, and you complain about your backpack?", es: 'Ciento sesenta kilos en la camilla, ¿y tú te quejas de tu mochila?' },
        { who: 'Kaasdrager', lang: 'nl', text: 'De echte kaasmarkt is op donderdag, van april tot augustus. Vandaag oefenen we.', en: "The real cheese market is on Thursdays, from April to August. Today we are rehearsing.", es: 'El mercado de verdad es los jueves, de abril a agosto. Hoy estamos ensayando.' }]);
    } });

    /* ---------- gente que platica ---------- */
    const talker = (id, x, y, pal, lines, opts = {}) => {
      const set = opts.seated ? null : pz.walker(pal);
      const seat = opts.seated ? pz.seated(pal, opts.face !== false) : null;
      const a = { x, y, solid: opts.seated ? 0 : 5, dir: opts.dir || 'down', draw: (gg, P, ox, oy) => {
        if (opts.before) opts.before(gg, P, x - ox, y - oy);
        const fr = seat || set[a.dir][0];
        if (!seat) shadow(gg, Math.round(x - fr.w / 2) + 1 - ox, y - 1 - oy, fr.w - 2);
        gg.drawImage(fr.c, Math.round(x - fr.w / 2 - ox), Math.round(y - fr.h + 1 - oy - (opts.idle && Math.floor(P.t / 30) % 2 ? 1 : 0)));
        if (opts.extra) opts.extra(gg, P, x - ox, y - oy);
      } };
      actors.push(a);
      spots.push({ x, y: y + 2, r: 15, h: opts.seated ? 18 : 22, id, secret: !!opts.secret, use: (P) => { if (opts.secret) P.find(id); const l = typeof lines === 'function' ? lines(P) : lines; P.say(l, opts.after && (() => opts.after(P))); } });
      return a;
    };
    const pals = pz.palsGouda;

    // la tienda de queso
    talker('kaas', row[1].x + 14, TOP + 10, { h: '#C8C2BC', s: '#F0CDB8', c: '#F4F1EC', C: '#D9D2C6', d: '#3C3A4A', k: pz.K }, (P) => P.has('kaas')
      ? [{ who: 'Kaasboer', lang: 'nl', text: 'Echte Goudse kaas komt van hier. De rest is gewoon kaas.', en: "Real Gouda cheese comes from here. Everything else is just cheese.", es: 'El queso de Gouda de verdad es de aquí. Lo demás es solo queso.' }]
      : [{ who: 'Kaasboer', lang: 'nl', text: 'Jong, belegen of oud? Proef maar!', en: "Young, matured or aged? Have a taste!", es: '¿Joven, madurado o añejo? ¡Prueba!' },
        { who: 'Kaasboer', lang: 'nl', text: 'Alsjeblieft, een blokje oude kaas. Met mosterd, als je durft.', en: "Here you go, a cube of aged cheese. With mustard, if you dare.", es: 'Ten, un cubito de queso añejo. Con mostaza, si te atreves.' }],
    { secret: true, after: (P) => P.give('kaas') });
    // cubitos de queso que el kaasboer tiene en la mano
    for (let i = 0; i < 3; i++) { const xx = row[1].x + 32 + i * 11; obj((() => { const [c, a] = canvas(13, 10); wheel(a, 1, 1); return c; })(), xx, TOP + 10, 13, 10); }

    // el puesto de stroopwafels
    const kraam = pz.stall({ w: 54, word: 'STROOPWAFELS', awning: ['#C2303A', '#F4F1EC'], front: '#8A5A3A', board: '#F4F1EC', ink: '#7E3C3F' });
    const kx = 396, kb = 246;
    objects.push({ x0: kx - kraam.off, x1: kx - kraam.off + kraam.w, y: kb, h: kraam.h, draw: (gg, P, ox, oy) => {
      gg.drawImage(kraam.c, Math.round(kx - kraam.off - ox), Math.round(kb - kraam.base - oy));
      for (let i = 0; i < 4; i++) { const X = kx + 8 + i * 10 - ox, Y = kb - 14 - oy; px(gg, '#C9873A', X, Y, 7, 2); px(gg, '#8A5A2E', X + 1, Y, 1, 2); px(gg, '#8A5A2E', X + 4, Y, 1, 2); }
      if (!P.reduce) for (let i = 0; i < 2; i++) { const k = (P.t + i * 15) % 34; px(gg, `rgba(255,255,255,${0.55 - k / 70})`, kx + 46 + i * 3 - ox, kb - 16 - Math.floor(k / 4) - oy); }
    } });
    solids.push({ x: kx + 1, y: kb - 12, w: kraam.bw - 2, h: 11 });
    talker('stroopwafel', kx + 26, kb - 13, { h: '#D9B26A', s: '#F2D2BF', c: '#C2303A', C: '#9E2630', d: '#3C3A4A', k: pz.K }, (P) => P.has('stroopwafel')
      ? [{ who: 'Stroopwafelkraam', lang: 'nl', text: 'Nog eentje? Je bent echt al een beetje Nederlands.', en: "Another one? You are already a little bit Dutch.", es: '¿Otro? Ya eres un poquito neerlandés.' }]
      : [{ who: 'Stroopwafelkraam', lang: 'nl', text: 'Verse stroopwafels! Leg hem even op je koffie, dan smelt de stroop.', en: "Fresh stroopwafels! Rest it on your coffee for a moment and the syrup melts.", es: '¡Stroopwafels recién hechos! Ponlo un ratito sobre tu café y se derrite el jarabe.' }],
    { secret: true, after: (P) => P.give('stroopwafel') });
    spots[spots.length - 1].y = kb + 2;

    // la terraza del café
    const terrace = [[row[7].x + 4, TOP + 30], [row[7].x + 28, TOP + 32], [row[6].x + 14, TOP + 30]];
    for (const [xx, yy] of terrace) {
      const tb = pz.table(dec ? null : ['#3F6B55', '#F2E6CF']), ch = pz.chair('#6B4A33');
      objects.push({ x0: xx, x1: xx + 22, y: yy, h: 26, draw: (gg, P, ox, oy) => { gg.drawImage(tb.c, xx - ox, yy - 25 - oy); gg.drawImage(ch.c, xx - 3 - ox, yy - 6 - oy); gg.drawImage(flip(ch).c, xx + 22 - ox, yy - 6 - oy); } });
      solids.push({ x: xx + 5, y: yy - 6, w: 12, h: 4 });
    }
    talker('oma', terrace[0][0] + 2, terrace[0][1] + 1, pals[4], (P) => P.player.kind === 'nala'
      ? [{ who: 'Oma', lang: 'nl', text: 'Nala! Waar is Milton? Die jongen oefent zijn Nederlands bij mij.', en: "Nala! Where is Milton? That boy practices his Dutch with me.", es: '¡Nala! ¿Dónde está Milton? Ese muchacho practica su neerlandés conmigo.' }]
      : [{ who: 'Oma', lang: 'nl', text: 'Milton? Die jongen oefent zijn Nederlands bij mij. Zijn g wordt al beter.', en: "Milton? That boy practices his Dutch with me. His g is getting better.", es: '¿Milton? Ese muchacho practica su neerlandés conmigo. Su g ya va mejorando.' }],
    { seated: true, extra: (gg, P, x, y) => { px(gg, '#F2EEE6', x + 5, y - 9, 3, 3); px(gg, '#6B4A33', x + 5, y - 9, 3, 1); } });
    talker('student', terrace[1][0] + 20, terrace[1][1] + 1, pals[3], [
      { who: 'Student', lang: 'nl', text: 'Hij leest logbestanden zoals mijn oma de krant: elke regel, met koffie.', en: "He reads log files the way my grandma reads the paper: every line, with coffee.", es: 'Lee logs como mi abuela el periódico: cada línea, con café.' },
      { who: 'Student', lang: 'nl', text: 'Fortinet NSE 1 en 2, zei hij. Ik weet niet wat het is, maar het klinkt veilig.', en: "Fortinet NSE 1 and 2, he said. I do not know what that is, but it sounds safe.", es: 'Dijo que tiene Fortinet NSE 1 y 2. No sé qué es, pero suena seguro.' }
    ], { seated: true, extra: (gg, P, x, y) => { px(gg, '#4A4458', x - 9, y - 9, 6, 1); px(gg, '#8FD6A5', x - 9, y - 12, 6, 3); px(gg, '#2B2734', x - 9, y - 12, 6, 1); } });

    // turista que habla inglés
    talker('tourist', 130, 214, { h: '#3B2B26', s: '#E2B49A', c: '#E8732E', C: '#C25E1F', d: '#5A7A9E', k: pz.K }, [
      { who: 'Tourist', lang: 'en', text: 'I asked for a little cheese. They gave me a wheel. I live here now.', es: 'Pedí un poquito de queso. Me dieron una rueda entera. Ahora vivo aquí.' }
    ], { dir: 'right', extra: (gg, P, x, y) => { px(gg, '#E9B23A', x + 4, y - 8, 6, 3); px(gg, '#F4CE6A', x + 4, y - 8, 6, 1); } });

    // el de la bici descompuesta, junto al puente
    talker('kapot', 236, CANAL.y0 - 22, pals[0], [
      { who: 'Fietser', lang: 'nl', text: 'Mijn fiets is kapot. Alweer.', en: "My bike is broken. Again.", es: 'Mi bici está rota. Otra vez.' },
      { who: 'Fietser', lang: 'nl', text: 'Ach, dan vis ik die uit de gracht wel op.', en: "Oh well, I will just fish that one out of the canal.", es: 'Bueno, pues saco la que está en el canal.' }
    ], { secret: true, dir: 'left', before: (gg, P, x, y) => {
      // bici de cabeza, con la rueda girando
      const X = x - 26, Y = y - 2;
      px(gg, '#2B2734', X, Y - 10, 18, 1);
      for (const wx of [X + 3, X + 13]) { for (let k = 0; k < 8; k++) { const a = k / 8 * 6.28; px(gg, '#2B2734', wx + Math.round(Math.cos(a) * 3), Y - 6 + Math.round(Math.sin(a) * 3)); } }
      const a = P.reduce ? 0 : P.t * 0.3;
      px(gg, '#8C8597', X + 13 + Math.round(Math.cos(a) * 2), Y - 6 + Math.round(Math.sin(a) * 2));
      gg.fillStyle = '#C9364F'; MC.line(gg, X + 3, Y - 6, X + 7, Y - 3); MC.line(gg, X + 7, Y - 3, X + 12, Y - 3); MC.line(gg, X + 12, Y - 3, X + 13, Y - 6);
      px(gg, '#2B2734', X + 6, Y - 1, 3, 1); px(gg, '#2B2734', X + 12, Y - 1, 2, 1);
    } });

    // los de las cervezas, sentados en la orilla del canal
    const beerA = pz.seated(pals[2], true), beerB = pz.seated(pals[1], true);
    const crate = sprite(['yyyyyy', 'ybybyb', 'yyyyyy'], { y: '#E8B83A', b: '#5A3A1E' });
    actors.push({ x: 150, y: CANAL.y0 - 6, draw: (gg, P, ox, oy) => {
      const X = 150 - ox, Y = CANAL.y0 - 6 - oy;
      gg.drawImage(beerA.c, X - 12, Y - beerA.h + 1);
      gg.drawImage(crate.c, X - 3, Y - crate.h + 1);
      gg.drawImage(beerB.c, X + 5, Y - beerB.h + 1);
      const sip = Math.floor(P.t / 70) % 3 === 0 ? -2 : 0;
      px(gg, '#6B8A3A', X - 7, Y - 8 + sip, 1, 3); px(gg, '#6B8A3A', X + 10, Y - 8, 1, 3);
      px(gg, '#6B8A3A', X + 14, Y - 1, 1, 2); px(gg, '#6B8A3A', X + 16, Y - 1, 1, 2);
    } });
    solids.push({ x: 136, y: CANAL.y0 - 12, w: 30, h: 6 });
    spots.push({ x: 150, y: CANAL.y0 - 10, r: 18, h: 18, id: 'bob', secret: true, use: (P) => {
      P.find('bob');
      P.say([{ who: 'Joris', lang: 'nl', text: 'Top, ik ben Bob!', en: "Sure, I am the designated driver!", es: '¡Va, yo soy el que maneja!' },
        { who: 'Sem', lang: 'nl', text: 'Jij hebt niet eens een auto.', en: "You do not even have a car.", es: 'Ni siquiera tienes coche.' },
        { who: 'Joris', lang: 'nl', text: 'Precies. Daarom.', en: "Exactly. That is why.", es: 'Exacto. Por eso.' }]);
    } });

    /* ---------- el organillo ---------- */
    let orgel = 0;
    {
      const ow = 46, oh = 50;
      const [c, a] = canvas(ow, oh);
      const b = oh - 1, gold = '#D9A441', goldD = '#A87A2A';
      a.fillStyle = 'rgba(40,30,50,0.22)'; a.fillRect(2, b - 1, ow - 4, 2);
      a.fillStyle = '#2B2734'; disc(a, 8, b - 4, 4); disc(a, ow - 9, b - 4, 4);
      a.fillStyle = '#8C8597'; a.fillRect(7, b - 5, 2, 2); a.fillRect(ow - 10, b - 5, 2, 2);
      a.fillStyle = '#7E3C3F'; a.fillRect(3, b - 14, ow - 6, 8);
      a.fillStyle = '#3E5C7A'; a.fillRect(3, b - 40, ow - 6, 27);
      a.fillStyle = gold; a.fillRect(3, b - 41, ow - 6, 1); a.fillRect(3, b - 14, ow - 6, 1); a.fillRect(3, b - 40, 1, 27); a.fillRect(ow - 4, b - 40, 1, 27);
      for (let i = 0; i < 9; i++) { a.fillStyle = i % 2 ? '#DDE2EA' : '#C9CED8'; a.fillRect(12 + i * 2 + Math.floor(i / 5) * 2, b - 36 + Math.abs(4 - i), 1, 18 - Math.abs(4 - i)); }
      a.fillStyle = gold;
      for (let r = 0; r < 8; r++) { const half = 16 - r * 2; a.fillRect(ow / 2 - half, b - 42 - r, half * 2, 1); }
      a.fillStyle = '#C2303A'; disc(a, ow / 2, b - 46, 2);
      a.fillStyle = goldD; for (let x2 = 5; x2 < ow - 5; x2 += 4) a.fillRect(x2, b - 12, 2, 4);
      a.fillStyle = '#F2E6CF'; a.fillRect(5, b - 33, 4, 12); a.fillRect(ow - 9, b - 33, 4, 12);
      const ox0 = 470, ob = 316;
      objects.push({ x0: ox0, x1: ox0 + ow, y: ob, h: oh, draw: (gg, P, ox, oy) => {
        gg.drawImage(c, Math.round(ox0 - ox), Math.round(ob - oh + 1 - oy));
        // figuritas que tocan: una campana y un tambor
        const t = P.reduce ? 0 : P.t * (orgel > 0 ? 2 : 1);
        const X = ox0 - ox, Y = ob - oh + 1 - oy + b;
        px(gg, '#E9C2A8', X + 6, Y - 33, 2, 2); px(gg, '#C2303A', X + 6, Y - 31, 2, 3);
        px(gg, '#F4C27A', X + 5 + (Math.floor(t / 6) % 2) * 3, Y - 30, 1, 1);
        px(gg, '#E9C2A8', X + ow - 8, Y - 33, 2, 2); px(gg, '#3F6B55', X + ow - 8, Y - 31, 2, 3);
        px(gg, '#F2EEE6', X + ow - 9 + (Math.floor(t / 8) % 2), Y - 29, 1, 1);
        if (!P.reduce) for (let i = 0; i < (orgel > 0 ? 4 : 2); i++) {
          const k = (P.t + i * 23) % 70;
          if (k > 55) continue;
          const nx = X + 14 + i * 7 + Math.round(Math.sin((P.t + i * 20) * 0.08) * 2), ny = Y - 52 - Math.floor(k / 3);
          ['.##', '.#.', '.#.', '##.', '##.'].forEach((r, j) => { for (let q = 0; q < 3; q++) if (r[q] === '#') px(gg, P.night > 0.5 ? '#F4C27A' : '#2B2734', nx + q, ny + j); });
        }
      } });
      solids.push({ x: ox0 + 2, y: ob - 14, w: ow - 4, h: 13 });
      const man = pz.walker({ h: '#5A5A60', s: '#EBCDBA', c: '#3E3848', C: '#2B2734', d: '#2F2D3B', k: pz.K });
      actors.push({ x: ox0 - 8, y: ob, solid: 5, update: () => { if (orgel > 0) orgel--; }, draw: (gg, P, ox, oy) => {
        const fr = man.right[0];
        gg.drawImage(fr.c, Math.round(ox0 - 8 - fr.w / 2 - ox), Math.round(ob - fr.h + 1 - oy));
        // la gorra y el bote de monedas que suena
        px(gg, '#2B2734', ox0 - 12 - ox, ob - fr.h - oy, 6, 2);
        const shake = P.reduce ? 0 : (Math.floor(P.t / 4) % 2);
        px(gg, '#C9CED8', ox0 - 4 - ox, ob - 9 - oy - shake, 3, 4);
      } });
      spots.push({ x: ox0 - 4, y: ob + 2, r: 18, h: 30, id: 'orgel', secret: true, use: (P) => {
        P.find('orgel'); orgel = 30 * 20; MC.sound?.sfx('coin');
        P.say(P.player.kind === 'nala'
          ? [{ who: 'Orgelman', lang: 'nl', text: 'Een muntje? Nee? Geef dan maar een pootje.', en: "A coin? No? Then give me a paw.", es: '¿Una monedita? ¿No? Entonces dame la patita.' }]
          : [{ who: 'Orgelman', lang: 'nl', text: 'Een muntje voor het orgel? Dank je wel! Nu speelt hij harder.', en: "A coin for the organ? Thank you! Now it plays louder.", es: '¿Una monedita para el organillo? ¡Gracias! Ahora toca más fuerte.' }]);
      } });
    }

    /* ---------- el canal: patos, la lancha y la bici hundida ---------- */
    const DUCK = sprite(['.ww.', 'wwwo', 'www.', 'wwww', '.ww.'], { w: '#F4F1EA', o: '#E99A3A' });
    const MALLARD = sprite(['.gg.', 'gggo', 'wbb.', 'bbbb', '.bb.'], { g: '#3F7A52', o: '#E9B23A', w: '#F4F1EA', b: '#8A7A6A' });
    const ducks = Array.from({ length: 5 }, (_, i) => ({ x: 40 + i * 100 + hash(i, 1) * 40, y: CANAL.y0 + 10 + hash(i, 3) * 20, vx: (hash(i, 5) > 0.5 ? 1 : -1) * 0.15, s: i % 2 ? MALLARD : DUCK, chase: 0 }));
    let fed = 0;
    actors.push({ x: W / 2, y: CANAL.y0 + 2, update: (P) => {
      for (const d of ducks) {
        if (fed > 0 && Math.abs(P.player.x - d.x) < 160) { d.x += Math.sign(P.player.x - d.x) * 0.35; d.y += (CANAL.y0 + 8 - d.y) * 0.02; }
        else { d.x += d.vx; if (d.x < 10 || d.x > W - 10) d.vx *= -1; }
        if (!P.reduce) d.y += Math.sin((P.t + d.x) * 0.02) * 0.03;
      }
      if (fed > 0) fed--;
    }, draw: (gg, P, ox, oy) => {
      for (const d of ducks) {
        const s = d.vx > 0 || (fed && P.player.x > d.x) ? flip(d.s) : d.s;
        px(gg, 'rgba(255,255,255,0.25)', d.x - 1 - ox, d.y + 4 - oy, 6, 1);
        gg.drawImage(s.c, Math.round(d.x - ox), Math.round(d.y - oy));
      }
    } });
    spots.push({ x: 330, y: CANAL.y0 - 8, r: 14, h: 14, id: 'eenden', secret: true, when: (P) => P.has('stroopwafel') || P.has('kaas'), use: (P) => {
      fed = 30 * 15; P.find('eenden'); MC.sound?.sfx('quack');
      P.say([{ text: 'Les tiras unas migajas a los patos. Ahora te siguen por todo el canal, muy interesados en ti.', en: "You toss some crumbs to the ducks. Now they follow you along the whole canal, very interested in you." }]);
    } });
    // la lancha amarrada
    {
      const [c, a] = canvas(54, 16);
      a.fillStyle = '#2B2734'; a.fillRect(2, 6, 50, 8); a.fillRect(0, 8, 54, 4);
      a.fillStyle = '#3E5C7A'; a.fillRect(3, 7, 48, 5);
      a.fillStyle = '#A9805A'; a.fillRect(5, 5, 44, 3);
      a.fillStyle = '#C2303A'; a.fillRect(3, 11, 48, 1);
      a.fillStyle = '#F2E6CF'; a.fillRect(36, 2, 8, 4);
      a.fillStyle = '#E9B23A'; a.fillRect(10, 3, 4, 2); a.fillRect(16, 3, 4, 2);
      objects.push({ x0: 60, x1: 114, y: CANAL.y0 + 14, h: 16, draw: (gg, P, ox, oy) => gg.drawImage(c, Math.round(60 - ox), Math.round(CANAL.y0 + 14 - 15 - oy + (P.reduce ? 0 : Math.round(Math.sin(P.t * 0.05) * 0.6)))) });
    }
    // la bici medio hundida
    objects.push({ x0: 410, x1: 430, y: CANAL.y0 + 20, h: 10, draw: (gg, P, ox, oy) => {
      const X = 410 - ox, Y = CANAL.y0 + 20 - oy;
      for (let k = 0; k < 6; k++) { const a = Math.PI + k / 5 * Math.PI; px(gg, '#2B2734', X + 5 + Math.round(Math.cos(a) * 4), Y + Math.round(Math.sin(a) * 4)); }
      px(gg, '#7A3E4E', X + 6, Y - 4, 6, 1); px(gg, '#2B2734', X + 11, Y - 7, 1, 3); px(gg, '#2B2734', X + 10, Y - 7, 3, 1);
      if (!P.reduce && P.t % 60 < 30) px(gg, 'rgba(255,255,255,0.45)', X + 1, Y + 1, 10, 1);
    } });
    spots.push({ x: 420, y: CANAL.y0 - 8, r: 14, h: 14, id: 'fiets', secret: true, use: (P) => { P.find('fiets'); P.say([{ lang: 'nl', text: 'Een fiets in de gracht. In Nederland is dat bijna een monument.', en: "A bike in the canal. In the Netherlands that is almost a monument.", es: 'Una bici en el canal. En Países Bajos eso casi es un monumento.' }]); } });

    /* ---------- diciembre: el árbol de Noruega ---------- */
    if (dec) {
      const tx = 352, tb = 318;
      const [c, a] = canvas(44, 72);
      const b = 71;
      a.fillStyle = 'rgba(40,30,50,0.25)'; a.fillRect(10, b - 2, 24, 3);
      a.fillStyle = '#6B4A33'; a.fillRect(20, b - 8, 4, 8);
      for (let tier = 0; tier < 5; tier++) {
        const ty = b - 8 - tier * 11, half = 20 - tier * 3.5;
        for (let r = 0; r < 14; r++) {
          const hh = Math.round(half * (r / 14));
          a.fillStyle = r > 11 ? '#2B5236' : '#3A6B46'; a.fillRect(22 - hh, ty - 14 + r, hh * 2, 1);
          a.fillStyle = '#4E8A5A'; a.fillRect(22 - hh, ty - 14 + r, Math.max(1, Math.floor(hh / 2)), 1);
        }
      }
      a.fillStyle = '#F4C27A'; a.fillRect(21, b - 70, 2, 5); a.fillRect(19, b - 68, 6, 1);
      objects.push({ x0: tx - 22, x1: tx + 22, y: tb, h: 72, draw: (gg, P, ox, oy) => {
        gg.drawImage(c, Math.round(tx - 22 - ox), Math.round(tb - 71 - oy));
        for (let i = 0; i < 26; i++) {
          const yy = tb - 12 - hash(i, 3) * 50, spread = (tb - yy) * 0.33;
          const xx = tx + (hash(i, 7) - 0.5) * spread * 2;
          if ((P.t + i * 7) % 60 < 44) px(gg, ['#FFE3A1', '#F4C27A', '#FFF1C4'][i % 3], xx - ox, yy - oy);
        }
      } });
      solids.push({ cx: tx, cy: tb - 2, r: 8 });
      spots.push({ x: tx, y: tb + 4, r: 16, h: 70, id: 'kerstboom', secret: true, use: (P) => { P.find('kerstboom'); P.say([{ lang: 'nl', text: 'De kerstboom komt elk jaar uit Noorwegen.', en: "The Christmas tree comes from Norway every year.", es: 'El árbol de Navidad llega cada año desde Noruega.' }, { text: 'En diciembre, en Gouda bij Kaarslicht, apagan la luz eléctrica del Markt y lo prenden con velas.', en: "In December, for Gouda bij Kaarslicht, the electric lights on the Markt go off and it is lit with candles." }]); } });
      for (let i = 0; i < 6; i++) candles.push({ x: tx - 14 + i * 5, y: tb + 6 });
    }

    /* ---------- mascotas y secretos ---------- */
    const mate = P.player.kind === 'nala' ? 'milton' : 'nala';
    const pet = { x: 322, y: 330, found: false };
    const petSet = mate === 'nala' ? MC.NALA4 : MC.MILTON;
    actors.push({ x: pet.x, y: pet.y, draw: (gg, P, ox, oy) => {
      if (pet.found) return;
      const f = petSet.down[mate === 'nala' && Math.floor(P.t / 50) % 2 ? 1 : 0];
      shadow(gg, Math.round(pet.x - f.w / 2) + 1 - ox, pet.y - 1 - oy, f.w - 2);
      gg.drawImage(f.c, Math.round(pet.x - f.w / 2 - ox), Math.round(pet.y - f.h + 1 - oy));
    } });
    spots.push({ x: pet.x, y: pet.y + 2, r: 15, h: 22, id: 'compa', secret: true, when: () => !pet.found, use: (P) => {
      pet.found = true; P.find('compa');
      P.follower = { x: pet.x, y: pet.y, dir: 'down', moving: false, step: 0, set: petSet };
      P.say(mate === 'nala' ? [{ text: '¡Nala! Te mueve la cola y se viene contigo a dar la vuelta.', en: "Nala! She wags her tail and comes along for the walk." }] : [{ who: 'Milton', text: '¿Nala? ¿Cómo llegaste hasta Gouda? Ándale, vamos por un stroopwafel.', en: "Nala? How did you make it all the way to Gouda? Come on, let us get a stroopwafel." }]);
    } });
    // Chapo dormido en la escalinata del ayuntamiento
    const chapo = { x: SH.x - 30, y: SH.base + 10 };
    actors.push({ x: chapo.x, y: chapo.y, solid: 6, draw: (gg, P, ox, oy) => {
      const f = MC.CHAPO[Math.floor(P.t / 40) % 2];
      shadow(gg, chapo.x - 11 - ox, chapo.y - 1 - oy, f.w);
      gg.drawImage(f.c, Math.round(chapo.x - 11 - ox), Math.round(chapo.y - f.h + 1 - oy));
      if (!P.reduce) { const z = P.t % 90; if (z < 60) px(gg, '#6B6478', chapo.x - 13 - Math.floor(z / 30) - ox, chapo.y - 12 - Math.floor(z / 8) - oy, 3, 1); }
    } });
    spots.push({ x: chapo.x, y: chapo.y + 2, r: 15, h: 16, id: 'chapo', secret: true, use: (P) => { P.find('chapo'); P.say([{ text: 'Chapo duerme en la escalinata del ayuntamiento. Muy oficial todo.', en: "Chapo sleeps on the steps of the city hall. Very official." }]); } });
    // el hámster en una ventana de arriba
    {
      const w = wins.find((q) => !q.lamp && q.y > TOP - 56 && q.y < TOP - 40 && q.x > 160 && q.x < 240);
      if (w) {
        w.at = 0.2;
        objects.push({ x0: w.x, x1: w.x + 10, y: TOP, h: 66, draw: (gg, P, ox, oy) => { gg.drawImage(MC.HAMSTER.c, w.x - 1 - ox, w.y + 4 - oy); gg.drawImage(MC.JAR.c, w.x + 4 - ox, w.y + 5 - oy); } });
        spots.push({ x: w.x + 4, y: TOP + 6, r: 14, h: 66 - (w.y - (TOP - 66)), id: 'hamster', secret: true, use: (P) => { P.find('hamster'); P.say([{ text: 'En la ventana, el hámster abraza su frasco de chocolate. Hasta en Gouda, no comparte.', en: "In the window, the hamster hugs its jar of chocolate spread. Even in Gouda, it does not share." }]); } });
      }
    }
    // palomas frente al ayuntamiento
    const pig = pz.pigeonFrames();
    const birds = Array.from({ length: 8 }, (_, i) => ({ x: SH.x - 40 + hash(i, 4) * 80, y: SH.base + 24 + hash(i, 6) * 14, fly: 0, vx: 0, vy: 0 }));
    birds.forEach((b) => { b.hx = b.x; b.hy = b.y; });
    actors.push({ x: SH.x, y: SH.base + 30, update: (P) => {
      for (const b of birds) {
        const d = Math.hypot(P.player.x - b.x, P.player.y - b.y);
        if (!b.fly && d < (P.keys.ShiftLeft || P.keys.ShiftRight ? 26 : 10)) { b.fly = 120; b.vx = (b.x - P.player.x) / (d || 1) * 1.6; b.vy = -1.4; if (P.find('palomas')) MC.sound?.sfx('flap'); }
        if (b.fly) { b.fly--; b.x += b.vx; b.y += b.vy; b.vy += 0.01; if (b.fly === 0) { b.x = b.hx; b.y = b.hy; } }
      }
    }, draw: (gg, P, ox, oy) => {
      for (const b of birds) { const f = b.fly ? pig[2] : pig[Math.floor((P.t + b.hx) / 25) % 2]; gg.drawImage(f.c, Math.round(b.x - ox), Math.round(b.y - f.h - oy - (b.fly ? 8 : 0))); }
    } });

    // ciclistas que cruzan por la orilla del canal, tocando el timbre
    const riders = [0, 1].map((i) => ({ set: pz.rider(pals[i * 2], bikeColors[i + 1]), x: i ? W + 40 : -40, dir: i ? -1 : 1, y: CANAL.y0 - 24 + i * 6, wait: (i * 12 + 4) * 30, ring: 0 }));
    for (const r of riders) actors.push({ get x() { return r.x; }, get y() { return r.y; }, update: (P) => {
      if (r.wait > 0) { r.wait--; return; }
      const ahead = Math.abs(P.player.y - r.y) < 8 && (P.player.x - r.x) * r.dir > 0 && (P.player.x - r.x) * r.dir < 26;
      if (ahead) { if (!r.ring) { r.ring = 40; MC.sound?.sfx('bell'); } } else r.x += 1.1 * r.dir;
      if (r.ring) r.ring--;
      if (r.x > W + 40 || r.x < -40) { r.dir *= -1; r.wait = (14 + hash(r.x, P.t) * 16) * 30; }
    }, draw: (gg, P, ox, oy) => {
      if (r.wait > 0) return;
      const fr = r.set[r.dir > 0 ? 'right' : 'left'][Math.floor(P.t / 5) % 2];
      shadow(gg, Math.round(r.x - fr.w / 2) + 1 - ox, Math.round(r.y) - 1 - oy, fr.w - 2);
      gg.drawImage(fr.c, Math.round(r.x - fr.w / 2 - ox), Math.round(r.y - fr.h + 1 - oy));
      if (r.ring) {
        const word = 'TRING TRING', tw = textWidth(word), bx = Math.round(r.x - tw / 2 - ox), by = Math.round(r.y - fr.h - 10 - oy);
        px(gg, MC.OUTLINE, bx - 2, by - 2, tw + 4, 9); px(gg, '#F6F1E8', bx - 1, by - 1, tw + 2, 7);
        text(gg, word, bx, by, '#2B2734');
      }
    } });

    /* ---------- dibujo del piso animado, lo de arriba y las luces ---------- */
    const under = (gg, P, ox, oy, vw, vh) => {
      for (const w of wins) {
        if (P.night <= w.at) continue;
        const X = w.x - ox, Y = w.y - oy;
        if (X > vw || Y > vh || X + w.w < 0 || Y + w.h < 0) continue;
        px(gg, w.candle && dec ? '#FFB85A' : '#FFD27A', X, Y, w.w, w.h);
        if (w.cross) { px(gg, 'rgba(80,40,20,0.35)', X + 3, Y, 1, w.h); px(gg, 'rgba(80,40,20,0.35)', X, Y + 4, w.w, 1); }
        if (w.candle && dec) { px(gg, '#F4F1EC', X + 2, Y + w.h - 4, 1, 3); px(gg, '#FFF1C4', X + 2, Y + w.h - 5 - (P.t % 20 < 10 ? 1 : 0), 1, 1); }
      }
      if (!P.reduce) for (let i = 0; i < 30; i++) {
        const xx = (hash(i, 9) * W + P.t * 0.15 * (i % 2 ? 1 : -1)) % W, yy = CANAL.y0 + 4 + hash(i, 4) * (CANAL.y1 - CANAL.y0 - 6);
        if ((P.t + i * 9) % 50 < 25) px(gg, '#8FB0CC', (xx + W) % W - ox, yy - oy, 3, 1);
      }
      for (const cd of candles) { px(gg, '#F4F1EC', cd.x - ox, cd.y - 3 - oy, 1, 3); if (P.night > 0.2) px(gg, P.t % 16 < 8 ? '#FFE3A1' : '#FFC867', cd.x - ox, cd.y - 4 - oy, 1, 1); }
    };

    const lights = (P, hole, shine) => {
      // en Kaarslicht las lámparas eléctricas se apagan
      const kaars = dec;
      for (const l of lamps) { const k = kaars ? 0.35 : 1; hole(l.x, l.y - 18, 40, 0.85 * k); shine(l.x, l.y - 37, 7, 0.85 * k); shine(l.x, l.y - 12, 26, 0.18 * k); }
      for (const w of wins) if (P.night > w.at) { hole(w.x + w.w / 2, w.y + w.h / 2, w.lamp ? 7 : 12, 0.75); shine(w.x + w.w / 2, w.y + w.h / 2, 6, 0.25); }
      for (const cd of candles) { hole(cd.x, cd.y - 4, 12, 0.6); shine(cd.x, cd.y - 4, 4, 0.6, '255, 190, 110'); }
      hole(SH.x, SH.base - 40, 60, 0.55); shine(SH.x, SH.base - 50, 30, 0.18, '255, 230, 200');
      if (dec) { hole(352, 290, 36, 0.8); shine(352, 285, 22, 0.25, '255, 220, 150'); }
      hole(493, 290, 26, 0.7); shine(493, 285, 10, 0.4);
      hole(kx + 27, kb - 22, 28, 0.75); shine(kx + 27, kb - 26, 6, 0.6);
      hole(row[7].x + 28, TOP + 20, 36, 0.7);
      for (const r of riders) if (r.wait === 0) { hole(r.x + 8 * r.dir, r.y - 6, 9, 0.5); shine(r.x + 7 * r.dir, r.y - 8, 3, 0.6, '255, 246, 214'); }
    };

    // el carillón suena solo al dar la hora y la media hora, hora de Gouda
    let lastChime = -1;
    const update = (P) => {
      if (carillon > 0) carillon--;
      if (P.t % 30 === 0) {
        const m = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Amsterdam', minute: '2-digit' }).format(new Date());
        const mm = +m;
        if ((mm === 0 || mm === 30) && lastChime !== mm) { lastChime = mm; carillon = 900; MC.sound?.sfx('carillon'); }
        if (mm !== 0 && mm !== 30) lastChime = -1;
      }
    };

    return {
      id: 'gouda', name: 'De Markt', place: 'Gouda, Países Bajos', placeEn: 'Gouda, Netherlands', city: 'Gouda',
      tz: 'Europe/Amsterdam', lat: 52.0116, lon: 4.7105, W, H, edge: '#6E647A',
      spawn: { x: 280, y: H - 8, dir: 'up' }, ground, objects, solids, actors, spots,
      under, lights, update, music: { name: 'orgel', x: 493, y: 300, range: 300 }
    };
  }

  MC.plazas.gouda = { tz: 'Europe/Amsterdam', build };
}
