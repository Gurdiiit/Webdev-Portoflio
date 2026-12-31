// The small working pictures in "The work behind it" on the dashboard's page (behind.js). Each
// is made of a few boxes and shows one thing by doing it. Figures are the demo's own.
import { halt, run } from '../spring.js';
import './daybreak.pictures.css';

const line = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const TICK = 'm5 12.5 4.5 4.5L19 7.5', CROSS = 'M7 7l10 10M17 7 7 17';
const OUT = 'cubic-bezier(0.15, 0.8, 0.3, 1)', IN = 'cubic-bezier(0.6, 0, 0.9, 0.45)', SWING = 'ease-in-out';
// timers that end with the picture
const clock = () => { const on = new Set(); return { after(ms, fn) { const t = setTimeout(() => { on.delete(t); fn(); }, ms); on.add(t); }, clear() { on.forEach(clearTimeout); on.clear(); } }; };
const land = (el, delay = 0) => run(el, [
  { transform: 'none', easing: OUT }, { transform: 'scale(1.05, 0.93)', offset: 0.2, easing: OUT }, { transform: 'translateY(-5%) scale(0.98, 1.03)', offset: 0.48, easing: SWING },
  { transform: 'translateY(1%) scale(1.01, 0.985)', offset: 0.74, easing: SWING }, { transform: 'none' }], { duration: 620, delay });

// ---------- five screens, one set: the switch in the sixth place turns all five, the nearest first ----------
const RAIL = [0, 0, 9, 100, 'rail'], HEAD = [14, 9, 32, 7, 'ink'];
const SCREENS = [
  [RAIL, [13, 7, 83, 50, 'sky'], [18, 16, 40, 8, 'white'], [18, 29, 32, 8, 'white'], [78, 15, 9, 15, 'sun'], [13, 62, 25, 31, 'card'], [42, 62, 25, 31, 'card'], [71, 62, 25, 31, 'card'], [46, 76, 4, 12, 'blue'], [52, 70, 4, 18, 'blue'], [58, 79, 4, 9, 'blue'], [17, 71, 14, 7, 'ink'], [75, 70, 13, 5, 'soft'], [75, 80, 17, 5, 'soft']],
  [[0, 0, 100, 100, 'sky'], [9, 13, 26, 6, 'white'], [9, 26, 46, 19, 'white'], [9, 60, 50, 7, 'lime'], [9, 73, 33, 7, 'pale'], [9, 86, 19, 7, 'pale'], [72, 48, 14, 23, 'sun']],
  [RAIL, HEAD, [14, 23, 27, 70, 'blue'], [43, 23, 28, 37, 'deep'], [43, 63, 28, 30, 'amber'], [73, 23, 23, 30, 'deep'], [73, 56, 12, 37, 'blue'], [87, 56, 9, 17, 'soft'], [87, 76, 9, 17, 'soft']],
  [RAIL, HEAD, [14, 26, 82, 9, 'days'], [14, 40, 82, 9, 'days'], [14, 54, 62, 9, 'days'], [77, 54, 19, 9, 'late'], [14, 68, 82, 9, 'days'], [14, 82, 82, 9, 'days']],
  [RAIL, HEAD, ...[26, 22, 17, 13, 8].flatMap((w, i) => [[14, 27 + i * 14, 22, 5, 'ink'], [44, 27 + i * 14, 11, 5, 'soft'], [63, 27 + i * 14, w, 5, i === 3 ? 'amber' : 'blue']])],
];
export function screens(el) {
  el.innerHTML = `<div class="dp-set">${SCREENS.map((boxes, i) => `<div class="dp-win" style="--i:${i}" aria-hidden="true"><div><div>${boxes.map(([x, y, w, h, kind]) => `<i class="dp-${kind}" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%"></i>`).join('')}</div></div></div>`).join('')}
    <button type="button" class="dp-switch" role="switch" aria-checked="false" aria-label="Light look"><span><i></i></span></button></div>`;
  const key = el.querySelector('.dp-switch'), wins = [...el.querySelectorAll('.dp-win > div')], time = clock();
  const turn = (light) => { el.classList.toggle('is-light', light); key.setAttribute('aria-checked', light); wins.forEach((w, i) => land(w, (4 - i) * 70)); };
  key.addEventListener('click', () => { time.clear(); el.classList.add('is-in'); turn(!el.classList.contains('is-light')); });
  return { time: 1500, play() { if (el.classList.contains('is-in')) return; el.classList.add('is-in'); time.after(1150, () => turn(true)); }, destroy: time.clear };
}

