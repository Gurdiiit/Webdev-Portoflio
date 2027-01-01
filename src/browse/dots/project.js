// A project with two sides. The first screen is a wall of discs with the client's name on it;
// it turns over and the site itself is behind, working. Scrolling turns it over once more, from
// below like a sunrise, and the back of the wall says what was behind the looks. After that every
// piece of the site has a front for customers and a back that shows how it was made. The next
// project's name waits on a wall at the foot, and that wall becomes its first screen.
import { drawing, after, clamp } from '../springs.js';
import { letters, make, esc, $, $$, watch, onWidth, isPhone, touch } from '../kit.js';
import { shell } from '../shell.js';
import { PAGE as T, BACK, SIDES } from '../project/words.js';
import { pages, behind, dashboard, rest, aside } from '../project/core.js';
import { stand } from '../project/stand.js';
import { wall, PAGE } from './wall.js';
import { plate } from './plate.js';
import { write } from './settle.js';
import { plain, spell } from './spell.js';
import { panel, emptyPool, CELL } from './panel.js';
import { feel } from '../../spring.js';
import { createTalk } from '../../talk-button.js';
import '../../talk-looks.css';
import './dots.css';
import './project.css';

feel('light');
const page = $('#page');
shell('project', { talk: false });
const talk = createTalk({ words: 'Let’s talk', href: '/contact/' });
const STRIP = () => (isPhone() ? 88 : 96); // what stays free under the wall: a line of words and the lime button

// How a name is broken on a wide wall and on a phone's.
const NAMES = {
  'khadi-india': [['Khadi', 'India']], 'daybreak-dashboard': [['Daybreak', 'Dashboard'], ['Day', 'break', 'Dash', 'board']], 'shiva-opticals': [['Shiva', 'Opticals']],
  tanjore: [['Tanjore'], ['Tan', 'jore']], 'chothu-ram-sant-ram': [['Chothu Ram', 'Sant Ram'], ['Chothu', 'Ram', 'Sant', 'Ram']], 'woodizm-studio': [['Woodizm', 'Studio']],
};
const HIGH = () => (isPhone() ? 0.84 : 0.78); // how much of a wall a name may fill
const nameOf = (id) => (isPhone() && NAMES[id][1]) || NAMES[id][0];
// What stands next to what on a computer: one piece across the page, two, or three.
const ROWS = {
  'khadi-india': [['bar'], ['quick', 'garland'], ['cart'], ['mega-menu'], ['ingredients', 'kits']],
  'shiva-opticals': [['colour'], ['shape'], ['compare', 'day-night'], ['mega-menu'], ['sticky-cart', 'cart-drawer']],
  tanjore: [['menu', 'chat', 'whatsapp'], ['mega-menu'], ['header'], ['tabs', 'message', 'form-fields']],
  'chothu-ram-sant-ram': [['search', 'filter'], ['tray'], ['mega-menu'], ['product-card', 'floating-tray']],
  'woodizm-studio': [['moved', 'sort'], ['bag'], ['product-row', 'added-note']],
};

