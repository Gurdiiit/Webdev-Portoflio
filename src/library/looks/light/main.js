// First light, the Elements page: the model city at the top, and the page under it.
import '../../../styled.js'; // first: everything below is measured
import { Letters } from '../../../v2/lib/letters.js';
import { clamp, span } from '../../../v2/lib/gl.js';
import { GROUPS } from '../../list.js';
import { PROJECTS } from '../../projects.js';
import { ofGroup } from '../../markup.js';
import { elementsPage } from '../../page.js';
import { shell, root, phone, mouse, calm, arriving, read, FILM } from '../shell.js';
import { paint, SHEET, square } from '../paint.js';
import { Model } from './model.js';

const site = shell();
const $ = (s) => document.querySelector(s), room = $('[data-room]'), canvas = $('[data-model]'), sign = $('[data-sign]'), face = sign.firstElementChild;
const title = $('[data-title]'), links = [...room.querySelectorAll('.lb-index a')];
let model = null, letters = null, idle = 0, turn = 0; // how long the lamp has hung still, and how long it may

// one project chosen: the lamp goes to its buildings. An address can ask for it before there is a city
let chosen = -1;
const choose = () => { model?.only(chosen); idle = 0; turn = .7; };
const library = elementsPage({ onOnly: (store) => { chosen = store ? PROJECTS.findIndex((p) => p.id === store) : -1; choose(); } });

/* ---------- the headline comes on light by light ---------- */
const T = { t: 0, words: 0 };
function words(dt) {
  T.t += dt;
  if (!letters) return;
  letters.set(calm || read ? 1 : clamp(T.t / 1.1));
  letters.step(dt);
}

/* ---------- the city ---------- */
// The roof shows one project's version of the element, and that project has the top floor. They
// take turns from building to building, so a street is never one colour.
const streets = GROUPS.filter((g) => ofGroup(g.id).length).map((g, n) => ({ id: g.id, name: g.name, jobs: ofGroup(g.id).map((e, c) => {
  const k = (n + c) % e.in.length, mine = [...e.in.slice(k), ...e.in.slice(0, k)];
  return { id: e.id, name: e.name, stores: mine.map((s) => PROJECTS.findIndex((p) => p.id === s)), square: square(`${e.id}/${mine[0]}`) };
}) }));

let named = null, pointer = null, tour = [];
// the post with a name on it stands on the building that is pointed at
function post(h) {
  if (h !== named) {
    named = h;
    if (h) { const n = h.stores.length; face.replaceChildren(Object.assign(document.createElement('b'), { textContent: h.name }), Object.assign(document.createElement('small'), { textContent: n === 1 ? PROJECTS[h.stores[0]].name : `${n} projects` })); sign.w = sign.offsetWidth; }
    sign.classList.toggle('is-on', Boolean(h));
  }
  if (!h) return;
  const [x, y] = model.screen([h.x, h.y + 0.41, model.top(h)]), w = sign.w / 2, at = clamp(x, w + 8, model.w - w - 8);
  sign.style.transform = `translate(${(at - w).toFixed(1)}px, ${(y - 14).toFixed(1)}px) translateY(-100%)`; sign.style.setProperty('--foot', `${(x - at + w).toFixed(1)}px`);
}
// nobody at the pointer: the lamp goes from building to building by itself and names them
function wander(dt) {
  if (calm || pointer || T.t < (arriving ? 1.4 : 2.4)) return;
  idle += dt;
  if (idle < turn) return;
  idle = 0; turn = 2.6;
  const top = -room.getBoundingClientRect().top, seen = model.built.filter((h) => { const [, y] = model.screen([h.x, h.y, 0.4]); return !h.off && y > top + 70 && y < top + innerHeight - 90; });
  if (!seen.length) return;
  const next = tour.length ? tour.shift() : null, h = next && seen.includes(next) ? next : seen[Math.floor(((T.t * 7.13) % 1) * seen.length)];
  model.hover(h); model.to_(h.x + 0.95, h.y - 0.85);
}

