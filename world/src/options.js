// The page on which the sound of the film is chosen: one film, four soundtracks, switched without losing the place.
import { LOUD } from './options-data.js';

const SOUNDS = [
  ['felt', 'Felt', 'Soft piano and strings. Calm, warm, hopeful.'],
  ['workshop', 'Workshop', 'A deep modern beat, with his hammer as the drum.'],
  ['whistle', 'Whistle', 'A whistled tune, guitar, stomps and claps.'],
  ['glass', 'Glass', 'Glass tones and tuned drops of water. The calmest one.'],
];
const SCENES = [['Lamps', 0], ['Pour', 10.6], ['The gate', 24.4], ['Pulling', 37.9], ['Hold, let go', 49.6], ['Sunrise', 53.2]];
const LENGTH = 75.87, $ = (q) => document.querySelector(q);
const v = $('#v'), list = $('#list'), play = $('#play');
const tracks = {}, rows = {};
let now = '', wanted = false;

function track(id) {
  if (!tracks[id]) { const a = new Audio(`../audio/options/${id}.mp3`); a.preload = 'auto'; a.preservesPitch = true; tracks[id] = a; }
  return tracks[id];
}

const bars = (id) => `<svg viewBox="0 0 720 40" preserveAspectRatio="none" aria-hidden="true"><path d="${LOUD[id].map((h, i) => `M${i * 4 + 1.5} ${20 - h * .19}v${Math.max(1, h * .38)}`).join('')}"/></svg>`;
for (const [id, name, line] of SOUNDS) {
  const row = document.createElement('div');
  row.className = 'row';
  row.innerHTML = `<button type="button" role="radio" aria-checked="false"><b>${name}</b><span>${line}</span></button>
    <div class="wave">${bars(id)}${bars(id)}<i></i><input type="range" min="0" max="${LENGTH}" step="0.1" value="0" aria-label="Place in the film"></div>`;
  row.querySelector('button').onclick = () => choose(id, true);
  row.querySelector('input').oninput = (e) => seek(+e.target.value);
  list.append(row);
  rows[id] = row;
}
for (const [name, at] of SCENES) {
  const b = document.createElement('button');
  b.type = 'button'; b.textContent = name; b.onclick = () => { seek(at); start(); };
  $('#scenes').append(b);
}

function choose(id, go) {
  if (now && now !== id) tracks[now].pause();
  const a = track(id);
  now = id;
  for (const k in rows) { rows[k].classList.toggle('on', k === id); rows[k].querySelector('button').setAttribute('aria-checked', String(k === id)); }
  if (go) start();
}
function seek(t) { v.currentTime = t; track(now).currentTime = t; draw(); }
function start() {
  wanted = true;
  if (v.ended || v.currentTime > LENGTH - .15) v.currentTime = 0;
  const a = track(now);
  a.currentTime = v.currentTime;
  a.play().catch(() => {});
  v.play().catch(() => {});
  draw();
}
function stop() { wanted = false; v.pause(); track(now).pause(); draw(); }
play.onclick = () => (wanted ? stop() : start());
v.onended = () => { wanted = false; track(now).pause(); draw(); };
addEventListener('keydown', (e) => {
  const k = SOUNDS[+e.key - 1];
  if (k) choose(k[0], true);
  else if (e.key === ' ' && e.target.tagName !== 'BUTTON') { e.preventDefault(); play.click(); }
});

// the sound is the clock: the eye forgives a picture that is a frame late, the ear forgives nothing
let last = 0;
function draw(t = 0) {
  const a = tracks[now];
  if (wanted && a && !a.paused && !v.seeking && t - last > 400) {
    last = t;
    const off = v.currentTime - a.currentTime;
    if (Math.abs(off) > .6) a.currentTime = v.currentTime; else v.playbackRate = Math.abs(off) > .05 ? (off > 0 ? .94 : 1.06) : 1;
  }
  document.body.classList.toggle('playing', wanted);
  play.setAttribute('aria-label', wanted ? 'Pause' : 'Play');
  const p = v.currentTime / LENGTH;
  rows[now].style.setProperty('--p', p);
  rows[now].querySelector('input').value = v.currentTime;
}
const loop = (t) => { draw(t); requestAnimationFrame(loop); };
choose('felt', false);
requestAnimationFrame(loop);
if (new URLSearchParams(location.search).has('test')) window.sounds = { v, tracks, choose, seek, start, get now() { return now; } };
