// "Both sides": whatever can be chosen is a metal disc or a small plate that turns over to
// its lit side. Quick, with one flutter as it comes to rest.
import './both-sides.css';
import { move, put, arrive, latch, where } from '../motion.js';
import { moves } from '../moves.js';
import { wall } from './wall.js';

const flutter = [0.4, 0.4];
// The two drawings on a key are the two sides of one disc.
const discs = (key) => key.querySelectorAll('.tk-key__art');
const spin = (el, s) => {
  const [front, back] = discs(el.closest('.tk-key')), r = s.turn.x;
  front.style.transform = `perspective(260px) rotateX(${r.toFixed(1)}deg)`;
  back.style.transform = `perspective(260px) rotateX(${(r - 180).toFixed(1)}deg)`;
};
const side = (key) => (key.getAttribute('aria-pressed') === 'true' ? 180 : 0);

export default {
  name: 'both-sides',
  springs: { tap: [0.18, 0.3], pop: [0.28, 0.36], land: [0.38, 0.26], turn: flutter, travel: [0.48, 0.2] },
  scene: wall,
  moves: {
    turn(key, on, now) {
      const el = discs(key)[0], to = { turn: on ? 180 : 0 };
      latch(key);
      if (now) put(el, to, spin); else move(el, to, flutter, { draw: spin });
    },
    // the disc leans under the finger before it goes over
    press(el) { if (el.dataset.key) move(discs(el)[0], { turn: side(el) + 26 }, [0.1, 0], { draw: spin }); },
    release(el) { if (el.dataset.key) move(discs(el)[0], { turn: side(el) }, flutter, { draw: spin }); },
    // rows of a list turn over one after another, from the top
    unfold(rows) { rows.forEach((row, i) => { if (where(row, 'rx') === undefined) put(row, { rx: 0 }); move(row, { rx: 0 }, flutter, { from: { rx: -92 }, delay: 20 + i * 40 }); }); },
    // a step comes in as dots that settle into letters, and its questions turn up under it
    enter(step, way) {
      const title = step.querySelector(':scope > [data-title]');
      if (title) moves.write(title);
      arrive(step.querySelectorAll(':scope > .tk-stack > *, .tk-keys > *, .tk-after > :not([data-title]), .tk-after__more > *'), { x: 14 * way, y: 0, gap: 30, name: 'land' });
    },
  },
};
