import './style.css';
import gsap from 'gsap';
import Lenis from 'lenis';
import { mountMini } from './sites/index.js';
import { img } from './sites/kit.js';
import { createProjects } from './pages.js';
import { createStudy } from './glow.js';
import glassGround from './sites/img/shiva-campaign.webp';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const clamp01 = (t) => Math.min(1, Math.max(0, t));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, t) => { t = clamp01((t - a) / (b - a)); return t * t * (3 - 2 * t); };

const root = document.documentElement;
const els = {
  canvas: $('#gl'),
  nav: $('[data-nav]'),
  hero: $('[data-hero]'),
  pin: $('[data-pin]'),
  panel: $('[data-panel]'),
  loader: $('[data-loader]'),
  fill: $('.loader__fill'),
  word: $('[data-loader-word]'),
  num: $('[data-loader-num]'),
  statement: $('[data-statement]'),
  foot: $('[data-foot]'),
  menu: $('[data-menu]'),
  menuButton: $('[data-menu-button]'),
  themeButton: $('[data-theme-toggle]'),
  aura: $('[data-aura]'),
  pglow: $('[data-pglow]'),
  cards: $$('.card'),
};

// How far through the pinned hero each thing happens (0 = top, 1 = pin ends).
const BEAT = { assembled: 0.34, narrowFrom: 0.4, narrowTo: 0.64, say: 0.56, release: 0.8, bridge: 0.84 };

// His own textures and photos, painted onto the hero parts and boards.
const HERO_ART = {
  neem: 'khadi-tex-neem', haldi: 'khadi-tex-haldi', ivory: 'khadi-tex-ivory',
  leaf: 'tanjore-tex-leaf', terracotta: 'tanjore-tex-terracotta', stone: 'tanjore-tex-stone',
  frame: 'shiva-prada-02v-grey', wood: 'woodizm-button', table: 'woodizm-table',
};
function loadArt() {
  return Promise.all(Object.entries(HERO_ART).map(([key, name]) => new Promise((resolve) => {
    const image = new Image();
    image.onload = () => resolve([key, image]);
    image.onerror = () => resolve([key, null]);
    image.src = img(name);
  }))).then(Object.fromEntries);
}

const state = {
  W: 0, H: 0, mobile: false, g: 24, navH: 84, footH: 60, pinLen: 0,
  full: null, pill: null, narrow: null,
  open: 0, press: 0, grow: 0, growing: false,
  load: { fonts: 0, code: 0, scene: 0, shots: 0 }, shown: 0, ready: false, opened: false, startedAt: performance.now(),
  pointer: { x: -1e4, y: -1e4, active: false, inside: false },
  lastY: 0,
  draw: true,
  dprCap: 2, slow: 0,
};
// Canvas pixels per CSS pixel: capped, and lowered again if frames run slow.
const pixelRatio = () => Math.min(window.devicePixelRatio || 1, state.mobile ? 1.75 : 2, state.dprCap);
const items = els.cards.map((card) => {
  const media = $('.card__media', card);
  const material = card.dataset.material;
  // only the glass slab needs a picture behind it, to have something to bend
  return { el: card, media, win: $('[data-mini]', card), id: card.dataset.card, material, ground: material === 'glass' ? glassGround : null, doc: { x: 0, y: 0, w: 1, h: 1 }, live: false, mini: null };
});
const frame = { panel: { x: 0, y: 0, w: 1, h: 1, r: 28 }, A: 0, N: 0, R: 0, open: 0, tiles: [], cards: [], pointer: state.pointer };
let stage = null;
let lenis = null;

// ---------- theme ----------

// The browser's own bars take the page colour. It is read from a probe that wears the
// ground token, then turned into plain rgb, because the token is written in oklch.
const probe = document.createElement('i');
probe.style.cssText = 'position:fixed;width:0;height:0;visibility:hidden;background:var(--ground)';
document.body.appendChild(probe);
const pixel = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
function paintChrome() {
  pixel.canvas.width = pixel.canvas.height = 1;
  pixel.fillStyle = getComputedStyle(probe).backgroundColor;
  pixel.fillRect(0, 0, 1, 1);
  const [r, g, b] = pixel.getImageData(0, 0, 1, 1).data;
  $('meta[name="theme-color"]').content = `rgb(${r}, ${g}, ${b})`;
}

