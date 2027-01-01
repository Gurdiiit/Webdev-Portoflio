// About, version three. One drop of light goes down the page with the visitor. It gathers, falls,
// lands on the next heading (whose letters give), hops off it, and pours into the next picture.
// Everything is kept in pixels of the page, and so is the canvas it is drawn on, so the light
// and the words on it can never slide apart while a phone scrolls.
import { SPRINGS, Spring } from '../spring.js';
import { now, mix } from './spring.js';
import { shell } from './shell.js';
import { brand, onBrand, wireBrand } from './common.js';
import { DAWN, Gel, MOST } from './gel.js';
import { Letters } from './letters.js';
import { rows } from './rows.js';
import { SCENES, address } from './scenes.js';
import { steps, stride } from '../stride.js';

// how a drop moves: [seconds, bounce]
Object.assign(SPRINGS, { drop: [0.5, 0.42], squeeze: [0.2, 0.2], dash: [0.2, 0.25], plunge: [0.2, 0.05], swell: [0.66, 0.38], sunrise: [0.95, 0.34], rise: [0.6, 0.36], shut: [0.26, 0.05], row: [0.38, 0.08] });

const { talk } = shell();
const html = document.documentElement, $ = (q) => document.querySelector(q);
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const LIME = [0.824, 1, 0.227];
let R = 28, wide = false;

// ------------------------------------------------------------------ one soft box on springs
class Body {
  constructor() { for (const k of ['x', 'y', 'w', 'h']) this[k] = new Spring('drop'); Object.assign(this, { r: 99, goal: null, on: 0, wait: -1, soft: 14, tint: null, lx: 0, ly: 0 }); }
  put(x, y, w, h) { this.x.set(x); this.y.set(y); this.w.set(w); this.h.set(h); this.r = 9999; this.goal = null; this.wait = -1; this.end = false; }
  to(goal, kind, wait = 0) { this.next = goal; this.how = kind; this.wait = wait; }
  release() { this.goal = this.next; for (const k of ['x', 'y', 'w', 'h']) this[k].kind(this.how); this.wait = -1; }
  step(dt) {
    if (!this.goal) return;
    const [x, y, w, h, r] = this.goal;
    this.x.step(dt, x); this.y.step(dt, y); this.w.step(dt, w); this.h.step(dt, h);
    this.r = this.r > 999 ? Math.min(this.w.x, this.h.x) / 2 : this.r; this.r += (Math.min(r, w / 2, h / 2) - this.r) * (1 - Math.exp(-dt * 14));
    if (this.end && Math.hypot(this.x.x - x, this.y.x - y) < 14) this.on = 0;
  }
  // wider than it should be means flatter, so it keeps its bulk
  shape(top) {
    const q = this.goal ? clamp(this.w.x / Math.max(1, this.goal[2]), 0.55, 1.6) ** 0.45 : 1, w = Math.max(2, this.w.x), h = Math.max(2, this.h.x / q);
    return { x: this.x.x + this.lx, y: this.y.x + this.ly - top, w, h, r: Math.min(this.r, w / 2, h / 2), soft: this.soft, on: this.on, tint: this.tint, stray: this.stray || this.flight };
  }
}
const bodies = Array.from({ length: MOST }, () => new Body());

// ------------------------------------------------------------------ the way through the air
function hop(ax, ay, bx, by, up, most = 0.46, push = 0) {
  if (push && by > ay) { const g = 5600, T = (Math.sqrt(push * push + 2 * g * (by - ay)) - push) / g; return { T, at: (t) => [ax + ((bx - ax) * t) / T, ay + push * t + (g * t * t) / 2, (bx - ax) / T, push + g * t] }; }
  const top = Math.min(ay, by) - up; let g = 5600;
  let T = Math.sqrt((2 * (ay - top)) / g) + Math.sqrt((2 * (by - top)) / g);
  if (T > most) { g *= (T / most) ** 2; T = most; }
  const v = Math.sqrt(2 * (ay - top) * g);
  return { T, at: (t) => [ax + ((bx - ax) * t) / T, ay - v * t + (g * t * t) / 2, (bx - ax) / T, g * t - v] };
}

