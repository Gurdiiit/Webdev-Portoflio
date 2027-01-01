// First light, told. One small light is the next customer: it leaves the traffic, runs up the
// avenue and taps its way through a store, block by block, until the order lands in the
// dashboard and the sun comes up. Scrolling only says WHEN the next step starts; every move
// then runs on its own time, so a fast flick never leaves anything half done.
import { PAGES, KEYS, HOME, PAGE_W, PAGE_H } from '../city/index.js';
import { clamp, mix, span, smooth } from '../lib/gl.js';
import { BOTTLE, OUT } from './leave.js';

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
const LIGHT = [0, 0, .55, .30, 1.0, .80]; // in the morning the pages take their colours one after the other, from the dashboard outward
const DUCK = [0, 0, .5, .75, .9, 1.05];    // and their blocks stand up once the camera has gone over them

// what the camera looks at, from where, and how much of the city has to fit: [wide, tall]
const CAMERA = {
  rest: { at: [0, 1.86, 1.5], yaw: 0, pitch: .10, far: 8, fov: 40, sy: -.45, tall: { at: [0, 1.7, .6], far: 8.6, fov: 48, sy: -.30 }, t: 1.5 },
  chase: { yaw: -.05, pitch: .20, far: 3.4, fov: 58, sy: .05, t: .85 },
  search: { at: [...ins(on(470, 60), .3)], yaw: .34, pitch: .56, fit: [5.4, 3.0], fov: 38, t: 1.15 },
  load: { at: [...ins(on(330, 200), .1)], yaw: .16, pitch: .80, fit: [7.3, 4.9], fov: 34, t: 1.3 },
  photo: { at: [...ins(on(166, 236), .98)], yaw: .42, pitch: .33, fit: [4.4, 3.05], fov: 34, sx: .17, sy: .10, t: 1.2, tall: { fit: [4.2, 3.6], sx: 0, sy: .20 } },
  buy: { at: [...ins(on(330, 330), .25)], yaw: .10, pitch: .60, fit: [4.7, 2.7], fov: 36, t: 1.0 },
  pay: { at: [...ins(on(540, 300), .3)], yaw: -.26, pitch: .58, fit: [3.5, 2.9], fov: 36, t: 1.0 },
  bar: { at: [DX + .55, .78, DZ + 1.05], yaw: .10, pitch: .17, far: 3.5, fov: 50, sx: .10, sy: -.06, tall: { at: [DX + .9, .80, DZ + 1.15], far: 4.0, fov: 58, sx: 0, sy: .12 }, t: 1.35 },
  morning: { at: [-.1, .35, 1.2], yaw: .36, pitch: .28, fit: [16.2, 11.3], fov: 44, sx: -.02, sy: -.10, t: 1.8, tall: { at: [-2.2, .6, .2], yaw: .20, pitch: .30, far: 17, fit: 0, fov: 46, sx: 0, sy: -.05 } },
};
function ins([x, z], y) { return [x, y, z]; }

// Where the name of each project stands in the morning: a place on its page (px), how high over the
// street, how long its post is (px) and which side of the post it hangs on (0 left, .5 middle, 1 right).
// `tall`: the same on a phone held upright, where three projects stand in a row.
export const SIGNS = [
  { at: [162, 247], high: 2.18, post: 22, hang: .5, wait: .50 }, { at: [560, 70], high: .55, post: 46, hang: .5, wait: .75 }, { at: [128, 60], high: .72, post: 30, hang: .3, wait: 1.15, tall: { at: [618, 300], high: .1, post: 22, hang: .12 } },
  { at: [397, 214], high: 1.35, post: 24, hang: .5, wait: .95 }, { at: [455, 176], high: 2.66, post: 22, hang: .5, wait: 1.75, tall: { at: [392, 400], high: .05, post: -18, hang: .2, still: 1 } }, { at: [40, 392], high: .05, post: -14, hang: 0, wait: 1.45, tall: { off: 1 } },
];
// the taps, in order. `at` is where the light lands.
export const STOPS = [
  { id: 'rest' },
  { id: 'search', cam: 'search', page: 'store', key: 'search' },
  { id: 'load', cam: 'load', page: 'store', key: 'price' },
  { id: 'photo', cam: 'photo', page: 'store', key: 'photo' },
  { id: 'buy', cam: 'buy', page: 'store', key: 'buy' },
  { id: 'pay', cam: 'pay', page: 'store', key: 'pay' },
  { id: 'bar', cam: 'bar', page: 'dash', key: 'bar' },
  { id: 'morning', cam: 'morning' },
  { id: 'above' },
];
export const LAST = STOPS.length - 1;