const scene = {
  get pace() { return model.pace; }, get ready() { return model.ready; },
  resize() { model.resize(); place(); },
  step(dt) { words(dt); wander(dt); model.step(dt); post(model.over || null); },
  draw() { model.draw(); },
};
// the real links lie over the names painted on the road: they take the presses and the keyboard
function place() {
  streets.forEach((s, i) => {
    const [x, y] = model.screen([s.x0 + 0.02, s.road + 0.24, 0]), [x2, y2] = model.screen([s.x0 + 0.1 + (s.long || 2), s.road - 0.24, 0]);
    Object.assign(links[i].parentElement.style, { transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`, width: `${(x2 - x).toFixed(1)}px`, height: `${(y2 - y).toFixed(1)}px` });
  });
}

function pointers() {
  const at = (e) => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const over = (x, y) => { const h = model.hit(x, y); model.hover(h); canvas.style.cursor = h ? 'pointer' : ''; return h; };
  room.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const [x, y] = at(e), [gx, gy] = model.under(x, y - 30, model.lamp.z); // the lamp hangs at the pointer
    pointer = [x, y]; model.to_(gx, gy);
    const a = e.target.closest?.('a'); model.street = a ? streets[links.indexOf(a)] : null; over(x, y);
  }, { passive: true });
  room.addEventListener('pointerleave', () => { pointer = null; idle = 0; turn = 1.6; model.street = null; model.hover(null); });
  for (const [i, a] of links.entries()) { a.addEventListener('focus', () => { model.street = streets[i]; model.to_(streets[i].x0 + 2, streets[i].road + 0.6); }); a.addEventListener('blur', () => { model.street = null; }); }
  // a press: the building goes down under it, and the page goes to the element
  let down = null;
  canvas.addEventListener('pointerdown', (e) => { if (e.button) return; const [x, y] = at(e), h = model.hit(x, y); down = h && { h, x, y }; if (h) { model.hover(h); if (!mouse) model.to_(h.x + 0.6, h.y - 0.6); } });
  canvas.addEventListener('click', (e) => {
    const [x, y] = at(e);
    if (!down || Math.hypot(x - down.x, y - down.y) > 12) return;
    const { h } = down; down = null; model.press(h);
    setTimeout(() => { history.replaceState(null, '', `#${h.id}`); library.go(`#${h.id}`); if (!mouse) model.hover(null); }, calm ? 0 : 190);
  });
}

async function begin() {
  await Promise.race([Promise.all([document.fonts.load('560 40px "DL Wide"'), document.fonts.load('400 16px "DL Text"')]), new Promise((r) => setTimeout(r, 1500))]);
  // what an address asks for is shown at once, without the opening
  const straight = location.hash.length > 1 || scrollY > innerHeight * 0.5;
  letters = new Letters(title, { cell: 0.082, reach: phone ? 70 : 110 });
  if (read) letters.set(1);
  root.classList.add('is-lettered', 'is-on');
  if (arriving) site.wake();
  if (mouse) title.addEventListener('pointermove', (e) => letters.point(e.clientX, e.clientY), { passive: true });
  try {
    // the streets stand under each other exactly where style.css gives them a high picture; a phone lying down has a wide one
    model = new Model(canvas, { streets, stores: PROJECTS.map((p) => p.ground), phone: matchMedia('(max-width: 860px)').matches, light: phone });
  } catch (e) { console.warn('The model city is left out:', e.message); return flat(); }
  const cs = getComputedStyle(title); model.paintGround({ family: cs.fontFamily, weight: cs.fontWeight }); place();
  tour = ['sticky-cart', 'mega-menu', 'first-banner', 'filters', 'whatsapp', 'cart-drawer'].map((id) => model.built.find((h) => h.id === id)).filter(Boolean);
  model.pictures(innerWidth * Math.min(2, devicePixelRatio) < 900 ? SHEET.small : SHEET.large, SHEET.across, SHEET.rows).catch(() => {});
  model.wake(undefined, undefined, straight || calm ? 'still' : arriving ? 'brief' : '');
  if (chosen >= 0) model.only(chosen);
  pointers();
  paint(canvas, scene, { shown: () => { root.classList.add('is-drawn'); site.wake(); } });
  canvas.addEventListener('taken', flat);
  let width = innerWidth; addEventListener('resize', () => { if (innerWidth === width) return; width = innerWidth; letters.measure(); });
  if (FILM) Object.assign(window, { model, library });
}
// without the drawing the same list stands there as plain links
function flat() { root.classList.add('is-flat'); letters?.set(1); site.wake(); }
begin();
