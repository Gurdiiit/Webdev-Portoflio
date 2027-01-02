// The sound of the film. WebAudio only, no dependencies.
//
// Three files of short takes and loops (made by ../audio/build.py) are played, bent and mixed here by what happens
// on the screen. Two rooms (the dock, the bay) are worked out at start and cost no download. The visitor's steps
// play a dhol; from the fifth step on a pattern grows round them, in their own tempo.
//
// Nothing in here may ever stop the film: no file, no AudioContext, no gesture simply means no sound.

import { createEnding } from './ending.js';

/* made by audio/build.py: [start, length, 1 if it is a loop], in seconds */
const FILES = {
  first: {key:[0.25,0.050125],relay0:[0.360125,0.116292],relay1:[0.536417,0.118896],relay2:[0.715313,0.110854],thunk0:[0.886167,0.977563],thunk1:[1.923729,0.9955],thunk2:[2.979229,1.004875],thunkBig:[4.044104,1.532896],off0:[5.637,1.193104],off1:[6.890104,1.173125],toneLo:[8.203229,4.0,1],toneHi:[12.423229,4.0,1],hum:[16.643229,2.0,1],city:[18.863229,9.0,1],hammer0:[28.003229,0.871188],hammer1:[28.934417,0.841063],hammer2:[29.835479,0.848958],plank:[30.744438,0.62],dog:[31.424437,1.112354]},
  rest: {pourBody:[0.33,8.0,1],pourGrain:[8.55,7.0,1],groan:[15.69,1.9],crack:[17.65,1.135896],jets:[18.925896,4.0,1],roar:[23.145896,8.5,1],slam:[31.785896,3.296146],under:[35.222042,8.0,1],moan:[43.362042,8.943542],gulp0:[52.365583,0.764938],gulp1:[53.190521,1.30675],gulp2:[54.557271,0.750104],surface:[55.367375,2.800167],laps:[58.307542,14.0,1],train:[72.447542,5.060333],dagga0:[77.567875,0.655708],dagga1:[78.283583,0.657354],dagga2:[79.000938,0.650708],dagga3:[79.711646,0.652083],dagga4:[80.423729,0.658083],dagga5:[81.141813,0.655292],daggaS0:[81.857104,0.677542],daggaS1:[82.594646,0.665312],daggaS2:[83.319958,0.679271],daggaS3:[84.059229,0.664625],tilli0:[84.783854,0.303333],tilli1:[85.147188,0.306812],tilli2:[85.514,0.293229],tilli3:[85.867229,0.305729],tilli4:[86.232958,0.299],tilli5:[86.591958,0.3045],tilliS0:[86.956458,0.291],tilliS1:[87.307458,0.285333],tilliS2:[87.652792,0.298312],tilliS3:[88.011104,0.291896],tap0:[88.363,0.277333],tap1:[88.700333,0.279],tap2:[89.039333,0.275479],tap3:[89.374813,0.271271],tap4:[89.706083,0.276833],boot0:[90.042917,0.254292],boot1:[90.357208,0.236375],boot2:[90.653583,0.240979],boot3:[90.954562,0.260188],boot4:[91.27475,0.253708],rope0:[91.588458,0.72],rope1:[92.368458,0.718042],rope2:[93.1465,0.715375],rope3:[93.921875,0.7165],rope4:[94.698375,0.719708],fibre0:[95.478083,0.048292],fibre1:[95.586375,0.048688],fibre2:[95.695063,0.048292],fibre3:[95.803354,0.048958],tumbiD:[95.912312,0.8],tumbiF:[96.772312,0.8],tumbiA:[97.632312,0.8],tumbiC:[98.492312,0.8],bassD:[99.352312,0.62],chimta0:[100.032313,0.11125],chimta1:[100.203563,0.110771],chimta2:[100.374333,0.105958],chimta3:[100.540292,0.106292],clap0:[100.706583,0.065229],clap1:[100.831812,0.071188],smear:[101.043,8.0,1],ropeCrack:[109.183,3.092042],seat:[112.335042,0.583063],drop0:[112.978104,0.267208],drop1:[113.305312,0.267437],drop2:[113.63275,0.267313],drop3:[113.960063,0.26775],falls:[114.367812,8.0,1],swell:[122.587812,6.0,1],platesFew:[128.807813,5.0,1],platesMany:[134.027813,5.0,1],air:[139.247813,9.0,1],sparrow0:[148.387812,0.424875],sparrow1:[148.872688,0.234542],sparrow2:[149.167229,0.442458],sparrow3:[149.669688,0.316208],sparrow4:[150.045896,0.448708],sparrow5:[150.554604,0.407875],koel0:[151.022479,1.137083],koel1:[152.219562,1.151708],koel2:[153.431271,1.177687],scooter:[154.668958,1.356062],cooker:[156.085021,3.559146],glass:[159.704167,0.4095],cup:[160.173667,0.388979],phrase0:[160.622646,5.135208],phrase1:[165.817854,4.319479],phrase2:[170.197333,5.128312]},
  wide: {clunk:[0.25,8.452896],sun:[8.762896,20.185437]},
};
const ROOMS = {
  dock: {dur:4.8,taps:[[0.0365,0.312,0.5],[0.0813,0.333,0.71],[0.1124,0.471,0.67],[0.1517,0.857,0.4],[0.1792,0.589,0.38],[0.1981,0.793,-0.82],[0.2141,0.619,0.56],[0.2236,0.549,-0.79],[0.2391,0.429,0.54],[0.3068,0.541,-0.87],[0.3102,0.538,-0.69],[0.3287,0.378,-0.85],[0.3319,0.376,-0.67],[0.4044,0.382,-0.77],[0.4238,0.269,-0.75],[0.4805,0.547,0.26],[0.4983,0.386,0.25],[0.5216,0.404,0.38],[0.5386,0.278,0.37],[0.589,0.337,-0.5],[0.6049,0.232,-0.5],[0.6499,0.283,0.22],[0.6594,0.22,-0.59],[0.665,0.195,0.21],[0.6743,0.152,-0.58],[0.6848,0.204,0.32],[0.7363,0.235,0.95],[0.7428,0.187,-0.44],[0.7503,0.167,0.94],[0.8003,0.178,0.9],[0.8044,0.142,-0.52],[0.859,0.17,0.96],[0.9855,0.155,0.78],[1.0052,0.153,-0.97]],t60:5.6,early:1.0,tail:0.8,onset:0.34,f0:6500,f1:520,spread:0.004},
  bay: {dur:3.4,taps:[[0.006,0.5,-0.4],[0.013,0.42,0.5],[0.021,0.3,-0.7],[0.034,0.2,0.6],[0.306,0.42,-0.25],[0.319,0.3,0.35],[0.347,0.2,-0.6],[0.64,0.12,0.5]],t60:3.4,early:0.9,tail:0.34,onset:0.3,f0:5200,f1:480,spread:0.005},
};
/* end made */

const RATE = 48000;
const CRACK_AFTER = 1.5;   // gate(): the steel groans this long before it breaks
const LIMIT_GAIN = 0.7415; // what the limiter adds by itself (measured), taken out again

