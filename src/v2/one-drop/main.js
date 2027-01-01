import '../../styled.js'; // first: Safari runs a script before the styles are in
import '../../let-go.js'; // and a page that is left gives its memory back
import './style.css';
import { feel } from '../../spring.js';
import { createTalk } from '../../talk-button.js';
import { createPanel, createScreen } from '../../panel.js';
import { Gel } from '../drop/index.js';
import { Bed } from '../drop/bed.js';
import { Story } from './story.js';
import { Ending } from './ending.js';
import { row, path } from './rest.js';
import { Way } from './way.js';
import { createPress } from '../../press.js';
import { SOLUTIONS, OPENING, ENDING } from '../shared/words.js';
import { menu, daybreakLabel } from '../shared/menu.js';
import { headerLogo } from '../shared/logo.js';
import { clamp, span } from '../lib/gl.js';

feel('soft');
createPress();
const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const FILM = new URLSearchParams(location.search).has('film'), root = document.documentElement;
const phone = matchMedia('(max-width: 860px)').matches, touch = matchMedia('(pointer: coarse)').matches, mouse = matchMedia('(hover: hover) and (pointer: fine)').matches;
const QUICK = root.classList.contains('is-arriving'); // from another page of this site: no opening, the letters stand and the drop comes down once
const air = $('[data-air]'), stage = $('.stage'), space = $('[data-space]'), gelCanvas = $('[data-gel]'), pickStage = $('[data-pick-stage]'), top = $('[data-top]'), small = $('.open__small');
const mark = headerLogo($('.logo'), 'two-soft-shapes', { still: FILM || QUICK });
const capitals = OPENING.drop.title.map((t) => t.toUpperCase()), lines = phone ? capitals.flatMap((t) => { const w = t.split(' '), n = Math.ceil(w.length / 2); return [w.slice(0, n).join(' '), w.slice(n).join(' ')]; }) : capitals;

let gel = null, bed = null, story = null, talk = null, end = null, work = null, way = null;
const page = { w: 0, h: 0, end: 0 };
function measure() {
  const A = air.getBoundingClientRect(), at = (el) => { const r = el.getBoundingClientRect(); return [r.left - A.left, r.top - A.top, r.width, r.height]; };
  page.w = innerWidth; page.h = stage.clientHeight; const [x, y, w, h] = at(space), n = lines.length, high = phone ? (h - 26) / 5.05 : (h - 14) / 2.66, gap = phone ? 8 : 14, flat = phone ? 6 : 11, tall = n * high + (n - 1) * gap;
  bed.stroke = { most: phone ? 30 : 60, level: .9 }; bed.measure({ x, y: y + h - tall, w, high, gap, flat, top: 0, tall: Math.ceil(y + h + 24), wide: page.w });
  const floor = bed.base - n * flat - (n - 1) * gap * .35 - 3, over = y + 6, room = (r, narrow) => ({ ...r, narrow, u: narrow ? Math.min(r.w / 354, r.h / 238) : Math.min(r.w / 1120, r.h / 328), type: narrow ? 14.5 : 15.5 });
  const [px, py, pw, ph] = at(pickStage), pad = Math.min(pw * .06, 34); page.pick = py; const al = at($('[data-asks]')); page.end = al[1] + al[3]; page.tall = Math.ceil(page.end + 24); seat('air', true);
  const R = phone ? clamp(h * .152, 30, 44) : clamp(h * .176, 46, 104);
  page.box = [x, y - 30, w, tall + 60 + (h - tall)];
  story.measure({ R, home: x + w * (phone ? .585 : .53), hero: room({ x, y: over, w, h: floor - over, floor }, phone), pick: room({ x: px + pad, y: py + pad, w: pw - 2 * pad, h: ph - 2 * pad, floor: py + ph - pad }, true), keys: $$('.wish').map(at), asks: story.asks.map((k) => at(k.el)) });
  end?.measure(); work?.measure(); way?.measure();
}

// ---------------------------------------------------------------- the one canvas and the three places it can be in:
// over the opening and the picked solution, over the way to the checkout, and over the last words.
// Each has pieces of its own. Where it leaves while the place is still in view its last picture stays.
const seats = { air: { host: air, high: () => page.tall }, way: { host: $('.path'), high: () => way.high }, end: { host: $('[data-end]'), high: () => end.high } }, left = document.createElement('canvas'); left.className = 'gel'; left.setAttribute('aria-hidden', 'true'); let sits = 'air';
function seat(to, anew) {
  if (to === sits && !anew) return; if (to !== sits) {
    if (sits === 'way' && way) { way.near = 0; way.draw(); left.width = gelCanvas.width; left.height = gelCanvas.height; left.style.height = gelCanvas.style.height; left.getContext('2d').drawImage(gelCanvas, 0, 0); seats.way.host.append(left); } else left.remove();
    seats[sits].pieces = gel.pieces; sits = to; gel.pieces = seats[to].pieces; gel.dawn = null; seats[to].host.append(gelCanvas); if (to === 'way') left.remove();
  }
  gelCanvas.style.height = `${seats[to].high()}px`; gel.resize();
}

