// What an About page takes from the rest of the site: the frame every page stands in (src/site/head.js).
import { arriving, handed, head } from '../site/head.js';

const mouse = matchMedia('(hover: hover) and (pointer: fine)').matches;
export { arriving, handed };

// Call it before anything is made with a spring. `stays()` says when the header keeps its place on
// the way down, for a page that has something hanging under it.
export function shell(stays) {
  const { top, talk, logo } = head({ stays });
  logo.arrive();
  // The button leaves while a phone's keyboard is up. With a mouse there is none, and at the end
  // of the page it stands beside the field it belongs to: there it stays.
  document.querySelectorAll('input[data-brand-field]').forEach((el) => { if (mouse || el.closest('[data-end]')) el.addEventListener('focusin', (e) => e.stopPropagation()); });
  return { talk, top };
}
