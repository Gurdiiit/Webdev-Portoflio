// The set moves of the form, one function each. A look can swap any of them for its own
// with setup({ moves: { write(el) { … } } }); the names and what they are given stay.
import { move, arrive, latch, born } from './motion.js';

export const moves = {
  // a key has just been switched on or off
  turn(key, on, now) {
    latch(key);
    if (on && !now) born(key.querySelector('.tk-tick'));
  },
  // anything that can be pressed is going down, and coming back up
  press() {},
  release() {},
  // the choices of a drop-down, as it opens
  unfold(rows) { arrive(rows, { y: -10, gap: 18, delay: 30 }); },
  // a line of the message has just been written: it comes up out of dots
  write(el) {
    el.classList.remove('is-writing');
    void el.offsetWidth; // starts the animation again if the line changes twice in a row
    el.classList.add('is-writing');
    el.addEventListener('animationend', () => el.classList.remove('is-writing'), { once: true });
  },
  // the message has gone: the slip draws itself together and flies up into the scene
  post(slip, spot) {
    const a = slip.getBoundingClientRect(), b = spot.getBoundingClientRect(), y = b.top + b.height * 0.62 - (a.top + a.height / 2);
    return slip.animate([
      { transform: 'none', opacity: 1, easing: 'cubic-bezier(.4,0,.6,1)' },
      { transform: 'translateY(10px) scale(1.03, .9)', opacity: 1, offset: 0.2, easing: 'cubic-bezier(.5,0,.75,.4)' },
      { transform: `translateY(${y * 0.45}px) scale(.62, .74)`, opacity: 1, offset: 0.6, easing: 'cubic-bezier(.3,.5,.6,1)' },
      { transform: `translateY(${y}px) scale(.04, .08)`, opacity: 1 },
    ], { duration: 560, fill: 'forwards' });
  },
  // one step of the short form gives way to the next. `way` is 1 going on and -1 going back
  leave(step, way) {
    return step.animate(
      [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(${-18 * way}px)` }],
      { duration: 110, easing: 'cubic-bezier(.4,0,1,1)', fill: 'forwards' },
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