function night() { return root.dataset.theme !== 'day'; }
function setTheme(on) {
  root.dataset.theme = on ? 'night' : 'day';
  try { if (on) localStorage.removeItem('gs-light'); else localStorage.setItem('gs-light', '1'); } catch (e) { /* private mode */ }
  els.themeButton.setAttribute('aria-pressed', String(on));
  paintChrome();
  if (stage) stage.hero.setToggle(on);
}
els.themeButton.addEventListener('click', () => setTheme(!night()));
els.themeButton.setAttribute('aria-pressed', String(night()));

// ---------- layout ----------

function measure() {
  const W = window.innerWidth, H = window.innerHeight;
  const mobile = W < 760;
  const g = mobile ? 12 : 24, navH = mobile ? 64 : 84, footH = mobile ? 48 : 60;
  Object.assign(state, { W, H, mobile, g, navH, footH, pinLen: Math.round(H * (mobile ? 2.1 : 2.6)) });
  root.style.setProperty('--vh', `${H}px`);
  root.style.setProperty('--foot', `${footH}px`);
  els.hero.style.height = `${H + state.pinLen}px`;

  const full = { x: g, y: navH, w: W - 2 * g, h: H - navH - footH, r: mobile ? 20 : 28 };
  const pw = mobile ? 196 : 216, ph = mobile ? 56 : 60;
  state.full = full;
  state.pill = { x: (W - pw) / 2, y: navH + (full.h - ph) / 2, w: pw, h: ph, r: ph / 2 };
  const left = Math.round(W * 0.47);
  state.narrow = mobile ? { ...full } : { x: left, y: navH, w: W - g - left, h: full.h, r: 28 };
  // on a phone the statement follows the hero as its own block instead of sharing the pin
  if (mobile && els.statement.parentNode !== els.hero.parentNode) els.hero.after(els.statement);
  if (!mobile && els.statement.parentNode !== els.pin) els.pin.insertBefore(els.statement, els.foot);
  if (!mobile) {
    // beside the statement the panel becomes a window of browser proportions
    const h = Math.min(full.h, Math.round(state.narrow.w * 0.76));
    state.narrow.y = navH + (full.h - h) / 2;
    state.narrow.h = h;
  }

  const sy = window.scrollY;
  state.statementTop = mobile ? els.statement.getBoundingClientRect().top + sy - (H + state.pinLen) : 0;
  for (const it of items) {
    const r = it.media.getBoundingClientRect();
    it.doc = { x: r.left, y: r.top + sy, w: r.width, h: r.height };
    it.radius = parseFloat(getComputedStyle(it.media).borderRadius) || 24;
    it.iw = it.win.offsetWidth; it.ih = it.win.offsetHeight;
  }
  if (stage) stage.setSize(W, H, pixelRatio(), full.w, full.w < full.h * 0.9);
}

// ---------- per frame ----------

const applied = {};
function setVar(el, name, value) {
  if (applied[name] === value) return;
  applied[name] = value;
  el.style.setProperty(name, value);
}

