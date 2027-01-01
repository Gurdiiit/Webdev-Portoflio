// Version "Every floor". One person goes from room to room of a building and does each job in
// turn; the visitor scrolls past like walking down the stairs. The page itself is plain: every
// word is in the HTML, nothing is pinned, and a room that is skipped is simply finished.
import { now, squash } from './spring.js';
import { shell } from './shell.js';
import { onBrand, wireBrand } from './common.js';
import { Hand } from './hand.js';
import { ROOMS, pop } from './rooms.js';
import { chest as Chest } from './chest.js';

const { talk } = shell('heavy');
const house = document.querySelector('[data-house]');
const $ = (s, el = house) => el.querySelector(s);
const $$ = (s, el = house) => [...el.querySelectorAll(s)];
const sleep = (s) => new Promise((r) => setTimeout(r, s * 1000));
house.classList.add('is-live');

const hand = new Hand($('[data-hand]'), house);
const you = new Hand($('[data-you]'), house);

/* ---------- rooms ---------- */
const rooms = $$('[data-room]').map((el) => {
  const id = el.dataset.room, room = ROOMS[id];
  if (id !== 'feel') el.setAttribute('aria-hidden', 'true'); // pictures of what the words say
  el.innerHTML = `<div class="room__stage"><i class="room__light"></i>${room.html}</div>${id === 'open' ? '' : '<i class="room__dark"></i>'}`;
  // the window's own light, on the wall around it
  const win = document.createElement('div'), spill = document.createElement('i');
  win.className = 'win'; win.dataset.lamp = id; spill.className = 'spill';
  el.replaceWith(win); win.append(spill, el);
  const q = (s) => el.querySelector(s), qq = (s) => [...el.querySelectorAll(s)];
  room.ready?.({ $: q, $$: qq });
  return { id, el, spill, room, q, qq, seen: 0, state: 'waiting' };
});
/* ---------- the workshop: no picture this time, the chest itself is the job ---------- */
const box = $('[data-chest]'), aside = () => (innerWidth > 899 ? 0.985 : 0.62);
// the hand comes along to whichever drawer the visitor opens
const chest = Chest(box, (u, { y }) => {
  talk.update();
  if (playing || !hand.el.classList.contains('is-here')) return;
  const r = u.lip.getBoundingClientRect(), h = house.getBoundingClientRect();
  hand.to(r.left - h.left + r.width * aside(), y - scrollY - h.top + r.height * 0.7);
});
rooms.splice(rooms.length - 1, 0, { id: 'kit', el: box, spill: box, q: (s) => box.querySelector(s), qq: (s) => [...box.querySelectorAll(s)], seen: 0, state: 'waiting', room: {
  async show({ go, wait }) {
    if (chest.out || now.fast) return; // somebody was quicker, or has gone past
    const [first, second] = chest.units;
    await go(first.lip, 0.5, 0.6, 'travel');
    if (chest.out || now.fast) return;
    hand.click();
    await wait(0.12);
    const { far } = chest.pull(first); talk.update();
    hand.to(hand.x.goal, hand.y.goal + far, 'land'); // the hand goes with the drawer
    await wait(0.95);
    if (chest.out === first) await go(second.lip, aside(), 0.7);
  },
} });
const fit = () => rooms.forEach((r) => r.el.style.setProperty('--k', (r.el.clientWidth / 480).toFixed(4)));
fit();

let playing = null;
// Play a room's job. With `fast` it is finished at once, without the hand.
async function play(r, fast = false) {
  r.state = 'playing';
  let skip;
  const skipped = new Promise((done) => { skip = done; });
  const until = (p) => Promise.race([p, skipped]);
  const ctx = {
    $: r.q, $$: r.qq, el: r.el, hand, you,
    fast: () => now.fast,
    wait: (s) => (now.fast ? null : until(sleep(s))),
    go: (el, x, y, kind) => (now.fast ? null : until(hand.go(el, x, y, kind))),
    sweep: (spots, s, pass) => (now.fast ? spots.forEach((_, i) => pass?.(i)) : until(hand.sweep(spots, s, pass))),
    async type(el, gap) {
      const text = el.textContent;
      for (let i = 1; i <= text.length && !now.fast; i++) { el.textContent = text.slice(0, i); await until(sleep(gap)); }
      el.textContent = text;
    },
    day: () => $('.street').classList.add('is-day'),
    key: handOver,
    last,
  };
  r.finish = async () => { now.fast = true; skip(); await r.done; now.fast = false; };
  if (fast) now.fast = true;
  else { playing = r; comeIn(r.el); }
  r.el.classList.add('is-on'); r.spill.classList.add('is-on');
  // a room that fails must never hold up the ones after it
  r.done = r.room.show(ctx).catch((e) => console.error(`room ${r.id}:`, e)).then(() => { r.state = 'done'; if (playing === r) playing = null; });
  await r.done;
  if (fast) now.fast = false;
}
// If the hand was left far behind it steps in from the edge of the window instead of flying
// the whole height of the page.
function comeIn(el) {
  const y = hand.spot(el, 0.5, 0.5)[1];
  if (!hand.el.classList.contains('is-here') || Math.abs(hand.y.x - y) > innerHeight * 1.1) hand.place(...hand.spot(el, 0.96, hand.y.x < y ? -0.12 : 1.12));
}

