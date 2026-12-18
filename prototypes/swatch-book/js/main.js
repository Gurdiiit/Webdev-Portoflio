// Swatch book intro. Wires the pieces together and plays the opening.
//
// Timing grammar, kept the same everywhere:
//   - nothing is held back: the name, the offer and the menu are there from the first frame
//   - things leave faster than they arrive (about 0.6 of the time)
//   - the old state always leaves before the new one arrives
//   - the same kind of thing always takes the same time

import { $, $$, svg, clamp, sleep, loadImage, prefersReducedMotion } from './util.js';
import { projects, pile, STITCHES, HARD_LIMIT } from './data.js';
import { createLoader } from './loader.js';
import { createSeam } from './seam.js';
import { createThread } from './thread.js';
import { createTray } from './tray.js';
import { createStage } from './stage.js';
import { initTheme } from './theme.js';

const gsap = window.gsap;
gsap.registerPlugin(window.CustomEase);
// cloth: lifted slowly, swung over, laid down softly
window.CustomEase.create('cloth', 'M0,0 C0.26,0 0.4,0.08 0.5,0.46 0.6,0.86 0.74,1 1,1');

const root = document.documentElement;
const hero = $('.hero');
const tray = createTray({ el: $('[data-tray]') });
const stage = createStage({ root: $('[data-stage]'), tray });
const seam = createSeam({ el: $('.seam'), nameEl: $('.name'), countEl: $('.count') });
const thread = createThread({ el: $('[data-thread]'), hero });
const theme = initTheme({ button: $('[data-ground]') });

const pad2 = (n) => String(n).padStart(2, '0');
const FINALE_LEAD = 1.5;            // the last beat takes this long, so it must start this much before the limit
let runId = 0;                      // each playing of the intro gets a number; a newer one cancels the older
let follow = null;                  // the ticker function that drives the seam

// What the first screen needs. Each is a ticket; the seam shows how many are in.
function tickets() {
  const fonts = document.fonts;
  return [
    { name: 'type', weight: 1, run: () => (fonts ? fonts.load('500 1em "Anek Latin"') : Promise.resolve()) },
    { name: 'mono', weight: 0.5, run: () => (fonts ? fonts.load('400 1em "DM Mono"') : Promise.resolve()) },
    { name: 'ground', weight: 0.5, run: () => loadImage('assets/ground.webp') },
    ...projects.map((p, i) => ({ name: 'swatch-' + i, weight: 1, run: () => loadImage(p.swatch) })),
    { name: 'capture-0', weight: 1.5, run: () => stage.capture(0) },
  ];
}

// A slow connection, for the prototype's "Slow connection" replay.
const SLOW = { type: 0.3, ground: 0.4, 'swatch-5': 0.5, 'swatch-4': 1.0, 'swatch-3': 1.5, 'swatch-0': 1.2, 'swatch-2': 2.8, 'swatch-1': 3.6, 'capture-0': 3.0 };

function stopFollow() {
  if (follow) { gsap.ticker.remove(follow); follow = null; }
}

function seen() {
  try { sessionStorage.setItem('sb-seen', '1'); } catch (e) { /* storage is closed: the full intro simply plays again next time */ }
}

function scrollShare() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  return max > 0 ? clamp(window.scrollY / max) : 0;
}

