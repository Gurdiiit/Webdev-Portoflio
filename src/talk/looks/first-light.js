// "First light": whatever can be chosen is a building block. It goes down into the ground
// under the finger, and once chosen its windows are lit and its roof is edged in lime.
// Heavy: almost nothing swings back.
import './first-light.css';
import { move, arrive, latch, put, where } from '../motion.js';
import { plot } from './plot.js';
import { moves } from '../moves.js';

export default {
  name: 'first-light',
  springs: { tap: [0.18, 0.12], pop: [0.3, 0.18], land: [0.42, 0.14], turn: [0.4, 0.12], travel: [0.5, 0.12] },
  scene: plot,
  moves: {
    turn(key) { latch(key); },
    // each floor of a list comes out from under the one above it
    unfold(rows) {
      [...rows].forEach((row, i) => { row.style.zIndex = rows.length - i; if (where(row, 'y') === undefined) put(row, { y: 0 }); move(row, { y: 0 }, [0.34, 0.1], { from: { y: -row.offsetHeight }, delay: i * 34 }); });
    },
    enter(step) {
      const title = step.querySelector(':scope > [data-title]');
      if (title) moves.write(title);
      arrive(step.querySelectorAll(':scope > .tk-stack > *, .tk-keys > *, .tk-after > :not([data-title]), .tk-after__more > *'), { y: 26, gap: 44, name: 'land' });
    },
  },
};
