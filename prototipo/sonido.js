/* Sonido en chiptune, apagado hasta que alguien lo prenda.
   Dos piezas originales: un son en 6/8 con trompetas en terceras y guitarrón,
   y un vals de organillo en 3/4. Más efectos: timbre de bici, el pajarito del
   semáforo, monedas, palomas, el carillón y los pasos. */

{
  const MC = window.MC;
  let ctx = null, master = null, musicBus = null, sfxBus = null, noiseBuf = null;
  let on = false;
  try { on = localStorage.getItem('mc-sonido') === '1'; } catch (e) { /* sin almacenamiento */ }

  const freq = (n) => 440 * Math.pow(2, (n - 69) / 12);
  const NOTE = (s) => {
    const m = /^([A-G])(#|b)?(\d)$/.exec(s);
    const base = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
    return (+m[3] + 1) * 12 + base;
  };

  function init() {
    if (ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = 0.22; master.connect(ctx.destination);
    musicBus = ctx.createGain(); musicBus.gain.value = 0; musicBus.connect(master);
    sfxBus = ctx.createGain(); sfxBus.gain.value = 0.9; sfxBus.connect(master);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 0.5, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }

  function tone(bus, type, f, t, dur, vol, opts = {}) {
    const o = ctx.createOscillator(), gn = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (opts.to) o.frequency.exponentialRampToValueAtTime(opts.to, t + (opts.glide || dur));
    if (opts.vib) {
      const l = ctx.createOscillator(), lg = ctx.createGain();
      l.frequency.value = opts.vib; lg.gain.value = f * 0.012;
      l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + dur + 0.05);
    }
    const a = opts.attack || 0.005, rel = opts.release || dur * 0.6;
    gn.gain.setValueAtTime(0, t);
    gn.gain.linearRampToValueAtTime(vol, t + a);
    gn.gain.setValueAtTime(vol, t + Math.max(a, dur - rel));
    gn.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(gn); gn.connect(bus);
    o.start(t); o.stop(t + dur + 0.02);
  }

  function noise(bus, t, dur, vol, hp = 1000) {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), gn = ctx.createGain();
    s.buffer = noiseBuf; f.type = 'highpass'; f.frequency.value = hp;
    gn.gain.setValueAtTime(vol, t); gn.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(gn); gn.connect(bus);
    s.start(t); s.stop(t + dur + 0.02);
  }

  function bell(f, t, vol = 0.18, dur = 1.6) {
    tone(sfxBus, 'sine', f, t, dur, vol, { attack: 0.002, release: dur * 0.95 });
    tone(sfxBus, 'sine', f * 2.76, t, dur * 0.5, vol * 0.35, { attack: 0.002, release: dur * 0.45 });
    tone(sfxBus, 'sine', f * 5.4, t, dur * 0.25, vol * 0.15, { attack: 0.002, release: dur * 0.2 });
  }

  /* ---------- las dos piezas ---------- */

  // escala de re mayor para bajar la segunda trompeta una tercera
  const D_MAJOR = [2, 4, 6, 7, 9, 11, 1];
  const thirdBelow = (n) => {
    const pc = ((n % 12) + 12) % 12;
    const i = D_MAJOR.indexOf(pc);
    if (i < 0) return n - 3;
    const target = D_MAJOR[(i + 5) % 7];
    let d = pc - target; if (d <= 0) d += 12;
    return n - d;
  };

  const SON = {
    unit: 0.165, bar: 6,
    lead: [
      ['A4', 1], ['D5', 2], ['F#5', 1], ['E5', 1], ['D5', 1],
      ['C#5', 2], ['E5', 1], ['A5', 3],
      ['G5', 1], ['F#5', 1], ['E5', 1], ['D5', 1], ['E5', 1], ['F#5', 1],
      ['E5', 3], ['A4', 3],
      ['A4', 1], ['D5', 2], ['F#5', 1], ['A5', 1], ['F#5', 1],
      ['G5', 2], ['B5', 1], ['A5', 3],
      ['F#5', 1], ['E5', 1], ['D5', 1], ['C#5', 1], ['E5', 1], ['C#5', 1],
      ['D5', 3], [null, 3]
    ],
    chords: [['D3', 'A2'], ['A2', 'E2'], ['G2', 'D2'], ['A2', 'E2'], ['D3', 'A2'], ['G2', 'D2'], ['A2', 'E2'], ['D3', 'A2']],
    triads: [['D4', 'F#4', 'A4'], ['C#4', 'E4', 'A4'], ['B3', 'D4', 'G4'], ['C#4', 'E4', 'A4'], ['D4', 'F#4', 'A4'], ['B3', 'D4', 'G4'], ['C#4', 'E4', 'G4'], ['D4', 'F#4', 'A4']]
  };

  const VALS = {
    unit: 0.29, bar: 3,
    lead: [
      ['C5', 1], ['F5', 1], ['A5', 1],
      ['C6', 2], ['A5', 1],
      ['G5', 1], ['A5', 1], ['Bb5', 1],
      ['A5', 2], ['F5', 1],
      ['E5', 1], ['G5', 1], ['C6', 1],
      ['Bb5', 2], ['G5', 1],
      ['A5', 1], ['G5', 1], ['E5', 1],
      ['F5', 3]
    ],
    chords: [['F2'], ['F2'], ['C2'], ['F2'], ['C2'], ['C2'], ['C2'], ['F2']],
    triads: [['F3', 'A3', 'C4'], ['F3', 'A3', 'C4'], ['E3', 'G3', 'Bb3'], ['F3', 'A3', 'C4'], ['E3', 'G3', 'C4'], ['E3', 'G3', 'Bb3'], ['E3', 'G3', 'Bb3'], ['F3', 'A3', 'C4']]
  };

  let song = null, songName = null, nextTime = 0, step = 0, leadIdx = 0, leadLeft = 0, timer = null;

  function scheduleSong() {
    if (!ctx || !song) return;
    const ahead = ctx.currentTime + 0.25;
    while (nextTime < ahead) {
      const s = song, u = s.unit;
      const bar = Math.floor(step / s.bar) % s.chords.length, beat = step % s.bar;
      // melodía
      if (leadLeft <= 0) {
        const [n, len] = s.lead[leadIdx % s.lead.length];
        leadIdx++; leadLeft = len;
        if (n) {
          const m = NOTE(n), dur = u * len * 0.92;
          if (songName === 'mariachi') {
            tone(musicBus, 'square', freq(m), nextTime, dur, 0.09, { vib: 5.5, attack: 0.02 });
            tone(musicBus, 'square', freq(thirdBelow(m)), nextTime, dur, 0.06, { vib: 5.2, attack: 0.02 });
          } else {
            tone(musicBus, 'square', freq(m), nextTime, dur, 0.07, { vib: 6, attack: 0.01 });
            tone(musicBus, 'triangle', freq(m - 12), nextTime, dur, 0.08, { attack: 0.01 });
          }
        }
      }
      leadLeft--;
      // acompañamiento
      if (songName === 'mariachi') {
        const [r, f] = s.chords[bar];
        if (beat === 0) tone(musicBus, 'triangle', freq(NOTE(r) - 12), nextTime, u * 2.5, 0.22);
        if (beat === 3) tone(musicBus, 'triangle', freq(NOTE(f) - 12), nextTime, u * 2.5, 0.2);
        if (beat !== 0 && beat !== 3) {
          for (const n of s.triads[bar]) tone(musicBus, 'square', freq(NOTE(n)), nextTime, u * 0.45, 0.022);
          noise(musicBus, nextTime, 0.04, 0.03, 3000);
        }
      } else {
        if (beat === 0) tone(musicBus, 'triangle', freq(NOTE(s.chords[bar][0])), nextTime, u * 0.9, 0.24);
        else for (const n of s.triads[bar]) tone(musicBus, 'square', freq(NOTE(n)), nextTime, u * 0.5, 0.025);
      }
      nextTime += u; step++;
    }
  }

  function music(name, vol = 1) {
    if (!on || !ctx) { if (musicBus && ctx) musicBus.gain.setTargetAtTime(0, ctx.currentTime, 0.3); return; }
    if (!name) { musicBus.gain.setTargetAtTime(0, ctx.currentTime, 0.4); return; }
    if (name !== songName) {
      songName = name; song = name === 'mariachi' ? SON : VALS;
      step = 0; leadIdx = 0; leadLeft = 0; nextTime = ctx.currentTime + 0.1;
    }
    musicBus.gain.setTargetAtTime(Math.max(0, Math.min(1, vol)) * 0.9, ctx.currentTime, 0.25);
    if (!timer) timer = setInterval(scheduleSong, 90);
  }

  /* ---------- efectos ---------- */

  let lastStep = 0;
  function sfx(name) {
    if (!on || !ctx) return;
    const t = ctx.currentTime;
    switch (name) {
      case 'blip': tone(sfxBus, 'square', 990, t, 0.05, 0.05); break;
      case 'found': ['C6', 'E6', 'G6'].forEach((n, i) => tone(sfxBus, 'square', freq(NOTE(n)), t + i * 0.07, 0.12, 0.07)); break;
      case 'step': if (t - lastStep > 0.2) { lastStep = t; noise(sfxBus, t, 0.03, 0.05, 2500); } break;
      case 'coin': tone(sfxBus, 'square', 1318, t, 0.08, 0.06); tone(sfxBus, 'square', 1760, t + 0.08, 0.25, 0.06); noise(sfxBus, t + 0.3, 0.25, 0.05, 600); break;
      case 'bell': for (let i = 0; i < 2; i++) { tone(sfxBus, 'sine', 2600, t + i * 0.13, 0.25, 0.08); tone(sfxBus, 'sine', 3350, t + i * 0.13, 0.2, 0.05); } break;
      // el pajarito de los semáforos peatonales
      case 'chirp': for (let i = 0; i < 3; i++) tone(sfxBus, 'sine', 2100, t + i * 0.14, 0.08, 0.06, { to: 3300, glide: 0.07 }); break;
      case 'hit': noise(sfxBus, t, 0.12, 0.12, 300); tone(sfxBus, 'triangle', 140, t, 0.12, 0.12, { to: 70 }); break;
      case 'quack': for (let i = 0; i < 2; i++) tone(sfxBus, 'sawtooth', 420, t + i * 0.16, 0.12, 0.05, { to: 240 }); break;
      case 'meow': tone(sfxBus, 'triangle', 620, t, 0.35, 0.07, { to: 880, glide: 0.15 }); break;
      case 'flap': for (let i = 0; i < 4; i++) noise(sfxBus, t + i * 0.06, 0.05, 0.06, 1500); break;
      case 'grito': ['A4', 'D5', 'F#5', 'A5'].forEach((n, i) => tone(sfxBus, 'square', freq(NOTE(n)), t + i * 0.09, i === 3 ? 0.5 : 0.1, 0.06, { vib: 6 })); break;
      case 'carillon': ['F5', 'A5', 'G5', 'C5', 'C5', 'G5', 'A5', 'F5'].forEach((n, i) => bell(freq(NOTE(n)), t + i * 0.42 + (i > 3 ? 0.4 : 0))); break;
    }
  }

  function setOn(v) {
    on = v;
    try { localStorage.setItem('mc-sonido', v ? '1' : '0'); } catch (e) { /* nada */ }
    if (on) { init(); if (ctx && ctx.state === 'suspended') ctx.resume(); }
    else if (ctx) musicBus.gain.setTargetAtTime(0, ctx.currentTime, 0.15);
    const b = document.getElementById('sound');
    if (b) {
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.setAttribute('aria-label', on ? 'Sonido encendido' : 'Sonido apagado');
      b.title = on ? 'Apagar sonido' : 'Prender sonido';
    }
  }

  MC.sound = {
    get on() { return on; },
    unlock() { if (on) { init(); if (ctx && ctx.state === 'suspended') ctx.resume(); } },
    toggle() { setOn(!on); if (on) sfx('found'); },
    music, sfx
  };

  const b = document.getElementById('sound');
  if (b) { b.addEventListener('click', () => MC.sound.toggle()); setOn(on); }
  // el navegador pide un gesto antes de sonar
  addEventListener('pointerdown', () => MC.sound.unlock(), { once: true });
  addEventListener('keydown', () => MC.sound.unlock(), { once: true });
}
