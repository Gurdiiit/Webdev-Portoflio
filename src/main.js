import './style.css';
import gsap from 'gsap';
import Lenis from 'lenis';
import { mountMini } from './sites/index.js';
import { img } from './sites/kit.js';
import { createProjects } from './pages.js';
import { createStudy } from './study.js';
import { createBrief } from './contact.js';
import { light } from './light.js';
import { createTalk } from './talk-button.js';
import { createPress } from './press.js';
import { PROJECTS } from './projects.js';
import khadiTile from './pages/img/khadi-tile.webp?url';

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
  edge: $('[data-edge]'),
  edgeBar: $('[data-edge-bar]'),
  edgeHalo: $('[data-edge-halo]'),
  edgeTrack: $('[data-edge-track]'),
  beads: $$('[data-edge-bead]'),
  ticks: null,
  num: $('[data-loader-num]'),
  mark: $('[data-mark]'),
  lede: $('[data-lede]'),
  sky: $('[data-sky]'),
  skyCap: $('[data-sky-cap]'),
  flats: $$('.flat'),
  blank: $('[data-blank]'),
  navGlow: $('[data-nav-glow]'),
  statement: $('[data-statement]'),
  tiles: $('[data-tiles]'),
  head: $('[data-tiles-head]'),
  foot: $('[data-foot]'),
  menu: $('[data-menu]'),
  menuButton: $('[data-menu-button]'),
  pglow: $('[data-pglow]'),
  cards: $$('.card'),
};

// a caption under each board: which project the parts belong to. They hold while the
// boards rest, then leave as the boards gather.
const caps = PROJECTS.map((p, i) => {
  const el = document.createElement('p');
  el.className = 'board-cap';
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = `<span>${String(i + 1).padStart(2, '0')}</span><b>${p.name}</b>`;
  els.pin.append(el);
  return el;
});

// What the button on the first screen is made of, and whose it is, in the order it turns.
const FACES = [
  ['Stitched cloth', 'Khadi India'],
  ['Banana leaf', 'Tanjore'],
  ['Brushed gold', 'Shiva Opticals'],
  ['Construction red', 'Chothu Ram Sant Ram'],
  ['Walnut and resin', 'Woodizm Studio'],
];
const HOLD = 3.6; // seconds each face stays up before the button turns over

// How far through the pinned hero each thing happens (0 = top, 1 = pin ends).
//   dock      the first screen docks: the horizon into the header's edge, the name after it
//   sort      boards swing out of the line as it rises, and their parts push up out of them
//   (rest)    the boards rest with their captions and answer the pointer
//   gather    the boards gather into a stack beside the statement
//   release   the stack drops toward the cards
const BEAT = { dock: 0.3, sortFrom: 0.09, sortTo: 0.44, gatherFrom: 0.58, gatherTo: 0.8, say: 0.72, release: 0.86 };
// In the other opening (see gl/group.js) the parts take a little longer to sort themselves out.
if (__GROUP__) Object.assign(BEAT, { dock: 0.27, sortFrom: 0.1, sortTo: 0.47, gatherFrom: 0.6 });

