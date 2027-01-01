// What the three Elements pages share beside the page itself: what they know of the visitor's screen,
// and the frame every page of the site stands in (src/site/head.js).
import { arriving, head } from '../../site/head.js';

export const root = document.documentElement;
export const mouse = matchMedia('(hover: hover) and (pointer: fine)').matches;
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
// a phone, upright or lying down, or a tablet held upright. A tablet lying down has the room, and the means, of a laptop
export const phone = matchMedia('(max-width: 860px), (pointer: coarse) and (max-width: 1100px) and (orientation: portrait), (pointer: coarse) and (max-height: 520px)').matches;
// Somebody who comes from another page of the site has just seen the pages change: then the headline, the
// button and the scene stand within half a second, and the long opening is left out.
export { arriving };
// `?film`: time stands still until a test asks for it (see paint.js)
export const FILM = new URLSearchParams(location.search).has('film');
// The first headline is held back for a moment, because the opening writes it (`lb-late` in common.css).
// When this script comes later than that, on a slow line, the visitor is reading it already: then it
// stays as it is and is not taken away to be written again. (shell() settles it, once the styles are in)
export let read = arriving;

// Call it before anything is made with a spring.
export function shell() {
  if (!FILM && Number(getComputedStyle(document.querySelector('[data-title]')).opacity) > .1) read = true;
  const { top, talk, logo } = head();

  // the page has opened: the logo and the button come in. `from` is what the button grows out of
  let awake = false;
  const wake = (from) => { if (awake) return; awake = true; root.classList.add('is-awake'); logo.arrive(); talk.enter(from); };
  // whoever goes straight down the page doesn't wait for an opening that is out of sight
  const past = () => { if (scrollY < innerHeight * 0.8) return; removeEventListener('scroll', past); wake(); };
  addEventListener('scroll', past, { passive: true });
  if (!FILM) setTimeout(() => wake(), 6000);
  return { top, talk, wake, get awake() { return awake; } };
}
