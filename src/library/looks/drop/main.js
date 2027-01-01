// One drop, the Elements page: letters, keys and pictures that give at the top, a soft tray for
// each group, the small drop that goes down the page with the reader, and soft letters again at
// the end. One canvas draws all the gel; near the end it is moved there.
import '../../../styled.js'; // first: everything below is measured
import { Gel } from '../../../v2/drop/index.js';
import { Ending } from '../../../v2/one-drop/ending.js';
import { clamp } from '../../../v2/lib/gl.js';
import { Spring, jelly } from '../../../spring.js';
import { GROUPS } from '../../list.js';
import { project } from '../../projects.js';
import { ofGroup, esc } from '../../markup.js';
import { elementsPage } from '../../page.js';
import { shell, root, phone, mouse, calm, arriving, read, FILM } from '../shell.js';
import { paint } from '../paint.js';
import { Opening, Keyboard } from './story.js';
import { hopper } from './hop.js';

const site = shell('soft');
const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const open = $('[data-open-room]'), space = $('[data-space]'), canvas = $('[data-gel]'), bits = $('[data-bits]'), keys = $$('.lb-index :is(a, button)', open), last = $('.lb-end');
const capitals = (el) => el.textContent.replace(/’/g, "'").toUpperCase().split(' ');
let gel = null, story = null, end = null, store = '';

// with one project chosen a few keys are left, and they share one row
const share = () => { const n = keys.filter((k) => !k.closest('li').hidden).length; $('.lb-index', open).style.setProperty('--across', n > 6 ? Math.ceil(n / 2) : n); };
const library = elementsPage({ onOnly: (s) => { store = s; share(); if (!story) return; story.order = order(); story.rest(); requestAnimationFrame(measure); } });

/* ---------- the pictures of a group ----------
   Every element once before any comes twice, and each time the group comes up the projects
   have moved on by one. With a project chosen, only its own. */
const PICS = import.meta.glob('../pics/big/*.webp', { eager: true, query: '?url', import: 'default' });
const pic = (id, s) => PICS[`../pics/big/${id}--${s}.webp`] || '', turn = {}, MANY = phone ? 4 : 6;
function some(id) {
  const mine = ofGroup(id), n = GROUPS.findIndex((g) => g.id === id) + (turn[id] || 0), all = [];
  if (store) return mine.filter((e) => e.in.includes(store)).slice(0, MANY).map((e) => [e, store]);
  for (let r = 0; r < 5; r++) mine.forEach((e, i) => { if (r < e.in.length) all.push([e, e.in[(n + i + r) % e.in.length]]); });
  return all.slice(0, MANY);
}
const tile = ([e, s]) => `<a class="tile" href="#${e.id}/${s}" data-tile tabindex="-1"><img src="${pic(e.id, s)}" width="400" height="400" alt="" draggable="false"><b>${esc(e.name)}</b><small>${esc(project(s).name)}</small></a>`;
const tiles = (id) => { const list = some(id).map(tile); turn[id] = (turn[id] || 0) + 1; return list; };
const order = () => ['menus', 'buying', 'team', 'finding', 'first-look', 'product', 'reach', 'buttons', 'asking', 'trust', 'materials'].filter((id) => some(id).length);
// fetched before they are needed, so that no tile comes up empty
const kept = []; const fetchFor = (id) => { for (const [e, s] of some(id)) { const i = new Image(); i.src = pic(e.id, s); kept.push(i); } };

/* ---------- one canvas for the gel, and two places it can be: over the opening and over the last words ---------- */
const seats = [{ host: open }, { host: last }]; let sits = 0;
function seat(n) {
  if (n === sits) return; seats[sits].pieces = gel.pieces; sits = n; gel.pieces = seats[n].pieces;
  seats[n].host.append(canvas); canvas.style.height = n ? `${end.high}px` : ''; gel.resize();
}

