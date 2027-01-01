// Solutions, as a phone: nine numbered keys and a wall of discs for a screen. Every key has two
// sides. The front is the problem in the owner's words, and the back is what fixes it. Dial one
// and the wall turns over to the problem, then the key and the wall turn over together, and
// what is left on the screen is the fix, working, to be played with.
import { SOLUTIONS, SOLUTIONS_PAGE as T, got, project, talkTo } from '../content.js';
import { Spring, drawing, after, every, clamp, FEEL } from '../springs.js';
import { letters, make, esc, $, $$, onWidth, watch, remember, isPhone, touch } from '../kit.js';
import { toss } from '../talk.js';
import { shell } from '../shell.js';
import { handed } from '../carry.js';
import { sample, warm } from '../samples/index.js';
import { visit } from '../samples/visit.js';
import { wall, PAGE } from './wall.js';
import { plate } from './plate.js';
import { go, land } from './go.js';
import { dotsIn, write } from './settle.js';
import './dots.css';
import './solutions.css';

const files = import.meta.glob('./sides/*.webp', { query: '?url', import: 'default', eager: true });
const landing = land(), page = $('#page'), side = (t, i, s) => `<span class="num__s num__${t}"><i class="disc"></i><em>${i + 1}</em><b>${esc(t === 'a' ? s.before : s.after)}</b><small>${esc(t === 'a' ? s.pain : s.menu)}</small></span>`;
page.innerHTML = `
  <section class="con con--nine"><h1>${T.title}</h1><p class="con__line">${T.line}</p>
    <div class="scr"><div class="scr__in"></div></div>
    <div class="under">
      <div class="tell" aria-live="polite"><h2></h2><p></p></div>
      <div class="more"><button class="plate undo" type="button"><span>${T.fix}</span></button><p class="gets__proof" hidden></p></div>
      <div class="gets"><h3>${T.gets}</h3><p class="gets__result" hidden></p><ul></ul></div>
    </div>
    <div class="pad pad--nine" role="group" aria-label="${T.title}" data-talk-clear>
      ${T.groups.map((g) => `<p class="pad__group"><b>${esc(g.name)}</b><span>${esc(g.line)}</span></p>${SOLUTIONS.map((s, i) => (s.group === g.id ? `<button class="num" type="button" aria-pressed="false" style="--tint:${s.tint}"><span class="sr">${esc(s.name)}. ${esc(s.pain)}</span><span class="num__in" aria-hidden="true">${side('a', i, s)}${side('b', i, s)}</span></button>` : '')).join('')}`).join('')}
      <button class="plate add" type="button" aria-pressed="false"><span><i class="disc"></i><b>${T.add}</b></span></button><div class="pad__talk"><a data-talk-dock data-says data-fill="1.3" href="/contact/">Let’s talk</a></div>
    </div>
  </section>
  <p class="first">${T.first}</p>
  <section class="after"><p>${T.other.title} ${T.other.text}</p><a class="plate" href="${talkTo({ need: 'other' })}"><span>${T.other.link}</span></a></section>`;
const talk = shell({ list: true, go: (it, a, e) => go(it, a, e, { talk }) });

const scr = $('.scr'), inn = $('.scr__in'), head = $('.tell h2'), text = $('.tell p'), undo = $('.undo'), add = $('.add'), gets = $('.gets ul'), proof = $('.gets__proof'), result = $('.gets__result');
const W = wall(scr, { cell: isPhone() ? 7 : 9, glass: true, speed: 1.22 });
const pic = (r, s) => (W ? W.picture(files[`./sides/${SOLUTIONS[r].id}-${s}.webp`]) : null);