// ------------------------------------------------------------------ the pictures
const stages = [...document.querySelectorAll('[data-step]')].map((step, n) => {
  const id = step.dataset.step, scene = SCENES[id], el = step.querySelector('[data-stage]'), words = step.querySelector('[data-letters]');
  if (scene.html) el.insertAdjacentHTML('beforeend', scene.html);
  if (scene.late) el.classList.add('late');
  const s = { n, id, scene, step, el, words, letters: words && new Letters(words), $: (q) => el.querySelector(q), $$: (q) => [...el.querySelectorAll(q)] };
  s.beats = scene.beats || [];
  s.lastPose = () => (scene.end ? scene.end() : s.beats.map((b) => b[1]).filter((p) => p.at).pop());
  // quiet trays where the light will settle, and the words that lie on it
  if (s.beats.length) {
    const p = scene.trays || s.lastPose();
    s.trays = Object.keys(p.at).filter((i) => !(Array.isArray(scene.bare) && scene.bare.includes(+i))).map((i) => { const t = document.createElement('i'); t.className = 'tray'; el.prepend(t); return { t, i: +i }; });
    s.labels = (scene.labels || []).map(([i, text, cls = '', inset = 0, pose = null]) => {
      el.insertAdjacentHTML('beforeend', `<div class="on ${cls}" aria-hidden="true">${text}</div>`);
      return { i, el: el.lastElementChild, inset, poses: pose && [].concat(pose), live: false };
    });
  } else {
    s.own = scene.links ? s.$$('a') : scene.rows ? s.$$('details') : [s.$(scene.field)];
    s.trays = []; s.labels = [];
    if (scene.links) s.own.forEach((a) => { a.innerHTML = `<span>${a.innerHTML}</span>`; });
    if (scene.links || scene.field) s.trays = s.own.map((_, i) => { const t = document.createElement('i'); t.className = 'tray'; el.prepend(t); return { t, i }; });
  }
  s.again = (fn) => drop.again(s, fn);
  s.leak = (a, b, d) => drop.leak(s, a, b, d);
  s.lift = () => { const b = words.getBoundingClientRect(); s.letters.hit(b.left + b.width / 2, b.bottom + 40, -0.62, 3); };
  scene.ready?.(s);
  return s;
});

const real = (s, g) => (s.own ? [s.x + g[0], s.y + g[1], g[2], g[3], g[4]]
  : s.scene.whole ? [s.x + (g[0] * s.w) / 100, s.y + (g[1] * s.h) / 100, (g[2] * s.w) / 100, (g[3] * s.h) / 100, g[4] ?? 9999]
    : [s.x + g[0] * s.u, s.y + g[1] * s.u, g[2] * s.u, g[3] * s.u, (g[4] ?? 999) * s.u]);

// The boxes of links, rows and the field are wherever the page has put them.
function own(s) {
  const box = (e) => [e.offsetLeft + e.offsetWidth / 2, e.offsetTop + e.offsetHeight / 2, e.offsetWidth, e.offsetHeight, s.scene.rows ? 22 : 9999];
  if (s.scene.rows) return { at: { 0: box(s.own[s.row || 0]) }, kind: 'row', step: 0 };
  return { at: Object.fromEntries(s.own.map((e, i) => [i, box(e)])), kind: 'drop', step: s.scene.step || 0 };
}
const last = (s) => (s.own ? (s.pose ||= own(s)) : s.lastPose());

function measure() {
  wide = matchMedia('(min-width: 861px), (min-width: 600px) and (orientation: landscape)').matches; // as in drop.css
  R = clamp(innerWidth * 0.026, 25, 38);
  for (const s of stages) {
    // where it belongs, also while a row above it is still making room
    const b = s.el.getBoundingClientRect(), way = s.step.style.transform ? new DOMMatrix(getComputedStyle(s.step).transform).m42 : 0;
    Object.assign(s, { x: b.left + scrollX, y: b.top + scrollY - way, w: b.width, h: b.height, u: b.width / 100, pose: null });
    s.letters?.close();
  }
  for (const s of stages) {
    const at = s.own ? own(s).at : (s.scene.trays || last(s)).at;
    for (const { t, i } of s.trays) { const [x, y, w, h, r] = real(s, at[i]); Object.assign(t.style, { left: `${x - w / 2 - s.x}px`, top: `${y - h / 2 - s.y}px`, width: `${w}px`, height: `${h}px`, borderRadius: `${Math.min(r, w / 2, h / 2)}px` }); }
    fit(s);
  }
}
// Every word lies exactly on the box it belongs to.
function fit(s) {
  const end = s.own ? null : last(s);
  for (const l of s.labels) {
    const g = real(s, (l.poses?.at(-1) || end).at[l.i]), k = l.inset * s.u; l.goal = g;
    Object.assign(l.el.style, { left: `${g[0] - g[2] / 2 + k - s.x}px`, top: `${g[1] - g[3] / 2 + k - s.y}px`, width: `${g[2] - 2 * k}px`, height: `${g[3] - 2 * k}px` });
    if (k) l.el.style.borderRadius = `${Math.max(2, Math.min(g[4], g[2] / 2, g[3] / 2) - k)}px`;
  }
}

