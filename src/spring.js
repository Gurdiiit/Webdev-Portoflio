// The site's springs, in one place. Everything that bounces takes one of these by name, so
// the whole site has one hand. A spring is written the way it is felt: how many seconds it
// takes to feel done, and how far it swings past (0 = not at all, 1 = for ever). The small
// ones swing further: a chip has only a few pixels to do it in, a tile has hundreds.
//   tap     a press, and a chip or switch changing
//   pop     something small coming up: a menu, a label, a chip
//   land    a tile or card reaching its place
//   turn    a tile turning over
//   travel  one thing crossing the screen
//   jelly   only for squash and stretch: the wobble left in a thing after it has stopped
// For CSS they are the tokens --tap, --pop, --land, --turn and --travel, each a time and a
// curve in one: `transition: scale var(--pop), opacity var(--tint)`.
//
// What may bounce: place, size, turn. Never colour, light or opacity, and never a block of
// text that is being read. The scroll may say when something moves; the spring says how.
export const SPRINGS = {
  tap: [0.2, 0.45],
  pop: [0.32, 0.4],
  land: [0.42, 0.3],
  turn: [0.46, 0.2],
  travel: [0.55, 0.2],
  jelly: [0.3, 0.62],
};
const read = (kind) => (typeof kind === 'string' ? SPRINGS[kind] : kind);

// A site can have a hand of its own. The names stay, so nothing else has to change:
//   feel('heavy')   buildings and blocks: slower, and hardly a bounce
//   feel('light')   thin metal: quick, with a flutter when it turns over
//   feel('soft')    gel: rounder, further past, and it squashes twice as much
//   feel({ time: 1.1, bounce: 0.8, give: 1.2, turn: [0.5, 0.3] })
// Call it once, before anything is made with a spring. `give` is how much things squash. The
// page's root wears the name as data-hand="heavy".
const FEELS = {
  heavy: { time: 1.25, bounce: 0.5, give: 0.7 },
  light: { time: 0.84, bounce: 1, give: 1, turn: [0.39, 0.35] },
  soft: { time: 1.1, bounce: 1.25, give: 2, tap: [0.22, 0.5], pop: [0.36, 0.46], land: [0.46, 0.42], turn: [0.5, 0.34], travel: [0.6, 0.34] },
};
export const hand = { time: 1, bounce: 1, give: 1 };
export function feel(how) {
  const { time = 1, bounce = 1, give = 1, ...own } = typeof how === 'string' ? FEELS[how] : how;
  Object.assign(hand, { time, bounce, give });
  if (typeof how === 'string') document.documentElement.dataset.hand = how; // for styles that go with it
  for (const [k, [s, b]] of Object.entries(PLAIN)) {
    SPRINGS[k] = own[k] || [s * time, Math.min(0.66, b * bounce)];
    if (k !== 'jelly') document.documentElement.style.setProperty(`--${k}`, curve(k));
  }
}
const PLAIN = { ...SPRINGS };

// The CSS curve closest to a spring, from fits at every tenth of bounce. A curve can swing
// past only once, which is all of it that the eye can see.
const FITS = [[0.244, 0.204, 0.179, 0.968], [0.247, 0.207, 0.185, 1.079], [0.265, 0.245, 0.181, 1.185], [0.3, 0.331, 0.167, 1.282], [0.355, 0.494, 0.145, 1.366], [0.44, 0.795, 0.119, 1.421], [0.608, 1.51, 0.128, 1.348]];
export function curve(kind) {
  const [seconds, bounce] = read(kind), i = Math.min(5, Math.floor(bounce * 10)), f = Math.min(1, bounce * 10 - i);
  return `${(seconds * 1.05).toFixed(3)}s cubic-bezier(${FITS[i].map((a, k) => (a + (FITS[i + 1][k] - a) * f).toFixed(3)).join(', ')})`;
}

// How hard a spring pulls and how fast it calms down, for a mass of 1.
export function force(kind) {
  const [seconds, bounce] = read(kind), w = (2 * Math.PI) / seconds;
  return [w * w, 2 * (1 - bounce) * w];
}

// Where a spring is `t` seconds after it left `from` for `to` with a speed of `v`.
export function at(kind, t, from = 0, to = 1, v = 0) {
  const [seconds, bounce] = read(kind), w = (2 * Math.PI) / seconds, z = 1 - bounce, d = from - to;
  const b = w * Math.sqrt(1 - z * z), swing = b ? Math.sin(b * t) / b : t;
  return to + Math.exp(-z * w * t) * (d * Math.cos(b * t) + (v + z * w * d) * swing);
}

// Seconds until it can't be told from still.
export const lasts = (kind) => { const [seconds, bounce] = read(kind); return (5.5 * seconds) / (2 * Math.PI * (1 - bounce)); };

// Hand an animation to the browser: `frames` is a list of styles, from now until it is still.
// Safari's engine can show a thing the way its own styles have it for a few frames before an
// animation takes hold of it, which is a flash of where it will end. So while this runs, the
// styles say its first moment; once it is over they are again what they were, or what `after`
// says. Whatever was running on the same thing gives way.
const held = new WeakMap(); // thing -> { property: { anim, set, was } }
export function run(el, frames, timing, after) {
  const mine = held.get(el) || held.set(el, {}).get(el), keys = Object.keys(frames[0]).filter((k) => !/^(offset|easing|composite)$/.test(k)), old = new Set();
  const anim = el.animate(frames, { ...timing, fill: 'both' });
  for (const k of keys) {
    const last = mine[k], now = el.style[k], was = after ? after[k] : last && now === last.set ? last.was : now;
    if (last) old.add(last.anim);
    el.style[k] = frames[0][k];
    mine[k] = { anim, was, set: el.style[k] };
  }
  anim.letGo = () => {
    for (const k of keys) {
      if (!mine[k] || mine[k].anim !== anim) continue;
      if (el.style[k] === mine[k].set) el.style[k] = mine[k].was;
      delete mine[k];
    }
  };
  for (const a of old) { a.cancel(); a.letGo(); }
  anim.addEventListener('cancel', anim.letGo);
  anim.addEventListener('finish', () => { anim.letGo(); setTimeout(() => anim.cancel(), 120); });
  return anim;
}

