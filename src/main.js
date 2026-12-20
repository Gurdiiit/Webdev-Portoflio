import './style.css';
import gsap from 'gsap';
import Lenis from 'lenis';
import { mountMini } from './sites/index.js';
import { img } from './sites/kit.js';
import { createProjects } from './pages.js';
import { createStudy } from './study.js';
import { createBrief } from './contact.js';
import { PROJECTS } from './projects.js';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const clamp01 = (t) => Math.min(1, Math.max(0, t));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, t) => { t = clamp01((t - a) / (b - a)); return t * t * (3 - 2 * t); };
const inOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

const root = document.documentElement;
const els = {
  canvas: $('#gl'),
  nav: $('[data-nav]'),
  hero: $('[data-hero]'),
  pin: $('[data-pin]'),
  panel: $('[data-panel]'),
  edge: $('[data-edge]'),
  edgeBar: $('[data-edge-bar]'),
  edgeHalo: $('[data-edge-halo]'),
  edgeTrack: $('[data-edge-track]'),
  beads: $$('[data-edge-bead]'),
  ticks: null,
  num: $('[data-loader-num]'),
  mark: $('[data-mark]'),
  lede: $('[data-lede]'),
  talk: $('[data-nav-talk]'),
  navGlow: $('[data-nav-glow]'),
  statement: $('[data-statement]'),
  foot: $('[data-foot]'),
  menu: $('[data-menu]'),
  menuButton: $('[data-menu-button]'),
  pglow: $('[data-pglow]'),
  cards: $$('.card'),
};

// a caption under each sorted board: which project the parts belong to. They hold while
// the boards rest between the sort and the gather, then leave with the gather.
const caps = PROJECTS.map((p, i) => {
  const el = document.createElement('p');
  el.className = 'board-cap';
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = `<span>${String(i + 1).padStart(2, '0')}</span><b>${p.name}</b>`;
  els.pin.append(el);
  return el;
});

// How far through the pinned hero each thing happens (0 = top, 1 = pin ends).
//   dock      the first screen docks: the name into the header's corner, the horizon into its edge
//   sort      the pile is sorted by project onto five boards
//   gather    the boards gather into a stack beside the statement
//   release   the boards leave for their cards
const BEAT = { dock: 0.26, sortFrom: 0.1, sortTo: 0.46, gatherFrom: 0.57, gatherTo: 0.8, say: 0.72, release: 0.83, bridge: 0.87 };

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
  W: 0, H: 0, CH: 0, mobile: false, touch: false, g: 24, navH: 76, footH: 60, pinLen: 0, maxY: 1,
  // where the pile lives: on the first screen, once docked, and beside the statement
  top: null, full: null, narrow: null,
  // the first screen: the big name, the words under it, and where the horizon rests
  mark: { big: 100, small: 20, y: 0, h: 0 }, ledeY: 0, restY: 0, restSag: 0,
  // the opening: the line bows into the horizon (open), the parts arrive (grow), the name rises (rise)
  open: 0, grow: 0, growing: false, rise: 0, edgeLoad: 1, pulse: 0,
  load: { fonts: 0, code: 0, scene: 0, shots: 0 }, shown: 0, ready: false, opened: false, startedAt: performance.now(),
  pointer: { x: -1e4, y: -1e4, active: false, inside: false },
  // the marks on the line, one pair for each section of the page
  ticks: [],
  glued: false,
  draw: true,
  dprCap: 2, slow: 0,
};
// Canvas pixels per CSS pixel: capped, and lowered again if frames run slow.
const pixelRatio = () => Math.min(window.devicePixelRatio || 1, state.mobile ? 1.5 : 2, state.dprCap);
const items = els.cards.map((card) => {
  const media = $('.card__media', card);
  return { el: card, media, win: $('[data-mini]', card), id: card.dataset.card, material: card.dataset.material, doc: { x: 0, y: 0, w: 1, h: 1 }, live: false, mini: null };
});
const frame = { panel: { x: 0, y: 0, w: 1, h: 1 }, horizon: { on: false }, A: 0, N: 0, R: 0, dock: 0, open: 0, tiles: [], cards: [], pointer: state.pointer };
let stage = null;
let lenis = null;

// ---------- browser chrome ----------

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

// ---------- layout ----------