// ---------- one filter: pick a line, and the total and every bar follow ----------
const CHANNELS = ['Web', 'Market', 'Apps', 'Trade', 'Stores'];
const SOLD = { All: [8.1, 6.9, 4.3, 2.1, 3.2], Kitchen: [2.6, 2.2, 0.8, 0.8, 1.0], Snacks: [0.4, 0.9, 1.7, 0.2, 0.3], Home: [0.5, 1.1, 0.2, 0.2, 0.2] };
export function filter(el) {
  const names = Object.keys(SOLD);
  el.innerHTML = `<div class="dp-chips" role="radiogroup" aria-label="Show sales of">${names.map((n) => `<button type="button" class="behind__key" role="radio" aria-checked="false">${n}</button>`).join('')}</div>
    <p class="dp-sum">₹<b></b><small>L</small></p>
    <ul class="dp-bars" aria-hidden="true">${CHANNELS.map((c, i) => `<li style="--i:${i}"><div><i></i></div><b></b><span>${c}</span></li>`).join('')}</ul>`;
  const chips = [...el.querySelectorAll('.behind__key')], bars = [...el.querySelectorAll('.dp-bars li')], sum = el.querySelector('.dp-sum b'), time = clock();
  let at = -1, shown = 0, frame = 0;
  const pick = (n) => {
    if (n === at) return;
    at = n;
    const v = SOLD[names[n]], top = Math.max(...v), total = v.reduce((a, b) => a + b, 0);
    chips.forEach((c, i) => { c.setAttribute('aria-checked', i === n); c.tabIndex = i === n ? 0 : -1; });
    bars.forEach((li, i) => { li.style.setProperty('--v', v[i] / top); li.children[1].textContent = v[i].toFixed(1); });
    cancelAnimationFrame(frame);
    const from = shown, start = performance.now();
    const count = (now) => { const t = Math.min(1, (now - start) / 520); shown = from + (total - from) * (1 - (1 - t) ** 3); sum.textContent = shown.toFixed(1); if (t < 1) frame = requestAnimationFrame(count); };
    frame = requestAnimationFrame(count);
  };
  chips.forEach((c, i) => {
    c.addEventListener('click', () => { time.clear(); pick(i); });
    c.addEventListener('keydown', (e) => { const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (by) { e.preventDefault(); const n = (i + by + chips.length) % chips.length; time.clear(); pick(n); chips[n].focus(); } });
  });
  shown = 24.6; pick(0);
  return { time: 1400, play() { if (at) return; pick(1); time.after(1500, () => pick(2)); }, destroy() { time.clear(); cancelAnimationFrame(frame); } };
}

// ---------- no blank screens: a page shows its shape while it loads, and the second time it is just there ----------
const PAGES = {
  Sales: `<p class="dp-big">₹24.6 L</p><p class="dp-up">Up 12%</p><div class="dp-spark"><svg viewBox="0 0 300 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 52 L43 40 86 46 129 28 172 33 215 16 258 21 300 6"/></svg></div>`,
  Stock: ['Kitchen 26 0.86', 'Tea 18 0.6', 'Bags 2 0.1'].map((r) => { const [n, d, v] = r.split(' '); return `<p class="dp-row${d < 5 ? ' is-low' : ''}" style="--v:${v}"><span>${n}</span><i><u></u></i><b>${d} days</b></p>`; }).join(''),
};
export function load(el) {
  const names = Object.keys(PAGES), had = new Set(), time = clock();
  el.innerHTML = `<div class="dp-tabs" role="tablist" aria-label="Pages">${names.map((n) => `<button type="button" class="behind__key" role="tab" aria-selected="false">${n}</button>`).join('')}<span role="status"></span></div>
    ${names.map((n) => `<div class="dp-page dp-page--${n.toLowerCase()}" role="tabpanel" aria-label="${n}" hidden>${PAGES[n]}</div>`).join('')}`;
  const tabs = [...el.querySelectorAll('[role="tab"]')], pages = [...el.querySelectorAll('.dp-page')], note = el.querySelector('[role="status"]');
  let at = -1;
  const open = (n) => {
    if (n === at) return;
    at = n; time.clear();
    tabs.forEach((t, i) => { t.setAttribute('aria-selected', i === n); t.tabIndex = i === n ? 0 : -1; });
    pages.forEach((p, i) => { p.hidden = i !== n; });
    const page = pages[n], first = !had.has(n);
    page.classList.remove('is-ready', 'is-waiting'); page.classList.toggle('is-loading', first);
    note.textContent = first ? 'Loading' : 'Already here';
    const ready = () => { had.add(n); page.classList.remove('is-loading'); page.classList.add('is-ready'); if (first) note.textContent = 'Loaded once'; };
    if (first) time.after(950, ready); else ready();
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => open(i));
    t.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); open(1 - i); tabs[1 - i].focus(); } });
  });
  let playing = 0;
  const steps = [[0, 0], [1900, 1], [1900, 0]];
  tabs[0].setAttribute('aria-selected', true); tabs[1].tabIndex = -1; pages[0].hidden = false; pages[0].classList.add('is-loading', 'is-waiting');
  const go = (k) => { if (k < steps.length) playing = setTimeout(() => { open(steps[k][1]); go(k + 1); }, steps[k][0]); };
  el.addEventListener('pointerdown', () => clearTimeout(playing));
  el.addEventListener('keydown', () => clearTimeout(playing));
  return { time: 2300, play() { if (at < 0) go(0); }, destroy() { time.clear(); clearTimeout(playing); } };
}

