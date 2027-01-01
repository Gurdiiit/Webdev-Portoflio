// The Elements page, checked from its list: `npm test`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { GROUPS, ELEMENTS } from '../src/library/list.js';
import { PROJECTS } from '../src/library/projects.js';
import { problems } from '../src/library/check.js';
import { page } from '../src/library/markup.js';
import { surplus } from '../src/library/near.js';

const at = (path) => new URL(`../src/library/${path}`, import.meta.url);
const read = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url)));
const there = (store, id) => existsSync(at(`elements/${store}/${id}.js`));
const shown = ELEMENTS.filter((e) => e.show !== false), all = ELEMENTS.flatMap((e) => e.in.map((s) => [s, e.id]));
const times = (text, what) => text.split(what).length - 1;

test('every entry in the list is complete, and every version has its file', () => {
  assert.deepEqual(problems(there), []);
});

test('no file is forgotten: whatever lies in a project’s folder is in the list', () => {
  const named = new Set(all.map(([s, id]) => `${s}/${id}.js`)), lost = [];
  for (const s of readdirSync(at('elements'))) for (const f of readdirSync(at(`elements/${s}`))) if (!f.startsWith('_') && !named.has(`${s}/${f}`)) lost.push(`${s}/${f}`);
  assert.deepEqual(lost, []);
});

test('the check says what is wrong in plain words', () => {
  const good = { id: 'a-b', group: 'buttons', name: 'A', does: 'Does it.', tall: [100, 200], in: ['tanjore'] }, yes = () => true, no = () => false;
  const say = (...elements) => problems(yes, { elements }).join('\n');
  assert.equal(say(good), '');
  assert.match(say(good, good), /two with this id/);
  assert.match(say({ ...good, id: 'Sticky Cart' }), /small letters and dashes/);
  assert.match(say({ ...good, id: 'menus' }), /a group already has this name/);
  assert.match(say({ ...good, group: 'nothing' }), /no group called "nothing"/);
  assert.match(say({ ...good, does: 'Does it' }), /full stop/);
  assert.match(say({ ...good, lay: 'circle' }), /"lay" can be/);
  assert.match(say({ ...good, tall: 300 }), /two heights/);
  assert.match(say({ ...good, in: [] }), /at least one project/);
  assert.match(say({ ...good, in: ['nobody'] }), /no project called "nobody"/);
  assert.match(say({ ...good, added: 'March' }), /2027-03-14/);
  assert.match(problems(no, { elements: [good] }).join(), /elements\/tanjore\/a-b\.js is missing/);
  assert.deepEqual(problems(no, { elements: [{ ...good, show: false }] }), [], 'an element that is not shown yet may still miss its file');
});

test('the page has every element once, in the order of the list, with every project that has it', () => {
  const html = page(), ids = [...html.matchAll(/class="lb-job[^"]*"[^>]*id="([^"]+)"|id="([^"]+)"[^>]*class="lb-job/g)].map((m) => m[1] || m[2]);
  const first = shown.filter((e) => e.first), rest = GROUPS.flatMap((g) => shown.filter((e) => e.group === g.id && !e.first));
  assert.deepEqual(new Set(ids), new Set(shown.map((e) => e.id)));
  assert.equal(ids.length, shown.length);
  assert.deepEqual(ids, [...first, ...rest].map((e) => e.id));
  for (const e of shown) for (const s of e.in) assert.equal(times(html, `data-stage="${s}/${e.id}"`), 1, `${s}/${e.id}`);
  for (const g of GROUPS) assert.ok(html.includes(`href="#${g.id}"`), g.id);
});

for (const look of ['light', 'sides', 'drop']) {
  test(`the page is whole in the look "${look}"`, async () => {
    const { default: dress } = await import(`../src/library/looks/${look}/page.js`), html = dress({ page, weigh: () => '1.0' });
    for (const e of shown) { assert.equal(times(html, ` id="${e.id}"`), 1, e.id); for (const s of e.in) assert.equal(times(html, `data-stage="${s}/${e.id}"`), 1, `${s}/${e.id}`); }
    assert.equal(times(html, '<h1'), 1);
    assert.equal(times(html, 'data-talk>'), 1, 'one lime button');
    assert.match(html, /\/contact\/#privacy/);
    for (const [, id] of html.matchAll(/\bid="([^"]+)"/g)) assert.equal(times(html, ` id="${id}"`), 1, `two things are called ${id}`);
  });
}

test('every element has its two small pictures', () => {
  const { where } = read('../src/library/looks/pics/where.json'), without = all.filter(([s, id]) => where[`${id}/${s}`] === undefined || !existsSync(at(`looks/pics/big/${id}--${s}.webp`)));
  assert.deepEqual(without.map(([s, id]) => `${id}/${s}`), [], 'run tools/library-pics.mjs for these');
  for (const key of Object.keys(read('../tools/library-pics.json'))) assert.ok(all.some(([s, id]) => key === `${id}/${s}`), `tools/library-pics.json aims at ${key}, which is not in the list`);
});

test('the words: plain, no status, nothing shouted', () => {
  const words = [...GROUPS.flatMap((g) => [g.name, g.line]), ...ELEMENTS.flatMap((e) => [e.name, e.does, ...(e.more || [])])];
  for (const w of words) {
    assert.doesNotMatch(w, /[—!]/, w);
    assert.doesNotMatch(w, /\b(live (site|store)|concept|proposal|sample|prototype|coming soon|seamless\w*|elevate|unlock|cutting.edge|next.level|boost\w*)\b/i, w);
  }
  assert.equal(new Set(PROJECTS.map((p) => p.id)).size, PROJECTS.length);
});

test('a frame on the screen is never emptied, however many stand', () => {
  const rows = (n, from, step, more = {}) => Array.from({ length: n }, (_, i) => ({ id: from + i * step, off: from + i * step, shown: Math.abs(from + i * step) < 400, used: false, ...more }));
  const ids = (list) => list.map((s) => s.id);
  assert.deepEqual(surplus(rows(7, -300, 100), 7), []);
  // ten small ones on a tablet, all of them to be seen: the two that come next stay too
  const seen = Array.from({ length: 10 }, (_, i) => ({ id: i, off: 0, shown: true, used: false }));
  assert.deepEqual(surplus([...seen, { id: 'next', off: 500 }, { id: 'after', off: 700 }, { id: 'passed', off: -450 }], 7), [{ id: 'passed', off: -450 }]);
  // going down, what has gone past goes first; going up, what is below
  const nine = rows(9, -800, 200);
  assert.deepEqual(ids(surplus(nine, 7, 1)), [-800, -600]);
  assert.deepEqual(ids(surplus(nine, 7, -1)), [800, 600]);
  // what somebody is in the middle of stays
  nine[0].used = true;
  assert.deepEqual(ids(surplus(nine, 7, 1)), [-600, -400]);
});
