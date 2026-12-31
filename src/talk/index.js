// The way in. Any page that should open the short form in place loads this small file; the
// form itself (controls, drawings, styles) is fetched once the page is there and has nothing
// better to do, or as soon as a finger comes near one of its links. Without any of it, the
// same links simply open the contact page.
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
  options.sheet = sheet.makeSheet({ brief, art: options.art });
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
// Long after the first picture, and only when the browser is idle. Not on the contact page,
// which has the whole form in view, and not for visitors who asked to save data.
const later = () => { if (!code && !document.querySelector('[data-talk-page]') && !navigator.connection?.saveData) (window.requestIdleCallback || ((f) => setTimeout(f, 300)))(async () => { await load(); options.sheet.warm(); }); };
if (document.readyState === 'complete') setTimeout(later, 2500); else addEventListener('load', () => setTimeout(later, 2500), { once: true });

document.addEventListener('pointerover', (e) => { if (link(e.target)) load(); }, { passive: true });
document.addEventListener('pointerdown', (e) => { if (link(e.target)) load(); }, { passive: true });
document.addEventListener('focusin', (e) => { if (link(e.target)) load(); });
document.addEventListener('click', (e) => {
  const a = link(e.target);
  if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  openTalk(a, new URL(a.href).search);
});