// A phone has one column, so nothing can wait beside the boards: they go straight on to the
// work, whose heading comes up over them while they rest and whose first tile is right under
// it. Counted in screens of scroll; the hero is pinned for exactly as long as this needs, so
// there is never a screen with nothing on it.
//   head      the heading of the work comes up
//   fly       the boards leave for their tiles (gl/hero.js has the flight)
const PHONE = { dock: 0.6, sortFrom: 0.2, sortTo: 0.96, head: 0.62, fly: 1.1, pin: 1.26 };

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
  W: 0, H: 0, CH: 0, mobile: false, shared: false, touch: false, g: 24, navH: 76, footH: 60, pinLen: 0, maxY: 1,
  beat: BEAT,
  // phones: the boards have been sent to their tiles
  handed: false, capO: 0,
  // where the boards live: the whole stage, then beside the statement
  full: null, narrow: null,
  // the first screen: the button in the sky, the big name, the words under it, the horizon
  sky: { x: 0, y: 0, w: 0, h: 0 }, mark: { big: 100, small: 20, x: 0, y: 0, em: 5, lead: 0 }, ledeY: 0, restY: 0, restSag: 0,
  // the opening, in order: the line bows into the horizon (open), the button comes up from
  // behind it (moon), the light reaches it (lit), falls over the name (name), then the
  // words (words) and the caption (cap)
  open: 0, moon: 0, grow: 0, lit: 0, name: 0, words: 0, cap: 0, edgeLoad: 1, pulse: 0,
  face: 0, idle: 0, holdFace: false,
  // the blank button at the contact form: where it sits in the page, and how far up it is
  blank: { x: 0, y: 0, w: 0, h: 0, rise: 0, called: false },
  load: { fonts: 0, code: 0, scene: 0, shots: 0 }, shown: 0, ready: false, opened: false, startedAt: performance.now(),
  pointer: { x: -1e4, y: -1e4, active: false, inside: false },
  // the marks on the line, one pair for each section of the page
  ticks: [],
  glued: false,
  draw: true, drawn: true,
  dprCap: 2, slow: 0,
};
// Canvas pixels per CSS pixel: capped, and lowered again if frames run slow.
const pixelRatio = () => Math.min(window.devicePixelRatio || 1, state.mobile ? 1.5 : 2, state.dprCap);
const items = els.cards.map((card) => {
  const media = $('.card__media', card);
  return { el: card, media, win: $('[data-mini]', card), id: card.dataset.card, material: card.dataset.material, doc: { x: 0, y: 0, w: 1, h: 1 }, live: false, mini: null };
});
const frame = { panel: { x: 0, y: 0, w: 1, h: 1 }, horizon: { on: false }, lineY: 0, sky: { x: 0, y: 0, w: 1 }, blank: { on: false }, A: 0, N: 0, R: 0, dock: 0, rise: 0, grow: 0, lit: 0, tiles: [], pointer: state.pointer };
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
  stage.setSize(state.W, state.CH, dpr, state.full.w, isTall(), state.H, state.mobile);
}
// whether the boards stand in a tall group, two and two and one, or lie in a wide one
const isTall = () => (state.mobile ? state.W < state.H : state.full.w < state.full.h * 0.9);

// Where each card sits in the document, and how the first screen is laid out. Cheap, and
// safe to run whenever the page reflows.
function place() {
  const sy = window.scrollY;
  const { W, H, g, e, navH, mobile } = state;
  // On a phone the work starts under its own heading, inside the screen the boards rest on.
  if (state.shared) {
    const top = Math.round(els.head.offsetTop + els.head.offsetHeight + 26);
    root.style.setProperty('--tiles', `${top}px`);
    // the room for the boards, less a line under them for the last caption
    state.full = state.narrow = { x: g, y: top, w: W - 2 * g, h: H - top - 34 };
  }
  state.maxY = Math.max(1, document.documentElement.scrollHeight - (state.touch ? state.CH : H));
  for (const it of items) {
    const r = it.media.getBoundingClientRect();
    it.doc = { x: r.left, y: r.top + sy, w: r.width, h: r.height };
    it.radius = parseFloat(getComputedStyle(it.media).borderRadius) || 24;
    it.iw = it.win.offsetWidth; it.ih = it.win.offsetHeight;
  }

  // The first screen, from the top: the button alone in the sky, the horizon, the name as
  // wide as the page, and one row of words along the bottom.
  const M = state.mark, sky = state.sky;
  state.restY = Math.round(H * (mobile ? 0.5 : 0.56));
  state.restSag = H * (mobile ? 0.026 : 0.045);
  state.ledeY = H - (mobile ? 22 : 30) - els.lede.offsetHeight;
  put(els.lede, 'top', px(state.ledeY));
  const under = state.restY + H * (mobile ? 0.03 : 0.022);
  const room = state.ledeY - under - (mobile ? 22 : 14);
  M.small = 17;
  M.big = Math.max(M.small, Math.min((W - 2 * e) / M.em, room / 0.92));
  M.x = (W - M.em * M.big) / 2 - M.lead * M.big;
  M.y = under + (mobile ? 0 : (room - M.big * 0.92) / 2);
  put(els.mark, 'fontSize', px(M.big));
  const air = state.restY - navH;
  sky.w = Math.min(mobile ? W * 0.76 : Math.min(620, Math.max(360, W * 0.37)), (air * 0.44) / 0.32);
  sky.h = stage ? stage.hero.faceHeight(sky.w) : sky.w * 0.31;
  sky.x = W / 2;
  sky.y = navH + air * (mobile ? 0.5 : 0.46);
  put(els.sky, 'transform', `translate3d(${(sky.x - sky.w / 2).toFixed(1)}px, ${(sky.y - sky.h / 2).toFixed(1)}px, 0)`);
  put(els.sky, 'width', px(sky.w)); put(els.sky, 'height', px(sky.h));

  // the loose group has the whole sky to itself
  if (__GROUP__) state.top = { x: g, y: navH, w: W - 2 * g, h: air };

  // on a phone held sideways there is no room for the caption between button and horizon
  state.capRoom = sky.y + sky.h / 2 + (mobile ? 22 : 34) + 30 < state.restY;

  // where the blank button waits over the contact form
  if (els.blank) {
    const r = els.blank.getBoundingClientRect();
    Object.assign(state.blank, { x: r.left + r.width / 2, y: r.top + sy + r.height / 2, w: r.width, h: r.height });
  }

  // The marks on the line: where each section begins, as a place on the measure.
  const at = ['#work', '#about', '#parts', '#contact']
    .map((id) => (id === '#work' && state.shared ? state.pinLen : ($(id) ? $(id).getBoundingClientRect().top : 1e9) + sy - navH) / state.maxY)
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
  talk.update();
}