// Two rulers the browser keeps still. On a phone the address bar slides away as the page
// scrolls, and the window's height changes with it. The page is laid out to the small
// height (bar showing) and the canvas covers the large one (bar gone), so neither has to
// be measured again in the middle of a scroll.
const ruler = (unit) => {
  const el = document.createElement('i');
  el.style.cssText = `position:fixed;left:0;top:0;width:0;height:100${unit};visibility:hidden;pointer-events:none`;
  document.body.appendChild(el);
  return el;
};
const rulers = window.CSS && CSS.supports('height', '100svh') ? { small: ruler('svh'), large: ruler('lvh') } : null;
const coarse = window.matchMedia('(pointer: coarse)');

const sized = { W: 0, H: 0, CH: 0, dpr: 0 };
function sizeStage() {
  if (!stage) return;
  const dpr = pixelRatio();
  if (sized.W === state.W && sized.H === state.H && sized.CH === state.CH && sized.dpr === dpr) return;
  Object.assign(sized, { W: state.W, H: state.H, CH: state.CH, dpr });
  stage.setSize(state.W, state.CH, dpr, state.full.w, state.full.w < state.full.h * 0.9, state.H, state.mobile);
}

// Where each card sits in the document, and how the first screen is laid out. Cheap, and
// safe to run whenever the page reflows.
function place() {
  const sy = window.scrollY;
  const { W, H, g, navH, footH, mobile } = state;
  state.statementTop = mobile ? els.statement.getBoundingClientRect().top + sy - (H + state.pinLen) : 0;
  state.maxY = Math.max(1, document.documentElement.scrollHeight - (state.touch ? state.CH : H));
  for (const it of items) {
    const r = it.media.getBoundingClientRect();
    it.doc = { x: r.left, y: r.top + sy, w: r.width, h: r.height };
    it.radius = parseFloat(getComputedStyle(it.media).borderRadius) || 24;
    it.iw = it.win.offsetWidth; it.ih = it.win.offsetHeight;
  }

  // The first screen is stacked up from the bottom: the cue, the words, the big name.
  // The horizon rests just over the name, so the name reads against the dark under it,
  // and the pile floats above.
  const M = state.mark;
  M.big = parseFloat(getComputedStyle(els.mark).fontSize) || 100;
  M.small = mobile ? 17 : 20;
  M.h = els.mark.offsetHeight;
  const gap = mobile ? 14 : 22;
  M.y = H - footH - (mobile ? 8 : 16) - els.lede.offsetHeight - gap - M.h;
  state.ledeY = M.y + M.h + gap;
  state.restY = M.y - M.h * (mobile ? 0.02 : 0.1);
  state.restSag = H * (mobile ? 0.04 : 0.115);
  const x = mobile ? g : Math.round(W * 0.2);
  // the pile dips a little below the horizon; on a short window it stops at the line, so it stays clear of the name
  const dip = mobile ? 0.04 : 0.08 * clamp01((H - 620) / 280);
  state.top = { x, y: navH, w: W - g - x, h: state.restY + H * dip - navH };

  // The marks on the line: where each section begins, as a place on the measure.
  const at = ['#work', '#about', '#parts', '#contact']
    .map((id) => (($(id) ? $(id).getBoundingClientRect().top : 1e9) + sy - navH) / state.maxY)
    .filter((f) => f > 0.03 && f < 0.97);
  if (!els.ticks) {
    els.ticks = document.createElement('i');
    els.ticks.className = 'edge__ticks';
    els.edge.insertBefore(els.ticks, els.edgeHalo);
  }
  if (at.length !== state.ticks.length) {
    els.ticks.textContent = '';
    state.ticks = at.map(() => {
      const pair = [0, 1].map(() => { const el = document.createElement('i'); el.className = 'edge__tick'; els.ticks.appendChild(el); return el; });
      return { a: pair[0], b: pair[1], at: 0, lit: false };
    });
  }
  state.ticks.forEach((tk, i) => {
    tk.at = at[i];
    const x = (lerp(0.012, 0.5 - g / W, at[i]) * W).toFixed(1);
    tk.a.style.transform = `translate3d(-${x}px, 0, 0)`;
    tk.b.style.transform = `translate3d(${x}px, 0, 0)`;
  });
}

