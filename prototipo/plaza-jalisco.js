/* La glorieta de la Minerva, en Guadalajara, convertida en Vía RecreActiva:
   la glorieta cerrada a coches, con ciclistas y patinadores que se paran en el semáforo
   para que cruces. Alrededor: los Arcos de Vallarta, tortas ahogadas, birria,
   jericallas, un trío de mariachis, y en diciembre, posada y nochebuenas. */

{
  const MC = window.MC;
  MC.plazas = MC.plazas || {};
  const { canvas, hash, disc, text, textWidth, shadow, sprite, flip } = MC;

  const W = 560, H = 440;
  const C = { x: 280, y: 236 };
  const R0 = 74, R1 = 112, BASIN = 40;
  const AV = { x0: 258, x1: 302, y0: 214, y1: 258 };
  const CROSS = [-Math.PI / 4, -3 * Math.PI / 4, Math.PI / 4, 3 * Math.PI / 4];
  const LANES = [86, 101];

  function build(P, season) {
    const pz = MC.pz;
    const { px } = pz;
    const T = MC.themes.jalisco;
    const dec = season === 'diciembre';
    const [ground, g] = canvas(W, H);
    const wins = [], lamps = [], solids = [], objects = [], actors = [], spots = [];

    /* ---------- piso ---------- */
    pz.slabs(g, 0, 0, W, H, ['#E3D3C2', '#DCCAB8', '#E8DACB', '#D8C5B2'], '#C9B4A0', 14, 9);
    pz.asphalt(g, AV.x0, 0, AV.x1 - AV.x0, H, 3);
    pz.asphalt(g, 0, AV.y0, W, AV.y1 - AV.y0, 5);
    // la glorieta
    g.fillStyle = '#C9B4A0'; disc(g, C.x, C.y, R1 + 4);
    g.fillStyle = '#6C6876'; disc(g, C.x, C.y, R1);
    const speckDisc = (r0, r1, colors, dens, seed) => {
      for (let y = -r1; y <= r1; y++) for (let x = -r1; x <= r1; x++) {
        const d = Math.hypot(x, y), v = hash(x + seed * 131, y + 977);
        if (d >= r0 && d < r1 && v < dens) px(g, colors[Math.floor(v / dens * colors.length) % colors.length], C.x + x, C.y + y);
      }
    };
    speckDisc(R0, R1, ['#625E6C', '#77737F', '#5D5966'], 0.12, 9);
    // banquetas: orillas de las avenidas
    for (const [x, y, w, h] of [[AV.x0 - 3, 0, 3, AV.y0], [AV.x1, 0, 3, AV.y0], [AV.x0 - 3, AV.y1, 3, H - AV.y1], [AV.x1, AV.y1, 3, H - AV.y1],
      [0, AV.y0 - 3, AV.x0, 3], [AV.x1, AV.y0 - 3, W - AV.x1, 3], [0, AV.y1, AV.x0, 3], [AV.x1, AV.y1, W - AV.x1, 3]]) {
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        const X = x + i, Y = y + j;
        if (Math.hypot(X - C.x, Y - C.y) < R1 + 2) continue;
        px(g, i + j === 0 || (w === 3 ? i === 1 : j === 1) ? '#EFE3D4' : '#BFA690', X, Y);
      }
    }
    // camellón de la glorieta: pasto, flores y la fuente
    g.fillStyle = '#D8C5B2'; disc(g, C.x, C.y, R0 + 2);
    g.fillStyle = '#EFE3D4'; disc(g, C.x, C.y, R0);
    g.fillStyle = '#8FB36F'; disc(g, C.x, C.y, R0 - 3);
    speckDisc(0, R0 - 4, ['#7FA35F', '#9DC07B', '#86AA66'], 0.2, 4);
    // andador circular de cantera alrededor de la fuente
    for (let y = -R0; y <= R0; y++) for (let x = -R0; x <= R0; x++) {
      const d = Math.hypot(x, y);
      if (d > BASIN + 4 && d < BASIN + 13) px(g, (Math.floor(d) + Math.floor(Math.atan2(y, x) * 9)) % 2 ? '#E3D3C2' : '#DCCAB8', C.x + x, C.y + y);
    }
    // arriates con flores (nochebuenas en diciembre)
    for (let a = 0; a < 360; a += 3) {
      const r = a / 3;
      const t = a * Math.PI / 180, rr = R0 - 8 + (hash(r, 5) * 3 | 0);
      const fx = C.x + Math.cos(t) * rr, fy = C.y + Math.sin(t) * rr;
      if (Math.abs(Math.cos(t - Math.PI / 4)) > 0.985 || Math.abs(Math.cos(t + Math.PI / 4)) > 0.985) continue;
      px(g, '#4F8A3E', fx, fy, 2, 2);
      px(g, dec ? (r % 2 ? '#C9302C' : '#E0473F') : ['#E86AA8', '#F2B33D', '#F6F1E8'][r % 3], fx + (r % 2), fy - 1, 1, 1);
    }
    // la fuente: borde de cantera y agua
    g.fillStyle = '#BFA690'; disc(g, C.x, C.y, BASIN + 3);
    g.fillStyle = '#EFE3D4'; disc(g, C.x, C.y, BASIN + 1);
    g.fillStyle = '#5E93B5'; disc(g, C.x, C.y, BASIN - 2);
    g.fillStyle = '#6FA6C6'; disc(g, C.x, C.y - 2, BASIN - 6);
    // líneas de carril y cebras
    for (let k = 0; k < 360; k += 1) {
      const t = k * Math.PI / 180;
      if (k % 6 < 3) px(g, '#E9E4DA', C.x + Math.cos(t) * 93.5, C.y + Math.sin(t) * 93.5);
    }
    for (const phi of CROSS) {
      for (let r = R0 + 2; r < R1; r += 0.5) for (let s = -6; s <= 6; s += 0.5) {
        const x = C.x + Math.cos(phi) * r - Math.sin(phi) * s, y = C.y + Math.sin(phi) * r + Math.cos(phi) * s;
        if (Math.floor(r / 3) % 2 === 0) px(g, '#F2EEE6', x, y);
      }
      // línea de alto para las bicis
      for (let r = R0 + 2; r < R1; r += 0.5) {
        const s = 10;
        px(g, '#F2EEE6', C.x + Math.cos(phi) * r - Math.sin(phi) * s, C.y + Math.sin(phi) * r + Math.cos(phi) * s);
      }
    }
    // dibujos de bici en el asfalto
    const bikeMark = (x, y) => {
      g.fillStyle = 'rgba(242, 238, 230, 0.75)';
      for (const [dx, dy] of [[0, 0], [1, -1], [2, -1], [3, 0], [2, 1], [1, 1], [7, 0], [8, -1], [9, -1], [10, 0], [9, 1], [8, 1], [3, -2], [4, -3], [5, -2], [6, -1], [7, -2], [5, -1]]) g.fillRect(x + dx, y + dy, 1, 1);
    };
    bikeMark(AV.x0 + 16, 60); bikeMark(AV.x0 + 16, 380); bikeMark(40, AV.y0 + 20); bikeMark(500, AV.y0 + 20);
    // en el asfalto de la avenida, muy suave: el nombre de la ciudad
    {
      const s = 2, word = 'GUADALAJARA', tw = textWidth(word, s);
      text(g, word, Math.round(C.x - tw / 2), C.y + R1 + 40, null, s, (gg, x, y) => {
        gg.fillStyle = 'rgba(242, 238, 230, 0.22)'; gg.fillRect(x, y, 2, 2);
      });
    }

    /* ---------- edificios ---------- */
    const facadeRow = (x0, x1, base, idx0, deco) => {
      let x = x0, i = idx0;
      const list = [];
      while (x < x1 - 24) {
        const fw = Math.min(56, x1 - x);
        const f = T.facade(fw, i);
        g.drawImage(f.c, x, base - 66);
        for (const w of f.wins) wins.push({ x: x + w.x, y: base - 66 + w.y, w: w.w, h: w.h, lamp: w.lamp, at: w.at, bars: w.bars });
        list.push({ x, w: fw, i });
        x += fw; i++;
      }
      solids.push({ x: x0, y: base - 66, w: x - x0, h: 64 });
      if (deco) deco(list);
      return list;
    };
    // azoteas arriba de la hilera superior
    // azoteas: impermeabilizante rojo, tinacos y tendederos
    const roofs = (x0, x1, y0, y1) => {
      px(g, '#B8A08C', x0, y0, x1 - x0, y1 - y0);
      pz.speckle(g, x0, y0, x1 - x0, y1 - y0, ['#AE9581', '#C2AB97'], 0.15, x0 + y0);
      for (let x = x0 + 2; x < x1 - 30; x += 56) {
        const k = Math.floor(x / 56);
        if (k % 2 === 0) px(g, '#B5574A', x, y0 + 2, 50, y1 - y0 - 5);
        px(g, '#9C8572', x + 50, y0, 1, y1 - y0);
        // tinaco
        const tx = x + 8 + (k % 3) * 12, ty = y0 + 4;
        px(g, MC.OUTLINE, tx - 1, ty - 1, 9, 10); px(g, '#2E2A33', tx, ty, 7, 8); px(g, '#4A4458', tx + 1, ty + 1, 2, 6); px(g, '#3A3542', tx, ty, 7, 1);
        // tendedero con ropa
        if (k % 2 === 1) {
          const lx = x + 24, ly = y0 + 5;
          px(g, '#6B6478', lx, ly, 22, 1);
          ['#E8487A', '#F6F1E8', '#3EA8B0', '#F2B33D', '#7DB54A'].forEach((c, i) => px(g, c, lx + 1 + i * 4, ly + 1, 3, 3 + (i % 2)));
        }
      }
      px(g, '#9C8572', x0, y1 - 1, x1 - x0, 1);
    };
    roofs(0, AV.x0 - 3, 0, 30); roofs(AV.x1 + 3, W, 0, 30);
    roofs(14, AV.x0 - 14, 328, 352); roofs(AV.x1 + 14, W - 14, 328, 352);
    solids.push({ x: 14, y: 328, w: AV.x0 - 28, h: 26 }, { x: AV.x1 + 14, y: 328, w: W - 14 - AV.x1 - 14, h: 26 });
    const top = 96;
    facadeRow(0, AV.x0 - 3, top, 0);
    facadeRow(AV.x1 + 3, W, top, 3);
    const SW = facadeRow(14, AV.x0 - 14, 418, 6);
    const SE = facadeRow(AV.x1 + 14, W - 14, 418, 1);
    // letreros pintados en fachadas
    const paintSign = (x, y, word, bg, ink) => {
      const tw = textWidth(word);
      px(g, MC.OUTLINE, x - 3, y - 2, tw + 6, 9); px(g, bg, x - 2, y - 1, tw + 4, 7);
      text(g, word, x, y, ink);
    };
    paintSign(SW[1].x + 14, 418 - 30, 'BIRRIA', '#F2E6CF', '#A3261F');
    paintSign(SE[2].x + 10, 418 - 30, 'ABARROTES', '#3E8E9A', '#F6F1E8');
    paintSign(30, top - 30, 'FARMACIA', '#7FA34E', '#F6F1E8');

    /* ---------- los Arcos de Vallarta, sobre la avenida ---------- */
    {
      const aw = 104, ah = 82;
      const [c, a] = canvas(aw, ah);
      const st = '#DDB79A', sh = '#C49A7E', li = '#EDCFB6', dk = '#A9806A';
      const base = ah - 1;
      a.fillStyle = 'rgba(40,30,50,0.22)'; a.fillRect(2, base - 1, aw - 4, 2);
      a.fillStyle = st; a.fillRect(4, base - 62, aw - 8, 62);
      a.fillStyle = li; a.fillRect(4, base - 62, aw - 8, 1);
      // dos vanos con arco de medio punto
      for (const ox of [16, 56]) {
        a.fillStyle = '#6C6876';
        a.fillRect(ox, base - 32, 32, 32);
        disc(a, ox + 16, base - 32, 16, 14);
        a.fillStyle = 'rgba(30,20,40,0.35)'; a.fillRect(ox, base - 32, 32, 3);
        for (let k = 0; k < 9; k++) {
          const t = Math.PI + k * Math.PI / 8;
          a.fillStyle = k % 2 ? sh : li;
          a.fillRect(Math.round(ox + 16 + Math.cos(t) * 17) - 1, Math.round(base - 32 + Math.sin(t) * 15), 2, 2);
        }
        a.fillStyle = dk; a.fillRect(ox + 15, base - 49, 3, 4);
      }
      // pilastras y columnas pareadas
      for (const x of [6, 48, 90]) {
        a.fillStyle = sh; a.fillRect(x, base - 58, 2, 58); a.fillRect(x + 6, base - 58, 2, 58);
        a.fillStyle = li; a.fillRect(x + 2, base - 58, 1, 58);
        a.fillStyle = dk; a.fillRect(x - 1, base - 4, 10, 4);
      }
      // entablamento, balaustrada y remate al centro
      a.fillStyle = sh; a.fillRect(2, base - 64, aw - 4, 3);
      a.fillStyle = li; a.fillRect(2, base - 65, aw - 4, 1);
      a.fillStyle = st; a.fillRect(6, base - 72, aw - 12, 7);
      a.fillStyle = dk;
      for (let x = 8; x < aw - 8; x += 3) a.fillRect(x, base - 70, 1, 4);
      a.fillStyle = li; a.fillRect(6, base - 73, aw - 12, 1);
      a.fillStyle = st; a.fillRect(40, base - 80, 24, 8);
      a.fillStyle = sh; a.fillRect(40, base - 80, 24, 1);
      text(a, 'GDL', 46, base - 78, dk);
      const x0 = C.x - aw / 2, b = 112;
      objects.push({ x0, x1: x0 + aw, y: b, h: ah, draw: (gg, P, ox, oy) => gg.drawImage(c, Math.round(x0 - ox), Math.round(b - ah + 1 - oy)) });
      for (const x of [6, 48, 90]) solids.push({ x: x0 + x - 1, y: b - 6, w: 10, h: 6 });
      spots.push({ x: C.x, y: b + 6, r: 18, h: 40, id: 'arcos', secret: true, use: (P) => { P.find('arcos'); P.say([{ text: 'Los Arcos, sobre avenida Vallarta. Por décadas fueron la bienvenida a la ciudad para quien llegaba del poniente.', en: "Los Arcos, on Avenida Vallarta. For decades they welcomed anyone arriving in the city from the west." }]); } });
      // conos y letrero de la Vía bajo los arcos
      const cone = sprite(['.o.', '.w.', 'ooo', 'ooo'], { o: '#E8732E', w: '#F6F1E8' });
      for (const cx of [AV.x0 + 4, AV.x0 + 14, AV.x1 - 16, AV.x1 - 6]) objects.push({ x0: cx, x1: cx + 5, y: 136, h: 6, draw: (gg, P, ox, oy) => gg.drawImage(cone.c, cx - ox, 136 - 5 - oy) });
    }

    // letrero de la Vía RecreActiva
    const viaSign = (() => {
      const word = 'VIA RECREACTIVA', tw = textWidth(word);
      const [c, a] = canvas(tw + 8, 22);
      a.fillStyle = '#4A4458'; a.fillRect(3, 8, 1, 14); a.fillRect(tw + 4, 8, 1, 14);
      a.fillStyle = MC.OUTLINE; a.fillRect(0, 0, tw + 8, 10);
      a.fillStyle = '#2E7D8C'; a.fillRect(1, 1, tw + 6, 8);
      text(a, word, 4, 2, '#F6F1E8');
      return { c, w: tw + 8, h: 22 };
    })();
    const putSign = (x, y) => objects.push({ x0: x, x1: x + viaSign.w, y, h: viaSign.h, draw: (gg, P, ox, oy) => gg.drawImage(viaSign.c, x - ox, y - viaSign.h + 1 - oy) });
    putSign(AV.x1 + 6, 150); putSign(60, AV.y0 - 4);

    /* ---------- la Minerva ---------- */
    {
      const mw = 40, mh = 92;
      const [c, a] = canvas(mw, mh);
      const b = mh - 1, cx = 20;
      const cant = '#E7D4BD', cantD = '#C9AE94', cantL = '#F2E4D2', br = '#5E6E5A', brD = '#475544', brL = '#86977E';
      // escalinata y pedestal
      a.fillStyle = cantD; a.fillRect(cx - 12, b - 6, 24, 6);
      a.fillStyle = cant; a.fillRect(cx - 12, b - 7, 24, 2); a.fillRect(cx - 10, b - 12, 20, 5);
      a.fillStyle = cantL; a.fillRect(cx - 10, b - 12, 20, 1);
      a.fillStyle = cant; a.fillRect(cx - 7, b - 44, 14, 32);
      a.fillStyle = cantD; a.fillRect(cx + 4, b - 44, 3, 32);
      a.fillStyle = cantL; a.fillRect(cx - 7, b - 44, 1, 32);
      a.fillStyle = cantD; a.fillRect(cx - 9, b - 46, 18, 2); a.fillRect(cx - 9, b - 14, 18, 2);
      a.fillStyle = '#8E7A6A'; a.fillRect(cx - 4, b - 32, 8, 6);
      a.fillStyle = '#B89A7E'; for (let x = cx - 3; x < cx + 4; x += 2) a.fillRect(x, b - 30, 1, 1);
      // la estatua: casco, lanza y escudo
      const sy = b - 47;
      a.fillStyle = br; a.fillRect(cx - 4, sy - 22, 8, 22);
      a.fillStyle = brD; a.fillRect(cx + 2, sy - 22, 2, 22); a.fillRect(cx - 5, sy - 6, 10, 6);
      a.fillStyle = brL; a.fillRect(cx - 3, sy - 21, 1, 14);
      a.fillStyle = br; a.fillRect(cx - 2, sy - 28, 5, 6);
      a.fillStyle = brD; a.fillRect(cx - 3, sy - 29, 6, 2); a.fillRect(cx - 1, sy - 32, 3, 3);
      a.fillStyle = '#3B3A3A'; a.fillRect(cx + 6, sy - 40, 1, 40);
      a.fillStyle = brL; a.fillRect(cx + 5, sy - 42, 3, 2);
      a.fillStyle = br; a.fillRect(cx + 3, sy - 16, 4, 2);
      a.fillStyle = brD; disc(a, cx - 6, sy - 11, 4, 5);
      a.fillStyle = br; disc(a, cx - 6, sy - 11, 3, 4);
      a.fillStyle = brL; a.fillRect(cx - 7, sy - 13, 1, 2);
      const x0 = C.x - cx, base = C.y + 6;
      objects.push({ x0, x1: x0 + mw, y: base, h: mh, draw: (gg, P, ox, oy) => gg.drawImage(c, Math.round(x0 - ox), Math.round(base - mh + 1 - oy)) });
      solids.push({ cx: C.x, cy: C.y, r: BASIN + 2 });
      spots.push({ x: C.x, y: C.y + BASIN + 6, r: 13, h: 22, id: 'deseo', secret: true, use: (P) => {
        fountainBoost = 90;
        MC.sound?.sfx('coin');
        P.find('deseo');
        P.say([{ text: 'Echas una moneda a la fuente de la Minerva. Pediste algo, pero eso no se dice.', en: "You toss a coin into the Minerva fountain. You made a wish, but you are not supposed to say it." }]);
      } });
      spots.push({ x: C.x - BASIN - 6, y: C.y, r: 12, h: 22, id: 'placa', use: (P) => P.say([{ text: 'En la base de la Minerva se lee: «Justicia, sabiduría y fortaleza custodian a esta leal ciudad».', en: "The base of the Minerva reads: “Justice, wisdom and strength guard this loyal city.”" }]) });
    }
    let fountainBoost = 0;

    /* ---------- árboles, faroles y bancas ---------- */
    const putTree = (kind, x, y, r, seed) => {
      const t = pz.tree(kind, { r, seed });
      objects.push({ x0: x - t.cx, x1: x - t.cx + t.w, y, h: t.h, draw: (gg, P, ox, oy) => gg.drawImage(t.c, Math.round(x - t.cx - ox), Math.round(y - t.base - oy)) });
      solids.push({ cx: x, cy: y - 1, r: 3 });
    };
    // palmeras en el camellón
    for (const k of [0, 1, 2, 3]) {
      const t = Math.PI / 2 * k, r = 60;
      putTree('palm', Math.round(C.x + Math.cos(t) * r), Math.round(C.y + Math.sin(t) * r), 10, k + 1);
    }
    // ficus en las esquinas
    for (const [x, y] of [[40, 120], [120, 190], [520, 120], [440, 190], [30, 300], [210, 300], [530, 300], [350, 300]]) putTree(dec ? 'ficus' : 'ficus', x, y, 14, x + y);
    // faroles alrededor de la glorieta
    const lampS = T.lamp;
    const putLamp = (x, y) => {
      lamps.push({ x, y });
      objects.push({ x0: x - 8, x1: x + 8, y, h: lampS.on.h, draw: (gg, P, ox, oy) => {
        const s = P.night > 0.3 ? lampS.on : lampS.off;
        shadow(gg, x - 6 - ox, y - 1 - oy, 12);
        gg.drawImage(s.c, Math.round(x - 8 - ox), Math.round(y - s.h + 1 - oy));
      } });
      solids.push({ cx: x, cy: y - 1, r: 3 });
    };
    for (let k = 0; k < 12; k++) {
      const t = (k + 0.5) * Math.PI / 6;
      if (CROSS.some((c) => Math.abs(Math.atan2(Math.sin(t - c), Math.cos(t - c))) < 0.3)) continue;
      const x = Math.round(C.x + Math.cos(t) * (R1 + 9)), y = Math.round(C.y + Math.sin(t) * (R1 + 9));
      if (x > AV.x0 - 6 && x < AV.x1 + 6) continue;
      if (y > AV.y0 - 6 && y < AV.y1 + 6) continue;
      putLamp(x, y);
    }
    for (const [x, y] of [[90, 140], [470, 140], [96, 296], [470, 296], [235, 430], [325, 430]]) putLamp(x, y);
    const bench = MC.BENCH;
    const putBench = (x, y) => {
      objects.push({ x0: x, x1: x + bench.w, y, h: bench.h, draw: (gg, P, ox, oy) => { shadow(gg, x - ox, y - 1 - oy, bench.w); gg.drawImage(bench.c, x - ox, y - bench.h + 1 - oy); } });
      solids.push({ x: x + 1, y: y - 3, w: bench.w - 2, h: 3 });
    };
    putBench(150, 140); putBench(46, 318); putBench(400, 160); putBench(430, 318);

    /* ---------- puestos: tortas ahogadas, birria y jericallas ---------- */
    const putStall = (st, x, base, extra) => {
      const cx0 = x - st.off;
      objects.push({ x0: cx0, x1: cx0 + st.w, y: base, h: st.h, draw: (gg, P, ox, oy) => { gg.drawImage(st.c, Math.round(cx0 - ox), Math.round(base - st.base - oy)); if (extra) extra(gg, P, x - ox, base - oy); } });
      solids.push({ x: x + 1, y: base - 12, w: st.bw - 2, h: 11 });
    };
    const tortas = pz.stall({ w: 50, word: 'TORTAS AHOGADAS', awning: ['#C9364F', '#F2E6CF'], front: '#2F5FA3', board: '#F2C14E', ink: '#A3261F' });
    const birria = pz.stall({ w: 36, word: 'BIRRIA', awning: ['#E8732E', '#F2E6CF'], front: '#7A3E4E', board: '#F6F1E8', ink: '#7A3E4E' });
    const jeric = pz.stall({ w: 30, word: 'JERICALLAS', awning: ['#F2B33D', '#F6F1E8'], front: '#C9557A', board: '#F6F1E8', ink: '#C9557A', h: 24 });
    const vendor = (pal, x, y) => {
      const fr = pz.walker(pal).down;
      return { x, y, draw: (gg, P, ox, oy) => { const f = fr[0]; gg.drawImage(f.c, Math.round(x - f.w / 2 - ox), Math.round(y - f.h + 1 - oy - (Math.floor(P.t / 40) % 2))); } };
    };
    const licha = vendor({ h: '#3B2B26', s: '#C99474', c: '#F6F1E8', C: '#D9D2C6', d: '#3C4A6A', k: pz.K }, 362, 172);
    actors.push(licha);
    putStall(tortas, 337, 180, (gg, P, x, b) => {
      // la salsa en su olla y tortas en el mostrador
      px(gg, '#2B2734', x + 6, b - 15, 8, 3); px(gg, '#B8302A', x + 7, b - 15, 6, 1);
      for (let i = 0; i < 3; i++) { px(gg, '#D9A56A', x + 18 + i * 7, b - 15, 5, 2); px(gg, '#B8302A', x + 18 + i * 7, b - 14, 5, 1); }
      if (!P.reduce) { const k = (P.t) % 30; px(gg, `rgba(255,255,255,${0.6 - k / 60})`, x + 9 + Math.round(Math.sin(P.t * 0.2)), b - 17 - Math.floor(k / 4)); }
    });
    const chuy = vendor({ h: '#1F1C24', s: '#B9876A', c: '#F6F1E8', C: '#D9D2C6', d: '#2F2D3B', k: pz.K }, 420, 176);
    actors.push(chuy);
    putStall(birria, 402, 184, (gg, P, x, b) => {
      px(gg, '#2B2734', x + 4, b - 18, 10, 6); px(gg, '#5A4A44', x + 5, b - 18, 8, 1); px(gg, '#8A3A22', x + 5, b - 17, 8, 1);
      if (!P.reduce) for (let i = 0; i < 3; i++) { const k = (P.t + i * 11) % 36; px(gg, `rgba(255,255,255,${0.55 - k / 70})`, x + 6 + i * 3 + Math.round(Math.sin((P.t + i * 7) * 0.15)), b - 20 - Math.floor(k / 4)); }
      for (let i = 0; i < 3; i++) px(gg, '#F2DDA6', x + 18 + i * 5, b - 13, 4, 1);
    });
    // mesas y sillas de plástico
    for (const [x, y] of [[345, 205], [372, 207], [420, 207]]) {
      const tb = pz.table(null), ch = pz.chair('#C9364F');
      objects.push({ x0: x, x1: x + 22, y, h: 26, draw: (gg, P, ox, oy) => { gg.drawImage(tb.c, x - ox, y - 25 - oy); gg.drawImage(ch.c, x - 3 - ox, y - 6 - oy); gg.drawImage(flip(ch).c, x + 22 - ox, y - 6 - oy); } });
      solids.push({ x: x + 5, y: y - 6, w: 12, h: 4 });
    }
    // comensales
    const diner = (pal, x, y) => { const s = pz.seated(pal, false); actors.push({ x, y, draw: (gg, P, ox, oy) => gg.drawImage(s.c, Math.round(x - s.w / 2 - ox), Math.round(y - s.h + 1 - oy)) }); };
    diner(pz.palsJal[0], 352, 210); diner(pz.palsJal[3], 428, 212);
    const mago = vendor({ h: '#5A5A60', s: '#C08A6C', c: '#C9557A', C: '#A8405F', d: '#3C3A4A', k: pz.K }, 485, 300);
    actors.push(mago);
    putStall(jeric, 470, 308, (gg, P, x, b) => {
      for (let i = 0; i < 4; i++) { px(gg, '#F2DDA6', x + 3 + i * 6, b - 14, 4, 2); px(gg, '#8A5A2E', x + 4 + i * 6, b - 14, 2, 1); }
    });

    /* ---------- gente que platica ---------- */
    const npcs = [];
    const talker = (id, x, y, pal, lines, opts = {}) => {
      const set = opts.seated ? null : pz.walker(pal);
      const seat = opts.seated ? pz.seated(pal, true) : null;
      const a = { x, y, solid: opts.seated ? 0 : 5, dir: opts.dir || 'down', draw: (gg, P, ox, oy) => {
        const fr = seat || set[a.dir][0];
        if (!seat) shadow(gg, Math.round(x - fr.w / 2) + 1 - ox, y - 1 - oy, fr.w - 2);
        gg.drawImage(fr.c, Math.round(x - fr.w / 2 - ox), Math.round(y - fr.h + 1 - oy - (opts.idle && Math.floor(P.t / 30) % 2 ? 1 : 0)));
        if (opts.extra) opts.extra(gg, P, x - ox, y - oy);
      } };
      actors.push(a); npcs.push(a);
      spots.push({ x, y: y + 2, r: 15, h: opts.seated ? 18 : 22, id, secret: !!opts.secret, use: (P) => { if (opts.secret) P.find(id); const l = typeof lines === 'function' ? lines(P) : lines; P.say(l, opts.after && (() => opts.after(P))); } });
      return a;
    };

    spots.push({ x: 362, y: 186, r: 16, h: 30, id: 'torta', secret: true, use: (P) => {
      if (P.has('torta ahogada')) return P.say([{ who: 'Doña Licha', text: '¿Otra? Dale despacio, que el chile de árbol tiene memoria.', en: "Another one? Take it slow, the chile de árbol remembers." }]);
      P.say([{ who: 'Doña Licha', text: '¿Bien ahogada o media? Aquí la salsa no se negocia, mijo.', en: "Fully drowned or half? The salsa is not up for negotiation, mijo." },
        { who: 'Doña Licha', text: 'Ahí te va: una torta ahogada en su birote salado. Si se te cae, no fue la torta, fuiste tú.', en: "Here you go: a torta ahogada on salty birote bread. If it falls apart, that was you, not the torta." }], () => { P.give('torta ahogada'); P.find('torta'); });
    } });
    spots.push({ x: 420, y: 190, r: 15, h: 30, id: 'birria', secret: true, use: (P) => {
      if (P.has('consomé')) return P.say([{ who: 'Don Chuy', text: 'Si vuelves mañana temprano, te guardo de la maciza.', en: "Come back early tomorrow and I will save you the good cut." }]);
      P.say([{ who: 'Don Chuy', text: 'Birria como la de mi abuelo. El consomé va por la casa, como debe ser.', en: "Birria like my grandfather made it. The consomé is on the house, as it should be." }], () => { P.give('consomé'); P.find('birria'); });
    } });
    spots.push({ x: 485, y: 314, r: 15, h: 28, id: 'jericalla', secret: true, use: (P) => {
      if (P.has('jericalla')) return P.say([{ who: 'Doña Mago', text: 'Cuentan que la receta nació en un hospicio de aquí, hace muchos años. Yo nomás la sigo al pie de la letra.', en: "They say the recipe was born in an orphanage here, many years ago. I just follow it to the letter." }]);
      P.say([{ who: 'Doña Mago', text: 'Jericallas de la casa. Se queman de arriba a propósito: es receta, no accidente.', en: "House jericallas. The top is burnt on purpose: it is the recipe, not an accident." }], () => { P.give('jericalla'); P.find('jericalla'); });
    } });

    talker('periodico', 158, 143, { h: '#C8C2BC', s: '#C08A6C', c: '#7A5C9E', C: '#5E4580', d: '#3C3A4A', k: pz.K }, [
      { who: 'Don Ramiro', text: 'Dicen que Milton encontró la falla de unos cajeros sin documentación y con prisa. Yo llevo veinte años buscando el control de la tele.', en: "They say Milton found what took down a set of ATMs, with no documentation and no time. I have spent twenty years looking for the TV remote." },
      { who: 'Don Ramiro', text: 'Ahora trabaja leyendo logs en Stefanini. Yo nomás leo el periódico, pero con la misma cara de concentración.', en: "Now he reads logs for a living at Stefanini. I just read the newspaper, with the same focused face." }
    ], { seated: true, extra: (gg, P, x, y) => { px(gg, '#F6F1E8', x - 5, y - 9, 10, 5); px(gg, '#B9B4C6', x - 4, y - 8, 8, 1); px(gg, '#B9B4C6', x - 4, y - 6, 6, 1); } });

    talker('bolero', 120, 168, { h: '#1F1C24', s: '#A8785C', c: '#3E7A7A', C: '#2E5E5E', d: '#2F2D3B', k: pz.K }, (P) => P.player.kind === 'nala'
      ? [{ who: { es: 'El bolero', en: 'Shoeshiner' }, text: '¿Bolea, perrita? Ah, no traes zapatos. Ni modo, siéntate de todos modos.', en: "Shoeshine, little dog? Oh, no shoes. Oh well, have a seat anyway." }]
      : [{ who: { es: 'El bolero', en: 'Shoeshiner' }, text: '¿Bolea, joven? Ah, traes tenis. Ni modo, siéntese de todos modos.', en: "Shoeshine, young man? Oh, sneakers. Oh well, have a seat anyway." }], { idle: true, extra: (gg, P, x, y) => { px(gg, '#6B4A33', x + 5, y - 4, 6, 4); px(gg, '#2B2734', x + 6, y - 6, 4, 2); } });

    talker('turista', 470, 200, { h: '#E8C987', s: '#F2C9B0', c: '#F2B33D', C: '#CF9420', d: '#5A7A9E', k: pz.K }, [
      { who: { es: 'Turista', en: 'Tourist' }, lang: 'en', text: 'I came for the tequila. I stayed for the tortas ahogadas. My mouth is still on fire. Ten out of ten.', es: 'Vine por el tequila y me quedé por las tortas ahogadas. Todavía me arde la boca. Diez de diez.' }
    ], { dir: 'left', extra: (gg, P, x, y) => { px(gg, '#2B2734', x - 6, y - 14, 4, 3); px(gg, '#9FB0CA', x - 5, y - 13, 1, 1); } });

    talker('corredor', 200, 205, { h: '#2A1E1A', s: '#C99474', c: '#3EA8B0', C: '#2E858C', d: '#2F2D3B', k: pz.K }, [
      { who: { es: 'Corredor', en: 'Runner' }, text: 'La Vía de verdad es los domingos. Aquí en la plaza la ensayamos diario.', en: "The real Vía RecreActiva is on Sundays. Here in the square we rehearse every day." },
      { who: { es: 'Corredor', en: 'Runner' }, text: 'Espera al semáforo. Cuando salga el monito verde, cruzas: aquí las bicis sí se paran.', en: "Wait for the light. When the little green man shows up, you cross: here the bikes actually stop." }
    ], { dir: 'right', idle: true });

    talker('dona', 250, 312, { h: '#5A5A60', s: '#D6A585', c: '#7DB54A', C: '#5E9A3E', d: '#3C3A4A', k: pz.K }, (P) => P.player.kind === 'nala'
      ? [{ who: 'Doña Cuca', text: '¡Nala! ¿Y tu dueño? Seguro anda leyendo logs.', en: "Nala! Where is your owner? Reading logs, I bet." }]
      : [{ who: 'Doña Cuca', text: 'Ese muchacho saca a Nala y a Chapo diario. Chapo nomás llega a un farol y se acuesta.', en: "That young man walks Nala and Chapo every day. Chapo just gets to a lamp post and lies down." }],
    { extra: (gg, P, x, y) => { if (dec) { px(gg, '#4F8A3E', x + 4, y - 10, 4, 2); px(gg, '#C9302C', x + 4, y - 12, 4, 2); px(gg, '#F2C14E', x + 5, y - 12, 1, 1); } } });

    /* ---------- el trío de mariachis ---------- */
    const trio = { x: 130, y: 314 };
    const mariachiSpr = (() => {
      const pal = { S: '#5A3E2A', s: '#C9926E', h: '#1F1C24', k: '#1E1F24', w: '#D6D9E0', R: '#B8303F', g: '#BFC3CC' };
      return sprite(['...SSS...', '..SgSgS..', 'SSSSSSSSS', '..hsssh..', '...sss...', '.kkkRkkk.', 'kkwkkkwkk', 'kkkkkkkkk', '.kwkkkwk.', '.kkkkkkk.', '.kgk.kgk.', '.kgk.kgk.', '.kk...kk.'], pal);
    })();
    let serenata = 0;
    actors.push({ x: trio.x, y: trio.y, solid: 0, draw: (gg, P, ox, oy) => {
      const t = P.reduce ? 0 : P.t, fast = serenata > 0 ? 2 : 1;
      for (let i = 0; i < 3; i++) {
        const mx = trio.x - 16 + i * 11 - ox, bob = (Math.floor(t * fast / 8) + i) % 2;
        const top = trio.y - mariachiSpr.h + 1 - oy - bob;
        shadow(gg, mx + 1, trio.y - oy - 1, mariachiSpr.w - 2);
        gg.drawImage(mariachiSpr.c, Math.round(mx), Math.round(top));
        if (i === 0) { px(gg, '#8A5530', mx + 1, top + 8, 7, 6); px(gg, '#C58A4A', mx + 2, top + 9, 5, 4); px(gg, '#3B2B26', mx + 4, top + 10, 2, 2); px(gg, '#C9926E', mx + 3 + (Math.floor(t / 4) % 2), top + 12, 1, 1); }
        if (i === 1) { px(gg, '#9A5A2A', mx + 5, top + 6, 3, 2); gg.fillStyle = '#D6D9E0'; const a = Math.sin(t * 0.25 * fast) * 3; MC.line(gg, Math.round(mx + 2 + a), Math.round(top + 9), Math.round(mx + 8 + a), Math.round(top + 4)); }
        if (i === 2) { const up = Math.floor(t / 48) % 2 === 0 || serenata > 0; px(gg, '#E8B83A', mx + 4, top + (up ? 4 : 7), 5, 1); px(gg, '#F6D86A', mx + 8, top + (up ? 3 : 6), 2, 3); }
      }
      if (!P.reduce) for (let i = 0; i < (serenata > 0 ? 5 : 3); i++) {
        const k = (t + i * 19) % 70;
        if (k > 55) continue;
        const nx = trio.x - 12 + i * 7 + Math.round(Math.sin((t + i * 20) * 0.08) * 2) - ox, ny = trio.y - 24 - Math.floor(k / 3) - oy;
        const NOTE = ['.##', '.#.', '.#.', '##.', '##.'];
        NOTE.forEach((r, j) => { for (let q = 0; q < 3; q++) if (r[q] === '#') px(gg, P.night > 0.5 ? '#F4C27A' : '#2B2734', nx + q, ny + j); });
      }
    }, update: () => { if (serenata > 0) serenata--; } });
    solids.push({ x: trio.x - 17, y: trio.y - 4, w: 33, h: 4 });
    spots.push({ x: trio.x, y: trio.y + 4, r: 18, h: 28, id: 'serenata', secret: true, use: (P) => {
      P.find('serenata');
      P.say(P.player.kind === 'nala'
        ? [{ who: 'Trío Los del Farol', text: '¿Y esta perrita tan bonita? Ándele, una para usted también.', en: "And who is this pretty little dog? Come on, one for you too." }]
        : [{ who: 'Trío Los del Farol', text: '¿Una de despecho o una para bailar? Para el que lee logs, la que guste, joven.', en: "A heartbreak song or one to dance to? For the one who reads logs, whatever you like, joven." }], () => { serenata = 30 * 20; MC.sound?.sfx('grito'); });
    } });

    /* ---------- diciembre: posada, piñata y luces ---------- */
    let pinata = null;
    if (dec) {
      pinata = { x: 210, y: 300, hits: 0, burst: 0, swing: 0 };
      actors.push({ x: 222, y: 318, draw: (gg, P, ox, oy) => {
        const s = pz.walker(pz.palsJal[2]).up[0];
        gg.drawImage(s.c, Math.round(222 - s.w / 2 - ox), Math.round(318 - s.h + 1 - oy));
      } });
      spots.push({ x: 210, y: 312, r: 16, h: 40, id: 'pinata', secret: true, use: (P) => {
        if (pinata.burst) return P.say([{ who: { es: 'Niño', en: 'Kid' }, text: '¡Ya la rompiste! Ahora a recoger dulces, ándale.', en: "You already broke it! Now go pick up the candy." }]);
        pinata.hits++; pinata.swing = 20;
        MC.sound?.sfx('hit');
        if (pinata.hits < 3) P.say([{ who: { es: 'Niño', en: 'Kid' }, text: pinata.hits === 1 ? '¡Dale, dale, dale! No pierdas el tino.' : '¡Otra vez! Ya mero.', en: pinata.hits === 1 ? 'Hit it, hit it, hit it! Keep your aim.' : 'Again! Almost there.' }]);
        else { pinata.burst = 1; P.find('pinata'); MC.sound?.sfx('found'); P.say([{ who: { es: 'Niño', en: 'Kid' }, text: '¡La rompiste! Llueven cacahuates, mandarinas y colación.', en: "You broke it! It is raining peanuts, tangerines and colación candy." }]); }
      } });
    }

    /* ---------- mascotas y secretos ---------- */
    const mate = P.player.kind === 'nala' ? 'milton' : 'nala';
    const pet = { x: C.x - 52, y: C.y + 40, found: false };
    if (mate === 'nala') {
      actors.push({ x: pet.x, y: pet.y, draw: (gg, P, ox, oy) => { if (pet.found) return; const f = MC.NALA4.down[Math.floor(P.t / 50) % 2 ? 1 : 0]; shadow(gg, Math.round(pet.x - f.w / 2) + 1 - ox, pet.y - 1 - oy, f.w - 2); gg.drawImage(f.c, Math.round(pet.x - f.w / 2 - ox), Math.round(pet.y - f.h + 1 - oy)); } });
    } else {
      const s = MC.MILTON.down[0];
      actors.push({ x: pet.x, y: pet.y, draw: (gg, P, ox, oy) => { if (pet.found) return; shadow(gg, Math.round(pet.x - s.w / 2) + 1 - ox, pet.y - 1 - oy, s.w - 2); gg.drawImage(s.c, Math.round(pet.x - s.w / 2 - ox), Math.round(pet.y - s.h + 1 - oy)); } });
    }
    spots.push({ x: pet.x, y: pet.y + 2, r: 15, h: 22, id: 'compa', secret: true, when: () => !pet.found, use: (P) => {
      pet.found = true; P.find('compa');
      P.follower = { x: pet.x, y: pet.y, dir: 'down', moving: false, step: 0, set: mate === 'nala' ? MC.NALA4 : MC.MILTON };
      P.say(mate === 'nala' ? [{ text: '¡Nala! Te mueve la cola y se viene contigo.', en: "Nala! She wags her tail and comes along with you." }] : [{ who: 'Milton', text: '¿Nala? ¿Cómo te saliste? Ándale, vamos a dar la vuelta.', en: "Nala? How did you get out? Come on, let us go for a walk." }]);
    } });

    // Chapo dormido bajo una palmera del camellón
    const chapo = { x: C.x + 46, y: C.y - 50 };
    actors.push({ x: chapo.x, y: chapo.y, solid: 6, draw: (gg, P, ox, oy) => {
      const f = MC.CHAPO[Math.floor(P.t / 40) % 2];
      shadow(gg, chapo.x - 11 - ox, chapo.y - 1 - oy, f.w);
      gg.drawImage(f.c, Math.round(chapo.x - 11 - ox), Math.round(chapo.y - f.h + 1 - oy));
      if (!P.reduce) { const z = P.t % 90; if (z < 60) px(gg, '#6B6478', chapo.x - 13 - Math.floor(z / 30) - ox, chapo.y - 12 - Math.floor(z / 8) - oy, 3, 1); }
    } });
    spots.push({ x: chapo.x, y: chapo.y + 2, r: 16, h: 16, id: 'chapo', secret: true, use: (P) => { P.find('chapo'); P.say([{ text: 'Chapo duerme a la sombra de la palmera. Abre un ojo, te ve y lo vuelve a cerrar.', en: "Chapo sleeps in the shade of the palm tree. He opens one eye, sees you and closes it again." }]); } });

    // el hámster en una ventana de la hilera de abajo, con su frasco
    {
      const f = SE[0];
      const w = wins.find((q) => !q.lamp && q.x >= f.x && q.x < f.x + f.w && q.y < 418 - 30);
      if (w) {
        w.at = 0.2;
        objects.push({ x0: w.x, x1: w.x + 10, y: 418, h: 66, draw: (gg, P, ox, oy) => { gg.drawImage(MC.HAMSTER.c, w.x - 1 - ox, w.y + 5 - oy); gg.drawImage(MC.JAR.c, w.x + 4 - ox, w.y + 6 - oy); } });
        spots.push({ x: w.x + 4, y: 422, r: 14, h: 30, id: 'hamster', secret: true, use: (P) => { P.find('hamster'); P.say([{ text: 'En la ventana, el hámster abraza su frasco de chocolate. No te piensa compartir.', en: "In the window, the hamster hugs its jar of chocolate spread. It has no plans to share." }]); } });
      }
    }

    // el gato: se sienta en una banca y se va si te acercas mucho
    const gato = { x: 437, y: 312, home: { x: 437, y: 312 }, state: 'sit', vx: 0 };
    actors.push({ get x() { return gato.x; }, get y() { return gato.y; }, update: (P) => {
      const d = Math.hypot(P.player.x - gato.x, P.player.y - gato.y);
      if (gato.state === 'sit' && d < 22) { gato.state = 'run'; gato.vx = P.player.x < gato.x ? 2.2 : -2.2; if (P.find('gato')) MC.sound?.sfx('meow'); }
      if (gato.state === 'run') { gato.x += gato.vx; if (gato.x < -20 || gato.x > W + 20) { gato.state = 'gone'; gato.timer = 30 * 25; } }
      if (gato.state === 'gone' && --gato.timer <= 0) { gato.x = gato.home.x; gato.y = gato.home.y; gato.state = 'sit'; }
    }, draw: (gg, P, ox, oy) => {
      if (gato.state === 'gone') return;
      const s = gato.state === 'run' ? MC.cat.run : (P.t % 120 < 6 ? MC.cat.blink : MC.cat.sit);
      const img = gato.vx < 0 ? s.l : s.r;
      gg.drawImage(img.c, Math.round(gato.x - img.w / 2 - ox), Math.round(gato.y - img.h + 1 - oy));
    } });

    // palomas cerca de la fuente: vuelan si llegas corriendo
    const pig = pz.pigeonFrames();
    const birds = Array.from({ length: 7 }, (_, i) => ({ x: C.x - 30 + hash(i, 4) * 60, y: C.y + BASIN + 8 + hash(i, 6) * 8, fly: 0, vx: 0, vy: 0, hx: 0, hy: 0 }));
    birds.forEach((b) => { b.hx = b.x; b.hy = b.y; });
    actors.push({ x: C.x, y: C.y + BASIN + 10, update: (P) => {
      for (const b of birds) {
        const d = Math.hypot(P.player.x - b.x, P.player.y - b.y);
        if (!b.fly && d < (P.keys.ShiftLeft || P.keys.ShiftRight ? 26 : 10)) { b.fly = 120; b.vx = (b.x - P.player.x) / (d || 1) * 1.6; b.vy = -1.4; if (P.find('palomas')) MC.sound?.sfx('flap'); }
        if (b.fly) { b.fly--; b.x += b.vx; b.y += b.vy; b.vy += 0.01; if (b.fly === 0) { b.x = b.hx; b.y = b.hy; } }
        else if (!P.reduce && hash(Math.floor(P.t / 20), b.hx) > 0.97) b.x += Math.sign(hash(b.hy, P.t) - 0.5);
      }
    }, draw: (gg, P, ox, oy) => {
      for (const b of birds) {
        const f = b.fly ? pig[2] : pig[Math.floor((P.t + b.hx) / 25) % 2];
        gg.drawImage(f.c, Math.round(b.x - ox), Math.round(b.y - f.h - oy - (b.fly ? 8 : 0)));
      }
    } });

    /* ---------- la Vía RecreActiva: ciclistas que respetan el semáforo ---------- */
    const light = { phase: 'green', t: 0 };
    const GREEN = 30 * 11, RED = 30 * 7;
    const riders = [];
    const kinds = [];
    for (let i = 0; i < 6; i++) kinds.push(['bike', pz.rider(pz.palsJal[i % 5], ['#C9364F', '#3E5C7A', '#2B2734', '#3F6B55', '#E8732E', '#8A5CC0'][i])]);
    for (let i = 0; i < 3; i++) kinds.push(['skate', pz.skater(pz.palsJal[(i + 2) % 5])]);
    for (let i = 0; i < 2; i++) kinds.push(['jog', pz.walker(pz.palsJal[(i + 4) % 5])]);
    kinds.forEach(([kind, set], i) => {
      const lane = LANES[i % 2];
      riders.push({ kind, set, lane, th: (i / kinds.length) * Math.PI * 2 + hash(i, 3) * 0.3, v: kind === 'bike' ? 0.95 : kind === 'skate' ? 0.75 : 0.5, cur: 0, step: 0, wait: 0 });
    });
    const angDiff = (a, b) => { let d = a - b; while (d < 0) d += Math.PI * 2; while (d >= Math.PI * 2) d -= Math.PI * 2; return d; };
    for (const r of riders) actors.push({
      get x() { return C.x + Math.cos(r.th) * r.lane; }, get y() { return C.y + Math.sin(r.th) * r.lane; },
      update: (P) => {
        let want = r.v;
        // alto en rojo, antes de la cebra
        if (light.phase === 'red') for (const phi of CROSS) {
          const d = angDiff(r.th, phi) * r.lane;
          if (d > 8 && d < 22) want = 0;
        }
        // no atropellar a nadie: frena si estás enfrente
        const fx = C.x + Math.cos(r.th - 14 / r.lane) * r.lane, fy = C.y + Math.sin(r.th - 14 / r.lane) * r.lane;
        if (Math.hypot(P.player.x - fx, P.player.y - fy) < 12) { want = 0; if (++r.wait === 20) { r.say = 45; MC.sound?.sfx('bell'); } } else r.wait = 0;
        // distancia con el de adelante
        for (const o of riders) {
          if (o === r || o.lane !== r.lane) continue;
          const d = angDiff(r.th, o.th) * r.lane;
          if (d > 0 && d < 16) want = Math.min(want, o.cur * 0.9);
        }
        r.cur += (want - r.cur) * 0.12;
        r.th -= r.cur / r.lane;
        if (r.cur > 0.05) r.step += r.cur;
        if (r.say) r.say--;
      },
      draw: (gg, P, ox, oy) => {
        const x = C.x + Math.cos(r.th) * r.lane, y = C.y + Math.sin(r.th) * r.lane;
        const vx = Math.sin(r.th), vy = -Math.cos(r.th);
        const dir = Math.abs(vx) > Math.abs(vy) ? (vx > 0 ? 'right' : 'left') : (vy > 0 ? 'down' : 'up');
        const frames = r.set[dir];
        const fr = r.cur > 0.05 ? frames[Math.floor(r.step / 5) % 2] : frames[0];
        shadow(gg, Math.round(x - fr.w / 2) + 1 - ox, Math.round(y) - 1 - oy, fr.w - 2);
        gg.drawImage(fr.c, Math.round(x - fr.w / 2 - ox), Math.round(y - fr.h + 1 - oy));
        if (r.say) {
          const word = '¡AGUAS!'.replace('¡', ''), tw = textWidth(word);
          const bx = Math.round(x - tw / 2 - ox), by = Math.round(y - fr.h - 10 - oy);
          px(gg, MC.OUTLINE, bx - 2, by - 2, tw + 4, 9); px(gg, '#F6F1E8', bx - 1, by - 1, tw + 2, 7);
          text(gg, word, bx, by, '#2B2734');
        }
      }
    });

    // semáforos en cada cruce: para bicis (rojo/verde) y el monito para peatones
    for (const phi of CROSS) {
      const r = R1 + 6, s = -12;
      const x = Math.round(C.x + Math.cos(phi) * r - Math.sin(phi) * s), y = Math.round(C.y + Math.sin(phi) * r + Math.cos(phi) * s);
      objects.push({ x0: x - 3, x1: x + 4, y, h: 22, draw: (gg, P, ox, oy) => {
        const X = x - ox, Y = y - oy;
        px(gg, '#4A4458', X, Y - 20, 1, 20);
        px(gg, MC.OUTLINE, X - 2, Y - 24, 5, 9);
        const red = light.phase === 'red';
        px(gg, red ? '#FF5A4E' : '#5A2A2A', X - 1, Y - 23, 3, 2);
        px(gg, red ? '#3A5A2A' : '#7CF08A', X - 1, Y - 20, 3, 2);
        // monito peatonal
        px(gg, MC.OUTLINE, X + 2, Y - 14, 5, 7);
        const walk = red && (Math.floor(P.t / 8) % 2 || light.t < RED - 60);
        px(gg, red ? '#7CF08A' : '#FF8A5A', X + 4, Y - 13, 1, 1);
        px(gg, red ? '#7CF08A' : '#FF8A5A', X + 3 + (walk ? 1 : 0), Y - 12, 2, 2);
        px(gg, red ? '#7CF08A' : '#FF8A5A', X + 3, Y - 10, 1, 1); px(gg, red ? '#7CF08A' : '#FF8A5A', X + 5, Y - 10, 1, 1);
      } });
      solids.push({ cx: x, cy: y - 1, r: 2 });
    }

    /* ---------- piezas que se mueven sobre el piso ---------- */
    const under = (gg, P, ox, oy, vw, vh) => {
      // ventanas encendidas
      for (const w of wins) {
        if (P.night <= w.at) continue;
        const X = w.x - ox, Y = w.y - oy;
        if (X > vw || Y > vh || X + w.w < 0 || Y + w.h < 0) continue;
        px(gg, '#FFC867', X, Y, w.w, w.h);
        gg.fillStyle = 'rgba(80, 40, 20, 0.35)';
        if (w.bars) for (let b = 0; b < w.w; b += 2) gg.fillRect(X + b, Y, 1, w.h);
        else if (!w.lamp) gg.fillRect(X + 3, Y, 1, w.h);
      }
      // agua de la fuente: destellos que se mueven
      if (!P.reduce) for (let i = 0; i < 26; i++) {
        const a = hash(i, 7) * 6.28 + P.t * 0.01 * (i % 2 ? 1 : -1), rr = 12 + hash(i, 9) * (BASIN - 16);
        const x = C.x + Math.cos(a) * rr - ox, y = C.y + Math.sin(a) * rr * 0.9 - oy;
        if ((P.t + i * 5) % 40 < 20) px(gg, '#B9DCEB', x, y, 2, 1);
      }
      // hilos de papel picado sobre la plaza, de farol a farol (en diciembre, colores navideños)
    };

    const over = (gg, P, ox, oy) => {
      // chorros de la fuente
      if (!P.reduce) {
        const boost = fountainBoost > 0 ? 1.8 : 1;
        if (fountainBoost > 0) fountainBoost--;
        for (let j = 0; j < 12; j++) {
          const a = j / 12 * Math.PI * 2;
          for (let k = 0; k < 10; k++) {
            const u = k / 10, r = 10 + u * 20;
            const h = Math.sin(u * Math.PI) * 18 * boost;
            const x = C.x + Math.cos(a) * r - ox, y = C.y + Math.sin(a) * r * 0.85 - h - oy;
            if ((k + Math.floor(P.t / 2)) % 3 === 0) continue;
            px(gg, k > 7 ? '#DDEEF6' : '#B9DCEB', x, y, 1, 1);
          }
        }
      }
      // piñata colgada
      if (pinata) {
        const sw = pinata.swing > 0 ? Math.sin(pinata.swing * 0.6) * 3 : Math.sin(P.t * 0.04);
        if (pinata.swing > 0) pinata.swing--;
        const X = pinata.x - ox + Math.round(sw), Y = pinata.y - 36 - oy;
        px(gg, '#2B2734', pinata.x - 16 - ox, Y - 14, 34, 1);
        gg.fillStyle = '#2B2734'; MC.line(gg, pinata.x - ox, Y - 13, X, Y - 4);
        if (!pinata.burst) {
          px(gg, '#F2B33D', X - 3, Y - 3, 7, 7);
          const cols = ['#E8487A', '#3EA8B0', '#7DB54A', '#8A5CC0', '#F06A2E', '#F6F1E8', '#E8487A'];
          const pts = [[0, -8], [6, -4], [6, 4], [0, 8], [-6, 4], [-6, -4], [0, -8]];
          pts.slice(0, 6).forEach(([dx, dy], i) => { gg.fillStyle = cols[i]; MC.line(gg, X + Math.sign(dx) * 3, Y + Math.sign(dy) * 3, X + dx, Y + dy); px(gg, '#F6F1E8', X + dx, Y + dy); });
        } else if (pinata.burst < 60) {
          pinata.burst++;
          for (let i = 0; i < 14; i++) {
            const a = hash(i, 2) * 6.28, d = pinata.burst * (0.5 + hash(i, 5));
            px(gg, ['#F2B33D', '#E8732E', '#F6F1E8', '#8A5A3A'][i % 4], X + Math.cos(a) * d, Y + Math.sin(a) * d * 0.5 + pinata.burst * 0.4, 2, 1);
          }
        }
      }
      // en diciembre, series de luces entre faroles de las esquinas
      if (dec) {
        // de cada farol de esquina a la fachada más cercana
        const strands = [[[40, 96], [90, 100]], [[520, 96], [470, 100]], [[150, 96], [90, 100]], [[410, 96], [470, 100]], [[40, 330], [96, 256]], [[520, 330], [470, 256]], [[160, 330], [96, 256]], [[400, 330], [470, 256]]];
        for (const [[x0, y0], [x1, y1]] of strands) {
          for (let k = 0; k <= 24; k++) {
            const u = k / 24, x = x0 + (x1 - x0) * u - ox, y = y0 - 34 + (y1 - y0) * u + Math.sin(u * Math.PI) * 5 - oy;
            px(gg, '#2B2734', x, y);
            if (k % 3 === 0) px(gg, ['#F2B33D', '#E0473F', '#7DB54A', '#3EA8B0'][(k / 3 + Math.floor(P.t / 15)) % 4], x, y + 1);
          }
        }
      }
    };

    const lights = (P, hole, shine, night) => {
      for (const l of lamps) { hole(l.x, l.y - 14, 40, 0.85); shine(l.x, l.y - 34, 7, 0.85); shine(l.x, l.y - 10, 26, 0.18); }
      for (const w of wins) if (P.night > w.at) { hole(w.x + w.w / 2, w.y + w.h / 2, w.lamp ? 7 : 11, 0.7); shine(w.x + w.w / 2, w.y + w.h / 2, 6, 0.25); }
      // la Minerva con sus reflectores
      hole(C.x, C.y - 30, 52, 0.85); shine(C.x, C.y - 40, 26, 0.35, '255, 238, 205');
      hole(C.x, C.y, BASIN + 6, 0.5); shine(C.x, C.y + 4, BASIN, 0.2, '140, 200, 255');
      // focos de los puestos
      for (const [x, y] of [[362, 150], [420, 156], [485, 284]]) { hole(x, y + 10, 30, 0.8); shine(x, y, 6, 0.7); }
      for (const r of riders) { if (r.kind !== 'bike') continue; const x = C.x + Math.cos(r.th) * r.lane, y = C.y + Math.sin(r.th) * r.lane; hole(x, y - 6, 9, 0.5); shine(x, y - 8, 3, 0.6, '255, 246, 214'); }
      if (dec) for (const [x, y] of [[120, 95], [440, 95], [120, 305], [440, 305]]) hole(x, y, 30, 0.4);
    };

    const update = (P) => {
      light.t++;
      const dur = light.phase === 'green' ? GREEN : RED;
      if (light.t >= dur) {
        light.t = 0; light.phase = light.phase === 'green' ? 'red' : 'green';
        if (light.phase === 'red') MC.sound?.sfx('chirp');
      }
      if (light.phase === 'red' && light.t % 30 === 15 && light.t < RED - 30) {
        const near = CROSS.some((phi) => Math.hypot(P.player.x - (C.x + Math.cos(phi) * (R1 + 4)), P.player.y - (C.y + Math.sin(phi) * (R1 + 4))) < 60);
        if (near) MC.sound?.sfx('chirp');
      }
    };

    return {
      id: 'jalisco', name: 'La Minerva', place: 'Guadalajara, Jalisco', placeEn: 'Guadalajara, Jalisco', city: 'Guadalajara',
      tz: 'America/Mexico_City', lat: 20.674, lon: -103.387, W, H, edge: '#B8A08C',
      spawn: { x: C.x, y: H - 8, dir: 'up' }, ground, objects, solids, actors, spots,
      under, over, lights, update, music: { name: 'mariachi', x: trio.x, y: trio.y, range: 300 }
    };
  }

  MC.plazas.jalisco = { tz: 'America/Mexico_City', build };
}
