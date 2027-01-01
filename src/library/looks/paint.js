// Runs an opening's drawing: only while it is on the screen, never faster than the screen, and
// at a size the device can keep up with. `thing` has step(dt), draw(), resize() and `ready`;
// `thing.still` may say that nothing moves, and then nothing is drawn again either.
import { Pace } from '../../v2/lib/gl.js';
import { steps, stride } from '../../stride.js';
import { FILM } from './shell.js';

export function paint(canvas, thing, { shown = () => {} } = {}) {
  let seen = false, raf = 0, last = 0, drawn = false, gone = false;
  const pace = thing.pace, far = stride();
  const frame = (now) => {
    raf = 0;
    if (!seen || gone) return;
    // (the first frame can carry an earlier time than the moment that asked for it: never 0 or less,
    // because a step of no time divides by nothing and the drop falls through the letters)
    const real = (now - last) / 1000, dt = Math.max(0.001, far(real));
    last = now;
    if (thing.ready) {
      const anew = drawn && pace?.frame(real); if (anew) thing.resize(); // a new size empties the canvas, so it is drawn again at once
      steps(dt, (d) => thing.step(d));
      if (!thing.still || !drawn || anew) thing.draw();
      if (!drawn) { drawn = true; shown(); }
    }
    raf = requestAnimationFrame(frame);
  };
  const go = () => { if (!raf && seen && !gone && !FILM) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; go(); }, { rootMargin: '80px 0px' }).observe(canvas);
  // a phone may take the drawing away while the page is in the background
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); gone = true; canvas.dispatchEvent(new Event('taken', { bubbles: true })); });
  let w = canvas.clientWidth, h = canvas.clientHeight;
  new ResizeObserver(() => { if (canvas.clientWidth === w && canvas.clientHeight === h) return; w = canvas.clientWidth; h = canvas.clientHeight; if (w && h && !gone) { thing.resize(); drawn = false; if (FILM) thing.draw(); } }).observe(canvas);

  // For tests: with `?film` time stands still until it is asked for, window.film(seconds)
  if (FILM) {
    let t = 0;
    window.film = async (to) => { while (!thing.ready) await new Promise((r) => setTimeout(r, 30)); while (t < to - 1e-6) { t += 1 / 60; thing.step(1 / 60); } thing.draw(); if (!drawn) { drawn = true; shown(); } return t; };
  }
  return { get drawn() { return drawn; } };
}

// The small pictures (tools/library-pics.mjs): where an element's square lies in the sheet.
import where from './pics/where.json';
import large from './pics/all.webp';
import small from './pics/all-s.webp';
export const SHEET = { ...where, large, small };
export const square = (key) => where.where[key] ?? -1;
// the same square as a background, for a name in a list
export const backing = (key) => { const n = square(key); return n < 0 ? '' : `url(${small}) ${((n % where.across) / (where.across - 1)) * 100}% ${(Math.floor(n / where.across) / Math.max(1, where.rows - 1)) * 100}% / ${where.across * 100}% auto`; };
// The sheet itself, taken apart beside the page and not in the middle of a frame. It can be drawn
// like an image; close?.() it once it is on the graphics card.
export async function unpack(url) {
  try { return await createImageBitmap(await (await fetch(url)).blob()); } catch { const img = new Image(); img.src = url; await img.decode(); return img; }
}
export { Pace };
