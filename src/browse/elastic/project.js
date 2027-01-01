// A project whose site plays inside a letter of its own name. The letter is given room, the
// others are squeezed, and scrolling lets it grow until it is the frame around the whole
// screen. After that every piece of the site is a word on one screen: the one that is read
// gets the room, and the piece comes up under it, working. At the end the next name stands
// squashed at the foot of the page, and fills the screen when it is pressed.
import { drawing, after, clamp, clock } from '../springs.js';
import { letters, make, esc, $, $$, watch, onWidth, isPhone, touch, springy } from '../kit.js';
import { shell, ours } from '../shell.js';
import { onLinks, handed } from '../carry.js';
import { PAGE as T } from '../project/words.js';
import { pages, behind, dashboard } from '../project/core.js';
import { stand } from '../project/stand.js';
import { nameplate } from './name.js';
import { drop, go, landing, settle } from './go.js';
import { stack } from './stack.js';
import { feel } from '../../spring.js';
import { createTalk } from '../../talk-button.js';
import { form } from '../form.js';
import '../../talk-looks.css';
import './elastic.css';
import './project.css';

feel('soft');
const page = $('#page');
shell('project', { talk: false });
const talk = form(createTalk({ words: 'Let’s talk', href: '/contact/' }));
const STRIP = () => (isPhone() ? 88 : 96); // what stays free under the site: one line of words and the lime button

// A long name in a few letters: what is written across the screen for each piece.
const SHORT = {
  'Best sellers on a thread': 'On a thread', 'Menu by wearer and brand': 'Mega menu', 'Day and night looks': 'Day and night', 'WhatsApp in reach': 'WhatsApp', 'Header that makes room': 'Header',
  'A message, started': 'First message', 'Menu by family and brand': 'Mega menu', 'Specs on the card': 'Specs', 'WhatsApp button': 'WhatsApp', 'Products moved over': 'Moved over', 'A bag that adds up': 'The bag', 'The range in one row': 'One row',
};

