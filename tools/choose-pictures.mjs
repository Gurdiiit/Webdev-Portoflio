// The pictures of the page to choose a site on (src/site/choose): every page of every site, on a phone
// and on a computer, once its opening is over. And public/share/<site>.jpg, the first screen of each
// home page as it is shown when somebody sends a link to it (frame.js).
//   node tools/serve-sites.mjs 5400, then:   node tools/choose-pictures.mjs http://127.0.0.1:5400 [site] [page]
// Needs Playwright (NODE_PATH=$(npm root -g)) and Python with Pillow.
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { SITES } from '../src/site/table.js';
import { ROWS } from '../src/site/choose/page.js';
const { chromium } = createRequire(import.meta.url)('playwright');

const [base = 'http://127.0.0.1:5400', only, just] = process.argv.slice(2), out = 'src/site/choose/pictures', rough = mkdtempSync(join(tmpdir(), 'choose-')); mkdirSync(out, { recursive: true }); mkdirSync('public/share', { recursive: true });
const SIZES = { phone: { viewport: { width: 390, height: 760 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }, desk: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 }, share: { viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 } };
// Without a graphics card the openings take their time. One drop's question stands for a few seconds and then falls, so it is taken early.
const WAIT = { home: 14000, 'first-light home': 30000, 'one-drop home': 4500, elements: 9000, about: 6000, dashboard: 6000 };
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] });
for (const [size, how] of Object.entries(SIZES)) {
  const c = await b.newContext(how);
  for (const site of Object.keys(SITES)) for (const [id, , at] of ROWS) {
    if ((only && only !== site) || (just && just !== id) || (size === 'share' && id !== 'home')) continue;
    const page = await c.newPage(); await page.goto(`${base}/${site}/${at}`, { waitUntil: 'load' }); await page.waitForTimeout(WAIT[`${site} ${id}`] || WAIT[id] || 4500);
    const raw = join(rough, `${site}-${id}-${size}.png`); await page.screenshot({ path: raw }); await page.close();
    execFileSync('python3', ['-c', 'import sys; from PIL import Image; im = Image.open(sys.argv[1]).convert("RGB"); w = int(sys.argv[3]); im.resize((w, round(im.height * w / im.width)), Image.LANCZOS).save(sys.argv[2], quality=int(sys.argv[4]), method=6)', raw, size === 'share' ? `public/share/${site}.jpg` : `${out}/${site}-${id}-${size}.webp`, { phone: '320', desk: '760', share: '1200' }[size], size === 'share' ? '82' : '66']);
    console.log(site, id, size);
  }
  await c.close();
}
await b.close();
