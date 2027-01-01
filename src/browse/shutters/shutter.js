// One roller shutter: a slatted sheet with words painted on it, moving up and down in a window.
// It is a single layer, so rolling it costs a phone almost nothing. What it covers is lit by
// how far it is open, and the same light falls on the ground in front.
import { drawing, after, clamp, FEEL } from '../springs.js';
import { make, esc } from '../kit.js';

const ROLL = { response: 0.72, damp: 0.6 };   // up, and it settles against the top
const DROP = { response: 0.4, damp: 0.46 };   // down, and it rattles on the floor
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
  let up = 100, sign = 50, size = {}, off = null, drop = 0;
  const d = drawing(() => {
    // below the floor there is nowhere to go, so the slats bunch up instead
    const y = Math.max(0, x.x), bunch = x.x < 0 ? x.x * 0.9 : 0, pull = clamp(x.v * 0.01, -0.04, 0.04);
    roll.style.transform = `translate3d(0,${(-y * up - drop).toFixed(2)}px,0) scaleY(${(1 + bunch + pull).toFixed(4)})`;
    text.style.transform = hop.x === 1 ? '' : `scale(${(2 - hop.x).toFixed(3)},${Math.max(0, hop.x).toFixed(3)})`;
    const light = clamp(x.x);
    front.style.setProperty('--open', light.toFixed(3));
    if (onLight) onLight(light);
  });
  const x = d.spring(0, ROLL), hop = d.spring(1, FEEL.pop);
  const letters = () => {
    const { max, min, pad } = size, w = front.clientWidth;
    text.style.fontSize = '100px';
    const s = clamp((100 * (w - pad * 2)) / Math.max(1, text.scrollWidth), min, max);
    text.style.fontSize = `${s.toFixed(1)}px`;
    return s;
  };
  const o = {
    el: roll, x, text,
    /** measure the window, and size the painted words to it. hold: a sign of one height, whatever it says */
    fit({ max = 100, min = 14, pad = 14, base = 18, hold = 0 } = {}) {
      size = { max, min, pad };
      const s = letters();
      sign = Math.round(hold || Math.max(40, s * 0.74 + base + pad));
      up = front.clientHeight - sign;
      front.style.setProperty('--sign', `${sign}px`);
      d.ask();
      return o;
    },
    get sign() { return sign; },
    /** hold the sheet this far above the floor: the window is taller than what shows of it */
    hang(v) { drop = v; d.ask(); return o; },
    leak(v = 0.035) { x.go(v, LEAK); return o; },
    open() { x.go(1, ROLL); return o; },
    close() { x.go(0, DROP); return o; },
    peek(v) { if (x.to >= 0.98) x.go(1 + v / Math.max(1, up), FEEL.pop); return o; },
    kick(v) { x.kick(v); return o; },
    isOpen: () => x.to > 0.5,
    /** paint other words on it: the old ones are squashed flat and the new ones spring up */
    say(s) { if (text.textContent === s) return o; hop.go(0.05, FEEL.press); after(0.07, () => { text.textContent = s; letters(); hop.set(0.05).go(1, FEEL.pop); }); return o; },
    /** down, change what is behind it, and up again */
    through(s, swap) {
      if (off) off();
      o.say(s); o.close();
      const again = after(0.3, () => { swap(); off = after(0.14, () => { off = null; o.open(); }); });
      off = again; return o;
    },
  };
  return o;
}

/** Light first under each, then all of them roll up in a wave. */
export function wave(list, { start = 0.25, gap = 0.09, hold = 0.42 } = {}) {
  list.forEach((s, i) => { after(start + i * gap * 0.6, () => s.leak()); after(start + hold + i * gap, () => s.open()); });
}
