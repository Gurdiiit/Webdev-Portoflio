// The floating tray: the six swatches, the day and night switch, and the button
// that never scrolls away.

import { $$ } from './util.js';

export function createTray({ el }) {
  const gsap = window.gsap;
  const chips = $$('[data-chip]', el);

  return {
    el,
    chips,
    // centre, width and resting tilt of a chip on screen, as if the tray were at rest
    chipBox(i) {
      const lift = Number(gsap.getProperty(el, 'y')) || 0;
      const r = chips[i].getBoundingClientRect();
      return { cx: r.left + r.width / 2, cy: r.top + r.height / 2 - lift, w: chips[i].offsetWidth, rot: i % 2 === 0 ? -3 : 2.5 };
    },
    // the stitch under a chip marks the open swatch
    setOn(i) {
      chips.forEach((c, k) => {
        c.classList.toggle('is-on', k === i);
        c.setAttribute('aria-pressed', k === i ? 'true' : 'false');
      });
    },
    // a swatch that is out on the table leaves an empty place in the tray
    setOut(i, out) { chips[i].classList.toggle('is-out', out); },
    allOut(out) { chips.forEach((c) => c.classList.toggle('is-out', out)); },
    hide() { gsap.killTweensOf(el); gsap.set(el, { y: 150, visibility: 'visible' }); },
    rest() { gsap.killTweensOf(el); gsap.set(el, { y: 0, visibility: 'visible' }); },
    rise(dur = 0.8, delay = 0) { return gsap.to(el, { y: 0, duration: dur, delay, ease: 'power3.out' }); },
    nudge() {
      el.classList.remove('is-nudged');
      void el.offsetWidth;
      el.classList.add('is-nudged');
    },
  };
}
