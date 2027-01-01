// The end of the contact page in "Both sides": the wall of discs once more, all along the foot
// of the page. The sun comes up on it row by row, as far as the visitor has scrolled, and the
// stars go out.
import { discs } from '../src/talk/looks/discs.js';

const BANDS = [6, 5, 5, 4, 4, 3, 3, 3]; // the sun, from its top down to the edge of the world
const clamp = (v) => Math.max(0, Math.min(1, v));

export function sunrise(root) {
  let up = 0, edge = 0, high = 0, mid = 0; // rows of the sun that show; the edge of the world; the sun's height once it is up
  const board = discs(root, {
    shape(w, h) {
      const across = Math.round(w / (w < 700 ? 6.6 : Math.min(11, 7 + w / 400))), down = Math.floor(h / (w / across));
      edge = down - 5; high = Math.round(Math.min(edge * 0.76, across * 0.3)); mid = across / 2;
      up = rows();
      return [across, down];
    },
    plan(want, across) {
      const put = (x, y, tone) => { if (x >= 0 && x < across && y >= 0) want[y * across + x] = tone; };
      // the stars: always the same ones, and the further up the sun, the fewer
      for (let i = 0, k = 7; i < across / 3; i++) { k = (k * 48271) % 2147483647; const x = k % across, y = (k >> 9) % (edge - 2); if (i / (across / 3) > up / high) put(x, y, (k >> 5) % 4 ? 2 : 3); }
      for (let y = edge - up; y < edge; y++) {
        const j = y - (edge - up), d = high - j - 0.5, half = Math.round(Math.sqrt(Math.max(0, high * high - d * d)));
        for (let x = Math.round(mid - half); x < mid + half; x++) put(x, y, BANDS[Math.min(7, Math.floor((j / high) * 8))]);
      }
      for (let x = 0; x < across; x++) put(x, edge, 1);
      for (const [y, part] of [[edge + 2, 1.5], [edge + 3, 0.8]]) for (let x = Math.round(mid - high * part * (up / high)); x < mid + high * part * (up / high); x++) put(x, y, 2);
    },
  });

  // how many rows are up: none when the wall comes into view, all of them a little before the end
  function rows() {
    const r = root.getBoundingClientRect();
    return Math.round(clamp((innerHeight - r.top - r.height * 0.45) / (r.height * 0.55 + 90)) * high);
  }
  const follow = () => { const now = rows(), was = up; if (now === was) return; up = now; board.look([mid, edge], Math.abs(now - was) > 3 ? 70 : 220); };
  new IntersectionObserver(([e]) => { (e.isIntersecting ? addEventListener : removeEventListener)('scroll', follow, { passive: true }); follow(); }).observe(root);
}