// The name is set as wide as the page, from the first stroke of its first letter to the
// last of its last, so its edges line up with the words below. Both are read once for each
// typeface it is shown in: how wide the drawn letters are, and the bare space before them,
// per unit of type size.
function fitName() {
  const css = getComputedStyle(els.mark), size = 200;
  const pen = document.createElement('canvas').getContext('2d');
  pen.font = `${css.fontWeight} ${size}px ${css.fontFamily}`;
  const name = els.mark.textContent.trim(), ink = pen.measureText(name);
  const tight = -0.05 * (name.length - 1); // the letter spacing it opens with, see frame()
  state.mark.lead = -ink.actualBoundingBoxLeft / size;
  state.mark.em = Math.max(1, (ink.actualBoundingBoxRight + ink.actualBoundingBoxLeft) / size + tight);
}

function measure() {
  const touch = coarse.matches;
  const W = document.documentElement.clientWidth || window.innerWidth;
  const H = Math.round((touch && rulers && rulers.small.offsetHeight) || window.innerHeight);
  const CH = Math.round((touch && rulers && rulers.large.offsetHeight) || H);
  if (W !== state.W || H !== state.H || CH !== state.CH) {
    const mobile = W < 760;
    // how far everything keeps from the side of the screen (--g and --e in style.css)
    const g = mobile ? Math.round(Math.min(20, Math.max(16, W * 0.0465))) : 24, e = g, navH = mobile ? 58 : 76, footH = mobile ? 0 : 60;
    // how long the hero is pinned, in screens. Without its 3D layer it only has to dock.
    const flat = root.classList.contains('no-gl');
    const pin = mobile ? (flat ? PHONE.dock : PHONE.pin) : (flat ? 1 : 2.7 + (__GROUP__ ? 0.15 : 0));
    const beat = mobile ? Object.fromEntries(Object.entries(PHONE).map(([k, v]) => [k, v / pin])) : BEAT;
    if (mobile && flat) Object.assign(beat, { head: 0.42, fly: 0.5 });
    // Held sideways there is no room for the heading and the boards on one screen: the
    // heading stays with its section, and the boards ride up with the hero and drop on the way.
    const shared = mobile && H > W;
    if (mobile && !shared) beat.fly = 1.28;
    Object.assign(state, { W, H, CH, mobile, shared, touch, g, e, navH, footH, beat, pinLen: Math.round(H * pin) });
    root.classList.toggle('is-touch', touch);
    root.classList.toggle('is-phone', shared);
    root.classList.toggle('is-short', shared && H < 640);
    if (!mobile) { state.handed = false; root.classList.remove('is-handed'); }
    root.style.setProperty('--vh', `${H}px`);
    root.style.setProperty('--foot', `${footH}px`);
    els.canvas.style.height = `${CH}px`;
    els.hero.style.height = `${H + state.pinLen}px`;

    const full = { x: g, y: navH, w: W - 2 * g, h: H - navH - footH };
    state.full = full;
    const left = Math.round(W * 0.47);
    state.narrow = mobile ? { ...full } : { x: left, y: navH, w: W - g - left, h: full.h };
    // on a phone the heading of the work shares the hero's screen with the resting boards
    if (shared && els.head.parentNode !== els.pin) els.pin.append(els.head);
    if (!shared && els.head.parentNode === els.pin) els.tiles.prepend(els.head);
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
  const { W, H, g, navH, pinLen, full, narrow, mobile, beat } = state;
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
  state.pulse *= Math.exp(-dt * 3.5);

  // the moves of the hero's scroll
  const dockRaw = clamp01(sc / beat.dock);
  const dockEase = dockRaw * dockRaw * (3 - 2 * dockRaw);
  const d = inOut(dockEase);
  const N = mobile ? 0 : smooth(beat.gatherFrom, beat.gatherTo, sc);
  const o = state.open;
  const page = clamp01(y / state.maxY);

  // where the boards live: the whole stage, then beside the statement
  const p = frame.panel;
  p.x = lerp(full.x, narrow.x, N);
  p.y = lerp(full.y, narrow.y, N) + pinY;
  p.w = lerp(full.w, narrow.w, N);
  p.h = lerp(full.h, narrow.h, N);
  if (__GROUP__ && d < 1) {
    const top = state.top;
    p.x = lerp(top.x, full.x, d); p.y = lerp(top.y, full.y, d);
    p.w = lerp(top.w, full.w, d); p.h = lerp(top.h, full.h, d);
  }

  // ----- the line -----
  // It is a measure with a point of light at each end. The two points start together in
  // the middle and travel apart: for the loading, and again for the place in the page.
  // In between it opens into the horizon, whose ends run off the screen.
  const maxHalf = 0.5 - g / W;
  const half = lerp(lerp(lerp(0.012, maxHalf, state.shown), 0.62, o), lerp(0.012, maxHalf, page), d);
  const ly = lerp(lerp(H * 0.5, state.restY, o), navH, d);
  frame.lineY = ly;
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
    // as a glow from the button. Docking squeezes it flat into the glow inside the header,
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
  // the name closes up toward the left first, clear of the boards, then follows the line up
  const shrink = smooth(0, 0.42, dockRaw);
  const up = smooth(0.24, 0.94, dockRaw);
  const ms = lerp(1, M.small / M.big, shrink);
  const mx = lerp(M.x, state.e, shrink);
  const my = lerp(M.y, (navH - M.small * 0.92) / 2, up);
  put(els.mark, 'transform', `translate3d(${mx.toFixed(2)}px, ${my.toFixed(2)}px, 0) scale(${ms.toFixed(5)})`);
  put(els.mark, 'letterSpacing', `${lerp(-0.05, -0.01, shrink).toFixed(3)}em`);
  // it is lit from the line above it: the light falls down over it as the page opens, and
  // evens out once it is a small name in the header
  put(els.mark, '--lit', state.name.toFixed(3));
  put(els.mark, '--even', shrink.toFixed(3));
  // a phone has no clear side for it to climb, so it goes dark on the way past the boards
  put(els.mark, 'opacity', mobile ? (1 - smooth(0.3, 0.44, dockRaw) + smooth(0.8, 0.94, dockRaw)).toFixed(3) : '1');
  const wordsO = state.words * (1 - smooth(0, 0.3, dockRaw));
  put(els.lede, 'transform', `translate3d(0, ${((1 - state.words) * 18 - d * 60).toFixed(2)}px, 0)`);
  put(els.lede, 'opacity', wordsO.toFixed(3));
  put(els.lede, 'visibility', wordsO < 0.02 ? 'hidden' : 'visible');
  // the button's caption and its press area belong to the first screen only
  put(els.skyCap, 'opacity', state.capRoom && !(__GROUP__ && stage) ? (state.cap * (1 - smooth(0, 0.16, dockRaw))).toFixed(3) : '0');
  put(els.skyCap, 'transform', `translate3d(${state.sky.x.toFixed(1)}px, ${(state.sky.y + state.sky.h / 2 + (mobile ? 22 : 34)).toFixed(1)}px, 0) translateX(-50%)`);
  const skyOn = state.moon >= 1 && dockRaw < 0.08 && !(__GROUP__ && stage);
  put(els.sky, 'visibility', skyOn ? 'visible' : 'hidden');
  // left alone it turns over to the next shop's; it waits while it is pointed at
  if (skyOn && !state.covered && !document.hidden && !state.holdFace) {
    state.idle += dt;
    if (state.idle > HOLD) turnOver();
  }
  // the bar of glass arrives with the line, not before it
  put(els.nav, '--bar', smooth(0.5, 1, dockRaw).toFixed(3));
  document.body.classList.toggle('is-docked', dockRaw > 0.9);

  els.statement.classList.toggle('is-on', state.opened && !mobile && s > beat.say);
  if (mobile) {
    els.head.classList.toggle('is-on', state.opened && s > beat.head);
    // The boards leave at one place in the scroll and come back if the page is taken back past
    // it. The scroll only says when: the flight keeps its own time, so it is never half done.
    const sent = state.opened && s > beat.fly - (state.handed ? 0.04 : 0);
    if (sent !== state.handed) { state.handed = sent; root.classList.toggle('is-handed', sent); }
  }
  els.foot.classList.toggle('is-away', s > 0.03);

  const P = state.pointer;
  // the page can move the boards out from under a still pointer: the label lets go with them
  if (state.overBoard && boardUnder(P.x, P.y) < 0) { state.overBoard = false; document.body.style.cursor = ''; chip.classList.remove('is-on'); }
  // only a mouse leans on the parts: a thumb on the glass is scrolling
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

  frame.A = clamp01((sc - beat.sortFrom) / (beat.sortTo - beat.sortFrom));
  frame.N = N;
  frame.R = mobile ? 0 : clamp01((s - beat.release) / (1 - beat.release));
  frame.phone = mobile; frame.shared = state.shared; frame.handed = state.handed;
  frame.dock = d;
  frame.rise = state.moon;
  frame.grow = state.grow;
  frame.lit = state.lit;
  frame.sky.x = state.sky.x; frame.sky.y = state.sky.y; frame.sky.w = state.sky.w;
  for (let i = 0; i < items.length; i++) {
    const it = items[i], dd = it.doc;
    const c = frame.tiles[i] || (frame.tiles[i] = {});
    c.x = dd.x; c.y = dd.y - y; c.w = dd.w; c.h = dd.h;
    // Every card gets its board the same way, once the hero has gone. It starts as the top of
    // the card comes on to the screen: the board swings down from that edge, then turns over
    // into the site, and is there once the whole card is (or its middle, on a low screen).
    const from = Math.max(pinLen, dd.y - H), to = Math.max(from + 1, Math.min(dd.y + dd.h, dd.y + (dd.h + H) / 2) - H);
    if (!mobile) c.t = clamp01((y - from) / (to - from));
    else {
      // a phone's boards keep their own time (gl/hero.js): this says when each one is called.
      // The first is right under the heading and goes there straight from the group.
      const showing = (H - c.y) / c.h;
      c.called = state.handed && showing > (c.called ? 0 : 0.14);
      c.gone = c.y > state.CH || c.y + c.h < 0;
    }
    // A site is only there while its card is near. Kept for good, the five of them add up
    // to more memory than an iPhone gives one page, and Safari closes a page that takes more.
    const gone = Math.max(c.y - H, -c.y - c.h) / H; // screens between the card and the window
    if (!it.mini && gone < (state.touch ? 0.4 : 1.2)) it.mini = mountMini(it.win, it.id);
    else if (it.mini && !it.keep && gone > (state.touch ? 0.8 : 2.4)) { it.mini.destroy(); it.mini = null; }
  }
  // the blank button comes up once, when the contact form is reached
  const B = state.blank, by = B.y - y;
  frame.blank.on = !!stage && B.w > 0 && by > -B.h && by < H + B.h;
  if (frame.blank.on || !stage) {
    if (!B.called && by < H * 0.86) { B.called = true; gsap.to(B, { rise: 1, duration: 1.5, ease: 'power3.out' }); }
    Object.assign(frame.blank, { x: B.x, y: by, w: B.w, rise: B.rise });
  }

  // With nothing in it to show, the canvas leaves the page: a clear sheet over the whole
  // window still costs a full screen of memory, and makes everything under it cost its own.
  if (stage) {
    state.drawn = stage.frame(dt, frame, state.draw && !state.covered);
    put(els.canvas, 'display', state.drawn ? 'block' : 'none');
  }

  // the board captions, read from where the 3D layer drew each board
  const rested = stage ? smooth(0.86, 1, frame.A) * (1 - smooth(0, 0.14, N)) : 0;
  const capO = state.capO = mobile ? state.capO + ((state.handed || !stage || !stage.hero.home ? 0 : rested) - state.capO) * (1 - Math.exp(-dt * 24)) : rested;
  for (let i = 0; i < caps.length; i++) {
    const m = stage && stage.hero.marks[i];
    // on a phone two names side by side need boards about this wide, or they run into each
    // other, and into the row below when it is held sideways
    const on = capO > 0.01 && m && m.w > (state.shared ? 111 : mobile ? 170 : 40);
    put(caps[i], 'opacity', on ? capO.toFixed(3) : '0');
    if (on) {
      put(caps[i], 'transform', `translate3d(${m.x.toFixed(1)}px, ${(m.y + 8 - pinY).toFixed(1)}px, 0) translateX(-50%) translateY(${((1 - capO) * 8).toFixed(2)}px)`);
      put(caps[i], 'width', px(m.w));
    }
  }

  // The live window is the far side of the board: it turns into view as the board turns over.
  for (let i = 0; i < items.length; i++) {
    const it = items[i], c = frame.tiles[i];
    let sx = 1, live;
    if (stage) {
      sx = c.t >= 1 ? 1 : c.flip > Math.PI / 2 ? Math.abs(Math.cos(c.flip)) + Math.max(0, c.past || 0) : 0;
      live = sx > 0.02;
    } else live = it.live || (c.y < H * 0.8 && (!mobile || state.handed));
    if (live !== it.live) { it.live = live; it.el.classList.toggle('is-live', live); }
    const v = sx.toFixed(3);
    if (it.sx !== v) { it.sx = v; it.win.style.setProperty('--sx', v); }
  }
}

// ---------- opening ----------

// On a computer Khadi's window is a whole page of its own, the shop's real first screen, and
// putting it in holds everything still for up to a third of a second. In the middle of a
// scroll that is felt as a stop, so it goes in while the visitor's hand is resting on the
// first screen, and then it stays. If they never rest it goes in as its card comes near.
function bringKhadi() {
  const it = items.find((x) => x.id === 'khadi');
  if (state.touch) return;
  it.keep = true;
  let stirred = performance.now();
  const stir = () => { stirred = performance.now(); };
  const signs = ['scroll', 'pointermove', 'pointerdown', 'keydown'];
  for (const s of signs) window.addEventListener(s, stir, { passive: true });
  const look = setInterval(() => {
    if (!it.mini && (performance.now() - stirred < 500 || document.hidden || state.covered)) return;
    clearInterval(look);
    for (const s of signs) window.removeEventListener(s, stir);
    if (!it.mini) it.mini = mountMini(it.win, it.id);
  }, 150);
}

// The page is loaded: the measure is full. One thing moves at a time from here. The line
// bows into the horizon; the button comes up from behind it, dark; the light reaches it,
// then falls over the name; the words settle last.
function openTop() {
  if (state.opened) return;
  // a computer that draws two frames a second still gets through this in a few seconds
  gsap.ticker.lagSmoothing(500, 150);
  state.opened = true;
  document.body.classList.add('is-opening');
  state.opening = gsap.timeline()
    .to(state, { edgeLoad: stage ? 0 : 1, duration: 0.3, ease: 'none' }, 0)
    .to(state, { open: 1, duration: 1.2, ease: 'power3.inOut' }, 0)
    .to(state, { moon: 1, duration: 1.5, ease: 'power3.out' }, 0.6)
    .to(state, { lit: 1, duration: 1.0, ease: 'sine.inOut' }, 0.95)
    .add(() => {
      document.body.classList.remove('is-loading');
      document.body.classList.add('is-open');
    }, 1.2)
    .to(state, { name: 1, duration: 1.1, ease: 'power1.inOut' }, 1.4)
    .to(state, { words: 1, duration: 0.8, ease: 'power3.out' }, 2.05)
    .add(() => document.body.classList.add('is-settled'), 2.2)
    .add(() => talk.enter(), 2.25)
    .to(state, { cap: 1, duration: 0.7, ease: 'none' }, 2.5)
    .add(bringKhadi);
  // the loose group bursts open over the horizon as the light behind it comes up
  if (__GROUP__) {
    state.opening
      .add(() => { if (stage) stage.hero.group.start(); }, 0.6)
      .to(state, { grow: 1, duration: 0.9, ease: 'none' }, 0.6);
  }
}

// The button turns over into the next shop's: on its own, on a press, or from the keyboard.
function turnOver() {
  state.idle = 0;
  if (stage) { if (stage.hero.next()) state.pulse = 0.6; } else showFace((state.face + 1) % FACES.length);
}
function showFace(i) {
  state.face = i;
  const [what, who] = FACES[i];
  els.skyCap.innerHTML = `<span>${what}</span> <span>for <b>${who}</b></span>`;
  els.flats.forEach((el, k) => el.classList.toggle('is-up', k === i));
}
showFace(0);

// ---------- input ----------

// Which board is under the pointer, while the boards rest under their captions.
const resting = () => stage && state.opened && frame.A >= 1 && frame.N < 0.02 && !state.handed;
const boardUnder = (x, y) => (resting() && !state.covered ? stage.hero.boardAt(x, y) : -1);

// Is this over the loose group, before it has started to sort?
const overLoose = (e) => stage && state.opened && !state.covered && frame.A < 0.2 && !e.target.closest('a, button, .menu, .study')
  && e.clientY > frame.panel.y && e.clientY < frame.panel.y + frame.panel.h;

window.addEventListener('pointermove', (e) => {
  const P = state.pointer;
  P.x = e.clientX; P.y = e.clientY; P.active = true; P.mouse = e.pointerType === 'mouse';
  if (!P.mouse) return;
  const over = boardUnder(P.x, P.y) >= 0 && !e.target.closest('a, button, .menu, .study');
  if (over || state.overBoard) follow(e, over);
  if (over !== state.overBoard) { state.overBoard = over; document.body.style.cursor = over ? 'pointer' : ''; }
  if (__GROUP__ && !over) document.body.style.cursor = overLoose(e) && stage.hero.group.onSwitch(P.x, P.y) ? 'pointer' : '';
}, { passive: true });
window.addEventListener('pointerdown', (e) => { const P = state.pointer; P.x = e.clientX; P.y = e.clientY; P.active = true; }, { passive: true });
const release = (e) => { if (e.pointerType !== 'mouse') state.pointer.active = false; };
window.addEventListener('pointerup', release, { passive: true });
window.addEventListener('pointercancel', release, { passive: true });
document.addEventListener('mouseleave', () => { state.pointer.active = false; });

// a press on a resting board runs through its parts and opens its project
window.addEventListener('click', (e) => {
  if (e.target.closest('a, button, .menu, .study')) return;
  if (__GROUP__ && overLoose(e)) {
    stage.hero.group.press(e.clientX, e.clientY);
    state.pulse = 1; // the light answers
    return;
  }
  const i = boardUnder(e.clientX, e.clientY);
  if (i < 0) return;
  stage.hero.ripple(e.clientX, e.clientY);
  setTimeout(() => { location.hash = `#work-${items[i].id}`; }, 220);
});
els.sky.addEventListener('click', () => { if (stage) stage.hero.press = 1; turnOver(); });
els.sky.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') state.holdFace = true; });
els.sky.addEventListener('pointerleave', () => { state.holdFace = false; state.idle = 0; });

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
  // from a project page: the page behind it goes to the place first, then the project fades off it
  if (projects.current && !a.closest('[data-project]')) {
    window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY, behavior: 'instant' });
    projects.leave();
    return;
  }
  if (lenis) lenis.scrollTo(target, { duration: 0.9 });
  else if (target === 0) window.scrollTo({ top: 0, behavior: 'smooth' });
  else target.scrollIntoView({ behavior: 'smooth' });
});

