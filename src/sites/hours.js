// "Weekly reports went from 60 hours to 5": every hour stands as one block, five to a tower.
// The towers come up while the line is read, then all but the first go again, the last figure
// counting down with them, and the five that stay catch the light.
//
//   const hours = createHours(host, words.result)
//   hours.play()  hours.destroy()
//
// It plays by itself the first time it is seen. After that the empty places are a toy: an hour
// comes back where the pointer passes, for a moment, and goes again.
// How an hour leaves is the look's choice (--hours-way): sink into the ground, turn over, or drip.
import { halt, hand, jelly, run } from '../spring.js';
import './hours.css';

const IN = 'cubic-bezier(0.6, 0, 0.9, 0.45)', OUT = 'cubic-bezier(0.15, 0.8, 0.3, 1)', SWING = 'ease-in-out';
// `down` is how far a block has to go to be under the ground, `row` how high up it stands
const WAYS = {
  sink: {
    come: (down) => [
      { transform: `translateY(${down}px) scale(0.97, 1.1)`, opacity: 1, easing: OUT },
      { transform: 'translateY(-9%) scale(0.98, 1.06)', offset: 0.5, easing: SWING },
      { transform: 'translateY(2%) scale(1.03, 0.95)', offset: 0.74, easing: SWING },
      { transform: 'none' }],
    go: (down) => [
      { transform: 'none', opacity: 1, easing: SWING },
      { transform: 'translateY(-10%) scale(0.98, 1.06)', offset: 0.3, easing: IN },
      { transform: `translateY(${down}px) scale(0.97, 1.08)` }],
  },
  turn: {
    come: () => [
      { transform: 'scale(0, 1.04)', opacity: 1, easing: OUT },
      { transform: 'scale(1.03, 0.99)', offset: 0.4, easing: SWING },
      { transform: 'scale(0.86, 1.01)', offset: 0.6, easing: SWING },
      { transform: 'scale(1.01, 1)', offset: 0.8, easing: SWING },
      { transform: 'none' }],
    go: () => [
      { transform: 'none', opacity: 1, easing: SWING },
      { transform: 'scale(1.04, 0.98)', offset: 0.24, easing: IN },
      { transform: 'scale(0, 1.03)' }],
  },
  drip: {
    come: (down, up) => [
      { transform: `translateY(${-up}px) scale(0.84, 1.24)`, opacity: 0, easing: IN },
      { opacity: 1, offset: 0.16 },
      { transform: 'translateY(6%) scale(1.24, 0.72)', offset: 0.44, easing: OUT },
      { transform: 'translateY(-12%) scale(0.9, 1.13)', offset: 0.64, easing: SWING },
      { transform: 'translateY(2%) scale(1.06, 0.94)', offset: 0.82, easing: SWING },
      { transform: 'none', opacity: 1 }],
    go: (down) => [
      { transform: 'none', opacity: 1, easing: SWING },
      { transform: 'translateY(5%) scale(1.16, 0.8)', offset: 0.3, easing: IN },
      { transform: `translateY(${down}px) scale(0.72, 1.4)` }],
  },
};
const HOP = [
  { transform: 'none', easing: OUT },
  { transform: 'translateY(3%) scale(1.12, 0.82)', offset: 0.16, easing: OUT },
  { transform: 'translateY(-24%) scale(0.93, 1.12)', offset: 0.42, easing: IN },
  { transform: 'translateY(2%) scale(1.09, 0.88)', offset: 0.64, easing: SWING },
  { transform: 'translateY(-4%) scale(0.98, 1.03)', offset: 0.82, easing: SWING },
  { transform: 'none' }];
// the same for a figure in a line of type: lower, so it stays clear of the line above
const NOD = HOP.map((f, i) => (i === 2 ? { ...f, transform: 'translateY(-13%) scale(0.95, 1.07)' } : i === 4 ? { ...f, transform: 'translateY(-2%) scale(0.99, 1.015)' } : f));
const HOLD = 1500, UP = 34, STEP = 62; // ms until the first tower goes; between towers coming, and going

