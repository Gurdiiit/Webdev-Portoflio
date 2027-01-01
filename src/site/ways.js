// From one page of a site to the next. Every look has its own way of doing it (cross/<site>.js), and
// it is the same one between any two pages. Without any of this the links are ordinary links.
import { onLinks } from '../browse/carry.js';

const root = document.documentElement, { site } = root.dataset;
const CROSS = { 'first-light': () => import('./cross/first-light.js'), 'both-sides': () => import('./cross/both-sides.js'), 'one-drop': () => import('./cross/one-drop.js') };

/**
 * What a link leads to, if that is another page of this site: { page, id, href }. Nothing for links
 * that are somebody else's business: a place on this page, a word that opens the menu, the short
 * form (src/talk/index.js), another site.
 */
export function ours(a) {
  if (a.target === '_blank' || a.hasAttribute('download')) return null;
  const u = new URL(a.href, location.href), home = `${__BASE__}/`; if (u.origin !== location.origin || !u.pathname.startsWith(home)) return null;
  if (u.pathname === location.pathname && (u.hash || u.search)) return null;
  const at = u.pathname.slice(home.length), id = at.match(/^work\/([\w-]+)\/$/)?.[1] || '', page = id ? 'project' : at === '' ? 'home' : at.match(/^(solutions|work|elements|about|contact)\/$/)?.[1];
  if (!page) return null;
  if (a.matches('[data-menu] > .top__link') && a.getAttribute('aria-expanded') !== 'true') return null;
  if (page === 'contact' && a.dataset.talk !== 'no' && ('talk' in a.dataset || /[?&](need|side)=/.test(u.search))) return null;
  return { page, id, href: u.href };
}

let code = null;
/** the code that closes this page: fetched once the page has nothing better to do, or when a finger comes near a link */
const fetched = () => (code ||= CROSS[site]());
let set = false;
/** talk: the lime button, which goes along. from(it, link, event): what on this page the next one grows out of, where that is not the link itself. */
export function ways({ talk, from } = {}) {
  if (set) return; set = true;
  onLinks(ours, async (it, e, a) => { const { go } = await fetched(); go(it, a, e, { talk, from: from?.(it, a, e) }); });
  const idle = window.requestIdleCallback || ((f) => setTimeout(f, 300)), later = () => idle(() => fetched(), { timeout: 4000 });
  if (document.readyState === 'complete') setTimeout(later, 1200); else addEventListener('load', () => setTimeout(later, 1200), { once: true });
  for (const k of ['pointerover', 'touchstart', 'focusin']) addEventListener(k, (e) => { const a = e.target.closest?.('a[href]'); if (a && ours(a)) fetched(); }, { passive: true });
}
