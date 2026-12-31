// Draws the product page the wall of discs shows (dev/boards.html) and shrinks it so that one
// pixel is one disc. Run the dev server first, then: node tools/boards.mjs [http://localhost:5173]
import { createRequire } from 'node:module';
import { mkdirSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const { chromium } = createRequire(import.meta.url)('playwright');
const base = process.argv[2] || 'http://localhost:5173', out = new URL('../src/v2/wall/boards/', import.meta.url).pathname; mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
for (const [id, w, h] of [['eyewear', 256, 160], ['eyewear-s', 84, 170], ['still', 288, 184], ['still-s', 112, 212]]) {
  const page = await browser.newPage({ viewport: { width: w * 4, height: h * 4 } }); page.on('pageerror', (e) => console.error(id, e.message));
  await page.goto(`${base}/dev/boards.html?id=${id}`); await page.waitForFunction('window.__ready'); await page.waitForTimeout(300);
  const png = `/tmp/board-${id}.png`; await page.screenshot({ path: png });
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', png, '-vf', `scale=${w}:${h}:flags=area`, '-c:v', 'libwebp', '-lossless', '0', '-quality', '92', `${out}${id}.webp`]); rmSync(png);
}
await browser.close();
