import '../shared/base.css';
import { City, PAGES } from '../city/index.js';
import { Story, STOPS } from './story.js';
import { Letters } from '../lib/letters.js';
import { clamp, span } from '../lib/gl.js';
import { menu, daybreakLabel } from '../shared/menu.js';

const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const FILM = new URLSearchParams(location.search).has('film'), root = document.documentElement;
const phone = matchMedia('(max-width: 860px), (pointer: coarse) and (max-width: 1100px)').matches, mouse = matchMedia('(hover: hover) and (pointer: fine)').matches;
const pics = import.meta.glob('../city/plates/*.webp', { eager: true, query: '?url', import: 'default' });

const hero = $('[data-hero]'), stage = $('.stage', hero), canvas = $('[data-city]'), work = $('.work'), top = $('[data-top]');
const WALK = phone ? 2.35 : 3.5; // how many screens the journey is long
root.style.setProperty('--walk', `${WALK * 100}vh`);
$$('.job').forEach((j, i) => j.style.setProperty('--i', i));
$$('.mm-panel').forEach((p) => $$('.mm-item, .mm-job, .mm-pics', p).forEach((e, i) => e.style.setProperty('--d', i)));

// ---------------------------------------------------------------- sizes, read once and on a change of width
const page = { w: 0, h: 0, walk: 1 };
function measure() {
  page.w = innerWidth; page.h = stage.clientHeight; page.walk = hero.offsetHeight - page.h; page.edge = hero.offsetTop + page.walk;
  // each tile, measured from the top of its section: that is where it will be when the opening lets go
  const top0 = work.getBoundingClientRect().top;
  if (story) { story.rects = $$('.job__pic', work).map((p) => { const b = p.getBoundingClientRect(); return [b.left, b.top - top0, b.width, b.height]; }); if (story.stop === 7) story.above(); story.wait(); }
  homeBox = $('[data-home]').getBoundingClientRect(); homeBox = { x: homeBox.left, y: homeBox.top + (scrollY - Math.max(0, Math.min(scrollY, page.walk))) }; // inside the stage
  dockTop = $('[data-dock]').getBoundingClientRect().top + scrollY;
}
const firstTiles = $$('.job__pic img').slice(0, phone ? 3 : 4);
let story = null, city = null, letters = null, homeBox = { x: 0, y: 0 }, dockTop = 1e9;

try { city = new City(canvas, { phone, size: phone ? '-s' : '' }); } catch { root.classList.add('is-still'); }

// ---------------------------------------------------------------- what the scroll has reached
// Eight steps: rest, six stops, above. The first comes at a touch of the wheel; the last leaves
// the camera a full screen to come down on the tiles.
const AT = phone ? [0, .035, .19, .32, .44, .55, .67, .80] : [0, .03, .18, .31, .43, .55, .67, .80];
function reached(y) { const p = y / page.walk; let i = 0; while (i < 7 && p >= AT[i + 1] - (story && i + 1 <= story.stop ? .018 : 0)) i++; return i; }

const says = $$('[data-stop]'), dots = $$('[data-dot]'), bead = $('[data-bead]'), line = $('.stops__line');
let beadX = { x: 0, v: 0 };
function say(stop) {
  root.classList.toggle('is-walking', stop > 0); root.classList.toggle('is-above', stop === 7);
  says.forEach((p, i) => { p.classList.toggle('is-on', i === stop - 1); p.classList.toggle('is-past', i < stop - 1); });
  dots.forEach((d, i) => { d.classList.toggle('is-on', i === stop - 1); d.classList.toggle('is-past', i < stop - 1); });
}