/* ---------- where everything is ---------- */
function measure() {
  if (!story) return; if (sits) { canvas.style.height = `${end.high}px`; gel.resize(); return; }
  const A = open.getBoundingClientRect(), at = (el) => { const r = el.getBoundingClientRect(); return r.width ? [r.left - A.left, r.top - A.top, r.width, r.height] : null; };
  const [x, y, w, h] = at(space), { bed } = story, n = bed.lines.length, gap = phone ? 9 : 14, flat = phone ? 6 : 11, high = (h - (n - 1) * gap) / (n + .66), tall = n * high + (n - 1) * gap;
  bed.stroke = { most: phone ? 34 : 66, level: .9 }; bed.measure({ x, y: y + h - tall, w, high, gap, flat, top: 0, tall: Math.ceil(y + h + 24), wide: open.clientWidth }); gel.resize();
  const floor = bed.base - n * flat - (n - 1) * gap * .35 - 3;
  story.measure({ R: clamp(high * (phone ? .40 : .46), 32, 104), home: x + w * (phone ? .70 : .62), room: { x, y, w, h: floor - y, floor, u: 1, type: 15, narrow: phone }, keys: keys.map((k) => at(k.parentElement)) });
}
const scene = {
  get pace() { return gel.pace; }, get ready() { return gel.ready; }, resize: measure,
  step(dt) { if (sits) end.step(dt, (innerHeight - last.getBoundingClientRect().top) / innerHeight); else story.step(dt); },
  draw() { (sits ? end : story).draw(); },
};

/* ---------- hands ---------- */
function hands() {
  const at = (e) => { const r = open.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  // the drop rolls after the pointer, letters go down under it, and a finger can run along them
  open.addEventListener('pointermove', (e) => {
    const [x, y] = at(e), on = e.target === space; if (story.held && on && story.bed.at(x, y) !== story.held) return story.press(x, y);
    if (e.pointerType !== 'mouse') return; story.point(on ? x : null); space.style.cursor = on && story.phase === 'idle' && story.bed.at(x, y) ? 'pointer' : '';
  }, { passive: true });
  open.addEventListener('pointerleave', () => story.point(null));
  space.addEventListener('pointerdown', (e) => { if (!e.button) { space.releasePointerCapture?.(e.pointerId); story.press(...at(e)); } });
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => story.up());
  addEventListener('keydown', (e) => { if (e.metaKey || e.ctrlKey || e.altKey || e.key.length !== 1 || e.key === ' ' || e.key === '/' || scrollY > innerHeight * .5 || /^(INPUT|TEXTAREA|SELECT)$/.test(e.composedPath()[0]?.tagName || '')) return; story.type(e.key.toUpperCase()); });

  // a key: it gives under the finger, and shows what is behind it while it is pointed at
  let want = 0, away = 0; const stay = () => { clearTimeout(want); clearTimeout(away); }, leave = () => { stay(); away = setTimeout(() => story.rest(), 1300); };
  for (const k of story.keys) {
    const t = k.thing, press = (on) => { if (on === Boolean(k.held)) return; k.held = on; t.goal.h += on ? -4 : 4; t.goal.w += on ? 4 : -4; t.hand = [1100, on ? 40 : 16]; if (!on) t.knock(-5); };
    k.el.addEventListener('pointerdown', () => press(true)); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) k.el.addEventListener(n, () => press(false));
    const show = (wait) => { stay(); if (!k.id) return; fetchFor(k.id); want = setTimeout(() => story.pick(k.id), wait); };
    if (mouse) { k.el.addEventListener('pointerenter', () => { t.knock(-3.4); if (!k.on) t.goal.dawn = .16; show(130); }); k.el.addEventListener('pointerleave', () => { if (!k.on) t.goal.dawn = 0; leave(); }); }
    k.el.addEventListener('focus', () => { if (k.el.matches(':focus-visible')) show(0); }); k.el.addEventListener('blur', leave);
  }
  $('[data-find]', open).addEventListener('click', () => library.open('find'));
  // a picture: press it, and the page goes to the real one
  const thing = (a) => story.show.things.find((t) => t.label?.contains(a));
  bits.addEventListener('pointerover', (e) => { if (e.pointerType === 'mouse' && e.target.closest('.tile') && !e.relatedTarget?.closest?.('.tile')) { stay(); thing(e.target)?.knock(-4); } });
  bits.addEventListener('pointerout', (e) => { if (e.pointerType === 'mouse' && !e.relatedTarget?.closest?.('.tile')) leave(); });
  bits.addEventListener('click', (e) => { const a = e.target.closest('[data-tile]'); if (!a) return; e.preventDefault(); thing(a)?.knock(9); setTimeout(() => { history.replaceState(null, '', a.getAttribute('href')); library.go(a.getAttribute('href')); }, calm ? 0 : 170); });
}

