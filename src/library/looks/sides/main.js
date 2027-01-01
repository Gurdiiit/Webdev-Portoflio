// Both sides, the Elements page: the wall of discs at the top, headlines that settle out of dots,
// and cards that turn over.
import '../../../styled.js'; // first: everything below is measured
import { Letters } from '../../../v2/lib/letters.js';
import { clamp } from '../../../v2/lib/gl.js';
import { play } from '../../../spring.js';
import { GROUPS } from '../../list.js';
import { PROJECTS, project } from '../../projects.js';
import { ofGroup } from '../../markup.js';
import { elementsPage } from '../../page.js';
import { shell, root, phone, mouse, calm, arriving, read, FILM } from '../shell.js';
import { paint, SHEET, square } from '../paint.js';
import { stride } from '../../../stride.js';
import { Wall } from './wall.js';

const site = shell();
const $ = (s, el = document) => el.querySelector(s), open = $('[data-open-room]'), canvas = $('[data-wall]'), sign = $('[data-sign]'), say = $('.lb-say'), title = $('[data-title]');
const links = [...open.querySelectorAll('.lb-index a')], where = $('.lb-where');
let wall = null, letters = null, store = '', group = '', late = false; // late: a project the address asks for, shown once the wall is there

const library = elementsPage({ onOnly: (s) => { store = s; shown(); }, onHere: () => { where.style.setProperty('--over', `${(where.over = (where.over || 0) + 180)}deg`); } });

/* ---------- what hangs on the wall ----------
   Every project's version of every element; on a phone one for each element, and the projects
   take turns. */
const discs = GROUPS.flatMap((g, n) => ofGroup(g.id).flatMap((e, c) => (phone ? [e.in[(n + c) % e.in.length]] : e.in).map((s) => ({ group: g.id, id: e.id, name: e.name, in: e.in, store: s, square: square(`${e.id}/${s}`) }))));
const of = (d) => (phone && store ? store : d.store); // whose version of it is shown now
const want = (d) => ((group && d.group !== group) || (store && !(phone ? d.in.includes(store) : d.store === store)) ? -1 : square(`${d.id}/${of(d)}`));
const isOn = (d) => d?.d && want(d.d) >= 0;
function shown(from) { if (wall) { wall.show((a) => want(a.d), from); for (const a of wall.all) a.lit = group && a.d?.group === group ? 1 : 0; } }

/* ---------- the name of the disc that is pointed at ---------- */
let named = null;
function post(a) {
  if (a !== named) {
    named = a;
    if (a) { sign.replaceChildren(Object.assign(document.createElement('b'), { textContent: a.d.name }), Object.assign(document.createElement('small'), { textContent: project(of(a.d)).name })); sign.w = sign.offsetWidth; sign.h = sign.offsetHeight; }
    sign.classList.toggle('is-on', Boolean(a));
  }
  if (!a) return;
  const [x, y, r] = wall.spot(a), top = canvas.offsetTop, left = clamp(x - sign.w / 2, 10, wall.w - sign.w - 10), up = y + top - r - 12 - sign.h;
  sign.style.transform = `translate(${left.toFixed(1)}px, ${(up > top + 8 || phone ? up : y + top + r + 12).toFixed(1)}px)`;
}