let choosing = false;
async function next() {
  if (choosing) return;
  choosing = true;
  for (;;) {
    for (const r of rooms) if (r.state === 'waiting' && r.gone) await play(r, true);
    // the room in front of the visitor comes first: one that is half gone is finished at once
    const nearest = Math.max(0, ...rooms.filter((r) => r.state === 'waiting').map((r) => r.seen));
    if (playing && (playing.seen < 0.3 || nearest > playing.seen + 0.3)) await playing.finish();
    if (playing) break;
    const r = rooms.find((o) => o.state === 'waiting' && o.seen >= (o.id === 'open' ? 0.5 : 0.55));
    if (!r) break;
    play(r).then(next);
  }
  choosing = false;
}
const watch = new IntersectionObserver((entries) => {
  for (const e of entries) {
    const r = rooms.find((o) => o.el === e.target);
    r.seen = e.intersectionRatio;
    r.gone = e.boundingClientRect.bottom < 0;
  }
  next();
}, { threshold: [0, 0.2, 0.3, 0.4, 0.5, 0.55, 0.7, 0.85, 1] });
rooms.forEach((r) => watch.observe(r.el));
// somebody who walks the page with the Tab key gets the light on as well
house.addEventListener('focusin', (e) => {
  const r = rooms.find((o) => o.el.contains(e.target));
  if (r && r.state === 'waiting' && r.id !== 'kit' && e.target.matches(':focus-visible')) r.el.scrollIntoView({ block: 'center', behavior: 'smooth' });
});

/* ---------- the board: one name against every job ---------- */
const names = $$('.board i'), lamps = $$('.board .lamp'), field = $('.board input');
const YOURS = lamps.findIndex((l) => l.dataset.lamp === 'open');
const signed = (i) => { pop(names[i], 0, 0.4); lamps[i < YOURS ? i : i + 1].classList.add('is-on'); };
async function sign() {
  const all = names.map((_, i) => i), finish = () => { now.fast = true; all.forEach(signed); now.fast = false; };
  if (scrollY > innerHeight * 0.6) { finish(); return; }
  hand.place(...hand.spot($('[data-lobby]'), 0.62, 0.62));
  await sleep(1.15); // the light first, then the button, then the hand
  if (playing) { finish(); return; }
  // down the board in one go, a window lights up at every name
  await Promise.race([hand.sweep(all.map((i) => [names[i], 0.9, 0.6]), 1.7, signed), sleep(3)]);
  if (playing) { finish(); return; }
  await sleep(0.25);
  if (playing) return;
  // one place is the visitor's to fill
  await hand.go(field, 0.06, 0.86);
  hand.click(); squash(field, 0.06);
  field.parentElement.classList.add('is-asking');
  await sleep(1.1);
  // and back to the desk, so no row stays covered
  if (!playing) hand.go($('[data-lobby]'), 0.68, 0.66);
}
// the ground floor lights up when it has the visitor's name on it
onBrand((n) => lamps[YOURS].classList.toggle('is-on', !!n));
field.addEventListener('keydown', (e) => { if (e.key === 'Enter') { field.blur(); $('#gap').scrollIntoView({ behavior: 'smooth' }); } });

/* ---------- the key ---------- */
// It goes to the visitor's own pointer when there is one on the street, else to a second hand
// that waits at the door.
let mouse = null;
const trail = () => { if (mouse) { const h = house.getBoundingClientRect(); you.to(mouse[0] - h.left, mouse[1] - h.top); } };
addEventListener('pointermove', (e) => { mouse = e.pointerType === 'mouse' ? [e.clientX, e.clientY] : null; if (you.holds) trail(); }, { passive: true });
document.documentElement.addEventListener('pointerleave', () => { mouse = null; });
async function handOver() {
  const street = $('.street').getBoundingClientRect(), door = rooms.find((r) => r.id === 'open').q('.s-door');
  const own = !!mouse && mouse[1] > street.top && mouse[1] < street.bottom;
  you.el.classList.toggle('is-own', own);
  if (now.fast) { you.el.classList.add('has-key'); if (!own) you.place(...you.spot(door, 0.62, 0.72)); return; }
  hand.el.classList.add('has-key');
  if (own) { const h = house.getBoundingClientRect(); you.place(mouse[0] - h.left, mouse[1] - h.top); }
  else { you.place(...you.spot(door, 1.5, 1.24)); await you.go(door, 0.62, 0.72); }
  await sleep(0.15);
  hand.to(you.x.goal - 34, you.y.goal - 6);
  await sleep(0.42);
  hand.click();
  hand.el.classList.remove('has-key');
  you.el.classList.add('has-key');
  squash(you.el.querySelector('.key'), 0.14);
  you.holds = own;
  await sleep(0.3);
}

/* ---------- the last word ---------- */
// One tap on the lime button, wherever it is, and the hand goes back to the plot to wait there.
async function last(plot) {
  if (now.fast) return;
  hand.el.classList.add('is-last');
  await hand.go(talk.el, 0.8, 0.72);
  hand.click(); talk.knock(4);
  await sleep(0.55);
  hand.go(plot, 0.55, 0.955);
}
addEventListener('scroll', () => { if (you.holds) trail(); }, { passive: true });

/* ---------- names and sizes ---------- */
wireBrand(house);
onBrand((n) => { $('[data-first]').textContent = (n || 'Your store').trim()[0].toUpperCase(); });
let width = innerWidth;
addEventListener('resize', () => { if (innerWidth === width) return; width = innerWidth; fit(); hand.again(); });
// It starts as soon as the letters of the opening are there. The ones in the rooms may come later.
const letters = Promise.all(["560 20px 'DL Wide'", "500 16px 'DL Text'"].map((f) => document.fonts.load(f))).catch(() => {});
Promise.race([letters, sleep(1.2)]).then(() => { fit(); sign(); setTimeout(() => talk.enter(), 620); });
document.fonts.ready.then(fit);
