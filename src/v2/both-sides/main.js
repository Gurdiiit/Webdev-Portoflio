import '../../styled.js'; // first: Safari runs a script before the styles are in
import '../../let-go.js'; // and a page that is left gives its memory back
import '../shared/base.css';
import { feel } from '../../spring.js';
import { createTalk } from '../../talk-button.js';
import { createPanel, createScreen } from '../../panel.js';
import { createPress } from '../../press.js';
import { Wall } from '../wall/index.js';
import { Boards } from './boards.js';
import { Story, STOPS } from './story.js';
import { Sides } from './sides.js';
import { Path } from './path.js';
import { Ending } from './ending.js';
import { SOLUTIONS } from '../shared/words.js';
import { Letters } from '../lib/letters.js';
import { clamp, span } from '../lib/gl.js';
import { menu, daybreakLabel } from '../shared/menu.js';
import page1 from '../wall/boards/eyewear.webp'; import page1s from '../wall/boards/eyewear-s.webp'; import still1 from '../wall/boards/still.webp'; import still1s from '../wall/boards/still-s.webp';
import { headerLogo } from '../shared/logo.js'; import photoUrl from '../../sites/img/shiva-campaign.webp';
import f1 from '../../sites/img/shiva-prada-02v.webp'; import f2 from '../../sites/img/shiva-burberry-2431.webp'; import f3 from '../../sites/img/shiva-prada-18zv.webp'; import f4 from '../../sites/img/shiva-prada-02v-grey.webp';

feel('light');
const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const FILM = new URLSearchParams(location.search).has('film'), root = document.documentElement;
const phone = matchMedia('(max-width: 860px), (pointer: coarse) and (max-width: 1100px) and (orientation: portrait)').matches, mouse = matchMedia('(hover: hover) and (pointer: fine)').matches;
const pics = import.meta.glob('../city/plates/*.webp', { eager: true, query: '?url', import: 'default' });

const hero = $('[data-hero]'), stage = $('.stage', hero), canvas = $('[data-wall]'), first = $('.half'), top = $('[data-top]');
const QUICK = root.classList.contains('is-arriving'); // from another page of this site: no opening, one wave turns the picture up
const WALK = phone ? 2.3 : 3.4; // how many screens the telling is long
root.style.setProperty('--walk', `${WALK * 100}vh`);
createPress();
// the pictures further down wait until the opening has what it needs, or until somebody scrolls (style.css)
const up = () => root.classList.add('is-up'); addEventListener('scroll', up, { once: true, passive: true });
const mark = headerLogo($('.logo'), 'smooth-over-dots', { still: FILM || QUICK });

let story = null, wall = null, letters = null, talk = null, sides = null, path = null, end = null, blocks = [], on_ = null;
const tiles = $$('.job__pic', first), tileImgs = tiles.map((t) => $('img', t));
const page = { w: 0, h: 0, walk: 1, vh: innerHeight };
function measure() {
  sides?.measure(scrollY); path?.measure(scrollY); end?.measure(scrollY); page.w = innerWidth; page.h = stage.clientHeight; page.walk = hero.offsetHeight - page.h; page.edge = hero.offsetTop + page.walk;
  const top0 = first.getBoundingClientRect().top; if (sides) sides.boards[0].top += Math.max(0, page.edge - top0 - scrollY); // until the landing is over, it still has to move that far down the page
  if (story) { story.rects = tiles.map((p) => { const b = p.getBoundingClientRect(); return [b.left, b.top - top0, b.width, b.height]; }); story.round = parseFloat(getComputedStyle(tiles[0]).borderTopLeftRadius) || 0; if (phone) { const g = $('.open__go'); story.stand($('.open').offsetTop + g.offsetTop + g.offsetHeight); } }
}
try { wall = new Wall(canvas, phone ? { phone, nx: 112, ny: 212 } : {}); } catch { root.classList.add('is-still'); }

