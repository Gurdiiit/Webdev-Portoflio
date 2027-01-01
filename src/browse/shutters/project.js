// A project, as a shop you walk into. You stand in the street before opening time: the shutter
// has the client's name on it and rolls up on their site, working. Scrolling takes you inside,
// until the site is the whole screen. In there every piece has a shutter of its own. The way
// out leads into the morning, and to the next shop.
import { drawing, after, clamp, flush } from '../springs.js';
import { letters, make, esc, $, $$, watch, onWidth, isPhone, touch } from '../kit.js';
import { shell, ours } from '../shell.js';
import { PAGE as T } from '../project/words.js';
import { pages, behind, dashboard, rest } from '../project/core.js';
import { stand } from '../project/stand.js';
import { shutter } from './shutter.js';
import { sky } from './sky.js';
import { block } from './block.js';
import { handed, onLinks } from '../carry.js';
import { STRIP, SIGN, all, between, pose, cover, go as away } from './go.js';
import { feel } from '../../spring.js';
import { createTalk } from '../../talk-button.js';
import { form } from '../form.js';
import '../../talk-looks.css';
import './shutters.css';
import './project.css';

feel('heavy');
const page = $('#page');
shell('project', { talk: false });
const dawn = sky(), talk = form(createTalk({ words: 'Let’s talk', href: '/contact/' }));
const signs = () => (isPhone() ? { max: 30, pad: 14, hold: 50 } : { max: 58, pad: 22, hold: 84 });

const front = (cls = '', clear = false) => `<div class="front ${cls}"${clear ? ' data-talk-clear="whole"' : ''}><div class="front__in"></div><div class="front__dim"></div></div>`;
// the lime button has a place beside the words of every piece, so it goes along and never lies on one
const spot = (cls, to) => `<a class="${cls}" data-talk-dock data-says href="${esc(to)}">Let’s talk</a>`;
const bay = (b, to) => `<section class="bay${b.wide ? ' bay--wide' : ''}${b.drawn ? ' bay--drawn' : ''}">${front('', true)}<div class="bay__say"><h3 class="sr">${esc(b.name)}</h3><p class="bay__gain">${esc(b.gain)}</p><p class="bay__how">${esc(b.how)}</p>${spot('bay__talk', to)}</div></section>`;

