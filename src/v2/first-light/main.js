import '../../styled.js'; // first: Safari runs a script before the styles are in
import '../../let-go.js'; // and a page that is left gives its memory back
import '../shared/base.css';
import { City, PAGES } from '../city/index.js';
import { Story, LAST } from './story.js';
import { Letters } from '../lib/letters.js';
import { clamp, span } from '../lib/gl.js';
import { menu, daybreakLabel } from '../shared/menu.js';
import { headerLogo } from '../shared/logo.js';
import { feel } from '../../spring.js';
import { createPanel, createScreen } from '../../panel.js';
import { createTalk } from '../../talk-button.js';
feel('heavy');

const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const ask = new URLSearchParams(location.search), FILM = ask.has('film'), BARE = ask.has('bare'), root = document.documentElement;
const phone = matchMedia('(max-width: 860px), (pointer: coarse) and (max-width: 1100px)').matches, mouse = matchMedia('(hover: hover) and (pointer: fine)').matches;
const pics = import.meta.glob('../city/plates/*.webp', { eager: true, query: '?url', import: 'default' });

const hero = $('[data-hero]'), stage = $('.stage', hero), canvas = $('[data-city]'), work = $('.work'), top = $('[data-top]');
const QUICK = root.classList.contains('is-arriving'); // from another page of this site: no opening, the city just comes up
const WALK = phone ? 2.6 : 3.8; // how many screens the journey is long
root.style.setProperty('--walk', `${WALK * 100}vh`);
$$('.job').forEach((j, i) => j.style.setProperty('--i', i));

// ---------------------------------------------------------------- sizes, read once and on a change of width
const page = { w: 0, h: 0, walk: 1 };
function measure() {
  page.w = innerWidth; page.h = stage.clientHeight; page.walk = hero.offsetHeight - page.h; page.edge = hero.offsetTop + page.walk;
  // each tile, measured from the top of its section: that is where it will be when the opening lets go
  const top0 = work.getBoundingClientRect().top;
  if (story) { story.rects = $$('.job__pic', work).map((p) => { const b = p.getBoundingClientRect(); return [b.left, b.top - top0, b.width, b.height]; }); if (story.stop === LAST) story.above(); story.wait(); }
  streets?.measure(); talk.update();
}
let streets = null;
const firstTiles = $$('.job__pic img').slice(0, phone ? 3 : 4); let ripe = false;
let story = null, city = null, letters = null;
const talk = createTalk(), mark = headerLogo($('.logo'), 'breaking-line', { still: FILM || QUICK });

try { city = new City(canvas, { phone, size: phone ? '-s' : '' }); } catch { still(); }
// A device that can't draw in 3D gets the same page with pictures: the sleeping city, the nine models, the morning street.
function still() {
  root.classList.add('is-still'); const scene = $('[data-scene]'), model = (id) => $(`.mm-models [data-pic="${id}"]`).src;
  $$('.solve__col').forEach((col) => {
    const cards = $$('.ask', col), i = Object.assign(new Image(720, 536), { src: model(cards[0].dataset.need), alt: '', className: 'solve__model' }); scene.append(i);
    const show = (c) => { cards.forEach((o) => o.classList.toggle('is-lit', o === c)); i.src = model(c.dataset.need); }; show(cards[0]); cards.forEach((c) => { c.addEventListener('pointerenter', () => show(c)); c.addEventListener('focus', () => show(c)); });
  });
}

// ---------------------------------------------------------------- what the scroll has reached
// Nine steps: rest, six stops, morning, above. The first comes at a touch of the wheel; the last leaves
// the camera a full screen to come down on the tiles.
const AT = phone ? [0, .03, .165, .28, .405, .505, .605, .715, .855] : [0, .025, .16, .27, .39, .495, .60, .715, .86];
$('.open__talk').dataset.until = (AT[1] * WALK - .004).toFixed(3); // the button leaves with the light
root.style.setProperty('--late', 1.03 - AT[LAST]); // from the last step on, Work stands still where the camera lands
function reached(y) { const p = y / page.walk; let i = 0; while (i < LAST && p >= AT[i + 1] - (story && i + 1 <= story.stop ? .018 : 0)) i++; return i; }

