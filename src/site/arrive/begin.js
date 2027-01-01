// What the three ways of arriving have in common. These files are part of the first picture of a page
// that was opened from another page of the site (first.js), and only of such a page. Work, Solutions and
// the project pages are not among them: those draw themselves, and arrive by themselves too.
import { handed } from '../../browse/carry.js';
import { lime } from '../lime.js';

export { handed };
export const page = document.documentElement.dataset.page;
// the button goes on from where it was: it is there before the page's own script is
if (handed?.lime && page !== 'contact') lime();

/** Runs fn once the page under the cover can be seen: its own script has run, and it has been drawn. On a slow line after a moment all the same. */
export function ready(fn, most = 1.1) {
  let done = false; const go = () => { if (done) return; done = true; fn(); }, soon = () => requestAnimationFrame(() => requestAnimationFrame(go));
  if (document.readyState === 'complete') soon(); else addEventListener('DOMContentLoaded', soon, { once: true });
  setTimeout(go, most * 1000);
}
