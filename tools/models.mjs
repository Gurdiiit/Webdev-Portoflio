// Takes the pictures of the nine small buildings for the menu of First light: the same models as
// in the Solutions section (src/v2/city/nine.js), at the moment their little scene is over. Their
// edges fade out, so they stand straight on whatever is behind them.
//   npm run dev, then:  node tools/models.mjs [http://localhost:5173] [only these, such as seo,speed]
// Writes src/v2/city/models/<id>.webp, and <id>-s.webp for the three that stand on the blocks of
// the phone menu: those are cut out, without the ground they stand on.
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');

const base = process.argv[2] || 'http://localhost:5173', out = new URL('../src/v2/city/models/', import.meta.url).pathname; mkdirSync(out, { recursive: true });
const only = process.argv[3]?.split(','), W = 360, H = 268, AT = { store: 2.5, landing: 3.4, website: 5.4, dashboard: 5.6, systems: 3.9, automation: 5.2, seo: 5.2, speed: 5.3, conversion: 7.2 }; // the second at which each one has made its point

const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] });
await Promise.all([0, 1, 2].map(async (g) => {
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 2 }); page.on('pageerror', (e) => console.log(e.message));
  await page.goto(`${base}/dev/plots.html?still`); await page.waitForFunction('window.ready && plots.ready', null, { timeout: 60000 });
  for (const id of Object.keys(AT).slice(g * 3, g * 3 + 3)) {
    if (only && !only.includes(id)) continue;
    const b64 = await page.evaluate(([id, t, W, H]) => {
      city.look.ground = [18 / 255, 21 / 255, 29 / 255]; city.resize(); plots.frame({ px: W / 7.5 * 7.9, one: 0, mid: .55, turns: [-.24, 0, 0], pitch: .80 }); plots.pan.set?.((0 - 1) * 7.9 * 1.12);
      shot({ show: [id, null, null], t }); const a = document.createElement('canvas'); a.width = city.canvas.width; a.height = city.canvas.height; const c = a.getContext('2d'); plots.draw(); c.drawImage(city.canvas, 0, 0);
      c.globalCompositeOperation = 'destination-in'; for (const [x0, y0, x1, y1] of [[0, 0, a.width, 0], [0, 0, 0, a.height]]) { const l = c.createLinearGradient(x0, y0, x1, y1), k = x1 ? .07 : .10; l.addColorStop(0, '#0000'); l.addColorStop(k, '#000'); l.addColorStop(1 - k, '#000'); l.addColorStop(1, '#0000'); c.fillStyle = l; c.fillRect(0, 0, a.width, a.height); }
      return a.toDataURL('image/webp', .84).split(',')[1];
    }, [id, AT[id], W, H]);
    writeFileSync(`${out}${id}.webp`, Buffer.from(b64, 'base64')); console.log(id, Math.round(b64.length * .75 / 1024), 'KB');
    if (!'store dashboard seo'.includes(id)) continue;
    const cut = await page.evaluate(() => { // drawn on two different grounds: what changes with the ground is not the model
      const W = city.canvas.width, H = city.canvas.height, on = (g) => { city.look.ground = [g, g, g]; plots.draw(); const a = document.createElement('canvas'); a.width = W; a.height = H; const c = a.getContext('2d'); c.drawImage(city.canvas, 0, 0); return c.getImageData(0, 0, W, H); };
      const d = on(0), l = on(.5), p = d.data; for (let i = 0; i < p.length; i += 4) { const a = Math.max(0, Math.min(1, 1 - ((l.data[i] - p[i]) + (l.data[i + 1] - p[i + 1]) + (l.data[i + 2] - p[i + 2])) / 3 / 127.5)), k = a > .03 ? 1 / a : 0; p[i] *= k; p[i + 1] *= k; p[i + 2] *= k; p[i + 3] = a < .03 ? 0 : a * 255; }
      const a = document.createElement('canvas'); a.width = W; a.height = H; a.getContext('2d').putImageData(d, 0, 0); const s = document.createElement('canvas'); s.width = 312; s.height = Math.round(312 * H / W); const c = s.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(a, 0, 0, s.width, s.height); return s.toDataURL('image/webp', .86).split(',')[1];
    });
    writeFileSync(`${out}${id}-s.webp`, Buffer.from(cut, 'base64')); console.log(`${id}-s`, Math.round(cut.length * .75 / 1024), 'KB');
  }
  await page.close();
}));
await browser.close();
