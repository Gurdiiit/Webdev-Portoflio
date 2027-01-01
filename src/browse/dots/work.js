// Work, as one device: a wall of discs for a screen and soft keys under the thumb. A key turns
// the wall over to that project. Every project has two sides: the front is what its customers
// see, the back is what was built to make it work.
import { WORK, WORK_PAGE as T, SOLUTIONS, talkTo } from '../content.js';
import { Spring, after, every, clamp, FEEL } from '../springs.js';
import { letters, make, esc, $, $$, onWidth, watch, remember, isPhone, touch, brand } from '../kit.js';
import { shell } from '../shell.js';
import { handed } from '../carry.js';
import { pane } from '../pane.js';
import { still } from '../parts/stills.js';
import { wall } from './wall.js';
import { plate } from './plate.js';
import { go, land } from './go.js';
import { plain } from './spell.js';
import './dots.css';

const landing = land();
const page = $('#page'), names = [...WORK.map((w) => w.word), T.yours.word];
page.innerHTML = `
  <section class="con"><h1>${T.title}</h1>
    <div class="scr"><div class="scr__in"></div><input class="scr__field" type="text" maxlength="18" autocomplete="organization" autocapitalize="words" spellcheck="false" enterkeyhint="done" aria-label="${T.yours.field}" hidden></div>
    <div class="info"><div class="info__say" aria-live="polite"><b></b><p></p></div><a class="plate open"><span>${T.open}</span></a><a class="plate like"><span>${T.like}</span></a></div>
    <div class="sides" role="group" aria-label="${T.built}"></div>
    <div class="pad" role="group" aria-label="Projects" data-talk-clear>${names.map((n, i) => `<button class="plate dial" type="button" aria-pressed="false" style="--tint:${WORK[i] ? WORK[i].tint : '#ffb27d'}"><span><i class="disc"></i><b>${esc(n)}</b><em>${i + 1}</em></span></button>`).join('')}<div class="pad__talk"><a data-talk-dock data-says data-fill="1.3" href="/contact/">Let’s talk</a></div></div>
  </section>
  <section class="after"><p>${T.end.text}</p><a class="plate" href="/solutions/"><span>${T.end.link}</span></a></section>`;
const talk = shell({ list: true, go: (it, a, e) => go(it, a, e, { talk }) });

const scr = $('.scr'), inn = $('.scr__in'), sides = $('.sides'), say = $('.info__say'), open = $('.open'), like = $('.like'), field = $('.scr__field'), dials = $$('.dial');
const W = wall(scr, { cell: isPhone() ? 7 : 9 }); // the same sizes stand in dots.css (--disc)
let cur = -1, spot = null, tick = 0;

// ---------- a window for each project, one on top of the other ----------
const film = W && W.sheet(), half = W && W.sheet(), panes = WORK.map((w, r) => {
  const host = make('<div class="scr__site"></div>'); inn.append(host);
  const p = pane(host, w, {
    change(n, swap) { turn(r, n, () => { alone(r); return swap(); }, r); },
    onTurn(n, sec, theirs) { if (cur === r) mark(n, sec, theirs); },
  });
  return Object.assign(p, { host, w });
});
/** the wall belongs to one project at a time: the others stand still behind it */
const alone = (r) => panes.forEach((p, i) => { if (i !== r) p.rest(); });
const unlit = W && plain(W.sheet(1)); // what the page opens with
/** the picture on the wall right now, and the picture a side starts with */
const front = (p, n = p.now) => (n ? W.picture(still(p.w.key, p.list[n])) : W.picture(p.w.poster, p.w.trim));
function nowOn(r) {
  if (r < 0) return unlit; if (r === 6) return mine; const p = panes[r], v = p.film.el;
  if (p.shown === 0 && v.readyState >= 2 && v.videoWidth) { film.trim = p.w.trim || 0; return film.from(v, v.videoWidth, v.videoHeight); }
  return front(p, p.shown);
}
const place = () => { if (!spot) return [scr.clientWidth / 2, scr.clientHeight / 2]; const s = scr.getBoundingClientRect(); return W.clampTo(spot[0] - s.left, spot[1] - s.top); };
async function turn(r, n, swap, was) {
  const mineNow = ++tick;
  if (!W) { panes.forEach((p, i) => p.host.classList.toggle('is-on', i === r)); swap(); return; }
  const [a, b] = await Promise.all([nowOn(was), r === 6 ? mine : front(panes[r], n)]);
  if (mineNow !== tick) return;
  const go = () => W.turn(W.turning ? W.still(half) : a || b, b, // pressed again in the middle of a turn: the new one sweeps over the discs as they are
    ...place(), n === 0 && was === r ? -1 : 1, async () => { if (mineNow !== tick) return; await swap(); if (mineNow === tick && r !== 6) W.show(false); });
  go(); spot = null;
  panes.forEach((p, i) => p.host.classList.toggle('is-on', i === r));
}

