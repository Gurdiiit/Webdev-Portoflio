// The About page plays the site's shared springs (src/spring.js) on ordinary elements. Each
// spring is handed to the browser as the few moments where it turns round, with one soft curve
// between them, so it runs without help from the page's script (iPhones stutter on `linear()`).
import { SPRINGS, Spring, squash as bulk } from '../spring.js';

// Two more, for things that hang and things that are soft: the same rule, more swing.
Object.assign(SPRINGS, { swing: [0.9, 0.72], jelly: [0.36, 0.62] });
// And three that are not springs: a thing let go of, a thing that walks, and a path drawn point
// by point for whatever turns a corner on its way.
const PLAIN = { fall: [0.42, 'cubic-bezier(.5,0,.9,.6)'], walk: [0.95, 'cubic-bezier(.45,.05,.4,1)'], path: [0.75, 'linear', 16] };
export { Spring };
export const mix = (a, b, x) => a + (b - a) * x;

const SOFT = 'cubic-bezier(.37,0,.63,1)';
const known = {};
// The turning points of a spring that starts at rest at 0 and settles at 1.
function turns(kind) {
  if (known[kind]) return known[kind];
  const [seconds, bounce] = SPRINGS[kind], z = 1 - bounce, w = (2 * Math.PI) / seconds;
  const half = Math.PI / (w * Math.sqrt(1 - z * z)), out = [];
  for (let i = 0; ; i++) {
    const left = Math.exp(-z * w * half * i);
    if (left < 0.006 && i > 1) { out.push([half * i, 1]); break; }
    out.push([half * i, 1 - (i % 2 ? -left : left)]);
  }
  return (known[kind] = out);
}

// While `now.fast` is set nothing plays: everything goes straight to where it ends.
export const now = { fast: false };

// Play `draw(x)` (x runs from 0 to 1 and past it) on an element, and leave it at draw(1). A move
// that is still ringing out gives way to the next one on the same element.
const playing = new WeakMap();
export function spring(el, draw, kind = 'land', delay = 0) {
  if (!el) return Promise.resolve();
  const end = draw(1), names = Object.keys(end), before = playing.get(el) || [];
  Object.assign(el.style, end);
  before.filter((m) => m.names.some((n) => names.includes(n))).forEach((m) => m.a.cancel());
  if (now.fast) return Promise.resolve();
  let frames, seconds;
  if (PLAIN[kind]) {
    seconds = PLAIN[kind][0];
    const n = PLAIN[kind][2], at = n ? Array.from({ length: n + 1 }, (_, i) => i / n) : [0, 0.999, 1];
    frames = at.map((x) => ({ ...draw(x), offset: x, easing: PLAIN[kind][1] }));
  } else {
    const points = turns(kind);
    seconds = points[points.length - 1][0];
    frames = points.map(([t, x]) => ({ ...draw(x), offset: t / seconds, easing: SOFT }));
  }
  const a = el.animate(frames, { duration: seconds * 1000, delay: delay * 1000, fill: 'backwards' }), move = { a, names };
  playing.set(el, [...before.filter((m) => m.a.playState === 'running'), move]);
  return a.finished.catch(() => {});
}

// Pressed short and wide, then sprung back past its own height. It keeps its bulk throughout.
export function squash(el, amount = 0.08, kind = 'jelly') {
  if (!el || now.fast) return Promise.resolve();
  const points = turns(kind), down = 0.07, total = down + points[points.length - 1][0];
  const at = (s) => bulk(s).map((n) => n.toFixed(4)).join(' ');
  const frames = [{ scale: '1 1', offset: 0, easing: SOFT },
    ...points.map(([t, x]) => ({ scale: at(-amount * (1 - x)), offset: (down + t) / total, easing: SOFT }))];
  return el.animate(frames, { duration: total * 1000 }).finished.catch(() => {});
}
