// Does "Let's talk" always come in? Opens each page of the build and flicks down in the first two seconds,
// reloads near the end, and comes back from another page. Every seventh frame carries the same time as the
// one before it, as busy browsers do (that alone once kept the button of One drop away for good).
//   npm run build:group && npx vite preview --outDir dist-group --port 4822, then:
//   node tools/button.mjs [pages, default the three home pages] [address]
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const pages = (process.argv[2] || '/v2/first-light/,/v2/both-sides/,/v2/one-drop/').split(','), base = process.argv[3] || 'http://localhost:4822';
const SIZES = [['computer', { viewport: { width: 1100, height: 700 } }], ['phone', { viewport: { width: 390, height: 760 }, hasTouch: true, isMobile: true }]];
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] });
let bad = 0;

for (const path of pages) for (const [size, how] of SIZES) {
  const context = await browser.newContext(how), page = await context.newPage(), url = base + path; page.on('pageerror', (e) => { bad++; console.log(path, size, 'error:', e.message); });
  await page.addInitScript(() => { const raf = requestAnimationFrame.bind(window); let n = 0, was = 0; window.requestAnimationFrame = (f) => raf((t) => { const u = ++n % 7 ? t : was || t; was = t; f(u); }); });
  const comes = async (what, since) => {
    const ok = await page.waitForFunction(() => { const t = document.querySelector('.talk.is-in'); return t && getComputedStyle(t).opacity > .9; }, null, { timeout: 15000 }).then(() => true, () => false); if (!ok) bad++;
    console.log(path, size, what, ok ? `there after ${((Date.now() - since) / 1000).toFixed(1)} s` : 'NEVER CAME');
  };
  const down = (y) => page.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), y);
  for (const wait of [500, 1500]) { const t = Date.now(); await page.goto(url, { waitUntil: 'commit' }); await page.waitForTimeout(wait); await down(2800); await comes(`a flick down after ${wait / 1000} s`, t); await down(0); }
  await page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight - innerHeight * 1.6, behavior: 'instant' })); await page.waitForTimeout(600); let t = Date.now(); await page.reload({ waitUntil: 'commit' }); await comes('a reload near the end', t);
  await down(2200); await page.waitForTimeout(600); await page.goto('about:blank'); t = Date.now(); await page.goBack({ waitUntil: 'commit' }); await comes('back from another page', t);
  await context.close();
}
await browser.close(); console.log(bad ? `${bad} things wrong` : 'The button always comes'); process.exitCode = bad ? 1 : 0;