function draw(a, how) {
  const { w } = a, off = [], back = BACK[a.id], all = [...a.pieces, ...a.more];
  page.innerHTML = `<article class="pj" style="--tint:${w.tint};--deep:${w.deep}" data-talk-word="${a.word}" data-talk-href="${esc(a.talk)}">
    <section class="open"><div class="open__pin">
      <header class="open__say"><p class="open__kind"><span>${esc(w.trade)}</span><span>${esc(w.kind)}</span></p><h1><b class="sr">${esc(w.client)}. </b>${esc(a.line)}</h1><a class="open__talk" data-talk-dock data-pinned data-until="0.06" href="${esc(a.talk)}">Let’s talk</a></header>
      <div class="open__wall"><div class="open__side open__front"></div><div class="open__side open__back" inert><div class="open__num"></div><p class="tag tag--big">${esc(back.line)}</p></div></div>
      <p class="open__foot">${esc(w.client)}</p>
    </div></section>
    ${all.length ? `<section class="made"><header class="made__top"><h2>${T.built}</h2><div class="both" role="group" aria-label="${T.built}"><button class="plate" type="button" aria-pressed="true"><span><i class="disc"></i><b>${SIDES.front}</b></span></button><button class="plate" type="button" aria-pressed="false"><span><i class="disc"></i><b>${SIDES.back}</b></span></button></div></header>
      <div class="board"></div>${a.rest.length ? `<p class="made__rest">${esc(rest(a))}</p>` : ''}</section>` : ''}
    <section class="${a.dash ? 'day' : 'why'}"></section>
    <section class="way">
      <div class="way__say"><h2>${T.end}</h2><a class="way__talk" data-talk-dock data-before="" href="${esc(a.talk)}">Let’s talk</a><a class="way__all" href="./dots-work.html">${T.back}</a></div>
      <a class="way__next" href="#${a.next.id}"><span class="way__label"><b>${T.next}</b><span class="sr">: ${esc(a.next.client)}</span><i>${esc(a.next.trade)}</i></span><span class="way__wall"></span></a>
    </section></article>`;

  // ---------- the first screen: a name, then the site, then what was behind it ----------
  const open = $('.open', page), pin = $('.open__pin', page), box = $('.open__wall', page), front = $('.open__front', page), rear = $('.open__back', page), num = $('.open__num', page), tag = $('.tag--big', page), foot = $('.open__foot', page);
  const site = stand(front, w, a.first).now();
  const G = wall(box, { cell: CELL(), glass: true, spread: 0.6 }), N = wall(num, { cell: CELL() });
  const S = {}, sheets = {}; let long = 1, state = 'name', was = 0, told = 0;
  const fit = () => {
    S.w = box.clientWidth; S.h = box.clientHeight; S.top = pin.clientHeight; long = Math.max(1, open.offsetHeight - pin.clientHeight);
    if (!G) return; G.size(); N.size();
    sheets.steel = plain(G.sheet(1)); sheets.name = spell(G.sheet(1), nameOf(a.id), S.w, S.h, { high: HIGH() });
    const number = (n) => spell(N.sheet(1), [n], S.w, S.h, isPhone() ? { high: 0.66, left: 0.86, foot: tag.offsetHeight + 20 } : n.length > 1 ? { high: 0.74, edge: 0.04, left: 0.96 - (tag.offsetWidth + 76) / S.w, lean: 0 } : { high: 0.74, left: 0.92, lean: 0.24 });
    sheets.num = number(back.n); sheets.then = back.then && number(back.then); sheets.lit = plain(N.sheet(1), S.w, S.h, true);
    N.lay(told ? sheets.then : sheets.num); N.under(sheets.lit);
  };
  const say = (t) => write(foot, t);
  const onScroll = () => {
    const p = clamp((scrollY - 20) / (long - 20)); if (p === was && state !== 'late') return;
    if (!G) { rear.style.visibility = p > 0.5 ? 'visible' : 'hidden'; was = p; return; }
    if (p > 0 && state !== 'site') { state = 'site'; G.stop(); front.style.visibility = 'visible'; }
    const x = S.w / 2, y = S.h * 1.1, r = G.hold(PAGE, PAGE, x, y, p, isPhone() ? 1.5 : 1.9);
    rear.style.visibility = p <= 0 ? 'hidden' : 'visible'; rear.style.clipPath = r < 0 ? '' : `circle(${r.toFixed(1)}px at ${x}px ${y}px)`;
    front.style.visibility = p >= 1 ? 'hidden' : 'visible'; front.inert = p > 0.3; rear.inert = p < 0.9;
    if (p > 0.62 && was <= 0.62) say(back.then ? '' : w.client); if (p <= 0.62 && was > 0.62) say(a.hint);
    // the dashboard's number turns over once it stands: 60 hours, then 5
    if (back.then && p >= 0.97 && !told) { told = 1; after(0.35, () => N.turn(sheets.num, sheets.then, S.w * 0.3, S.h, 1, () => { N.lay(sheets.then); N.under(sheets.lit); })); }
    if (back.then && p < 0.3 && told) { told = 0; N.stop(); N.lay(sheets.num); N.under(sheets.lit); }
    was = p;
  };
  addEventListener('scroll', onScroll, { passive: true }); off.push(() => removeEventListener('scroll', onScroll));
  front.style.visibility = 'hidden'; rear.style.visibility = 'hidden';
  letters(async () => {
    fit(); talk.update(); if (scrollY > 24) { onScroll(); return; }
    if (!G) { front.style.visibility = 'visible'; say(a.hint); return; }
    G.lay(how === 'grown' ? sheets.name : sheets.steel);
    if (how !== 'grown') after(0.12, () => { if (state === 'name') G.turn(sheets.steel, sheets.name, S.w * 0.1, S.h, 1, () => {}, 0.75); });
    await Promise.all([site.ready(2.4), new Promise((ok) => after(how === 'grown' ? 0.35 : 1.85, ok))]);
    if (state !== 'name') return; front.style.visibility = 'visible';
    G.turn(sheets.name, PAGE, S.w * 0.5, S.h * 0.5, 1, () => { G.show(false); state = 'site'; }, 0.7); say(a.hint);
  }, () => talk.update());
  if (N && !touch) {
    const d = drawing(() => { N.ptr.k = Math.max(0, k.x); N.draw(); }), k = d.spring(0, { response: 0.4, damp: 1 });
    rear.addEventListener('pointermove', (e) => { if (N.turning || was < 0.9) return; const b = box.getBoundingClientRect(); N.ptr.x = e.clientX - b.left; N.ptr.y = e.clientY - b.top; if (k.to !== 1) k.go(1); else d.ask(); });
    rear.addEventListener('pointerleave', () => k.go(0));
  }

  // ---------- every piece, with its two sides ----------
  const made = [];
  if (all.length) {
    const board = $('.board', page), [ka, kb] = $$('.both .plate', page), fa = plate(ka).flip, fb = plate(kb).flip; fa.set(1);
    const keys = () => { const n = made.filter((p) => p.side === 'back').length, b = n * 2 > made.length; ka.setAttribute('aria-pressed', !b); kb.setAttribute('aria-pressed', b); fa.go(b ? 0 : 1); fb.go(b ? 1 : 0); };
    for (const row of ROWS[a.id]) {
      const line = make(`<div class="board__row board__row--${row.length}"></div>`); board.append(line);
      for (const id of row) { const r = all.find((x) => (x.id || x.key) === id); made.push(panel(line, w, r, { at: row.length === 1 ? 'w' : row.length === 2 ? 'p' : 't', onTurn: keys })); }
    }
    const turnAll = (to) => (e) => { const b = e.currentTarget.getBoundingClientRect(), x = e.clientX || b.left + b.width / 2, y = e.clientY || b.top + b.height / 2; made.forEach((p) => p.side && p.go(to, x, y)); };
    ka.addEventListener('click', turnAll('front')); kb.addEventListener('click', turnAll('back'));
    off.push(aside([$('.both', page), ...$$('.pn__box', board)], talk, 84));
  }
  off.push(a.dash ? dashboard($('.day', page), a, 'both-sides', talk, { hours: false }) : behind($('.why', page), a, 'both-sides'));

  // ---------- the next name, on a wall of its own ----------
  const nextEl = $('.way__next', page), spot = $('.way__wall', page), X = wall(spot, { cell: CELL() }); let up = false;
  const ends = {};
  const fitNext = () => { if (!X) return; X.size(); ends.steel = plain(X.sheet(1)); ends.name = spell(X.sheet(1), nameOf(a.next.id), spot.clientWidth, spot.clientHeight, { high: HIGH() }); X.lay(up ? ends.name : ends.steel); ends.lit = plain(X.sheet(1), spot.clientWidth, spot.clientHeight, true); X.under(ends.lit); };
  letters(fitNext, fitNext);
  off.push(watch(spot, (e) => { if (!X || up || !e.isIntersecting || !ends.steel) return; up = true; X.turn(ends.steel, ends.name, spot.clientWidth * 0.1, spot.clientHeight, 1, () => X.under(ends.lit), 0.75); }, { from: 0.3 }));
  if (X && !touch) {
    const d = drawing(() => { X.ptr.k = Math.max(0, k.x); if (!X.turning) X.draw(); }), k = d.spring(0, { response: 0.4, damp: 1 });
    spot.addEventListener('pointermove', (e) => { const b = spot.getBoundingClientRect(); X.ptr.x = e.clientX - b.left; X.ptr.y = e.clientY - b.top; if (k.to !== 1) k.go(1); else d.ask(); });
    spot.addEventListener('pointerleave', () => k.go(0));
  }
  nextEl.addEventListener('click', (e) => { e.preventDefault(); leave(a.next); });

  /** that wall goes up to where the next page has its first screen, and the page changes under it */
  function leave(p) {
    const from = spot.getBoundingClientRect(), to = { x: box.offsetLeft, y: box.offsetTop, w: box.offsetWidth, h: box.offsetHeight };
    const cover = make('<div class="cover"><i></i><div class="cover__wall"></div></div>'), ground = cover.firstElementChild, slab = cover.lastElementChild; document.body.append(cover);
    slab.style.cssText = `left:${to.x}px;top:${to.y}px;width:${to.w}px;height:${to.h}px;`;
    const C = wall(slab, { cell: CELL() }); if (!C) { cover.remove(); P.go(p.id); return; }
    C.lay(spell(C.sheet(1), nameOf(p.id), to.w, to.h, { high: HIGH() }));
    const d = drawing(() => { slab.style.transform = `translate3d(0,${y.x.toFixed(2)}px,0)`; }), y = d.spring(from.top - to.y, { response: 0.62, damp: 0.78 }); d.draw(); y.go(0);
    spot.style.visibility = 'hidden'; ground.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240, fill: 'both', easing: 'ease-out' });
    after(0.5, () => { P.go(p.id, 'grown'); after(0.16, () => { C.drop(); cover.remove(); }); });
  }

  off.push(onWidth(() => { fit(); fitNext(); was = -1; onScroll(); talk.update(); }));
  return () => { off.forEach((f) => f()); made.forEach((p) => p.destroy()); site.destroy(); for (const o of [G, N, X]) o?.drop(); emptyPool(); };
}
const P = pages('dots', draw);
after(1.3, () => talk.enter());
window.__project = { P, talk };