// ---------------------------------------------------------------- the opening
async function play(mode) {
  const my = ++runId;
  const alive = () => my === runId;
  stopFollow();
  stage.reset();
  thread.reset();
  stage.layout();
  thread.layout();
  thread.setScroll(scrollShare(), true);
  root.setAttribute('data-intro', mode);

  if (mode === 'reduced') {
    // no travel: the finished page, with the work faded in
    seam.tighten(); seam.set(1); seam.showNeedle(false); seam.setCount(String(STITCHES), 'stitches');
    tray.allOut(false); tray.setOn(0); tray.setOut(0, true); tray.rest();
    thread.park(true);
    root.classList.remove('pre');
    await stage.openStill();
    if (alive()) seen();
    return;
  }

  if (mode === 'return') {
    // seen it already: only the last beat plays
    seam.tighten(); seam.set(1); seam.showNeedle(false); seam.setCount(String(STITCHES), 'stitches');
    tray.allOut(false); tray.setOn(0); tray.setOut(0, true); tray.rest();
    gsap.fromTo(tray.el, { y: 26 }, { y: 0, duration: 0.6, ease: 'power3.out' });
    stage.foldedState(0);
    thread.park(false);
    root.classList.remove('pre');
    await stage.openFolded();
    return;
  }

  // ---- first visit
  const slow = mode === 'slow';
  seam.loosen();
  seam.set(0);
  seam.showNeedle(true);
  seam.setCount('00', `of ${STITCHES} stitches`);
  tray.allOut(true);
  tray.setOn(-1);
  tray.hide();
  root.classList.remove('pre');

  const loader = createLoader(tickets(), slow ? SLOW : {});
  const t0 = performance.now();
  const elapsed = () => (performance.now() - t0) / 1000;
  const limit = sleep(HARD_LIMIT - FINALE_LEAD).then(() => 'limit');

  // The seam follows the real progress. It never runs ahead of it, never jumps,
  // and never finishes in under about a second, which is when the last swatch lands.
  let shown = 0;
  let sewn;
  const seamDone = new Promise((r) => { sewn = r; });
  follow = () => {
    const dt = gsap.ticker.deltaRatio(60) / 60;
    const target = Math.min(loader.progress, elapsed() / 1.08);
    const gap = target - shown;
    // eased towards the real figure, but never crawling: the last stitch must not hang
    const step = Math.max(gap * (1 - Math.exp(-dt / 0.09)), Math.min(gap, dt * 0.5));
    shown += clamp(step, 0, dt * 1.9);
    if (target - shown < 0.002) shown = target;
    seam.set(shown);
    seam.tick(dt);
    const n = Math.floor(shown * STITCHES + 1e-6);
    if (n >= STITCHES) { seam.setCount(String(STITCHES), 'stitches'); sewn(); } else seam.setCount(pad2(n));
    if (shown >= 1 && loader.progress >= 1) stopFollow();
  };
  gsap.ticker.add(follow);

  // The dealer lays a swatch down as soon as its material has arrived.
  let capped = false;
  let lastDeal = -1;
  let lastLand = 0;                 // how long the swatch dealt last takes to come down
  const dealt = new Set();
  const dealer = (async () => {
    // swatches are put down in the order they arrive; each still takes its own place in the pile
    const arrived = [];
    let wake = null;
    pile.forEach((s, k) => loader.when('swatch-' + s.i).then((state) => { arrived.push({ k, state }); if (wake) wake(); }));
    for (let n = 0; n < pile.length; n++) {
      if (!arrived.length) {
        const hit = await Promise.race([new Promise((r) => { wake = r; }), limit]);
        wake = null;
        if (hit === 'limit') return;
      }
      if (!alive() || capped) return;
      const wait = Math.max(0.08 - elapsed(), lastDeal + 0.11 - elapsed(), 0);
      if (wait > 0) await sleep(wait);
      if (!alive() || capped) return;
      arrived.sort((a, b) => a.k - b.k);
      const { k, state } = arrived.shift();
      const i = pile[k].i;
      stage.dress(i, state === 'ready');
      lastLand = stage.deal(i, k);
      lastDeal = elapsed();
      dealt.add(i);
    }
    // the thread is pulled the moment the last one touches the table
    const wait = lastDeal + lastLand + 0.06 - elapsed();
    if (wait > 0) await sleep(wait);
  })();

  const why = await Promise.race([Promise.all([dealer, seamDone]).then(() => 'ready'), limit]);
  if (!alive()) return;
  capped = why === 'limit';

  if (capped) {
    // Time is up. Open with what is here: undealt swatches go straight to the tray,
    // and the top one is put down as it is so that it can still unfold.
    const top = pile[pile.length - 1].i;
    pile.forEach((s, k) => {
      if (dealt.has(s.i)) return;
      if (s.i === top) { stage.dress(top, loader.status('swatch-' + top) === 'ready'); stage.drop(top, k); } else tray.setOut(s.i, false);
    });
    if (loader.status('swatch-' + top) !== 'ready') loader.when('swatch-' + top).then((st) => stage.dress(top, st === 'ready'));
  }

  // ---- the last beat: pull the thread, carry the needle across, unfold
  const from = seam.eye();
  seam.showNeedle(false);
  if (!capped) seam.gather(0.55); else seam.tighten();
  // on a wide screen the needle crosses the pile on its way; on a phone the pile is below the text
  thread.fly({ from, via: window.matchMedia('(max-width:900px)').matches ? null : stage.pileTop() });
  tray.rise(0.85, 0.12);
  await sleep(0.1);
  if (!alive()) return;
  await stage.openFromPile();
  if (alive()) seen();
}