/* ---------- one frame ---------- */
const T = { t: 0, open: Infinity, next: Infinity }; // open: when the wall opened, next: when it looks at a disc by itself
let pointer = null, tour = [], button = null;
// nobody at the pointer: the wall looks at its discs by itself, one after another
function wander() {
  if (calm || pointer || T.t < T.next || wall.opening) return;
  T.next = T.t + 2.5;
  const top = -canvas.getBoundingClientRect().top, seen = wall.pictured.filter((a) => { if (!isOn(a)) return false; const [x, y] = wall.screen([a.x, a.y, 0]); return x > 40 && x < wall.w - 40 && y > top + 80 && y < top + innerHeight - 110; });
  if (!seen.length) return hover(null);
  const next = tour.shift(), a = next && seen.includes(next) ? next : seen[Math.floor(((T.t * 7.13) % 1) * seen.length)];
  Object.assign(wall.lens, { tx: a.x, ty: a.y }); hover(a);
}
function hover(a) { wall.hover(a); wall.lens.on = Boolean(a) || Boolean(pointer?.over); }
// one bare disc near the corner turns lime, leaves its hole, and is the button
function leave() {
  if (button || T.t - T.open < (calm ? 0 : 1.75)) return;
  if (calm || site.awake) { button = true; return site.wake(); } // it is there already: the visitor was quicker, or wants nothing to move
  const at = [innerWidth - Math.max(18, Math.min(52, innerWidth * .034)) - 60, innerHeight - 46], box = canvas.getBoundingClientRect(); let near = phone ? 150 : 240;
  for (const a of wall.all) { if (a.d || a.size < .6) continue; const [x, y] = wall.screen([a.x, a.y, 0]), d = Math.hypot(x + box.left - at[0], y + box.top - at[1]); if (d < near && y + box.top < innerHeight - 20) { near = d; button = a; } }
  if (!button) { button = true; return site.wake(); }
  wall.limed(button); button.leaves = T.t + .42;
}
const scene = {
  get pace() { return wall.pace; }, get ready() { return wall.ready && (!FILM || T.open < Infinity); },
  resize() { place(); },
  step(dt) {
    T.t += dt;
    if (letters) { letters.set(calm || read ? 1 : clamp((T.t - .1) / 1.05)); letters.step(dt); }
    if (late && !wall.opening) { late = false; T.next = T.t + 1.1; shown(); }
    wander(); wall.step(dt); post(wall.over); leave();
    if (button?.leaves && T.t > button.leaves) { const [x, y, r] = wall.spot(button), box = canvas.getBoundingClientRect(); button.leaves = 0; wall.gone(button); site.wake({ x: x + box.left, y: y + box.top, size: r * 2, turn: true }); }
  },
  draw() { wall.draw(); },
};
// where the discs with pictures may hang: beside the words, or under them on a phone
function place() {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  // the headline keeps its place when a project is chosen and the list under it gets shorter
  const under = matchMedia('(max-width: 860px)').matches; // as in style.css. "phone" also means a tablet, which gets the lighter pictures but has the words beside the discs
  if (!under && !store) { say.style.minHeight = ''; say.style.minHeight = `${say.offsetHeight}px`; }
  if (under) return wall.resize([2, h * .065, w - 2, h * .935], { left: [0, 0], top: [12, 1.1], bottom: [12, 1.1] });
  const text = Math.max(say.getBoundingClientRect().right, ...links.map((a) => a.lastElementChild.getBoundingClientRect().right + 14)) - canvas.getBoundingClientRect().left, top = parseFloat(getComputedStyle(root).getPropertyValue('--top')), foot = h - open.clientHeight;
  wall.resize([text + w * .085, top + h * .012, w + 24, h - foot - h * .035], { left: [text - 10, 3.4], top: [46, 1], bottom: [0, 1.7] });
}

function pointers() {
  const at = (e) => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const aim = (x, y) => { const [gx, gy] = wall.under(x, y), a = wall.hit(x, y); Object.assign(wall.lens, { tx: gx, ty: gy }); pointer = { over: Boolean(a) }; hover(isOn(a) ? a : null); return a; };
  open.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    wall.lean.tx = (e.clientX / innerWidth) * 2 - 1; wall.lean.ty = (e.clientY / innerHeight) * 2 - 1;
    const a = e.target === canvas ? aim(...at(e)) : (pointer = { over: false }, hover(null)); canvas.style.cursor = isOn(a) ? 'pointer' : '';
  }, { passive: true });
  open.addEventListener('pointerleave', () => { pointer = null; T.next = T.t + 1.6; wall.lean.tx = wall.lean.ty = 0; hover(null); });
  // a group's name: its discs stay, the others turn their backs
  for (const a of links) {
    const on = () => { if (group === a.dataset.go) return; group = a.dataset.go; const mine = wall.pictured.filter((d) => d.d.group === group), m = mine[mine.length >> 1]; shown(m && { x: m.x, y: m.y }); }, off = () => { if (group !== a.dataset.go) return; group = ''; shown(); };
    a.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') on(); }); a.addEventListener('pointerleave', off); a.addEventListener('focus', () => { if (a.matches(':focus-visible')) on(); }); a.addEventListener('blur', off);
  }
  let down = null;
  canvas.addEventListener('pointerdown', (e) => { if (e.button) return; const [x, y] = at(e), a = aim(x, y); down = isOn(a) ? { a, x, y } : null; if (e.pointerType !== 'mouse') setTimeout(() => { pointer = null; T.next = T.t + 2.4; }, 500); });
  canvas.addEventListener('click', (e) => {
    const [x, y] = at(e); if (!down || Math.hypot(x - down.x, y - down.y) > 12) return;
    const { a } = down, to = `#${a.d.id}/${of(a.d)}`; down = null; wall.press(a);
    setTimeout(() => { history.replaceState(null, '', to); library.go(to); }, calm ? 0 : 300); setTimeout(() => wall.let_go(), 1300);
  });
}

/* ---------- headlines settle out of dots, once ---------- */
function dots(heads) {
  if (calm) return;
  const seen = new IntersectionObserver((list) => { for (const e of list) if (e.isIntersecting) { seen.unobserve(e.target); settle(e.target); } }, { rootMargin: '0px 0px -7% 0px' });
  for (const h of heads) if (h.getBoundingClientRect().top > innerHeight) seen.observe(h);
}
function settle(h) {
  const l = new Letters(h, { dot: true, cell: .088 }); h.classList.add('is-dots'); let t = 0, last = performance.now(); const far = stride();
  const go = (now) => { t += far((now - last) / 1000) / .72; last = now; l.set(clamp(t)); if (t < 1) requestAnimationFrame(go); else { l.canvas.remove(); h.classList.remove('is-dots'); h.style.position = ''; } };
  requestAnimationFrame(go);
}

