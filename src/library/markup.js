// The Elements page as HTML, made from the list. Nothing here knows how anything looks or
// moves: that is page.css and page.js.
import { GROUPS, ELEMENTS } from './list.js';
import { PROJECTS, project } from './projects.js';

// The page's own words, in one place.
export const WORDS = {
  title: 'Press anything.',
  line: 'Menus, carts, filters and dashboards from our projects, all working. Each one says what it does for your customers or your team.',
  all: 'All projects',
  find: 'Find an element',
  search: 'Search',
  hint: 'Cart, menu, filter, WhatsApp',
  none: 'Nothing by that name. Try cart, menu or filter.',
  more: 'How it works',
  drag: 'Drag to phone width',
  fresh: 'New',
};
const FRESH_DAYS = 60;

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const icon = {
  find: '<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.6" cy="8.6" r="5.4"/><path d="m12.8 12.8 4 4"/></svg>',
  link: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M8.4 11.6a3.2 3.2 0 0 0 4.5 0l2.7-2.7a3.2 3.2 0 0 0-4.5-4.5l-.9.9M11.6 8.4a3.2 3.2 0 0 0-4.5 0l-2.7 2.7a3.2 3.2 0 0 0 4.5 4.5l.9-.9"/></svg>',
  down: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="m5.5 8 4.5 4.5L14.5 8"/></svg>',
  close: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="m5 5 10 10M15 5 5 15"/></svg>',
  grip: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M8 5v10M12 5v10"/></svg>',
};

export const shown = (list = ELEMENTS) => list.filter((e) => e.show !== false);
export const ofGroup = (id, list = ELEMENTS) => shown(list).filter((e) => e.group === id);
export const countOf = (store, list = ELEMENTS) => shown(list).filter((e) => e.in.includes(store)).length;
export const address = (e, store) => `#${e.id}${store ? `/${store}` : ''}`;
const isFresh = (e, now) => Boolean(e.added) && now - Date.parse(e.added) < FRESH_DAYS * 864e5 && now >= Date.parse(e.added);

/* one store's version of an element: its stage, and whose it is */
const piece = (e, store, i, { weigh, back }) => {
  const p = project(store), kb = weigh?.(store, e.id);
  return `<section class="lb-piece" data-piece="${store}/${e.id}" data-store="${store}"${i === 0 ? ' data-on' : ''} style="--ground:${p.ground};--on:${p.ink}" aria-label="${esc(`${e.name}, ${p.name}`)}">
<div class="lb-stage${p.dark ? ' is-dark' : ''}" data-stage="${store}/${e.id}"></div>${back && e.more ? back(e, store, kb) : ''}
<p class="lb-from"><a href="${p.work}">${esc(p.name)}</a></p>
</section>`;
};

const one = (e, set, h = 'h3') => {
  const lay = e.lay || 'tiles', solo = lay === 'wide' || lay === 'pan';
  const find = [e.name, e.also, e.in.map((s) => project(s).name).join(' ')].filter(Boolean).join(' ').toLowerCase();
  const tabs = solo && e.in.length > 1
    ? `<div class="lb-tabs" role="group" aria-label="Project">${e.in.map((s, i) => `<button type="button" data-tab="${s}" aria-pressed="${i === 0}">${esc(project(s).name)}</button>`).join('')}</div>` : '';
  return `<article class="lb-job lb-job--${lay}${e.tall[0] < 170 ? ' is-low' : ''}" id="${e.id}" data-find="${esc(find)}">
<div class="lb-words">
<${h} class="lb-name">${esc(e.name)}${isFresh(e, set.now) ? ` <i class="lb-new">${WORDS.fresh}</i>` : ''}<button class="lb-link" type="button" data-copy="${e.id}" aria-label="Copy the address of ${esc(e.name)}">${icon.link}</button></${h}>
<p class="lb-does">${esc(e.does)}</p>
${e.more ? `<details class="lb-more"><summary>${WORDS.more}${icon.down}</summary><ul style="--n:${e.more.length}">${e.more.map((m) => `<li>${esc(m)}</li>`).join('')}</ul></details>${set.turn ?? ''}` : ''}
</div>
${tabs}<div class="lb-row" data-n="${e.in.length}" style="--hp:${e.tall[0]}px;--hc:${e.tall[1]}px">
${e.in.map((s, i) => piece(e, s, i, set)).join('\n')}
</div>
</article>`;
};