// "Let's talk" goes with the visitor: beside the first words, then in the corner, then out of
// the way of the form. And everything that can be pressed gives a little.
const talk = createTalk({ href: '#contact', header: () => state.navH });
createPress();

// project pages
const projects = createProjects({
  host: $('[data-project]'),
  // where a project's tile is now, with a likeness of it to turn over: the resting board,
  // or the card's window once the site is in it
  tileOf: (id) => {
    const i = items.findIndex((x) => x.id === id);
    if (i < 0 || !state.opened) return null;
    const it = items[i];
    if (resting()) {
      const m = stage.hero.marks[i];
      const r = { left: m.x - m.w / 2, top: m.y - m.h, width: m.w, height: m.h };
      return { ...r, face: likeness(r), away: (on) => { stage.hero.away = on ? i : -1; stage.frame(0, frame, true); } };
    }
    if (!it.live) return null;
    const r = it.win.getBoundingClientRect();
    if (r.bottom < 0 || r.top > window.innerHeight || r.width < 40) return null;
    let face;
    if (it.mini && it.mini.likeness) {
      face = document.createElement('div');
      face.className = 'card__window mini is-likeness';
      const shot = it.mini.likeness();
      shot.classList.add('mini__film');
      face.append(shot);
    } else {
      face = it.win.querySelector('.has-real') ? still.cloneNode() : it.win.cloneNode(true);
      face.removeAttribute('data-mini');
      face.querySelectorAll('iframe').forEach((f) => f.remove());
      face.classList.add('is-likeness');
    }
    return { left: r.left, top: r.top, width: r.width, height: r.height, face, away: (on) => { it.win.classList.toggle('is-away', on); } };
  },
  // while a project page covers the home page, the home page rests
  onToggle: (open, id) => {
    state.covered = open;
    talk.hold(open ? 'corner' : ''); // it stays in the corner of a project page too
    if (lenis) { if (open) lenis.stop(); else lenis.start(); }
    // back on the home page the keyboard picks up at the card it left from
    const it = !open && items.find((x) => x.id === id);
    if (it && it.live) it.media.focus({ preventScroll: true });
  },
});

