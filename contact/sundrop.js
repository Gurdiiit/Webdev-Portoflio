// The end of the contact page in "One drop": the drop comes up as the sun while the visitor
// scrolls (one-drop.css), and gives under a finger or the mouse.
import { play } from '../src/spring.js';

export function sundrop(sun) {
  const drop = sun.querySelector('img');
  const give = (by) => play(drop, [0.6, 0.66], (x) => ({ transform: `scale(${1 + x * by}, ${1 - x * by * 1.15})` }), { from: 1, to: 0 });
  drop.addEventListener('pointerdown', () => give(0.17));
  drop.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') give(0.07); });
}