function measure() {
  const touch = coarse.matches;
  const W = document.documentElement.clientWidth || window.innerWidth;
  const H = Math.round((touch && rulers && rulers.small.offsetHeight) || window.innerHeight);
  const CH = Math.round((touch && rulers && rulers.large.offsetHeight) || H);
  if (W !== state.W || H !== state.H || CH !== state.CH) {
    const mobile = W < 760;
    const g = mobile ? 12 : 24, navH = mobile ? 58 : 76, footH = mobile ? 48 : 60;
    Object.assign(state, { W, H, CH, mobile, touch, g, navH, footH, pinLen: Math.round(H * (mobile ? 2.3 : 2.9)) });
    root.style.setProperty('--vh', `${H}px`);
    root.style.setProperty('--foot', `${footH}px`);
    els.canvas.style.height = `${CH}px`;
    els.hero.style.height = `${H + state.pinLen}px`;

    const full = { x: g, y: navH, w: W - 2 * g, h: H - navH - footH };
    state.full = full;
    const left = Math.round(W * 0.47);
    state.narrow = mobile ? { ...full } : { x: left, y: navH, w: W - g - left, h: full.h };
    // on a phone the statement follows the hero as its own block instead of sharing the pin
    if (mobile && els.statement.parentNode !== els.hero.parentNode) els.hero.after(els.statement);
    if (!mobile && els.statement.parentNode !== els.pin) els.pin.insertBefore(els.statement, els.foot);
    if (!mobile) {
      // beside the statement the stack keeps to a box of browser proportions
      const h = Math.min(full.h, Math.round(state.narrow.w * 0.76));
      state.narrow.y = navH + (full.h - h) / 2;
      state.narrow.h = h;
    }
  }
  place();
  sizeStage();
}

// ---------- per frame ----------

// Style writes are skipped when the value has not changed since the last frame.
const applied = new Map();
function put(el, prop, value) {
  let seen = applied.get(el);
  if (!seen) applied.set(el, (seen = {}));
  if (seen[prop] === value) return;
  seen[prop] = value;
  if (prop.startsWith('--')) el.style.setProperty(prop, value);
  else el.style[prop] = value;
}
const px = (n) => `${n.toFixed(2)}px`;