// how words have to move to stay on a box that is not home yet
function moved(o, g) {
  const dx = o.x - g[0], dy = o.y - g[1], sx = o.w / g[2], sy = o.h / g[3];
  return Math.abs(dx) + Math.abs(dy) < 0.05 && Math.abs(sx - 1) + Math.abs(sy - 1) < 0.001 ? '' : `translate(${dx.toFixed(2)}px,${dy.toFixed(2)}px) scale(${sx.toFixed(4)},${sy.toFixed(4)})`;
}

// ------------------------------------------------------------------ the drop
const drop = {
  at: -1, s: null, legs: [], t: 0, beat: 0, pose: null, ball: { x: 0, y: -200, vx: 0, vy: 0 }, path: [], pointer: null,

  // Go to a step. `how`: nothing = fall there; 'now' = be there.
  go(n, how) {
    if (n === this.at) return;
    const from = this.s, s = stages[n], down = n > this.at;
    this.at = n; this.s = null; this.to = s;
    if (n || this.awake) { this.wake(); delete this.toKnock; bodies.forEach((b) => { if (b.flight) { b.flight = null; b.on = 0; } }); }
    if (from) this.rest(from);
    stages.forEach((o) => { if (o.letters) o.letters.waiting = false; });
    if (down || !s.seen) s.scene.begin?.(s);
    if (down && !s.own) s.el.classList.remove('is-set');
    gel.goal = DAWN;
    const top = scrollY, end = top + innerHeight, final = !down && s.seen;
    if (how === 'now') { this.legs = []; const [x, y] = this.mouth(s); this.ball = { x, y, vx: 0, vy: 0 }; this.hold(); gel.jump = true; return this.start(s, true); }
    this.legs = [];
    const here = from ? { x: from.x + from.w / 2, y: from.y + from.h * (down ? 0.72 : 0.28) } : null;
    if (here && here.y > top - 40 && here.y < end + 40) this.legs.push({ melt: here, T: 0.16 }); // gather first
    else if (here) { this.ball = { x: wide ? here.x : innerWidth * (n % 2 ? 0.34 : 0.6), y: down ? top - R * 1.4 : end + R * 1.4, vx: 0, vy: 0 }; this.path = []; this.hold(); this.thrown = down; }
    this.legs.push({ plan: () => this.plan(s, down) });
    this.final = final; this.lt = 0;
  },
  mouth(s) {
    if (s.own) { const g = real(s, last(s).at[0]); return [g[0], g[1]]; }
    const m = s.scene.beats && s.id === 'feel' ? [10 + s.scene.now * 20, 7] : s.scene.mouth, g = real(s, [m[0], m[1], 0, 0]);
    return [g[0], g[1]];
  },
  // The way there, worked out at the moment it lets go.
  plan(s, down) {
    const { x, y } = this.ball, [mx, my] = this.mouth(s), legs = [], push = this.thrown ? 900 : 0; this.thrown = false;
    if (down && s.letters) {
      const b = s.words.getBoundingClientRect();
      if (b.top > 0 && b.top < innerHeight * 1.05) {
        const want = s.n === 0 ? b.left + b.width * 0.36 : wide ? clamp(x, b.left + 30, b.right - 30) : b.left + b.width * (s.n % 2 ? 0.3 : 0.56), l = s.letters.land(want);
        s.letters.waiting = true;
        const lx = l.x, ly = l.y + scrollY;
        legs.push({ hop: hop(x, y, lx, ly - R, y < ly - 200 ? 0 : 26, 0.46, push) }, { press: [lx, ly], T: 0.085, letters: s.letters });
        legs.push({ hop: hop(lx, ly - R, mx, my, Math.max(34, Math.min(90, Math.abs(mx - lx) * 0.16)) + (my < ly ? 20 : 0), 0.5) });
        return legs;
      }
    }
    legs.push({ hop: hop(x, y, mx, my, down ? 30 : 46, 0.5, push) });
    return legs;
  },
  // While it flies it is a ball with a short tail: three smaller ones a moment behind.
  hold(sx = 1, sy = 1) {
    const { x, y, vx, vy } = this.ball, v = Math.hypot(vx, vy);
    const back = (far) => { // the point of its way that lies this far behind it
      let [px, py] = [x, y];
      for (let i = this.path.length - 1; i >= 0; i--) { const [qx, qy] = this.path[i], d = Math.hypot(px - qx, py - qy); if (d >= far) return [px + ((qx - px) * far) / d, py + ((qy - py) * far) / d]; far -= d; px = qx; py = qy; }
      return [px, py];
    };
    bodies.forEach((b, i) => {
      if (i > 3) { b.put(x, y, R, R); b.on = 0; b.stray = null; return; }
      const [px, py] = i ? back(Math.min(v * i * 0.026, [0, 0.95, 1.75, 2.4][i] * R)) : [x, y], k = [2, 1.6, 1.12, 0.66][i] * R;
      b.put(px, py, k * (i ? 1 : sx), k * (i ? 1 : sy)); b.on = 1; b.soft = R * 0.8; b.tint = null; b.stray = null; b.lx = b.ly = 0;
    });
  },
  fly(dt) {
    const leg = this.legs[0];
    if (!leg) return;
    if (leg.plan) { this.legs.splice(0, 1, ...leg.plan()); this.lt = 0; return this.fly(dt); }
    this.lt += dt;
    const T = leg.hop ? leg.hop.T : leg.T, t = Math.min(this.lt, T);
    if (leg.melt) {
      if (!leg.on) { leg.on = true; bodies.forEach((b) => { if (b.on) { b.end = false; b.wait = -1; b.stray = null; b.soft = R; b.to([leg.melt.x, leg.melt.y, R * 2, R * 2, R], 'squeeze'); b.release(); } }); }
      if (this.lt >= T) { this.ball = { x: bodies[0].x.x, y: bodies[0].y.x, vx: 0, vy: 0 }; this.path = []; }
    } else if (leg.hop) {
      const [x, y, vx, vy] = leg.hop.at(t); this.ball = { x, y, vx, vy };
      const v = Math.hypot(vx, vy), long = 1 + Math.min(0.4, v / 4200) * ((Math.abs(vy) - Math.abs(vx)) / (v || 1));
      this.hold(1 / long, long); this.path.push([x, y]); if (this.path.length > 24) this.path.shift();
    } else { // flat against the letters for a moment
      if (!leg.on) { leg.on = true; leg.letters.waiting = false; leg.letters.hit(leg.press[0] - scrollX, leg.press[1] - scrollY); }
      const q = Math.sin((Math.PI * t) / T), sy = 1 - 0.42 * q;
      this.ball.x = leg.press[0]; this.ball.y = leg.press[1] - R * sy + 7 * q; this.path = []; this.hold(1 / sy ** 0.8, sy);
    }
    if (this.lt >= T) { this.legs.shift(); this.lt = 0; if (!this.legs.length) this.start(this.to, this.final); }
  },

  // It is there: play the picture, or go straight to how it ends.
  start(s, final) {
    this.s = s; this.t = 0; this.beat = 0; this.first = true; this.pose = null;
    bodies.forEach((b, i) => { if (i < 4) { b.x.v = this.ball.vx * 0.25; b.y.v = this.ball.vy * 0.25; } });
    s.el.classList.remove('is-set'); s.el.classList.add('is-lit'); s.seen = true;
    if (s.own) { this.pour(last(s)); if (s.id === 'name') this.toKnock = 0.3; return; }
    if (final) { this.play(true); this.pour(last(s), 0.02); }
  },
  play(fast) {
    const { s } = this;
    while (this.beat < s.beats.length && (fast || s.beats[this.beat][0] <= this.t)) {
      const what = s.beats[this.beat++][1];
      now.fast = !!fast;
      const p = typeof what === 'function' ? what(s) : what;
      now.fast = false;
      if (p?.at && !fast) this.pour(p);
    }
  },
  pour(pose, step = pose.step) {
    const { s } = this, from = this.first ? this.ball : { x: bodies[0].x.x, y: bodies[0].y.x };
    this.pose = pose; this.first = false; gel.goal = s.scene.light?.() || DAWN;
    (pose.order || Object.keys(pose.at).map(Number)).forEach((i, n) => {
      const b = bodies[i];
      if (!b.on || (i && i < 4 && b.goal === null)) { b.put(from.x, from.y, R * 1.3, R * 1.3); b.on = 0; }
      b.end = false; b.stray = null; b.soft = s.own ? 8 : pose.soft * s.u; b.tint = pose.tint?.[i] || null;
      b.to(real(s, pose.at[i]), pose.kind, b.on ? 0 : n * step);
    });
    bodies.forEach((b, i) => { if (!(i in pose.at) && b.on && !b.stray) { const g = real(s, pose.at[0]); b.end = true; b.to([g[0], g[1], R * 0.7, R * 0.7, R], 'squeeze'); } });
  },
  // It leaves: the picture stays as it was, unlit.
  rest(s) {
    if (!s.own) { this.s = s; this.play(true); this.s = null; }
    s.el.classList.remove('is-lit'); s.el.classList.add('is-set');
    const end = s.own ? null : last(s);
    for (const l of s.labels) { l.live = !l.poses || l.poses.includes(end); l.el.classList.toggle('is-on', l.live); l.el.style.transform = ''; }
    s.own?.forEach((e) => { e.classList.remove('is-on', 'is-under'); e.lit = false; if (s.scene.links) e.firstChild.style.transform = ''; });
  },
  again(s, fn) {
    if (this.s !== s) return;
    const { x, y } = { x: bodies[0].x.x, y: bodies[0].y.x };
    fn?.(); this.s = null; this.to = s; this.final = false; s.scene.begin?.(s);
    s.labels.forEach((l) => { l.live = false; l.el.classList.remove('is-on'); });
    if (s.id === 'feel') fit(s);
    const [mx, my] = this.mouth(s);
    this.lt = 0; this.legs = [{ melt: { x: mix(x, mx, 0.5), y: mix(y, my, 0.4) }, T: 0.13 }, { plan: () => [{ hop: hop(this.ball.x, this.ball.y, mx, my, 34, 0.3) }] }];
  },
  leak(s, a, b, d) {
    if (now.fast) return;
    const i = [11, 12, 13, 14, 15].find((n) => !bodies[n].on); if (!i) return;
    const p = real(s, [a[0], a[1], d, d]), e = real(s, [b[0], b[1], 0, 0]), o = bodies[i];
    o.put(p[0], p[1], p[2], p[3]); o.on = 1; o.soft = 5 * s.u; o.tint = null; o.stray = { vx: (e[0] - p[0]) / 0.55, vy: -60, g: (2 * (e[1] - p[1] + 33)) / 0.3025, t: 0 };
  },

  // The words ride on their box, and show once it is nearly there.
  ride() {
    const { s, pose } = this; if (!s) return;
    s.scene.every?.(s, bodies[0].shape(0));
    if (s.own) {
      if (s.scene.links) s.own.forEach((e, i) => {
        const b = bodies[i], g = b.goal, on = !!(b.on && g && b.wait < 0 && Math.abs(b.w.x / g[2] - 1) < 0.4 && Math.abs(b.y.x - g[1]) < g[3] * 0.42);
        if (on !== !!e.lit) { e.lit = on; e.classList.toggle('is-on', on); }
        e.firstChild.style.transform = on ? moved(b.shape(0), g) : '';
      });
      return;
    }
    const end = pose === last(s);
    for (const l of s.labels) {
      const b = bodies[l.i], g = l.goal, mine = l.poses ? l.poses.includes(pose) : end;
      const on = !!(mine && b.on && b.wait < 0 && Math.abs(b.w.x / g[2] - 1) < 0.45 && Math.hypot(b.x.x - g[0], b.y.x - g[1]) < 12 + 0.3 * Math.min(g[2], g[3]));
      if (on !== l.live) { l.live = on; l.el.classList.toggle('is-on', on); }
      if (!on) continue;
      const way = moved(b.shape(0), g);
      if (way !== l.way) { l.way = way; l.el.style.transform = way; }
    }
  },

  step(dt) {
    this.clock = (this.clock || 0) + dt;
    if (this.legs.length) this.fly(dt);
    else if (this.s) { this.t += dt; if (!this.s.own) this.play(false); }
    if (!this.awake && !bodies[15].flight && this.s?.id === 'me' && this.t > 0.42) this.greet(); // as wide as it gets
    if (this.toKnock !== undefined && this.s?.id === 'name') { this.toKnock -= dt; if (this.toKnock < 0) { delete this.toKnock; talk.knock(4); } } // the button under it feels it
    const b0 = bodies[0], p = this.pointer;
    bodies.forEach((b, i) => {
      if (b.wait >= 0) { b.wait -= dt; if (b.wait < 0) { if (!b.on) { b.on = 1; if (!this.first && i && b.x.x !== b0.x.x && this.pose !== this.s?.beats?.[0]?.[1]) { /* it comes out of where it was put */ } } b.release(); } }
      if (b.stray) { const o = b.stray; o.t += dt; o.vy += o.g * dt; b.x.x += o.vx * dt; b.y.x += o.vy * dt; b.on = clamp(1.6 - o.t / 0.36, 0, 1); if (o.t > 0.62) { b.on = 0; b.stray = null; } return; }
      if (b.flight) { const f = b.flight; f.t += dt; const [x, y, vx, vy] = f.hop.at(Math.min(f.t, f.hop.T)), v = Math.hypot(vx, vy), long = 1 + Math.min(0.4, v / 4200) * ((Math.abs(vy) - Math.abs(vx)) / v), k = Math.min(1, f.t / f.hop.T); b.put(x, y + (scrollY - f.y0), (R * 1.7) / long, R * 1.7 * long); b.tint = [...LIME, k * k]; if (f.t >= f.hop.T) { b.flight = null; b.on = 0; f.end(); } return; }
      b.step(dt);
      // it leans towards the pointer
      const near = p && b.goal ? Math.exp(-(((p[0] - b.x.x) ** 2 + (p[1] - b.y.x) ** 2) / (R * 6) ** 2)) : 0, f = 1 - Math.exp(-dt * 10);
      b.lx += ((near ? clamp((p[0] - b.x.x) * 0.12, -7, 7) * near : 0) - b.lx) * f; b.ly += ((near ? clamp((p[1] - b.y.x) * 0.12, -7, 7) * near : 0) - b.ly) * f;
    });
  },

  // The first thing the light does on the page is let go of the button: a piece of it jumps out,
  // turns lime on its way, and is the button where it lands.
  greet() {
    const sun = bodies[0], b = bodies[15], a = talk.el.getBoundingClientRect(), x = sun.x.x + sun.w.x * 0.32, y = sun.y.x + sun.h.x * 0.3;
    const way = hop(x, y, a.left + a.width / 2, a.top + a.height / 2 + scrollY, 70, 0.62);
    b.put(x, y, R, R); b.on = 1; b.soft = R; b.goal = null;
    b.flight = { t: 0, y0: scrollY, hop: way, end: () => this.wake({ x: a.left + a.width / 2, y: a.top + a.height / 2, size: R * 1.7, fall: way.at(way.T)[3] }) };
  },
  wake(out) { if (!this.awake) { this.awake = true; talk.enter(out); } },
};

