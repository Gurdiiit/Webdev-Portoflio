// The way in. Any page that should open the short form in place loads this small file; the
// form itself (controls, drawings, styles) is fetched the first time it is about to be
// needed. Without any of it, the same links simply open the contact page.
//
//   <a data-talk href="/contact/">Let's talk</a>
//   <a href="/contact/?need=store&from=khadi-india">Let's talk about a store like this</a>
//   <a href="/contact/?side=tools">Business software</a>
//
// A plain link to /contact/ without data-talk, ?need= or ?side= stays a plain link.
import { createBrief, useLink } from './brief.js';

export const brief = createBrief();
export const options = {};
let code = null;
const load = () => (code ||= Promise.all([import('./sheet.js'), import('./motion.js'), import('./moves.js'), import('./deliver.js')]).then(([sheet, motion, moves, deliver]) => {
  Object.assign(motion.springs, options.springs);
  Object.assign(moves.moves, options.moves);
  if (options.delivery) Object.assign(deliver.ways, options.delivery);
  return sheet;
}));

// What a design may change: { springs, moves, art, delivery }, and the site's travelling button
// if it has one: { button: createTalk(…) }. Call it once, before use.
export function setup(more) { Object.assign(options, more); }

export async function openTalk(from, search = '') {
  const { need, side } = useLink(brief, search);
  const { openSheet } = await load();
  openSheet(from, { brief, need, side, art: options.art, button: options.button, href: from?.href?.split('?')[0] });
}

const link = (t) => {
  const a = t.closest?.('a[href]');
  if (!a || !/\/contact\/?($|[?#])/.test(a.href)) return null;
  return 'talk' in a.dataset || /[?&](need|side)=/.test(a.href) ? a : null;
};
document.addEventListener('pointerover', (e) => { if (link(e.target)) load(); }, { passive: true });
document.addEventListener('pointerdown', (e) => { if (link(e.target)) load(); }, { passive: true });
document.addEventListener('focusin', (e) => { if (link(e.target)) load(); });
document.addEventListener('click', (e) => {
  const a = link(e.target);
  if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  openTalk(a, new URL(a.href).search);
});