const says = $$('[data-stop]'), dots = $$('[data-dot]'), bead = $('[data-bead]'), line = $('.stops__line');
let beadX = { x: 0, v: 0 };
function say(stop) {
  root.classList.toggle('is-walking', stop > 0); root.classList.toggle('is-above', stop >= LAST - 1); root.classList.toggle('is-day', stop === LAST - 1);
  says.forEach((p, i) => { p.classList.toggle('is-on', i === stop - 1); p.classList.toggle('is-past', i < stop - 1); });
  dots.forEach((d, i) => { d.classList.toggle('is-on', i === stop - 1); d.classList.toggle('is-past', i < stop - 1); });
}

// ---------------------------------------------------------------- the names of the projects, in the morning
const signs = $$('.sign').map((el) => ({ el, on: false }));
function nameThem() {
  signs.forEach((s, i) => {
    const [x, y, k] = story.sign(i), on = k > .01; if (!on && !s.on) return;
    if (on && !s.on) { s.w = s.el.offsetWidth; s.h = s.el.offsetHeight; if (s.post === undefined) { ({ post: s.post, hang: s.hang } = story.names[i]); s.el.style.setProperty('--post', `${Math.max(0, s.post)}px`); } } s.on = on; s.el.style.visibility = on ? 'visible' : 'hidden'; if (!on) return;
    const left = clamp(x - s.w * s.hang, 10, page.w - s.w - 10), foot = Math.round(x - left), fits = s.post < 0 ? x > 0 && x < page.w : foot > 9 && foot < s.w - 9; // near the edge the sign slides along its post; past it there is none
    if (s.fits !== fits) { s.fits = fits; s.el.classList.toggle('is-off', !fits); } if (fits && s.foot !== foot && s.post > 0) { s.foot = foot; s.el.style.setProperty('--foot', `${foot}px`); }
    s.el.style.transform = `translate3d(${left.toFixed(1)}px,${(y - (s.post > 0 ? s.h + s.post : s.post)).toFixed(1)}px,0) scale(${Math.max(0, k).toFixed(3)})`;
  });
}

// ---------------------------------------------------------------- one frame of everything
let shown = false, landed = false, pointer = null, awake = false, flying = false;
function frame(dt, y) {
  if (streets && streets.frame(dt, y, pointer)) return; // the canvas is further down the page
  if (story) {
    const walking = y < page.edge + page.h * .1;
    if (walking || !story.settled) {
      // somebody who flicks on past the city doesn't wait for the camera: it hurries, and once the city is nearly out of sight it has landed
      const far = (y - page.edge) / page.h; for (let n = walking ? 1 : far > .7 ? 900 : 4; n > 0 && (walking || !story.settled); n--) story.step(walking ? dt : 1 / 60, reached(y));
      const f = story.stop === 0 && !story.atHome; if (f !== flying) { flying = f; root.classList.toggle('is-flying', f); } // on the way back the words wait until the camera is home
      if (pointer && story.stop === 0 && mouse) { const p = city.back && city.under(pointer[0], pointer[1], .35); if (p && Math.abs(p[0]) < 9 && Math.abs(p[2]) < 9) { city.shine(p[0], p[2], 1.3, .85); city.push(p[0], p[2], .8, -dt * 9); } }
      const there = story.settled && (ripe || far > .7); // while anybody looks: never let go before the real pictures are in
      if (there !== landed) land(there);
      if (!landed) { city.draw(); nameThem(); if (!shown) { shown = true; canvas.classList.add('is-on'); } }
      const to = dots[clamp(story.stop, 1, 6) - 1]?.offsetLeft || 0, g = story.stop >= 6 && !phone ? line.clientWidth - 10 : to; beadX.v += ((g - beadX.x) * 120 - beadX.v * 16) * Math.min(dt, .03); beadX.x += beadX.v * Math.min(dt, .03); bead.style.transform = `translate3d(${beadX.x.toFixed(1)}px,0,0) scale(${(1 + Math.min(.7, Math.abs(beadX.v) / 900)).toFixed(3)},${(1 / (1 + Math.min(.7, Math.abs(beadX.v) / 900))).toFixed(3)})`;
    }
  }
  if (letters && awake) letters.step(dt);
}
// The pages have become the tiles: the real ones take over and the drawing stops.
function land(on) {
  landed = on; work.classList.toggle('is-waiting', !on); canvas.classList.toggle('is-off', on);
  if (on) requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('is-landed'))); else root.classList.remove('is-landed');
}