function tick(dt) {
  const { W, H, g, navH, pinLen, top, full, narrow, mobile } = state;
  const y = window.scrollY;
  const s = y / pinLen;
  const sc = clamp01(s);
  const pinY = y > pinLen ? pinLen - y : 0;

  // A phone scrolls the page on its own thread, between the frames drawn here. While the
  // hero is pinned the canvas is pinned with it. Once the page moves, the canvas rides in
  // the page, so what was last drawn stays exactly on the cards until the next frame.
  const glued = !lenis && stage && y >= pinLen;
  if (glued !== state.glued) { state.glued = glued; els.canvas.classList.toggle('is-glued', glued); }
  if (glued) els.canvas.style.transform = `translate3d(0, ${y}px, 0)`;
  else if (els.canvas.style.transform) els.canvas.style.transform = '';

  // loading
  if (!state.opened) {
    const L = state.load;
    const target = L.fonts * 0.1 + L.code * 0.3 + L.scene * 0.35 + L.shots * 0.25;
    const cap = (performance.now() - state.startedAt) / 900;
    state.shown = Math.min(cap, state.shown + (target - state.shown) * (1 - Math.exp(-dt * 9)));
    if (target >= 1 && state.shown > 0.96) state.shown = 1;
    const n = String(Math.round(state.shown * 100)).padStart(3, '0');
    if (els.num.textContent !== n) els.num.textContent = n;
    if (state.ready && state.shown >= 1) openTop();
  }
  if (state.growing) state.grow = Math.min(1, state.grow + dt / 0.9);
  state.pulse *= Math.exp(-dt * 3.5);

  // the moves of the hero's scroll
  const dockRaw = clamp01(sc / BEAT.dock);
  const dockEase = dockRaw * dockRaw * (3 - 2 * dockRaw);
  const d = inOut(dockEase);
  const N = smooth(BEAT.gatherFrom, BEAT.gatherTo, sc);
  const o = state.open, rise = state.rise;
  const page = clamp01(y / state.maxY);

  // where the pile lives: above the horizon, then the whole stage, then beside the statement
  const p = frame.panel;
  p.x = lerp(lerp(top.x, full.x, d), narrow.x, N);
  p.y = lerp(lerp(top.y, full.y, d), narrow.y, N);
  p.w = lerp(lerp(top.w, full.w, d), narrow.w, N);
  p.h = lerp(lerp(top.h, full.h, d), narrow.h, N);
  if (!stage) {
    put(els.panel, '--px', px(p.x)); put(els.panel, '--py', px(p.y));
    put(els.panel, '--pw', px(p.w)); put(els.panel, '--ph', px(p.h));
  }
  p.y += pinY;

  // ----- the line -----
  // It is a measure with a point of light at each end. The two points start together in
  // the middle and travel apart: for the loading, and again for the place in the page.
  // In between it opens into the horizon, whose ends run off the screen.
  const maxHalf = 0.5 - g / W;
  const half = lerp(lerp(lerp(0.012, maxHalf, state.shown), 0.62, o), lerp(0.012, maxHalf, page), d);
  const ly = lerp(lerp(H * 0.5, state.restY, o), navH, d);
  const tip = lerp(1 - smooth(0, 0.6, o), 1, smooth(0.15, 0.85, d));
  // as the header's edge it gains light down the page, and flares a little at the very end
  const end = smooth(0.95, 1, page);
  const lineO = lerp(1, lerp(0.8, 1, page), d);
  const haloO = Math.min(1, 0.8 * lerp(1, lerp(0.6, 1.25, page) + end * 0.4, d));
  const glowO = lerp(0.24, 0.55, page) + end * 0.2;
  // The 3D layer draws the line while it is the horizon. The flat one here draws it while
  // the page loads and once it has landed on the header; they cross over where they meet.
  const landed = smooth(0.72, 1, dockRaw);
  const flat = stage ? Math.max(state.edgeLoad, landed) : 1;
  put(els.edge, 'transform', `translate3d(0, ${(ly - navH).toFixed(2)}px, 0)`);
  put(els.edgeBar, 'transform', `scaleX(${(half * 2).toFixed(4)})`);
  put(els.edgeHalo, 'transform', `scaleX(${(half * 2).toFixed(4)})`);
  put(els.edgeBar, 'opacity', (lineO * flat).toFixed(3));
  put(els.edgeHalo, 'opacity', (haloO * flat).toFixed(3));
  const beadO = (tip * lineO * flat).toFixed(3);
  put(els.beads[0], 'transform', `translate3d(${(-half * W).toFixed(2)}px, 0, 0)`);
  put(els.beads[1], 'transform', `translate3d(${(half * W).toFixed(2)}px, 0, 0)`);
  put(els.beads[0], 'opacity', beadO); put(els.beads[1], 'opacity', beadO);
  put(els.edgeTrack, 'opacity', (flat * Math.max(1 - o, d)).toFixed(3));
  put(els.ticks, 'opacity', (flat * d).toFixed(3));
  for (const tk of state.ticks) {
    const lit = page >= tk.at;
    if (lit !== tk.lit) { tk.lit = lit; tk.a.classList.toggle('is-lit', lit); tk.b.classList.toggle('is-lit', lit); }
  }
  const glowW = half * 2 * W * 1.25 + 80;
  put(els.navGlow, 'transform', `scale(${(glowW / 100).toFixed(3)}, 0.96)`);
  put(els.navGlow, 'opacity', (landed * glowO).toFixed(3));

  const hz = frame.horizon;
  hz.on = !!stage && o > 0 && dockRaw < 1;
  if (hz.on) {
    hz.y = ly; hz.half = half; hz.tip = tip;
    hz.sag = state.restSag * o * (1 - d);
    hz.line = lineO * (1 - landed);
    hz.halo = haloO * (1 - landed);
    // The light behind the horizon lies low along it, so it reads as the horizon's and not
    // as a glow from the parts. Docking squeezes it flat into the glow inside the header,
    // dimming all the way, so nothing steps where the two meet.
    hz.bw = lerp(W * (mobile ? 1.7 : 1.15), glowW, d);
    hz.bh = lerp(H * (mobile ? 0.34 : 0.4), 96, d);
    hz.by = lerp(H * 0.02, 0, d);
    const idle = 0.8 * (1 + 0.07 * Math.sin(performance.now() / 1430)) + state.pulse * 0.2;
    hz.bloom = lerp(idle, glowO, dockEase) * o * (1 - landed);
    hz.shade = o * (1 - d);
    hz.shadeTo = H * 0.34;
  }

  // ----- the first screen docks into the header -----
  const M = state.mark;
  // the name shrinks first and then rides up the edge, so it never crosses the pile
  const shrink = smooth(0, mobile ? 0.3 : 0.62, dockRaw);
  const ms = lerp(1, M.small / M.big, shrink);
  // (on a phone the pile fills the width: there the name is small before it leaves, goes up
  // ahead of the boards, and thins out for the moment it passes the parts)
  const up = mobile ? smooth(0.12, 0.62, dockRaw) : d;
  const my = lerp(M.y, (navH - M.small * 0.92) / 2, up) + (1 - rise) * 40;
  const pass = mobile ? smooth(0.2, 0.32, dockRaw) * (1 - smooth(0.44, 0.56, dockRaw)) : 0;
  put(els.mark, 'transform', `translate3d(${g}px, ${my.toFixed(2)}px, 0) scale(${ms.toFixed(5)})`);
  put(els.mark, 'opacity', (rise * (1 - 0.72 * pass)).toFixed(3));
  put(els.mark, 'letterSpacing', `${lerp(-0.05, -0.01, shrink).toFixed(3)}em`);
  const ledeO = rise * (1 - smooth(0, 0.4, d));
  put(els.lede, 'transform', `translate3d(0, ${(state.ledeY - d * 60 + (1 - rise) * 40).toFixed(2)}px, 0)`);
  put(els.lede, 'opacity', ledeO.toFixed(3));
  put(els.lede, 'visibility', ledeO < 0.02 ? 'hidden' : 'visible');
  // the bar of glass arrives with the line, not before it
  put(els.nav, '--bar', smooth(0.5, 1, dockRaw).toFixed(3));
  // the lime button moves from under the name into the header
  const talkO = smooth(0.5, 1, d);
  put(els.talk, 'opacity', talkO.toFixed(3));
  put(els.talk, 'visibility', talkO < 0.02 ? 'hidden' : 'visible');

  const said = mobile ? y > pinLen + state.statementTop - H * 0.82 : s > BEAT.say;
  els.statement.classList.toggle('is-on', state.opened && said);
  els.foot.classList.toggle('is-away', s > 0.03);

  const P = state.pointer;
  // only a mouse pushes the pile: a thumb on the glass is scrolling, and a tap still sends a shock
  P.inside = P.active && !!P.mouse && P.x >= p.x && P.x <= p.x + p.w && P.y >= p.y && P.y <= p.y + p.h;
  // the pool of light trails the pointer a little
  if (P.mouse && P.active) {
    const k = 1 - Math.exp(-dt * 7);
    P.gx = P.gx === undefined ? P.x : P.gx + (P.x - P.gx) * k;
    P.gy = P.gy === undefined ? P.y : P.gy + (P.y - P.gy) * k;
    els.pglow.style.setProperty('--gx', `${P.gx.toFixed(1)}px`);
    els.pglow.style.setProperty('--gy', `${P.gy.toFixed(1)}px`);
  }
  // it waits until the first screen has docked: up there the line is the only thing that glows
  if (!!(P.mouse && P.active && state.opened && d >= 1) !== state.pglowOn) { state.pglowOn = !state.pglowOn; els.pglow.classList.toggle('is-on', state.pglowOn); }

  frame.A = clamp01((sc - BEAT.sortFrom) / (BEAT.sortTo - BEAT.sortFrom));
  frame.N = N;
  frame.R = clamp01((s - BEAT.release) / (1 - BEAT.release));
  frame.dock = d;
  frame.open = state.grow;
  const leave = BEAT.bridge * pinLen, gone = pinLen + H;
  for (let i = 0; i < items.length; i++) {
    const dd = items[i].doc;
    const c = frame.cards[i] || (frame.cards[i] = {});
    const it = items[i];
    c.x = dd.x; c.y = dd.y - y; c.w = dd.w; c.h = dd.h; c.radius = it.radius; c.iw = it.iw; c.ih = it.ih;
    if (stage) {
      // A board from the hero lands on every card. The first row's fly straight from the
      // stack; the rest wait until the hero has left and come in from the side.
      const y1 = dd.y + dd.h / 2 - H * 0.58;
      const from = Math.max(y1 - H * 0.95, gone);
      c.late = y1 - from >= H * 0.5;
      const y0 = c.late ? from : leave;
      const mid = dd.x + dd.w / 2;
      c.side = Math.abs(mid - W / 2) < W * 0.08 ? (i % 2 ? 1 : -1) : (mid < W / 2 ? -1 : 1);
      c.t = clamp01((y - y0) / Math.max(1, y1 - y0));
      frame.tiles[i] = c;
    }
    if (!it.mini && c.y < H * 2.2) it.mini = mountMini(it.win, it.id);
  }

  if (stage) stage.frame(dt, frame, state.draw && !state.covered);

  // the board captions, read from where the 3D layer drew each board
  const capO = stage ? smooth(0.82, 1, frame.A) * (1 - smooth(0, 0.18, N)) : 0;
  for (let i = 0; i < caps.length; i++) {
    const m = stage && stage.hero.marks[i];
    const on = capO > 0.01 && m && m.w > 40;
    put(caps[i], 'opacity', on ? capO.toFixed(3) : '0');
    if (on) {
      put(caps[i], 'transform', `translate3d(${m.x.toFixed(1)}px, ${(m.y + 8 - pinY).toFixed(1)}px, 0) translateX(-50%) translateY(${((1 - capO) * 8).toFixed(2)}px)`);
      put(caps[i], 'width', px(m.w));
    }
  }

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

// The page is loaded: the measure is full. It opens into the horizon, the parts arrive
// over it, and the name rises with its words.
function openTop() {
  if (state.opened) return;
  state.opened = true;
  document.body.classList.add('is-opening');
  const tl = gsap.timeline();
  if (stage) tl.to(state, { edgeLoad: 0, duration: 0.3, ease: 'none' }, 0);
  tl.to(state, { open: 1, duration: 1.3, ease: 'power3.inOut' }, 0)
    .add(() => { state.growing = true; if (stage) stage.hero.start(); }, 0.2)
    .to(state, { rise: 1, duration: 1.05, ease: 'power3.out' }, 0.5)
    .add(() => {
      document.body.classList.remove('is-loading');
      document.body.classList.add('is-open');
    }, 1.0);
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
  const flip = stage.hero.overToggle(e.clientX, e.clientY);
  if (flip) stage.hero.setToggle(!stage.hero.toggled);
  else if (frame.A < 0.2) stage.hero.shock(e.clientX, e.clientY);
  // the light answers a press
  if (flip || frame.A < 0.2) state.pulse = 1;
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

// Over a work card, "Open project" rides along with the pointer.
const chip = document.createElement('span');
chip.className = 'chip';
chip.setAttribute('aria-hidden', 'true');
chip.textContent = 'Open project';
document.body.append(chip);
for (const it of items) {
  it.media.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    chip.style.setProperty('--cx', `${e.clientX}px`);
    chip.style.setProperty('--cy', `${e.clientY}px`);
    chip.classList.toggle('is-on', it.live);
  });
  it.media.addEventListener('pointerleave', () => chip.classList.remove('is-on'));
}