// ---------------------------------------------------------------- levels, in one place
const G = {
  master: 1.0,
  city: 0.085, air: 0.10, hum: 0.026, tone: 0.036,
  relay: 0.50, thunk: 0.6, hammer: 0.34, plank: 0.16, key: 0.14, dog: 0.05, off: 0.34,
  pourBody: 0.62, pourGrain: 0.6, glow: 1.0,
  clunk: 0.85, groan: 0.60, crack: 1.25, jets: 0.62, roar: 0.92, slam: 0.95,
  under: 0.36, moan: 0.66, gulp: 0.24, surface: 0.62, laps: 0.16, train: 0.085,
  dagga: 1.05, tilli: 0.92, tap: 0.30, boot: 0.22, rope: 0.17, tumbi: 0.4, bass: 0.34, chimta: 0.24, clap: 0.20, glide: 0.24,
  smear: 0.34, heart: 0.95, fibre: 0.10, drop: 0.12, ropeCrack: 0.95, seat: 0.50,
  falls: 0.44, swell: 0.62, plates: 0.62,
  sun: 1.12, sparrow: 0.06, koel: 0.1, scooter: 0.035, cooker: 0.04, glass: 0.035, cup: 0.20, phrase: 0.14,
};

// six lamps, one chord: D A C G B F#. The third comes last, and it is the one that makes it morning
const LAMPS = [
  ['toneLo', 73.42 / 110, 1.25, 0.0], ['toneLo', 1, 1.0, -0.5], ['toneHi', 261.63 / 369.99, 0.62, 0.5],
  ['toneLo', 196 / 110, 0.78, -0.3], ['toneHi', 493.88 / 369.99, 0.42, 0.7], ['toneHi', 1, 0.60, -0.1],
];

// the night riff for the pull, in the raga of daybreak: eight steps, [place inside the step, note]
const N = { D: ['tumbiD', 1], Eb: ['tumbiD', 1.05946], F: ['tumbiF', 1], G: ['tumbiF', 1.05946], A: ['tumbiA', 1], C: ['tumbiC', 1] };
const RIFF = [
  [[0, 'D'], [0.61, 'D']], [[0, 'F']], [[0, 'G'], [0.61, 'F']], [[0, 'Eb'], [0.61, 'D']],
  [[0, 'D'], [0.61, 'D']], [[0, 'A']], [[0, 'C'], [0.61, 'A']], [[0, 'G'], [0.305, 'F'], [0.61, 'Eb']],
];
// Dha Na Na Na Na Dha Dha Na: where the low skin speaks by itself, per beat of four: [on the beat, on the swung 'and']
const DHA = [[1, 0], [0, 0], [0, 1], [1, 0]];
const SWING = [0, 0.305, 0.61, 0.815];

const ORDER = ['door', 'lights', 'pour', 'ship', 'pull', 'hold', 'rise', 'morning'];

const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
const ease = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const num = (x, d = 0) => (Number.isFinite(x) ? x : d);