export class Story {
  constructor(city, { phone }) {
    Object.assign(this, { city, phone, stop: 0, was: 0, clock: 0, time: 0 });
    this.cam = Object.fromEntries(['x', 'y', 'z', 'yaw', 'pitch', 'far', 'fov', 'sx', 'sy'].map((k) => [k, new Ease(0)]));
    this.keys = KEYS.map(() => ({ push: new Bounce(0, .34, .5), lit: new Ease(0, .35) }));
    this.load = PAGES.map(() => 0);
    this.sky = { dawn: new Ease(.12, 2.4), day: new Ease(0, 1.5), high: new Ease(-.03, 2.6), turn: new Ease(0, 1.6), beam: new Ease(0, 1.3), gold: new Ease(0, 1.3), far: new Ease(0, 1.2) };
    this.up = { grid: new Ease(0, .95), side: new Ease(0, .80), tall: new Ease(1, .75), plain: new Ease(1, .85), page: new Ease(0, .8), exact: new Ease(0, .55), cars: new Ease(1, .7) };
    this.duck = PAGES.map(() => new Bounce(1, .55, .25));
    this.out = Object.fromEntries(Object.entries(OUT).map(([n, o]) => [n, new Bounce(0, o.time, o.bounce)])); this.arms = new Bounce(0, .5, .38); this.spin = 0;
    this.names = SIGNS.map((q) => (phone ? { ...q, ...q.tall } : q)); this.signs = SIGNS.map(() => new Bounce(0, .42, .34));
    this.rise = 0;                        // the city coming up behind the loader
    this.ball = { at: [WAIT[0], .07, WAIT[1] - 60], squash: new Bounce(1, .32, .55), moves: [], on: 0, v: [0, 0, 0] };
    this.tiles = null; this.lean = [new Ease(0, .7), new Ease(0, .7)]; this.start = 0;
    this.place(CAMERA.rest, true);
  }

