// From one page to the next with the picture kept up. The page that is left closes something
// over itself (a shutter, a name, a wall of discs) and writes down what that was and where. The
// next page has exactly that on its first frame, and opens it. In between the browser goes on
// showing the last picture it has: the pages' scripts are marked blocking="render", and
// @view-transition in kit.css holds the old page until the new one has drawn something.
import { after } from './springs.js';

const KEY = 'carry', look = document.documentElement.dataset.look;

/** what the page before left up for this one, or null: whatever it gave to leave() */
export const handed = (() => {
  let s = null;
  try { s = JSON.parse(sessionStorage.getItem(KEY)); sessionStorage.removeItem(KEY); } catch { /* a private window */ }
  const how = performance.getEntriesByType('navigation')[0]?.type;
  return s && s.look === look && s.to === location.href && how !== 'reload' && how !== 'back_forward' && Date.now() - s.at < 9000 ? s : null;
})();

// The header is the same on both pages and simply stays. If it was out of sight on the page before, it is at first here too, and slides in.
const inSight = () => { const h = document.querySelector('body > header'); return !h || h.getBoundingClientRect().bottom > 0; };
if (handed?.bare) { document.documentElement.classList.add('is-bare'); after(0.3, () => document.documentElement.classList.remove('is-bare')); }

let gone = null;
/**
 * Close this page and go to href. close(go) closes it and calls go(what) when it is closed:
 * what the next page has to know. open() opens it again, for a visitor who comes back to this
 * page as they left it, or whose line went dead.
 */
export function leave(href, close, open = () => {}) {
  if (gone) return;
  const to = new URL(href, location.href).href, mine = gone = { open };
  warm(to);
  close((what = {}) => {
    try { sessionStorage.setItem(KEY, JSON.stringify({ ...what, look, to, at: Date.now(), bare: !inSight() })); } catch { /* then it opens the usual way */ }
    location.href = to;
    after(8, () => { if (gone === mine) back(); });
  });
}
function back() { const g = gone; gone = null; if (g) g.open(); }
addEventListener('pageshow', (e) => { if (e.persisted) back(); });

const warmed = new Set();
/** fetch what a page is made of, so that it is here by the time something has closed over this one */
export async function warm(href) {
  const u = new URL(href, location.href); u.hash = '';
  if (u.origin !== location.origin || u.pathname === location.pathname || warmed.has(u.href)) return;
  warmed.add(u.href);
  try {
    const doc = new DOMParser().parseFromString(await (await fetch(u.href)).text(), 'text/html');
    for (const n of doc.querySelectorAll('script[src], link[rel="modulepreload"], link[rel="stylesheet"]')) fetch(new URL(n.getAttribute('src') || n.getAttribute('href'), u.href).href).catch(() => {});
  } catch { /* it loads when it is opened */ }
}

/** a press that should open in this window: not one with a key held down, and not the middle button */
const plain = (e) => !e.defaultPrevented && !e.button && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;
/**
 * Every press on a link that find(link) knows ends in go(what it found, event, link). find gives
 * back nothing for links that are not its business.
 */
export function onLinks(find, go) {
  const near = (e) => { const a = e.target.closest?.('a[href]'); const it = a && find(a); if (it) warm(it.href); };
  addEventListener('pointerover', near, { passive: true }); addEventListener('touchstart', near, { passive: true }); addEventListener('focusin', near);
  addEventListener('click', (e) => {
    const a = e.target.closest?.('a[href]'), it = a && plain(e) && find(a); if (!it) return; e.preventDefault();
    const u = new URL(it.href, location.href);
    if (u.pathname === location.pathname && !u.hash) scrollTo({ top: 0, behavior: 'smooth' }); else go(it, e, a); // the page that is open already
  }, true);
}

/** where the lime button is and what it says, so that the next page can have it in the same place */
export const limeNow = (talk) => (talk && talk.place && talk.place !== 'away' ? { like: talk.rect(), says: talk.says } : null);
