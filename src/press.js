// Everything that can be pressed gives a little under the finger and springs back when it is
// let go. A button is flattened by about a tenth of its height, a whole tile by a few pixels.
// It uses the `scale` property alone, so it adds to whatever else is moving the thing.
import { hand, jelly, run, squash } from './spring.js';

const WHAT = '.pill, .chip-b, .link, .card__media, .menu a, [data-press]';
const HOLD = 70; // a quick tap is over before it can be seen, so it stays down at least this long

export function createPress(root = document) {
  let down = null; // { el, by, tile, held, since }
  root.addEventListener('pointerdown', (e) => {
    const el = !e.button && e.target.closest && e.target.closest(WHAT);
    if (!el || el.disabled) return;
    const w = el.offsetWidth, h = el.offsetHeight, tile = h > 120, by = tile ? -5 / w : -Math.min(0.11, 5 / h);
    const to = tile ? [1 + by] : squash(by / Math.sqrt(hand.give), h / w);
    down = { el, by, tile, since: performance.now(), held: el.animate([{ scale: '1 1' }, { scale: to.map((n) => n.toFixed(4)).join(' ') }], { duration: 80, easing: 'ease-out', fill: 'forwards' }) };
  }, { passive: true });
  const up = () => {
    if (!down) return;
    const { el, by, tile, since, held } = down;
    down = null;
    setTimeout(() => {
      if (tile) run(el, [1 + by, 1 - by * 0.5, 1].map((scale) => ({ scale: String(scale) })), { duration: 320, easing: 'ease-in-out' });
      else jelly(el, 2.6, by / Math.sqrt(hand.give));
      held.cancel();
    }, Math.max(0, HOLD - (performance.now() - since)));
  };
  window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
  // pointed at with a mouse, a button gives a small start
  root.addEventListener('pointerover', (e) => {
    if (e.pointerType !== 'mouse' || down) return;
    const el = e.target.closest && e.target.closest('.pill, .chip-b');
    if (el && !(e.relatedTarget && el.contains(e.relatedTarget))) jelly(el, 1.1);
  }, { passive: true });
}