function tick(dt) {
  const { W, H, pinLen, full, pill, narrow } = state;
  const y = window.scrollY;
  const s = y / pinLen;
  const sc = clamp01(s);
  const pinY = y > pinLen ? pinLen - y : 0;

  // loader
  if (!state.opened) {
    const L = state.load;
    const target = L.fonts * 0.1 + L.code * 0.3 + L.scene * 0.35 + L.shots * 0.25;
    const cap = (performance.now() - state.startedAt) / 900;
    state.shown = Math.min(cap, state.shown + (target - state.shown) * (1 - Math.exp(-dt * 9)));
    if (target >= 1 && state.shown > 0.96) state.shown = 1;
    setVar(els.panel, '--load', state.shown.toFixed(4));
    const n = String(Math.round(state.shown * 100)).padStart(3, '0');
    if (els.num.textContent !== n) { els.num.textContent = n; els.fill.dataset.label = `${els.word.textContent} ${n}`; }
    if (state.ready && state.shown >= 1) openPanel();
  }
  if (state.growing) state.grow = Math.min(1, state.grow + dt / 0.9);

  // panel rectangle: loader pill -> full panel -> narrowed beside the statement
  const N = smooth(BEAT.narrowFrom, BEAT.narrowTo, sc);
  const o = state.open;
  const p = frame.panel;
  p.x = lerp(lerp(pill.x, full.x, o), narrow.x, N);
  p.y = lerp(lerp(pill.y, full.y, o), narrow.y, N);
  p.w = lerp(lerp(pill.w, full.w, o), narrow.w, N);
  p.h = lerp(lerp(pill.h, full.h, o), narrow.h, N);
  p.r = lerp(lerp(pill.r, full.r, o), narrow.r, N);
  // the press before opening squeezes the button around its middle
  const ps = 1 - state.press * 0.07;
  p.x += (p.w * (1 - ps)) / 2; p.y += (p.h * (1 - ps)) / 2; p.w *= ps; p.h *= ps;
  setVar(els.panel, '--px', `${p.x.toFixed(2)}px`);
  setVar(els.panel, '--py', `${p.y.toFixed(2)}px`);
  setVar(els.panel, '--pw', `${p.w.toFixed(2)}px`);
  setVar(els.panel, '--ph', `${p.h.toFixed(2)}px`);
  setVar(els.panel, '--pr', `${p.r.toFixed(2)}px`);
  setVar(els.panel, '--mix', smooth(0.08, 0.36, sc).toFixed(3));
  setVar(els.panel, '--aura', o.toFixed(3));
  p.y += pinY;

  const said = state.mobile ? y > pinLen + state.statementTop - H * 0.82 : s > BEAT.say;
  els.statement.classList.toggle('is-on', state.opened && said);
  els.foot.classList.toggle('is-away', s > 0.03);

  // navigation tucks away going down the page, returns going up
  if (y > pinLen + 60) {
    if (y > state.lastY + 2) els.nav.classList.add('is-away');
    else if (y < state.lastY - 2) els.nav.classList.remove('is-away');
  } else els.nav.classList.remove('is-away');
  state.lastY = y;

  const P = state.pointer;
  P.inside = P.active && P.x >= p.x && P.x <= p.x + p.w && P.y >= p.y && P.y <= p.y + p.h;
  // the pool of light trails the pointer a little
  if (P.mouse && P.active) {
    const k = 1 - Math.exp(-dt * 7);
    P.gx = P.gx === undefined ? P.x : P.gx + (P.x - P.gx) * k;
    P.gy = P.gy === undefined ? P.y : P.gy + (P.y - P.gy) * k;
    els.pglow.style.setProperty('--gx', `${P.gx.toFixed(1)}px`);
    els.pglow.style.setProperty('--gy', `${P.gy.toFixed(1)}px`);
  }
  if (!!(P.mouse && P.active && state.opened) !== state.pglowOn) { state.pglowOn = !state.pglowOn; els.pglow.classList.toggle('is-on', state.pglowOn); }

  frame.A = clamp01(sc / BEAT.assembled);
  frame.N = N;
  frame.R = clamp01((s - BEAT.release) / (1 - BEAT.release));
  frame.open = state.grow;
  const leave = BEAT.bridge * pinLen, gone = pinLen + H;
  for (let i = 0; i < items.length; i++) {
    const d = items[i].doc;
    const c = frame.cards[i] || (frame.cards[i] = {});
    const it = items[i];
    c.x = d.x; c.y = d.y - y; c.w = d.w; c.h = d.h; c.radius = it.radius; c.iw = it.iw; c.ih = it.ih;
    if (stage) {
      // A board from the hero lands on every card. The first row's fly straight from the
      // panel; the rest wait until the panel has left and come in from the side.
      const y1 = d.y + d.h / 2 - H * 0.58;
      const from = Math.max(y1 - H * 0.95, gone);
      c.late = y1 - from >= H * 0.5;
      const y0 = c.late ? from : leave;
      const mid = d.x + d.w / 2;
      c.side = Math.abs(mid - W / 2) < W * 0.08 ? (i % 2 ? 1 : -1) : (mid < W / 2 ? -1 : 1);
      c.t = clamp01((y - y0) / Math.max(1, y1 - y0));
      frame.tiles[i] = c;
    }
    if (!it.mini && c.y < H * 2.2) it.mini = mountMini(it.win, it.id);
  }

  if (stage) stage.frame(dt, frame, state.draw && !state.covered);

  // The live window is the far side of the board: it turns into view as the board turns over.
  for (let i = 0; i < items.length; i++) {
    const it = items[i], c = frame.cards[i];
    let sx = 1, live;
    if (stage) {
      sx = c.t >= 1 ? 1 : c.flip > Math.PI / 2 ? Math.abs(Math.cos(c.flip)) : 0;
      live = sx > 0.02;
    } else live = it.live || c.y < H * 0.8;
    if (live !== it.live) { it.live = live; it.el.classList.toggle('is-live', live); }
    const v = sx.toFixed(3);
    if (it.sx !== v) { it.sx = v; it.win.style.setProperty('--sx', v); }
  }
}