// ---------------------------------------------------------------- the opening, second by second
const T0 = { load: 0, t: 0, quick: QUICK };
function opening(dt) { // returns nothing; runs until the headline stands
  if (!story) return; T0.t += dt; if (!awake && scrollY > page.h * .8) { T0.words = -9; T0.quick = true; } // already further down: nothing waits for a scene nobody sees
  const most = T0.load >= 1 ? 1 : .30 + .45 * T0.load; story.rise = Math.min(most, story.rise + dt / (T0.quick ? .5 : 1.9));
  if (!T0.words && story.rise > .42) T0.words = T0.t;
  if (T0.words) { const t = clamp((T0.t - T0.words) / 1.25); letters.set(t); if (t > .72 && !awake) { awake = true; root.classList.add('is-awake'); talk.enter(); if (!QUICK) mark.arrive(); } if (t >= 1 && !mouse && letters.canvas.isConnected) { $('[data-title]').style.setProperty('--ink', 1); letters.canvas.remove(); } }
  if (!story.start && story.rise > .8 && awake) { story.start = story.time; if (!FILM) setTimeout(() => (BARE ? Promise.resolve() : city.furnish(() => { for (const o of Object.values(story.out)) o.set(0); })).catch(() => {}).then(further), 500); } // the products are fetched while the headline is read
}

// The rest of the page's scenes: fetched once the opening stands, built when there is time.
const scenePics = { store: 0, tanjore: 3, crsr: 4, woodizm: 5 };
async function further() {
  const imgs = $$('.job__pic img'), pictures = {}, [{ Streets }] = await Promise.all([import('./streets.js'), document.fonts.load("500 20px 'DL Text'"), ...Object.entries(scenePics).map(async ([id, i]) => { imgs[i].loading = 'eager'; await imgs[i].decode().catch(() => {}); pictures[id] = imgs[i]; })]);
  streets = new Streets({ city, story, phone, mouse, stage, pictures });
  streets.onleave = () => { // jumped past the opening (a link, the End key, a reload further down): it stands at its end, with the real tiles in place
    for (let i = 0; i < 600 && !(story.stop === LAST && story.settled); i++) story.step(1 / 60, LAST); if (!landed) land(true);
  }; if (FILM || BARE) Object.assign(window, { streets, story });
}