// ---------- a key with two sides ----------
const TIP = { response: 0.16, damp: 0.86 }, TURN = { response: 0.4, damp: 0.42 };
const keys = $$('.num').map((el, i) => {
  const s = SOLUTIONS[i], face = $('.num__in', el), disc = $$('.disc', el);
  const d = drawing(() => { const a = turn.x * 180 + tip.x * -13; face.style.transform = `translate3d(0,${(Math.max(0, tip.x) * 2).toFixed(2)}px,0) rotateX(${a.toFixed(2)}deg)`; });
  const turn = d.spring(-0.5, TURN), tip = d.spring(0, TIP); d.draw();
  const lit = new Spring(1, FEEL.pop, (x) => disc.forEach((e) => { e.style.transform = x === 1 ? '' : `scale(${x.toFixed(3)})`; }));
  let down = false; const on = () => { down = true; tip.go(1, TIP); }, off = () => { if (down) { down = false; tip.go(0, { response: 0.36, damp: 0.34 }); } };
  el.addEventListener('pointerdown', on); for (const e of ['pointerup', 'pointerleave', 'pointercancel']) el.addEventListener(e, off);
  el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { on(); after(0.09, off); } });
  return { el, s, i, fixed: false, over: (v) => turn.go(v ? 1 : 0, TURN), tap() { on(); after(0.1, off); }, light(v) { disc.forEach((e) => e.classList.toggle('is-lit', v)); lit.set(0.5).go(1); } };
});

// ---------- the screen ----------
// What is on it is always the sample itself. The wall only appears to turn it over: it is glass
// until a disc starts to turn, and what comes up on the back is a picture of what is next.
let cur = -1, now = null, tick = 0, spot = null, off = null;
const mid = () => [scr.clientWidth / 2, scr.clientHeight / 2];
const from = () => { const p = spot; spot = null; if (!p) return mid(); const b = scr.getBoundingClientRect(); return W.clampTo(p[0] - b.left, p[1] - b.top); };
const calm = () => { if (off) off(); off = null; };
// pressed again in the middle of a turn, the new one sweeps over the discs as they are; lies: which picture stands for the page under them
const half = W && W.sheet(); let lies = null; const under = () => (lies ? pic(...lies) : null);
const over = (to, page, way, side, done, wide) => { const a = W.turning ? W.still(half, page) : ask || PAGE; ask = null; rest(true); W.turn(a, to, ...from(), way, () => { lies = side; done(); W.show(false); }, wide); };

async function choose(r, e) {
  if (r === cur) { if (now && now.ready) now.fixed ? hurt(e) : mend(e); return; }
  const my = ++tick; calm(); cur = r; scr.parentNode.classList.remove('is-asking'); const s = SOLUTIONS[r], k = keys[r]; if (e) spot = [e.clientX, e.clientY];
  keys.forEach((o) => o.el.setAttribute('aria-pressed', o.i === r)); k.fixed = false; k.over(false); say(r, false); visit.read(s.id);
  talk.say(s.talk, { need: s.id }); listed(); if (now && now.smp) now.smp.hold();
  const host = make(`<div class="scr__site" style="--tint:${s.tint}"></div>`), was = now, me = now = { r, host, smp: null, fixed: false, ready: false };
  inn.append(host); const [smp, a, page] = await Promise.all([sample(host, s.id, { skin: 'dots' }), pic(r, 'a'), under()]); pic(r, 'b');
  if (my !== tick) { smp.stop(); host.remove(); return; }
  me.smp = smp; const land = () => { if (was) clear(was); $$('.scr__site', inn).forEach((h) => { if (h !== host) h.remove(); }); host.classList.add('is-on'); me.ready = true; if (my === tick) auto(); };
  if (W) over(a, page, 1, [r, 'a'], land, 0.3); else land();
  if (keys[r + 1]) after(1.5, () => { warm(SOLUTIONS[r + 1].id); pic(r + 1, 'a'); });
}
const clear = (o) => { if (o.smp) o.smp.stop(); o.host.remove(); };
// it shows the problem, then its own key is pressed
const auto = () => { off = after(0.5, () => { keys[cur].tap(); off = after(0.1, () => mend()); }); };

