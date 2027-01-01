// How things land in One drop, tried without a page: `node --test`.
import test from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';

// pictures, styles and the page itself play no part in it
registerHooks({ load: (url, c, next) => (/\.(webp|png|jpe?g|svg|css|woff2)(\?.*)?$/.test(url) ? { format: 'module', source: 'export default ""', shortCircuit: true } : next(url, c)) });
const any = new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : any), set: () => true, apply: () => any, construct: () => any });
globalThis.document = globalThis.window = globalThis.matchMedia = any;
const { Thing } = await import('../src/v2/one-drop/story.js');

const gel = { piece: (o) => ({ ...o }) }, floor = 400;

for (const [name, h, w] of [['a phone', 126, 98], ['a step', 90, 60], ['a row', 22, 180]]) {
  test(`${name} that stands on its feet stands on the floor from the frame it lands`, () => {
    const t = new Thing({ phone: false, gel }, { x: 500, y: floor - h, w, h }, { feet: true }).fly({ x: 300, y: 250 }), edge = []; let air = 0;
    for (let i = 0; i < 120; i++) { t.step(1 / 60); t.draw(); if (t.high) air = t.p.y + t.p.h; else edge.push(t.p.y + t.p.h - floor); }
    assert.ok(edge.length > 60 && Math.abs(air - floor) < 12, 'it arrives where the floor is');
    assert.ok(Math.max(...edge.map(Math.abs)) < .5, `its lower edge goes ${edge.slice(0, 12).map(Math.round).join(' ')}`);
  });
}