const AT = [0, .03, .17, .30, .42, .54, .66, .82]; root.style.setProperty('--late', 1.03 - AT[7]); // from the last turn on, the first section stands still where the pages land
function reached(y) { const p = y / page.walk; let i = 0; while (i < 7 && p >= AT[i + 1] - (story && i + 1 <= story.stop ? .018 : 0)) i++; return i; }
const turns = $$('[data-turns] li');
function say(stop) { root.classList.toggle('is-walking', stop > 0); root.classList.toggle('is-above', stop === 7); turns.forEach((d, i) => { d.classList.toggle('is-over', i < stop); d.classList.toggle('is-now', i === stop - 1); }); }

// ---------------------------------------------------------------- one frame of everything
let shown = false, landed = false, pointer = null, awake = false, last_ = null, quiet = false;
// The one canvas: over the opening, and further down over whichever board of discs is in view.
const first_ = canvas.nextSibling; let sits = stage;
function sit(host, w) { if (sits === host) return; sits = host; if (host === stage) stage.insertBefore(canvas, first_); else host.append(canvas); canvas.classList.toggle('is-off', host === stage ? landed : true); w.resize(); }
function below(dt, y) {
  const vh = innerHeight; let best = null, most = .04; for (const b of blocks) { if (b.top < y + vh * 2 && b.top + b.high > y - vh) b.near?.(); const s = b.share(y, vh) + (b === on_ ? .12 : 0); if (b.share(y, vh) && s > most) { most = s; best = b; } }
  on_ = best; if (!best) return; if (wall) sit(best.host, best.wall);
  const on = best.run(dt, best.share(y, vh)); if (!wall) return; if (on && !quiet) best.wall.draw(); if (!on !== canvas.classList.contains('is-off')) canvas.classList.toggle('is-off', !on);
}
let over = false;
function frame(dt, y) {
  if (talk && y > page.edge !== over) { over = !over; if (over) talk.update(); } // its links are where they stay only now
  if (sides && awake && y > page.edge + page.h * .1 && (!story || (story.settled && landed))) below(dt, y); else if (wall) sit(stage, wall);
  if (story) {
    const walking = y < page.edge + page.h * .1, past = y > page.edge - 2 && awake;
    if (walking || !story.settled || !landed) {
      story.step(dt, story.opened >= 1 && awake ? reached(y) : 0);
      if (pointer && mouse && story.stop < 5 && story.opened >= 1) { // the discs under the pointer turn, along the whole way it came
        const p = wall.hit(...pointer); if (p) { const q = last_ || p, d = Math.hypot(p[0] - q[0], p[1] - q[1]), n = Math.min(12, Math.ceil(d / 3) || 0); for (let i = 1; i <= n; i++) wall.touch(q[0] + (p[0] - q[0]) * i / n, q[1] + (p[1] - q[1]) * i / n, clamp(Math.exp(story.cam.w.x) / 34, 1.4, 7), .55); last_ = p; }
      }
      if (past && !story.settled) for (let i = 0; i < 5; i++) story.step(1 / 30, 7); // whoever scrolls on past it finds the pages there, at once
      const there = y > page.edge + page.h * .7 || ((story.settled || past) && tileImgs.every((i) => i.complete)); // while anybody can see the wall it stays until the real pictures are in
      if (there !== landed) land(there);
      if (!landed) { wall.draw(); if (!shown) { shown = true; canvas.classList.add('is-on'); } }
    }
  }
  if (letters && awake) letters.step(dt);
}
function land(on) { landed = on; first.classList.toggle('is-waiting', !on); canvas.classList.toggle('is-off', on); root.classList.toggle('is-landed', on); }

