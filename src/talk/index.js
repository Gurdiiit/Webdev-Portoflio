// The way in: the small file every page loads. The form itself (questions, controls, drawings,
// styles, and the look it is dressed in) is fetched once the page is there and has nothing
// better to do, or as soon as a finger comes near one of its links. Until then, or without
// any script, the same links simply open the contact page.
//
//   <a data-talk href="/contact/">Let's talk</a>
//   <a href="/contact/?need=store&from=khadi-india">Let's talk about a store like this</a>
//   <a href="/contact/?side=tools">Business software</a>
//   <a href="/contact/#whatsapp">WhatsApp</a>          opens WhatsApp itself; #email and #call too
//
// A plain link to /contact/ without data-talk, ?need= or ?side= stays a plain link, and so
// does one with data-talk="no". A page may also answer such a click itself: the form stays
// shut when something has called preventDefault().
// How a page sets it up, what a look can change and what the links may carry: README.md.
import { reach } from './person.js';

const options = {};

// setup({ look: () => import('./talk/looks/first-light.js'), button: createTalk(…) })
export function setup(more) { Object.assign(options, more); }

let files = null, code = null;
const fetchIt = () => (files ||= Promise.all([import('./form.js'), options.look?.()]));
// Fetches it now and builds it. A page may call this itself when its opening has finished.
export const prepare = () => (code ||= fetchIt().then(([form, look]) => form.ready({ ...options, look: look?.default })));
export async function openTalk(from, search = '') {
  const still = stir(from);
  try { (await prepare()).open(from, search); } finally { still(); }
}
// Someone who presses at once on a slow line has to wait for the form a moment. Whatever they
// pressed keeps stirring meanwhile, so it is plain that it was heard.
function stir(el) {
  if (!el?.animate) return () => {};
  const { button } = options; let move, n;
  const first = setTimeout(() => {
    if (button?.el !== el) { move = el.animate([{}, { opacity: 0.6, translate: '0 -2px' }, {}], { duration: 720, easing: 'ease-in-out', iterations: Infinity }); return; }
    button.knock?.(2.6); n = setInterval(() => button.knock?.(2.6), 620);
  }, 170);
  return () => { clearTimeout(first); clearInterval(n); move?.cancel(); };
}

// "WhatsApp" in a footer goes straight there. Without a script it leads to the same three
// links at the top of the contact page.
for (const a of document.querySelectorAll('a[href*="/contact/#"]')) {
  const to = reach[a.hash.slice(1)];
  if (to) { a.href = to; if (a.hash !== '#call' && to.startsWith('http')) { a.target = '_blank'; a.rel = 'noopener'; } }
}

// The contact page has the whole form in view already.
const there = () => document.querySelector('[data-talk-page]');
const link = (t) => {
  const a = t.closest?.('a[href]');
  if (!a || a.dataset.talk === 'no' || !/\/contact(\/|\.html|\/index\.html)?($|[?#])/.test(a.href) || there()) return null;
  return 'talk' in a.dataset || /[?&](need|side)=/.test(a.href) ? a : null;
};
// Long after the first picture. Its files come when the browser is idle, or after four seconds
// if a moving picture never lets it rest; it is built only when there is nothing better to do.
// Not for visitors who asked to save data: they get it with their first press.
const idle = window.requestIdleCallback || ((f) => setTimeout(f, 300));
const later = () => {
  if (there() || navigator.connection?.saveData) return;
  idle(async () => { await fetchIt(); idle(async () => { (await prepare()).sheet.warm(); }); }, { timeout: 4000 });
};
if (document.readyState === 'complete') setTimeout(later, 2500); else addEventListener('load', () => setTimeout(later, 2500), { once: true });

document.addEventListener('pointerover', (e) => { if (link(e.target)) prepare(); }, { passive: true });
document.addEventListener('pointerdown', (e) => { if (link(e.target)) prepare(); }, { passive: true });
document.addEventListener('focusin', (e) => { if (link(e.target)) prepare(); });
// on the window, so whatever the page itself does with a click comes first
window.addEventListener('click', (e) => {
  const a = link(e.target);
  if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  openTalk(a, new URL(a.href).search).catch(() => { location.href = a.href; }); // no connection: the page instead
});