export function createHours(host, { from, to, line, key }) {
  const towers = from / to;
  host.classList.add('hours');
  host.innerHTML = `
    <div class="hours__in">
      <p class="hours__say" role="img" aria-label="${line.join('')}"><span aria-hidden="true">${line[0]}<b class="hours__from">${line[1]}</b>${line[2]}<b class="hours__to">${line[3]}</b>${line[4]}</span></p>
      <div class="hours__wall" aria-hidden="true">${'<i><b></b></i>'.repeat(from)}</div>
    </div>
    <i class="hours__ground" aria-hidden="true"></i>
    <p class="hours__key">${key}</p>`;
  const wall = host.querySelector('.hours__wall'), figure = host.querySelector('.hours__to');
  const blocks = [...wall.querySelectorAll('b')];
  let timers = [], told = false, last = -1;
  const later = (ms, fn) => timers.push(setTimeout(fn, ms * hand.time));
  const move = (b, frames, duration, delay = 0, opacity = '') => run(b, frames, { duration: duration * hand.time, delay: delay * hand.time }, { transform: '', opacity });
  const stop = () => { timers.forEach(clearTimeout); timers = []; blocks.forEach((b) => { halt(b, 'transform'); halt(b, 'opacity'); }); };
  // measured once a run: the gap from one block to the next, up and down
  const measure = () => {
    const a = wall.children[0].getBoundingClientRect(), b = wall.children[1].getBoundingClientRect();
    return { way: WAYS[getComputedStyle(host).getPropertyValue('--hours-way').trim()] || WAYS.sink, pitch: b.top - a.top, tall: a.height };
  };
  const under = (n, { pitch, tall }) => (to - (n % to)) * pitch + tall * 0.55;

  const play = () => {
    stop();
    const m = measure();
    told = false;
    host.classList.remove('is-warm'); host.classList.add('is-on');
    blocks.forEach((b, n) => { const tower = Math.floor(n / to), row = n % to; move(b, m.way.come(under(n, m), (row + 1.6) * m.pitch), 720, tower * UP + (to - 1 - row) * 30); });
    // the line says what is true from the start: "60 hours" takes the knock of the last tower, and
    // the last figure counts only while the towers go
    figure.textContent = line[3];
    later(330 + towers * UP, () => jelly(host.querySelector('.hours__from'), 2));
    for (let k = 1; k < towers; k++) {
      const tower = towers - k, at = HOLD + (k - 1) * STEP;
      later(at, () => { for (let row = 0; row < to; row++) { const n = tower * to + row; move(blocks[n], m.way.go(under(n, m)), 460, (to - 1 - row) * 22, '0'); } });
      later(at + 400, () => { figure.textContent = from - k * to; });
    }
    const lit = HOLD + 400 + (towers - 2) * STEP;
    later(lit, () => { host.classList.add('is-warm'); move(figure, NOD, 640); });
    for (let row = to - 1, k = 0; row >= 0; row--, k++) later(lit + k * 62, () => move(blocks[row], HOP, 620));
    later(lit + 1000, () => { told = true; });
  };

  // brushing over it: an empty hour comes back and goes, one of the five hops
  const touch = (e) => {
    if (!told) return;
    const a = wall.children[0].getBoundingClientRect(), z = wall.children[from - 1].getBoundingClientRect();
    const across = Math.floor(((e.clientX - a.left) / (z.right - a.left)) * towers), down = Math.floor(((e.clientY - a.top) / (z.bottom - a.top)) * to);
    if (across < 0 || down < 0 || across >= towers || down >= to) { last = -1; return; }
    const n = across * to + down, b = blocks[n];
    if (n === last) return;
    last = n;
    if (b.getAnimations().length) return;
    if (n < to) { move(b, HOP, 620); return; }
    const m = measure(), go = m.way.go(under(n, m)), spread = (k, o) => ({ ...go[k], offset: o });
    move(b, [
      { transform: 'scale(0.4)', opacity: 0, easing: OUT }, { transform: 'scale(1.08)', opacity: 1, offset: 0.14, easing: SWING },
      { transform: 'none', opacity: 1, offset: 0.24 }, spread(0, 0.5), spread(1, 0.64), spread(2, 1)], 1050, 0, '0');
  };
  wall.addEventListener('pointermove', touch);
  wall.addEventListener('pointerdown', (e) => { last = -1; touch(e); });
  wall.addEventListener('pointerleave', () => { last = -1; });

  const watch = new IntersectionObserver(([en]) => { if (en.isIntersecting) { watch.disconnect(); play(); } }, { threshold: 0.55 });
  watch.observe(wall);
  return { play, destroy() { watch.disconnect(); stop(); host.replaceChildren(); } };
}