// ---------- made for a thumb: nine buttons it kept missing, each grown to fit it ----------
const NINE = ['M11 5a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM15.5 15.5 20 20', 'M12 5v14M5 12h14', CROSS, 'M4 7h16M7 12h10M10 17h4', TICK, 'M5 12h13M13 7l5 5-5 5', 'M12 5v10M7.5 11l4.5 4.5 4.5-4.5M5 19h14', 'M6 12h.01M12 12h.01M18 12h.01', 'M7 5l10 7-10 7z'];
const PATH = [0, 1, 2, 5, 4, 3, 6, 7, 8];
export function thumb(el) {
  el.innerHTML = `<div class="dp-nine" aria-hidden="true">${NINE.map((d) => `<button type="button" tabindex="-1">${line(d)}</button>`).join('')}<i class="dp-thumb"></i></div>`;
  const grid = el.firstElementChild, keys = [...grid.querySelectorAll('button')], tip = grid.querySelector('.dp-thumb'), time = clock();
  const press = (k) => run(k, [{ transform: 'none', easing: OUT }, { transform: 'scale(1.14, 0.78)', offset: 0.22, easing: OUT }, { transform: 'scale(0.92, 1.12)', offset: 0.5, easing: SWING }, { transform: 'scale(1.03, 0.97)', offset: 0.76, easing: SWING }, { transform: 'none' }], { duration: 520 });
  keys.forEach((k) => k.addEventListener('pointerdown', () => { k.classList.add('is-big'); press(k); }));
  return {
    time: 1500,
    play() {
      tip.classList.add('is-on');
      PATH.forEach((n, i) => time.after(250 + i * 170, () => {
        const k = keys[n];
        tip.style.translate = `${k.offsetLeft + k.offsetWidth / 2}px ${k.offsetTop + k.offsetHeight / 2}px`;
        time.after(110, () => { k.classList.add('is-big'); tip.animate([{ scale: 1 }, { scale: 0.84 }, { scale: 1 }], { duration: 170 }); });
      }));
      time.after(250 + 9 * 170 + 250, () => tip.classList.remove('is-on'));
    },
    destroy: time.clear,
  };
}

// ---------- a test copy first: a change has to pass three gates before the pilot gets it ----------
const GATES = ['Tests', 'Checks', 'People', 'Pilot'];
export function pilot(el) {
  el.innerHTML = `<button type="button" class="dp-track" aria-label="Send another change through">${GATES.map((g, i) => `<span class="dp-gate" style="--i:${i}"><i>${i < 3 ? line(TICK) + line(CROSS) : ''}</i><small>${g}</small></span>`).join('')}<b class="dp-change"></b></button>`;
  const track = el.firstElementChild, gates = [...el.querySelectorAll('.dp-gate')], block = el.querySelector('.dp-change'), time = clock();
  let x = 0, runs = 0;
  // where things stand, measured from where the change waits at the start
  const spot = (i) => { const g = gates[i].firstElementChild.getBoundingClientRect(), t = track.getBoundingClientRect(); return g.left + g.width / 2 - t.left - block.offsetLeft - block.offsetWidth / 2; };
  // a hop from where it is to `to`, squashed before and after
  const hop = (to, high = 46, ms = 360) => {
    const from = x; x = to;
    const at = (k, up, s) => ({ transform: `translate(${from + (to - from) * k}px, ${-up}px) scale(${s})` });
    run(block, [{ ...at(0, 0, '1.12, 0.84'), easing: OUT }, { ...at(0.5, high, '0.95, 1.08'), offset: 0.48, easing: IN }, { ...at(1, 0, '1.16, 0.78'), offset: 0.82, easing: OUT }, at(1, 0, '1, 1')], { duration: ms }, { transform: `translate(${to}px, 0)` });
  };
  const go = () => {
    time.clear();
    const fails = runs++ % 2 === 0;           // every other change is sent back once, and comes again
    gates.forEach((g) => { g.className = 'dp-gate'; });
    track.classList.remove('is-out'); block.classList.toggle('is-off', fails);
    if (x) { halt(block, 'transform'); block.style.transform = ''; x = 0; }
    let t = 260;
    const step = (i, bad) => { time.after(t, () => hop(spot(i))); time.after(t + 300, () => gates[i].classList.add(bad ? 'is-bad' : 'is-good')); t += 420; };
    step(0);
    if (fails) {
      step(1, true); t += 260;
      time.after(t, () => { hop(0, 26, 460); gates[0].classList.remove('is-good'); gates[1].classList.remove('is-bad'); });
      time.after(t + 420, () => block.classList.remove('is-off')); t += 760;
      step(0);
    }
    step(1); step(2); step(3);
    time.after(t - 60, () => track.classList.add('is-out'));
  };
  track.addEventListener('click', go);
  return { time: 4300, play() { if (!runs) go(); }, destroy: time.clear };
}
