// The page round the film: the door, the keys, the one line of help, the sound, the end and the print.
import { clock, day, number, place, rises } from './place.js';
import { createSound } from './sound.js';

const $ = (s) => document.querySelector(s), q = new URLSearchParams(location.search), body = document.body, root = document.documentElement;
const where = place(q.get('zone') || undefined), [next, after] = rises(where);
const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));

// ---- the door
const first = $('#first');
if (next && where.name) first.textContent = `Sunrise in ${where.name} is at ${clock(next, where.zone)}.`;
else if (!next) { first.textContent = `No sunrise in ${where.name} today.`; $('#second').textContent = 'Not yet.'; }
if (after) $('#due').textContent = `The next one is due at ${clock(after, where.zone)}.`;
const fonts = Promise.race([document.fonts.load('620 40px Archivo').catch(() => {}), wait(1500)]);
fonts.then(async () => { await wait(250); root.classList.add('said1'); await wait(q.has('fast') ? 0 : 1700); root.classList.add('said2'); });

// no keys, or too little memory for the real thing: these get the same night as a film
const phone = matchMedia('(hover: none) and (pointer: coarse)').matches && !q.has('test') || q.has('phone');
const sound = createSound({ base: './audio/' }); if (!phone) sound.load();
let reel = null, film = null, stage = null, parts = null, early = null, started = 0;

// ---- the line of help
const hint = $('#hint'), KEY = { space: 'Space', enter: 'Enter', l: '←', r: '→' };
const cap = (k, his, more = '') => `<kbd data-k="${k}" class="${his ? 'his' : ''} ${more}">${KEY[k] || k}</kbd>`;
const LINES = {
  again: () => `${cap('Any key', true)}<span>Again.</span>`, pour: () => `${cap('space', true, 'hold')}<span>Hold it. Pour.</span>`, ship: () => `${cap('enter', true)}<span>ships it.</span>`,
  pull: () => `${cap('l', true)}${cap('r', false)}<span>Left. Right. Left. Right.</span>`, hold: () => `${cap('space', true, 'hold')}<span>Hold it.</span>`, letgo: () => `${cap('space', true, 'down')}<span>Now let go.</span>`,
};
const THUMB = { hold: '<i></i><span>Hold it.</span>', letgo: '<i class="down"></i><span>Now let go.</span>' };
function say(x) { if (x) { hint.innerHTML = reel ? THUMB[x] : LINES[x](); hint.classList.add('on'); } else hint.classList.remove('on'); }
const turn = (side) => hint.querySelectorAll('kbd').forEach((k) => k.classList.toggle('his', k.dataset.k !== side));

// ---- keys, mouse, fingers
const KIND = { Space: 'space', Enter: 'enter', NumpadEnter: 'enter', ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r' };
const NOT = /^(Tab|Shift|Control|Alt|Meta|OS|CapsLock|NumLock|ScrollLock|Fn|F\d+|Dead|AudioVolume.*|MediaTrack.*|PrintScreen|Escape)/;
const playing = () => film && !['morning'].includes(film.S.beat);
function press(kind) {
  if (reel) return;
  sound.wake();
  if (!film || !root.classList.contains('ready')) { early = kind; return; }
  if (film.S.beat === 'door') { started = performance.now(); body.classList.add('still'); }
  film.press(kind);
  const k = hint.querySelector(`[data-k="${kind}"]`); if (k) { k.classList.remove('hold'); k.classList.add('down'); }
  if (kind === 'l' || kind === 'r') setTimeout(() => turn(kind), 60);
}
function release(kind) { film?.release(kind); const k = hint.querySelector(`[data-k="${kind}"]`); k?.classList.remove('down'); }
addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey || NOT.test(e.code) || NOT.test(e.key)) return;
  const at = document.activeElement; if ((e.code === 'Enter' || e.code === 'Space') && at && at.matches('a, button')) return;
  if (e.code === 'KeyM') { mute(); return; }
  if (reel) return;
  if (film && !playing()) return;
  const kind = KIND[e.code] || 'any'; if (kind !== 'any') e.preventDefault();
  if (!e.repeat) press(kind);
});
addEventListener('keyup', (e) => { const kind = KIND[e.code]; if (kind) release(kind); });
addEventListener('blur', () => film?.release('space'));
let side = 'r';
const canvas = $('#c');
canvas.addEventListener('pointerdown', (e) => {
  if (e.button) return; const b = film?.S.beat;
  if (b === 'pour' || b === 'hold') { canvas.setPointerCapture(e.pointerId); press('space'); } else if (b === 'ship') press('enter'); else if (b === 'pull') press(side = side === 'r' ? 'l' : 'r'); else if (!film || playing()) press('any');
});
for (const n of ['pointerup', 'pointercancel']) canvas.addEventListener(n, () => release('space'));
let idle = 0;
addEventListener('pointermove', (e) => { if (film) { film.input.mx = (e.clientX / innerWidth) * 2 - 1; film.input.my = (e.clientY / innerHeight) * 2 - 1; } if (Math.abs(e.movementX) + Math.abs(e.movementY) > 2) { body.classList.remove('still'); idle = performance.now(); } });