// plain text blocks rise as they enter
const rise = new IntersectionObserver((entries) => {
  for (const en of entries) if (en.isIntersecting) { en.target.classList.add('is-in'); rise.unobserve(en.target); }
}, { rootMargin: '0px 0px -12% 0px' });
$$('.work__head > *, .card__meta, .grid__label, .reference, .about > *, .parts__head > *, .parts__row, .contact__intro, .brief').forEach((el) => { el.dataset.rise = ''; rise.observe(el); });

// one lime thing per screen: while the contact section shows its own button, the header's goes quiet
new IntersectionObserver(([en]) => root.classList.toggle('is-at-contact', en.isIntersecting), { threshold: 0.25 }).observe($('#contact'));

// accent study switch: the one colour on the page, worn live so it can be judged in place
createStudy();
createBrief($('[data-brief]'));
paintChrome();

// ---------- start ----------

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function boot() {
  measure();
  window.addEventListener('resize', measure);
  window.addEventListener('orientationchange', () => setTimeout(measure, 250));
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
      if (state.slow > 45) { state.dprCap = Math.max(1, pixelRatio() - 0.5); state.slow = 0; sizeStage(); }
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
    made.setSize(state.W, state.CH, pixelRatio(), state.full.w, state.full.w < state.full.h * 0.9, state.H, state.mobile);
    Object.assign(sized, { W: state.W, H: state.H, CH: state.CH, dpr: pixelRatio() });
    made.hero.setToggle(true);
    tick(0);
    await made.warm(frame);
    state.load.scene = 1;
    stage = made;
    root.classList.remove('no-gl');
    root.classList.add('gl');
    if (state.opened) { stage.hero.start(); gsap.to(state, { edgeLoad: 0, duration: 0.3, ease: 'none' }); }
  } catch (err) {
    console.warn('3D could not start, showing the flat version.', err);
    root.classList.add('no-gl');
    state.load = { fonts: 1, code: 1, scene: 1, shots: 1 };
  }
  state.ready = true;
}

window.__gs = { state, frame, tick, items, projects, get stage() { return stage; }, get lenis() { return lenis; } };
boot();
