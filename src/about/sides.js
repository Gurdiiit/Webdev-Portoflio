// Version two of the About page: the words go by, and the wall turns over with them. Where the
// reader is decides which picture is up; the turning itself runs on time, never on the scroll.
import { Wall } from './wall.js';
import { lettersReady, loaded } from './pen.js';
import * as pictures from './pictures.js';
import { brand, onBrand, wireBrand } from './common.js';
import { spring, squash } from './spring.js';
import { rows } from './rows.js';
import { shell } from './shell.js';

const beside = () => getComputedStyle(document.documentElement).getPropertyValue('--side').trim() === '1';
let side = beside(), wall;
// on a phone the wall hangs under the header, so there the header stays
const { talk } = shell('light', () => !side);
const root = document.querySelector('[data-sides]'), canvas = root.querySelector('[data-discs]'), spill = root.querySelector('[data-spill]');
const turn = root.querySelector('[data-turn]'), turnSay = root.querySelector('[data-turn-say]');
const says = [...root.querySelectorAll('[data-show]')].map((el) => { const [name, side] = el.dataset.show.split('.'); return { el, name, side, coin: el.querySelector('.coin') }; });

// How far the night has gone at every step, and where the sun stands behind the wall.
const LIGHT = { me: [0.1, 0.8, 1.2], gap: [0.14, 0.7, 1.16], feel: [0.2, 0.6, 1.12], code: [0.26, 0.55, 1.1], fill: [0.32, 0.5, 1.08], speed: [0.38, 0.46, 1.06], buy: [0.44, 0.42, 1.04], found: [0.5, 0.4, 1.02], watch: [0.56, 0.38, 1], open: [1, 0.4, 0.74], tools: [0.86, 0.5, 0.3], kit: [0.8, 0.6, 0.2], name: [0.9, 0.7, 0.9] };
const face = (name, side) => { const p = pictures[name]; return (p[`${side}Face`] ||= { draw: (pen, t) => p[side](pen, t), back: side === 'back', sky: !!p.sky && side === 'front' }); };
const over = (side) => (side === 'front' ? 'back' : 'front');

function fit() {
  side = beside();
  const h = canvas.clientHeight || 400;
  wall.pitch = side ? Math.min(6, Math.max(3.8, h / 92)) : Math.min(5, Math.max(3.6, h / 74));
  wall.fade = side ? [22, 9, 8] : [0, 0, 8];
  wall.room = side ? [26, h > 560 ? 17 : 12, 6, 12] : [3, 3, 3, 8];
  wall.resize();
}

let at = -1, turned = false;
function up(i, x, y, way = 1) {
  const s = says[i], shown = turned ? over(s.side) : s.side;
  wall.show(face(s.name, shown), { x, y, way, other: face(s.name, over(shown)) });
  const [dawn, sx, sy] = LIGHT[s.name]; wall.light(dawn, side ? [0.24 + sx * 0.72, sy] : [sx, sy]);
  spill.style.opacity = s.name === 'open' ? 1 : (dawn * dawn * 0.5).toFixed(2);
  turn.hidden = s.name === 'kit' || s.name === 'name'; // these two have no other side
  turnSay.textContent = shown === 'front' ? 'See the back' : 'See the front';
  // the words that belong to this side
  const twin = turned ? says.findIndex((o) => o.name === s.name && o.side === shown) : i;
  says.forEach((o, k) => o.el.classList.toggle('is-on', k === (twin < 0 ? i : twin)));
  document.querySelectorAll('.coin').forEach((c) => { if (c === s.coin || c.hasAttribute('data-coin')) spring(c, (v) => ({ transform: `rotateX(${(shown === 'front' ? 360 : 180) * v + (shown === 'front' ? 180 : 0) * (1 - v)}deg)` }), 'land'); });
  if (s.name === 'name') setTimeout(() => { if (says[at] === s) talk.knock(4); }, side ? 2300 : 2420);
}

// Which words is the reader on? The ones at the reading line, or the nearest to it.
let line = 0;
function measure() {
  const vh = window.innerHeight, under = side ? 0 : parseFloat(getComputedStyle(canvas.parentElement).top) + canvas.clientHeight;
  line = side ? vh * 0.5 : under + (vh - under) * 0.4;
  for (const s of says) { const r = s.el.getBoundingClientRect(); s.top = r.top + scrollY; s.end = r.bottom + scrollY; }
}
let before = scrollY, queued = false, first = true;
function read() {
  queued = false;
  const y = scrollY + line, down = scrollY >= before; before = scrollY;
  let best = 0, far = Infinity;
  says.forEach((s, i) => { const d = y < s.top ? s.top - y : y > s.end ? y - s.end : 0; if (d < far) { far = d; best = i; } });
  if (best === at) return;
  at = best; turned = false;
  const r = says[at].el.getBoundingClientRect();
  if (first) { first = false; up(at, 1, 1); return; } // out of the corner where the lime disc has just turned over
  // the turn starts at the words: beside the wall, or under it
  up(at, side ? 0 : 0.5, side ? Math.min(1, Math.max(0, (r.top + r.height / 2) / window.innerHeight)) : down ? 1 : 0, down ? 1 : -1);
}
addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(read); } }, { passive: true });