async function mend(e) {
  if (!now || !now.ready || now.fixed) return; calm(); const me = now, my = tick; if (e && e.clientX) spot = [e.clientX, e.clientY];
  me.fixed = keys[me.r].fixed = true; const [b, page] = await Promise.all([pic(me.r, 'b'), under()]); if (my !== tick) return;
  keys[me.r].over(true); say(me.r, true);
  const land = () => { me.smp.fix(true); if (my === tick && seen) me.smp.demo(0.2); };
  if (W) over(b, page, 1, [me.r, 'b'], land); else land();
}
async function hurt(e) {
  calm(); const me = now, my = tick; if (e && e.clientX) spot = [e.clientX, e.clientY]; me.smp.hold(); me.fixed = keys[me.r].fixed = false; const [a, page] = await Promise.all([pic(me.r, 'a'), under()]); if (my !== tick) return;
  keys[me.r].over(false); say(me.r, false); const land = () => me.smp.undo(); if (W) over(a, page, -1, [me.r, 'a'], land); else land();
}

// ---------- the words beside it ----------
// the list, a result and the projects to look at
function offer(r) {
  if (offer.r === r) return; offer.r = r; const s = SOLUTIONS[r];
  gets.innerHTML = s.gets.map((g) => `<li><i class="disc"></i><span>${got(g)}</span></li>`).join(''); result.hidden = !s.result; result.textContent = s.result || '';
  proof.hidden = !s.proof.length; proof.innerHTML = s.proof.length ? `${T.like} ${s.proof.map((id) => `<a href="/work/${id}/">${esc(project(id).client)}</a>`).join('')}` : '';
  $('.gets').style.setProperty('--tint', s.tint);
}
function say(r, fixed) {
  const s = SOLUTIONS[r]; head.classList.toggle('is-pain', !fixed); write(head, fixed ? s.name : s.pain); write(text, fixed ? s.line : ''); undo.firstElementChild.textContent = fixed ? T.undo : T.fix;
  offer(r);
  $$('li', gets).forEach((li, i) => {
    const d = li.firstElementChild; if (!li.turn) li.turn = new Spring(0, { response: 0.34, damp: 0.42 }, (x) => { d.style.transform = `rotateX(${(x * 180).toFixed(1)}deg)`; d.classList.toggle('is-lit', x > 0.5); });
    const my = tick; after(fixed ? 0.15 + i * 0.07 : 0, () => { if (tick !== my || keys[r].fixed !== fixed) return; li.classList.toggle('is-on', fixed); li.turn.go(fixed ? 1 : 0); if (fixed) dotsIn(li.lastElementChild, 0.4); });
  });
  if (fixed && s.result) dotsIn(result);
}
function listed() { const on = talk.has(SOLUTIONS[cur].id); add.setAttribute('aria-pressed', on); add.querySelector('b').textContent = on ? T.added : T.add; plate(add).flip.go(on ? 1 : 0); }

keys.forEach((k, r) => k.el.addEventListener('click', (e) => { remember(SOLUTIONS[r].id); choose(r, e.clientX ? e : null); }));
undo.addEventListener('click', () => { if (now && now.ready) now.fixed ? hurt() : mend(); }); plate(undo);
plate(add); add.addEventListener('click', () => {
  if (cur < 0) return; const s = SOLUTIONS[cur]; if (talk.has(s.id)) { talk.give(s.id); keys[cur].light(false); listed(); } else { keys[cur].light(true); plate(add).flip.go(1); add.setAttribute('aria-pressed', 'true'); add.querySelector('b').textContent = T.added; toss(add, talk, s.id, { colour: s.tint }); }
  visit.list($$('.num .is-lit').length / 2);
});
addEventListener('keydown', (e) => { if (e.target.closest('input, textarea') || e.metaKey || e.ctrlKey || e.altKey) return; const n = +e.key; if (n >= 1 && n <= 9) { keys[n - 1].tap(); remember(SOLUTIONS[n - 1].id); choose(n - 1); } });