// ---------- opening ----------

function openPanel() {
  if (state.opened) return;
  state.opened = true;
  els.word.textContent = 'Open';
  els.num.textContent = '';
  els.fill.dataset.label = 'Open';
  gsap.timeline()
    .to(state, { press: 1, duration: 0.13, ease: 'power2.in' }, 0.12)
    .add(() => {
      document.body.classList.add('is-opening');
      state.growing = true;
      if (stage) stage.hero.start();
    })
    .to(state, { press: 0, duration: 0.5, ease: 'back.out(3)' })
    .to(state, { open: 1, duration: 1.15, ease: 'expo.inOut' }, '<')
    .add(() => {
      document.body.classList.remove('is-loading');
      document.body.classList.add('is-open');
    }, '-=0.35');
}

// ---------- input ----------

window.addEventListener('pointermove', (e) => {
  const P = state.pointer;
  P.x = e.clientX; P.y = e.clientY; P.active = true; P.mouse = e.pointerType === 'mouse';
  if (stage && P.inside && e.pointerType === 'mouse') {
    document.body.style.cursor = stage.hero.overToggle(P.x, P.y) ? 'pointer' : '';
  } else if (document.body.style.cursor) document.body.style.cursor = '';
}, { passive: true });
window.addEventListener('pointerdown', (e) => { const P = state.pointer; P.x = e.clientX; P.y = e.clientY; P.active = true; }, { passive: true });
const release = (e) => { if (e.pointerType !== 'mouse') state.pointer.active = false; };
window.addEventListener('pointerup', release, { passive: true });
window.addEventListener('pointercancel', release, { passive: true });
document.addEventListener('mouseleave', () => { state.pointer.active = false; });

window.addEventListener('click', (e) => {
  if (!stage || !state.opened) return;
  if (e.target.closest('a, button, .menu')) return;
  const p = frame.panel;
  const inside = e.clientX >= p.x && e.clientX <= p.x + p.w && e.clientY >= p.y && e.clientY <= p.y + p.h;
  if (!inside) return;
  if (stage.hero.overToggle(e.clientX, e.clientY)) setTheme(!night());
  else if (frame.A < 0.2) {
    stage.hero.shock(e.clientX, e.clientY);
    els.aura.classList.remove('is-pulse');
    void els.aura.offsetWidth;
    els.aura.classList.add('is-pulse');
  }
});

// menu
function setMenu(open) {
  els.menu.hidden = !open;
  els.menuButton.setAttribute('aria-expanded', String(open));
}
els.menuButton.addEventListener('click', (e) => { e.stopPropagation(); setMenu(els.menu.hidden); });
document.addEventListener('click', (e) => { if (!e.target.closest('[data-menu]')) setMenu(false); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

// in-page links
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a || a.getAttribute('href').startsWith('#work-')) return;
  const target = a.getAttribute('href') === '#top' ? 0 : $(a.getAttribute('href'));
  if (target === null) return;
  e.preventDefault();
  setMenu(false);
  if (lenis) lenis.scrollTo(target, { duration: 1.6 });
  else if (target === 0) window.scrollTo({ top: 0, behavior: 'smooth' });
  else target.scrollIntoView({ behavior: 'smooth' });
});

