// The header logo, moving: it is in the page as a plain drawing, and this puts the same drawing
// there with its short arrival (when `arrive()` is called) and its answer to the pointer.
import { SmallLogo } from '../../brand/motion/small.js';

export function headerLogo(link, kind, { still = false } = {}) {
  link.textContent = ''; const logo = new SmallLogo(link, kind); logo.at(still ? 9 : 0);
  link.addEventListener('pointerenter', () => logo.touch());
  return { arrive: () => { if (!still) logo.play(); } };
}