// ---------------------------------------------------------------- what the page says about a wish
const names = { name: $('[data-pick-name]'), pain: $('[data-pick-pain]'), get: $('[data-pick-get]'), go: $('[data-pick-go]') };
let said = small.textContent;
function say(text) { if (text === said) return; said = text; small.classList.add('is-changing'); setTimeout(() => { small.textContent = text; small.classList.remove('is-changing'); }, FILM ? 0 : 130); }
function picked(id, self) {
  const s = SOLUTIONS[id]; root.classList.add('has-pick'); say(s ? s.get : OPENING.drop.small);
  if (self && !story?.down) return; const a = s || { ...SOLUTIONS.store, name: 'Something else', pain: 'Not on the list? Most good projects start that way.', get: 'Tell us the problem in your own words.', talk: 'Let’s talk' };
  names.name.textContent = a.name; names.pain.textContent = a.pain; names.get.textContent = a.get; names.go.textContent = a.talk; names.go.href = `/contact/?need=${id}`; names.go.dataset.after = s ? s.word : ''; { const was = $('.ask.is-on'), now = $$('.ask').find((el) => el.dataset.need === id); if (now && now !== was) { if (was) now.parentNode.before(was.parentNode); was?.classList.remove('is-on'); now.classList.add('is-on'); } }
  if (story) { const A = air.getBoundingClientRect(), all = story.asks.map((k) => k.el); for (const el of all) el.style.transform = ''; story.asks.forEach((k) => { k.last = ''; }); story.deal(all.map((el) => { const r = el.getBoundingClientRect(); return [r.left - A.left, r.top - A.top, r.width, r.height]; })); }
  talk?.update(); talk?.hop({ word: s ? s.word : '', href: `/contact/?need=${id}` });
}

// ---------------------------------------------------------------- one frame of everything
const T = { load: 0, t: 0 }; let shown = false;
function frame(dt, y) {
  if (!story) return; T.t += dt; const vh = innerHeight, near = (y + vh - end.top) / vh, last = near > (way ? .30 : 0), early = story.phase === 'load' || story.phase === 'fall';
  if (early && y > vh * .8) story.stood(); // already further down: nothing waits for a scene nobody sees
  if (last) { seat('end'); end.step(dt, near); end.draw(); return; }
  story.view = [y, y + vh]; if (y >= page.end + 80 || (way.top - y < vh * .9 && y > page.end - 200)) { if (way.top - y < vh) { seat('way'); way.step(dt, y + vh * (phone ? .60 : .76), 1 - span(near, .10, .26)); way.draw(); } return; } seat('air');
  if (story.phase === 'load') story.open(T.load, dt);
  if (story.phase !== 'load' && story.phase !== 'fall') { const d = story.down ? y > page.h * .10 : y > page.h * .22; if (d !== story.down) story.go(d); }
  story.step(dt); draw();
}
function draw() { story.draw(); if (!shown) { shown = true; root.classList.add('is-drawn'); } }

