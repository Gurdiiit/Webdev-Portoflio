// Solutions, on the same street before opening time. Nine shutters, and on each one the
// problem behind it, painted in the owner's words. Press one: it grows until it fills the
// block, light runs out from under it, and it rolls up on the thing that fixes it, working.
// Every shop that opens lets a little more morning into the sky.
import { SOLUTIONS, SOLUTIONS_PAGE as T, got, project, talkTo } from '../content.js';
import { drawing, after, clamp, lerp } from '../springs.js';
import { letters, esc, $, $$, onWidth, springy, remember, isPhone, touch } from '../kit.js';
import { toss } from '../talk.js';
import { shell } from '../shell.js';
import { handed } from '../carry.js';
import { sample, warm } from '../samples/index.js';
import { visit } from '../samples/visit.js';
import { shutter } from './shutter.js';
import { sky } from './sky.js';
import { block } from './block.js';
import { enter, away, rise } from './go.js';
import './shutters.css';
import './solutions.css';

const page = $('#page');
const unit = (s) => `
  <article class="unit" id="${s.id}" style="--tint:${s.tint}">
    <button class="unit__press" type="button" aria-expanded="false"><span class="sr">${esc(s.name)}. ${esc(s.pain)}</span></button>
    <div class="front"><div class="unit__in">
        <div class="unit__win"></div>
        <div class="unit__say">
          <h3>${esc(s.name)}</h3><p class="unit__line">${esc(s.line)}</p>${s.result ? `<p class="unit__result">${esc(s.result)}</p>` : ''}
          <ul>${s.gets.map((g) => `<li>${got(g)}</li>`).join('')}</ul>
          ${s.proof.length ? `<p class="unit__proof">${T.like} ${s.proof.map((id) => `<a href="/work/${id}/">${esc(project(id).client)}</a>`).join(' ')}</p>` : ''}
          <div class="keys" data-talk-clear><button class="key key--add" type="button" aria-pressed="false"><span>${T.add}</span></button><button class="key key--shut" type="button"><span>Close</span></button></div>
        </div></div><div class="front__dim"></div></div>
  </article>`;
page.innerHTML = `
  <section class="intro"><h1>${T.title}</h1><p>${T.line}</p></section>
  <div class="town">${T.groups.map((g) => `
    <section class="block" aria-label="${esc(g.name)}"><header class="block__sign"><div class="lot" aria-hidden="true"></div><h2>${esc(g.name)}</h2><p>${esc(g.line)}</p></header>${SOLUTIONS.filter((s) => s.group === g.id).map(unit).join('')}</section>`).join('')}
  </div>
  <p class="first">${T.first}</p>
  <section class="after"><p>${T.other.title} ${T.other.text}</p><a href="${talkTo({ need: 'other' })}">${T.other.link}</a></section>`;

const talk = shell({ list: true, go: (it, a, e) => (it.id ? enter(it.id, it.href, { talk, dawn }) : away(it.href, { at: [e.clientX, e.clientY], talk, dawn })) });
const dawn = sky({ low: 0.24 });
if (handed) { dawn.from(handed.sky); if (handed.lime) talk.enter(handed.lime); rise([$('.intro'), ...$$('.block__sign, .unit')], handed.spot); }
$$('.key').forEach(block);

