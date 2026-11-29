// The Lantern of Wenlow: music, ambience and sound effects, all synthesised (no audio files).
'use strict';
const SND = (() => {
  let ctx = null, master, musicBus, sfxBus, ambBus, revIn;
  let musicOn = localStorage.getItem('wenlow-music') !== 'off';
  let voicesOn = localStorage.getItem('wenlow-voices') !== 'off';
  let sfxOn = localStorage.getItem('wenlow-sound') !== 'off';
  let cur = null, wantTheme = null, ambNodes = [], ambTimers = [], wantAmb = [];

  // ---------- notes ----------
  const NAMES = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  function freq(n) {
    const m = /^([A-G])(#|b)?(\d)$/.exec(n); if (!m) return 0;
    const semi = NAMES[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (+m[3] + 1) * 12;
    return 440 * Math.pow(2, (semi - 69) / 12);
  }
  // "D4 . A4 - ..." -> [{f, len}|null per step]
  function parse(s) {
    const toks = s.replace(/\|/g, ' ').trim().split(/\s+/), out = [];
    for (let i = 0; i < toks.length; i++) {
      const t = toks[i];
      if (t === '.') { out.push(undefined); continue; }
      if (t === '-') { out.push(null); continue; }
      let len = 1; while (toks[i + len] === '.') len++;
      out.push({ f: freq(t), len });
    }
    return out;
  }

  // ---------- themes (original compositions) ----------
  const THEMES = {
    castle: { bpm: 92, bar: 8, inst: 'lute', vol: .16,
      mel: 'D4 . A4 . G4 F4 E4 F4 | G4 . A4 . C5 . A4 . | D5 . C5 A4 G4 . F4 G4 | A4 . . . - . . . | F4 . G4 A4 C5 . A4 G4 | F4 . E4 D4 E4 . C4 . | D4 . F4 E4 D4 . C4 A3 | D4 . . . - . . .',
      bass: 'D2 C2 Bb1 A1 F2 C2 G1 D2' },
    village: { bpm: 138, bar: 6, inst: 'lute', vol: .15,
      mel: 'G4 B4 D5 . B4 G4 | A4 C5 E5 . D5 C5 | B4 G4 B4 D5 C5 B4 | A4 . . F4 . . | G4 B4 D5 . G5 F5 | E5 C5 A4 . C5 E5 | D5 B4 G4 A4 F4 D4 | G4 . . - . .',
      bass: 'G2 C2 G2 D2 G2 C2 D2 G2' },
    forest: { bpm: 64, bar: 8, inst: 'harp', vol: .13, pad: true,
      mel: 'A3 . C4 . E4 . D4 C4 | B3 . . . E3 . . . | A3 . C4 . F4 . E4 D4 | E4 . . . . . . . | C4 . E4 . A4 . G4 E4 | F4 . E4 . D4 . C4 B3 | C4 . B3 . A3 . G#3 . | A3 . . . . . . .',
      bass: 'A1 E2 F1 E1 A1 D2 E1 A1' },
    moon: { bpm: 58, bar: 8, inst: 'bell', vol: .10, pad: true,
      mel: 'E5 . B4 . G5 . F#5 . | E5 . . . B4 . . . | D5 . A4 . C5 . B4 . | E5 . . . . . . . | G5 . F#5 . E5 . D5 . | B4 . . . A4 . . . | G4 . A4 . B4 . D5 . | E5 . . . . . . .',
      bass: 'E2 E2 D2 E2 C2 G1 C2 E2' },
    river: { bpm: 100, bar: 8, inst: 'harp', vol: .13,
      mel: 'C4 E4 G4 C5 B4 G4 E4 G4 | A4 C5 E5 D5 C5 A4 F4 A4 | G4 B4 D5 F5 E5 C5 A4 F4 | G4 . E4 . C4 . . . | F4 A4 C5 F5 E5 C5 B4 A4 | G4 E4 C4 E4 G4 . . . | F4 A4 D5 C5 B4 G4 F4 D4 | C4 . . . - . . .',
      bass: 'C2 F2 G2 C2 F2 C2 G1 C2' },
    mountain: { bpm: 76, bar: 8, inst: 'lute', vol: .14, pad: true,
      mel: 'D4 . F4 G4 A4 . . . | C5 . A4 G4 F4 . . . | Bb4 A4 G4 F4 E4 . D4 . | A3 . . . - . . . | D4 . F4 G4 A4 . D5 . | C5 . Bb4 A4 G4 . . . | F4 E4 D4 E4 F4 . E4 . | D4 . . . - . . .',
      bass: 'D2 F2 Bb1 A1 D2 C2 Bb1 D2' },
    tower: { bpm: 54, bar: 8, inst: 'bell', vol: .09, pad: true, dark: true,
      mel: 'B3 . . . . . C4 . | B3 . . . F#3 . . . | G3 . . . F#3 . . . | B2 . . . . . . . | D4 . . . C4 . . . | B3 . . . A#3 . . . | B3 . . . . . . . | - . . . . . . .',
      bass: 'B1 B1 G1 F#1 B1 F#1 B1 B1' },
    dawn: { bpm: 96, bar: 8, inst: 'harp', vol: .15,
      mel: 'D4 . F#4 . A4 . D5 . | C#5 . A4 . B4 . G4 . | A4 . F#4 . G4 . E4 . | F#4 . . . D4 . . . | G4 . B4 . D5 . G5 . | F#5 . D5 . E5 . C#5 . | D5 . A4 . B4 . C#5 . | D5 . . . . . . .',
      bass: 'D2 A1 D2 D2 G1 D2 A1 D2' },
    epic: { bpm: 132, bar: 6, inst: 'strings', vol: .065, ost: [0, 7, 12, 7, 0, 7], ostVol: .05, dv: .45, perc: 'T . . t . . T . . t . T',
      mel: 'D4 . . . . . | F4 . E4 . D4 . | C4 . . . . . | A3 . . . . . | Bb3 . . . C4 . | D4 . . . E4 . | F4 . . . E4 . | D4 . . . . . | A4 . . . . . | G4 . F4 . E4 . | F4 . . . D4 . | E4 . . . . . | D4 . F4 . A4 . | Bb4 . . . A4 . | G4 . E4 . C#4 . | D4 . . . . .',
      bass: 'D2 D2 C2 A1 Bb1 Bb1 F1 D2 D2 G1 Bb1 A1 D2 G1 A1 D2' },
    battle: { bpm: 164, bar: 8, inst: 'strings', vol: .07, ost: [0, 0, 12, 0, 0, 0, 7, 0], ostVol: .055, dv: .5, perc: 'K . H . S . H . K K H . S . H H',
      mel: 'E4 . G4 . B4 . A4 G4 | F#4 . . . D4 . . . | E4 . G4 . B4 . D5 C5 | B4 . . . . . . . | C5 . B4 . A4 . G4 . | F#4 . G4 . A4 . . . | B4 . A4 . G4 . F#4 . | E4 . . . . . . .',
      bass: 'E2 D2 E2 B1 C2 D2 B1 E2' },
    boss: { bpm: 172, bar: 8, inst: 'strings', vol: .07, ost: [0, 0, 12, 0, 1, 0, 12, 0], ostVol: .06, dv: .55, perc: 'K . H K S . H . K . H K S T S S',
      mel: 'B3 . . . D4 . C#4 . | B3 . . . F#3 . . . | G3 . A3 . B3 . D4 . | C#4 . . . . . . . | B3 . . . D4 . F#4 . | G4 . F#4 . E4 . D4 . | C#4 . D4 . E4 . A#3 . | B3 . . . . . . .',
      bass: 'B1 B1 G1 F#1 B1 E2 F#1 B1' },
  };
  for (const t of Object.values(THEMES)) { t.steps = parse(t.mel); t.bassN = t.bass.split(/\s+/).map(freq); t.percN = t.perc ? t.perc.replace(/\|/g, ' ').trim().split(/\s+/) : null; }

  // ---------- engine ----------
  function impulse(sec) {
    const len = ctx.sampleRate * sec, b = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
    return b;
  }
  let noiseBuf = null;
  function noise() {
    if (noiseBuf) return noiseBuf;
    const len = ctx.sampleRate * 3; noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    return noiseBuf;
  }
  function init() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
    master = ctx.createGain(); master.gain.value = .9; master.connect(ctx.destination);
    const comp = ctx.createDynamicsCompressor(); comp.connect(master);
    const rev = ctx.createConvolver(); rev.buffer = impulse(2.4); const revOut = ctx.createGain(); revOut.gain.value = .32; rev.connect(revOut).connect(comp);
    revIn = rev;
    musicBus = ctx.createGain(); musicBus.gain.value = musicOn ? 1 : 0; musicBus.connect(comp); musicBus.connect(rev);
    sfxBus = ctx.createGain(); sfxBus.gain.value = sfxOn ? 1 : 0; sfxBus.connect(comp);
    ambBus = ctx.createGain(); ambBus.gain.value = sfxOn ? 1 : 0; ambBus.connect(comp);
    setInterval(tick, 90);
    document.addEventListener('visibilitychange', () => { if (!ctx) return; document.hidden ? ctx.suspend() : ctx.resume(); });
    if (wantTheme) { const w = wantTheme; wantTheme = null; theme(w); }
    if (wantAmb.length) ambience(wantAmb);
  }

  function env(g, t, a, peak, dec) { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(.0006, t + a + dec); }
  function osc(type, f, t, stop, dest) { const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.connect(dest); o.start(t); o.stop(stop); return o; }
  function instNote(inst, f, t, dur, vol, out) {
    const g = ctx.createGain(); g.connect(out);
    if (inst === 'lute') {
      const fl = ctx.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.setValueAtTime(3200, t); fl.frequency.exponentialRampToValueAtTime(500, t + Math.min(1.2, dur + .3)); fl.connect(g);
      env(g, t, .006, vol, Math.min(1.4, dur + .4));
      osc('triangle', f, t, t + 2, fl); const g2 = ctx.createGain(); g2.gain.value = .22; g2.connect(fl); osc('sawtooth', f * 1.004, t, t + 2, g2);
    } else if (inst === 'harp') {
      env(g, t, .004, vol, Math.min(1.8, dur + .9));
      osc('triangle', f, t, t + 2.6, g); const g2 = ctx.createGain(); g2.gain.value = .18; g2.connect(g); osc('sine', f * 2, t, t + 2.6, g2);
    } else if (inst === 'strings') {
      const fl = ctx.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = 2000; fl.Q.value = .7; fl.connect(g);
      const hold = Math.max(.25, dur);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .09); g.gain.setValueAtTime(vol * .85, t + hold); g.gain.linearRampToValueAtTime(0, t + hold + .35);
      const vib = ctx.createOscillator(), vg = ctx.createGain(); vib.frequency.value = 5.2; vg.gain.value = f * .006; vib.connect(vg); vib.start(t); vib.stop(t + hold + .4);
      for (const d of [.997, 1.003]) { const o = osc('sawtooth', f * d, t, t + hold + .4, fl); vg.connect(o.frequency); }
      const g2 = ctx.createGain(); g2.gain.value = .5; g2.connect(fl); osc('triangle', f / 2, t, t + hold + .4, g2);
    } else if (inst === 'cello') {
      const fl = ctx.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.setValueAtTime(1100, t); fl.frequency.exponentialRampToValueAtTime(350, t + dur); fl.connect(g);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .015); g.gain.exponentialRampToValueAtTime(.0008, t + dur * .95);
      osc('sawtooth', f, t, t + dur, fl); osc('sawtooth', f * 1.004, t, t + dur, fl);
    } else { // bell
      env(g, t, .004, vol, 2.6);
      osc('sine', f, t, t + 3, g); const g2 = ctx.createGain(); g2.gain.value = .25; g2.connect(g); osc('sine', f * 2.76, t, t + 3, g2);
    }
  }
  function bassNote(f, t, dur, vol, out, pad, dark) {
    const g = ctx.createGain(); g.connect(out);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + (pad ? .6 : .05)); g.gain.setValueAtTime(vol, t + dur * .75); g.gain.linearRampToValueAtTime(0, t + dur);
    osc('sine', f, t, t + dur + .1, g);
    if (pad) {
      const fl = ctx.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = dark ? 420 : 700; fl.connect(g);
      const pg = ctx.createGain(); pg.gain.value = .35; pg.connect(fl);
      osc('sawtooth', f * 2, t, t + dur + .1, pg); osc('sawtooth', f * 3 * 1.003, t, t + dur + .1, pg);
      if (dark) osc('sawtooth', f * 2 * Math.pow(2, 1 / 12), t, t + dur + .1, pg);
    } else { const g2 = ctx.createGain(); g2.gain.value = .5; g2.connect(g); osc('triangle', f * 1.5, t, t + dur + .1, g2); }
  }
  function drum(k, t, root, out) {
    const g = ctx.createGain(); g.connect(out);
    if (k === 'K') { env(g, t, .002, .55, .22); const o = osc('sine', 130, t, t + .3, g); o.frequency.exponentialRampToValueAtTime(42, t + .14); }
    else if (k === 'S') { env(g, t, .002, .22, .14); const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1900; f.connect(g); const s = ctx.createBufferSource(); s.buffer = noise(); s.connect(f); s.start(t, Math.random(), .2); const g2 = ctx.createGain(); g2.connect(out); env(g2, t, .002, .18, .07); osc('triangle', 190, t, t + .1, g2); }
    else if (k === 'H') { env(g, t, .001, .06, .035); const f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 7000; f.connect(g); const s = ctx.createBufferSource(); s.buffer = noise(); s.connect(f); s.start(t, Math.random(), .06); }
    else if (k === 'T' || k === 't') { const fq = (k === 'T' ? root : root * 1.5); env(g, t, .004, .45, 1.1); const o = osc('sine', fq, t, t + 1.3, g); o.frequency.exponentialRampToValueAtTime(fq * .96, t + 1); const g2 = ctx.createGain(); g2.connect(out); env(g2, t, .002, .12, .08); const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 400; f.connect(g2); const s = ctx.createBufferSource(); s.buffer = noise(); s.connect(f); s.start(t, Math.random(), .1); }
  }
  function tick() {
    if (!ctx || !cur) return;
    const ahead = ctx.currentTime + .3;
    while (cur.t < ahead) {
      const th = cur.th, i = cur.step, ev = th.steps[i];
      if (ev) instNote(th.inst, ev.f, cur.t, ev.len * cur.sd, th.vol, cur.gain);
      const root = th.bassN[Math.floor(i / th.bar) % th.bassN.length];
      if (i % th.bar === 0 && root) bassNote(root, cur.t, th.bar * cur.sd, th.vol * (th.ost ? .35 : .55), cur.gain, th.pad, th.dark);
      if (th.ost && root) instNote('cello', root * 2 * Math.pow(2, th.ost[i % th.ost.length] / 12), cur.t, cur.sd * 1.1, th.ostVol, cur.gain);
      if (th.percN) { const k = th.percN[i % th.percN.length]; if (k !== '.') { if (!cur.dg) { cur.dg = ctx.createGain(); cur.dg.gain.value = th.dv || .5; cur.dg.connect(cur.gain); } drum(k, cur.t, root || 73, cur.dg); } }
      cur.step = (i + 1) % th.steps.length; cur.t += cur.sd;
    }
  }
  function theme(name) {
    if (!ctx) { wantTheme = name; return; }
    if (cur && cur.name === name) return;
    const now = ctx.currentTime;
    if (cur) { const old = cur.gain; old.gain.cancelScheduledValues(now); old.gain.setValueAtTime(old.gain.value, now); old.gain.linearRampToValueAtTime(0, now + 1.4); setTimeout(() => old.disconnect(), 4500); }
    if (!name || !THEMES[name]) { cur = null; return; }
    const th = THEMES[name], g = ctx.createGain(); g.connect(musicBus);
    g.gain.setValueAtTime(0, now); g.gain.linearRampToValueAtTime(1, now + 1.5);
    cur = { name, th, gain: g, step: 0, t: now + .15, sd: 60 / th.bpm / 2 };
  }

  // ---------- ambience ----------
  function noiseSrc(dest) { const s = ctx.createBufferSource(); s.buffer = noise(); s.loop = true; s.connect(dest); s.start(); ambNodes.push(s); return s; }
  function lfo(rate, depth, param) { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = rate; g.gain.value = depth; o.connect(g).connect(param); o.start(); ambNodes.push(o); }
  function every(min, max, fn) { let id; const loop = () => { id = setTimeout(() => { if (ctx && ctx.state === 'running') fn(); loop(); }, min + Math.random() * (max - min)); ambTimers.push(() => clearTimeout(id)); }; loop(); }
  function chirp(f0, f1, dur, vol, t = ctx.currentTime) { const g = ctx.createGain(); g.connect(ambBus); env(g, t, .01, vol, dur); const o = osc('sine', f0, t, t + dur + .05, g); o.frequency.exponentialRampToValueAtTime(f1, t + dur); }
  function ambience(kinds) {
    wantAmb = kinds || [];
    if (!ctx) return;
    const fadeOut = ambNodes, timers = ambTimers; ambNodes = []; ambTimers = [];
    timers.forEach(f => f());
    const holder = ctx.createGain(); holder.gain.value = 0; holder.connect(ambBus);
    holder.gain.linearRampToValueAtTime(1, ctx.currentTime + 1.5);
    if (fadeOut.length) { const prevHolder = ambHolder; if (prevHolder) { prevHolder.gain.setValueAtTime(prevHolder.gain.value, ctx.currentTime); prevHolder.gain.linearRampToValueAtTime(0, ctx.currentTime + 1); } setTimeout(() => fadeOut.forEach(n => { try { n.stop(); } catch (e) { } }), 1300); }
    ambHolder = holder;
    for (const k of wantAmb) {
      if (k === 'water' || k === 'stream') {
        const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = k === 'water' ? 700 : 1400; f.Q.value = .6;
        const g = ctx.createGain(); g.gain.value = k === 'water' ? .09 : .035; f.connect(g).connect(holder); noiseSrc(f); lfo(.17, 220, f.frequency);
      }
      if (k === 'wind' || k === 'gale') {
        const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = k === 'gale' ? 700 : 420;
        const g = ctx.createGain(); g.gain.value = k === 'gale' ? .09 : .05; f.connect(g).connect(holder); noiseSrc(f); lfo(.09, .035, g.gain); lfo(.13, 180, f.frequency);
      }
      if (k === 'fire') {
        const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900; const g = ctx.createGain(); g.gain.value = .025; f.connect(g).connect(holder); noiseSrc(f);
        every(160, 620, () => { const t = ctx.currentTime, gg = ctx.createGain(); gg.connect(holder); env(gg, t, .001, .05 + Math.random() * .07, .03); const s = ctx.createBufferSource(); s.buffer = noise(); const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 2000; s.connect(hp).connect(gg); s.start(t, Math.random() * 2, .05); });
      }
      if (k === 'candles') {
        const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 300; const g = ctx.createGain(); g.gain.value = .012; f.connect(g).connect(holder); noiseSrc(f);
        every(2500, 6000, () => { const t = ctx.currentTime, gg = ctx.createGain(); gg.connect(holder); env(gg, t, .001, .02, .025); const s = ctx.createBufferSource(); s.buffer = noise(); const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 2500; s.connect(hp).connect(gg); s.start(t, Math.random() * 2, .04); });
      }
      if (k === 'murmur') {
        const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 450; f.Q.value = 1.4; const g = ctx.createGain(); g.gain.value = .05; f.connect(g).connect(holder); noiseSrc(f); lfo(2.3, .025, g.gain); lfo(.7, 120, f.frequency);
        every(2500, 6000, () => chirp(240 + Math.random() * 80, 200, .25, .02));
      }
      if (k === 'birds') every(900, 3200, () => { const t = ctx.currentTime, n = 2 + Math.floor(Math.random() * 4), b = 2600 + Math.random() * 1400; for (let i = 0; i < n; i++) chirp(b, b * (1.15 + Math.random() * .3), .07, .025, t + i * .11); });
      if (k === 'crickets') every(400, 1100, () => { const t = ctx.currentTime; for (let i = 0; i < 3; i++) chirp(4700, 4600, .035, .012, t + i * .06); });
      if (k === 'owl') every(7000, 14000, () => { const t = ctx.currentTime; chirp(410, 360, .35, .05, t); chirp(400, 340, .6, .045, t + .5); });
      if (k === 'anvil') every(1200, 1200, () => { sfx('clank'); });
    }
  }
  let ambHolder = null;

  // ---------- effects ----------
  function tone(f, dur, type = 'square', vol = .06, slide = 0, t0 = 0) {
    if (!ctx) return; const t = ctx.currentTime + t0, g = ctx.createGain(); g.connect(sfxBus); env(g, t, .005, vol, dur);
    const o = osc(type, f, t, t + dur + .05, g); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f + slide), t + dur);
  }
  function hiss(dur, vol, fq = 1200, t0 = 0) {
    if (!ctx) return; const t = ctx.currentTime + t0, g = ctx.createGain(); g.connect(sfxBus); env(g, t, .01, vol, dur);
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = fq; const s = ctx.createBufferSource(); s.buffer = noise(); s.connect(f).connect(g); s.start(t, Math.random(), dur + .1);
  }
  function sfx(k) {
    if (!ctx) return;
    switch (k) {
      case 'tap': tone(880, .04, 'triangle', .03); break;
      case 'step': hiss(.05, .03, 500); break;
      case 'get': tone(660, .1, 'triangle', .07); tone(990, .16, 'triangle', .07, 0, .09); tone(1320, .25, 'triangle', .05, 0, .18); break;
      case 'chime': tone(784, .15, 'sine', .06); tone(1175, .3, 'sine', .05, 0, .1); break;
      case 'page': hiss(.25, .05, 3000); tone(520, .2, 'sine', .03, 200, .05); break;
      case 'block': tone(1500, .18, 'square', .04, -700); hiss(.08, .05, 4000); break;
      case 'hurt': tone(160, .3, 'sawtooth', .08, -90); hiss(.15, .06, 600); break;
      case 'hit': tone(300, .14, 'square', .07, -180); hiss(.1, .07, 1500); break;
      case 'warn': tone(980, .07, 'square', .035); break;
      case 'clank': tone(1800, .25, 'square', .018, -200); tone(2700, .18, 'sine', .015); break;
      case 'door': tone(110, .25, 'triangle', .06, -30); hiss(.2, .03, 400); break;
      case 'whoosh': hiss(1.2, .12, 500); tone(90, 1.4, 'sawtooth', .04, -40); break;
      case 'flare': hiss(.5, .08, 2500); tone(523, .4, 'sine', .06); tone(784, .6, 'sine', .05, 0, .15); tone(1046, 1.2, 'sine', .05, 0, .3); break;
      case 'win': [523, 659, 784, 1046].forEach((n, i) => tone(n, .3, 'triangle', .07, 0, i * .13)); break;
      case 'thud': tone(70, .45, 'sine', .18, -30); hiss(.25, .08, 300); tone(1600, .5, 'triangle', .02, -400, .25); break;
      case 'fail': tone(300, .2, 'triangle', .05, -80); tone(220, .35, 'triangle', .05, -60, .18); break;
    }
  }
  // Talking "voice": a soft blip, pitched per character
  function blip(pitch, kind) {
    if (!ctx || !sfxOn || !voicesOn) return;
    const f = pitch * (0.9 + Math.random() * .25), t = ctx.currentTime, g = ctx.createGain(); g.connect(sfxBus);
    env(g, t, .004, kind === 'growl' ? .022 : .013, .045);
    osc(kind === 'growl' ? 'sawtooth' : 'triangle', f, t, t + .08, g);
  }

  return {
    init, theme, ambience, sfx, blip,
    get musicOn() { return musicOn; }, get voicesOn() { return voicesOn; },
    setVoices(v) { voicesOn = v; localStorage.setItem('wenlow-voices', v ? 'on' : 'off'); }, get sfxOn() { return sfxOn; },
    setMusic(v) { musicOn = v; localStorage.setItem('wenlow-music', v ? 'on' : 'off'); if (musicBus) musicBus.gain.setTargetAtTime(v ? 1 : 0, ctx.currentTime, .2); },
    setSfx(v) { sfxOn = v; localStorage.setItem('wenlow-sound', v ? 'on' : 'off'); if (sfxBus) { sfxBus.gain.setTargetAtTime(v ? 1 : 0, ctx.currentTime, .1); ambBus.gain.setTargetAtTime(v ? 1 : 0, ctx.currentTime, .2); } },
  };
})();
