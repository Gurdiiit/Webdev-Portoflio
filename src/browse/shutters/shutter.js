// One roller shutter: a slatted sheet with words painted on it, moving up and down in a window.
// It is a single layer, so rolling it costs a phone almost nothing. What it covers is lit by
// how far it is open, and the same light falls on the ground in front.
import { drawing, after, clamp, FEEL } from '../springs.js';
import { make, esc } from '../kit.js';

const ROLL = { response: 0.8, damp: 0.52 };   // up, and it bounces off the top
const DROP = { response: 0.46, damp: 0.42 };  // down, and it rattles on the floor
const LEAK = { response: 0.5, damp: 0.6 };    // a line of light first

/**
 * front: the window. word: what is painted on it. When open, the last slats stay down at the
 * top with the painted words on them, and that is the sign.
 * onLight(x): 0 shut, 1 open.
 */
export function shutter(front, { word = '', onLight } = {}) {
  const roll = make(`<div class="roll" aria-hidden="true"><i class="roll__slats"></i><b class="roll__word">${esc(word)}</b><i class="roll__shade"></i><i class="roll__bar"></i></div>`);
  front.append(roll);
  const text = roll.querySelector('.roll__word');
  let up = 100, sign = 50;
  const d = drawing(() => {
    // below the floor there is nowhere to go, so the slats bunch up instead
    const y = Math.max(0, x.x), bunch = x.x < 0 ? x.x * 0.9 : 0, pull = clamp(x.v * 0.012, -0.05, 0.05);
    roll.style.transform = `translate3d(0,${(-y * up).toFixed(2)}px,0) scaleY(${(1 + bunch + pull).toFixed(4)})`;
    const light = clamp(x.x);
    front.style.setProperty('--open', light.toFixed(3));
    if (onLight) onLight(light);
  });
  const x = d.spring(0, ROLL);
  const o = {
    el: roll, x, text,
    /** measure the window, and size the painted words to it */
    fit({ max = 100, min = 15, pad = 14, base = 18 } = {}) {
      const w = front.clientWidth, h = front.clientHeight;
      text.style.fontSize = '100px';
      const size = clamp((100 * (w - pad * 2)) / Math.max(1, text.scrollWidth), min, max);
      text.style.fontSize = `${size.toFixed(1)}px`;
      sign = Math.round(Math.max(44, size * 0.76 + base + pad));
      up = h - sign;
      front.style.setProperty('--sign', `${sign}px`);
      d.ask();
      return o;
    },
    get sign() { return sign; },
    leak(v = 0.035) { x.go(v, LEAK); return o; },
    open() { x.go(1, ROLL); return o; },
    close() { x.go(0, DROP); return o; },
    peek(v) { if (x.to >= 0.98) x.go(1 + v / Math.max(1, up), FEEL.pop); return o; },
    kick(v) { x.kick(v); return o; },
    isOpen: () => x.to > 0.5,
    paint(s) { text.textContent = s; return o; },
  };
  return o;
}

/** Light first under each, then all of them roll up in a wave. */
export function wave(list, { start = 0.25, gap = 0.09, hold = 0.42 } = {}) {
  list.forEach((s, i) => { after(start + i * gap * 0.6, () => s.leak()); after(start + hold + i * gap, () => s.open()); });
}
