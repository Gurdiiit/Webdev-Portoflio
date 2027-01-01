// From one page of a site to the next. Every look has its own way of doing it (go.js in
// src/browse/<look>), and it is the same one between any two pages. Without any of this the links
// are ordinary links.
import { onLinks } from '../browse/carry.js';

const { site } = document.documentElement.dataset;
const CROSS = { 'first-light': () => import('../browse/shutters/go.js'), 'both-sides': () => import('../browse/dots/go.js'), 'one-drop': () => import('../browse/elastic/go.js') };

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
  if (a.matches('[data-menu] > .top__link') && a.getAttribute('aria-expanded') !== 'true' && !a.goes) return null;
  if (page === 'contact' && a.dataset.talk !== 'no' && ('talk' in a.dataset || /[?&](need|side)=/.test(u.search))) return null;
  return { page, id, href: u.href };
}

/**
 * talk    the lime button, which goes along
 * find    (link) => what ours() says of it, or nothing where the page has a way of its own
 * go      (it, link, event, { talk, from }): the page's own way of leaving
 * from    (link) => what on this page the next one grows out of: the picture of a project in its tile
 */
export function ways({ talk, menus, find = ours, go = null, from = (a) => a.querySelector('.job__pic') }) {
  let code = null;
  const way = () => (code ||= go ? Promise.resolve({ go }) : CROSS[site]());
  onLinks(find, async (it, e, a) => {
    menus.leave(); if (it.page === 'contact') talk?.hold('away', { who: 'contact' }); // that page has none
    try { (await way()).go(it, a, e, { talk, from: from(a) }); } catch { location.href = it.href; } // no connection: as any link
  });
  // the page as it was left, brought back by the back button, or the next one never came
  addEventListener('stays', () => { menus.close(); talk?.hold('', { who: 'contact' }); });
  if (go) return;
  // it is fetched once the page has nothing better to do, or when a finger comes near a link
  const idle = window.requestIdleCallback || ((f) => setTimeout(f, 300)), later = () => setTimeout(() => idle(way, { timeout: 4000 }), 1200);
  if (document.readyState === 'complete') later(); else addEventListener('load', later, { once: true });
  for (const k of ['pointerover', 'touchstart', 'focusin']) addEventListener(k, (e) => { const a = e.target.closest?.('a[href]'); if (a && find(a)) way(); }, { passive: true });
}
