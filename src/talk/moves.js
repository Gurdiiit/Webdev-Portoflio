// The set moves of the form, one function each. A look can swap any of them for its own
// with setup({ moves: { write(el) { … } } }); the names and what they are given stay.
import { move, arrive, clock } from './motion.js';

export const moves = {
  // a line of the message has just been written: it comes up out of dots
  write(el) {
    el.classList.remove('is-writing');
    void el.offsetWidth; // starts the animation again if the line changes twice in a row
    el.classList.add('is-writing');
    el.addEventListener('animationend', () => el.classList.remove('is-writing'), { once: true });
  },
  // one step of the short form gives way to the next. `way` is 1 going on and -1 going back
  leave(step, way) {
    return step.animate(
      [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(${-18 * way}px)` }],
      { duration: 110 / clock.rate, easing: 'cubic-bezier(.4,0,1,1)', fill: 'forwards' },
    );
  },
  enter(step, way) {
    arrive(step.querySelectorAll(':scope > [data-title], :scope > .tk-stack > *, .tk-keys > *, .tk-after > *, .tk-after__more > *'), { x: 34 * way, y: 0, gap: 34, name: 'land' });
  },
  // an answer flies from the control it was given on to its place among the answers so far
  carry(chip, from, i) {
    const to = chip.getBoundingClientRect();
    if (!from) { arrive([chip], { x: 0, y: 8, delay: 60 + i * 40, name: 'pop' }); return; }
    move(chip, { x: 0, y: 0, sx: 1, sy: 1 }, 'travel', { from: { x: from.left + from.width / 2 - (to.left + to.width / 2), y: from.top + from.height / 2 - (to.top + to.height / 2), sx: 1.12, sy: 1.12 }, delay: i * 30 });
  },
};
