// A key in this direction is a steel plate with a disc in it. A press tips the plate, and the
// disc turns over to its lit side while the key is on.
import { Spring, after, FEEL } from '../springs.js';

const FLIP = { response: 0.34, damp: 0.4 }; // half a turn, and a flutter
const all = new WeakMap();
export function plate(el) {
  if (all.has(el)) return all.get(el);
  const face = el.firstElementChild, disc = el.querySelector('.disc');
  const s = new Spring(0, FEEL.press, (x) => { face.style.transform = x === 0 ? '' : `perspective(500px) translate3d(0,${(Math.max(0, x) * 2).toFixed(2)}px,0) rotateX(${(x * -13).toFixed(2)}deg)`; });
  const flip = new Spring(0, FLIP, (x) => { if (disc) { disc.style.transform = `rotateX(${(x * 180).toFixed(1)}deg)`; disc.classList.toggle('is-lit', x > 0.5); } });
  let down = false;
  const on = () => { down = true; s.go(1, FEEL.press); }, off = () => { if (down) { down = false; s.go(0, { response: 0.36, damp: 0.34 }); } };
  el.addEventListener('pointerdown', on);
  for (const e of ['pointerup', 'pointerleave', 'pointercancel']) el.addEventListener(e, off);
  el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { on(); after(0.09, off); } });
  const o = { flip, tap() { on(); after(0.1, off); } }; all.set(el, o); return o;
}
plate.tap = (el) => plate(el).tap();
