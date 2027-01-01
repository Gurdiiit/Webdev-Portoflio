// Springs for the Work and Solutions pages.
//
// Each spring is solved exactly, so a slow frame never makes it overshoot more than it
// should. All of them run on one clock, and that clock can be stepped by hand: open a page
// with ?film and call __step(ms) to look at any moment of any move, however slow the machine.

import { steps, stride } from '../stride.js';

// response: seconds to first reach the target. damp: 1 lands dead, lower numbers ring longer.
// The four names shared by the whole site are press, pop, settle and stretch.
export const FEEL = {
  press: { response: 0.16, damp: 0.86 },    // a finger goes down
  release: { response: 0.44, damp: 0.4 },   // and comes off again
  pop: { response: 0.38, damp: 0.56 },      // small things arriving
  settle: { response: 0.62, damp: 0.82 },   // panels, and anything large
  stretch: { response: 0.58, damp: 0.52 },  // things that travel or give way
};

const live = new Set();     // springs on the move
const dirty = new Set();    // drawings that one of their springs has asked for
const ticks = new Set();    // things that run every frame for a while
let timers = [];

export const clock = { now: 0, manual: typeof location !== 'undefined' && /[?&]film\b/.test(location.search) };
let raf = 0, last = 0; const far = stride();

const busy = () => live.size || dirty.size || ticks.size || timers.length;
function wake() {
  if (clock.manual || raf) return;
  last = performance.now();
  raf = requestAnimationFrame(frame);
}
function frame(t) {
  // a tab that was asleep picks up where it left off instead of jumping
  const dt = Math.max(0.001, far((t - last) / 1000));
  last = t;
  steps(dt, move); show(dt);
  raf = busy() ? requestAnimationFrame(frame) : 0;
}
/** the clock, what waits on it and the springs: in small steps */
function move(dt) {
  clock.now += dt;
  if (timers.length) {
    const due = timers.filter((o) => o.at <= clock.now);
    if (due.length) { timers = timers.filter((o) => o.at > clock.now); due.sort((a, b) => a.at - b.at).forEach((o) => o.fn()); }
  }
  for (const s of live) s.step(dt);
}
/** what draws: once a picture, however many steps the clock took for it */
function show(dt) {
  for (const f of ticks) f(dt, clock.now);
  if (dirty.size) { const list = [...dirty]; dirty.clear(); for (const o of list) o.draw(clock.now, dt); }
}
export function advance(dt) { move(dt); show(dt); }
/** Draw what is waiting now instead of on the next frame: for things that must be right the first time they are seen. */
export function flush() { const list = [...dirty]; dirty.clear(); for (const o of list) o.draw(clock.now, 0); }
// Between two steps the page gets a moment to run whatever was waiting on the clock.
if (clock.manual) window.__step = async (ms, n = 1) => { for (let i = 0; i < n; i++) { advance(ms / 1000 / n); for (let k = 0; k < 6; k++) await null; } };

/** Run fn after so many seconds on the shared clock. Returns a way to call it off. */
export function after(sec, fn) {
  const o = { at: clock.now + sec, fn };
  timers.push(o); wake();
  return () => { timers = timers.filter((x) => x !== o); };
}
/** Run fn(dt, now) every frame until the returned function is called. */
export function every(fn) { ticks.add(fn); wake(); return () => ticks.delete(fn); }

/** Several springs that share one drawing: however many of them move, it is drawn once a frame. */
export function drawing(draw) {
  const o = { draw, ask() { dirty.add(o); wake(); }, spring: (x, feel) => new Spring(x, feel, o) };
  return o;
}

export class Spring {
  /** on: either a function (x, v), or a drawing() that several springs share */
  constructor(x = 0, feel = FEEL.settle, on = null) {
    this.x = this.to = x; this.v = 0; this.rest = 0.0006;
    this.fn = typeof on === 'function' ? on : null; this.host = on && on.ask ? on : null;
    this.feel(feel);
  }
  feel(f) { this.w = (2 * Math.PI) / f.response; this.z = Math.min(1, f.damp); return this; }
  /** go there at once */
  set(x) { this.x = this.to = x; this.v = 0; live.delete(this); this.tell(); return this; }
  /** go there on the spring, from wherever it is and at whatever speed it already has */
  go(to, f) { if (f) this.feel(f); if (to === this.to && !live.has(this) && this.x === to) return this; this.to = to; live.add(this); wake(); return this; }
  /** a push, in units a second */
  kick(v) { this.v += v; live.add(this); wake(); return this; }
  get moving() { return live.has(this); }
  tell() { if (this.fn) this.fn(this.x, this.v); if (this.host) this.host.ask(); }
  step(dt) {
    const { z, w } = this, a = this.x - this.to;
    if (z < 1) {
      const d = w * Math.sqrt(1 - z * z), b = (this.v + z * w * a) / d, e = Math.exp(-z * w * dt), c = Math.cos(d * dt), s = Math.sin(d * dt);
      this.x = this.to + e * (a * c + b * s);
      this.v = e * (d * (b * c - a * s) - z * w * (a * c + b * s));
    } else {
      const b = this.v + w * a, e = Math.exp(-w * dt);
      this.x = this.to + e * (a + b * dt);
      this.v = e * (b - w * (a + b * dt));
    }
    const r = this.rest;
    if (Math.abs(this.x - this.to) < r && Math.abs(this.v) < r * 8) { this.x = this.to; this.v = 0; live.delete(this); }
    this.tell();
  }
}

export const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, t) => a + (b - a) * t;
/** where v sits between a and b, as a number from 0 to 1 */
export const ramp = (v, a, b) => clamp((v - a) / (b - a));
export const smooth = (t) => t * t * (3 - 2 * t);
