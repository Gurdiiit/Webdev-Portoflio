// The light of the world from the middle of the night to the morning.
import { Color } from 'three/webgpu';
import { W } from './world.js';

const C = (h, k = 1) => new Color(h).multiplyScalar(k);
// night, first light (the sun has left the water), morning
const KEYS = [0, 0.42, 1];
const SKY = {
  skyTop: [C('#071120'), C('#1c4560'), C('#3f93c4')],
  cloud: [C('#101e2b', 0.5), C('#e9c9a0', 0.42), C('#fff3df', 0.62)],
  skyMid: [C('#10263c'), C('#4f8ba3'), C('#a8dbe6')],
  skyLow: [C('#2b5068'), C('#a9c9c9'), C('#f6f3df', 1.12)],
  skyEast: [C('#38647c'), C('#f2e7c6'), C('#fff1d0', 1.35)],
  amb: [C('#2c4a63', 1), C('#6f9fb2', 1.0), C('#a9cbd6', 1.05)],
  ambLow: [C('#0a141d', 1), C('#2d4c57', 1), C('#67888c', 1)],
  key: [C('#a8c8ea', 0.75), C('#ffe2b0', 0.9), C('#fff0d0', 2.5)],
  seaDeep: [C('#02070c'), C('#072631'), C('#0e4854')],
};
const NUM = { stars: [1, 0.15, 0], windows: [1.6, 1.1, 0.18], street: [0.5, 0.42, 0], haze: [1 / 5200, 1 / 5600, 1 / 6400], eastTight: [2, 2.6, 3.2], lowThin: [9, 6.5, 5.2], chop: [0.66, 0.66, 0.72] };
const tmp = new Color();
export function setMood(k) {
  const i = k < KEYS[1] ? 0 : 1, t = Math.min(1, Math.max(0, (k - KEYS[i]) / (KEYS[i + 1] - KEYS[i])));
  for (const n in SKY) W[n].value.copy(SKY[n][i]).lerp(tmp.copy(SKY[n][i + 1]), t);
  for (const n in NUM) W[n].value = NUM[n][i] + (NUM[n][i + 1] - NUM[n][i]) * t;
}