// ---------- nine shutters ----------
const units = $$('.unit').map((el, i) => {
  const s = SOLUTIONS[i], front = $('.front', el);
  const sh = shutter(front, { onLight: (x) => el.style.setProperty('--open', x.toFixed(3)) });
  sh.el.insertAdjacentHTML('beforeend', `<p class="pain"><small>${esc(s.short)}</small>${esc(s.pain)}</p><p class="pain__sign">${esc(s.pain)}</p>`);
  const press = $('.unit__press', el), spring = springy(front, { deep: 0.04, wide: 0.012 });
  const down = () => spring.go(1, { response: 0.16, damp: 0.86 }), up = () => spring.go(0, { response: 0.44, damp: 0.4 });
  press.addEventListener('pointerdown', down); for (const e of ['pointerup', 'pointerleave', 'pointercancel']) press.addEventListener(e, up);
  if (!touch) { press.addEventListener('pointerenter', () => { if (open !== i) { warm(s.id); look(i); } }); press.addEventListener('pointerleave', () => { if (open !== i) look(-1); }); }
  press.addEventListener('focus', () => { if (open < 0 && press.matches(':focus-visible')) look(i); }); press.addEventListener('blur', () => { if (at === i && !isPhone()) look(-1); });
  const u = { el, s, front, sh, press, win: $('.unit__win', el), add: $('.key--add', el), box: el.parentNode, smp: null, i };
  press.addEventListener('click', () => show(open === i ? -1 : i));
  $('.key--shut', el).addEventListener('click', () => { show(-1); press.focus({ preventScroll: true }); });
  u.add.addEventListener('click', () => {
    if (talk.has(s.id)) { talk.give(s.id); mark(u, false); } else { toss(u.add, talk, s.id, { colour: s.tint }); mark(u, true); }
    visit.list($$('.unit.is-listed').length);
  });
  return u;
});
function mark(u, on) { u.el.classList.toggle('is-listed', on); u.add.setAttribute('aria-pressed', on); u.add.firstElementChild.textContent = on ? T.added : T.add; }

const REST = 0.022; // how far a shut shutter stands off the ground: enough for a line of light

// ---------- the building beside each row ----------
// The shutter it belongs to stands a little higher than the others, so the two are seen together.
// A mouse points at one; on a phone it is the one nearest the middle of the screen; and while
// nobody does anything, one of the three changes every few seconds.
const ROWS = T.groups.length, EACH = units.length / ROWS, shown = Array.from({ length: ROWS }, (_, r) => r * EACH), row = (i) => Math.floor(i / EACH);
let land = null, at = -1, tour = null, left = 12;
const lift = (i) => { const u = units[i]; if (i !== open) u.sh.leak(i === at ? (isPhone() ? 0.15 : 0.2) : land && shown[row(i)] === i ? 0.06 : REST); };
function stand(i) { const r = row(i), was = shown[r]; if (was === i) return; shown[r] = i; if (land) land.show(r, units[i].s.id, isPhone() || open >= 0 ? [0, 2.3] : [3.2, 0.3]); lift(was); }
function look(i) {
  const was = at; if (was === i) return; at = i; if (was >= 0) lift(was);
  if (i >= 0) { stand(i); lift(i); left = 12; } else if (open >= 0) stand(open);
  if (land) land.light(i >= 0 ? row(i) : open >= 0 ? row(open) : null); rest();
}
function rest() { // one change every few seconds, a dozen at most
  if (tour) tour(); tour = null; if (!land || isPhone() || at >= 0 || open >= 0 || left <= 0) return;
  tour = after(5.2, () => { left--; const r = (ROWS * 100 - left) % ROWS, i = r * EACH + ((shown[r] + 1) % EACH); stand(i); units[i].sh.leak(0.2); after(1.1, () => lift(i)); rest(); });
}
function near() { // on a phone: the one nearest the middle of the screen
  if (!isPhone() || open >= 0 || !land) return; const line = innerHeight * 0.52; let best = -1, far = 90;
  units.forEach((u) => { const b = u.el.getBoundingClientRect(), d = Math.abs(b.top + b.height / 2 - line); if (d < far) { far = d; best = u.i; } });
  if (best !== at) look(best);
}
let soon = null; addEventListener('scroll', () => { if (isPhone() && !soon) soon = after(0.09, () => { soon = null; near(); }); }, { passive: true });
const grounds = $$('.lot'); grounds.forEach((el, r) => { el.addEventListener('click', () => { const i = shown[r]; if (open !== i) show(i); }); });
const build = () => import('./lots.js').then(({ lots }) => lots(grounds, { phone: isPhone() })).then((o) => { land = o; grounds.forEach((_, r) => after(r * 0.16, () => { o.show(r, units[shown[r]].s.id); lift(shown[r]); })); after(1, () => { if (scrollY > 40) near(); rest(); }); });

