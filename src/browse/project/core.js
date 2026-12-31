// What the project pages of all three versions share: which project is open, everything that is
// known about it, and the way from one project to the next without loading a page.
import { WORK, SOLUTIONS, project, talkTo } from '../content.js';
import { DETAIL } from '../detail.js';
import { make } from '../kit.js';
import { tell } from '../shell.js';
import { PIECES, MORE, REST, HEAD, PAGE } from './words.js';

const DASH = 'daybreak-dashboard', N = WORK.length;

/** Everything a project page needs to know about one project. */
export function about(id) {
  const w = project(id), i = WORK.indexOf(w);
  return {
    id, w, i, dash: id === DASH,
    prev: WORK[(i + N - 1) % N], next: WORK[(i + 1) % N],
    first: id === DASH ? { mini: 'daybreak' } : { key: 'first-banner' },
    pieces: w.built.map((b) => ({ ...b, scene: b.id, ...PIECES[id]?.[b.id] })),
    more: MORE[id] || [], rest: REST[id] || [],
    talk: talkTo({ need: w.need, kind: w.needKind, from: id }), word: SOLUTIONS.find((s) => s.id === w.need).talk,
  };
}

/**
 * Opens the project the address names, and again whenever it names another. draw(about, how)
 * builds the page and gives back what takes it away. how: whatever go() was given.
 */
export function pages(look, draw) {
  let gone = null, at = '';
  const read = () => { const id = document.documentElement.dataset.project || location.hash.slice(1); return project(id) ? id : WORK[0].id; };
  const open = (id, how) => {
    if (gone) gone();
    at = id; document.title = HEAD[id][0];
    let d = document.querySelector('meta[name="description"]'); if (!d) document.head.append(d = make('<meta name="description">')); d.content = HEAD[id][1];
    gone = draw(about(id), how); tell(`${look}-project`, id);
  };
  addEventListener('hashchange', () => { const id = read(); if (id !== at) { scrollTo({ top: 0, behavior: 'instant' }); open(id); } });
  addEventListener('popstate', () => { const id = read(); if (id !== at) { scrollTo({ top: 0, behavior: 'instant' }); open(id); } });
  open(read());
  return { get at() { return at; }, go(id, how) { history.pushState(null, '', `#${id}`); scrollTo({ top: 0, behavior: 'instant' }); open(id, how); } };
}

/** “The work behind it”: the same block on every project page, dressed by the look. */
export function behind(host, a, look) {
  let off = null, dead = false;
  const box = make(`<div data-look="${look}"><div></div></div>`); host.append(box);
  (async () => {
    const [{ createBehind }] = await Promise.all([import('../../sites/behind.js'), import('../../sites/looks.css')]);
    let words = DETAIL[a.id], pictures = {};
    if (a.dash) { words = (await import('../../sites/daybreak.words.js')).default.behind; pictures = await import('../../sites/daybreak.pictures.js'); }
    if (dead) return;
    off = createBehind(box.firstElementChild, words, { title: PAGE.behind, pictures });
  })();
  return () => { dead = true; off?.destroy(); };
}

/** “And search, wishlist and policy pages.” */
export const rest = (a) => (a.rest.length ? `${PAGE.and} ${a.rest.length > 1 ? `${a.rest.slice(0, -1).join(', ')} and ${a.rest.at(-1)}` : a.rest[0]}.` : '');

/** The lime button gives way while one of these is where it stands, so it never lies on the very thing being tried. */
export function aside(els, talk, high = 92) {
  const under = new Set(); let io = null;
  const go = () => {
    io?.disconnect(); under.clear();
    io = new IntersectionObserver((es) => { for (const e of es) under[e.isIntersecting ? 'add' : 'delete'](e.target); talk.hold(under.size ? 'away' : ''); }, { rootMargin: `${high - innerHeight}px 0px 0px 0px` });
    els.forEach((el) => io.observe(el));
  };
  go(); addEventListener('resize', go);
  return () => { removeEventListener('resize', go); io.disconnect(); talk.hold(''); };
}
