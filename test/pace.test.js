// What a page does where pictures come late: its clock keeps real time, and the scenes get less sharp only if that helps.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { steps, stride } from '../src/stride.js';

globalThis.window = { devicePixelRatio: 3 };
const { Pace } = await import('../src/v2/lib/gl.js');

const sum = (far, gaps) => gaps.reduce((t, gap) => t + far(gap), 0);
const every = (gap, seconds) => Array.from({ length: Math.round(seconds / gap) }, () => gap);

test('one late picture is swallowed, so nothing jumps', () => {
  const far = stride(); far(1 / 60);
  assert.equal(far(0.4), 0.05);
  assert.equal(far(1 / 60), 1 / 60);
});
test('where every picture is late, four seconds stay four seconds', () => {
  for (const gap of [0.1, 0.2, 0.3]) { const t = sum(stride(), every(gap, 4)); assert.ok(t > 3.2 && t <= 4.0001, `${gap}: ${t}`); }
});
test('a tab that was away for a minute goes on where it was', () => {
  const far = stride(); far(1 / 60);
  assert.ok(far(60) <= 0.05);
});
test('the clock never goes backwards', () => { assert.equal(stride()(-0.01), 0); });
test('a long moment is handed on in small steps, and all of it', () => {
  const got = []; steps(0.18, (d) => got.push(d));
  assert.ok(got.every((d) => d > 0 && d <= 0.05)); assert.ok(Math.abs(got.reduce((a, b) => a + b, 0) - 0.18) < 1e-9);
  let n = 0; steps(0, () => n++); assert.equal(n, 0);
});

// a device that needs `cost(ratio)` seconds for a picture, on a screen that shows one every `tick`
const run = (pace, cost, seconds, tick = 1 / 60) => { const seen = []; for (let t = 0; t < seconds;) { const gap = Math.max(1, Math.ceil(cost(pace.ratio) / tick - 1e-9)) * tick; t += gap; if (pace.frame(gap)) seen.push(pace.ratio); } return seen; };

test('a quick phone draws at full sharpness', () => { const p = new Pace(true); assert.deepEqual(run(p, () => 0.008, 20), []); assert.equal(p.ratio, 1.5); });
test('a phone that is too slow for the sharp picture gets a smaller one and keeps it', () => {
  const p = new Pace(true); run(p, (r) => 0.012 * r * r, 20); assert.ok(p.ratio < 1.5, String(p.ratio));
  const at = p.ratio; assert.deepEqual(run(p, (r) => 0.012 * r * r, 20), []); assert.equal(p.ratio, at);
});
test('a phone that saves its battery (30 pictures a second, however small they are) ends up sharp again, and stays so', () => {
  const p = new Pace(true); run(p, () => 0.008, 12, 1 / 30); assert.equal(p.ratio, 1.5);
  assert.deepEqual(run(p, () => 0.008, 60, 1 / 30), []);
});
test('a machine without a graphics card steps down too, though each picture takes longer than a quarter of a second', () => {
  const p = new Pace(false); run(p, (r) => 0.16 * r * r, 12); assert.equal(p.ratio, 1);
});
test('a tab that was away does not count as slow', () => { const p = new Pace(true); for (let i = 0; i < 40; i++) { for (let k = 0; k < 30; k++) p.frame(1 / 60); p.frame(5); } assert.equal(p.ratio, 1.5); });
test('a phone that gets warm later on keeps the small picture it was given', () => {
  const p = new Pace(true); run(p, (r) => 0.016 * r * r, 10); assert.equal(p.ratio, 1); assert.deepEqual(run(p, (r) => 0.034 * r * r, 20), []); assert.equal(p.ratio, 1);
});