let open = -1, busy = false, next = null; const lit = new Set();
const fit = (u, big) => u.sh.fit({ hold: big ? sign() : 1 });
const sign = () => (isPhone() ? 88 : 52);

// ---------- one of them grows, the rest make room ----------
const others = () => [$('.intro'), ...$$('.block__sign'), ...units.map((u) => u.el), $('.first'), $('.after'), $('body > footer')];
const box = (e) => { const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; };
let list = [], grow = null, shrink = null;
// the header stays away from an opened shutter that needs the whole window, until somebody scrolls on
const bar = $('body > header'), alone = (y) => { alone.y = y; document.documentElement.classList.toggle('is-full', y >= 0); };
addEventListener('scroll', () => { if (alone.y >= 0 && Math.abs(scrollY - alone.y) > 90) alone(-1); }, { passive: true });
const d = drawing(() => {
  const v = go.x, t = 1 - v;
  for (const m of list) m.e.style.transform = t === 0 ? '' : `translate3d(${(m.x * t).toFixed(2)}px,${(m.y * t).toFixed(2)}px,0)`;
  // a: how it looked, b: how it will look. The sheet is always drawn at its large size.
  for (const [o, k] of [[grow, v], [shrink, t]]) {
    if (!o) continue; const { u, small, big, dx, dy } = o, f = u.front;
    if (isPhone()) { const cut = Math.max(0, (big.h - small.h) * (1 - k)); f.style.transform = `translate3d(0,${(dy * t).toFixed(2)}px,0)`; f.style.clipPath = `inset(0 0 ${cut.toFixed(2)}px 0 round 10px)`; u.sh.hang(cut); }
    else f.style.transform = `translate3d(${(dx * t).toFixed(2)}px,${(dy * t).toFixed(2)}px,0) scale(${lerp(small.w / big.w, 1, k).toFixed(4)},${lerp(small.h / big.h, 1, k).toFixed(4)})`;
  }
});
const go = d.spring(1, { response: 0.56, damp: 0.8 });

function move(was, now) {
  const all = others(), A = all.map(box), a = now >= 0 ? box(units[now].front) : null, z = was >= 0 ? box(units[was].front) : null, y0 = scrollY;
  if (was >= 0) { const u = units[was]; u.el.classList.remove('is-open'); u.box.classList.remove('is-open'); u.press.setAttribute('aria-expanded', 'false'); }
  if (now >= 0) { const u = units[now]; u.el.classList.add('is-open'); u.box.classList.add('is-open'); u.press.setAttribute('aria-expanded', 'true'); u.front.style.transform = ''; }
  all.forEach((e) => { e.style.transform = ''; });
  // walk up to it: the page jumps there at once, and the springs carry everything along
  if (now >= 0) {
    // in a low window it goes up as far as it takes to keep the corner free for the lime button; where that leaves no room for the header, the header goes
    const u = units[now], b = box(isPhone() ? u.el : u.box), room = innerHeight - b.h, c = talk.corner, last = room - (c ? c.foot + c.h + 12 : 0), under = bar.offsetHeight + 10;
    const at = isPhone() ? 10 : Math.max(10, Math.min(room / 2, last)), full = isPhone() || under > last, to = scrollY + b.y - (full ? at : Math.max(at, under));
    scrollTo({ top: to, behavior: 'instant' }); alone(full ? to : -1);
  } else { alone(-1); if (z) scrollTo({ top: y0, behavior: 'instant' }); }
  const B = all.map(box), near = (r) => r.y < innerHeight + 200 && r.y + r.h > -200;
  list = all.map((e, i) => ({ e, x: A[i].x - B[i].x, y: A[i].y - B[i].y, on: near(A[i]) || near(B[i]) })).filter((m) => m.on && m.e !== units[now]?.el && m.e !== units[was]?.el);
  grow = shrink = null;
  if (now >= 0) { const u = units[now], b = box(u.front); grow = { u, small: a, big: b, dx: a.x - b.x, dy: a.y - b.y }; fit(u, true); u.el.style.zIndex = 3; }
  if (was >= 0) {
    const u = units[was], c = box(u.el); Object.assign(u.front.style, { position: 'absolute', left: 0, top: 0, width: `${z.w}px`, height: `${z.h}px` }); u.el.style.zIndex = 2;
    shrink = { u, small: c, big: z, dx: z.x - c.x, dy: z.y - c.y };
  }
  go.set(0).go(1);
}
function settle() { // put the shut one back into the row at its own size
  if (shrink) { const { u } = shrink; u.front.removeAttribute('style'); u.sh.hang(0); u.el.style.zIndex = ''; if (u.smp) { u.smp.stop(); u.smp = null; } fit(u, false); lift(u.i); near(); }
  if (grow) { const { u } = grow; u.front.style.transform = ''; u.front.style.clipPath = ''; u.sh.hang(0); }
  list.forEach((m) => { m.e.style.transform = ''; }); shrink = null; list = []; talk.update();
}