// ------------------------------------------------------------------ the canvas goes along in steps
const canvas = $('[data-gel]'), gel = new Gel(canvas);
let anchor = 0, tall = 0;
if (!gel.gl) html.classList.add('no-gel');
function follow(force) {
  const vh = innerHeight, room = tall - vh, most = Math.max(0, document.body.scrollHeight - tall);
  if (!force && scrollY >= anchor + (anchor ? room * 0.12 : -1) && (scrollY <= anchor + room * 0.88 || anchor >= most)) return;
  const was = anchor;
  anchor = clamp(Math.round(scrollY - room / 2), 0, most); canvas.style.transform = `translateY(${anchor}px)`;
  if (gel.range) gel.range[1] += was - anchor;
}
function size() {
  canvas.style.transform = 'none'; canvas.style.display = 'none'; measure(); canvas.style.display = '';
  tall = canvas.clientHeight; gel.resize(canvas.clientWidth, tall); follow(true);
}

// ------------------------------------------------------------------ which step is being read
function reading() {
  if (scrollY + innerHeight > document.body.scrollHeight - 30) return stages.length - 1;
  const line = scrollY + innerHeight * (wide ? 0.66 : 0.76); let n = 0;
  stages.forEach((s) => { if (s.y + Math.min(s.h * 0.5, innerHeight * 0.3) < line) n = s.n; });
  return n;
}
let before = 0, idle = 0; const far = stride();
function frame(t) {
  requestAnimationFrame(frame);
  const dt = far((t - before) / 1000); before = t;
  if (!started) return;
  drop.go(reading()); steps(dt, (d) => drop.step(d)); drop.ride(); steps(dt, (d) => stages.forEach((s) => s.letters?.step(d))); follow();
  // at rest the colours only drift, so every other picture will do
  const moving = drop.legs.length || drop.t < 4 || bodies.some((b) => b.on && (b.stray || b.flight || !b.w.still || Math.abs(b.lx) > 0.02));
  if (!moving && (idle = !idle)) return;
  if (drop.legs[0]?.hop) gel.jump = true;
  gel.draw(bodies.map((b) => b.shape(anchor)), moving ? dt : dt * 2);
}

