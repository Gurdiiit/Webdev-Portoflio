// "First light": whatever can be chosen is a building block. It goes down into the ground
// under the finger, and once chosen its windows are lit and its roof is edged in lime.
// Heavy: almost nothing swings back.
import './first-light.css';
import { move, arrive, latch, put, where } from '../motion.js';
import { plot } from './plot.js';
import { moves } from '../moves.js';

export default {
  name: 'first-light',
  springs: { tap: [0.21, 0.2], pop: [0.34, 0.2], land: [0.46, 0.15], turn: [0.48, 0.1], travel: [0.58, 0.1] },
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