  // ---- the camera
  frame(c) {
    const { canvas } = this.city, aspect = canvas.clientWidth / canvas.clientHeight, s = this.phone && c.tall ? { ...c, ...c.tall } : c;
    let far = s.far, sy = s.sy || 0;
    if (s.fit) { const t = Math.tan((s.fov * Math.PI) / 360); far = Math.max(s.fit[0] * (this.phone && !c.tall ? .74 : 1) / (2 * t * aspect), s.fit[1] / (2 * t)); if (this.phone && !c.tall) sy = .16; }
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
  // on top of the bottle, wherever it is swinging, once the bottle is there at all
  capOf() { const T = this.city.things; if (!T?.ready) return this.roof('store', 'photo'); const o = this.out.bottle.x, a = (1 - o) * Math.PI / 2, p = this.city.pages[0], z = mix(BOTTLE.base, BOTTLE.stands, clamp(o)); return [p[0] + BOTTLE.x / 100 - PAGE_W / 2, this.city.top('store') + BOTTLE.R * Math.abs(Math.sin(a)) + Math.cos(a) * BOTTLE.high + Math.abs(Math.sin(a)) * BOTTLE.R * .6, p[1] + z / 100 - PAGE_H / 2 - Math.sin(a) * BOTTLE.high]; }
  spotOf(stop) { return stop.id === 'rest' ? [WAIT[0], .07, WAIT[1]] : stop.id === 'photo' ? this.capOf() : this.roof(stop.page, stop.key); }
  go(from, to) {
    const m = this.ball.moves, dir = Math.sign(to - from), day = LAST - 1;
    if (dir > 0 && to >= day && from < day - 1) { m.length = 0; from = day - 1; } // flicked right through: no need to walk every stop
    for (let i = from + dir; i !== to + dir; i += dir) {
      const s = STOPS[i], a = STOPS[i - dir];
      if (s.id === 'morning' && dir > 0) { m.push({ kind: 'away', stop: i, t: .75 }); continue; }
      if (s.id === 'above' || a.id === 'above') { m.push({ kind: 'gone', stop: i, t: .01 }); continue; }
      if (a.id === 'morning') { this.ball.back = true; m.push({ kind: 'hop', to: this.spotOf(s), stop: i, t: .6, high: .6 }); continue; }
      if (a.id === 'rest' && s.id === 'search') { m.push({ kind: 'run', to: [-.30, .07, -4.9], stop: i, t: 1.0 }); m.push({ kind: 'hop', to: this.spotOf(s), stop: i, land: 1, t: .62, high: 1.25 }); continue; }
      if (s.id === 'rest') { m.push({ kind: 'hop', to: [-.30, .07, -4.9], stop: i, t: .45, high: .9 }); m.push({ kind: 'run', to: this.spotOf(s), stop: i, t: .9 }); continue; }
      if (s.id === 'photo' && dir > 0 && this.city.things?.ready && this.out.bottle.x < .5) { // it lands on the foot of the lying bottle, and the bottle throws it up on its own cap
        const [x, z] = on(BOTTLE.x, BOTTLE.base + 7); m.push({ kind: 'hop', to: [x, this.city.top('store') + .02, z], stop: i, land: 1, tip: 1, t: .56, high: .85 }); m.push({ kind: 'cap', stop: i, land: 2, t: .74, high: .62 }); continue; }
      const p = this.spotOf(a), q = this.spotOf(s), d = Math.hypot(q[0] - p[0], q[2] - p[2]);
      m.push({ kind: 'hop', to: q, stop: i, land: 1, t: clamp(.40 + d * .075, .48, .95), high: .55 + d * .20 });
    }
    // the sun is already coming up and it still has stops to make: it finishes the jump it is in and goes home
    if (dir > 0 && to >= day && m.length > 3) m.splice(0, m.length, ...(m[0].from ? [m[0]] : []), ...m.slice(1).filter((q) => q.kind === 'away' || q.kind === 'gone'));
  }
  land(i, how = 1) {
    const s = STOPS[i], k = KEYS.indexOf(s.key), [x, , z] = this.ball.at, big = s.id === 'bar' ? 1.4 : 1;
    this.ball.squash.x = .45; this.ball.squash.v = 0;
    if (how === 2) { this.nod = 1; return; } // on the cap: the bottle only nods
    this.keys[k].push.v -= 7 * big; this.keys[k].lit.goal = 1.25;
    this.city.push(x, z, .9, -1.9 * big); this.city.shine(x, z, 1.1, 1);
    if (s.id === 'bar') { this.keys[k].push.kind(.62, .42); this.keys[k].push.goal = 1.35; }
    if (i === this.stop) this.said?.(i);
  }

  // ---- one slice of time. `want` is the stop the scroll has reached.
  step(dt, want) {
    this.time += dt; const { city, ball: b, cam, sky, up } = this;
    if (want !== this.stop) {
      const from = this.from = this.stop; this.stop = want; this.since = 0;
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
      else if (m.kind === 'cap') { const q = this.capOf(), top = Math.max(m.from[1], q[1]) + m.high, a = Math.sqrt(top - m.from[1]), c = Math.sqrt(Math.max(.001, top - q[1])), u = p * (a + c) - a, e = smooth(p); b.at = [mix(m.from[0], q[0], e), top - u * u + b_r(b), mix(m.from[2], q[2], e)]; }
      else if (m.kind === 'hop') { const top = Math.max(m.from[1], m.to[1]) + m.high, a = Math.sqrt(top - m.from[1]), c = Math.sqrt(Math.max(.001, top - m.to[1])), u = p * (a + c) - a; b.at = [mix(m.from[0], m.to[0], p), top - u * u + b_r(b), mix(m.from[2], m.to[2], p)]; }
      else if (m.kind === 'away') { b.gone = p; const e = this.corner?.() || [0, 0, 0]; const q = p * p * (3 - 2 * p); b.at = [mix(m.from[0], e[0], q), mix(m.from[1], e[1], q) + Math.sin(p * Math.PI) * 1.2, mix(m.from[2], e[2], q)]; }
      if (p >= 1) { b.moves.shift(); if (m.tip) { const o = this.out.bottle; o.goal = 1; o.v = Math.max(o.v, 5.2); } if (m.land && this.dir >= 0) this.land(m.stop, m.land); else if (m.kind === 'away') this.home?.(); }
    } else if (id === 'rest') { // waiting at the crossing, breathing
      const q = this.start > 0 ? Math.min(1, (this.time - this.start) / 2.1) : 0, e = 1 - (1 - q) ** 3;
      b.at = [WAIT[0], .07 + (q >= 1 ? Math.abs(Math.sin((this.time - this.start) * 2.6)) ** 1.4 * .075 : 0), WAIT[1] - 44 * (1 - e)]; b.on = this.start > 0 ? smooth(span(q, .02, .3)) : 0;
      if (q >= 1) { const w = Math.abs(Math.sin((this.time - this.start) * 2.6)); if (w < .12) b.squash.goal = .72; else b.squash.goal = 1; }
    } else if (id === 'photo') { const r = this.capOf(); b.at = [r[0], r[1] + b_r(b), r[2]];
    } else if (id !== 'above' && id !== 'morning') { const r = this.spotOf(STOPS[want]), k = this.keys[KEYS.indexOf(STOPS[want].key)]; b.at = [r[0], r[1] + Math.max(k.push.x, -.3) + b_r(b), r[2]]; }
    const high = id === 'above' || id === 'morning';
    if (high && !m) b.on = 0; else if (id !== 'rest' || m) b.on = m?.kind === 'away' ? 1 - span(m.p, .8, 1) : m?.kind === 'gone' ? 0 : 1;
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
    const over = (id === 'morning' && this.from === want - 1) || (id === 'bar' && this.from === want + 1) ? smooth(span(this.since, 0, .55)) * (1 - smooth(span(this.since, .55, 2.0))) * 1.1 : 0;
    Object.assign(city.cam, { at: [cam.x.x, cam.y.x + over, cam.z.x], yaw: cam.yaw.x + loose * (lx * .055 * drift + Math.sin(this.time * .23) * .010), pitch: clamp(cam.pitch.x - loose * ly * .018 * drift, 0, Math.PI / 2), far: cam.far.x + (id === 'rest' ? (1 - smooth(clamp(this.rise * .72))) * 1.6 : 0), fov: cam.fov.x, sx: cam.sx.x, sy: cam.sy.x });

    // the pages: the store loads at its stop, the dashboard as the order flies in, the rest with the day
    const goal = PAGES.map((p, i) => (id === 'above' ? 1 : id === 'morning' ? (this.dir < 0 || this.since > LIGHT[i] ? 1 : 0) : i === 0 ? (want >= 2 && !(want === 2 && m && m.stop < 2) ? 1 : 0) : i === 1 ? (want >= 6 && !(m && m.stop < 6) ? 1 : 0) : 0));
    this.load = this.load.map((l, i) => l + clamp(goal[i] - l, -dt / .6, dt / (i === 0 ? 1.45 : i === 1 ? 1.1 : 1.0)));
    this.keys.forEach((k, i) => {
      const at = STOPS.findIndex((s) => s.key === KEYS[i]);
      if (at < 0 || want < at) { k.lit.goal = 0; k.push.goal = 0; }
      if (high) { k.push.goal = 0; k.lit.goal = 1; }
      if (id === 'bar' && KEYS[i] === 'bar' && this.dir < 0) { k.push.goal = 1.35; k.lit.goal = 1.25; }
      k.lit.step(dt); k.push.step(dt); city.keys[i][2] = k.push.x; city.keys[i][3] = k.lit.x;
    });

    // the products: out of their photos, and back into them before the camera is overhead
    const T = city.things, since = this.since; for (const [n, o] of Object.entries(this.out)) {
      const q = OUT[n], up = n === 'bottle' ? (want > 3 && want < LAST) || (want === 3 && (o.goal === 1 || this.dir < 0)) : id === 'morning' && (this.dir < 0 || since > q.wait); if (n === 'bottle' && want < 3) o.goal = 0; else o.goal = up ? 1 : 0;
      if (o.goal) o.kind(q.time, q.bounce); else o.kind(q.back || .42, 0); o.step(dt); if (!o.goal && o.x < .002) o.set(0); if (T) T.out[n] = Math.max(0, o.x); }
    if (this.nod) { this.out.bottle.v -= .55; this.nod = 0; }
    this.arms.goal = this.out.glasses.x > .55 ? 1 : 0; this.arms.step(dt); this.spin += dt * .32; if (T) { T.open = this.arms.x; T.spin = this.spin - (1 - Math.min(1, this.out.drill.x)) * 11; T.lit = clamp(this.keys[KEYS.indexOf('photo')].lit.x, .82, 1.25); }

    this.signs.forEach((g, i) => { g.goal = id === 'morning' && (this.dir < 0 ? since > .5 + i * .05 : since > SIGNS[i].wait && !this.names[i].off) ? 1 : 0; if (!g.goal) g.kind(.26, 0); else g.kind(.42, .34); g.step(dt); if (!g.goal && g.x < .01) g.set(0); });

    this.duck.forEach((d, i) => { d.goal = (id === 'bar' && i >= 2) || (id === 'morning' && this.dir > 0 && this.since < DUCK[i]) ? .12 : 1; city.duck[i] = Math.max(.05, d.step(dt)); });

    // night, sunrise, morning
    const sunUp = want >= 6 && !(want === 6 && b.moves.length), am = id === 'morning';
    sky.dawn.goal = id === 'above' ? 1 : sunUp ? 1 : .12; sky.day.goal = id === 'above' ? 1 : 0; sky.high.goal = am ? .075 : id === 'above' ? .4 : sunUp ? .17 : -.03; sky.turn.goal = high ? (this.phone ? -.07 : .12) : 0; sky.beam.goal = high ? 1 : 0; sky.gold.goal = am ? 1 : id === 'bar' && sunUp ? .30 : 0; sky.far.goal = am ? 1 : 0;
    for (const s of Object.values(sky)) s.step(dt);
    const el = sky.high.x, tn = sky.turn.x; city.sun = [Math.sin(tn) * Math.cos(el), Math.sin(el), -Math.cos(tn) * Math.cos(el)];
    const be = mix(mix(el, .475, sky.beam.x), .95, sky.day.x), bt = mix(mix(tn, 1.0, sky.beam.x), .62, sky.day.x); city.beam = [Math.sin(bt) * Math.cos(be), Math.sin(be), -Math.cos(bt) * Math.cos(be)]; city.bright = mix(1, 1.15, sky.gold.x);

    // from above: the streets close, the blocks sink, and the pages are where the page wants them
    const a = id === 'above', w = this.since;
    up.grid.goal = a && w > .22 ? 1 : 0; up.side.goal = a && w > (this.phone ? .62 : .26) ? 1 : 0; up.plain.goal = a && w > .34 ? 0 : 1; up.tall.goal = a && w > .66 ? 0 : 1; up.page.goal = a && w > .48 ? 1 : 0; up.exact.goal = a && w > .90 ? 1 : 0; up.cars.goal = a ? 0 : 1;
    for (const s of Object.values(up)) s.step(dt);
    const g = clamp(up.grid.x), gs = clamp(up.side.x), tiles = this.tiles; city.pages.forEach((p, i) => {
      const [x, z] = HOME[i], t = tiles?.[i]; p[0] = t ? mix(x, t[0], gs) : x; p[1] = t ? mix(z, t[1], g) : z; p[2] = t ? mix(1, t[2], g) : 1; p[3] = this.load[i];
    });
    Object.assign(city.look, { rise: this.rise, dawn: sky.dawn.x, day: sky.day.x, tall: clamp(up.tall.x), plain: clamp(up.plain.x), page: clamp(up.page.x), exact: clamp(up.exact.x), windows: (1 - clamp(up.page.x)) * (1 - .72 * clamp(sky.dawn.x - .12)) * (1 - .7 * clamp(sky.gold.x)), wet: (1 - clamp(sky.day.x * 2)) * mix(1, .4, clamp(sky.gold.x)), cars: clamp(up.cars.x), gold: clamp(sky.gold.x), haze: mix(mix(.0195, .030, clamp((sky.dawn.x - .12) * 1.5)), .024, sky.far.x), clear: a ? 14 : mix(mix(6, 7.5, clamp(want)), 13, sky.far.x), time: city.look.time + dt });
    this.settled = a && w > 1.2 && up.exact.x > .996 && up.tall.x < .004 && up.grid.x > .9985 && up.side.x > .9985 && Math.abs(cam.pitch.x - Math.PI / 2) < .002 && Math.abs(cam.pitch.v) < .01;
    city.step(dt);
  }

  // where a project's name belongs on the screen right now: x, y, how far it is out
  sign(i) {
    const q = this.names[i], p = this.city.pages[i], o = this.out, up = q.still ? 1 : i === 0 ? clamp(o.bottle.x) : i === 3 ? clamp(o.coffee.x) : i === 4 ? clamp(o.drill.x) : 1;
    const [x, y, w] = this.city.project([p[0] + (q.at[0] / 100 - PAGE_W / 2) * p[2], q.high * up, p[1] + (q.at[1] / 100 - PAGE_H / 2) * p[2]]); return [x, y, w > 0 ? this.signs[i].x : 0];
  }
  // the page under a point of the screen, in the morning
  pageAt(x, y) { const q = this.stop === LAST - 1 && this.city.under(x, y, .3); return q ? HOME.findIndex(([a, b]) => Math.abs(q[0] - a) < PAGE_W / 2 && Math.abs(q[2] - b) < PAGE_H / 2) : -1; }
  nudge(i) { const n = ['bottle', '', 'glasses', 'coffee', 'drill', 'coasters'][i]; if (n) this.out[n].v += n === 'drill' ? 1.2 : 2.4; else this.keys[KEYS.indexOf('bar')].push.v += 5; this.city.push(HOME[i][0], HOME[i][1], 1.6, 1.1); }

  // Straight above, at the height where a page is exactly as wide as its tile on the screen.
  above() {
    const { canvas } = this.city, W = canvas.clientWidth, H = canvas.clientHeight, r = this.rects; if (!r) return;
    const unit = PAGE_W / r[0][2], fov = 34; this.tiles = r.map(([x, y, w, h]) => [(x + w / 2 - W / 2) * unit, (y + h / 2 - H / 2) * unit, w / r[0][2]]);
    this.place({ at: [0, 0, 0], yaw: 0, pitch: Math.PI / 2, far: (H * unit) / (2 * Math.tan((fov * Math.PI) / 360)), fov, t: 1.25 });
  }
}
const b_r = () => .062;