// ------------------------------------------------------------------ hands
stages.forEach((s) => {
  if (s.el.getAttribute('role') === 'img') s.el.addEventListener('click', () => s.again());
  if (!s.scene.rows) return;
  rows(s.el);
  const move = (i) => { s.row = i; s.pose = null; if (drop.s === s) { drop.pour(last(s)); under(); } };
  // words turn dark when the light is under them, not before
  let ink; const under = () => { clearTimeout(ink); s.own.forEach((e, i) => { if (i !== (s.row || 0) || drop.s !== s) e.classList.remove('is-under'); }); ink = setTimeout(() => { if (drop.s === s) s.own[s.row || 0].classList.add('is-under'); }, 100); };
  s.own.forEach((e, i) => {
    e.addEventListener('pointerenter', (ev) => { if (ev.pointerType === 'mouse' && !s.own.some((o) => o.open)) move(i); });
    e.addEventListener('toggle', () => { const open = s.own.findIndex((o) => o.open); measure(); move(open < 0 ? i : open); });
  });
  const start = drop.start; drop.start = function (o, f) { start.call(this, o, f); if (o === s) under(); };
});
addEventListener('pointermove', (e) => { drop.pointer = e.pointerType === 'mouse' ? [e.pageX, e.pageY] : null; }, { passive: true });
document.addEventListener('pointerleave', () => { drop.pointer = null; });
$('[data-brand-field]').addEventListener('input', () => { const b = bodies[0]; if (drop.s?.id === 'name') { b.h.v -= 260; b.w.v += 420; } });
onBrand(() => { document.querySelectorAll('[data-address]').forEach((e) => { e.textContent = address(); }); document.querySelectorAll('[data-first]').forEach((e) => { e.textContent = (brand() || 'Y')[0].toUpperCase(); }); });
wireBrand();

// ------------------------------------------------------------------ go
let started = false, width = innerWidth;
requestAnimationFrame(frame);
// as soon as its letters and the portrait are there; what is further down may come later
const ready = Promise.all([document.fonts.load('600 20px Onest'), ...[...document.querySelectorAll('.me img')].map((i) => i.decode())]).catch(() => {});
Promise.race([ready, new Promise((r) => setTimeout(r, 1200))]).then(() => {
  size(); stages.slice(1).forEach((s) => s.scene.begin && !s.own && (now.fast = true, s.scene.begin(s), now.fast = false));
  started = true;
  const n = reading();
  if (n) { drop.wake(); drop.go(n, 'now'); } else { drop.ball = { x: stages[0].x + stages[0].w * 0.4, y: -R * 3, vx: 0, vy: 0 }; drop.go(0); }
});
addEventListener('resize', () => { if (innerWidth === width) return; width = innerWidth; size(); if (drop.s) { drop.pour(last(drop.s), 0); } });
addEventListener('load', () => { size(); if (drop.s) drop.pour(last(drop.s), 0); });
if (import.meta.env.DEV) window.drop = { drop, bodies, stages, gel };
