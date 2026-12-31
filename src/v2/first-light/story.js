// First light, told. One small light is the next customer: it leaves the traffic, runs up the
// avenue and taps its way through a store, block by block, until the order lands in the
// dashboard and the sun comes up. Scrolling only says WHEN the next step starts; every move
// then runs on its own time, so a fast flick never leaves anything half done.
import { PAGES, KEYS, HOME, PAGE_W, PAGE_H } from '../city/index.js';
import { clamp, mix, span, smooth } from '../lib/gl.js';

// A value that goes where it is told without swinging past. `t` is about how many seconds it takes.
class Ease {
  constructor(x, t = .8) { this.x = this.goal = x; this.v = 0; this.t = t; }
  step(dt, t = this.t) { const w = 5.6 / t; for (let l = dt; l > 1e-6; l -= 1 / 120) { const h = Math.min(1 / 120, l); this.v += ((this.goal - this.x) * w * w - this.v * 2 * w) * h; this.x += this.v * h; } return this.x; }
  set(x) { this.x = this.goal = x; this.v = 0; return this; }
}
// and one that does swing past, for things that are pressed or jump up
class Bounce {
  constructor(x, t = .3, b = .4) { this.x = this.goal = x; this.v = 0; this.kind(t, b); }
  kind(t, b) { const w = (2 * Math.PI) / t; this.k = w * w; this.c = 2 * (1 - b) * w; return this; }
  step(dt) { for (let l = dt; l > 1e-6; l -= 1 / 240) { const h = Math.min(1 / 240, l); this.v += ((this.goal - this.x) * this.k - this.v * this.c) * h; this.x += this.v * h; } return this.x; }
  set(x) { this.x = this.goal = x; this.v = 0; return this; }
}

const [SX, SZ] = HOME[0], [DX, DZ] = HOME[1];
const on = (x, y, X = SX, Z = SZ) => [X + x / 100 - PAGE_W / 2, Z + y / 100 - PAGE_H / 2]; // px on a page to a place in the city
const WAIT = [0, 1.0]; // where the light waits for the first scroll

// what the camera looks at, from where, and how much of the city has to fit: [wide, tall]
const CAMERA = {
  rest: { at: [0, 1.86, 1.5], yaw: 0, pitch: .10, far: 8, fov: 40, sy: -.45, tall: { at: [0, 1.7, .6], far: 8.6, fov: 48, sy: -.30 }, t: 1.5 },
  chase: { yaw: -.05, pitch: .20, far: 3.4, fov: 58, sy: .05, t: .85 },
  search: { at: [...ins(on(470, 60), .3)], yaw: .34, pitch: .56, fit: [5.4, 3.0], fov: 38, t: 1.15 },
  load: { at: [...ins(on(330, 200), .1)], yaw: .16, pitch: .80, fit: [7.3, 4.9], fov: 34, t: 1.3 },
  photo: { at: [...ins(on(196, 196), .55)], yaw: .44, pitch: .50, fit: [4.6, 3.2], fov: 36, t: 1.2 },
  buy: { at: [...ins(on(330, 330), .25)], yaw: .10, pitch: .60, fit: [4.7, 2.7], fov: 36, t: 1.0 },
  pay: { at: [...ins(on(540, 300), .3)], yaw: -.26, pitch: .58, fit: [3.5, 2.9], fov: 36, t: 1.0 },
  bar: { at: [DX + .55, .78, DZ + 1.05], yaw: .10, pitch: .17, far: 3.5, fov: 50, sx: .10, sy: -.06, tall: { at: [DX + .9, .80, DZ + 1.15], far: 4.0, fov: 58, sx: 0, sy: .12 }, t: 1.35 },
};
function ins([x, z], y) { return [x, y, z]; }

// the taps, in order. `at` is where the light lands.
export const STOPS = [
  { id: 'rest' },
  { id: 'search', cam: 'search', page: 'store', key: 'search' },
  { id: 'load', cam: 'load', page: 'store', key: 'price' },
  { id: 'photo', cam: 'photo', page: 'store', key: 'photo' },
  { id: 'buy', cam: 'buy', page: 'store', key: 'buy' },
  { id: 'pay', cam: 'pay', page: 'store', key: 'pay' },
  { id: 'bar', cam: 'bar', page: 'dash', key: 'bar' },
  { id: 'above' },
];