// ---------------------------------------------------------------- wiring
function stitchButtons() {
  $$('.btn').forEach((b) => {
    const s = svg('svg', { class: 'btn__stitch', 'aria-hidden': 'true', focusable: 'false' }, b);
    const r = svg('rect', { rx: 3, ry: 3 }, s);
    const fit = () => {
      r.setAttribute('x', 4.5); r.setAttribute('y', 4.5);
      r.setAttribute('width', Math.max(0, b.offsetWidth - 9));
      r.setAttribute('height', Math.max(0, b.offsetHeight - 9));
    };
    fit();
    if (window.ResizeObserver) new ResizeObserver(fit).observe(b);
  });
}

function replay(mode) {
  window.scrollTo({ top: 0, behavior: 'instant' });
  play(mode);
}

function wire() {
  stitchButtons();

  // the tray's chips and the rows of the list both open a swatch
  const choose = (i) => stage.select(i, { reduced: prefersReducedMotion() || root.getAttribute('data-intro') === 'reduced' });
  tray.chips.forEach((c, i) => {
    c.addEventListener('click', () => choose(i));
    // fetch a project's screen as soon as the hand goes near its chip
    c.addEventListener('pointerenter', () => stage.capture(i), { passive: true });
    c.addEventListener('focus', () => stage.capture(i));
  });
  $$('[data-open]').forEach((b) => b.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    choose(Number(b.dataset.open));
  }));

  // the thread sews down the edge as the page is read
  const onScroll = () => { thread.setScroll(scrollShare()); root.classList.toggle('is-scrolled', window.scrollY > 10); };
  window.addEventListener('scroll', onScroll, { passive: true });
  let rt = 0;
  window.addEventListener('resize', () => {
    cancelAnimationFrame(rt);
    rt = requestAnimationFrame(() => { stage.layout(); seam.layout(); thread.layout(); onScroll(); });
  });

  // prototype controls
  const box = $('[data-replay]');
  const more = $('.replay__more', box);
  const menu = $('.replay__menu', box);
  const close = () => { menu.hidden = true; more.setAttribute('aria-expanded', 'false'); };
  more.addEventListener('click', () => { menu.hidden = !menu.hidden; more.setAttribute('aria-expanded', String(!menu.hidden)); });
  document.addEventListener('click', (e) => { if (!box.contains(e.target)) close(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  $$('[data-replay-run]').forEach((b) => b.addEventListener('click', () => { close(); replay(b.dataset.replayRun); }));

  // Standards: each one can be tried on this page
  const run = (els, ms) => { els.forEach((el) => el.classList.add('is-running')); setTimeout(() => els.forEach((el) => el.classList.remove('is-running')), ms); };
  const tries = {
    ground: (b) => theme.toggle(b),
    tray: () => tray.nudge(),
    sticky: () => { tray.nudge(); run([$('.btn--tray')], 2600); },
    intro: () => replay('full'),
    button: () => run($$('.btn'), 2600),
  };
  $$('[data-try]').forEach((b) => b.addEventListener('click', () => tries[b.dataset.try](b)));
}

// ---------------------------------------------------------------- go
clearTimeout(window.__sbFail);
wire();
// the name's own face is inlined, but a browser still needs a moment to read it; measure after that
const nameFace = document.fonts ? Promise.race([document.fonts.load('800 1em "Anek Name"'), sleep(0.3)]) : Promise.resolve();
await nameFace.catch(() => {});
// load the other five screens once the opening is over, so a swatch opens at once when it is chosen
const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 1200));
play(root.getAttribute('data-intro') || 'full').then(() => idle(() => projects.forEach((p, i) => stage.capture(i))));
