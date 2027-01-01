// Is the finished build the page you worked on? Opens each page on the dev server and in the build and
// compares every style of every element, on a computer and on a phone. A rule that wins in one and loses
// in the other (the order of two style files) shows up here, and so does anything the minifier changed.
//   npm run dev  and  npm run build:group && npx vite preview --outDir dist-group --port 4822, then:
//   node tools/same.mjs [pages, default /v2/first-light/,/v2/both-sides/,/v2/one-drop/] [dev] [build]
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const pages = (process.argv[2] || '/v2/first-light/,/v2/both-sides/,/v2/one-drop/').split(','), dev = process.argv[3] || 'http://localhost:5173', built = process.argv[4] || 'http://localhost:4822';
const SIZES = [['computer', { viewport: { width: 1000, height: 620 } }], ['phone', { viewport: { width: 390, height: 760 }, hasTouch: true, isMobile: true }]];
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] });

async function read(url, how) {
  const context = await browser.newContext(how), page = await context.newPage(); await page.goto(url); await page.waitForTimeout(1200);
  const list = await page.evaluate(() => {
    for (const e of document.querySelectorAll('.is-lit, .is-near')) e.classList.remove('is-near'); document.documentElement.classList.add('is-near');
    document.getAnimations().forEach((a) => { try { a.finish(); } catch {} });
    const moving = /^(?:width|height|inline-size|block-size|.*-origin|-webkit-locale|animation.*|transition.*|opacity|transform|translate|scale|rotate|--.*|background-position.*|visibility)$/, out = [];
    const name = (e) => [e.parentElement, e].map((n) => n.tagName.toLowerCase() + (typeof n.className === 'string' && n.className ? '.' + n.className.trim().split(/\s+/).filter((c) => !e.closest('.talk') || !c.startsWith('is-')).join('.') : '')).join(' > '), place = /^(?:top|left|right|bottom|inset.*|position|clip-path|pointer-events)$/; // the button is on its way while it is looked at
    for (const e of document.querySelectorAll('header, header *, main *, footer, footer *, .talk, .talk *')) { if (e.closest('svg') && e.tagName !== 'svg') continue; const s = getComputedStyle(e), m = {}; for (const k of s) if (!moving.test(k) && !(place.test(k) && e.closest('.talk'))) m[k] = s.getPropertyValue(k).replace(/url\([^)]*\)/g, 'url'); out.push([name(e), m]); }
    return out;
  });
  await context.close(); return list;
}

let apart = 0;
for (const [size, how] of SIZES) await Promise.all(pages.map(async (page) => {
  const [a, b] = await Promise.all([read(dev + page, how), read(built + page, how)]), seen = new Set();
  if (a.length !== b.length) console.log(`${page} ${size}: ${a.length} elements on the dev server, ${b.length} in the build`);
  a.forEach(([who, m], i) => { if (b[i]?.[0] !== who) return; for (const k in m) if (m[k] !== b[i][1][k]) { const line = `${page} ${size}: ${who}  ${k}: ${m[k].slice(0, 60)} | built ${String(b[i][1][k]).slice(0, 60)}`; if (!seen.has(line) && seen.size < 30) { seen.add(line); console.log(line); apart++; } } });
}));
console.log(apart ? `${apart} styles differ` : 'The build looks the same');
await browser.close();