async function begin() {
  await document.fonts.load('560 40px "DL Wide"');
  letters = new Letters($('[data-title]'), { reach: Math.max(80, innerWidth * .07) });
  if (QUICK) T0.words = -9; // the headline is there at once
  if (city) { story = new Story(city, { phone }); story.said = say; story.home = () => talk.knock(4); story.corner = () => { if (!talk.place) return null; const r = talk.rect(); return city.back && city.under(r.left + r.width / 2, r.top + r.height / 2, .4); }; work.classList.add('is-waiting'); }
  if (!phone) $$('.solve__col ul').forEach((u) => { u.dataset.talkClear = ''; }); // with three columns of cards the button would lie on the third
  page.vh = innerHeight; measure();
  daybreakLabel($('[data-now]'));
  const panel = createPanel(top, { talk }); createScreen(top, document.getElementById('sheet'), { talk }); window.talk = talk;
  menu(top, { onOpen: panel.show });
  if (city) city.load((id) => pics[`../city/plates/${id}${phone ? '-s' : ''}.webp`], (n) => { T0.load = n; if (n >= 1) { firstTiles.forEach((i) => { i.loading = 'eager'; }); Promise.allSettled(firstTiles.map((i) => i.decode())).then(() => { ripe = true; }); } }).catch(() => { T0.load = 1; });
  else { letters.set(1); root.classList.add('is-awake'); awake = true; talk.enter(); mark.arrive(); }

  let width = innerWidth;
  addEventListener('resize', () => { page.vh = innerHeight; if (innerWidth === width && phone) return; width = innerWidth; city?.resize(); letters.measure(); measure(); });
  if (mouse) {
    let over = -1; const point = (e) => { // in the morning every project can be picked up by pointing at it
      const i = story && !e.target.closest('.top, .talk, .sheet') ? story.pageAt(e.clientX, e.clientY) : -1; if (i === over) return;
      signs[over]?.el.classList.remove('is-over'); over = i; signs[i]?.el.classList.add('is-over'); stage.style.cursor = i < 0 ? '' : 'pointer'; if (i >= 0) story.nudge(i);
    };
    stage.addEventListener('click', (e) => { if (over >= 0 && !e.target.closest('a')) location.href = signs[over].el.href; else ring(e); });
    addEventListener('pointermove', (e) => { point(e);
      pointer = [e.clientX, e.clientY]; if (story) { story.lean[0].goal = (e.clientX / innerWidth) * 2 - 1; story.lean[1].goal = (e.clientY / innerHeight) * 2 - 1; }
      if (scrollY < page.h * .5) letters.point(e.clientX, e.clientY);
    }, { passive: true });
    document.addEventListener('pointerleave', () => { pointer = null; });
  } else stage.addEventListener('click', ring);
  // a press on the sleeping city: the ground gives, and a ring of light runs out through the streets
  function ring(e) { if (!story || story.stop > 0 || e.target.closest('a, button') || !city.back) return; const p = city.under(e.clientX, e.clientY, .35); if (p && Math.hypot(p[0], p[2]) < 14) { city.push(p[0], p[2], 1.1, -5); city.shine(p[0], p[2], 1.5, 1); city.ring(p[0], p[2]); } }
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
    if (!awake) opening(0); if (city?.ready !== false) { opening(dt); frame(dt, scrollY); if (city && shown && (!landed || (streets && streets.busy)) && city.pace.frame((now - last) / 1000)) city.resize(); }
    last = now; requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}

// For tests: time stands still until it is asked for, so any moment can be photographed.
// film([[seconds, scroll in screens], ...]) plays from one mark to the next.
function film() {
  let t = 0, y = 0; pointer = null;
  document.head.append(Object.assign(document.createElement('style'), { textContent: '*,*::before,*::after{transition-duration:1ms!important;transition-delay:0s!important;animation-duration:1ms!important;animation-delay:0s!important}.talk,.talk *{transition:none!important}' }));
  window.film = (to, screens, hand) => {
    const y0 = y, t0 = t, y1 = screens * page.h; if (hand) { pointer = hand; story.lean[0].goal = hand[0] / innerWidth * 2 - 1; story.lean[1].goal = hand[1] / innerHeight * 2 - 1; letters.point(...hand); }
    const real = city.draw.bind(city); let left = Math.round((to - t0) * 60); city.draw = () => { city.setCamera(); }; if (streets) streets.blind = true;
    while (left-- > 0) { t += 1 / 60; y = y0 + (y1 - y0) * span(t, t0, to); if (hand) letters.point(...hand); if (left === 0) { city.draw = real; if (streets) streets.blind = false; } opening(1 / 60); frame(1 / 60, y); }
    city.draw = real; scrollTo(0, y1); y = y1; talk.look(); document.getAnimations().forEach((a) => { try { a.finish(); } catch {} }); return [story.stop, story.settled, story.ball.moves.length];
  };
  Object.assign(window, { story, city, letters, page, measure });
  const wait = setInterval(() => { if (T0.load >= 1 && city.ready) { clearInterval(wait); (BARE ? Promise.resolve() : city.furnish()).then(further).then(() => { window.ready = 1; }); } }, 50);
}
begin();
