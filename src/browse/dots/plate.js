// A key in this direction is a steel plate with a disc in it. A press tips the plate, and the
// disc turns over to its lit side while the key is on.
import { Spring, drawing, after, FEEL } from '../springs.js';
import { dotsIn } from './settle.js';

const FLIP = { response: 0.34, damp: 0.4 }; // half a turn, and a flutter
const all = new WeakMap();
export function plate(el) {
  if (all.has(el)) return all.get(el);
  const face = el.firstElementChild, disc = el.querySelector('.disc');
  const s = new Spring(0, FEEL.press, (x) => { face.style.transform = x === 0 ? '' : `perspective(500px) translate3d(0,${(Math.max(0, x) * 2).toFixed(2)}px,0) rotateX(${(x * -13).toFixed(2)}deg)`; });
  const flip = new Spring(0, FLIP, (x) => { if (disc) { disc.style.transform = `rotateX(${(x * 180).toFixed(1)}deg)`; disc.classList.toggle('is-lit', x > 0.5); } });
  let down = false;
  const on = () => { down = true; s.go(1, FEEL.press); }, off = () => { if (down) { down = false; s.go(0, { response: 0.36, damp: 0.34 }); } };
  el.addEventListener('pointerdown', on);
  for (const e of ['pointerup', 'pointerleave', 'pointercancel']) el.addEventListener(e, off);
  el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { on(); after(0.09, off); } });
  const o = { flip, tap() { on(); after(0.1, off); } }; all.set(el, o); return o;
}
plate.tap = (el) => plate(el).tap();

/**
 * The lime button starts as the last key of the pad. When the pad leaves the screen it lets go,
 * springs to the corner, and comes back when the pad does.
 */
export function dock(talk, slot) {
  const key = talk.el.cloneNode(true); key.classList.add('talk--key'); key.removeAttribute('style'); slot.append(key);
  const sync = () => { key.href = talk.el.href; }; key.addEventListener('pointerdown', sync); key.addEventListener('focus', sync);
  const btn = talk.el; let free = null, box = null;
  // the key says what the button says
  const [b0, n0] = ['.talk__b', '.talk__n'].map((q) => btn.querySelector(q)), [b1, n1] = ['.talk__b', '.talk__n'].map((q) => key.querySelector(q)); b1.removeAttribute('style'); n1.removeAttribute('style');
  const same = () => { if (b1.textContent !== b0.textContent) { b1.textContent = b0.textContent; if (b0.textContent) dotsIn(b1); } if (n1.textContent !== n0.textContent) { n1.textContent = n0.textContent; if (n0.textContent) plate(key).tap(); } };
  new MutationObserver(same).observe(btn, { subtree: true, childList: true, characterData: true }); same();
  const d = drawing(() => {
    if (!box) return; const x = t.x, r = btn.offsetWidth, h = btn.offsetHeight, cx = innerWidth - parseFloat(getComputedStyle(btn).right) - r, cy = innerHeight - parseFloat(getComputedStyle(btn).bottom) - h;
    btn.style.translate = x >= 1 && !t.moving ? '' : `${((box.left + box.width / 2 - cx - r / 2) * (1 - x)).toFixed(1)}px ${((box.top + box.height / 2 - cy - h / 2) * (1 - x)).toFixed(1)}px`;
  });
  const t = d.spring(1, { response: 0.62, damp: 0.8 }); // it crosses the whole screen, so it must not swing past the edge
  const set = (v) => {
    if (v === free) return; const first = free === null; free = v;
    if (first) { btn.style.visibility = v ? '' : 'hidden'; key.style.visibility = v ? 'hidden' : ''; return; }
    if (v) { box = slot.getBoundingClientRect(); key.style.visibility = 'hidden'; btn.style.visibility = ''; t.set(0).go(1); talk.bump(10); after(0.4, () => talk.bump(9)); } else { btn.style.visibility = 'hidden'; key.style.visibility = ''; plate(key).tap(); }
  };
  const look = () => { const b = slot.getBoundingClientRect(); set(b.bottom < 40 + b.height || b.top > innerHeight - 24); };
  addEventListener('scroll', look, { passive: true }); addEventListener('resize', look); look();
  plate(key);
  /** at: whichever of the two is on screen */
  return { look, at: () => (free ? btn : key) };
}
