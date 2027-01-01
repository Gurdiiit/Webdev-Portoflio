// Takes one small square picture of every element on the Elements page. The three looks open
// with them: as the tops of the model city, as the fronts of the discs, and beside the names in
// the search. Run the dev server first, then:
//   node tools/library-pics.mjs [http://localhost:5173] [id/project ...]
// WHOLE=/tmp/stages in front of it also saves each whole stage there, to aim by (see AIM).
// Writes src/library/looks/pics/all.webp, all-s.webp for phones, and where.json, which says
// which square is whose, and pics/big/<id>--<project>.webp for One drop: larger, and with more of
// what is around the element. Name some elements and only those are taken again. An element
// without a picture shows its project's colour, so nothing breaks before this has run.
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { ELEMENTS } from '../src/library/list.js';
const { chromium } = createRequire(import.meta.url)('playwright');

const [base = 'http://localhost:5173', ...only] = process.argv.slice(2);
const out = new URL('../src/library/looks/pics/', import.meta.url).pathname;
const SIDE = 160, ACROSS = 11; // one square in pixels, and how many stand in a row
const BIG = 400, AROUND = 1.45; // a large one, and how much more of the stage it shows

// Where to look, for the ones where the middle of what is there is not the best part:
// [across, down, side, wait, large], as shares of the stage's width, height and height; then how
// many milliseconds to wait first (or null), and another [across, down, side] for the large one,
// what to press before the wait for what shows itself only then, and the millisecond of its
// animation to hold still.
const AIM = JSON.parse(readFileSync(new URL('./library-pics.json', import.meta.url)));

const all = ELEMENTS.filter((e) => e.show !== false).flatMap((e) => e.in.map((store) => `${e.id}/${store}`));
const browser = await chromium.launch();
const bench = await browser.newPage();
await bench.setContent('<!doctype html><title>bench</title>');

// Cuts the square out of a photograph of the stage. Without an aim it looks for the part that
// differs most from the ground it stands on.
const cut = (png, aim) => bench.evaluate(async ([png, aim, side, big, around]) => {
  const img = new Image(); img.src = `data:image/png;base64,${png}`; await img.decode();
  const W = img.width, H = img.height, c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true });
  let x, y, s;
  if (aim) { s = Math.min(W, H, aim[2] * H); x = aim[0] * W - s / 2; y = aim[1] * H - s / 2; } else {
    const k = 200 / H, w = Math.round(W * k), h = 200; c.width = w; c.height = h; g.drawImage(img, 0, 0, w, h);
    const d = g.getImageData(0, 0, w, h).data, seen = new Map();
    for (let i = 0; i < d.length; i += 4) { const q = (d[i] >> 4) * 256 + (d[i + 1] >> 4) * 16 + (d[i + 2] >> 4); seen.set(q, (seen.get(q) || 0) + 1); }
    const [q] = [...seen].sort((a, b) => b[1] - a[1])[0], ground = [(q >> 8) * 16 + 8, ((q >> 4) & 15) * 16 + 8, (q & 15) * 16 + 8];
    const sum = new Float64Array((w + 1) * (h + 1)); let x0 = w, x1 = 0, y0 = h, y1 = 0;
    for (let j = 0; j < h; j++) { let line = 0; for (let i = 0; i < w; i++) {
      const o = (j * w + i) * 4, far = Math.abs(d[o] - ground[0]) + Math.abs(d[o + 1] - ground[1]) + Math.abs(d[o + 2] - ground[2]);
      if (far > 70) { x0 = Math.min(x0, i); x1 = Math.max(x1, i); y0 = Math.min(y0, j); y1 = Math.max(y1, j); }
      line += Math.min(far, 300); sum[(j + 1) * (w + 1) + i + 1] = sum[j * (w + 1) + i + 1] + line;
    } }
    const bw = Math.max(20, x1 - x0), bh = Math.max(20, y1 - y0);
    s = Math.min(w, h, Math.max(70, Math.min(Math.max(bw, bh) * 1.12, bh * 3)));
    let best = -1; const box = (a, b, e, f) => sum[f * (w + 1) + e] - sum[b * (w + 1) + e] - sum[f * (w + 1) + a] + sum[b * (w + 1) + a];
    for (let j = 0; j + s <= h + .5; j += 4) for (let i = 0; i + s <= w + .5; i += 4) {
      const a = Math.round(i), b = Math.round(j), e = Math.min(w, Math.round(i + s)), f = Math.min(h, Math.round(j + s));
      // what is in the middle of the circle counts twice, and ties go to the middle of the stage
      const m = s * .24, v = box(a, b, e, f) + box(Math.round(i + m), Math.round(j + m), Math.round(i + s - m), Math.round(j + s - m)) - Math.hypot(i + s / 2 - w / 2, j + s / 2 - h / 2) * s * .4;
      if (v > best) { best = v; x = i; y = j; }
    }
    x /= k; y /= k; s /= k;
  }
  x = Math.max(0, Math.min(W - s, x)); y = Math.max(0, Math.min(H - s, y));
  c.width = c.height = side; g.imageSmoothingQuality = 'high'; g.drawImage(img, x, y, s, s, 0, 0, side, side);
  const l = document.createElement('canvas'), q = l.getContext('2d'), [a, b, r] = aim?.[4] || [(x + s / 2) / W, (y + s / 2) / H, (s / H) * around], R = Math.min(W, H, r * H), keep = (v, most) => Math.max(0, Math.min(most - R, v - R / 2));
  l.width = l.height = big; q.imageSmoothingQuality = 'high'; q.drawImage(img, keep(a * W, W), keep(b * H, H), R, R, 0, 0, big, big);
  const seen = g.getImageData(0, 0, side, side).data; let low = 765, high = 0; for (let i = 0; i < seen.length; i += 4) { const v = seen[i] + seen[i + 1] + seen[i + 2]; low = Math.min(low, v); high = Math.max(high, v); }
  if (high - low < 60) throw new Error('there is nothing to see in the picture');
  return [c.toDataURL('image/png'), [(x + s / 2) / W, (y + s / 2) / H, s / H].map((n) => +n.toFixed(3)), l.toDataURL('image/webp', .78)];
}, [png, aim, SIDE, BIG, AROUND]);