// Khadi's window holds a page of its own, which can't be copied, so it turns over as a
// picture of that page.
const still = Object.assign(new Image(), { alt: '' });
setTimeout(() => { if (!state.touch) still.src = khadiTile; }, 6000);

// A picture of what the 3D layer drew inside a rectangle of the screen. The canvas only
// holds its picture until the browser paints, so it is drawn again and copied at once.
function likeness(r) {
  const c = document.createElement('canvas'), k = els.canvas.width / state.W;
  c.width = Math.round(r.width * k); c.height = Math.round(r.height * k);
  stage.frame(0, frame, true);
  c.getContext('2d').drawImage(els.canvas, r.left * k, r.top * k, r.width * k, r.height * k, 0, 0, c.width, c.height);
  return c;
}

// Over a work card, "Open project" rides along with the pointer.
const chip = document.createElement('span');
chip.className = 'chip';
chip.setAttribute('aria-hidden', 'true');
chip.textContent = 'Open project';
document.body.append(chip);
function follow(e, on) {
  chip.style.setProperty('--cx', `${e.clientX}px`);
  chip.style.setProperty('--cy', `${e.clientY}px`);
  chip.classList.toggle('is-on', on);
}
for (const it of items) {
  it.media.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') follow(e, it.live); });
  it.media.addEventListener('pointerleave', () => chip.classList.remove('is-on'));
}

