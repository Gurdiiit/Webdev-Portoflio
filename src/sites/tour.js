// A mini site with its words, for a project page or a large tile. The words keep step with the
// demo, and pressing one goes to its scene. The visitor can also take the site over and use
// it: then the same words become things to do, and each is ticked off as it is done.
//
//   const tour = createTour(host, words)      // words: see daybreak.words.js
//   tour.show(2)  tour.hand(true)  tour.destroy()
//
// It comes up like the day the first time it is seen: the window rises and lands, its light
// grows behind it, the words follow. { rise: false } leaves the way in to the page.
//
// The host is told `tour-hand`, true when the visitor takes it over and false when they give it
// back: on a phone whatever floats over the page should step aside meanwhile. And it is told
// `tour-done`, with the seconds it took, once everything has been done: the moment to bring up
// "Let's talk". Everything a look may change is a variable in tour.css.
import gsap from 'gsap';
import { Spring, squash } from '../spring.js';
import { cuesOf, mountMini, playsFilm } from './index.js';
import './tour.css';

const PHONE = 600; // narrower than this the site takes its phone shape, with one set of words at a time
const TICK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>';
const HAND = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3.5 19 12l-6.2 1.3L9.6 19z"/></svg>';

export function createTour(host, words, { rise = true } = {}) {
  const { site, steps } = words, last = steps.length;
  host.classList.add('tour');
  host.innerHTML = `<div class="tour__in">
    <div class="tour__stand">
      <i class="tour__light" aria-hidden="true"></i>
      <div class="tour__window"></div>
      <span class="tour__badge" aria-hidden="true"><b>${HAND}${words.take}</b></span>
    </div>
    <div class="tour__words">
      <div class="tour__bar">${steps.map((s, i) => `<button type="button" data-step="${i}" aria-label="${s.title}"><i><b></b></i></button>`).join('')}</div>
      <ol class="tour__steps">${steps.map((s, i) => `<li><button type="button" class="tour__step" data-step="${i}"><i class="tour__track"><b></b><u></u></i><span class="tour__title">${s.title}<em>${TICK}</em></span><span class="tour__line"><span>${s.line}</span><span>${s.yours}</span></span></button></li>`).join('')}</ol>
      <div class="tour__foot"><button type="button" class="tour__take">${HAND}<span></span></button><p class="tour__end" role="status"></p>${words.note ? `<p class="tour__note">${words.note}</p>` : ''}</div>
    </div>
  </div>`;
  const $ = (s) => host.querySelector(s), stand = $('.tour__stand'), win = $('.tour__window'), take = $('.tour__take'), badge = $('.tour__badge');
  const items = [...host.querySelectorAll('.tour__steps li')], segs = [...host.querySelectorAll('.tour__bar button')];
  let mini = null, tall = null, yours = false, on = -1, began = 0, seen = false;

  // ---------- the window ----------
  const cues = () => cuesOf(tall ? `${site}-tall` : site); // when each scene begins, and when the last one ends
  const mount = (live, from = 0) => {
    const old = mini, was = win.firstElementChild, box = document.createElement('div');
    box.className = 'tour__mini';
    win.append(box);
    mini = mountMini(box, site, { tall, from, live });
    if (!old) return;
    // the new one comes up over the old one, so there is never an empty window
    box.animate([{ opacity: 0 }, { opacity: 1 }], 220).finished.then(() => { old.destroy(); was.remove(); }).catch(() => {});
  };
  const label = () => {
    win.setAttribute('role', yours ? 'group' : 'img');
    win.setAttribute('aria-label', words.picture);
    take.lastElementChild.textContent = !yours ? words.take : host.classList.contains('is-done') ? words.again : words.give;
  };
  const fit = () => {
    const now = host.clientWidth < PHONE;
    if (!host.clientWidth || now === tall) return;
    tall = now;
    host.classList.toggle('is-tall', tall);
    if (mini) { mini.destroy(); win.replaceChildren(); mini = null; }
    mount(yours);
    if (yours) mini.hand(true);
  };

  // ---------- the words ----------
  const turnTo = (n) => {
    if (n === on) return;
    on = n;
    host.dataset.scene = n;
    items.forEach((li, i) => { li.classList.toggle('is-on', i === n); li.firstElementChild.setAttribute('aria-current', i === n ? 'step' : 'false'); });
    segs.forEach((b, i) => { b.classList.toggle('is-past', i < n); b.classList.toggle('is-on', i === n); });
  };
  const show = (n) => {
    if (yours) hand(false);
    turnTo(n);
    mini.show(n);
  };
  // how far the scene has run, drawn on its line
  const run = () => {
    if (!seen || yours || on < 0) return;
    const [scene, seconds] = mini.now, cut = cues();
    if (scene !== on || !cut) return;
    const part = Math.min(1, Math.max(0, seconds / (cut[scene + 1] - cut[scene])));
    const [bar, sun] = items[on].firstElementChild.firstElementChild.children;
    bar.style.scale = `${part.toFixed(4)} 1`;
    sun.style.translate = `${(part * 100).toFixed(2)}% 0`;
    segs[on].firstElementChild.firstElementChild.style.scale = `${part.toFixed(4)} 1`;
  };

  // ---------- the visitor's turn ----------
  function hand(now) {
    yours = now;
    host.classList.toggle('is-yours', now); host.classList.remove('is-done');
    items.forEach((li) => li.classList.remove('is-did'));
    host.querySelectorAll('.tour__track b, .tour__bar b').forEach((b) => b.removeAttribute('style'));
    $('.tour__end').textContent = '';
    label();
    if (playsFilm()) mount(now, now ? 1 : 0);
    if (mini.hand) mini.hand(now);
    began = performance.now();
    on = -1; turnTo(0);
    host.dispatchEvent(new CustomEvent('tour-hand', { detail: now, bubbles: true }));
    // the window gives a little as it changes hands
    win.animate([{ scale: 1 }, { scale: '0.975 0.965', offset: 0.22 }, { scale: '1.008 1.012', offset: 0.55 }, { scale: '0.998', offset: 0.8 }, { scale: 1 }], { duration: 520, easing: 'ease-out' });
  }
  const did = ({ detail: n }) => {
    if (!yours) return;
    if (n < last) {
      items[n].classList.add('is-did');
      const next = items.findIndex((li) => !li.classList.contains('is-did'));
      turnTo(next < 0 ? last - 1 : next);
      return;
    }
    const seconds = Math.round((performance.now() - began) / 1000);
    host.classList.add('is-done');
    $('.tour__end').textContent = words.end(seconds < 100 ? seconds : 0);
    label();
    host.dispatchEvent(new CustomEvent('tour-done', { detail: seconds, bubbles: true }));
  };

  // ---------- an invitation that keeps up with the pointer ----------
  const bx = new Spring('travel'), by = new Spring('travel'), bs = new Spring('pop');
  let inside = false;
  const follow = (dt) => {
    const out = inside && !yours ? 1 : 0;
    if (!out && !bs.goal && bs.still) return;
    const was = bx.x;
    bx.step(dt); by.step(dt); bs.step(dt, out);
    const [thin, long] = squash(Math.min(0.22, Math.abs(bx.x - was) / Math.max(dt, 1e-3) / 5200));
    badge.style.opacity = Math.min(1, bs.x * 1.6).toFixed(2);
    badge.style.transform = `translate3d(${bx.x.toFixed(1)}px, ${by.x.toFixed(1)}px, 0) scale(${(bs.x * long).toFixed(3)}, ${(bs.x * thin).toFixed(3)})`;
  };
  const point = (e) => {
    if (e.pointerType !== 'mouse') return;
    const r = stand.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    if (!inside) { bx.set(x); by.set(y + 14); inside = true; }
    bx.goal = x; by.goal = y;
  };

  const off = new AbortController(), hear = (el, name, f) => el.addEventListener(name, f, { signal: off.signal });
  hear(host, 'click', (e) => { const b = e.target.closest('[data-step]'); if (b && (!yours || b.closest('.tour__bar'))) show(Number(b.dataset.step)); });
  hear(take, 'click', () => {
    const again = host.classList.contains('is-done');
    hand(again || !yours);
    if (yours && take.matches(':focus-visible')) setTimeout(() => win.querySelector('.db-play')?.focus({ preventScroll: true }), 700);
  });
  hear(win, 'click', (e) => { if (!yours) { inside = false; hand(true); e.stopPropagation(); } });
  // someone who goes through it with the Tab key always has the whole window in sight
  hear(win, 'focusin', (e) => { if (yours && e.target.matches(':focus-visible')) win.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); });
  hear(win, 'pointermove', point); hear(win, 'pointerleave', () => { inside = false; });
  hear(host, 'mini-scene', (e) => { if (!yours) turnTo(e.detail); });
  hear(host, 'mini-did', did);
  if (rise) host.classList.add('is-low');
  const watch = new IntersectionObserver(([en]) => {
    seen = en.isIntersecting;
    if (en.intersectionRatio < 0.18 || !host.classList.contains('is-low')) return;
    host.classList.replace('is-low', 'is-rising');
    setTimeout(() => host.classList.remove('is-rising'), 1900);
  }, { threshold: [0, 0.18] });
  watch.observe(host);
  const size = new ResizeObserver(fit); size.observe(host);
  const tick = (time, ms) => { run(); follow(Math.min(ms / 1000, 0.05)); };
  gsap.ticker.add(tick);
  fit(); turnTo(0); label();

  return {
    show, hand,
    destroy() { off.abort(); watch.disconnect(); size.disconnect(); gsap.ticker.remove(tick); mini?.destroy(); host.replaceChildren(); },
  };
}