const taken = new Map(), larger = new Map(), again = new Set(), queue = only.length ? all.filter((id) => only.includes(id)) : [...all];
async function take(id) {
  const [job, store] = id.split('/'), x = await browser.newContext({ viewport: { width: 1440, height: 960 }, deviceScaleFactor: 3, reducedMotion: 'reduce' }), p = await x.newPage();
  try {
    await p.goto(`${base}/elements/#${id}`, { waitUntil: 'load' });
    const el = p.locator(`#${job} [data-stage="${store}/${job}"]`);
    await p.waitForSelector(`#${job} [data-stage="${store}/${job}"].is-up`, { timeout: 20000 });
    await p.addStyleTag({ content: '.top, .lb-tray, .talk, .lb-edge { visibility: hidden !important } .lb-stage { border-radius: 0 !important }' });
    await el.evaluate((s) => s.scrollIntoView({ block: 'center', behavior: 'instant' }));
    if (AIM[id]?.[5]) { await p.waitForTimeout(600); await el.locator(AIM[id][5]).first().click(); }
    await p.waitForTimeout(AIM[id]?.[3] ?? 1100);
    if (AIM[id]?.[6]) await el.evaluate((s, at) => [...s.querySelectorAll('.lb-host')].forEach((h) => h.shadowRoot?.getAnimations().forEach((m) => { m.pause(); m.currentTime = at; })), AIM[id][6]);
    const shot = await el.screenshot();
    if (process.env.WHOLE) { mkdirSync(process.env.WHOLE, { recursive: true }); writeFileSync(`${process.env.WHOLE}/${id.replace('/', '--')}.png`, shot); }
    const [pic, at, large] = await cut(shot.toString('base64'), AIM[id]);
    taken.set(id, pic); larger.set(id, large); if (!AIM[id]) console.log(id, at.join(' '));
  } catch (e) { if (!again.has(id)) { again.add(id); queue.push(id); } else console.error(id, String(e.message).split('\n')[0]); } // a busy computer gets a second try
  await x.close();
}
await Promise.all(Array.from({ length: 7 }, async () => { while (queue.length) await take(queue.shift()); }));
// written only now: the dev server would reload every page for each one
mkdirSync(`${out}big`, { recursive: true });
for (const [id, large] of larger) writeFileSync(`${out}big/${id.replace('/', '--')}.webp`, Buffer.from(large.split(',')[1], 'base64'));

// what was there before stays, unless it was taken again or its element has gone
const kept = only.length && existsSync(`${out}where.json`) ? [`data:image/webp;base64,${readFileSync(`${out}all.webp`).toString('base64')}`, JSON.parse(readFileSync(`${out}where.json`))] : null;
const here = all.filter((id) => taken.has(id) || kept?.[1].where[id] !== undefined);
const sheets = await bench.evaluate(async ([here, taken, kept, S, A]) => {
  const load = async (u) => { const i = new Image(); i.src = u; await i.decode(); return i; };
  const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = A * S; c.height = Math.ceil(here.length / A) * S;
  const old = kept && await load(kept[0]);
  for (const [n, id] of here.entries()) {
    const x = (n % A) * S, y = Math.floor(n / A) * S;
    if (taken[id]) g.drawImage(await load(taken[id]), x, y); else { const o = kept[1].where[id]; g.drawImage(old, (o % A) * S, Math.floor(o / A) * S, S, S, x, y, S, S); }
  }
  const small = document.createElement('canvas'), q = small.getContext('2d'); small.width = c.width / 2; small.height = c.height / 2; q.imageSmoothingQuality = 'high'; q.drawImage(c, 0, 0, small.width, small.height);
  return [c.toDataURL('image/webp', .78), small.toDataURL('image/webp', .72)];
}, [here, Object.fromEntries(taken), kept, SIDE, ACROSS]);
mkdirSync(out, { recursive: true });
for (const [name, url] of [['all', sheets[0]], ['all-s', sheets[1]]]) { const b = Buffer.from(url.split(',')[1], 'base64'); writeFileSync(`${out}${name}.webp`, b); console.log(`${name}.webp`, `${Math.round(b.length / 1024)} KB`); }
writeFileSync(`${out}where.json`, `${JSON.stringify({ side: SIDE, across: ACROSS, rows: Math.ceil(here.length / ACROSS), where: Object.fromEntries(here.map((id, n) => [id, n])) })}\n`);
await browser.close();
const without = all.filter((id) => !here.includes(id));
console.log(`${taken.size} taken, ${here.length} of ${all.length} have a picture${without.length ? `; without: ${without.join(', ')}` : ''}`);