function random(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// A room as an impulse response: early echoes as small bursts, a noise tail, darker with time. Same recipe as audio/space.py.
function makeRoom(r, seed, RATE) {
  const rnd = random(seed), n = Math.round(r.dur * RATE), out = [];
  const noise = () => (rnd() + rnd() + rnd() - 1.5) * 2;
  for (let ch = 0; ch < 2; ch++) {
    const x = new Float32Array(n);
    for (const [a, g, p] of r.taps) {
      const w = Math.round(r.spread * (0.5 + 2.2 * a) * RATE), i0 = Math.round(a * RATE);
      if (i0 + w >= n) continue;
      const side = Math.sqrt(0.5 * (1 + (ch ? p : -p) * 0.8));
      let e = 0;
      const b = new Float32Array(w);
      for (let i = 0; i < w; i++) { b[i] = noise() * Math.exp(-i / (w * 0.28)); e += b[i] * b[i]; }
      const k = (r.early * g * side) / Math.sqrt(e);
      for (let i = 0; i < w; i++) x[i0 + i] += k * b[i];
    }
    const k0 = r.tail / Math.sqrt(RATE * 0.1);
    let y1 = 0, y2 = 0, env = 1, cut = 0;
    for (let i = 0; i < n; i++) {
      const t = i / RATE;
      if ((i & 63) === 0) {
        env = Math.pow(10, (-3 * t) / r.t60) * (1 - Math.exp(-((t / r.onset) ** 2))) * k0;
        cut = 1 - Math.exp((-2 * Math.PI * (r.f1 + (r.f0 - r.f1) * Math.exp(-t / (r.t60 * 0.2)))) / RATE);
      }
      y1 += cut * (x[i] + env * noise() - y1);
      y2 += ((cut * 1.6) / (1 + 0.6 * cut)) * (y1 - y2);
      x[i] = y2 * (n - i < 2400 ? (n - i) / 2400 : 1);
    }
    out.push(x);
  }
  return out;
}

// ending: 'original' (the recorded sunrise), or one of the quiet ones: 'lamps', 'beat', 'breath'
export function createSound({ base = './audio/', context = null, rate = RATE, ending = 'original' } = {}) {
  if (!['lamps', 'beat', 'breath'].includes(ending)) ending = 'original';
  const buf = {}, sync = {}, rooms = {};
  let ctx = null, g = null, muted = false, dead = false, away = false, loading = null, early = null;
  const offline = !!context;
  const rnd = random(98);
  const between = (a, b) => a + (b - a) * rnd();
  const safe = (fn) => (...a) => { if (dead) return undefined; try { return fn(...a); } catch (e) { return undefined; } };

  // ---------------------------------------------------------------- loading

  async function fetchOne(name) {
    for (let k = 0; k < 3; k++) {
      try {
        const res = await fetch(base + name + '.mp3');
        if (!res.ok) throw new Error(String(res.status));
        const bytes = await res.arrayBuffer();
        const Off = globalThis.OfflineAudioContext || globalThis.webkitOfflineAudioContext;
        const dec = Off ? new Off(1, 1, rate) : ctx;
        const b = await new Promise((ok, no) => { const p = dec.decodeAudioData(bytes, ok, no); if (p && p.catch) p.catch(no); });
        // every file starts with a click at 50 ms. Where it really is tells us what the decoder did to the start
        const d = b.getChannelData(0), m = Math.min(d.length, Math.round(0.24 * b.sampleRate));
        let at = 0, top = 0;
        for (let i = 0; i < m; i++) { const v = Math.abs(d[i]); if (v > top) { top = v; at = i; } }
        sync[name] = top > 0.2 ? at / b.sampleRate - 0.05 : 0;
        buf[name] = b;
        if (name === 'first' && early) { const e = early; early = null; if (ctx && g && Date.now() - e[0] < 400) safe(light)(e[1]); }
        return true;
      } catch (e) {
        if (dead) return false;
        await new Promise((ok) => setTimeout(ok, 900 * (k + 1)));
      }
    }
    return false;
  }

  function load() {
    if (loading) return loading;
    const first = fetchOne('first');
    loading = first;
    const rest = first.then(() => Promise.all([fetchOne('rest'), fetchOne('wide')])).then((a) => a.every(Boolean)).catch(() => false);
    loading.all = rest;
    // the rooms are worked out between two frames, before the first key
    setTimeout(() => { try { needRooms(); } catch (e) { /* dry, then */ } }, 30);
    return loading;
  }

  function needRooms(sr = rate) {
    if (rooms.sr !== sr) { rooms.dock = makeRoom(ROOMS.dock, 7, sr); rooms.bay = makeRoom(ROOMS.bay, 11, sr); rooms.sr = sr; }
  }

  const where = {};
  for (const f in FILES) for (const n in FILES[f]) where[n] = [f, ...FILES[f][n]];

  // ---------------------------------------------------------------- the desk

  function gain(v, to) { const n = ctx.createGain(); n.gain.value = v; if (to) n.connect(to); return n; }
  function filter(type, f, q, to) {
    const n = ctx.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q; if (to) n.connect(to); return n;
  }
  // move a parameter without clicks, and without flooding it with events
  function to(p, v, tau = 0.05, t = ctx.currentTime) {
    if (p._v !== undefined && Math.abs(p._v - v) <= 0.002 * Math.max(Math.abs(v), 0.002)) return;
    p._v = v;
    p.setTargetAtTime(v, t, tau);
  }
  function cut(p, v, tau = 0.012, t = ctx.currentTime) { p.cancelScheduledValues(t); p._v = v; p.setTargetAtTime(v, t, tau); }

  function buildDesk() {
    needRooms(ctx.sampleRate);
    g = {};
    g.out = gain(1, ctx.destination);
    // last fence: bends over above -3 dBFS and never passes -1.4
    const shape = ctx.createWaveShaper(), c = new Float32Array(4097);
    for (let i = 0; i < 4097; i++) {
      const x = ((i - 2048) / 2048) * 2, a = Math.abs(x), k = 0.70, top = 0.85;
      c[i] = Math.sign(x) * (a < k ? a : k + (top - k) * Math.tanh((a - k) / (top - k)));
    }
    shape.curve = c;
    shape.connect(g.out);
    const half = gain(0.5, shape);
    // a gentle limiter. Browsers add make-up gain of their own, LIMIT_GAIN takes it out again
    const lim = ctx.createDynamicsCompressor();
    lim.threshold.value = -7; lim.knee.value = 6; lim.ratio.value = 10; lim.attack.value = 0.003; lim.release.value = 0.14;
    lim.connect(gain(LIMIT_GAIN, half));
    g.fade = gain(muted ? 0 : 1, lim);
    g.master = gain(G.master, filter('highpass', 31, 0.7, g.fade)); // nothing below what a speaker can say

    // under water everything of the world goes through this
    g.sea = filter('lowpass', 20000, 0.5, g.master);
    g.world = gain(1, g.sea);
    g.direct = gain(1, g.master);
    g.beat = gain(1, g.master);

    const room = (name, dest, low) => {
      const conv = ctx.createConvolver();
      conv.normalize = false;
      const fill = safe(() => {
        const b = ctx.createBuffer(2, rooms[name][0].length, ctx.sampleRate);
        rooms[name].forEach((x, i) => b.getChannelData(i).set(x));
        conv.buffer = b;
      });
      // the bay is not needed for the first minute: its 20 ms of work must not fall on the first key press
      if (name === 'bay' && !offline) setTimeout(fill, 1400); else fill();
      const back = gain(1, dest);
      conv.connect(back);
      const send = filter('highpass', low, 0.5, conv);
      return { send, back };
    };
    g.dock = room('dock', g.world, 85);
    g.bay = room('bay', g.master, 70);
    if (muted) g.fade.gain.value = 0;
  }

  // ---------------------------------------------------------------- one-shots

  const live = new Set();

  function play(name, o = {}) {
    const w = where[name];
    if (!ctx || !w || !buf[w[0]]) return null;
    const now = ctx.currentTime, t = Math.max(now, o.t || now), rate = (o.rate || 1) * (0.999 + 0.002 * rnd());
    const src = ctx.createBufferSource();
    src.buffer = buf[w[0]];
    src.playbackRate.value = rate;
    const a = gain(o.gain === undefined ? 1 : o.gain);
    let tail = src;
    if (o.lp) { const f = filter('lowpass', o.lp, 0.6); tail.connect(f); tail = f; }
    if (o.hp) { const f = filter('highpass', o.hp, 0.6); tail.connect(f); tail = f; }
    tail.connect(a);
    let p = a, pan = null;
    if ((o.pan || o.panTo !== undefined) && ctx.createStereoPanner) {
      pan = ctx.createStereoPanner();
      pan.pan.value = clamp(o.pan || 0, -1, 1);
      if (o.panTo !== undefined) pan.pan.setTargetAtTime(clamp(o.panTo, -1, 1), t, o.panTau || 1);
      a.connect(pan);
      p = pan;
    }
    const sends = [];
    if (o.dry !== 0) p.connect(o.bus || g.world);
    for (const [k, r] of [['dock', g.dock], ['bay', g.bay]]) if (o[k]) { const s = gain(o[k], r.send); a.connect(s); sends.push(s); }
    src.start(t, Math.max(0, w[1] + (sync[w[0]] || 0)), w[2]);
    const v = { src, gain: a.gain, rate, t, end: t + w[2] / rate, name, bus: o.bus };
    live.add(v);
    src.onended = () => {
      live.delete(v);
      try { src.disconnect(); a.disconnect(); if (pan) pan.disconnect(); sends.forEach((s) => s.disconnect()); } catch (e) { /* gone */ }
    };
    return v;
  }

  function stop(v, tau = 0.012, t = ctx.currentTime) {
    if (!v) return;
    if (v.t > t) { try { v.src.stop(t); } catch (e) { /* not started */ } live.delete(v); return; }
    cut(v.gain, 0, tau, t);
    try { v.src.stop(t + tau * 9); } catch (e) { /* ended */ }
  }

  const last = {};
  function one(prefix, n) { // another take every time, never the same twice
    let i = Math.floor(rnd() * n);
    if (i === last[prefix]) i = (i + 1) % n;
    last[prefix] = i;
    return prefix + i;
  }

  // ---------------------------------------------------------------- loops

  const beds = {};
  // a mono loop played twice from two different places, left and right: wide on headphones, whole in mono
  function bed(id, name, o = {}) {
    let b = beds[id];
    if (!b) b = beds[id] = { id, name, o, on: false, level: 0, quietAt: 0 };
    return b;
  }
  function bedStart(b) {
    const w = where[b.name];
    if (!w || !buf[w[0]]) return false;
    const o = b.o;
    b.out = gain(0, o.bus ? o.bus() : g.world);
    b.lp = filter('lowpass', o.lp || 20000, 0.4, b.out);
    if (o.hp) b.hp = filter('highpass', o.hp, 0.4, b.lp);
    if (o.dock) { b.send = gain(o.dock, g.dock.send); b.out.connect(b.send); }
    if (o.bay) { b.send2 = gain(o.bay, g.bay.send); b.out.connect(b.send2); }
    b.src = [];
    const sides = o.wide && ctx.createStereoPanner ? [-o.wide, o.wide] : [o.pan || 0];
    sides.forEach((p, i) => {
      const s = ctx.createBufferSource(), from = w[1] + (sync[w[0]] || 0);
      s.buffer = buf[w[0]];
      s.loop = true; s.loopStart = from; s.loopEnd = from + w[2];
      s.playbackRate.value = o.rate || 1;
      const head = b.hp || b.lp, k = gain(sides.length > 1 ? 0.84 : 1);
      s.connect(k);
      if (p && ctx.createStereoPanner) { const q = ctx.createStereoPanner(); q.pan.value = p; k.connect(q); q.connect(head); } else k.connect(head);
      s.start(ctx.currentTime, from + ((0.137 + (i * 0.5)) % 1) * w[2]);
      b.src.push(s);
    });
    b.on = true;
    b.out.gain._v = 0;
    return true;
  }
  function bedStop(b) {
    if (!b.on) return;
    for (const s of b.src) { try { s.stop(); s.disconnect(); } catch (e) { /* gone */ } }
    try { b.out.disconnect(); b.lp.disconnect(); if (b.hp) b.hp.disconnect(); } catch (e) { /* gone */ }
    b.on = false; b.src = []; b.hp = null;
  }
  function setBed(b, level, { rate = 1, lp, tau = 0.12 } = {}) {
    level = num(level);
    if (level > 0.0004) {
      if (!b.on && !bedStart(b)) return;
      b.quietAt = 0;
    } else if (!b.on) return;
    else if (!b.quietAt) b.quietAt = ctx.currentTime;
    else if (ctx.currentTime - b.quietAt > 4) { bedStop(b); return; }
    b.level = level;
    to(b.out.gain, level > 0.0004 ? level : 0, tau);
    for (const s of b.src) to(s.playbackRate, (b.o.rate || 1) * rate, 0.06);
    if (lp) to(b.lp.frequency, clamp(lp, 60, 20000), 0.06);
  }

  // ---------------------------------------------------------------- what the sound remembers

  let m = null;
  function fresh() {
    return {
      scene: '', clock: 0, lamps: [0, 0, 0, 0, 0, 0], lastLight: -1, offs: 0, dog: false, poured: false, flow: [], pour: 0, full: false, still: false, stillAt: -9,
      gateAt: -1, flood: 0, rush: 0, slow: 0, under: 0, moaned: false, surfaced: -1, train: false, nextGulp: 0,
      n: 0, beat: -1, last: -9, iv: 0.62, good: 0, mode: 'q', pend: [], seq: null, ropeN: 0,
      holding: false, heart: 0, tick: 0, drop: 0, hush: false, music: 0, self: false, morningAt: -1, next: {}, koel: 0, phrase: 0, end: null, end0: null, found: -9,
    };
  }
  m = fresh();

  function endEnding() { if (m.end) { m.end.stop(); m.end = null; } }
  function silence(tau) { // everything that sounds, loops and shots, ends now
    const t = ctx.currentTime;
    for (const id in beds) if (beds[id].on) { cut(beds[id].out.gain, 0, tau, t); beds[id].level = 0; }
    if (m.glow) for (const [, , a] of m.glow.f) cut(a.gain, 0, tau, t);
    for (const v of [...live]) stop(v, tau, t);
  }

  function again(sc) { // the film starts from the beginning: forget everything
    if (ORDER.indexOf(m.scene) < 2) return;
    silence(0.3);
    const c = m.clock;
    endEnding(); m.end0?.stop();
    m = fresh();
    m.clock = c; m.scene = sc;
  }

  // ---------------------------------------------------------------- cues

  function light(i) {
    i = clamp(Math.round(num(i)), 0, 5);
    if (i === 0) again('lights');
    const t = ctx.currentTime + 0.004, big = i / 5, pan = [0, -0.35, 0.4, -0.55, 0.6, 0][i];
    // each press is further away from the camera and has more of the dock in it
    play(one('relay', 3), { t, gain: G.relay * (1 - 0.25 * big), rate: 1.04 - 0.1 * big, pan, dock: 0.10 + 0.42 * big });
    const k = i === 5 ? 'thunkBig' : 'thunk' + (i % 3);
    play(k, { t: t + 0.04, gain: G.thunk * (0.56 + 0.50 * big), rate: 1.14 - 0.20 * big, pan: pan * 0.5, dock: 0.20 + 0.70 * big });
    if (i === 5) play('thunk1', { t: t + 0.052, gain: G.thunk * 0.6, rate: 0.74, pan: -0.3, dock: 0.8 });
    m.lamps[i] = 1;
    m.lastLight = m.clock;
  }

  function lightOff(i) {
    i = clamp(Math.round(num(i)), 0, 5);
    const far = clamp(m.offs / 5), t = ctx.currentTime + 0.004;
    play(one('off', 2), { t, gain: G.off * (1 - 0.72 * far), rate: 1.03 - 0.1 * far, pan: [-0.2, 0.35, -0.5, 0.6, -0.75, 0.8][m.offs % 6], lp: 9000 - 6800 * far, dock: 0.14 + 0.40 * far });
    m.offs++;
    m.lamps[i] = 0;
  }

  function hammer(k) {
    const near = m.near === undefined ? 1 : m.near;
    play('hammer' + (Math.abs(Math.round(num(k))) % 3), { gain: G.hammer * (0.20 + 0.80 * near), rate: 1, pan: 0.15, lp: 1600 + 9000 * near, dock: 0.10 + 0.16 * (1 - near) });
  }

  function notice() { play('plank', { gain: G.plank, dock: 0.05 }); }

  function full() {
    m.full = true; m.still = true; m.poured = true; m.pour = 0; m.flow.length = 0;
    silence(0.011);
    cut(g.dock.back.gain, 0, 0.011);
    g.dock.back.gain.setTargetAtTime(1, ctx.currentTime + 2.6, 0.9); // by then the old echo has gone
    g.dock.back.gain._v = 1;
  }

  function lastPlate() { m.still = false; m.stillAt = m.clock; play('clunk', { gain: G.clunk, bus: g.direct }); }

  function gate() {
    const t = ctx.currentTime + 0.004;
    m.gateAt = t; m.poured = true;
    play('groan', { t, gain: G.groan, dock: 0.22, pan: 0.1 });
    const c = t + CRACK_AFTER;
    play('crack', { t: c, gain: G.crack, pan: 0.12, dock: 0.46 });
    play('slam', { t: c + 0.27, gain: G.slam * 0.45, rate: 0.84, dock: 0.2 }); // first the crack and its echo, then the sea
  }

  function surface() {
    m.surfaced = m.clock;
    for (const v of [...live]) if (v.name === 'moan' || v.name.startsWith('gulp')) stop(v, 0.09);
    play('surface', { gain: G.surface * 0.8, pan: -0.6, rate: 1.03, bus: g.direct, bay: 0.10 });
    play('surface', { t: ctx.currentTime + 0.021, gain: G.surface * 0.8, pan: 0.6, rate: 0.95, bus: g.direct, bay: 0.10 });
  }

  // ---------------------------------------------------------------- the dhol

  function dagga(t, v, o = {}) {
    const hard = v > 0.55;
    return play(hard ? one('dagga', 6) : one('daggaS', 4), { t, gain: G.dagga * (hard ? 0.55 + 0.45 * v : 0.75 + 0.6 * v), rate: o.rate || 1, bus: g.beat, bay: 0.24, ...o });
  }
  function tilli(t, v, o = {}) {
    const hard = v > 0.55;
    return play(hard ? one('tilli', 6) : one('tilliS', 4), { t, gain: G.tilli * (hard ? 0.5 + 0.5 * v : 0.7 + 0.6 * v), pan: 0.14, bus: g.beat, bay: 0.34, ...o });
  }
  const tap = (t, v) => play(one('tap', 5), { t, gain: G.tap * v, pan: 0.2, rate: between(0.985, 1.015), bus: g.beat, bay: 0.15 });
  const pluck = (t, note, v, o = {}) => play(N[note][0], { t, gain: G.tumbi * v, rate: N[note][1], pan: -0.22, bus: g.beat, bay: 0.20, ...o });
  const tick = (t, v) => play(one('chimta', 4), { t, gain: G.chimta * v, pan: 0.45, bus: g.beat, bay: 0.12 });
  const thumb = (t, v, r = 1) => play('bassD', { t, gain: G.bass * v, rate: r, bus: g.beat });

  function step(side, n, strength) {
    const t = ctx.currentTime + 0.003, left = side !== 'r', s = clamp(num(strength, 0.8));
    n = Math.max(1, Math.round(num(n, m.n + 1)));
    const gap = t - m.last;
    if (gap > 0.14 && gap < 1.7) {
      const c = clamp(gap, 0.2, 1.05);
      m.good++;
      m.iv = m.good < 3 || Math.abs(c - m.iv) > 0.45 * m.iv ? c : m.iv + (c - m.iv) * 0.4;
    } else if (gap >= 1.7) m.good = 0;
    m.last = t; m.n = n;
    // under every stroke a wet boot and, while it is heavy, the rope
    const heavy = clamp(1 - (n - 1) / 9);
    play(one('boot', 5), { t, gain: G.boot * (0.7 + 0.5 * heavy), pan: left ? -0.16 : 0.16, rate: between(0.94, 1.05), bus: g.beat, bay: 0.05 });
    if (heavy > 0.05 && rnd() < 0.35 + heavy) play(one('rope', 5), { t: t + between(0.05, 0.12), gain: G.rope * (0.35 + 0.8 * heavy), rate: between(0.82, 1.02), pan: -0.25, bus: g.beat, bay: 0.06 });
    if (m.seq) return; // the groove runs by itself now, he only runs along
    for (const v of m.pend) if (v && v.t > t + 0.02) stop(v, 0.01, t);
    m.pend.length = 0;

    const v = 0.62 + 0.38 * s;
    if (left) dagga(t, v, { lp: 0 }); else { tilli(t, v); if (n < 5) dagga(t, 0.22, { rate: 1.06 }); }

    if (n < 5 || m.good < 2) return;
    // --- from here on the pattern grows: who plays how loud depends only on how far he has come
    const on = (k, len = 3) => clamp((n - k + 1) / len);
    if (m.iv > 0.46) m.mode = 'q'; else if (m.iv < 0.40) m.mode = 'e';
    const iv = m.iv, q = m.mode === 'q';
    const k0 = n - 1 + (left === ((n - 1) % 2 === 1) ? 1 : 0); // left is always the strong foot
    const beat = q ? k0 : k0 >> 1, half = !q && k0 % 2 === 1;
    m.beat = beat;
    const len = q ? iv : iv * 2;             // one beat
    const t0 = half ? t - iv : t;            // where this beat began
    const add = (x) => { if (x) m.pend.push(x); };
    const places = q ? [[0.305, 0.5, 9], [0.61, 1, 5], [0.815, 0.62, 7]] : half ? [[0.815, 0.75, 5]] : [[0.305, 0.5, 8]];
    for (const [p, a, k] of places) if (on(k) > 0) add(tap(t0 + p * len, (0.45 + 0.6 * on(k)) * a));
    const dha = DHA[beat % 4];
    if (on(9) > 0) {
      if (q && dha[1]) add(dagga(t0 + 0.61 * len, 0.5 * on(9)));
      if (half && dha[1]) dagga(t, 0.5 * on(9));
      if (q && dha[0] && !left) dagga(t, 0.52 * on(9));
      if (q && on(10) > 0) add(tilli(t0 + 0.61 * len, 0.30 * on(10)));
    }
    if (on(8) > 0) {
      for (const [p, note] of RIFF[beat % 8]) {
        if (n < 11 && (p || beat % 2)) continue;  // first only the low string, on his left foot
        const nn = n < 11 ? 'D' : note, a = 0.55 + 0.45 * on(8);
        if (q) { const x = pluck(t0 + p * len, nn, p ? a * 0.8 : a); if (p) add(x); } else if (half ? p > 0.5 : p < 0.5) pluck(half ? t : t + p * len, nn, a);
      }
    }
    if (on(10) > 0) { if (q) add(tick(t0 + 0.61 * len, 0.5 + 0.5 * on(10))); else if (half) tick(t, 0.5 + 0.5 * on(10)); }
    if (on(11) > 0 && (q || !half) && dha[0]) thumb(t, 0.5 + 0.5 * on(11));
  }

  // he runs: the groove takes over at the next beat, in the tempo it has, and leans towards 100
  function runGroove(now, run) {
    if (!m.seq) {
      const len = clamp(m.mode === 'e' ? m.iv * 2 : m.iv, 0.5, 0.72);
      let t = m.last + len;
      while (t < now + 0.02) t += len;
      m.seq = { t, len, beat: m.beat + 1, from: now };
    }
    const q = m.seq;
    let guard = 0;
    while (q.t < now + 0.16 && guard++ < 8) {
      const goal = 60 / (97 + 4 * run);
      q.len += (goal - q.len) * 0.3;
      const t = q.t, L = q.len, b = q.beat, up = ease(run), at = (i) => t + SWING[i] * L, hu = () => between(-0.003, 0.003);
      const dha = DHA[b % 4];
      tilli(at(0) + hu(), 0.72 + 0.28 * up); tilli(at(2) + hu(), 0.50 + 0.2 * up);
      if (dha[0]) { dagga(at(0), 1); thumb(at(0), 1); } else if (up > 0.7) dagga(at(0), 0.4);
      if (dha[1]) { dagga(at(2), 0.9); thumb(at(2), 0.8, b % 8 > 3 ? 1.498 : 1); }
      tap(at(1), 0.6 + 0.9 * up); tap(at(3), 0.8 + 0.9 * up);
      if (up > 0.55) { tilli(at(1), 0.3 + 0.4 * up); tilli(at(3), 0.35 + 0.45 * up); }
      for (const [p, note] of RIFF[b % 8]) { pluck(t + p * L, note, 0.95); if (up > 0.35) pluck(t + p * L + 0.008, note, 0.5 * up, { rate: N[note][1] * 2, pan: 0.35 }); }
      if (up > 0.5) pluck(at(3), 'D', 0.5);
      tick(at(2), 0.9 + 0.4 * up); if (up > 0.3) tick(at(0), 0.5);
      if (b % 2 === 1 && up > 0.15) play(one('clap', 2), { t: at(0), gain: G.clap * (0.6 + 0.5 * up), pan: -0.3, bus: g.beat, bay: 0.3 });
      q.t += L; q.beat++;
    }
  }

  function rope(x) { play(one('rope', 5), { gain: G.rope * (0.4 + 1.0 * clamp(num(x, 0.5))), rate: between(0.80, 0.98), pan: -0.15, bus: g.direct, bay: 0.08 }); }

  function hold() {
    const t = ctx.currentTime;
    for (const v of m.pend) if (v && v.t > t) stop(v, 0.01, t);
    m.pend.length = 0; m.seq = null;
    // the tape is held with a finger: what still sounds goes down and fades into the low stretched tone
    for (const v of [...live]) {
      if (v.bus !== g.beat) continue;
      if (v.t > t + 0.03) { stop(v, 0.01, t); continue; }
      v.src.playbackRate.cancelScheduledValues(t);
      v.src.playbackRate.setTargetAtTime(0.10, t, 0.22);
      v.gain.setTargetAtTime(0, t + 0.5, 0.35);
    }
    m.holding = true; m.hush = false;
    m.heart = t + 1.25; m.tick = t + 0.9; m.drop = t + 1.7;
  }

  function letGo() {
    const t = ctx.currentTime;
    m.holding = false; m.hush = true;
    silence(0.006);
    play('ropeCrack', { t: t + 0.002, gain: G.ropeCrack, pan: -0.1, panTo: 0.85, panTau: 0.7, bus: g.direct, bay: 0.34 });
  }

  function seat() {
    m.hush = true;
    play('seat', { gain: G.seat, pan: -0.06, bus: g.direct, bay: 0.07 });
  }

  function sun() {
    m.hush = false; m.holding = false;
    if (ending !== 'original') { endEnding(); m.end = createEnding(ctx, g.master, g.bay.send, ending, between); m.end.sun(ctx.currentTime + 0.004); m.music = ctx.currentTime + 18.8; m.self = false; return; }
    const v = play('sun', { t: ctx.currentTime + 0.004, gain: G.sun, bus: g.direct });
    m.music = v ? v.end - 1.2 : ctx.currentTime + 16.5;
    m.self = !v;
  }

  function cup() { play('cup', { gain: G.cup, pan: 0.12, bus: g.direct, bay: 0.05 }); m.end?.cup(ctx.currentTime); }
  function found(i) { if (ctx.currentTime - m.found > 0.9) { m.found = ctx.currentTime; (m.end || (m.end0 ||= ending === 'original' ? null : createEnding(ctx, g.master, g.bay.send, ending, between)))?.found(i, ctx.currentTime + 0.01); } }
  function key() { play('key', { gain: G.key, rate: between(0.94, 1.06), bus: g.direct }); }

  // ---------------------------------------------------------------- every frame

  function update(dt, s) {
    if (!ctx || !g || !s) return;
    dt = clamp(num(dt, 0.016), 0, 0.25);
    const now = ctx.currentTime, sc = s.scene || m.scene || 'door';
    if (sc !== m.scene) {
      if (ORDER.indexOf(sc) < 2) again(sc);
      m.scene = sc;
    }
    m.clock += dt;
    const near = clamp(num(s.near)), flow = clamp(num(s.flow)), level = clamp(num(s.level)), flood = clamp(num(s.flood)), under = clamp(num(s.under)),
      speed = clamp(num(s.speed)), run = clamp(num(s.run)), slow = clamp(num(s.slow)), rise = clamp(num(s.rise)), dawn = clamp(num(s.dawn));
    m.near = near;
    const is = (...a) => a.includes(sc);
    const music = now < m.music;
    const bend = 1 - 0.58 * ease(slow);               // slow motion lowers and stretches every loop
    const dull = Math.pow(0.055, ease(slow));         // and takes its top

    // --- the world goes under
    to(g.sea.frequency, 20000 * Math.pow(0.017, ease(under)), 0.03);

    // --- night
    const wait = m.still ? 0 : ease((m.clock - m.stillAt - 1.2) / 2);  // after the clunk the lamps come back under its tail
    const night = m.still ? 0.10 : is('door') ? 0.6 : is('lights') ? 0.9 : is('pour') ? (m.full ? 0.20 : 0.7) : is('ship') ? (m.full && m.gateAt < 0 ? 0.20 : 0.35) * (1 - flood) * (m.gateAt > 0 ? 0.3 : 1) + (m.surfaced > 0 ? 0.28 : 0)
      : is('pull') ? 0.42 : is('hold') ? (m.holding || m.hush ? 0 : 0.42) : is('rise') ? (m.hush ? 0.10 : 0.30 * (1 - dawn)) : 0;
    setBed(bed('city', 'city', { wide: 0.7 }), G.city * night, { tau: 0.5, lp: 20000 });
    let lit = 0;
    LAMPS.forEach(([name, rate, amp, pan], i) => {
      lit += m.lamps[i];
      setBed(bed('lamp' + i, name, { rate, pan, dock: 0.5 }), m.lamps[i] * G.tone * amp * wait, { tau: m.lamps[i] ? 1.1 : 0.16 });
    });
    setBed(bed('hum', 'hum', { pan: 0.1, dock: 0.15 }), G.hum * (lit / 6) ** 0.7 * (m.full ? 0.5 : 1) * wait, { tau: 0.25 });
    if (!m.dog && is('lights') && lit >= 2 && m.clock - m.lastLight > 1.5) {
      m.dog = true;
      play('dog', { gain: G.dog, pan: -0.8, dock: 0.10 });
    }

    // --- the pour: it arrives 0.7 s after the tap opens
    m.flow.push([m.clock, m.poured ? 0 : flow]);
    let arrived = 0;
    while (m.flow.length > 1 && m.flow[1][0] <= m.clock - 0.7) m.flow.shift();
    if (m.flow[0][0] <= m.clock - 0.7) arrived = m.flow[0][1];
    m.pour += (arrived - m.pour) * (1 - Math.exp(-dt / (arrived > m.pour ? 0.16 : 0.55)));
    const p = m.full ? 0 : m.pour, tens = ease((level - 0.72) / 0.24);
    setBed(bed('pourBody', 'pourBody', { wide: 0.45, dock: 0.16 }), G.pourBody * Math.pow(p, 0.8) * (0.72 + 0.28 * level), { rate: 0.86 + 0.34 * level + 0.06 * tens, lp: 500 + 5200 * level * p + 900 * p, tau: 0.05 });
    setBed(bed('pourGrain', 'pourGrain', { wide: 0.75, dock: 0.14, hp: 160 }), G.pourGrain * p * (0.34 + 0.66 * level), { rate: 0.74 + 0.58 * level + 0.10 * tens, lp: 1500 + 11000 * level * level, tau: 0.08 });
    glow(p, level, tens);

    // --- the gate and the water
    if (dt > 0) {
      const d = (flood - m.flood) / dt;
      m.flood = flood;
      const k = clamp(d * 4.5);
      m.rush += (k - m.rush) * (1 - Math.exp(-dt / (k > m.rush ? 0.12 : 0.9)));
    }
    const open = m.gateAt > 0 && m.surfaced < 0 && now > m.gateAt + CRACK_AFTER;
    const since = open ? Math.max(0, now - m.gateAt - CRACK_AFTER - 0.2) : 0;
    const force = open ? Math.max(m.rush, 0.62 * ease(slow) * (flood < 0.98 ? 1 : 0), flood > 0.01 && flood < 0.985 ? 0.45 : 0) : 0;
    const air_ = 1 - 0.75 * under;
    setBed(bed('jets', 'jets', { wide: 0.6, dock: 0.20 }), open ? G.jets * clamp(since / 0.12) * (0.9 - 0.72 * ease(flood * 2.2)) * (force > 0.02 || since < 2.5 ? 1 : 0) * air_ : 0, { rate: bend * 1.02, lp: 16000 * dull, tau: 0.06 });
    setBed(bed('roar', 'roar', { wide: 0.85, dock: 0.10 }), G.roar * (0.25 + 0.75 * ease(since / 0.9)) * Math.pow(force, 0.7) * (0.55 + 0.45 * ease(flood * 1.6)) * (1 - 0.82 * under), { rate: bend * (0.9 + 0.14 * m.rush), lp: 14000 * dull, tau: 0.07 });
    if (m.slow > 0.45 && slow <= 0.45 && open && flood < 0.95) play('slam', { gain: G.slam, dock: 0.22 }); // full speed again, and it hits
    m.slow = slow;

    // --- under the sea
    setBed(bed('under', 'under', { wide: 0.5, bus: () => g.direct }), G.under * ease(under * 1.4), { tau: 0.05 });
    if (under > 0.55) {
      if (!m.moaned) { m.moaned = true; m.nextGulp = now + 0.5; play('moan', { t: now + 0.25, gain: G.moan, pan: -0.75, panTo: 0.8, panTau: 2.8, bus: g.direct, bay: 0.10 }); }
      if (now > m.nextGulp) { m.nextGulp = now + between(0.7, 1.9); play(one('gulp', 3), { gain: G.gulp * between(0.5, 1), rate: between(0.62, 1.0), pan: between(-0.8, 0.8), bus: g.direct }); }
    }

    // --- the bay
    const out = m.surfaced >= 0 || is('pull', 'rise', 'morning');
    const calm = !out || under > 0.3 || m.holding ? 0 : m.hush ? 0.12 : is('rise') ? 0.35 : is('morning') ? 0.85 : 1;
    setBed(bed('laps', 'laps', { wide: 0.7, hp: 130, bus: () => g.direct, bay: 0.04 }), G.laps * calm * (music ? 0.3 : 1), { tau: m.hush ? 0.1 : 0.7, rate: is('morning') ? 1.0 : 0.95, lp: 9000 });
    if (!m.train && m.surfaced >= 0 && m.clock - m.surfaced > 2.4 && is('ship', 'pull')) { m.train = true; play('train', { gain: G.train, pan: 0.72, bus: g.direct, bay: 0.35 }); }
    // the hull pushes the sea in front of it
    setBed(bed('glide', 'roar', { wide: 0.6, rate: 0.62, bus: () => g.direct }), is('pull') && !m.holding ? G.glide * Math.pow(speed, 1.3) : 0, { lp: 240 + 900 * speed, rate: 0.8 + 0.5 * speed, tau: 0.2 });

    // --- the run
    if (m.self && now < m.music) runGroove(now, 0.8);
    else if (run > 0.02 && is('pull', 'hold') && !m.holding && !m.hush && m.n > 0) runGroove(now, run);
    else if (m.seq) m.seq = null;
    to(g.beat.gain, 1 + 0.22 * ease(run), 0.3);

    // --- time stands still
    setBed(bed('smear', 'smear', { wide: 0.6, bus: () => g.direct, bay: 0.25 }), m.holding ? G.smear : 0, { tau: m.holding ? 0.55 : 0.01, lp: 1100 });
    if (m.holding) {
      if (now > m.heart) { m.heart = now + 2.35; play(one('daggaS', 4), { gain: G.heart, rate: 0.72, lp: 420, bus: g.direct, bay: 0.5 }); }
      if (now > m.tick) { m.tick = now + between(0.28, 1.25); play(one('fibre', 4), { gain: G.fibre * between(0.4, 1.2), rate: between(0.8, 1.25), pan: between(-0.5, 0.3), bus: g.direct, bay: 0.10 }); }
      if (now > m.drop) { m.drop = now + between(0.8, 2.3); play(one('drop', 4), { gain: G.drop * between(0.5, 1), rate: between(0.72, 1.05), pan: between(-0.9, 0.9), bus: g.direct, bay: 0.55 }); }
    }

    // --- it rises
    const up = is('rise') ? rise : 0;
    if (up > 0.004) m.hush = false;
    const away_ = music ? 0.34 : 1, lift = m.end ? 1.25 : 1;        // under a quiet ending the sea may come nearer
    setBed(bed('falls', 'falls', { wide: 0.5, bus: () => g.direct, bay: 0.12 }), lift * G.falls * ease(up / 0.10) * (1 - 0.86 * ease((up - 0.30) / 0.60)) * away_, { tau: 0.15, lp: 10500 - 8200 * ease((up - 0.15) / 0.7) });
    setBed(bed('swell', 'swell', { wide: 0.3, bus: () => g.direct }), lift * G.swell * ease(up / 0.22) * (1 - ease((up - 0.62) / 0.38)) * (music ? 0.16 : 1), { tau: 0.2, rate: 0.96 + 0.06 * up });
    const few = ease((up - 0.06) / 0.14) * (1 - ease((up - 0.90) / 0.10)), many = ease((up - 0.20) / 0.30) * (1 - ease((up - 0.74) / 0.24));
    setBed(bed('few', 'platesFew', { wide: 0.8, bus: () => g.direct, bay: 0.25 }), lift * G.plates * few * (music ? 0.5 : 1), { tau: 0.15, rate: 0.9 + 0.2 * up });
    setBed(bed('many', 'platesMany', { wide: 0.9, bus: () => g.direct, bay: 0.15 }), lift * G.plates * many * (music ? 0.42 : 1), { tau: 0.2, rate: 0.84 + 0.34 * up, lp: 4200 + 6000 * up });

    // --- morning
    const m1 = is('morning') || (is('rise') && dawn > 0.6);
    setBed(bed('air', 'air', { wide: 0.8, hp: 90, bus: () => g.direct }), m1 ? G.air * (music ? 0.35 : 1) : 0, { tau: 1.6 });
    if (m1 && !music) morning(now);
    if (is('morning')) m.end?.morning(now);
  }

  // the molten note inside the roar: a few resonances that climb as the vessel fills. At the end a flat second rubs against them
  function glow(p, level, tens) {
    const b = beds.pourBody;
    if (!b || !b.on) { m.glow = null; return; }
    if (!m.glow || m.glow.b !== b.src) {
      const o = { b: b.src, f: [] };
      o.out = gain(1, g.world);
      o.send = gain(0.4, g.dock.send);
      o.out.connect(o.send);
      for (const [k, q, pan] of [[1, 16, 0], [1.498, 20, -0.5], [2.52, 24, 0.5], [4.01, 26, -0.3], [4.25, 30, 0.3]]) {
        const f = filter('bandpass', 73.4 * k, q), a = gain(0);
        b.src.forEach((x) => x.connect(f));
        f.connect(a);
        if (ctx.createStereoPanner) { const w = ctx.createStereoPanner(); w.pan.value = pan; a.connect(w); w.connect(o.out); } else a.connect(o.out);
        o.f.push([k, f, a]);
      }
      m.glow = o;
    }
    const root = 73.42 * Math.pow(2, 1.0 * ease(level) + 0.10 * tens);
    m.glow.f.forEach(([k, f, a], i) => {
      to(f.frequency, root * k, 0.10);
      const lv = [1.5, 1.2 * ease(level * 2), 1.1 * ease((level - 0.25) * 2), 1.0 * ease((level - 0.45) * 2), 1.5 * tens][i];
      to(a.gain, G.glow * p * lv, 0.10);
    });
  }

  function morning(now) {
    if (m.morningAt < 0) {
      m.morningAt = now;
      m.next = { sparrow: now + 0.6, koel: now + 4.5, scooter: now + 11, glass: now + 7.5, cooker: now + 19, phrase: now + 9.5 };
    }
    const due = (k, a, b) => { if (now < m.next[k]) return false; m.next[k] = now + between(a, b); return true; };
    const o = { bus: g.direct };
    if (due('sparrow', 0.9, 4.6)) play(one('sparrow', 6), { ...o, gain: G.sparrow * between(0.35, 1), rate: between(0.88, 1.06), pan: between(-0.9, 0.9), lp: 6200, bay: 0.05 });
    if (now >= m.next.koel) {
      play('koel' + m.koel, { ...o, gain: G.koel * (0.7 + 0.15 * m.koel), pan: -0.62, bay: 0.16 });
      m.koel = (m.koel + 1) % 3;
      m.next.koel = now + (m.koel ? between(1.5, 1.9) : between(24, 46));
    }
    if (ending !== 'original') return;               // the quiet ending keeps only the birds and the sea
    if (due('scooter', 38, 80)) play('scooter', { ...o, gain: G.scooter * between(0.6, 1), rate: between(0.92, 1.1), pan: between(0.2, 0.9), bay: 0.1 });
    if (due('glass', 21, 50)) play('glass', { ...o, gain: G.glass * between(0.6, 1), rate: between(0.92, 1.06), pan: 0.5, lp: 7000, bay: 0.05 });
    if (due('cooker', 1e9, 1e9)) play('cooker', { ...o, gain: G.cooker, pan: 0.75, bay: 0.08 });
    if (due('phrase', 26, 48)) { play('phrase' + m.phrase, { ...o, gain: G.phrase * 0.9, pan: -0.34, lp: 5200, bay: 0.22 }); m.phrase = (m.phrase + 1) % 3; }
  }

  // ---------------------------------------------------------------- waking, sleeping, leaving

  let sleepTimer = 0, tried = 0;
  const doc = globalThis.document;
  const hidden = () => !!(doc && doc.hidden);

  function wake() {
    if (!ctx) {
      if (context) ctx = context;
      else {
        const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
        if (!AC) return;
        try { ctx = new AC({ latencyHint: 'interactive', sampleRate: rate }); } catch (e) { ctx = new AC(); }
      }
      buildDesk();
      if (!offline && doc) { doc.addEventListener('visibilitychange', onSight); globalThis.addEventListener('pagehide', onSight); }
    }
    load();
    resume();
  }
  function resume() {
    if (offline || !ctx || ctx.state === 'running' || ctx.state === 'closed') return;
    const r = ctx.resume();
    if (r && r.catch) r.catch(() => {});
  }
  const onSight = () => {
    try {
      if (dead || !ctx || !g) return;
      clearTimeout(sleepTimer);
      if (hidden()) {
        away = true;
        cut(g.fade.gain, 0, 0.06);
        sleepTimer = setTimeout(() => { if (hidden() && ctx && ctx.state === 'running') { const r = ctx.suspend(); if (r && r.catch) r.catch(() => {}); } }, 420);
      } else {
        away = false;
        resume();
        cut(g.fade.gain, muted ? 0 : 1, 0.35);
      }
    } catch (e) { /* the film goes on */ }
  };

  function setMuted(x) {
    muted = !!x;
    if (ctx && g && !away) cut(g.fade.gain, muted ? 0 : 1, 0.05);
  }

  function dispose() {
    dead = true;
    clearTimeout(sleepTimer);
    try {
      if (doc) { doc.removeEventListener('visibilitychange', onSight); globalThis.removeEventListener('pagehide', onSight); }
      for (const id in beds) bedStop(beds[id]);
      for (const v of live) { try { v.src.stop(); } catch (e) { /* ended */ } }
      if (ctx && !offline && ctx.state !== 'closed') { const r = ctx.close(); if (r && r.catch) r.catch(() => {}); }
    } catch (e) { /* gone */ }
    ctx = null; g = null;
  }

  // a cue before wake(), without a file or without WebAudio does nothing, quietly
  const cue = (fn) => safe((...a) => { if (ctx && g) fn(...a); });

  return {
    load: () => { try { return load(); } catch (e) { return Promise.resolve(false); } },
    wake: safe(wake),
    setMuted: (x) => { try { setMuted(x); } catch (e) { muted = !!x; } },
    get muted() { return muted; },
    get ready() { return !!buf.first; },
    get context() { return ctx; },
    update: safe((dt, s) => {
      if (!offline && ctx && ctx.state !== 'running' && !hidden() && ++tried % 60 === 0) resume();
      update(dt, s);
    }),
    light: cue((i) => { if (!buf.first) { early = [Date.now(), i]; m.lamps[clamp(Math.round(num(i)), 0, 5)] = 1; } else light(i); }), lightOff: cue(lightOff), hammer: cue(hammer), notice: cue(notice),
    full: cue(full), lastPlate: cue(lastPlate), gate: cue(gate), surface: cue(surface),
    step: cue(step), rope: cue(rope), hold: cue(hold), letGo: cue(letGo), seat: cue(seat),
    sun: cue(sun), cup: cue(cup), found: cue(found), key: cue(key),
    dispose,
    CRACK_AFTER, // seconds between gate() and the crack, for the picture
  };
}