function draw(a, how) {
  const { w } = a, off = [];
  document.documentElement.style.setProperty('--tint', w.tint); document.documentElement.style.setProperty('--deep', w.deep);
  page.innerHTML = `<article class="pj" data-talk-word="${a.word}" data-talk-href="${esc(a.talk)}">
    <section class="step"><div class="step__pin">
      <header class="step__say"><p class="step__kind"><b class="sr">${esc(w.client)}</b><span>${esc(w.trade)}</span><span>${esc(w.kind)}</span></p><h1>${esc(a.line)}</h1><a class="step__talk" data-talk-dock data-pinned data-until="0.06" href="${esc(a.talk)}">Let’s talk</a></header>
      <div class="step__cam">
        ${[a.prev, a.next].map((p, i) => `<a class="front step__next step__next--${i}" href="#${p.id}" style="--tint:${p.tint}" aria-label="${T[i ? 'next' : 'back']}: ${esc(p.client)}" tabindex="-1"></a>`).join('')}
        ${front('step__front')}
        <i class="step__spill"></i>
        <p class="step__hint">${a.hint}</p>
      </div>
      <button class="step__go" type="button" aria-label="${T.enter}"></button>
    </div></section>
    <div class="inside">
      ${a.pieces.length ? `<section class="built"><h2>${T.built}</h2>${a.pieces.map((b) => bay(b, a.talk)).join('')}</section>` : ''}
      ${a.more.length ? `<section class="more"><h2>${T.also}</h2><div class="more__keys" role="group" aria-label="${T.also}">${a.more.map((m, i) => `<button class="feat" type="button" aria-pressed="${!i}"><span class="feat__in"><b>${esc(m.name)}</b><i></i></span></button>`).join('')}</div>${front('more__front', true)}<p class="more__line"></p><p class="more__rest">${esc(rest(a))}</p>${spot('more__talk', a.talk)}</section>` : ''}
      <section class="${a.dash ? 'day' : 'why'}"></section>
    </div>
    <section class="way" style="--tint:${a.next.tint}">
      <div class="way__say"><h2 data-talk-clear="whole">${T.end}</h2><a class="way__talk" data-talk-dock data-before="" href="${esc(a.talk)}">Let’s talk</a><a class="way__all" href="./shutters-work.html">${T.back}</a></div>
      <a class="way__next" href="#${a.next.id}"><span class="way__label"><b>${T.next}</b><span class="sr">: ${esc(a.next.client)}</span>${esc(a.next.trade)}</span><span class="front"></span></a>
    </section></article>`;

  // ---------- the street, and the step inside ----------
  const step = $('.step', page), pin = $('.step__pin', page), cam = $('.step__cam', page), say = $('.step__say', page), main = $('.step__front', page), inner = $('.inside', page), go = $('.step__go', page), spill = $('.step__spill', page);
  const site = stand($('.front__in', main), w, a.first).now(), door = shutter(main, { word: w.client, onLight: (x) => { spill.style.setProperty('--open', x.toFixed(3)); } });
  const sides = $$('.step__next', page).map((el, i) => { const p = i ? a.next : a.prev, s = shutter(el, { word: p.client }); if (!touch) { el.addEventListener('pointerenter', () => s.leak(0.05)); el.addEventListener('pointerleave', () => s.leak(0)); } el.addEventListener('click', (e) => { e.preventDefault(); leave(p); }); return s; });
  let W = 0, H = 0, full = 0, s0 = 1, fx = 0, fy = 0, long = 1, sign = 84;
  const d = drawing(() => {
    const p = clamp(scrollY / long), z = s0 ** (1 - p), t = trip.x, here = { x: fx * (1 - z), y: fy * (1 - z), w: W * z, h: full * z, r: 0 }, q = pose(how ? between(here, how, t) : here, [W, full]);
    cam.style.transform = q.move; main.style.clipPath = q.cut;
    sides.forEach((s) => { s.el.parentElement.style.opacity = t > 0.001 ? clamp(1 - t * 1.25).toFixed(3) : ''; });
    say.style.transform = `translate3d(0,${(-Math.min(scrollY, H)).toFixed(1)}px,0)`; say.style.opacity = clamp((1 - t - 0.72) / 0.28).toFixed(3); // the words wait until the shop has found its place
    door.hang(p * sign);
    const inside = clamp((p - 0.72) / 0.28);
    pin.style.setProperty('--in', inside.toFixed(3));
    go.style.visibility = p > 0.86 ? 'hidden' : '';
  });
  // how: where the shop front was a moment ago, on the page before this one or under the shutter that came down here
  const trip = d.spring(how ? 1 : 0, { response: 0.95, damp: 0.84 });
  const fit = () => {
    W = pin.clientWidth; H = pin.clientHeight; full = Math.min(H - STRIP(), isPhone() && a.first.ratio ? W * a.first.ratio : 1e4); long = Math.max(1, step.offsetHeight - H);
    pin.style.setProperty('--full', `${full}px`); inner.style.marginTop = `${full + STRIP() - H}px`; // a site that is shorter than the screen lets what follows move up
    const top = say.offsetTop + say.offsetHeight + (isPhone() ? 16 : 22), room = H - top - (isPhone() ? 74 : 92);
    s0 = Math.min(isPhone() ? 0.74 : 0.68, room / full); const y0 = top + (room - full * s0) * 0.3;
    fx = W / 2; fy = y0 / (1 - s0);
    sign = SIGN().hold; door.fit(SIGN()); sides.forEach((s) => s.fit(SIGN())); d.ask();
  };
  const onScroll = () => d.ask(); addEventListener('scroll', onScroll, { passive: true }); off.push(() => removeEventListener('scroll', onScroll));
  go.addEventListener('click', () => scrollTo({ top: long, behavior: 'smooth' }));
  const lay = () => { fit(); talk.update(); }; letters(lay, lay);
  if (how) { fit(); d.draw(); flush(); } // the first picture of this page is the last one of the page before
  after(how ? 0.05 : 0.2, () => trip.go(0)); after(how ? 0.34 : 0.2, () => door.leak(0.03));
  const opens = new Promise((ok) => after(how ? 0.78 : 0.45, ok)); Promise.all([site.ready(1.6), opens]).then(() => door.open());

  // ---------- inside: every piece has its own shutter ----------
  const stands = [site], fronts = [];
  $$('.bay', page).forEach((el, i) => {
    const f = $('.front', el), st = stand($('.front__in', f), w, a.pieces[i]), sh = shutter(f, { word: a.pieces[i].name, onLight: (x) => el.style.setProperty('--open', x.toFixed(3)) });
    stands.push(st); fronts.push(sh);
    let seen = false;
    off.push(watch(f, (e) => { if (e.isIntersecting && !seen) { seen = true; sh.leak(0.04); st.ready(1).then(() => after(0.14, () => sh.open())); } }, { from: 0.4 }));
  });
  if (a.more.length) {
    const f = $('.more__front', page), box = $('.more', page), st = stand($('.front__in', f), w, a.more[0]), keys = $$('.feat', box), line = $('.more__line', box), sh = shutter(f, { word: a.more[0].name, onLight: (x) => box.style.setProperty('--open', x.toFixed(3)) });
    stands.push(st); fronts.push(sh);
    const mark = (n) => { keys.forEach((k, j) => { k.classList.toggle('is-on', j === n); k.classList.toggle('is-theirs', j === n); k.setAttribute('aria-pressed', j === n); }); line.textContent = a.more[n].line; };
    let on = 0, seen = false; mark(0);
    keys.forEach((k, n) => { block(k); k.addEventListener('click', () => { if (n === on) return; on = n; mark(n); seen = true; sh.through(a.more[n].name, () => st.set(a.more[n])); }); });
    off.push(watch(f, (e) => { if (e.isIntersecting && !seen) { seen = true; sh.leak(0.04); st.ready(1).then(() => after(0.14, () => sh.open())); } }, { from: 0.4 }));
  }
  const fitIn = () => fronts.forEach((s) => s.fit(signs()));
  letters(fitIn, fitIn);
  off.push(a.dash ? dashboard($('.day', page), a, 'first-light', talk) : behind($('.why', page), a, 'first-light'));

  // ---------- the way out ----------
  const way = $('.way', page), nextEl = $('.way__next', page), nx = shutter($('.front', nextEl), { word: a.next.client, onLight: (x) => nextEl.style.setProperty('--open', x.toFixed(3)) });
  const fitWay = () => nx.fit(isPhone() ? { max: 44, pad: 16, hold: 58 } : { max: 88, pad: 26, hold: 104 });
  letters(fitWay, fitWay);
  off.push(watch(way, (e) => { dawn.rise(e.isIntersecting ? 1 : 0); }, { from: 0.35 }));
  off.push(watch(nextEl, (e) => { nx.leak(e.isIntersecting ? 0.06 : 0); }, { from: 0.4 }));
  if (!touch) { nextEl.addEventListener('pointerenter', () => nx.leak(0.13)); nextEl.addEventListener('pointerleave', () => nx.leak(0.06)); }
  nextEl.addEventListener('click', (e) => { e.preventDefault(); leave(a.next); });

  /** the next shutter comes down over everything, and behind it the street moves on by one shop */
  function leave(p) {
    const at = all(), c = cover(p.id, at); c.shut(); c.el.style.zIndex = 90;
    after(0.44, () => { P.go(p.id, at); dawn.set(0); after(0.04, c.remove); });
  }

  off.push(onWidth(() => { fit(); fitIn(); fitWay(); talk.update(); }));
  return () => { off.forEach((f) => f()); stands.forEach((s) => s.destroy()); };
}
const P = pages('shutters', draw, handed?.rect);
if (handed) { dawn.from(handed.sky); const root = document.documentElement.classList; root.add('is-arriving'); after(0.3, () => root.remove('is-arriving')); }
if (handed?.lime) talk.enter(handed.lime); else after(1.15, () => talk.enter());
onLinks((a) => { const it = ours(a); return it && it.page !== 'project' ? it : null; }, (it, e) => (it.page === 'work' ? away(`${it.href.split('#')[0]}#${P.at}`, { id: P.at, talk, dawn }) : away(it.href, { at: [e.clientX, e.clientY], talk, dawn })));
window.__project = { P, talk, dawn };