/* ---------- cards turn over ---------- */
async function over(piece, back, wait = 0) {
  const stage = $('.lb-stage', piece), card = $('.lb-back', piece); if (!card || card.hidden !== back) return;
  const far = `perspective(${Math.max(1400, stage.clientWidth * 2.6).toFixed()}px)`; // a large card swings no wider than a small one
  const swap = () => { card.hidden = !back; stage.style.visibility = back ? 'hidden' : ''; stage.inert = back; piece.classList.toggle('is-turned', back); };
  const seen = piece.checkVisibility?.() ?? true; if (calm || !seen) return swap();
  await (back ? stage : card).animate([{ transform: `${far} rotateX(0)` }, { transform: `${far} rotateX(-90deg)` }], { duration: 120, delay: wait, easing: 'cubic-bezier(.5, 0, 1, .7)', fill: 'forwards' }).finished.then((a) => { swap(); a.cancel(); });
  play(back ? card : stage, 'turn', (x) => ({ transform: `${far} rotateX(${((1 - x) * 90).toFixed(2)}deg)` }));
}
function turnJob(job, back, still) {
  const b = $('[data-turn]', job); if (!b || (b.getAttribute('aria-pressed') === 'true') === back) return;
  b.setAttribute('aria-pressed', back); let n = 0;
  for (const p of job.querySelectorAll('.lb-piece')) over(p, back, still ? 0 : n++ * 65);
}
document.addEventListener('click', (e) => {
  const b = e.target.closest?.('[data-turn]'); if (b) return turnJob(b.closest('.lb-job'), b.getAttribute('aria-pressed') !== 'true');
  const tab = e.target.closest?.('[data-tab]'); if (tab && $('[data-turn][aria-pressed="true"]', tab.closest('.lb-job'))) { const job = tab.closest('.lb-job'); for (const p of job.querySelectorAll('.lb-piece')) { const c = $('.lb-back', p); if (c) { c.hidden = true; const s = $('.lb-stage', p); s.style.visibility = ''; s.inert = false; p.classList.remove('is-turned'); } } $('[data-turn]', job).setAttribute('aria-pressed', 'false'); }
}, true);

async function begin() {
  await Promise.race([document.fonts.load('540 40px "Geist"'), new Promise((r) => setTimeout(r, 1500))]);
  const straight = location.hash.length > 1 || scrollY > innerHeight * .5; // an address: shown at once
  letters = new Letters(title, { dot: true, cell: .088, reach: Math.max(80, innerWidth * .07) });
  if (read) letters.set(1);
  root.classList.add('is-lettered', 'is-on');
  if (arriving) site.wake();
  if (mouse) title.addEventListener('pointermove', (e) => letters.point(e.clientX, e.clientY), { passive: true });
  dots(document.querySelectorAll('.lb-title, #end-title'));
  try { wall = new Wall(canvas, { discs, phone }); } catch (e) { console.warn('The wall is left out:', e.message); return flat(); }
  place();
  tour = ['mega-menu/tanjore', 'sticky-cart/khadi-india', 'main-button/woodizm-studio', 'filters/shiva-opticals', 'garland/khadi-india', 'whatsapp/chothu-ram-sant-ram'].map((k) => wall.pictured.find((a) => k === `${a.d.id}/${a.d.store}` || (phone && k.startsWith(`${a.d.id}/`)))).filter(Boolean);
  // the headline comes while the pictures load. They are waited for a moment; after that their discs
  // hang there bare, and turn over when the pictures come
  const still = straight || calm, sheet = wall.pictures(phone ? SHEET.small : SHEET.large, SHEET.across, SHEET.rows).catch(() => {});
  if (still) T.t = 3;
  pointers();
  paint(canvas, scene, { shown: () => root.classList.add('is-drawn') });
  canvas.addEventListener('taken', flat);
  await Promise.race([sheet, new Promise((r) => setTimeout(r, still || arriving ? 120 : 1200))]);
  T.open = still ? 0 : T.t; T.next = T.t + (still ? .3 : arriving ? 1.3 : 2.9); late = Boolean(store);
  wall.open(still ? 'still' : arriving ? 'brief' : ''); if (!wall.pictures_) sheet.then(() => { late = false; shown(); });
  // a phone begins with the light pictures. The sharp ones, for the disc under the finger, come when
  // everything stands, if the visitor is still here
  if (phone && !FILM && !navigator.connection?.saveData) setTimeout(() => { if (scrollY < innerHeight * .5) wall.pictures(SHEET.large, SHEET.across, SHEET.rows).catch(() => {}); }, 4000);
  let width = innerWidth; addEventListener('resize', () => { if (innerWidth === width) return; width = innerWidth; letters.measure(); });
  if (FILM) Object.assign(window, { wall, library });
}
function flat() { root.classList.add('is-flat'); letters?.set(1); site.wake(); }
begin();
