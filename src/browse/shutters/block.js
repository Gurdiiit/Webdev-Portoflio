// A key in this direction is a block standing on the ground. A press pushes it in.
import { Spring, after, FEEL } from '../springs.js';

/** el: the key; its first child is the face that goes down. */
export function block(el) {
  const face = el.firstElementChild;
  const s = new Spring(0, FEEL.press, (x) => { face.style.transform = x === 0 ? '' : `translate3d(0,${(x * 4).toFixed(2)}px,0) scale(${(1 + Math.max(0, -x) * 0.02).toFixed(4)},${(1 - Math.max(0, x) * 0.03).toFixed(4)})`; });
  let down = false;
  const on = () => { down = true; s.go(1, FEEL.press); }, off = () => { if (down) { down = false; s.go(0, FEEL.release); } };
  el.addEventListener('pointerdown', on);
  for (const e of ['pointerup', 'pointerleave', 'pointercancel']) el.addEventListener(e, off);
  el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { on(); after(0.09, off); } });
  return s;
}