function show(i) {
  if (busy) { next = i; return; } if (i === open) return;
  busy = true; const was = open, u = units[i]; open = i;
  if (was >= 0) { if (units[was].smp) units[was].smp.hold(); units[was].sh.close(); units[was].el.classList.remove('is-lit'); }
  if (u) { warm(u.s.id); u.sh.x.go(0, { response: 0.2, damp: 0.7 }); stand(i); } at = -1; if (land) land.light(u ? row(i) : null); rest();
  talk.say(u && !isPhone() ? u.s.talk : '', u ? { need: u.s.id } : null); remember(u ? u.s.id : '');
  after(was >= 0 ? 0.24 : 0.05, () => {
    move(was, i);
    if (u) sample(u.win, u.s.id, { skin: 'shutters' }).then((o) => { if (open !== i || u.smp) return o.stop(); u.smp = o; o.fix(true); });
    after(0.36, () => { if (u) { u.sh.leak(0.03); if (!lit.has(i)) { lit.add(i); dawn.rise(Math.min(1, lit.size / 6)); } } });
    after(0.5, () => { if (u) { u.sh.open(); u.el.classList.add('is-lit'); } });
    after(0.72, () => { settle(); busy = false; if (next !== null) { const n = next; next = null; show(n); } });
    after(1.15, () => { if (open === i && u && u.smp) u.smp.demo(0.2); });
  });
}

const layAll = () => units.forEach((u) => { fit(u, u.i === open); });
letters(() => {
  layAll(); units.forEach((u, i) => after(0.2 + i * 0.05, () => lift(i)));
  // one of them lifts for a moment, so it is plain that they open
  after(1.5, () => { if (open < 0 && at < 0) { units[0].sh.leak(0.24); after(0.7, () => lift(0)); } });
  after(0.3, build);
  talk.update(); after(1, () => { const r = units.at(-1).front.getBoundingClientRect(); talk.enter({ x: r.right - 70, y: Math.min(innerHeight - 90, r.bottom - 14), size: 30, fall: 520 }); });
  const from = units.findIndex((u) => `#${u.s.id}` === location.hash); if (from >= 0) after(0.6, () => show(from));
}, () => layAll());
addEventListener('hashchange', () => { const n = units.findIndex((u) => `#${u.s.id}` === location.hash); if (n >= 0) show(n); });
const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { visit.read(e.target.id); io.unobserve(e.target); } }), { threshold: 0.9 }); units.forEach((u) => io.observe(u.el));
addEventListener('keydown', (e) => { if (e.key === 'Escape' && open >= 0) { const u = units[open]; show(-1); u.press.focus({ preventScroll: true }); } });
onWidth(() => { layAll(); talk.update(); if (land) land.fit(); });
window.__sol = { units, show, go, clamp };