// everything below the hero is lit as it is reached
light($$('.work__head > *, .card__meta, .grid__label, .reference, .about > :not(ol), .steps li, .parts > :not(ul), .parts__list li, .contact__intro > *, .brief'));

// the panel for trying accents makes room for the contact form
new IntersectionObserver(([en]) => root.classList.toggle('is-at-contact', en.isIntersecting), { threshold: 0.25 }).observe($('#contact'));

// accent study switch: the one colour on the page, worn live so it can be judged in place.
// Visitors to the live site don't get it; adding ?options to the address brings it back.
if (!__LIVE__ || new URLSearchParams(location.search).has('options')) createStudy();
createBrief($('[data-brief]'), {
  // the blank button over the form takes the visitor's name as they type it, and turns
  // over once for every step they finish
  onBrand: (name) => { $('[data-blank-name]').textContent = name || 'Your shop'; if (stage) stage.hero.nameBlank(name); },
  onStep: () => { if (stage) stage.hero.rollBlank(); },
});
paintChrome();

// ---------- start ----------

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// No 3D: the button is drawn flat, and the hero is only as long as its words need.
function flatten() {
  root.classList.add('no-gl');
  state.W = 0;
  measure();
}

// A phone closes a page that asks for too much and opens it again by itself. A page that
// goes away in any other way says so first, so when nothing was said it was closed, and for
// the rest of this visit it opens without its 3D layer instead of falling over again.
function fellOver() {
  if (!coarse.matches) return false;
  try {
    const note = window.sessionStorage;
    if (note.getItem('here')) note.setItem('light', '1');
    const say = () => { if (document.hidden) note.removeItem('here'); else note.setItem('here', '1'); };
    say();
    document.addEventListener('visibilitychange', say);
    window.addEventListener('pagehide', () => note.removeItem('here'));
    window.addEventListener('pageshow', say);
    return !!note.getItem('light');
  } catch { return false; }
}