let over = landing; // the name that is on its way here, if the page is opened that way
function draw(a) {
  const grown = over; over = null;
  const { w } = a, off = [], rowsOf = [...a.pieces, ...a.more];
  document.documentElement.style.setProperty('--tint', w.tint); document.documentElement.style.setProperty('--deep', w.deep);
  page.innerHTML = `<article class="pj" data-talk-word="${a.word}" data-talk-href="${esc(a.talk)}">
    <section class="open"><div class="open__pin">
      <header class="open__say"><p class="open__kind"><span>${esc(w.trade)}</span><span>${esc(w.kind)}</span></p><h1><b class="sr">${esc(w.client)}. </b>${esc(a.line)}</h1><a class="open__talk" data-talk-dock data-pinned data-until="0.06" href="${esc(a.talk)}">Let’s talk</a></header>
      <div class="open__stage"><div class="open__hole"></div></div>
      <p class="open__foot"><b>${esc(w.client)}</b><span>${a.hint}</span></p>
    </div></section>
    ${rowsOf.length ? '<section class="wrap"><div class="stage"></div></section>' : ''}
    <div class="inner"><section class="${a.dash ? 'day' : 'why'}"></section></div>
    <section class="way">
      <div class="way__say"><h2 data-talk-clear="whole">${T.end}</h2><a class="way__talk" data-talk-dock data-before="" href="${esc(a.talk)}">Let’s talk</a><a class="way__all" href="./elastic-work.html">${T.back}</a></div>
      <a class="way__next" href="#${a.next.id}"><span class="way__label"><b>${T.next}</b><span class="sr">: ${esc(a.next.client)}</span>${esc(a.next.trade)}</span><span class="way__name"></span></a>
    </section></article>`;

  // ---------- the name, and the letter that is a window ----------
  const open = $('.open', page), pin = $('.open__pin', page), stage = $('.open__stage', page), hole = $('.open__hole', page), say = $('.open__say', page), foot = $('.open__foot', page), inner = $('.pj > .wrap, .pj > .inner', page);
  const site = stand(hole, w, a.first).now(), name = nameplate(stage, a.id, hole);
  let H = 0, full = 0, long = 1, y0 = 0, h0 = 0;
  const d = drawing(() => {
    const p = clamp(scrollY / long); name.grow(p);
    say.style.transform = `translate3d(0,${(-Math.min(scrollY, H)).toFixed(1)}px,0)`; say.style.opacity = clamp(told.x).toFixed(3);
    pin.style.setProperty('--in', clamp((p - 0.7) / 0.3).toFixed(3)); foot.style.transform = `translate3d(0,${((H - STRIP() - full) * (1 - p)).toFixed(1)}px,0)`; hole.style.pointerEvents = p > 0.9 ? '' : 'none';
  });
  const told = d.spring(grown ? 0 : 1);
  const fit = (move) => {
    H = pin.clientHeight; const W = stage.clientWidth; full = Math.min(H - STRIP(), isPhone() && a.first.ratio ? W * a.first.ratio : 1e4); long = Math.max(1, open.offsetHeight - H);
    pin.style.setProperty('--full', `${full}px`); inner.style.marginTop = `${full + STRIP() - H}px`;
    y0 = say.offsetTop + say.offsetHeight + (isPhone() ? 18 : 26); h0 = H - STRIP() - y0;
    name.size(W, H - STRIP(), full); name.box(y0, h0, move); d.ask();
  };
  const onScroll = () => d.ask(); addEventListener('scroll', onScroll, { passive: true }); off.push(() => removeEventListener('scroll', onScroll));
  stage.addEventListener('pointermove', (e) => name.over(e)); stage.addEventListener('pointerleave', () => name.out());
  stage.addEventListener('pointerdown', (e) => { if (scrollY / long < 0.86) name.press(e); });
  stage.addEventListener('click', (e) => { if (scrollY / long < 0.86 && name.inWindow(e)) scrollTo({ top: long, behavior: 'smooth' }); });
  letters(() => {
    fit(); talk.update();
    // the name that filled the screen finds its place, and the one of this page takes over from it
    if (grown) { const b = stage.getBoundingClientRect(); settle(grown, { x: b.left, y: b.top + y0, w: b.width, h: h0 }, () => { name.el.style.opacity = 1; }); } else name.rise(0.12);
    const begun = clock.now; site.ready(1.8).then(() => after(Math.max(0.05, begun + 0.76 - clock.now), () => name.open.go(1)));
  }, () => { fit(); talk.update(); });

  // ---------- every piece is a word, and the word that is read has the room ----------
  let st = null; const stands = [site];
  if (rowsOf.length) {
    const live = rowsOf.map((r) => { const win = make('<div class="win"></div>'), s = stand(win, w, r, { hand: true }); stands.push(s); return { win, s }; });
    const text = (r) => make(`<div class="say"><p class="say__gain">${esc(r.gain || r.line)}</p>${r.how ? `<p class="say__how">${esc(r.how)}</p>` : ''}</div>`);
    st = stack({
      wrap: $('.wrap', page), stage: $('.stage', page), talk, over: true, step: 0.56, strip: isPhone() ? [50, 0] : [0, 88],
      near: [[17, 11, 8, 6, 5, 5, 5], [26, 15, 10, 8, 7, 7, 7]],
      rows: rowsOf.map((r, i) => ({ id: r.id || r.key, word: SHORT[r.name] || r.name, label: r.name, win: live[i].win, say: text(r), tall: !r.drawn && !r.low, ratio: r.low || 1, // a scene of ours is as high as it is wide on a phone, and the word takes the rest
        head: i === 0 ? make(`<h2 class="head">${T.built}</h2>`) : i === a.pieces.length ? make(`<h2 class="head">${T.also}</h2>`) : null })),
      onFocus(r) {
        live.forEach(({ s }, i) => { if (Math.abs(i - r) > 1) s.away(); });
        if (r < 0) return;
        live[r].s.now();
        after(0.7, () => { if (!st || st.focus !== r) return; for (const i of [r + 1, r - 1]) if (live[i]) { st.ready(i); live[i].s.now(); } });
      },
    });
    off.push(watch($('.stage', page), (e) => { if (e.isIntersecting) { st.begin(); st.ready(0); live[0].s.now(); } }, { from: 0.12 }));
    off.push(() => st.remove());
  }
  off.push(a.dash ? dashboard($('.day', page), a, 'one-drop', talk) : behind($('.why', page), a, 'one-drop'));

  // ---------- the next name, squashed at the foot ----------
  const nextEl = $('.way__next', page), box = $('.way__name', page), next = nameplate(box, a.next.id);
  const low = () => (isPhone() ? 0.5 : 0.46);
  const fitNext = () => { const h = box.clientHeight; next.size(box.clientWidth, h, h); next.box(h * (1 - low()), h * low()); };
  letters(fitNext, fitNext);
  const up = (v) => { const h = box.clientHeight; next.box(h * (1 - v), h * v, { response: 0.6, damp: 0.5 }); };
  off.push(watch(nextEl, (e) => up(e.isIntersecting ? 1 : low()), { from: 0.5 }));
  if (!touch) { nextEl.addEventListener('pointermove', (e) => next.over(e)); nextEl.addEventListener('pointerleave', () => next.out()); }
  nextEl.addEventListener('pointerdown', (e) => next.press(e));
  nextEl.addEventListener('click', (e) => { e.preventDefault(); leave(a.next.id); });

  /** the next name takes the whole screen, and the page behind it changes meanwhile */
  function leave(id) {
    const c = drop(id), b = box.getBoundingClientRect();
    c.to({ x: b.left, y: b.top + next.top.x, w: b.width, h: next.high.x }); c.big.round.set(28); c.big.veil.set(0).go(1, { response: 0.22, damp: 1 }); c.swell();
    box.style.visibility = 'hidden'; after(0.46, () => { over = c; P.go(id); });
  }
  if (grown) { name.el.style.opacity = 0; after(0.45, () => told.go(1, { response: 0.5, damp: 1 })); }

  $$('.gel', page).forEach((g) => springy(g, { deep: 0.13, wide: 0.05 }));
  off.push(onWidth(() => { fit(); fitNext(); talk.update(); }));
  return () => { off.forEach((f) => f()); stands.forEach((s) => s.destroy()); };
}
const P = pages('elastic', draw, undefined, talk);
if (handed?.lime) talk.enter(handed.lime); else after(1.35, () => talk.enter());
// back to Work means back to the word of this project
onLinks((a) => { const it = ours(a); return it && it.page !== 'project' ? it : null; }, (it, e, a) => go(it, a, { id: it.page === 'work' ? P.at : '', talk }));
window.__project = { P, talk };
