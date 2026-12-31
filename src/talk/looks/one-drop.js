// "One drop": whatever can be pressed is a piece of soft gel. It flattens under the finger,
// the pieces next to it give way, and everything swings back. The softest of the three, with
// the most bounce.
import './one-drop.css';
import { move, arrive, latch, squash } from '../motion.js';
import { drop } from './drop.js';

const jelly = [0.5, 0.52];
// how low a face lies when nothing touches it
const rest = (f) => (f.closest('[aria-pressed="true"]') ? 3 : 0);
const face = (el) => el.querySelector('[data-face]') || el;
// the other pieces of the same group, and which way they lie from this one
function around(el, each) {
  const group = el.closest('.tk-keys'); if (!group || !el.dataset.key) return;
  const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
  for (const other of group.querySelectorAll('.tk-key')) {
    if (other === el) continue;
    const o = other.getBoundingClientRect(), dx = o.left + o.width / 2 - x, dy = o.top + o.height / 2 - y, far = Math.max(1, Math.hypot(dx, dy));
    if (far < r.width * 1.9) each(face(other), dx / far, dy / far, Math.exp(-far / (r.width * 1.1)), other);
  }
}

export default {
  name: 'one-drop',
  springs: { tap: [0.3, 0.48], pop: [0.4, 0.46], land: [0.5, 0.38], turn: jelly, travel: [0.6, 0.3] },
  scene: drop,
  moves: {
    turn(key, on, now) {
      latch(key);
      if (now) return;
      move(face(key), { sx: 1, sy: 1 }, jelly, { push: { sx: on ? 1.3 : 0.7, sy: on ? -2.6 : -1.3 } });
      if (on) around(key, (f, x, y, near) => move(f, { x: 0, y: rest(f) }, jelly, { push: { x: x * near * 260, y: y * near * 120 } }));
    },
    press(el) { around(el, (f, x, y, near) => move(f, { x: x * near * 9, sx: 1 - near * 0.05 }, [0.12, 0])); },
    release(el) { around(el, (f, x, y, near) => move(f, { x: 0, sx: 1 }, jelly, { push: { x: x * near * -90 } })); },
    // each choice swings in from above, the ones further down a little later
    unfold(rows) { [...rows].forEach((row, i) => { move(row, { y: 0, sy: 1 }, [0.46, 0.42], { from: { y: -22 - i * 5, sy: 1 }, delay: 20 + i * 20 }); row.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 120, delay: 20 + i * 20, fill: 'backwards' }); }); },
    // a heading comes up word by word
    write(el) {
      if (!el.closest('[data-title], .tk-title') && !el.matches('[data-title]')) { arrive([el], { y: 10, name: 'pop' }); return; }
      const words = el.textContent.split(' '); el.textContent = '';
      words.forEach((w, i) => { const s = document.createElement('span'); s.style.display = 'inline-block'; s.textContent = w; el.append(s, i < words.length - 1 ? ' ' : ''); arrive([s], { y: 24, delay: i * 42, name: [0.5, 0.44] }); });
    },
    enter(step, way) {
      const title = step.querySelector(':scope > [data-title]');
      if (title) this.write(title);
      arrive(step.querySelectorAll(':scope > .tk-stack > *, .tk-after > :not([data-title]), .tk-after__more > *'), { x: 30 * way, y: 16, gap: 40, name: 'land' });
      step.querySelectorAll('.tk-keys > *').forEach((el, i) => arrive([el], { y: 34, delay: 30 + i * 46, name: 'land' }));
    },
    // the slip is taken in: it narrows to a thread and goes up into the drop
    post(slip, spot) {
      const a = slip.getBoundingClientRect(), b = spot.getBoundingClientRect(), y = b.top + b.height * 0.55 - (a.top + a.height / 2), by = squash(0.12);
      return slip.animate([
        { transform: 'none', borderRadius: '24px', easing: 'cubic-bezier(.4,0,.6,1)' },
        { transform: `translateY(12px) scale(${by.sx}, ${by.sy})`, borderRadius: '40px', offset: 0.24, easing: 'cubic-bezier(.5,0,.8,.5)' },
        { transform: `translateY(${y * 0.5}px) scale(.34, .7)`, borderRadius: '120px', offset: 0.66, easing: 'cubic-bezier(.3,.4,.6,1)' },
        { transform: `translateY(${y}px) scale(.03, .05)`, borderRadius: '200px' },
      ], { duration: 540, fill: 'forwards' });
    },
  },
};
