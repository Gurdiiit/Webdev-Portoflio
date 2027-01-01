// Takes the pictures First light shows on a device that can't draw in 3D: the sleeping city of the
// opening and the morning street of the ending, without any words on them.
//   npm run dev, then:  node tools/stills.mjs [http://localhost:5173]
// Writes src/v2/city/still/{open,end}{,-s}.webp
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');

const base = process.argv[2] || 'http://localhost:5173', out = new URL('../src/v2/city/still/', import.meta.url).pathname; mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] });
await Promise.all([['', { viewport: { width: 1600, height: 960 } }], ['-s', { viewport: { width: 390, height: 780 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }]].map(async ([s, how]) => {
  const page = await browser.newPage(how); page.on('pageerror', (e) => console.log(e.message));
  await page.goto(`${base}/v2/first-light/?film&bare`); await page.waitForFunction('window.ready', null, { timeout: 60000 });
  const take = (to, screens) => page.evaluate(([to, screens]) => {
    film(to, screens); if (screens) film(to + 5, screens); if (streets.host === 'hero') city.draw(); else streets.paint(); const a = document.createElement('canvas'); a.width = city.canvas.width; a.height = city.canvas.height; a.getContext('2d').drawImage(city.canvas, 0, 0); return a.toDataURL('image/webp', .80).split(',')[1];
  }, [to, screens]);
  for (const [name, t, at] of [['open', 4.2, 0], ['end', 12, null]]) {
    const y = at ?? await page.evaluate(() => (document.querySelector('.end').getBoundingClientRect().top + scrollY) / page.h), b64 = await take(t, y);
    writeFileSync(`${out}${name}${s}.webp`, Buffer.from(b64, 'base64')); console.log(name + s, Math.round(b64.length * .75 / 1024), 'KB');
  }
}));
await browser.close();
