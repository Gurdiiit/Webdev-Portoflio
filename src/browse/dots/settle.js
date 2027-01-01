// Words that arrive as dots. The dots grow until they touch, and what is left is sharp text.
import { Spring } from '../springs.js';

const all = new WeakMap(), CELL = 5;
/** el: a line of text that has just been changed. sec: how long it takes to close up. */
export function dotsIn(el, sec = 0.5) {
  let s = all.get(el);
  if (!s) {
    s = new Spring(1, { response: sec, damp: 1 }, (x) => {
      if (x > 0.975) { el.style.webkitMaskImage = el.style.maskImage = ''; return; }
      const r = 0.7 + x * 3.1, m = `radial-gradient(circle, #000 ${r.toFixed(2)}px, transparent ${(r + 0.6).toFixed(2)}px)`;
      el.style.webkitMaskImage = el.style.maskImage = m; el.style.webkitMaskSize = el.style.maskSize = `${CELL}px ${CELL}px`;
    });
    all.set(el, s);
  }
  s.set(0).go(1, { response: sec, damp: 1 });
}
/** change what a line says, and let it settle */
export function write(el, text) { if (el.textContent === text) return; el.textContent = text; if (text) dotsIn(el); }
