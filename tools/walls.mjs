// Takes the pictures Both sides shows on a device that can't draw in 3D: the wall of the opening
// at rest, and the question of the ending written in light, both without any words of the page.
//   npm run dev, then:  node tools/walls.mjs [http://localhost:5173]
// Writes src/v2/both-sides/still/{open,end}{,-s}.webp
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');

const base = process.argv[2] || 'http://localhost:5173', out = new URL('../src/v2/both-sides/still/', import.meta.url).pathname; mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] });
await Promise.all([['', { viewport: { width: 1440, height: 900 } }], ['-s', { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }]].map(async ([s, how]) => {
  const page = await browser.newPage(how); page.on('pageerror', (e) => console.log(e.message));
  await page.goto(`${base}/v2/both-sides/?film`); await page.waitForFunction('window.ready', null, { timeout: 60000 });
  const take = (to, which) => page.evaluate(([to, which]) => {
    const y = which === 'end' ? (document.querySelector('.end').getBoundingClientRect().top + scrollY) / innerHeight - .12 : 0; film(to, y); let w = wall, c = wall.canvas;
    if (which === 'end') { film(to + 3, y); end.icon = -1; end.spell(true); end.clock = 99; film(to + 5, y); w = end.wall; }
    w.draw(); const a = document.createElement('canvas'), k = Math.min(1, 1440 / c.width); a.width = c.width * k; a.height = c.height * k; const g = a.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, a.width, a.height); return a.toDataURL('image/webp', .72).split(',')[1];
  }, [to, which]);
  for (const [which, t] of [['open', 8], ['end', 20]]) { const b64 = await take(t, which); writeFileSync(`${out}${which}${s}.webp`, Buffer.from(b64, 'base64')); console.log(which + s, Math.round(b64.length * .75 / 1024), 'KB'); }
}));
await browser.close();
