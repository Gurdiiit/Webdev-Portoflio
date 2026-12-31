// How everything in the form moves. Five named springs, one loop, and a handful of moves
// built from them. A look can retune the springs or replace a move (see README.md); the
// form itself only ever says what has happened.

// Seconds until it feels done, and how much it bounces (0 to 1). The names are the site's.
export const springs = {
  tap: [0.2, 0.3], //     presses, keys, switches
  pop: [0.32, 0.3], //    small things arriving
  land: [0.42, 0.3], //   panels and tiles reaching their place
  turn: [0.46, 0.2], //   something turning over
  travel: [0.55, 0.2], // one thing crossing the screen
};
// How far a thing may squash before it stops looking solid. Text blocks never do.
export const limits = { small: 0.1, large: 0.05 };

/* ---------- the loop ---------- */
const busy = new Set();
let frame = 0, last = 0, late = 0;
function loop(now) {
  // One late picture is swallowed, so that nothing jumps. Where every picture is late the
  // clock keeps real time instead, or everything would run in slow motion.
  const gone = Math.max(0, now - last) / 1000;
  late = gone > 0.05 ? late + 1 : 0;
  const dt = Math.min(late > 2 ? 0.34 : 0.05, gone);
  last = now;
  for (const mover of busy) if (mover.step(dt)) busy.delete(mover);
  frame = busy.size ? requestAnimationFrame(loop) : 0;
}
function wake(mover) {
  busy.add(mover);
  if (!frame) { last = performance.now(); frame = requestAnimationFrame(loop); }
}

// One value on a spring, solved exactly for the time that has passed, so a slow frame
// never makes it jump or run away.
class Spring {
  constructor(x) { this.x = x; this.v = 0; this.to = x; this.wait = 0; this.tune('land'); }
  tune(name) {
    const [seconds, bounce] = Array.isArray(name) ? name : springs[name];
    this.w = (2 * Math.PI) / seconds; this.z = Math.max(0.05, 1 - bounce);
  }
  step(dt) {
    if (this.wait > 0) { this.wait -= dt; if (this.wait > 0) return false; dt = -this.wait; this.wait = 0; }
    const { w, z } = this, d = this.x - this.to;
    if (z < 1) {
      const wd = w * Math.sqrt(1 - z * z), e = Math.exp(-z * w * dt), c = Math.cos(wd * dt), s = Math.sin(wd * dt);
      const v = this.v;
      this.x = this.to + e * (d * (c + (z * w * s) / wd) + (v * s) / wd);
      this.v = e * (v * (c - (z * w * s) / wd) - (d * w * w * s) / wd);
    } else {
      const e = Math.exp(-w * dt), k = this.v + w * d;
      this.x = this.to + (d + k * dt) * e;
      this.v = (this.v - w * k * dt) * e;
    }
    return Math.abs(this.x - this.to) < 0.0015 * this.span && Math.abs(this.v) < 0.02 * this.span;
  }
}

/* ---------- moving an element ---------- */
const REST = { x: 0, y: 0, sx: 1, sy: 1, r: 0, rx: 0 };
const paint = {
  // the ordinary case: everything goes into one transform
  default(el, s) {
    const g = (k) => (s[k] ? s[k].x : REST[k]);
    const rx = g('rx');
    el.style.transform = `${rx ? 'perspective(900px) ' : ''}translate3d(${g('x').toFixed(2)}px,${g('y').toFixed(2)}px,0)${g('r') ? ` rotate(${g('r').toFixed(3)}deg)` : ''}${rx ? ` rotateX(${rx.toFixed(2)}deg)` : ''} scale(${g('sx').toFixed(4)},${g('sy').toFixed(4)})`;
  },
};
class Mover {
  constructor(el, draw) { this.el = el; this.s = {}; this.draw = draw || paint.default; this.done = null; }
  step(dt) {
    let still = true;
    for (const k in this.s) if (!this.s[k].step(dt)) still = false;
    if (still) for (const k in this.s) { this.s[k].x = this.s[k].to; this.s[k].v = 0; }
    this.draw(this.el, this.s);
    if (still) {
      // at rest the element is left as the style sheet has it
      if (this.draw === paint.default && Object.keys(this.s).every((k) => this.s[k].x === REST[k])) this.el.style.transform = '';
      const done = this.done; this.done = null; done?.();
    }
    return still && !busyAgain(this);
  }
}
const busyAgain = (m) => Object.values(m.s).some((s) => s.x !== s.to || s.v !== 0);
const movers = new WeakMap();

