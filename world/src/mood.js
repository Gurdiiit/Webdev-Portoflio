// The light of the world from the middle of the night to the morning.
import { Color } from 'three/webgpu';
import { W } from './world.js';

const C = (h, k = 1) => new Color(h).multiplyScalar(k);
// night, the blue hour (the sun has left the water), the day: a deep clear blue, never a pale or a pink dawn
const KEYS = [0, 0.42, 1];
const SKY = {
  skyTop: [C('#06112b'), C('#0c2f78'), C('#0a4fae', 1.0)],
  skyMid: [C('#0e2a55'), C('#1f5fb0'), C('#1f7ad8', 1.08)],
  skyLow: [C('#24547c'), C('#6fa6d8'), C('#8cc8f0', 1.15)],
  skyEast: [C('#2f5b78'), C('#a8cbe4'), C('#b4dcf4', 1.25)],
  cloud: [C('#8fb4dc', 0.10), C('#ffe9cf', 0.55), C('#fff6e8', 1.45)],
  cloudLow: [C('#182a42', 0.55), C('#4d77ad', 0.75), C('#8fb6e2', 1.05)],
  amb: [C('#2c4a63', 1), C('#5585b4', 1.0), C('#8db9de', 1.05)],
  ambLow: [C('#0a141d', 1), C('#234462', 1), C('#5d86a0', 1)],
  key: [C('#a8c8ea', 0.75), C('#ffe2b0', 0.9), C('#fff0d6', 2.5)],
  seaDeep: [C('#02070c'), C('#04233f'), C('#053f6a')],
};
const NUM = { stars: [1, 0.22, 0], windows: [1.6, 1.1, 0.12], street: [0.5, 0.42, 0], haze: [1 / 5200, 1 / 6400, 1 / 9000], eastTight: [2, 2.6, 3.2], lowThin: [9, 7.5, 7.5], chop: [0.16, 0.30, 0.50], cloudy: [0.45, 0.24, 0.10], cloudMost: [0.34, 0.85, 1] };
const tmp = new Color();
export function setMood(k) {
  const i = k < KEYS[1] ? 0 : 1, t = Math.min(1, Math.max(0, (k - KEYS[i]) / (KEYS[i + 1] - KEYS[i])));
  for (const n in SKY) W[n].value.copy(SKY[n][i]).lerp(tmp.copy(SKY[n][i + 1]), t);
  for (const n in NUM) W[n].value = NUM[n][i] + (NUM[n][i + 1] - NUM[n][i]) * t;
}
