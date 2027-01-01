// What the project pages of all three versions share: which project is open, everything that is
// known about it, and the way from one project to the next without loading a page.
import { WORK, SOLUTIONS, project, talkTo } from '../content.js';
import { DETAIL } from '../detail.js';
import { make, isPhone } from '../kit.js';
import { after } from '../springs.js';
import { tell } from '../shell.js';
import { known } from '../../library/stage.js';
import { PIECES, MORE, REST, HEAD, PAGE, DASH } from './words.js';

const DAY = 'daybreak-dashboard', N = WORK.length;

/** Everything a project page needs to know about one project. */
export function about(id) {
  const w = project(id), i = WORK.indexOf(w), phone = isPhone(), said = (p) => (phone && p.thumb ? { ...p, ...p.thumb } : p);
  return {
    id, w, i, dash: id === DAY, line: id === DAY ? DASH.line : w.line, hint: id === DAY ? DASH.hint : PAGE.hint,
    prev: WORK[(i + N - 1) % N], next: WORK[(i + 1) % N],
    first: id === DAY ? { mini: 'daybreak', ratio: 1.25 } : { key: 'first-banner' }, // ratio: the shape of its phone film
    pieces: id === DAY ? [] : w.built.map((b) => { const p = { ...b, scene: b.id, ...PIECES[id]?.[b.id] }; return { ...p, drawn: !(p.key && known(`${id}/${p.key}`)) }; }), // drawn: a scene of ours, not the site itself
    more: (MORE[id] || []).map(said), rest: REST[id] || [],
    talk: talkTo({ need: w.need, kind: w.needKind, from: id }), word: phone ? '' : SOLUTIONS.find((s) => s.id === w.need).talk, // on a phone the button stays small
  };
}

/**
 * Opens the project the address names, and again whenever it names another. draw(about, how)
 * builds the page and gives back what takes it away. how: whatever go() was given.
 */
export function pages(look, draw, handed) {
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
  open(read(), handed);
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

/**
 * The dashboard's own page: the blocks its thread made, in the order they were made for.
 * hours: false where the page has already shown the result in its own way.
 */
export function dashboard(host, a, look, talk, { hours = true } = {}) {
  let off = [], dead = false;
  const box = make(`<div class="dash" data-look="${look}">
    ${hours ? '<section class="dash__hours"></section>' : ''}<section class="dash__tour" data-talk-clear></section>
    <section class="dash__saves"><h2>${DASH.saves}</h2><ul>${DASH.list.map(([t, l]) => `<li><h3>${t}</h3><p>${l}</p></li>`).join('')}</ul></section>
    <section class="dash__behind"></section><section class="dash__morning" data-talk-clear></section></div>`);
  host.append(box);
  const $ = (s) => box.querySelector(s);
  (async () => {
    const [{ default: words }, { createHours }, { createTour }, { createMorning }] = await Promise.all([import('../../sites/daybreak.words.js'), hours ? import('../../sites/hours.js') : {}, import('../../sites/tour.js'), import('../../sites/morning.js'), import('../../sites/looks.css'), import('./dash.css')]);
    if (dead) return;
    off = [...(hours ? [createHours($('.dash__hours'), words.result)] : []), createTour($('.dash__tour'), words), createMorning($('.dash__morning'), words.mornings)];
    after(0.3, () => !dead && talk.update());
  })();
  off.push({ destroy: behind($('.dash__behind'), a, look) });
  // the lime button makes room while the demo is in the visitor's hands, and hops when they have finished
  const on = (type, f) => box.addEventListener(type, f);
  on('tour-hand', ({ detail }) => talk.hold(detail && isPhone() ? 'away' : '', { who: 'demo' }));
  on('tour-done', () => { talk.hold('', { who: 'demo' }); after(1.1, () => talk.hop({ word: DASH.hop[0] })); });
  on('morning-done', () => after(0.9, () => talk.hop({ word: DASH.hop[1] })));
  return () => { dead = true; talk.hold('', { who: 'demo' }); off.forEach((o) => o.destroy()); };
}

/** “And search, wishlist and policy pages.” */
export const rest = (a) => (a.rest.length ? `${PAGE.and} ${a.rest.length > 1 ? `${a.rest.slice(0, -1).join(', ')} and ${a.rest.at(-1)}` : a.rest[0]}.` : '');

/**
 * The lime button gives way while one of these is where it stands, so it never lies on the very
 * thing being tried. It goes at once, and comes back when its place has been free for a moment.
 */
export function aside(els, talk, high = 92) {
  const under = new Set(); let io = null, back = null;
  const set = () => { back?.(); back = null; if (under.size) talk.hold('away', { who: 'piece' }); else back = after(0.4, () => talk.hold('', { who: 'piece' })); };
  const go = () => {
    io?.disconnect(); under.clear();
    io = new IntersectionObserver((es) => { for (const e of es) under[e.isIntersecting ? 'add' : 'delete'](e.target); set(); }, { rootMargin: `${high - innerHeight}px 0px 0px 0px` });
    els.forEach((el) => io.observe(el));
  };
  go(); addEventListener('resize', go);
  return () => { removeEventListener('resize', go); io.disconnect(); back?.(); talk.hold('', { who: 'piece' }); };
}