// move(el, { y: 4, sy: 0.94 }, 'tap'): sends an element somewhere on a named spring. Called
// again halfway, it carries on from where it is, at the speed it has.
export function move(el, to, name = 'land', { from, delay = 0, draw, done, push } = {}) {
  let m = movers.get(el);
  if (!m) movers.set(el, (m = new Mover(el, draw)));
  if (draw) m.draw = draw;
  if (m.done && done !== undefined) m.done();
  if (done !== undefined) m.done = done;
  for (const k in to) {
    const start = from && k in from ? from[k] : undefined;
    let s = m.s[k];
    if (!s) s = m.s[k] = new Spring(start ?? REST[k] ?? to[k]);
    else if (start !== undefined) { s.x = start; s.v = 0; }
    s.to = to[k];
    s.span = Math.max(Math.abs(s.x - s.to), /^s[xy]$/.test(k) ? 0.02 : 1);
    s.tune(name);
    s.wait = delay / 1000;
    if (push && k in push) s.v += push[k];
  }
  if (from) m.draw(el, m.s);
  wake(m);
  return m;
}
// Put it there now, without moving.
export function put(el, at, draw) {
  let m = movers.get(el);
  if (!m) movers.set(el, (m = new Mover(el, draw)));
  if (draw) m.draw = draw;
  for (const k in at) { const s = (m.s[k] ||= new Spring(at[k])); s.x = s.to = at[k]; s.v = 0; s.span = 1; }
  m.draw(el, m.s);
}
// A knock: something already in its place is set moving, and its springs bring it back.
export function shove(el, x, y) {
  const m = movers.get(el);
  if (!m?.s.x) return;
  m.s.x.v += x; m.s.y.v += y;
  m.s.x.tune('land'); m.s.y.tune('land');
  wake(m);
}
export const where = (el, k) => movers.get(el)?.s[k]?.x;
export const halt = (m) => { if (m) busy.delete(m); };
export function stop(el) { const m = movers.get(el); if (m) { busy.delete(m); movers.delete(el); el.style.transform = ''; } }

/* ---------- squash and stretch ---------- */
// Flatter means wider by as many pixels, so a thing keeps its bulk and a long one never runs
// into its neighbour. `shape` is its height over its width.
export const squash = (by, shape = 1) => ({ sx: 1 / (1 - by * Math.min(1, shape)), sy: 1 - by });
export const shape = (el) => el.offsetHeight / (el.offsetWidth || 1);

// Everything that can be pressed goes down under the finger and comes back with a bounce.
// The face moves; the edge under it stays, which is what makes it read as a key.
export function pressable(root, { press, release } = {}) {
  let held = null;
  const face = (t) => t.closest?.('[data-tk-press]');
  const down = (el) => { held = el; el.classList.add('is-down'); const f = el.querySelector('[data-face]') || el; const by = Number(el.dataset.tkPress) || limits.small * 0.6; move(f, { y: depth(el), ...squash(by, shape(f)) }, [0.09, 0]); press?.(el); };
  const up = () => {
    if (!held) return;
    const el = held; held = null;
    el.classList.remove('is-down');
    const f = el.querySelector('[data-face]') || el;
    move(f, { y: rest(el), sx: 1, sy: 1 }, 'tap', { push: { sy: 1.6, sx: -1.4 * Math.min(1, shape(f)) } });
    release?.(el);
  };
  root.addEventListener('pointerdown', (e) => { if (e.button) return; const el = face(e.target); if (el && !el.disabled) down(el); });
  root.addEventListener('pointerup', up);
  root.addEventListener('pointercancel', up);
  root.addEventListener('pointerout', (e) => { if (held && !held.contains(e.relatedTarget)) up(); });
  root.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { const el = face(e.target); if (el && (el === e.target || e.target.matches('[role="combobox"]'))) down(el); } });
  root.addEventListener('keyup', up);
  root.addEventListener('focusout', (e) => { if (held?.contains(e.target)) up(); });
  // what is lit is lit from where it was touched, and under a mouse the light goes along
  const light = (e) => {
    const el = face(e.target);
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--at-x', `${(e.clientX - r.left).toFixed(0)}px`);
    el.style.setProperty('--at-y', `${(e.clientY - r.top).toFixed(0)}px`);
  };
  root.addEventListener('pointerdown', light);
  root.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') light(e); }, { passive: true });
}
const px = (el, name) => parseFloat(getComputedStyle(el).getPropertyValue(name)) || 0;
const depth = (el) => px(el, '--tk-press');
const rest = (el) => (el.matches('[aria-pressed="true"]') ? px(el, '--tk-latched') : 0);
// A key that has just been switched on or off settles at its new height.
export function latch(el) { move(el.querySelector('[data-face]') || el, { y: rest(el), sx: 1, sy: 1 }, 'tap'); }