// ---------- the two sides ----------
function mark(n, sec, theirs) {
  const w = WORK[cur];
  $$('.side', sides).forEach((k, j) => { const on = j === n; k.classList.toggle('is-on', on); k.classList.toggle('is-theirs', on && theirs); k.setAttribute('aria-pressed', on); k.flip.go(on ? 1 : 0); if (on) { k.style.setProperty('--sec', `${sec}s`); if (sides.scrollWidth > sides.clientWidth + 2) sides.scrollTo({ left: k.offsetLeft - sides.offsetLeft - 12, behavior: 'smooth' }); } });
  say.lastElementChild.textContent = n ? w.built[n - 1].gain : w.line;
}
function lay(r) {
  const w = WORK[r];
  if (!w) { sides.innerHTML = SOLUTIONS.map((s) => `<a class="plate chip" href="${talkTo({ need: s.id })}"><span>${esc(s.short)}</span></a>`).join(''); sides.classList.add('is-nine'); $$('.plate', sides).forEach((k) => plate(k)); say.firstElementChild.textContent = T.yours.title; say.lastElementChild.textContent = T.yours.after; open.hidden = like.hidden = true; return; }
  sides.classList.remove('is-nine'); open.hidden = like.hidden = false;
  sides.innerHTML = [{ name: T.site }, ...w.built].map((f, i) => `<button class="plate side" type="button" aria-pressed="false" style="--tint:${w.tint}"><span><i class="disc"></i><b>${esc(f.name)}</b><em>${i ? 'Back' : 'Front'}</em><u></u></span></button>`).join('');
  $$('.side', sides).forEach((k, n) => { k.flip = plate(k).flip; k.addEventListener('click', (e) => { spot = [e.clientX, e.clientY]; panes[r].pick(n); }); });
  say.firstElementChild.textContent = w.client; say.lastElementChild.textContent = w.line;
  open.href = `/work/${w.id}/`; like.href = talkTo({ need: w.need, kind: w.needKind, from: w.id });
}

// ---------- the keypad ----------
const flips = dials.map((k) => plate(k).flip);
function choose(r, e) {
  if (r === cur) return; const was = cur; cur = r;
  panes.forEach((p, i) => { if (i !== r) p.hold(); });
  if (e) spot = [e.clientX, e.clientY];
  flips.forEach((f, i) => { f.go(i === r ? 1 : 0); dials[i].setAttribute('aria-pressed', i === r); });
  lay(r); field.hidden = r !== 6;
  const w = WORK[r]; talk.say('', w ? { need: w.need, kind: w.needKind, from: w.id } : null);
  if (r === 6) write();
  turn(r, r === 6 ? 0 : panes[r].now, () => { alone(r); if (!w) return; mark(panes[r].now, 6, panes[r].theirs); if (seen) return panes[r].play(); }, was);
  if (w) panes[r].warm(); if (WORK[r + 1]) after(1.2, () => { W && front(panes[r + 1], 0); });
}
// the chosen one stands in the address: a reload opens the same
const NAMES = [...WORK.map((w) => w.id), 'yours'];
dials.forEach((k, r) => k.addEventListener('click', (e) => { remember(NAMES[r]); choose(r, e.clientX ? e : null); if (r === 6) { field.hidden = false; field.focus({ preventScroll: true }); } }));
addEventListener('keydown', (e) => { if (e.target.closest('input') || e.metaKey || e.ctrlKey || e.altKey) return; const n = +e.key; if (n >= 1 && n <= 7) { plate.tap(dials[n - 1]); remember(NAMES[n - 1]); choose(n - 1); } });