// Stop what is running on one property of a thing, and give it back its own style.
export function halt(el, k) {
  const m = held.get(el)?.[k];
  if (m) { m.anim.cancel(); m.anim.letGo(); }
}

// A spring run by the browser itself, off the page's own thread, so it stays smooth while
// the page scrolls and draws. `draw` turns its value (and the seconds gone by, for what must
// not bounce) into styles:
//   play(card, 'land', (x, t) => ({ transform: `translateY(${(1 - x) * 60}px)`, opacity: Math.min(1, t / 0.12) }))
// It hands over the spring as a list of moments, not as a CSS linear() curve: iPhones take
// an animation with one of those off the graphics chip.
export function play(el, kind, draw, { from = 0, to = 1, v = 0, delay = 0 } = {}) {
  const time = lasts(kind), n = Math.ceil(time * 60), frames = [];
  for (let i = 0; i <= n; i++) { const t = (i / n) * time; frames.push(draw(i < n ? at(kind, t, from, to, v) : to, t)); }
  return run(el, frames, { duration: time * 1000, delay: delay * 1000 });
}

// Making room: `change` alters the page at once, and each of `things` that has moved because of
// it slides there from where it was, with the speed it still had if it was already sliding.
//   slide(rows, () => row.classList.toggle('is-open'))
// If something else makes the change, take the places first and call what this returns after:
//   const go = slide(rows); ... go('land');
const slid = new WeakMap(); // thing -> its last slide
export function slide(things, change, kind = 'land') {
  const from = [...things].map((el) => {
    const r = el.getBoundingClientRect(), s = slid.get(el), t = s ? (performance.now() - s.since) / 1000 : 9;
    const speed = (d, v) => (s && t < lasts(s.kind) ? (at(s.kind, t + 0.001, d, 0, v) - at(s.kind, t, d, 0, v)) * 1000 : 0);
    const was = { el, left: r.left, top: r.top, vx: s ? speed(s.x, s.vx) : 0, vy: s ? speed(s.y, s.vy) : 0 };
    halt(el, 'transform');
    return was;
  });
  const go = (how = kind) => {
    const time = lasts(how), n = Math.ceil(time * 60);
    // read every place first, then write: one layout for all of them
    const moves = from.map((f) => { const r = f.el.getBoundingClientRect(); return { ...f, x: f.left - r.left, y: f.top - r.top }; });
    for (const { el, x, y, vx, vy } of moves) {
      if (Math.abs(x) + Math.abs(y) + (Math.abs(vx) + Math.abs(vy)) / 100 < 0.5) { slid.delete(el); continue; }
      const frames = Array.from({ length: n + 1 }, (_, i) => { const t = (i / n) * time; return { transform: i < n ? `translate(${at(how, t, x, 0, vx).toFixed(2)}px, ${at(how, t, y, 0, vy).toFixed(2)}px)` : 'translate(0px, 0px)' }; });
      slid.set(el, { kind: how, x, y, vx, vy, since: performance.now() });
      run(el, frames, { duration: time * 1000 });
    }
  };
  if (!change) return go;
  change(); go();
}

// The same for GSAP: gsap.to(tile, { y: 0, ...ease('land') })
export function ease(kind) {
  const duration = lasts(kind);
  return { duration, ease: (p) => (p >= 1 ? 1 : at(kind, p * duration)) };
}

// Squash and stretch: longer one way means thinner the other, so it keeps its bulk.
// `s` is how much taller: 0.06 is 6% taller, -0.06 is 6% flatter, before the site's own give.
// `shape` is height over width: a long pill 5 px flatter is 5 px longer, not a tenth longer,
// so it never runs into the one beside it.
export const squash = (s, shape = 1) => [1 / (1 + s * hand.give * Math.min(1, shape)), 1 + s * hand.give];

// A thing that has been knocked: it wobbles and comes to rest. `v` is how hard, 1 to 4, and
// `from` is the squash it starts with (a button that was held down starts flat).
export function jelly(el, v = 2, from = 0) {
  const shape = el.offsetHeight / (el.offsetWidth || 1);
  return play(el, 'jelly', (s) => ({ scale: squash(s, shape).map((n) => n.toFixed(4)).join(' ') }), { from, to: 0, v });
}

// A spring worked out frame by frame, for what is drawn by script. A new goal keeps the
// speed it had, so it can be turned round half way without a jolt.
const STEP = 1 / 120; // the longest slice of time worked out at once, so it is steady at any frame rate
export class Spring {
  constructor(kind, x = 0) { this.kind(kind); this.set(x); }
  kind(name) { [this.k, this.c] = force(name); return this; }
  step(dt, goal = this.goal) {
    this.goal = goal;
    for (let left = Math.min(dt, 0.1); left > 1e-6; left -= STEP) {
      const h = Math.min(STEP, left);
      this.v += ((goal - this.x) * this.k - this.v * this.c) * h;
      this.x += this.v * h;
    }
    if (Math.abs(goal - this.x) < 5e-4 && Math.abs(this.v) < 5e-3) { this.x = goal; this.v = 0; }
    return this.x;
  }
  set(x) { this.x = this.goal = x; this.v = 0; return this; }
  get still() { return this.x === this.goal && this.v === 0; }
}