export class Story {
  constructor(city, { phone }) {
    Object.assign(this, { city, phone, stop: 0, was: 0, clock: 0, time: 0 });
    this.cam = Object.fromEntries(['x', 'y', 'z', 'yaw', 'pitch', 'far', 'fov', 'sx', 'sy'].map((k) => [k, new Ease(0)]));
    this.keys = KEYS.map(() => ({ push: new Bounce(0, .34, .5), lit: new Ease(0, .35) }));
    this.load = PAGES.map(() => 0);
    this.sky = { dawn: new Ease(.12, 2.4), day: new Ease(0, 1.5), high: new Ease(-.03, 2.6), turn: new Ease(0, 1.6) };
    this.up = { grid: new Ease(0, .95), tall: new Ease(1, .75), plain: new Ease(1, .85), page: new Ease(0, .8), exact: new Ease(0, .55), cars: new Ease(1, .7) };
    this.duck = PAGES.map(() => new Bounce(1, .55, .25));
    this.rise = 0;                        // the city coming up behind the loader
    this.ball = { at: [WAIT[0], .07, WAIT[1] - 60], squash: new Bounce(1, .32, .55), moves: [], on: 0, v: [0, 0, 0] };
    this.tiles = null; this.lean = [new Ease(0, .7), new Ease(0, .7)]; this.start = 0;
    this.place(CAMERA.rest, true);
  }

  // ---- the camera
  frame(c) {
    const { canvas } = this.city, aspect = canvas.clientWidth / canvas.clientHeight, s = this.phone && c.tall ? { ...c, ...c.tall } : c;
    let far = s.far, sy = s.sy || 0;
    if (s.fit) { const t = Math.tan((s.fov * Math.PI) / 360); far = Math.max(s.fit[0] * (this.phone ? .74 : 1) / (2 * t * aspect), s.fit[1] / (2 * t)); if (this.phone) sy = .16; }
    return { ...s, far, sx: s.sx || 0, sy };
  }
  place(c, now = false) {
    const s = this.frame(c), k = this.cam;
    for (const [n, v] of Object.entries({ x: s.at[0], y: s.at[1], z: s.at[2], yaw: s.yaw, pitch: s.pitch, far: s.far, fov: s.fov, sx: s.sx, sy: s.sy })) { k[n].t = c.t || 1; if (now) k[n].set(v); else k[n].goal = v; }
  }

  // The light waits on the avenue where the screen has room for it, right above "See the work".
  wait() { const c = this.city, keep = c.cam; c.cam = { ...this.frame(CAMERA.rest) }; c.setCamera(); const p = c.under(c.canvas.clientWidth / 2, c.canvas.clientHeight * (this.phone ? .80 : .835), .07); if (p) WAIT[1] = p[2]; c.cam = keep; }

  // ---- the light: a list of moves it still has to make
  roof(page, key) { const r = this.city.roofs[`${page}/${key}`]; return [r.x, .06 + (r.foot - .06) * .46 + r.tall * .46, r.z]; }
  spotOf(stop) { return stop.id === 'rest' ? [WAIT[0], .07, WAIT[1]] : this.roof(stop.page, stop.key); }
  go(from, to) {
    const m = this.ball.moves, dir = Math.sign(to - from);
    for (let i = from + dir; i !== to + dir; i += dir) {
      const s = STOPS[i], a = STOPS[i - dir];
      if (s.id === 'above') { m.push({ kind: 'away', stop: i, t: .75 }); continue; }
      if (a.id === 'above') { this.ball.back = true; m.push({ kind: 'hop', to: this.spotOf(s), stop: i, t: .6, high: .6 }); continue; }
      if (a.id === 'rest' && s.id === 'search') { m.push({ kind: 'run', to: [-.30, .07, -4.9], stop: i, t: 1.0 }); m.push({ kind: 'hop', to: this.spotOf(s), stop: i, land: 1, t: .62, high: 1.25 }); continue; }
      if (s.id === 'rest') { m.push({ kind: 'hop', to: [-.30, .07, -4.9], stop: i, t: .45, high: .9 }); m.push({ kind: 'run', to: this.spotOf(s), stop: i, t: .9 }); continue; }
      const p = this.spotOf(a), q = this.spotOf(s), d = Math.hypot(q[0] - p[0], q[2] - p[2]);
      m.push({ kind: 'hop', to: q, stop: i, land: 1, t: clamp(.40 + d * .075, .48, .95), high: .55 + d * .20 });
    }
  }
  land(i) {
    const s = STOPS[i], k = KEYS.indexOf(s.key), [x, , z] = this.ball.at, big = s.id === 'bar' ? 1.4 : 1;
    this.ball.squash.x = .45; this.ball.squash.v = 0;
    this.keys[k].push.v -= 7 * big; this.keys[k].lit.goal = 1.25;
    this.city.push(x, z, .9, -1.9 * big); this.city.shine(x, z, 1.1, 1);
    if (s.id === 'bar') { this.keys[k].push.kind(.62, .42); this.keys[k].push.goal = 1.35; }
    this.said?.(i);
  }