// A device that can't draw in 3D gets pictures of it: the headline with the drop asleep on it, and a
// scene for each solution. Picking one still works.
function still() {
  root.classList.add('is-still', 'is-awake'); row($('[data-row]'), $('[data-tabs]')); path($('.path'), $('[data-path-stops]'), $('[data-hopper]'), { phone });
  const scene = (id) => $(`.mm-models [data-pic="${id}"]`).src, img = Object.assign(new Image(720, 536), { alt: '', src: scene('store') }); pickStage.append(img);
  document.addEventListener('click', (e) => {
    const w = e.target.closest('[data-wish], .ask'), id = w && (w.dataset.wish || w.dataset.need); if (!id || !SOLUTIONS[id] || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    e.preventDefault(); picked(id); img.src = scene(id); scrollTo({ top: $('[data-pick]').getBoundingClientRect().top + scrollY - 90, behavior: 'smooth' });
  });
}

async function begin() {
  await document.fonts.load('600 20px "Onest"');
  talk = createTalk({ href: '/contact/' }); daybreakLabel($('[data-now]')); menu(top, { onOpen: createPanel(top, { talk }).show }); createScreen(top, document.getElementById('sheet'), { talk });
  let lastY = scrollY;
  addEventListener('scroll', () => { const y = scrollY, h = innerHeight; if (Math.abs(y - lastY) < 6) return; top.classList.toggle('is-away', y > lastY && y > h * .6); top.classList.toggle('is-solid', y > h * .5); lastY = y; }, { passive: true });
  try { gel = new Gel(gelCanvas, { phone: phone || touch }); } catch { still(); talk.enter(); mark.arrive(); return; }
  bed = new Bed($('[data-bed]'), lines); story = new Story({ gel, bed, bits: $('[data-bits]'), phone, keys: $$('.wish'), asks: $$('.ask') });
  const ends = ENDING.drop.replace('’', "'").toUpperCase().split(' '); end = new Ending({ gel, section: $('[data-end]'), canvas: $('[data-end-bed]'), space: $('[data-end-space]'), lines: phone ? [ends.slice(0, 2).join(' '), ends[2], ends[3]] : [ends.slice(0, 2).join(' '), ends.slice(2).join(' ')], phone });
  work = row($('[data-row]'), $('[data-tabs]')); way = new Way({ gel, section: $('.path'), stops: $('[data-path-stops]'), phone }); seats.way.pieces = way.pieces; seats.end.pieces = end.pieces; measure();
  story.onpick = picked; story.onawake = (at) => { root.classList.add('is-awake'); const y = at.y - scrollY; talk.enter(y > 0 && y < innerHeight ? { x: at.x, y, size: at.size } : undefined); if (!QUICK) mark.arrive(); }; story.onidle = () => { if (!story.touched) { root.classList.remove('has-pick'); say(OPENING.drop.small); } };
  T.load = 1; if (QUICK) story.stood();

  let width = innerWidth;
  addEventListener('resize', () => { if (innerWidth === width && (phone || touch)) return; width = innerWidth; measure(); talk.update(); });
  document.addEventListener('click', (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    const w = e.target.closest('[data-wish], .ask'); if (w) { e.preventDefault(); const id = w.dataset.wish || w.dataset.need; story.pick(id); if (w.classList.contains('ask')) go($('[data-pick]').getBoundingClientRect().top + scrollY - 90); return; }
    const a = e.target.closest('a[href^="#"]'), to = a && document.getElementById(a.getAttribute('href').slice(1)); if (to) { e.preventDefault(); go(to.getBoundingClientRect().top + scrollY); }
  });
  let glide = null; const go = (y) => { if (glide) glide.scrollTo(y, { duration: 1.2 }); else scrollTo({ top: y, behavior: 'smooth' }); };
  // the keys give under a finger, and the drop rolls after a pointer that goes along the letters
  for (const k of [...story.keys, ...story.asks]) {
    const g = () => k.thing, press = (on) => { const { goal } = g(); if (on === k.held) return; k.held = on; goal.h += on ? -4 : 4; goal.w += on ? 4 : -4; g().hand = [1100, on ? 40 : 16]; if (!on) g().knock(-5); };
    k.el.addEventListener('pointerdown', () => press(true)); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) k.el.addEventListener(n, () => press(false));
    if (mouse) { k.el.addEventListener('pointerenter', () => { g().knock(-3.4); if (!k.on) g().goal.dawn = .07; }); k.el.addEventListener('pointerleave', () => { if (!k.on) g().goal.dawn = 0; }); }
  }
  way.list.forEach((l, i) => l.addEventListener(mouse ? 'pointerenter' : 'pointerdown', () => way.nudge(i), { passive: true }));
  const over = (e) => { const [x, y, w, h] = page.box, py = e.clientY + scrollY; return py > y && py < y + h && !e.target.closest?.('a, button') ? clamp(e.clientX, x + story.ball.R * .7, x + w - story.ball.R * .7) : null; };
  addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' || page.finger) story.point(over(e)); }, { passive: true });
  stage.addEventListener('pointerdown', (e) => { const x = over(e); if (x !== null) { page.finger = true; story.poke(x); } }); for (const n of ['pointerup', 'pointercancel']) addEventListener(n, (e) => { page.finger = false; if (e.pointerType !== 'mouse') story.point(null); });
  document.addEventListener('pointerleave', () => story.point(null));

  if (FILM) return film();
  if (mouse) { const { default: Lenis } = await import('lenis'); glide = new Lenis({ lerp: .11, wheelMultiplier: 1 }); }
  let last = performance.now();
  const loop = (now) => { const dt = clamp((now - last) / 1000, 0, .05); glide?.raf(now); if (gel.ready) { frame(dt, scrollY); if (shown && gel.pace.frame((now - last) / 1000)) gel.resize(); } last = now; requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
}

// For tests: time stands still until it is asked for (see first-light/main.js)
function film() {
  let t = 0, y = 0;
  document.head.append(Object.assign(document.createElement('style'), { textContent: '*,*::before,*::after{transition-duration:1ms!important;transition-delay:0s!important;animation-duration:1ms!important;animation-delay:0s!important}.talk,.talk *{transition:none!important}' }));
  window.film = (to, screens = 0, hand = null, id = null) => {
    const y0 = y, t0 = t, y1 = screens * page.h; if (id) story.pick(id); let left = Math.round((to - t0) * 60); const real = story.draw.bind(story); story.draw = () => 0;
    while (left-- > 0) { t += 1 / 60; y = y0 + (y1 - y0) * span(t, t0, to); if (hand) story.point(hand[0]); if (left === 0) story.draw = real; frame(1 / 60, y); }
    story.draw = real; scrollTo(0, y1); y = y1; talk.look(); document.getAnimations().forEach((a) => { try { a.finish(); } catch {} }); return [story.phase, story.ball.state, Math.round(story.ball.y), story.play.things.length];
  };
  Object.assign(window, { story, bed, gel, page, measure, talk, way, end });
  const wait = setInterval(() => { if (gel.ready) { clearInterval(wait); window.ready = 1; } }, 50);
}
begin();