async function boot() {
  const fell = fellOver();
  fitName();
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
    if (stage && state.opened && state.drawn && state.draw && pixelRatio() > 1) {
      state.slow = gap > 26 && gap < 250 ? state.slow + 1 : Math.max(0, state.slow - 2);
      if (state.slow > 45) { state.dprCap = Math.max(1, pixelRatio() - 0.5); state.slow = 0; sizeStage(); }
    }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);

  // If 3D is not ready in time, open anyway.
  wait(7000).then(() => { if (!state.ready) { state.load = { fonts: 1, code: 1, scene: 1, shots: 1 }; state.ready = true; if (!stage) flatten(); } });

  await Promise.race([Promise.all([document.fonts.load('560 20px Geist'), document.fonts.load('500 12px "Geist Mono"')]), wait(1800)]).catch(() => {});
  fitName();
  measure();
  state.load.fonts = 1;
  if (fell) {
    flatten();
    state.load = { fonts: 1, code: 1, scene: 1, shots: 1 };
    state.ready = true;
    return;
  }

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
    made.setSize(state.W, state.CH, pixelRatio(), state.full.w, isTall(), state.H, state.mobile);
    Object.assign(sized, { W: state.W, H: state.H, CH: state.CH, dpr: pixelRatio() });
    made.hero.setToggle(true);
    made.hero.onFace = showFace;
    tick(0);
    await made.warm(frame);
    state.load.scene = 1;
    stage = made;
    root.classList.remove('no-gl');
    root.classList.add('gl');
    place();
    if (state.opened) gsap.to(state, { edgeLoad: 0, duration: 0.3, ease: 'none' });
    if (__GROUP__ && state.opened) made.hero.group.start();
  } catch (err) {
    console.warn('3D could not start, showing the flat version.', err);
    flatten();
    state.load = { fonts: 1, code: 1, scene: 1, shots: 1 };
  }
  state.ready = true;
}

window.__gs = { state, frame, tick, items, projects, talk, get stage() { return stage; }, get lenis() { return lenis; } };
boot();