  // ---- one slice of time. `want` is the stop the scroll has reached.
  step(dt, want) {
    this.time += dt; const { city, ball: b, cam, sky, up } = this;
    if (want !== this.stop) {
      const from = this.stop; this.stop = want; this.since = 0;
      if (Math.sign(want - from) !== this.dir) b.moves.length = 0; // turned round: start again from where it is
      this.dir = Math.sign(want - from);
      this.go(b.moves.length ? b.moves[b.moves.length - 1].stop : from, want);
      this.said?.(want);
    }
    this.since = (this.since || 0) + dt; const id = STOPS[want].id;

    // the light
    const hurry = 1 + Math.max(0, b.moves.length - 1) * .9, m = b.moves[0], old = [...b.at];
    if (m) {
      if (!m.from) { m.from = [...b.at]; m.p = 0; }
      m.p = Math.min(1, m.p + (dt * hurry) / m.t); const p = m.p;
      if (m.kind === 'run') { const e = p < .5 ? 2 * p * p : 1 - (2 - 2 * p) ** 2 / 2; b.at = [mix(m.from[0], m.to[0], smooth(p)), .07 + Math.abs(Math.sin(p * 9.42)) * .05 * (1 - p), mix(m.from[2], m.to[2], e)]; }
      else if (m.kind === 'hop') { const top = Math.max(m.from[1], m.to[1]) + m.high, a = Math.sqrt(top - m.from[1]), c = Math.sqrt(Math.max(.001, top - m.to[1])), u = p * (a + c) - a; b.at = [mix(m.from[0], m.to[0], p), top - u * u + b_r(b), mix(m.from[2], m.to[2], p)]; }
      else if (m.kind === 'away') { b.gone = p; const e = this.corner?.() || [0, 0, 0]; const q = p * p * (3 - 2 * p); b.at = [mix(m.from[0], e[0], q), mix(m.from[1], e[1], q) + Math.sin(p * Math.PI) * 1.2, mix(m.from[2], e[2], q)]; }
      if (p >= 1) { b.moves.shift(); if (m.land && this.dir >= 0) this.land(m.stop); else if (m.kind === 'away') this.home?.(); }
    } else if (id === 'rest') { // waiting at the crossing, breathing
      const q = this.start > 0 ? Math.min(1, (this.time - this.start) / 2.1) : 0, e = 1 - (1 - q) ** 3;
      b.at = [WAIT[0], .07 + (q >= 1 ? Math.abs(Math.sin((this.time - this.start) * 2.6)) ** 1.4 * .075 : 0), WAIT[1] - 44 * (1 - e)]; b.on = this.start > 0 ? smooth(span(q, .02, .3)) : 0;
      if (q >= 1) { const w = Math.abs(Math.sin((this.time - this.start) * 2.6)); if (w < .12) b.squash.goal = .72; else b.squash.goal = 1; }
    } else if (id !== 'above') { const r = this.spotOf(STOPS[want]), k = this.keys[KEYS.indexOf(STOPS[want].key)]; b.at = [r[0], r[1] + Math.max(k.push.x, -.3) + b_r(b), r[2]]; }
    if (id === 'above' && !m) b.on = 0; else if (id !== 'rest' || m) b.on = m?.kind === 'away' ? 1 - span(m.p, .8, 1) : 1;
    const v = b.at.map((x, i) => (x - old[i]) / Math.max(dt, 1e-4)), speed = Math.hypot(...v); b.squash.step(dt);
    city.ball.at = b.at; city.ball.on = b.on; city.ball.r = b_r(b) * (this.phone ? 1.12 : 1) * (id === 'rest' && !m ? .82 : 1);
    city.ball.way = speed > .6 ? v.map((x) => x / speed) : [0, 1, 0]; city.ball.stretch = clamp(b.squash.x, .45, 1.3) * (speed > .6 ? 1 + Math.min(.75, speed * .045) : 1);
    city.ball.glow = .8 + .2 * Math.sin(this.time * 3) + (m ? .35 : 0); city.leave(dt);
    if (b.on > .3 && speed > 1.2) city.shine(b.at[0], b.at[2], .8, .75 * clamp(1.6 - b.at[1] * .5));

    // the camera
    if (id === 'above') this.above(); else if (m?.kind === 'run') this.place({ ...CAMERA.chase, at: [b.at[0] * .5, .42, b.at[2] - 1.2] });
    else this.place(CAMERA[STOPS[want].cam || 'rest']);
    for (const k of Object.values(cam)) k.step(dt);
    const loose = id === 'above' ? 0 : 1, lx = this.lean[0].step(dt), ly = this.lean[1].step(dt);
    const drift = id === 'rest' ? 1 : .4;
    Object.assign(city.cam, { at: [cam.x.x, cam.y.x, cam.z.x], yaw: cam.yaw.x + loose * (lx * .055 * drift + Math.sin(this.time * .23) * .010), pitch: clamp(cam.pitch.x - loose * ly * .018 * drift, 0, Math.PI / 2), far: cam.far.x + (id === 'rest' ? (1 - smooth(clamp(this.rise * .72))) * 1.6 : 0), fov: cam.fov.x, sx: cam.sx.x, sy: cam.sy.x });

    // the pages: the store loads at its stop, the dashboard as the order flies in, the rest with the day
    const goal = PAGES.map((p, i) => (id === 'above' ? 1 : i === 0 ? (want >= 2 && !(want === 2 && m && m.stop < 2) ? 1 : 0) : i === 1 ? (want >= 6 && !(m && m.stop < 6) ? 1 : 0) : 0));
    this.load = this.load.map((l, i) => l + clamp(goal[i] - l, -dt / .6, dt / (i === 0 ? 1.45 : i === 1 ? 1.1 : 1.0)));
    this.keys.forEach((k, i) => {
      const at = STOPS.findIndex((s) => s.key === KEYS[i]);
      if (at < 0 || want < at) { k.lit.goal = 0; k.push.goal = 0; }
      if (id === 'above') { k.push.goal = 0; k.lit.goal = 1; }
      k.lit.step(dt); k.push.step(dt); city.keys[i][2] = k.push.x; city.keys[i][3] = k.lit.x;
    });

    this.duck.forEach((d, i) => { d.goal = id === 'bar' && i >= 2 ? .12 : 1; city.duck[i] = Math.max(.05, d.step(dt)); });

    // night, sunrise, morning
    const sunUp = want >= 6 && !(want === 6 && b.moves.length);
    sky.dawn.goal = id === 'above' ? 1 : sunUp ? 1 : .12; sky.day.goal = id === 'above' ? 1 : 0; sky.high.goal = id === 'above' ? .95 : sunUp ? .17 : -.03; sky.turn.goal = id === 'above' ? .62 : 0;
    for (const s of Object.values(sky)) s.step(dt);
    const el = sky.high.x, tn = sky.turn.x; city.sun = [Math.sin(tn) * Math.cos(el), Math.sin(el), -Math.cos(tn) * Math.cos(el)];

    // from above: the streets close, the blocks sink, and the pages are where the page wants them
    const a = id === 'above', w = this.since;
    up.grid.goal = a && w > .10 ? 1 : 0; up.plain.goal = a && w > .30 ? 0 : 1; up.tall.goal = a && w > .62 ? 0 : 1; up.page.goal = a && w > .45 ? 1 : 0; up.exact.goal = a && w > .85 ? 1 : 0; up.cars.goal = a ? 0 : 1;
    for (const s of Object.values(up)) s.step(dt);
    const g = clamp(up.grid.x), T = this.tiles; city.pages.forEach((p, i) => {
      const [x, z] = HOME[i], t = T?.[i]; p[0] = t ? mix(x, t[0], g) : x; p[1] = t ? mix(z, t[1], g) : z; p[2] = t ? mix(1, t[2], g) : 1; p[3] = this.load[i];
    });
    Object.assign(city.look, { rise: this.rise, dawn: sky.dawn.x, day: sky.day.x, tall: clamp(up.tall.x), plain: clamp(up.plain.x), page: clamp(up.page.x), exact: clamp(up.exact.x), windows: (1 - clamp(up.page.x)) * (1 - .72 * clamp(sky.dawn.x - .12)), wet: 1 - clamp(sky.day.x * 2), cars: clamp(up.cars.x), haze: .030, clear: a ? 14 : mix(6, 7.5, clamp(want)), time: city.look.time + dt });
    this.settled = a && w > 1.2 && up.exact.x > .996 && up.tall.x < .004 && up.grid.x > .9985 && Math.abs(cam.pitch.x - Math.PI / 2) < .002 && Math.abs(cam.pitch.v) < .01;
    city.step(dt);
  }

  // Straight above, at the height where a page is exactly as wide as its tile on the screen.
  above() {
    const { canvas } = this.city, W = canvas.clientWidth, H = canvas.clientHeight, r = this.rects; if (!r) return;
    const unit = PAGE_W / r[0][2], fov = 34; this.tiles = r.map(([x, y, w, h]) => [(x + w / 2 - W / 2) * unit, (y + h / 2 - H / 2) * unit, w / r[0][2]]);
    this.place({ at: [0, 0, 0], yaw: 0, pitch: Math.PI / 2, far: (H * unit) / (2 * Math.tan((fov * Math.PI) / 360)), fov, t: 1.25 });
  }
}
const b_r = () => .062;