// A thumb that slides between places. Its front edge leaves first and its back edge
// follows, so it stretches on the way and closes up as it lands.
const slide = (el, s) => {
  const a = s.a.x, b = s.b.x, w = Math.max(1, b - a), full = Math.max(1, s.b.to - s.a.to);
  const thin = Math.max(1 - limits.small * 1.6, Math.min(1.04, 1 - (w / full - 1) * 0.35));
  el.style.width = `${w.toFixed(2)}px`;
  el.style.transform = `translate3d(${a.toFixed(2)}px,0,0) scale(1,${thin.toFixed(4)})`;
  // the same words in the other colour lie on top, and show only where the thumb is
  const track = el.parentElement, lit = track.lastElementChild;
  lit.style.clipPath = `inset(0 ${(track.clientWidth - b).toFixed(2)}px 0 ${a.toFixed(2)}px)`;
};
export function slideTo(el, a, b, { now = false } = {}) {
  const at = where(el, 'a');
  if (now || at === undefined) return put(el, { a, b }, slide);
  const right = a > at;
  move(el, right ? { b } : { a }, [0.3, 0.18], { draw: slide });
  return move(el, right ? { a } : { b }, [0.42, 0.22], { draw: slide });
}
// The same thing standing up: the highlight that runs through an open list.
const fall = (el, s) => {
  const a = s.a.x, b = s.b.x, h = Math.max(1, b - a), full = Math.max(1, s.b.to - s.a.to);
  const thin = Math.max(1 - limits.small, Math.min(1.02, 1 - (h / full - 1) * 0.12));
  el.style.height = `${h.toFixed(2)}px`;
  el.style.transform = `translate3d(0,${a.toFixed(2)}px,0) scale(${thin.toFixed(4)},1)`;
};
export function fallTo(el, a, b, { now = false } = {}) {
  const at = where(el, 'a');
  if (now || at === undefined) return put(el, { a, b }, fall);
  const low = a > at;
  move(el, low ? { b } : { a }, [0.2, 0.16], { draw: fall });
  return move(el, low ? { a } : { b }, [0.3, 0.2], { draw: fall });
}

// A box growing out of another: each edge has its own spring, so the shape is pulled
// open rather than scaled, and its corners stay round all the way.
export function grow(from, to, draw, { away = 'land', done } = {}) {
  const key = {}; // a stand-in: what is drawn belongs to the caller
  const m = new Mover(key, (_, s) => draw({ l: s.l.x, t: s.t.x, r: s.r.x, b: s.b.x, c: s.c.x }));
  const lead = Array.isArray(away) ? away : springs[away];
  const slow = [lead[0] * 1.25, lead[1] * 0.75];
  for (const k of ['l', 't', 'r', 'b', 'c']) {
    const s = (m.s[k] = new Spring(from[k]));
    s.to = to[k]; s.span = Math.max(1, Math.abs(s.x - s.to));
    // the edges with furthest to go are pulled first
    s.tune(k === 't' || k === 'c' ? lead : slow);
  }
  m.done = done;
  m.draw(key, m.s);
  wake(m);
  return m;
}

// Comes up out of nothing. Written here and not handed to the browser as an animation of its
// own: iPhones show such a thing where it will end for a few frames before it begins.
const fades = new WeakMap();
export function fade(el, ms = 160, delay = 0) {
  halt(fades.get(el));
  let t = -delay;
  const f = { step(dt) { t += dt * 1000; const p = Math.min(1, Math.max(0, t / ms)); el.style.opacity = p < 1 ? (p * (2 - p)).toFixed(3) : ''; return p >= 1; } };
  fades.set(el, f); el.style.opacity = '0'; wake(f);
}
// A list of things coming in one after another. Position springs; light only fades.
export function arrive(els, { x = 0, y = 12, gap = 28, delay = 0, name = 'land' } = {}) {
  [...els].forEach((el, i) => {
    const at = delay + i * gap;
    move(el, { x: 0, y: 0 }, name, { from: { x, y }, delay: at });
    fade(el, 160, at);
  });
}
// Something small that was not there a moment ago: it comes up from a point.
export function born(el) { if (el) move(el, { sx: 1, sy: 1 }, 'pop', { from: { sx: 0.3, sy: 0.3 } }); }
// Something small that has just changed: a value, an amount.
export function pop(el, by = 0.08) {
  if (!el) return;
  move(el, { sx: 1, sy: 1 }, 'pop', { from: { sx: 1 - by * Math.min(1, shape(el)), sy: 1 + by } });
}
// No: a short shake, for an answer that is still missing.
export function shake(el) { move(el, { x: 0 }, [0.28, 0.72], { from: { x: 0 }, push: { x: 420 } }); }
