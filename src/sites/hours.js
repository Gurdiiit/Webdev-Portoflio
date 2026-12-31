// "Weekly reports went from 60 hours to 5": every hour stands as one block, five to a tower.
// The towers come up while the line is read, then all but the first go again, the figure
// counting with them, and the five that stay catch the light.
//
//   const hours = createHours(host, words.result)
//   hours.play()  hours.destroy()
//
// It plays by itself the first time it is seen. After that the empty places are a toy: an hour
// comes back where the pointer passes, for a moment, and goes again.
// How an hour leaves is the look's choice (--hours-way): sink into the ground, turn over, or drip.
import './hours.css';

const IN = 'cubic-bezier(0.6, 0, 0.9, 0.45)', OUT = 'cubic-bezier(0.15, 0.8, 0.3, 1)', SWING = 'ease-in-out';
// `down` is how far a block has to go to be under the ground, `row` how high up it stands
const WAYS = {
  sink: {
    come: (down) => [
      { transform: `translateY(${down}px) scale(0.97, 1.1)`, easing: OUT },
      { transform: 'translateY(-9%) scale(0.98, 1.06)', offset: 0.5, easing: SWING },
      { transform: 'translateY(2%) scale(1.03, 0.95)', offset: 0.74, easing: SWING },
      { transform: 'none' }],
    go: (down) => [
      { transform: 'none', easing: SWING },
      { transform: 'translateY(-10%) scale(0.98, 1.06)', offset: 0.3, easing: IN },
      { transform: `translateY(${down}px) scale(0.97, 1.08)` }],
  },
  turn: {
    come: () => [
      { transform: 'scale(0, 1.04)', easing: OUT },
      { transform: 'scale(1.03, 0.99)', offset: 0.4, easing: SWING },
      { transform: 'scale(0.86, 1.01)', offset: 0.6, easing: SWING },
      { transform: 'scale(1.01, 1)', offset: 0.8, easing: SWING },
      { transform: 'none' }],
    go: () => [
      { transform: 'none', easing: SWING },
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
      { transform: 'none' }],
    go: (down) => [
      { transform: 'none', easing: SWING },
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
const HOLD = 1500, STEP = 62; // ms the full wall stands, and between one tower going and the next

export function createHours(host, { from, to, line, key }) {
  const towers = from / to;
  host.classList.add('hours');
  host.innerHTML = `
    <div class="hours__in">
      <p class="hours__say" aria-label="${line.join('')}"><span aria-hidden="true">${line[0]}<b class="hours__from">${line[1]}</b>${line[2]}<b class="hours__to">${line[3]}</b>${line[4]}</span></p>
      <div class="hours__wall" aria-hidden="true">${'<i><b></b></i>'.repeat(from)}</div>
    </div>
    <i class="hours__ground" aria-hidden="true"></i>
    <p class="hours__key">${key}</p>`;
  const wall = host.querySelector('.hours__wall'), figure = host.querySelector('.hours__to');
  const blocks = [...wall.querySelectorAll('b')];
  let running = [], timers = [], told = false, last = -1;
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));
  const run = (el, frames, options) => { const a = el.animate(frames, { fill: 'both', ...options }); running.push(a); return a; };
  const stop = () => { running.forEach((a) => a.cancel()); timers.forEach(clearTimeout); running = []; timers = []; };
  // measured once a run: the gap from one block to the next, up and down
  const measure = () => {
    const [a, b] = [wall.children[0].getBoundingClientRect(), wall.children[1].getBoundingClientRect()];
    const way = WAYS[getComputedStyle(host).getPropertyValue('--hours-way').trim()] || WAYS.sink;
    return { way, pitch: b.top - a.top, tall: a.height };
  };
  const under = (n, { pitch, tall }) => (to - (n % to)) * pitch + tall * 0.55;

  const play = () => {
    stop();
    const m = measure();
    host.classList.remove('is-told', 'is-warm'); host.classList.add('is-on');
    blocks.forEach((b, n) => {
      const tower = Math.floor(n / to), row = n % to;
      run(b, m.way.come(under(n, m), (row + 1.6) * m.pitch), { duration: 720, delay: tower * 34 + (to - 1 - row) * 30 });
      if (tower) run(b, m.way.go(under(n, m)), { duration: 460, delay: HOLD + (towers - 1 - tower) * STEP + (to - 1 - row) * 22, fill: 'forwards' });
    });
    // the figure goes down five at a time, with the towers
    figure.textContent = from;
    for (let k = 1; k < towers; k++) later(() => { figure.textContent = from - k * to; }, HOLD + 400 + (k - 1) * STEP);
    const lit = HOLD + 400 + (towers - 2) * STEP;
    later(() => { host.classList.add('is-warm'); run(figure, HOP, { duration: 640 }); }, lit);
    for (let row = to - 1, k = 0; row >= 0; row--, k++) run(blocks[row], HOP, { duration: 620, delay: lit + k * 62, fill: 'none' });
    later(() => { host.classList.add('is-told'); told = true; stop(); }, lit + 1100);
  };

  // brushing over it: an empty hour comes back and goes, one of the five hops
  const touch = (e) => {
    if (!told) return;
    const r = wall.children[0].getBoundingClientRect(), z = wall.children[from - 1].getBoundingClientRect();
    const across = Math.floor(((e.clientX - r.left) / (z.right - r.left)) * towers), down = Math.floor(((e.clientY - r.top) / (z.bottom - r.top)) * to);
    if (across < 0 || down < 0 || across >= towers || down >= to) { last = -1; return; }
    const n = across * to + down;
    if (n === last) return;
    last = n;
    const b = blocks[n];
    if (b.getAnimations().some((a) => a.playState === 'running')) return;
    if (n < to) { b.animate(HOP, { duration: 620 }); return; }
    const m = measure();
    b.animate([{ transform: 'scale(0.5)', opacity: 0, easing: OUT }, { transform: 'scale(1.06)', opacity: 1, offset: 0.4, easing: SWING }, { transform: 'none', opacity: 1 }], { duration: 320 });
    b.animate([{ opacity: 1 }, { opacity: 1 }], { duration: 760, delay: 320 });
    b.animate(m.way.go(under(n, m)), { duration: 460, delay: 620 });
  };
  wall.addEventListener('pointermove', touch);
  wall.addEventListener('pointerdown', (e) => { last = -1; touch(e); });
  wall.addEventListener('pointerleave', () => { last = -1; });

  const watch = new IntersectionObserver(([en]) => { if (en.isIntersecting) { watch.disconnect(); play(); } }, { threshold: 0.55 });
  watch.observe(wall);
  return { play, destroy() { watch.disconnect(); stop(); host.replaceChildren(); } };
}
