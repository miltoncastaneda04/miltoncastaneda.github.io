/* Tema Gouda: ladrillo holandés, canal, fachadas con remates escalonados,
   faroles con canastas de flores, bicis recargadas y un patito. */

{
  const { sprite, canvas, line, hash, flip, person, peoplePal, PERSON, NALA } = window.MC;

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

  const PLANTER = sprite([
    '..F.f..P.f.F..',
    '.fFgPFgfFgfPf.',
    'gfgFgfgPFgfgFg',
    'wwwwwwwwwwwwww',
    'wWwwwwwwwwwwWw',
    'wWwwwwwwwwwwWw',
    '.WWWWWWWWWWWW.'
  ], { f: '#F0A8C0', F: '#E05A7A', P: '#F6E7A8', g: '#5E8A4E', w: '#A9805A', W: '#7C5A3D' });

  function makeBike(color) {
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
    return { c, w: 20, h: 13 };
  }

  const UMBRELLA = sprite(['..uuuuu..', '.uUuuuUu.', 'uuuuuuuuu', '....k....', '....k....'], { u: '#4E3D73', U: '#6A58A0', k: '#2B2734' });
  const cyclist = (pal) => [
    sprite([...PERSON(true).slice(0, 8), 'kkkkkkk', '...k...', '..kkk..', '...k...', '...k...'], pal),
    sprite([...PERSON(true).slice(0, 8), 'kkkkkkk', '...k...', '..kkk..', '...k...', '..k.k..'], pal)
  ];
  const DUCK = sprite(['.ww.', 'wwwo', 'www.', 'wwww', '.ww.'], { w: '#F4F1EA', o: '#E99A3A' });

  function tile() {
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
        for (let i = 0; i < 2; i++) {
          if ((bx + by) % 2 === 0) brick(bx * 8, by * 8 + i * 4, 7, 3);
          else brick(bx * 8 + i * 4, by * 8, 3, 7);
        }
      }
    }
    return c;
  }

  const FACADE_H = 66;
  const colors = ['#9C4F42', '#6E5180', '#56688A', '#B78D5E', '#7E3C3F', '#5F7563'];

  function facade(fw, idx) {
    const [c, g] = canvas(fw, FACADE_H);
    const base = colors[idx % colors.length];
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
    g.fillStyle = 'rgba(30, 18, 30, 0.12)';
    for (let y = 15; y < FACADE_H; y += 3) {
      g.fillRect(0, y, fw, 1);
      for (let x = (Math.floor(y / 3) % 2) * 3; x < fw; x += 6) g.fillRect(x, y + 1, 1, 2);
    }
    g.fillStyle = trim;
    for (let r = 0; r < 13; r++) {
      if (r === 0 || gable[r] !== gable[r - 1]) g.fillRect(mid - gable[r], r, gable[r] * 2, 1);
      g.fillRect(mid - gable[r], r, 1, 1);
      g.fillRect(mid + gable[r] - 1, r, 1, 1);
    }
    g.fillRect(0, 13, fw, 1);
    g.fillRect(0, 38, fw, 1);
    g.fillStyle = '#2B2734';
    g.fillRect(mid - 1, 3, 2, 1);
    g.fillRect(mid, 4, 1, 2);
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
        g.fillStyle = trim; g.fillRect(wx - 1, wy - 1, 9, 12);
        g.fillStyle = '#9FB0CA'; g.fillRect(wx, wy, 7, 10);
        g.fillStyle = '#C9D4E4'; g.fillRect(wx, wy, 2, 1); g.fillRect(wx, wy, 1, 2);
        g.fillStyle = trim; g.fillRect(wx + 3, wy, 1, 10); g.fillRect(wx, wy + 4, 7, 1);
        if (floor === 0) {
          g.fillStyle = '#3F6B55'; g.fillRect(wx - 3, wy - 1, 2, 12); g.fillRect(wx + 8, wy - 1, 2, 12);
          g.fillStyle = '#335744'; g.fillRect(wx - 3, wy + 5, 2, 1); g.fillRect(wx + 8, wy + 5, 2, 1);
        } else {
          g.fillStyle = '#7C5A3D'; g.fillRect(wx - 1, wy + 11, 9, 2);
          g.fillStyle = '#5E8A4E'; g.fillRect(wx - 1, wy + 10, 9, 1);
          g.fillStyle = idx % 2 ? '#E05A7A' : '#F0C24A';
          g.fillRect(wx, wy + 10, 1, 1); g.fillRect(wx + 3, wy + 10, 1, 1); g.fillRect(wx + 6, wy + 10, 1, 1);
        }
        wins.push({ x: wx, y: wy, w: 7, h: 10, cross: true, at: 0.3 + hash(idx, k * 7 + floor) * 0.6 });
      }
    }
    g.fillStyle = 'rgba(30, 18, 30, 0.25)';
    g.fillRect(0, FACADE_H - 1, fw, 1);
    return { c, wins };
  }

  let trees = [];
  let duck = null, duckNext = 20 * 30;

  /* ---------- la ciclista: vive en su ruta aunque no la veas ---------- */
  // Sale de su casa con la bici, rueda por la orilla, se para en un farol a tocar el timbre,
  // estaciona junto a otra puerta, entra, sale un rato después y regresa.
  const riderPal = { h: '#E8C987', s: '#F0CDB8', c: '#3E5C7A', C: '#C9364F', d: '#2F2D3B', k: '#2B2734' };
  const RIDE_DOWN = cyclist(riderPal);
  const RIDE_UP = [
    sprite([...PERSON(false).slice(0, 8), 'kkkkkkk', '...k...', '..kkk..', '...k...', '...k...'], riderPal),
    sprite([...PERSON(false).slice(0, 8), 'kkkkkkk', '...k...', '..kkk..', '...k...', '..k.k..'], riderPal)
  ];
  const WALKER = person(riderPal, true);
  const RIDER_BIKE = makeBike('#3F6B55');
  const RIDER_BIKE_L = flip(RIDER_BIKE);
  let ride = null;

  function rideLayout(S) {
    const FH = 66;
    const yA = FH + 64;
    const target = S.anchors.jobs[0] || S.anchors.exp || 600;
    const yB = Math.max(3, Math.round((target - 20) / FH)) * FH + 64;
    const lamp = S.lamps.find((l) => l.side === 'R' && l.y > yA + 40 && l.y < yB - 30);
    if (!ride || ride.yA !== yA || ride.yB !== yB) ride = { yA, yB, state: 'inA', timer: 4 * 30, u: 0, y: yA, rang: false };
    ride.stopY = lamp ? lamp.y + 6 : null;
  }

  function rideUpdate(S) {
    const r = ride;
    if (!r) return;
    const dist = Math.max(10, (S.zone.R + 7) - (S.pathX1 - 9));
    const step = 0.35 / dist;
    switch (r.state) {
      case 'inA': case 'inB':
        if (--r.timer <= 0) { r.state = r.state === 'inA' ? 'outA' : 'outB'; r.u = 0; }
        break;
      case 'outA': case 'outB':
        r.u += step;
        if (r.u >= 1) { r.u = 1; r.state = r.state === 'outA' ? 'down' : 'up'; r.rang = false; }
        break;
      case 'down': case 'up': {
        const dir = r.state === 'down' ? 1 : -1, end = dir > 0 ? r.yB : r.yA;
        if (r.stopY !== null && !r.rang && Math.abs(r.y - r.stopY) < 1) { r.state = 'ring'; r.timer = 60; r.ringDir = dir; if (S.visible(r.y, 10)) window.MC.sound?.sfx('bell'); break; }
        r.y += 0.9 * dir;
        if ((dir > 0 && r.y >= end) || (dir < 0 && r.y <= end)) { r.y = end; r.state = dir > 0 ? 'walkB' : 'walkA'; }
        break;
      }
      case 'ring':
        if (--r.timer <= 0) { r.rang = true; r.state = r.ringDir > 0 ? 'down' : 'up'; }
        break;
      case 'walkA': case 'walkB':
        r.u -= step;
        if (r.u <= 0) { r.u = 0; r.state = r.state === 'walkB' ? 'inB' : 'inA'; r.timer = (r.state === 'inB' ? 18 : 26) * 30; }
        break;
    }
  }

  function rideDraw(g, S, add) {
    const r = ride;
    if (!r) return;
    const doorX = S.zone.R + 7, laneX = S.pathX1 - 9;
    if (r.state === 'inB' && S.visible(r.yB, 30)) {
      add(r.yB - 2, () => g.drawImage(RIDER_BIKE.c, doorX + 6, S.scr(r.yB) - RIDER_BIKE.h - 2));
      return;
    }
    if (r.state === 'inA') return;
    if (!S.visible(r.y, 40)) return;
    const y = S.scr(r.y);
    add(r.y, () => {
      if (r.state === 'outA' || r.state === 'outB' || r.state === 'walkA' || r.state === 'walkB') {
        const x = Math.round(doorX + (laneX - doorX) * r.u);
        const leaving = r.state.startsWith('out');
        const fr = WALKER[Math.floor(S.t / 8) % 2];
        const bike = leaving ? RIDER_BIKE_L : RIDER_BIKE;
        const bx = leaving ? x - 20 : x + 4;
        g.drawImage(bike.c, bx, y - bike.h);
        window.MC.shadow(g, x - 3, y - 1, fr.w - 2);
        g.drawImage(fr.c, x - 4, y - fr.h);
        return;
      }
      const up = r.state === 'up' || (r.state === 'ring' && r.ringDir < 0);
      const frames = up ? RIDE_UP : RIDE_DOWN;
      const fr = r.state === 'ring' ? frames[0] : frames[Math.floor(S.t / 5) % 2];
      const x = laneX - Math.floor(fr.w / 2);
      window.MC.shadow(g, x + 1, y - 1, fr.w - 2);
      g.drawImage(fr.c, x, y - fr.h);
      if (r.state === 'ring' && !S.reduce && r.timer % 20 > 6) {
        g.fillStyle = '#F4C27A';
        g.fillRect(x + fr.w + 1, y - fr.h + 2, 1, 2); g.fillRect(x + fr.w + 3, y - fr.h + 1, 1, 3);
        g.fillRect(x - 2, y - fr.h + 2, 1, 2); g.fillRect(x - 4, y - fr.h + 1, 1, 3);
      }
    });
  }

  window.MC.themes.gouda = {
    id: 'gouda',
    label: 'Gouda',
    bg: '#DCD8E4',
    lamp: { off: sprite(LAMP_ROWS, lampPal(false)), on: sprite(LAMP_ROWS, lampPal(true)) },
    glass: { x: 7, y: 8 },
    planter: PLANTER,
    tile,
    walk: { tones: ['#DCD8E4', '#D7D2E0', '#E0DCE8'], joint: '#C6C0D2', speck: '#C0B9CC' },
    curb: { top: '#CFC8DA', edge: '#B4ACC2' },
    moss: '#7FA06A',
    midBg: '#A79DBA',
    litGlass: '#FFD27A',
    facade,
    inlay: { word: 'GOUDA', stone: '#CBA08F', lit: '#DDB5A4', shade: '#9E6D5F' },

    setup(S) {
      let seed = 11;
      const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
      trees = [];
      if (S.zone.L > 18) {
        for (let y = 20; y < S.worldH + 40; y += 44 + Math.floor(rand() * 30)) {
          trees.push({ x: 18 + Math.floor(rand() * Math.max(1, S.zone.L - 34)), y, r: 9 + Math.floor(rand() * 5) });
        }
      }
      const bikeColors = ['#3E5C7A', '#7A3E4E', '#3F6B55', '#2B2734'];
      const props = [];
      S.lamps.forEach((l, i) => {
        if (l.now || i % 3 !== 1) return;
        const b = makeBike(bikeColors[i % bikeColors.length]);
        props.push({ x: l.side === 'L' ? l.x - 17 : l.x + 11, y: l.y - 1, s: l.side === 'L' ? flip(b) : b });
      });
      rideLayout(S);
      return props;
    },

    things(g, S, add) { rideDraw(g, S, add); },

    far(g, S) {
      const { W, H, zone, t } = S;
      g.clearRect(0, 0, W, H);
      if (zone.L <= 0) return;
      const ry = Math.round(S.sy);
      g.fillStyle = '#A3BB8E';
      g.fillRect(0, 0, zone.L, H);
      g.fillStyle = '#97B182';
      for (let y = -(ry % 6); y < H; y += 6) for (let x = ((y + ry) / 6) % 2 ? 2 : 8; x < zone.L; x += 12) g.fillRect(x, y, 1, 1);
      if (zone.L > 40) {
        g.fillStyle = '#8199BA'; g.fillRect(0, 0, 13, H);
        g.fillStyle = '#90A8C8'; g.fillRect(1, 0, 10, H);
        g.fillStyle = '#B9C9DE';
        for (let y = -((ry * 0.5) % 9); y < H; y += 9) g.fillRect(2 + Math.round(Math.sin((y + S.sy + t * 0.4) * 0.2) * 2), Math.round(y), 4, 1);
        g.fillStyle = '#C3BCCE'; g.fillRect(13, 0, 2, H);
        g.fillStyle = '#A9A1B8'; g.fillRect(13, 0, 1, H);
      }
      for (const tr of trees) {
        if (!S.visible(tr.y, 40)) continue;
        const cx = tr.x, cy = S.scr(tr.y);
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
    },

    npc(S, pick) {
      const roll = Math.random(), down = Math.random() < 0.6, pal = pick(peoplePal);
      const lanes = S.walkLanes();
      if (!lanes.length) return null;
      if (roll < 0.22) return { kind: 'nala', frames: NALA, x: lanes[0], speed: 0.4, dir: 1, rate: 8 };
      return { kind: 'person', frames: person(pal, down), x: pick(lanes), speed: 0.3, dir: down ? 1 : -1, rate: 8, umbrella: Math.random() < 0.25 };
    },

    npcExtra(g, n, x, top) {
      if (n.umbrella) g.drawImage(UMBRELLA.c, Math.round(x - UMBRELLA.w / 2), top - 4);
    },

    // el faro de la bici de noche
    lights(S, hole, shine) {
      const r = ride;
      if (!r || S.night < 0.3 || !['down', 'up', 'ring'].includes(r.state) || !S.visible(r.y, 40)) return;
      const up = r.state === 'up' || (r.state === 'ring' && r.ringDir < 0);
      const x = S.pathX1 - 9, y = S.scr(r.y) + (up ? -20 : 3);
      hole(x, y + (up ? -6 : 6), 12, 0.6 * S.night);
      shine(x, y, 3, 0.8 * S.night, '255, 246, 214');
    },

    update(S) {
      if (!S.reduce) rideUpdate(S);
      if (S.reduce || S.zone.L <= 40) { duck = null; return; }
      if (!duck) { if (--duckNext <= 0) duck = { y: S.sy - 6 }; return; }
      duck.y += 0.12;
      if (S.scr(duck.y) > S.H + 10) { duck = null; duckNext = (35 + Math.random() * 30) * 30; }
    },

    near(g, S) {
      if (duck && S.zone.L > 40) g.drawImage(DUCK.c, 3, S.scr(duck.y));
    }
  };
}