// ---------------------------------------------------------------- the opening
const T0 = { load: 0, t: 0, seen: 0 };
function opening(dt) {
  if (!story) return; T0.t += dt; T0.seen = Math.min(T0.load, T0.seen + dt / .9); if (story.opened < 1) story.open(T0.seen, dt);
  if (story.opened >= 1 && !T0.words) T0.words = T0.t + 1.35;
  if (T0.words && T0.t > T0.words) words();
}
function words() {
  const t = clamp((T0.t - T0.words) / 1.15); letters.set(t);
  if (t > .70 && !awake) { awake = true; root.classList.add('is-awake'); up(); talk?.enter(); if (!QUICK) mark.arrive(); }
  if (t >= 1 && !mouse && letters.canvas.isConnected) { $('[data-title]').style.setProperty('--ink', 1); letters.canvas.remove(); }
}
const image = async (src) => { const i = new Image(); i.src = src; await i.decode(); return i; };

async function begin() {
  await document.fonts.load('560 40px "Geist"');
  letters = new Letters($('[data-title]'), { dot: true, cell: .088, reach: Math.max(80, innerWidth * .07) });
  talk = createTalk({ href: '/contact/' }); sides = new Sides({ wall, phone, mouse, onpick: (id) => talk.hop({ word: SOLUTIONS[id].word, href: `/contact/?need=${id}` }) }); path = new Path({ wall, el: $('[data-path-play]'), phone, mouse }); end = new Ending({ wall, section: $('.end'), phone, mouse }); blocks = [...sides.boards, path, end];
  daybreakLabel($('[data-now]')); menu(top, { onOpen: createPanel(top, { talk }).show }); createScreen(top, document.getElementById('sheet'), { talk }); window.talk = talk;
  measure();
  if (QUICK && wall) { T0.words = -9; words(); } // the headline and the button don't wait for the wall
  if (wall) {
    first.classList.add('is-waiting');
    const [pg, photo, still] = await Promise.all([image(phone ? page1s : page1), image(photoUrl), image(phone ? still1s : still1)]); T0.load = .5;
    story = new Story(wall, new Boards(wall, { page: pg, photo, still }, phone), { phone }); story.moved = (to, from) => { say(to); if (to === 6) tileImgs.forEach((i) => i.decode().catch(() => {})); }; measure(); story.place('rest', true); if (QUICK) story.stood();
    // while the lime disc is on its way there is no other lime thing on the screen; it ends as the button
    story.lime = (on, out) => talk.hold(on ? '' : 'away', { who: 'story', out }); story.corner = () => ({ x: page.w - Math.max(18, Math.min(52, page.w * .034)) - 62, y: innerHeight - 47, size: 50 });
    wall.load(['store', 'shiva', 'tanjore'].map((id) => pics[`../city/plates/${id}${phone ? '-s' : ''}.webp`]), phone ? [960, 600] : [1600, 1000]).then(() => { T0.load = 1; tileImgs.forEach((i) => { i.loading = 'eager'; }); return Promise.all([f1, f2, f3, f4].map(image)); }).then((frames) => { story.boards.further(frames); if (FILM) window.ready2 = 1; });
  } else { up(); letters.set(1); root.classList.add('is-awake'); awake = true; talk.enter(); mark.arrive(); }

  let width = innerWidth;
  addEventListener('resize', () => { page.vh = innerHeight; if (innerWidth === width && phone) return; width = innerWidth; wall?.resize(); letters.measure(); measure(); talk.update(); });
  if (mouse) {
    addEventListener('pointermove', (e) => { pointer = [e.clientX, e.clientY]; if (story) { story.lean[0].goal = (e.clientX / innerWidth) * 2 - 1; story.lean[1].goal = (e.clientY / innerHeight) * 2 - 1; } if (scrollY < page.h * .5) letters.point(e.clientX, e.clientY); }, { passive: true });
    document.addEventListener('pointerleave', () => { pointer = last_ = null; });
  } else if (wall) { // a finger turns the discs under it, and along its way when it is drawn across
    let from = null; const on = (e) => { const p = story?.stop < 5 && story.opened >= 1 && !e.target.closest('a') ? wall.hit(e.clientX, e.clientY) : null; if (p) { const q = from || p, n = Math.ceil(Math.hypot(p[0] - q[0], p[1] - q[1]) / 3) || 1; for (let i = 1; i <= n; i++) wall.touch(q[0] + (p[0] - q[0]) * i / n, q[1] + (p[1] - q[1]) * i / n, 7, .5); } from = p; };
    stage.addEventListener('pointerdown', on, { passive: true }); stage.addEventListener('pointermove', (e) => { if (from) on(e); }, { passive: true }); for (const k of ['pointerup', 'pointercancel']) stage.addEventListener(k, () => { from = null; });
  }
  // a press anywhere on the wall sends a ring through it
  if (wall) stage.addEventListener('click', (e) => { const p = story?.stop < 5 && story.opened >= 1 && !e.target.closest('a') ? wall.hit(e.clientX, e.clientY) : null; if (p) wall.ring(...p); });
  let lastY = scrollY;
  addEventListener('scroll', () => { const y = scrollY; if (Math.abs(y - lastY) < 6) return; top.classList.toggle('is-away', y > lastY && y > page.h * .6); top.classList.toggle('is-solid', y > page.edge); lastY = y; }, { passive: true });
  let glide = null;
  document.addEventListener('click', (e) => { const a = e.target.closest('a[href^="#"]'); if (!a) return; const to = document.getElementById(a.getAttribute('href').slice(1)); if (!to) return; e.preventDefault(); const y = to === first ? page.edge : to.getBoundingClientRect().top + scrollY; if (glide) glide.scrollTo(y, { duration: 2.6 }); else scrollTo({ top: y, behavior: 'smooth' }); });

  if (FILM) return film();
  if (mouse) { const { default: Lenis } = await import('lenis'); glide = new Lenis({ lerp: .11, wheelMultiplier: 1 }); }
  let last = performance.now();
  const loop = (now) => {
    const dt = clamp((now - last) / 1000, 0, .05); glide?.raf(now);
    if (!awake && scrollY > page.h * .8) { T0.words = -9; words(); } // already further down: nothing waits for a scene nobody sees
    if (wall?.ready !== false) { opening(dt); frame(dt, scrollY); if (wall && shown && (!landed || on_) && wall.pace.frame((now - last) / 1000)) (landed && on_ ? on_.wall : wall).resize(); }
    last = now; requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}

// For tests: time stands still until it is asked for (see first-light/main.js)
function film() {
  let t = 0, y = 0;
  document.head.append(Object.assign(document.createElement('style'), { textContent: '*,*::before,*::after{transition-duration:1ms!important;transition-delay:0s!important;animation-duration:1ms!important;animation-delay:0s!important}.talk,.talk *{transition:none!important}' }));
  window.film = (to, screens, hand) => {
    const y0 = y, t0 = t, y1 = screens * page.h, h0 = pointer || hand; const real = wall.draw.bind(wall); let left = Math.round((to - t0) * 60), n = left; wall.draw = () => wall.setCamera(); quiet = true;
    while (left-- > 0) { t += 1 / 60; const k = span(t, t0, to); y = y0 + (y1 - y0) * k; if (hand) { pointer = [h0[0] + (hand[0] - h0[0]) * k, h0[1] + (hand[1] - h0[1]) * k]; story.lean[0].goal = pointer[0] / innerWidth * 2 - 1; story.lean[1].goal = pointer[1] / innerHeight * 2 - 1; letters.point(...pointer); } if (left === 0) { wall.draw = real; quiet = false; } opening(1 / 60); frame(1 / 60, y); }
    wall.draw = real; quiet = false; scrollTo(0, y1); y = y1; talk.look(); document.getAnimations().forEach((a) => { try { a.finish(); } catch {} }); return [STOPS[story.stop], story.settled, +story.through.toFixed(2)];
  };
  Object.assign(window, { story, wall, letters, page, measure, talk, sides, path, end }); sides.boards.forEach((b) => sides.fetch(b));
  const wait = setInterval(() => { if (T0.load >= 1 && wall.ready && window.ready2) { clearInterval(wait); window.ready = 1; } }, 50);
}
begin();