// ---------------------------------------------------------------- the lime button: from the opening to the corner
const float = $('[data-float]');
const btn = { x: 0, y: 0, vx: 0, vy: 0, s: 1, vs: 0, first: true, size: 148 };
function button(dt, y) {
  const corner = story ? story.stop > 0 : y > page.h * .3, dock = y + page.h > dockTop + 90;
  const inStage = homeBox.y;
  const goal = corner ? [page.w - btn.size - Math.max(18, page.w * .032), page.vh - 54 - (phone ? 18 : 34)] : [homeBox.x, inStage];
  if (btn.first) { btn.x = goal[0]; btn.y = goal[1]; btn.first = false; }
  const w = (2 * Math.PI) / .62, c = 2 * .74 * w;
  for (let l = dt; l > 1e-6; l -= 1 / 120) { const h = Math.min(1 / 120, l); btn.vx += ((goal[0] - btn.x) * w * w - btn.vx * c) * h; btn.vy += ((goal[1] - btn.y) * w * w - btn.vy * c) * h; btn.x += btn.vx * h; btn.y += btn.vy * h; btn.vs += ((1 - btn.s) * 420 - btn.vs * 17) * h; btn.s += btn.vs * h; }
  if (!corner && Math.abs(btn.y - goal[1]) < 40 && Math.abs(btn.x - goal[0]) < 2) { btn.y = goal[1]; } // it sits in the page, so it scrolls with it
  const speed = Math.min(.16, Math.hypot(btn.vx, btn.vy) / 9000), flat = Math.abs(btn.vx) > Math.abs(btn.vy);
  const sx = (flat ? 1 + speed : 1 / (1 + speed)) / btn.s, sy = (flat ? 1 / (1 + speed) : 1 + speed) * btn.s;
  float.style.transform = `translate3d(${btn.x.toFixed(2)}px,${btn.y.toFixed(2)}px,0) scale(${sx.toFixed(4)},${sy.toFixed(4)})`;
}

// ---------------------------------------------------------------- one frame of everything
let shown = false, landed = false, pointer = null, awake = false;
function frame(dt, y) {
  if (story) {
    const walking = y < page.edge + page.h * .1;
    if (walking || !story.settled) {
      story.step(dt, reached(y));
      if (pointer && story.stop === 0 && mouse) { const p = city.back && city.under(pointer[0], pointer[1], .35); if (p && Math.abs(p[0]) < 9 && Math.abs(p[2]) < 9) { city.shine(p[0], p[2], 1.3, .85); city.push(p[0], p[2], .8, -dt * 9); } }
      const there = story.settled && firstTiles.every((i) => i.complete && i.naturalWidth); // never let go before the real pictures are in
      if (there !== landed) land(there);
      if (!landed) { city.draw(); if (!shown) { shown = true; canvas.classList.add('is-on'); } }
      const to = dots[clamp(story.stop, 1, 6) - 1]?.offsetLeft || 0, g = story.stop >= 6 && !phone ? line.clientWidth - 10 : to; beadX.v += ((g - beadX.x) * 120 - beadX.v * 16) * Math.min(dt, .03); beadX.x += beadX.v * Math.min(dt, .03); bead.style.transform = `translate3d(${beadX.x.toFixed(1)}px,0,0) scale(${(1 + Math.min(.7, Math.abs(beadX.v) / 900)).toFixed(3)},${(1 / (1 + Math.min(.7, Math.abs(beadX.v) / 900))).toFixed(3)})`;
    }
  }
  if (letters && awake) letters.step(dt);
  button(dt, y);
}
// The pages have become the tiles: the real ones take over and the drawing stops.
function land(on) {
  landed = on; work.classList.toggle('is-waiting', !on); canvas.classList.toggle('is-off', on);
  if (on) requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('is-landed'))); else root.classList.remove('is-landed');
}

// ---------------------------------------------------------------- the opening, second by second
const T0 = { load: 0, t: 0 };
function opening(dt) { // returns nothing; runs until the headline stands
  if (!story) return; T0.t += dt;
  const most = T0.load >= 1 ? 1 : .30 + .45 * T0.load; story.rise = Math.min(most, story.rise + dt / 1.9);
  if (!T0.words && story.rise > .42) T0.words = T0.t;
  if (T0.words) { const t = clamp((T0.t - T0.words) / 1.25); letters.set(t); if (t > .72 && !awake) { awake = true; root.classList.add('is-awake'); btn.s = .72; } if (t >= 1 && !mouse && letters.canvas.isConnected) { $('[data-title]').style.setProperty('--ink', 1); letters.canvas.remove(); } }
  if (!story.start && story.rise > .8 && awake) story.start = story.time;
}