// project pages
const projects = createProjects({
  host: $('[data-project]'),
  windowRect: (id) => {
    const it = items.find((x) => x.id === id);
    if (!it || !it.live) return null;
    const r = it.win.getBoundingClientRect();
    return r.bottom > 0 && r.top < window.innerHeight ? r : null;
  },
  // while a project page covers the home page, the home page rests
  onToggle: (open) => { state.covered = open; if (lenis) { if (open) lenis.stop(); else lenis.start(); } },
});

// plain text blocks rise as they enter
const rise = new IntersectionObserver((entries) => {
  for (const en of entries) if (en.isIntersecting) { en.target.classList.add('is-in'); rise.unobserve(en.target); }
}, { rootMargin: '0px 0px -12% 0px' });
$$('.work__head > *, .card__meta, .grid__label, .reference, .about > *, .contact__panel > *').forEach((el) => { el.dataset.rise = ''; rise.observe(el); });

// glow study switch: the page's light and the 3D scene's edge light change together
const study = createStudy((g) => { paintChrome(); if (stage) stage.hero.setGlow(g.glow, g.glow2); });

// ---------- start ----------

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function boot() {
  measure();
  window.addEventListener('resize', measure);
  new ResizeObserver(() => measure()).observe(document.body);

  if (window.matchMedia('(pointer: fine)').matches) {
    lenis = new Lenis({ autoRaf: false, lerp: 0.11 });
    if (state.covered) lenis.stop();
  }

  let last = performance.now();
  const loop = (now) => {
    const gap = now - last;
    const dt = Math.min(gap / 1000, 0.05);
    last = now;
    if (lenis) lenis.raf(now);
    tick(dt);
    // A run of slow frames on a dense screen: draw fewer pixels instead of stuttering.
    if (stage && state.opened && state.draw && pixelRatio() > 1) {
      state.slow = gap > 26 && gap < 250 ? state.slow + 1 : Math.max(0, state.slow - 2);
      if (state.slow > 45) { state.dprCap = Math.max(1, pixelRatio() - 0.5); state.slow = 0; measure(); }
    }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);

  // If 3D is not ready in time, open anyway.
  wait(7000).then(() => { if (!state.ready) { state.load = { fonts: 1, code: 1, scene: 1, shots: 1 }; state.ready = true; if (!stage) root.classList.add('no-gl'); } });

  await Promise.race([Promise.all([document.fonts.load('560 20px Geist'), document.fonts.load('500 12px "Geist Mono"')]), wait(1800)]).catch(() => {});
  state.load.fonts = 1;

  try {
    const art = loadArt();
    const { createStage, HERO_FONTS } = await import('./gl/stage.js');
    state.load.code = 1;
    // the parts are painted with his textures and typefaces, so those come first
    const [assets] = await Promise.race([
      Promise.all([art, ...HERO_FONTS.map((font) => document.fonts.load(font))]),
      wait(4000).then(() => [{}]),
    ]).catch(() => [{}]);
    state.load.shots = 1;
    await wait(0);
    const made = createStage({ canvas: els.canvas, items, assets });
    made.setSize(state.W, state.H, pixelRatio(), state.full.w, state.full.w < state.full.h * 0.9);
    made.hero.setToggle(night());
    made.hero.setGlow(study.current().glow, study.current().glow2, true);
    tick(0);
    await made.warm(frame);
    state.load.scene = 1;
    stage = made;
    root.classList.remove('no-gl');
    root.classList.add('gl');
    if (state.opened) stage.hero.start();
  } catch (err) {
    console.warn('3D could not start, showing the flat version.', err);
    root.classList.add('no-gl');
    state.load = { fonts: 1, code: 1, scene: 1, shots: 1 };
  }
  state.ready = true;
}

window.__gs = { state, frame, tick, items, projects, get stage() { return stage; }, get lenis() { return lenis; } };
boot();