// ---- sound, skip, again
function mute() { const on = !sound.muted; sound.setMuted(on); reel?.mute(on); const b = $('#sound'); b.textContent = on ? 'Sound off' : 'Sound on'; b.setAttribute('aria-pressed', String(!on)); }
for (const b of ['#sound', '#skip']) $(b).addEventListener('pointerdown', (e) => e.preventDefault());
$('#sound').addEventListener('click', () => { if (!reel) sound.wake(); mute(); });
$('#skip').addEventListener('click', () => { if (reel) { reel.skip(); return; } sound.wake(); film?.skip(); });
$('#again').addEventListener('click', () => { if (reel) { end(false); reel.again(); return; } film.reset(); beat('door'); end(false); press('any'); $('#again').blur(); });

// ---- the end
let run = 0, picture = null;
async function end(on) {
  const me = ++run, e = $('#end'), p = $('#print'); root.classList.remove('say1', 'say2', 'say3'); p.classList.remove('out');
  if (!on) { e.hidden = true; p.hidden = true; return; }
  body.classList.remove('still'); e.hidden = false;
  for (const [ms, c] of [[700, 'say1'], [3400, 'say2'], [2300, 'say3']]) { await wait(q.has('fast') ? 30 : ms); if (me !== run) return; root.classList.add(c); }
  if (!picture || !next) return;
  try {
    const s = Math.round((finished - started) / 1000), took = `Built in ${s >= 60 ? `${Math.floor(s / 60)} min ` : ''}${s % 60} s.`;
    const cv = await (await import('./keep.js')).makePrint(await picture, { no: number(next, where.zone), where: where.name, day: day(next, where.zone), time: clock(next, where.zone), took });
    const url = URL.createObjectURL(await new Promise((ok) => cv.toBlob(ok, 'image/png'))), img = p.querySelector('img');
    img.src = url; img.alt = `Your sunrise, number ${number(next, where.zone)}`; p.href = url; p.download = `sunrise-${number(next, where.zone).replace(/\D/g, '')}.png`; await img.decode?.();
    await wait(900); if (me !== run) return; p.hidden = false; p.getBoundingClientRect(); p.classList.add('out');
  } catch (err) { /* no print, then: the morning is the same without it */ }
}
let finished = 0;
function beat(b) { body.dataset.beat = b; if (b === 'morning') { finished = performance.now(); end(true); } }

// ---- the film
async function asFilm() {
  const m = await import('./phone.js'); root.classList.add('phone');
  $('#any').innerHTML = `<kbd>${matchMedia('(pointer: coarse)').matches ? 'Tap' : 'Any key'}</kbd><span>starts the night shift</span>`;
  reel = m.playFilm({ beat, say, root, started: () => { started = performance.now(); } }); picture = m.picture(); picture.catch(() => { picture = null; });
  await fonts; while (!root.classList.contains('said2')) await wait(60); await wait(q.has('fast') ? 0 : 400); root.classList.add('ready');
}
if (phone) asFilm(); else try {
  const { build } = await import('./build.js');
  let warm; ({ stage, film, parts, warm } = await build(canvas, sound)); warm();
  film.on.beat = beat; film.on.hint = say;
  film.on.keep = () => { import('./keep.js').then((m) => { picture = m.takePicture(stage); }).catch(() => {}); };
  const { start } = await import('./loop.js'); start({ stage, film, parts, still: () => { if (performance.now() - idle > 2600 && film.S.beat !== 'door' && film.S.beat !== 'morning') body.classList.add('still'); } });
  await fonts; while (!root.classList.contains('said2')) await wait(60); await wait(q.has('fast') ? 0 : 500);
  root.classList.add('ready'); if (early) press(early);
  if (q.has('test')) Object.assign(window, { stage, film, parts, sound });
} catch (err) {
  console.error(err); await asFilm();
}