async function begin() {
  await document.fonts.load('560 40px "DL Wide"');
  letters = new Letters($('[data-title]'), { reach: Math.max(80, innerWidth * .07) });
  if (city) { story = new Story(city, { phone }); story.said = say; story.home = () => { btn.vs = 0; btn.s = .62; }; story.corner = () => city.back && city.under(btn.x + btn.size / 2, btn.y + 26, .4); work.classList.add('is-waiting'); }
  page.vh = innerHeight; measure();
  daybreakLabel($('[data-now]'));
  menu(top, { onOpen: (m) => top.classList.toggle('has-menu', !!m) });
  if (city) city.load((id) => pics[`../city/plates/${id}${phone ? '-s' : ''}.webp`], (n) => { T0.load = n; if (n >= 1) firstTiles.forEach((i) => { i.loading = 'eager'; }); }).catch(() => { T0.load = 1; });
  else { letters.set(1); root.classList.add('is-awake'); awake = true; }

  let width = innerWidth;
  addEventListener('resize', () => { page.vh = innerHeight; if (innerWidth === width && phone) return; width = innerWidth; city?.resize(); letters.measure(); measure(); btn.first = true; });
  if (mouse) {
    addEventListener('pointermove', (e) => {
      pointer = [e.clientX, e.clientY]; if (story) { story.lean[0].goal = (e.clientX / innerWidth) * 2 - 1; story.lean[1].goal = (e.clientY / innerHeight) * 2 - 1; }
      if (scrollY < page.h * .5) letters.point(e.clientX, e.clientY);
    }, { passive: true });
    document.addEventListener('pointerleave', () => { pointer = null; });
  }
  let lastY = scrollY;
  addEventListener('scroll', () => { const y = scrollY; if (Math.abs(y - lastY) < 6) return; top.classList.toggle('is-away', y > lastY && y > page.h * .6); top.classList.toggle('is-solid', y > page.edge); lastY = y; }, { passive: true });
  document.addEventListener('click', (e) => { // the page's own links glide
    const a = e.target.closest('a[href^="#"]'); if (!a) return; const to = document.getElementById(a.getAttribute('href').slice(1)); if (!to) return; e.preventDefault();
    const y = to === work ? page.edge : to.getBoundingClientRect().top + scrollY; if (glide) glide.scrollTo(y, { duration: 2.6 }); else scrollTo({ top: y, behavior: 'smooth' });
  });

  if (FILM) return film();
  let glide = null; if (mouse) { const { default: Lenis } = await import('lenis'); glide = new Lenis({ lerp: .11, wheelMultiplier: 1 }); }
  let last = performance.now();
  const loop = (now) => {
    const dt = clamp((now - last) / 1000, 0, .05); glide?.raf(now);
    if (city?.ready !== false) { opening(dt); frame(dt, scrollY); if (city && shown && !landed && city.pace.frame((now - last) / 1000)) city.resize(); }
    last = now; requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}

// For tests: time stands still until it is asked for, so any moment can be photographed.
// film([[seconds, scroll in screens], ...]) plays from one mark to the next.
function film() {
  let t = 0, y = 0; pointer = null;
  document.head.append(Object.assign(document.createElement('style'), { textContent: '*,*::before,*::after{transition-duration:1ms!important;transition-delay:0s!important;animation-duration:1ms!important;animation-delay:0s!important}' }));
  window.film = (to, screens, hand) => {
    const y0 = y, t0 = t, y1 = screens * page.h; if (hand) { pointer = hand; story.lean[0].goal = hand[0] / innerWidth * 2 - 1; story.lean[1].goal = hand[1] / innerHeight * 2 - 1; letters.point(...hand); }
    const real = city.draw.bind(city); let left = Math.round((to - t0) * 60); city.draw = () => { city.setCamera(); };
    while (left-- > 0) { t += 1 / 60; y = y0 + (y1 - y0) * span(t, t0, to); if (hand) letters.point(...hand); if (left === 0) city.draw = real; opening(1 / 60); frame(1 / 60, y); }
    city.draw = real; scrollTo(0, y1); y = y1; return [story.stop, story.settled, story.ball.moves.length];
  };
  Object.assign(window, { story, city, letters, page, measure });
  const wait = setInterval(() => { if (T0.load >= 1 && city.ready) { clearInterval(wait); window.ready = 1; } }, 50);
}
begin();
