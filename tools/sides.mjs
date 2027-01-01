// Takes the pictures of both sides of every solution, for the boards of Both sides and its menus.
//   npm run dev, then:  node tools/sides.mjs [http://localhost:5173] [one id]
// dev/sides.html draws them. Writes src/v2/both-sides/sides/<id>-a.webp (how it is now), <id>-b.webp
// (how it is once it is done) and <id>-s.webp (the finished side, small, for the phone menu).
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');

const base = process.argv[2] || 'http://localhost:5173', only = process.argv[3], out = new URL('../src/v2/both-sides/sides/', import.meta.url).pathname; mkdirSync(out, { recursive: true });
const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 1080, height: 675 }, deviceScaleFactor: 1 });
page.on('pageerror', (e) => console.log('page:', e.message)); await page.goto(`${base}/dev/sides.html`); await page.waitForFunction('window.ready');
const WEBP = async ([b, w]) => { const i = new Image(); i.src = `data:image/png;base64,${b}`; await i.decode(); const c = Object.assign(document.createElement('canvas'), { width: w, height: Math.round(w * .625) }), g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(i, 0, 0, c.width, c.height); return c.toDataURL('image/webp', .84).split(',')[1]; };
let sum = 0; const save = (name, b) => { const d = Buffer.from(b, 'base64'); sum += d.length; writeFileSync(out + name, d); };
for (const id of await page.evaluate('all')) {
  if (only && id !== only) continue;
  for (const s of ['a', 'b']) {
    await page.evaluate(([id, s]) => draw(id, s), [id, s]); const shot = (await page.screenshot()).toString('base64');
    save(`${id}-${s}.webp`, await page.evaluate(WEBP, [shot, 1080])); if (s === 'b') save(`${id}-s.webp`, await page.evaluate(WEBP, [shot, 312]));
  }
}
await browser.close(); console.log(Math.round(sum / 1024), 'KB');