function flip(x, y) { turned = !turned; up(at, x, y); }
canvas.addEventListener('click', (e) => { const r = canvas.getBoundingClientRect(); flip((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); });
turn.addEventListener('click', () => { const r = canvas.getBoundingClientRect(), b = turn.getBoundingClientRect(); flip((b.left + b.width / 2 - r.left) / r.width, (b.top + b.height / 2 - r.top) / r.height); squash(turn, 0.08); });
// brushing past the wall shows the other side for a moment
let last;
canvas.addEventListener('pointermove', (e) => {
  const now = performance.now(), dt = last ? Math.max(8, now - last[2]) / 1000 : 1, vx = last ? (e.clientX - last[0]) / dt : 0, vy = last ? (e.clientY - last[1]) / dt : 0;
  last = [e.clientX, e.clientY, now];
  const r = canvas.getBoundingClientRect(); wall.brushAt(e.clientX - r.left, e.clientY - r.top, vx, vy, side ? 44 : 34);
});

// five products to look at
root.querySelector('[data-picks]').addEventListener('click', (e) => {
  const b = e.target.closest('[data-look]'); if (!b) return;
  root.querySelectorAll('[data-look]').forEach((o) => o.setAttribute('aria-pressed', o === b));
  pictures.setLook(b.dataset.look); squash(b, 0.14);
  const r = b.getBoundingClientRect(), w = canvas.getBoundingClientRect();
  at = says.findIndex((s) => s.name === 'feel'); turned = false;
  up(at, side ? 0 : (r.left + r.width / 2) / w.width, side ? (r.top + r.height / 2) / w.height : 1);
});
// the tools of whichever row is open
rows(root.querySelector('[data-kit]'), () => (side ? 72 : canvas.getBoundingClientRect().bottom));
root.querySelectorAll('[data-tools]').forEach((d) => d.addEventListener('toggle', () => {
  const open = root.querySelector('[data-tools][open]'); pictures.setRow(open?.dataset.tools);
  if (says[at]?.name === 'kit' && (d.open || !open)) { const r = d.getBoundingClientRect(); up(at, side ? 0 : 0.5, side ? r.top / window.innerHeight : 1); }
  measure(); setTimeout(measure, 800); // once more when everything has slid to its place
}));
// a glance at a kind of work, before going there
const list = root.querySelector('[data-jump]'); let glance;
if (matchMedia('(hover: hover)').matches) {
  list.addEventListener('pointerover', (e) => { const a = e.target.closest('a'); if (!a) return; clearTimeout(glance); glance = setTimeout(() => { const n = a.hash.slice(1), r = a.getBoundingClientRect(); wall.show(face(n, 'front'), { x: 0, y: r.top / window.innerHeight, seconds: 0.5, other: face(n, 'back') }); }, 140); });
  list.addEventListener('pointerleave', () => { clearTimeout(glance); glance = setTimeout(() => up(at, 0, 0.5, -1), 160); });
}

wireBrand();
wall = new Wall(canvas); fit(); measure();
if (import.meta.env.DEV) window.wall = wall; // for the tests
onBrand((n) => { pictures.setShop(n); if (['name', 'found'].includes(says[at]?.name)) wall.again(); });
let was = innerWidth;
addEventListener('resize', () => { if (innerWidth !== was || side) { was = innerWidth; fit(); } measure(); });
new ResizeObserver(measure).observe(root.querySelector('.words'));
new IntersectionObserver((es) => wall.rest(!es[0].isIntersecting)).observe(canvas);

// Bare metal in the dark first. One disc in the corner turns over to its lime side and becomes the
// button, and from there the turning runs over the wall: the morning comes up and the portrait is
// there.
wall.show({ draw() {}, back: true }, { x: 3, y: 3, seconds: -1 }); wall.wind = 1; // it hangs like that already, nothing turns
Promise.race([Promise.all([lettersReady, loaded]), new Promise((r) => setTimeout(r, 1500))]).then(() => {
  before = scrollY; measure();
  const c = talk.el.getBoundingClientRect();
  setTimeout(() => talk.enter({ x: c.left + c.width / 2, y: c.top + c.height / 2, size: 52, turn: true }), 60);
  setTimeout(read, 240);
});
lettersReady.then(() => { measure(); wall.again(); });