const group = (g, set) => {
  const mine = ofGroup(g.id).filter((e) => !(set.apart && e.first));
  if (!mine.length) return '';
  return `<section class="lb-group" id="${g.id}" data-group="${esc(g.name)}">
<header class="lb-head"><h2 class="lb-title">${esc(g.name)}</h2><p class="lb-line">${esc(g.line)}</p></header>
${mine.map((e) => one(e, set)).join('\n')}
</section>`;
};

export const groupsWithSome = () => GROUPS.filter((g) => ofGroup(g.id).length);
// --rows: how long each half is where the list stands in two columns
export const index = () => `<ol class="lb-index" style="--rows:${Math.ceil(groupsWithSome().length / 2)}">${groupsWithSome().map((g) => `<li><a href="#${g.id}" data-go="${g.id}"><span>${esc(g.name)}</span><i data-count="${g.id}">${ofGroup(g.id).length}</i></a></li>`).join('')}</ol>`;
const stores = (cls) => `<div class="${cls}" role="group" aria-label="Project"><button type="button" data-only="" aria-pressed="true">${WORDS.all}</button>${PROJECTS.filter((p) => countOf(p.id)).map((p) => `<button type="button" data-only="${p.id}" aria-pressed="false" style="--ground:${p.ground}"><i></i>${esc(p.name)}</button>`).join('')}</div>`;

// under a look's own opening the tray is not there yet: page.js brings it in with the first group
const tray = (later) => `<div class="lb-tray${later ? ' is-done' : ''}" data-tray>
<div class="lb-panel" data-panel hidden>
<div class="lb-search"><label for="lb-find">${WORDS.find}</label>${icon.find}<input id="lb-find" type="search" placeholder="${WORDS.hint}" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go"><button type="button" class="lb-shut" data-shut aria-label="Close">${icon.close}</button></div>
<div class="lb-found" data-found hidden><ol></ol><p hidden>${WORDS.none}</p></div>
<div class="lb-browse" data-browse>${index()}${stores('lb-stores')}</div>
</div>
<div class="lb-bar"><button type="button" class="lb-where" data-open="browse" aria-expanded="false"><span data-now>${esc(groupsWithSome()[0]?.name ?? '')}</span>${icon.down}</button><button type="button" class="lb-seek" data-open="find" aria-expanded="false" aria-label="${WORDS.find}">${icon.find}</button><i class="lb-way" data-way aria-hidden="true"></i></div>
</div>`;

// How the page opens when no look brings its own.
const intro = () => `<header class="lb-intro">
<div class="lb-say"><h1>${WORDS.title}</h1><p>${WORDS.line}</p></div>
${index()}
</header>`;

// The whole page. A look (looks/<name>/page.js) puts its own opening at the top and its own end
// at the foot. Without an opening of its own the page starts with the element marked `first`,
// so there is something to press on the first screen. A look whose cards have a back gives
// `back(element, store, kb)`, its HTML, and `turn`, the button that turns them over; `weigh(store,
// id)` is the size of an element's own code in KB.
export function page({ now = Date.now(), opening, end = '', weigh, back, turn } = {}) {
  const set = { now, weigh, back, turn, apart: !opening }, first = opening ? [] : shown().filter((e) => e.first);
  return `<main class="lb" data-elements>
${opening ?? intro()}
${first.map((e) => one(e, set, 'h2')).join('\n')}
${stores('lb-stores lb-stores--page')}
${GROUPS.map((g) => group(g, set)).join('\n')}
${end}
</main>
${tray(opening)}
<div class="lb-said" data-said role="status" aria-live="polite"></div>`;
}
