// Takes the picture of one page of each project and reads where its boxes are, for the
// First light city (src/v2/city). Run the dev server first, then:
//   node tools/plates.mjs [http://localhost:5173]
// Writes src/v2/city/plates/<id>.webp (and <id>-s.webp for phones) and src/v2/city/blocks.json.
import { createRequire } from 'node:module';
import { writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const { chromium } = createRequire(import.meta.url)('playwright');

const base = process.argv[2] || 'http://localhost:5173';
const out = new URL('../src/v2/city/', import.meta.url).pathname;
const IDS = ['store', 'dash', 'shiva', 'tanjore', 'crsr', 'woodizm'];

// What a box is, when the page does not say so itself.
function kind(b) {
  const c = ` ${b.c} `;
  if (/db-sky__in/.test(c)) return 'photo';
  if (/db-card|db-rail /.test(c)) return 'panel';
  if (/db-play|-gold|btn|-cta/.test(c) && b.h > 14) return 'btn';
  if (b.t === 'img' || /photo|frame/.test(c)) return b.w * b.h < 5000 ? 'logo' : 'photo';
  if (b.t === 'svg') return 'ico';
  if (b.t === 'button') return b.w < 46 ? 'ico' : 'btn';
  if (/^h[1-4]$/.test(b.t)) return 'head';
  if (b.text) return b.h > 22 ? 'head' : b.w < 90 ? 'nav' : 'line';
  return b.w * b.h > 9000 ? 'bar' : 'tag';
}

const browser = await chromium.launch();
const blocks = {};
for (const id of IDS) { // one after the other: six pages at once lose their picture now and then
  const page = await browser.newPage({ viewport: { width: 640, height: 400 }, deviceScaleFactor: 2.5 });
  page.on('pageerror', (e) => console.error(id, e.message));
  await page.goto(`${base}/dev/plates.html?id=${id}`);
  await page.waitForFunction('window.__ready', null, { timeout: 30000 });
  await page.waitForTimeout(700);
  const all = await page.evaluate(() => window.__plate());
  const own = id === 'store';
  const kept = [];
  for (const b of all) {
    if (own && !b.b) continue;
    if (!own && !(b.text || b.bg || b.pic || b.line || b.t === 'img' || b.t === 'svg')) continue;
    if (b.x < -1 || b.y < -1 || b.x + b.w > 641 || b.y + b.h > 401 || b.w < 5 || b.h < 5) continue;
    if (b.w * b.h > 640 * 400 * 0.5) continue;
    if (/db-grain|cursor/.test(b.c)) continue;
    if (kept.some((a) => Math.abs(a.x - b.x) < 3 && Math.abs(a.y - b.y) < 3 && Math.abs(a.w - b.w) < 7 && Math.abs(a.h - b.h) < 7)) continue;
    kept.push(b);
  }
  blocks[id] = kept.map((b) => {
    const n = (v) => Math.round(v * 2) / 2;
    const row = [n(b.x), n(b.y), n(b.w), n(b.h), n(Math.min(b.r, b.w / 2, b.h / 2)), b.b || kind(b)];
    if (b.k) row.push(b.k);
    return row;
  });
  const png = `/tmp/plate-${id}.png`;
  await page.screenshot({ path: png });
  for (const [name, width, q] of [[id, 1600, 80], [`${id}-s`, 960, 74]])
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', png, '-vf', `scale=${width}:-1:flags=lanczos`, '-c:v', 'libwebp', '-quality', String(q), `${out}plates/${name}.webp`]);
  rmSync(png, { force: true }); await page.close();
}
await browser.close();
writeFileSync(`${out}blocks.json`, `{\n${IDS.map((id) => `"${id}": [\n${blocks[id].map((r) => `  ${JSON.stringify(r)}`).join(',\n')}\n]`).join(',\n')}\n}\n`);
for (const id of IDS) console.log(id, blocks[id].length);
