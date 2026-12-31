// Every logo move is worked out from the time alone, so any moment can be asked for: a loader can
// hold it, a test can photograph it, and it looks the same at 60 and at 120 frames a second.
import { SPRINGS } from '../../spring.js';

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mix = (a, b, t) => a + (b - a) * t;
export const span = (t, a, b) => clamp((t - a) / (b - a));
export const smooth = (x) => x * x * (3 - 2 * x);
export const out = (x, p = 3) => 1 - (1 - x) ** p;
export const inOut = (x) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);

// The site's springs, written out as a curve: 0 before it starts, past 1 and back, then 1.
export function spring(t, kind = 'land') {
  if (t <= 0) return 0;
  const [seconds, bounce] = typeof kind === 'string' ? SPRINGS[kind] : kind;
  const w = (2 * Math.PI) / seconds, z = 1 - bounce, d = w * Math.sqrt(Math.max(1e-6, 1 - z * z));
  return 1 - Math.exp(-z * w * t) * (Math.cos(d * t) + ((z * w) / d) * Math.sin(d * t));
}
// The same spring let go after a push: starts at 0, swings out to about 1, and comes to rest at 0.
export function wobble(t, seconds = 0.5, bounce = 0.6) {
  if (t <= 0) return 0;
  const w = (2 * Math.PI) / seconds, z = 1 - bounce, d = w * Math.sqrt(1 - z * z);
  return Math.exp(-z * w * t) * Math.sin(d * t);
}