// ---------- the visitor's own name, spelled in discs ----------
const mine = W && W.sheet(1), pen = document.createElement('canvas'); let name = '';
function write() {
  if (!W) return; const w = 960, h = Math.round(w * scr.clientHeight / scr.clientWidth); pen.width = w; pen.height = h; const g = pen.getContext('2d');
  g.fillStyle = '#23262f'; g.fillRect(0, 0, w, h);
  const words = (name || T.yours.word).split(' ').filter(Boolean), lines = words.length > 1 && words.join(' ').length > 9 ? [words.slice(0, Math.ceil(words.length / 2)).join(' '), words.slice(Math.ceil(words.length / 2)).join(' ')] : [words.join(' ')];
  g.font = '700 100px Geist'; const long = Math.max(...lines.map((l) => g.measureText(l).width)), px = Math.min(h * (lines.length > 1 ? 0.4 : 0.52), 100 * w * 0.88 / long);
  const q = g.createLinearGradient(0, 0, w, 0); ['#ffb685', '#ff8ca8', '#bd8cff', '#739aff'].forEach((c, i) => q.addColorStop(i / 3, c)); g.fillStyle = name ? q : '#747b90';
  g.font = `700 ${px}px Geist`; g.textAlign = 'center'; g.textBaseline = 'middle'; lines.forEach((l, i) => g.fillText(l, w / 2, h / 2 + (i - (lines.length - 1) / 2) * px * 0.98 + px * 0.03));
  mine.from(pen, w, h);
}
const old = W && W.sheet(1), copy = document.createElement('canvas');
field.addEventListener('input', () => {
  copy.width = pen.width; copy.height = pen.height; copy.getContext('2d').drawImage(pen, 0, 0);
  name = field.value.replace(/\s+/g, ' ').trim(); brand.set(name); write(); if (!W) return;
  W.turn(W.turning ? W.still(half) : old.from(copy, copy.width, copy.height), mine, scr.clientWidth * clamp(0.2 + name.length * 0.07, 0.2, 0.8), scr.clientHeight / 2, 1);
});
field.addEventListener('keydown', (e) => { if (e.key === 'Enter') field.blur(); });
name = field.value = brand.get();

// ---------- the pointer turns discs over as it passes ----------
if (W && !touch) {
  const k = new Spring(0, FEEL.settle, (v) => { W.ptr.k = Math.max(0, v); });
  let off = null, on = false, busy = false;
  const begin = async (e) => {
    if (on || busy || W.turning || cur < 0 || cur === 6 || panes[cur].shown !== 0) return; busy = true; const p = panes[cur], r = cur;
    const b = await front(p, 1); busy = false; if (cur !== r || W.turning || p.shown !== 0) return;
    on = true; const v = p.film.el; const a = nowOn(r); W.lay(a.then ? await a : a); W.under(b); k.go(1);
    if (off) off(); off = every(() => { if (W.turning) { off(); off = null; on = false; return; } if (v.readyState >= 2 && v.videoWidth) film.from(v, v.videoWidth, v.videoHeight); W.draw(); if (!on && k.x < 0.01) { off(); off = null; W.show(false); } });
  };
  scr.addEventListener('pointermove', (e) => { const s = scr.getBoundingClientRect(); W.ptr.x = e.clientX - s.left; W.ptr.y = e.clientY - s.top; begin(e); });
  scr.addEventListener('pointerleave', () => { if (on) { on = false; k.go(0); } });
}
scr.addEventListener('click', (e) => { if (cur >= 6 || cur < 0 || (W && W.turning)) return; const p = panes[cur]; spot = [e.clientX, e.clientY]; p.pick((p.now + 1) % p.list.length); });

let seen = true; watch(scr, (e) => { seen = e.isIntersecting; const p = panes[cur]; if (!p) return; if (seen) p.play(); else p.rest(); }, { from: 0.3 });
onWidth(() => { if (W) W.size(); talk.update(); });
// the lime button is a disc of the wall that came loose: it drops into its place among the keys
letters(() => {
  if (W) W.size(); choose(Math.max(0, NAMES.indexOf(WORK.some((w) => w.id === handed?.id) ? handed.id : location.hash.slice(1)))); talk.update();
  if (landing) after(0.08, landing.open);
  if (handed?.lime) talk.enter(handed.lime); else after(1, () => { const r = scr.getBoundingClientRect(); talk.enter({ x: r.right - 46, y: r.bottom - 40, size: 20, turn: true }); });
}, () => talk.update());
window.__work = { choose, panes, W };
