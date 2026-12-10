/* Tema Jalisco: cantera rosada, fachadas coloniales de colores con portales,
   balcones de herrería y bugambilias, campo de agave, papel picado, tejuino,
   tequila, tacos, una ristra de chiles, mariachis y la Minerva al final. */

{
  const { sprite, canvas, hash, flip, person, peoplePal, NALA } = window.MC;

  const LAMP_ROWS = [
    '.....kkkk.....',
    '....kkkkkk....',
    '...kkhkkkkk...',
    '..kkkkkkkkkk..',
    '...kyYWWYyk...',
    '...kyYWWYyk...',
    '...kyyYYyyk...',
    '...kyyyyyyk...',
    '..kkkkkkkkkk..',
    '....kkkkkk....',
    '......kk......',
    '...k..kk..k...',
    '....kkkkkk....',
    '......hk......',
    '.....hkkk.....',
    ...Array(10).fill('......hk......'),
    '.....hkkk.....',
    ...Array(10).fill('......hk......'),
    '.....hkkk.....',
    '....hkkkkk....',
    '...hkkkkkkk...',
    '..kkkkkkkkkk..'
  ];
  const lampPal = (lit) => ({
    k: '#2B2734', h: '#4A4458',
    y: lit ? '#FFC867' : '#B9B4A6', Y: lit ? '#FFE3A1' : '#CFCABB', W: lit ? '#FFF7DE' : '#DDD9CC'
  });

  const PLANTER = sprite([
    '..r.R..r.R..',
    '.rRgrRgRrgR.',
    'gRrgRgrRgRrg',
    '.gg.gg.gg.g.',
    '.oooooooooo.',
    '.OoooooooOo.',
    '..oooooooo..',
    '...oooooo...',
    '....OOOO....'
  ], { r: '#D9364F', R: '#F06A8A', g: '#4F8A3E', o: '#B5653F', O: '#8E4A2D' });

  const TEQUILA = sprite([
    '...a..A..a....a.',
    '...a..A..a...aa.',
    '..aaa.AA.aa..ag.',
    '..aaa.AA.aa.ggag',
    '..aLa.AL.aa..gg.',
    '..aaa.AA.aa.c.c.',
    'tttttttttttttttt',
    'TTTTTTTTTTTTTTTT',
    '.t..pppppppp..t.',
    '.t..pPpPpPpP..t.',
    '.t............t.',
    '.t............t.'
  ], { a: '#CFE3E8', A: '#D99A3E', L: '#F6F1E8', g: '#5E9F92', c: '#E8F0F2', t: '#A9805A', T: '#7C5A3D', p: '#3EA8B0', P: '#F2B33D' });

  const AGAVE = sprite([
    '....a....',
    '.a..a..a.',
    '..a.a.a..',
    'aaaaAaaaa',
    '..aAAAa..',
    '.aAAAAAa.'
  ], { a: '#86B9B3', A: '#4E8584' }, false);

  const MINERVA = sprite([
    '...........k........',
    '.......bb..k........',
    '......bbbb.k........',
    '......bBbb.k........',
    '.......bb..k........',
    '.....bbbbbbk........',
    '....bbbbbb.k........',
    '...SSbbbbb.k........',
    '..SSSSbbbb.k........',
    '..SSSSbbbb.k........',
    '...SSbbbbbbk........',
    '.....bbbbbb.........',
    '.....bbbbbbb........',
    '....bbbbbbbb........',
    '....bbbbbbbbb.......',
    '...ccccccccccc......',
    '....CCCCCCCCC.......',
    '....ccccccccc.......',
    '....cCcCcCcCc.......',
    '....ccccccccc.......',
    '...ccccccccccc......',
    '..CCCCCCCCCCCCC.....',
    'wwwwwwwwwwwwwwwwwww.',
    'WWwwwWWwwwWWwwwWWww.',
    'ccccccccccccccccccc.'
  ], { b: '#5E6E5A', B: '#86977E', S: '#71826A', k: '#3B3A3A', c: '#E2CDB6', C: '#C9AE94', w: '#8FB7D0', W: '#B9D6E6' });

  const mariachiPal = { S: '#6B4A33', s: '#C9926E', h: '#1F1C24', k: '#1E1F24', w: '#D6D9E0', R: '#C9364F' };
  const MARIACHI = (face) => [
    '...SSS...',
    '..SwSwS..',
    'SSSSSSSSS',
    face ? '..hsssh..' : '..hhhhh..',
    face ? '...sss...' : '...hhh...',
    '.kkkkkkk.',
    'kkwkRkwkk',
    'skkkkkkks',
    '.kwkkkwk.',
    '.kkkkkkk.',
    '.kk...kk.'
  ];
  const mariachi = (face) => [
    sprite([...MARIACHI(face), '.ww...k..'], mariachiPal),
    sprite([...MARIACHI(face), '..k...ww.'], mariachiPal)
  ];
  const NOTE = ['.##', '.#.', '.#.', '##.', '##.'];

  function tile() {
    const [c, g] = canvas(16, 12);
    const tones = ['#D9B8A0', '#CFAE95', '#E0C2AB', '#C8A38A', '#D4B39B'];
    g.fillStyle = '#B08F7A';
    g.fillRect(0, 0, 16, 12);
    let s = 5;
    const tone = () => { s = (s * 37 + 11) % 101; return tones[s % tones.length]; };
    const block = (x, y) => {
      g.fillStyle = tone(); g.fillRect(x, y, 7, 5);
      g.fillStyle = 'rgba(255, 245, 235, 0.22)'; g.fillRect(x, y, 7, 1);
      g.fillStyle = 'rgba(90, 50, 40, 0.14)'; g.fillRect(x, y + 4, 7, 1);
      g.fillStyle = 'rgba(90, 50, 40, 0.12)'; g.fillRect(x + 2 + (s % 3), y + 2, 1, 1);
    };
    block(0, 0); block(8, 0);
    block(-4, 6); block(4, 6); block(12, 6);
    return c;
  }

  const FACADE_H = 66;
  const walls = ['#E9B44C', '#3E8E9A', '#C9557A', '#F0E2C6', '#D8664F', '#7FA34E'];

  function facade(fw, idx) {
    const [c, g] = canvas(fw, FACADE_H);
    const wall = walls[idx % walls.length];
    const cantera = '#E7D4BD', canteraDark = '#BFA083';
    const mid = Math.floor(fw / 2);

    // muro con textura de aplanado
    g.fillStyle = wall;
    g.fillRect(0, 8, fw, FACADE_H - 8);
    for (let y = 8; y < FACADE_H; y++) {
      for (let x = 0; x < fw; x++) {
        const h = hash(x + idx * 97, y);
        if (h > 0.94) { g.fillStyle = 'rgba(255,255,255,0.12)'; g.fillRect(x, y, 1, 1); }
        else if (h < 0.05) { g.fillStyle = 'rgba(0,0,0,0.08)'; g.fillRect(x, y, 1, 1); }
      }
    }
    // cornisa y pretil
    g.fillStyle = cantera; g.fillRect(0, 8, fw, 2);
    g.fillStyle = canteraDark; g.fillRect(0, 10, fw, 1);
    for (let x = 2; x < fw - 1; x += 6) { g.fillStyle = cantera; g.fillRect(x, 6, 2, 2); }
    if (idx % 3 === 0) {
      // espadaña con campana
      g.fillStyle = cantera; g.fillRect(mid - 5, 1, 10, 7);
      g.fillRect(mid - 3, 0, 6, 1);
      g.fillStyle = '#5A4632'; g.fillRect(mid - 2, 2, 4, 4);
      g.fillStyle = '#C9963A'; g.fillRect(mid - 1, 3, 2, 3);
    }
    // bugambilia
    if (idx % 2 === 0) {
      for (let i = 0; i < 46; i++) {
        const x = Math.floor(hash(i, idx) * 11), y = 9 + Math.floor(hash(idx, i) * 14 * (1 - x / 14));
        g.fillStyle = i % 4 === 0 ? '#4F8A3E' : i % 2 ? '#C9367F' : '#E86AA8';
        g.fillRect(x, y, 1, 1);
      }
    }

    const wins = [];
    // ventanas altas con balcón de herrería
    const cols = fw >= 52 ? 3 : 2;
    const cw = Math.floor((fw - 4) / cols);
    for (let k = 0; k < cols; k++) {
      const wx = 3 + k * cw + Math.floor((cw - 7) / 2), wy = 15;
      g.fillStyle = cantera; g.fillRect(wx - 1, wy - 2, 9, 15);
      g.fillStyle = canteraDark; g.fillRect(wx - 1, wy - 2, 9, 1);
      g.fillStyle = '#4B5A6E'; g.fillRect(wx, wy, 7, 12);
      g.fillStyle = '#6E7F96'; g.fillRect(wx, wy, 1, 3); g.fillRect(wx, wy, 3, 1);
      g.fillStyle = cantera; g.fillRect(wx + 3, wy, 1, 12);
      if ((idx + k) % 2) { g.fillStyle = '#7A4E2E'; g.fillRect(wx - 3, wy, 2, 12); g.fillRect(wx + 8, wy, 2, 12); }
      g.fillStyle = '#2B2734';
      g.fillRect(wx - 2, wy + 12, 11, 1);
      for (let b = wx - 2; b < wx + 9; b += 2) g.fillRect(b, wy + 13, 1, 2);
      g.fillStyle = cantera; g.fillRect(wx - 2, wy + 15, 11, 1);
      wins.push({ x: wx, y: wy, w: 7, h: 12, at: 0.3 + hash(idx, k * 5) * 0.6 });
    }
    // planta baja: portales o portón
    const base = 38;
    g.fillStyle = cantera; g.fillRect(0, base - 1, fw, 1);
    if (idx % 2 === 0) {
      const arches = fw >= 52 ? 3 : 2, aw = Math.floor(fw / arches);
      for (let a = 0; a < arches; a++) {
        const ax = a * aw + 3, w = aw - 5;
        g.fillStyle = '#5A3E3A';
        g.fillRect(ax, base + 6, w, FACADE_H - base - 8);
        for (let r = 0; r < 6; r++) {
          const inset = Math.round(w / 2 - Math.sqrt(Math.max(0, (w / 2) ** 2 - (6 - r) ** 2)));
          g.fillRect(ax + inset, base + r, w - inset * 2, 1);
        }
        g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(ax, base + 6, w, 2);
        g.fillStyle = '#2B2734'; g.fillRect(ax + Math.floor(w / 2), base + 4, 1, 3);
        g.fillStyle = '#F4D79A'; g.fillRect(ax + Math.floor(w / 2) - 1, base + 7, 3, 2);
        wins.push({ x: ax + Math.floor(w / 2) - 1, y: base + 7, w: 3, h: 2, lamp: true, at: 0.3 });
      }
      g.fillStyle = cantera;
      for (let a = 0; a <= arches; a++) g.fillRect(Math.min(fw - 3, a * aw), base, 3, FACADE_H - base);
    } else {
      const dx = 4, dy = base + 6, dw = 11;
      g.fillStyle = cantera; g.fillRect(dx - 2, dy - 3, dw + 4, FACADE_H - dy + 3);
      g.fillStyle = '#6B4226'; g.fillRect(dx, dy, dw, FACADE_H - dy - 1);
      g.fillStyle = wall; g.fillRect(dx - 2, dy - 3, 2, 2); g.fillRect(dx + dw, dy - 3, 2, 2);
      g.fillStyle = '#563419'; g.fillRect(dx + Math.floor(dw / 2), dy, 1, FACADE_H - dy - 1);
      g.fillStyle = '#C9A35A';
      for (let yy = dy + 3; yy < FACADE_H - 2; yy += 4) { g.fillRect(dx + 2, yy, 1, 1); g.fillRect(dx + dw - 3, yy, 1, 1); }
      // azulejo con el número
      g.fillStyle = '#F6F1E8'; g.fillRect(dx + dw + 3, dy, 3, 3);
      g.fillStyle = '#2F5FA3'; g.fillRect(dx + dw + 4, dy + 1, 1, 1);
      // ventana con reja
      const rx = dx + dw + 8;
      if (rx + 8 < fw) {
        g.fillStyle = cantera; g.fillRect(rx - 1, base + 6, 9, 12);
        g.fillStyle = '#4B5A6E'; g.fillRect(rx, base + 7, 7, 10);
        g.fillStyle = '#2B2734';
        for (let b = rx; b < rx + 7; b += 2) g.fillRect(b, base + 7, 1, 10);
        wins.push({ x: rx, y: base + 7, w: 7, h: 10, bars: true, at: 0.4 + hash(idx, 31) * 0.4 });
      }
      // ristra de chiles junto a la puerta
      if (idx % 3 === 1) {
        g.fillStyle = '#4F8A3E'; g.fillRect(dx - 4, dy - 2, 2, 1);
        g.fillStyle = '#C9302C';
        for (let yy = dy - 1; yy < dy + 8; yy++) g.fillRect(dx - 4 + (yy % 2), yy, 2, 1);
        g.fillStyle = '#E0573F'; g.fillRect(dx - 4, dy + 1, 1, 1); g.fillRect(dx - 3, dy + 4, 1, 1);
      }
    }
    // guardapolvo
    g.fillStyle = 'rgba(40, 20, 20, 0.16)';
    g.fillRect(0, FACADE_H - 5, fw, 5);
    g.fillStyle = 'rgba(30, 18, 30, 0.25)';
    g.fillRect(0, FACADE_H - 1, fw, 1);
    return { c, wins };
  }

  const PICADO = ['#E8487A', '#F2B33D', '#3EA8B0', '#8A5CC0', '#7DB54A', '#F6F1E8'];
  let minervaY = null, catedralY = null, taqueriaAt = null, tejuinoAt = null;
  const J = window.MC.jal;

  window.MC.themes.jalisco = {
    id: 'jalisco',
    label: 'Jalisco',
    bg: '#E8DCD0',
    lamp: { off: sprite(LAMP_ROWS, lampPal(false)), on: sprite(LAMP_ROWS, lampPal(true)) },
    glass: { x: 7, y: 5 },
    planter: PLANTER,
    tile,
    walk: { tones: ['#E8DCD0', '#E3D6C9', '#ECE2D7'], joint: '#D3C3B4', speck: '#CBB9A9' },
    curb: { top: '#D8C3AF', edge: '#BFA690' },
    moss: '#9AAE6A',
    midBg: '#C9B3A2',
    litGlass: '#FFC867',
    facade,
    inlay: { word: 'GUADALAJARA', stone: '#B9927C', lit: '#C9A38D', shade: '#9C7663' },

    setup(S) {
      minervaY = S.anchors.fin ? S.anchors.fin + 120 : null;
      catedralY = S.anchors.exp ? S.anchors.exp + 40 : null;
      taqueriaAt = null;
      const props = [];
      const free = (side, y, h) => !S.lamps.some((l) => l.side === side && y > l.y - 22 && y - h < l.y + 4) &&
        !props.some((p) => p.side === side && Math.abs(p.y - y) < h + 6);
      const placeAt = (side, y, w, h, extra) => {
        let yy = y;
        while (!free(side, yy, h)) yy += 8;
        const x = side === 'L' ? S.pathX0 - 3 - w - 1 : S.pathX1 + 4;
        if (x < 2 || x + w > S.W + 20) return null;
        const p = { x, y: yy, side, w, h, ...extra };
        props.push(p);
        return p;
      };
      // escenas grandes, cada una con su ciclo
      if (S.anchors.who) tejuinoAt = placeAt('L', S.anchors.who + 80, J.tejuinero.w, 48, { draw: J.tejuinero });
      if (S.anchors.jobs[1]) taqueriaAt = placeAt('R', S.anchors.jobs[1] + 70, J.taqueria.w, 50, { draw: J.taqueria });
      const lamp = S.lamps.find((l) => l.side === 'R' && !l.now && S.anchors.who && l.y > S.anchors.who + 60);
      if (lamp && S.zone.R + 10 < S.W) props.push({ x: lamp.x + 15, y: lamp.y + 1, side: 'M', w: J.mariachis.w, h: 30, draw: J.mariachis, lamp });
      if (S.anchors.jobs[2]) placeAt('L', S.anchors.jobs[2] + 60, TEQUILA.w, TEQUILA.h, { s: TEQUILA, draw: (g, x, base) => { window.MC.shadow(g, x + 1, base - 1, TEQUILA.w - 2); g.drawImage(TEQUILA.c, x, base - TEQUILA.h); } });
      return props;
    },

    // la calandria hace su ruta aunque no la estés viendo
    things(g, S, add) {
      if (S.reduce) return;
      const c = J.calandriaState(S, Date.now() / 33.3);
      if (!S.visible(c.y, 40)) return;
      add(c.y, () => J.calandriaDraw(g, Math.round(c.x), S.scr(c.y), c.dir, c.moving ? S.t : 0, S));
    },

    far(g, S) {
      const { W, H, zone } = S;
      g.clearRect(0, 0, W, H);
      if (zone.L <= 0) return;
      const ry = Math.round(S.sy);
      g.fillStyle = '#C79C74';
      g.fillRect(0, 0, zone.L, H);
      g.fillStyle = '#B98D66';
      for (let y = -(ry % 8); y < H; y += 8) g.fillRect(0, y + 6, zone.L, 1);
      const row0 = Math.floor(S.sy / 8) - 1;
      for (let row = row0; row < row0 + H / 8 + 3; row++) {
        const off = row % 2 ? 5 : 0;
        for (let x = 2 + off; x < zone.L - 8; x += 10) {
          if (hash(x, row) < 0.12) continue;
          g.drawImage(AGAVE.c, x, row * 8 - ry);
        }
      }
      if (catedralY !== null && zone.L > 46 && S.visible(catedralY, 80)) {
        J.catedral(g, Math.round(zone.L / 2), S.scr(catedralY), S);
      }
      if (minervaY !== null && zone.L > 40 && S.visible(minervaY, 60)) {
        const x = Math.round(zone.L / 2 - MINERVA.w / 2), y = S.scr(minervaY) - MINERVA.h;
        g.fillStyle = '#C9B3A2';
        g.fillRect(x - 6, y + MINERVA.h - 6, MINERVA.w + 12, 8);
        g.drawImage(MINERVA.c, x, y);
      }
    },

    npc(S, pick) {
      const roll = Math.random(), down = Math.random() < 0.6;
      const lanes = S.walkLanes();
      if (!lanes.length) return null;
      if (roll < 0.12) return { kind: 'mariachi', frames: mariachi(down), x: pick(lanes), speed: 0.25, dir: down ? 1 : -1, rate: 9 };
      if (roll < 0.45) return { kind: 'nala', frames: NALA, x: lanes[0], speed: 0.4, dir: 1, rate: 8 };
      return { kind: 'person', frames: person(pick(peoplePal), down), x: pick(lanes), speed: 0.3, dir: down ? 1 : -1, rate: 8 };
    },

    npcExtra(g, n, x, top, S) {
      if (n.kind !== 'mariachi' || S.reduce) return;
      const k = S.t % 60;
      if (k > 40) return;
      g.fillStyle = '#2B2734';
      const nx = Math.round(x + 5 + Math.sin(S.t * 0.1) * 2), ny = top - 4 - Math.floor(k / 6);
      NOTE.forEach((r, i) => { for (let j = 0; j < r.length; j++) if (r[j] === '#') g.fillRect(nx + j, ny + i, 1, 1); });
    },

    // la Minerva con sus reflectores de noche
    lights(S, hole, shine) {
      // foco y flama de la taquería
      if (taqueriaAt && S.visible(taqueriaAt.y, 60) && S.night > 0.15) {
        const x = taqueriaAt.x, b = S.scr(taqueriaAt.y);
        hole(x + 20, b - 26, 26, 0.85 * S.night);
        shine(x + 20, b - 32, 5, 0.9 * S.night);
        shine(x + 7, b - 22, 10, 0.5 * S.night, '255, 140, 60');
      }
      if (tejuinoAt && S.visible(tejuinoAt.y, 60) && S.night > 0.15) {
        const x = tejuinoAt.x, b = S.scr(tejuinoAt.y);
        hole(x + 17, b - 20, 22, 0.75 * S.night);
        shine(x + 17, b - 38, 6, 0.6 * S.night);
      }
      // faroles de la calandria
      if (!S.reduce) {
        const c = J.calandriaState(S, Date.now() / 33.3);
        if (S.visible(c.y, 30) && S.night > 0.35) {
          const b = S.scr(c.y), off = c.dir > 0 ? -21 : -12;
          for (const dx of [-7, 8]) { hole(c.x + dx, b + off, 7, 0.7 * S.night); shine(c.x + dx, b + off, 4, 0.6 * S.night); }
        }
      }
      if (minervaY === null || S.zone.L <= 40 || S.night < 0.2 || !S.visible(minervaY, 60)) return;
      const x = Math.round(S.zone.L / 2), y = S.scr(minervaY) - 16;
      hole(x, y, 26, 0.8 * S.night);
      shine(x, y, 18, 0.35 * S.night, '255, 236, 200');
    },

    // papel picado: de cada farol a la orilla, y cruzando la calle entre algunos
    overlay(g, S) {
      const { lamps, zone, W, t } = S;
      const string = (x0, x1, top, depth, seedN) => {
        const span = x1 - x0;
        g.fillStyle = '#2B2734';
        for (let x = x0; x < x1; x++) g.fillRect(x, top + Math.round(Math.sin(((x - x0) / span) * Math.PI) * depth), 1, 1);
        let n = 0;
        for (let x = x0 + 2; x < x1 - 2; x += 5, n++) {
          const sag = Math.round(Math.sin(((x - x0) / span) * Math.PI) * depth);
          const flutter = S.reduce ? 0 : Math.round(Math.sin(t * 0.12 + x * 0.7) * 0.6);
          g.fillStyle = PICADO[(n + seedN) % PICADO.length];
          g.fillRect(x, top + sag + 1, 3, 3 + flutter);
          g.fillStyle = 'rgba(0,0,0,0.18)';
          g.fillRect(x + 1, top + sag + 2, 1, 1);
        }
      };
      for (const l of lamps) {
        if (l.i % 2 || !S.visible(l.y, 80)) continue;
        string(S.pathX0 - 2, S.pathX1 + 2, S.scr(l.y) - S.T.lamp.on.h + 4, 6, l.i * 3);
      }
      for (const l of lamps) {
        if (!S.visible(l.y, 70)) continue;
        const top = S.scr(l.y) - S.T.lamp.on.h + 2;
        const ax = l.x + 7;
        const x0 = l.side === 'L' ? Math.max(0, zone.L) : ax;
        const x1 = l.side === 'L' ? ax : Math.min(W, zone.R + 6);
        const span = x1 - x0;
        if (span < 6) continue;
        g.fillStyle = '#2B2734';
        for (let x = x0; x < x1; x++) {
          const u = (x - x0) / span, sag = Math.round(Math.sin(u * Math.PI) * 3);
          g.fillRect(x, top + sag, 1, 1);
        }
        let n = 0;
        for (let x = x0 + 2; x < x1 - 2; x += 5, n++) {
          const u = (x - x0) / span, sag = Math.round(Math.sin(u * Math.PI) * 3);
          const flutter = S.reduce ? 0 : Math.round(Math.sin(t * 0.12 + x * 0.7) * 0.6);
          g.fillStyle = PICADO[(n + l.i) % PICADO.length];
          g.fillRect(x, top + sag + 1, 3, 3 + flutter);
          g.fillStyle = 'rgba(0,0,0,0.18)';
          g.fillRect(x + 1, top + sag + 2, 1, 1);
        }
      }
    }
  };
}