// ---------- a look at the other side ----------
// While it is broken, the pointer turns over the discs it passes and the fix shows through. And
// a key under the pointer lets its own problem through at the edge of the screen.
let look = null; const k = new Spring(0, FEEL.settle, (v) => { if (W) W.ptr.k = Math.max(0, v); });
function rest(at) { look = null; if (at) k.set(0); else k.go(0); }
function peek(o, x, y, v) {
  if (!W || W.turning) return; W.ptr.x = x; W.ptr.y = y;
  if (look !== o) { look = o; W.lay(PAGE); W.under(o); if (!peek.off) peek.off = every(() => { if (W.turning) { peek.off(); peek.off = null; return; } W.draw(); if (!look && k.x < 0.01) { peek.off(); peek.off = null; W.show(false); } }); }
  k.go(v);
}
if (W && !touch) {
  scr.addEventListener('pointermove', async (e) => { if (!now || !now.ready || now.fixed || W.turning) return; const b = await pic(now.r, 'b'), s = scr.getBoundingClientRect(); if (now.fixed || W.turning) return; peek(b, e.clientX - s.left, e.clientY - s.top, 1); });
  scr.addEventListener('pointerleave', () => { if (look) rest(); });
  keys.forEach((o, r) => {
    o.el.addEventListener('pointerenter', async () => { warm(o.s.id); if (r === cur) return; const a = await pic(r, 'a'); if (!o.el.matches(':hover') || r === cur || W.turning) return; const b = o.el.getBoundingClientRect(), s = scr.getBoundingClientRect(); const [x, y] = W.clampTo(b.left + b.width / 2 - s.left, b.top + b.height / 2 - s.top); peek(a, x, y, 1); });
    o.el.addEventListener('pointerleave', () => { if (look) rest(); });
  });
}
scr.addEventListener('click', (e) => { if (now && now.ready && !now.fixed) mend(e); });

// ---------- it starts by asking ----------
// (what the first answer needs has its room from the start, or the foot of the page would move away under a finger)
const first = Math.max(0, SOLUTIONS.findIndex((s) => `#${s.id}` === location.hash)); scr.parentNode.classList.add('is-asking'); offer(first);
let ask = null;
if (W) {
  const c = document.createElement('canvas'), w = c.width = 960, h = c.height = 600, g = c.getContext('2d'); g.fillStyle = '#23262f'; g.fillRect(0, 0, w, h);
  const q = g.createLinearGradient(w * 0.3, 0, w * 0.7, h); ['#ffb685', '#ff8ca8', '#bd8cff', '#739aff'].forEach((v, i) => q.addColorStop(i / 3, v));
  ask = W.sheet(1); letters(() => { g.fillStyle = q; g.font = '700 560px Geist'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', w / 2, h / 2 + 26); ask && W.lay(ask.from(c, w, h)); });
}
let seen = true; watch(scr, (e) => { seen = e.isIntersecting; if (!now || !now.smp || !now.fixed) return; if (!seen) now.smp.hold(); }, { from: 0.3 });
onWidth(() => { if (W) W.size(); talk.update(); });
letters(() => {
  talk.update(); if (landing) after(0.08, landing.open);
  if (handed?.lime) talk.enter(handed.lime); else after(0.8, () => { const r = scr.getBoundingClientRect(); talk.enter({ x: r.right - 46, y: r.bottom - 40, size: 20, turn: true }); });
  if (W) W.size(); keys.forEach((o, i) => after(0.12 + i * 0.05, () => o.over(o.fixed)));
  after(0.95, () => { if (cur < 0) choose(first); });
}, () => talk.update());
addEventListener('hashchange', () => { const n = SOLUTIONS.findIndex((s) => `#${s.id}` === location.hash); if (n >= 0) choose(n); });
window.__sol = { keys, W, choose, mend, hurt, clamp, show: (i) => choose(i), get now() { return now; } };