/* ---------- the chosen chip stands on a pill of dawn light, which slides over to the next ---------- */
function pill(box) {
  const on = Object.assign(document.createElement('span'), { className: 'lb-on' }), l = new Spring('pop'), r = new Spring('pop'), y = new Spring('pop'); let raf = 0, t0 = 0, put = false; on.setAttribute('aria-hidden', 'true'); box.prepend(on);
  const draw = () => { on.style.transform = `translate(${l.x.toFixed(1)}px, ${y.x.toFixed(1)}px)`; on.style.width = `${Math.max(20, r.x - l.x).toFixed(1)}px`; };
  const step = (now) => { const dt = (now - t0) / 1000; t0 = now; raf = 0; l.step(dt); r.step(dt); y.step(dt); draw(); if (!l.still || !r.still || !y.still) raf = requestAnimationFrame(step); };
  const go = (jump) => {
    const b = $('button[aria-pressed="true"]', box); if (!b?.offsetWidth) return; const a = b.offsetLeft, z = a + b.offsetWidth, h = b.offsetTop; on.style.height = `${b.offsetHeight}px`;
    if (!put || jump || calm) { put = true; l.set(a); r.set(z); y.set(h); return draw(); }
    const right = a > l.x; l.kind(right ? 'travel' : 'pop').goal = a; r.kind(right ? 'pop' : 'travel').goal = z; y.goal = h; if (!raf) { t0 = performance.now(); raf = requestAnimationFrame(step); } // the end in front goes first
  };
  new MutationObserver(() => go()).observe(box, { subtree: true, attributeFilter: ['aria-pressed'] }); new ResizeObserver(() => go(true)).observe(box); go(true);
}

async function begin() {
  for (const box of $$('.lb-tabs, .lb-stores')) pill(box);
  hopper($('[data-elements]'), { phone, calm, onland: (g, v) => jelly($('.lb-title', g), clamp(v / 700, .5, 1.8)) });
  await Promise.race([document.fonts.load('640 40px "Onest"'), new Promise((r) => setTimeout(r, 1500))]);
  if (arriving) site.wake();
  if (!read) root.classList.add('is-on'); // the opening plays; otherwise the plain headline stays until the soft one is drawn
  try { gel = new Gel(canvas, { phone }); } catch (e) { console.warn('The gel is left out:', e.message); return flat(); }
  const words = capitals($('#end-title'));
  end = new Ending({ gel, section: last, canvas: $('[data-end-bed]'), space: $('[data-end-space]'), lines: [words.slice(0, 2).join(' '), words.slice(2).join(' ')], phone });
  story = new Opening({ gel, bed: new Keyboard($('[data-bed]'), capitals($('[data-title]'))), bits, phone, keys, tiles, order: order() });
  story.onawake = (at) => { site.wake(at && { x: at.x, y: at.y + open.getBoundingClientRect().top, size: at.size }); story.order.slice(0, phone ? 2 : 9).forEach((id, i) => setTimeout(() => fetchFor(id), FILM ? 0 : 200 + i * 350)); };
  measure(); end.measure(); if (calm || location.hash.length > 1 || scrollY > innerHeight * .5) story.quick(); else if (read) story.arrive(); hands();
  seats[1].pieces = end.pieces; new IntersectionObserver(([e]) => { if (e.isIntersecting) end.measure(); seat(e.isIntersecting ? 1 : 0); }, { rootMargin: '25% 0px' }).observe(last);
  paint(canvas, scene, { shown: () => root.classList.add('is-drawn', 'is-on') });
  canvas.addEventListener('taken', flat);
  let width = innerWidth; addEventListener('resize', () => { if (innerWidth === width && phone) return; width = innerWidth; end.measure(); measure(); });
  if (FILM) Object.assign(window, { story, gel, end, library, measure });
}
function flat() { root.classList.add('is-flat'); site.wake(); }
begin();
