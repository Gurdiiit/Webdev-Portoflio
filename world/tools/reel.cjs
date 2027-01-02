// The film as a file, for phones: somebody quick plays it, and every picture is kept.
//   node tools/reel.cjs plan out.json                        what is heard and when, how many pictures, where the wave stands still
//   node tools/reel.cjs frames dir from to [--w 720 --h 1280]  pictures from..to as PNG, 30 a second
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const a = process.argv.slice(2), val = (n, d) => (a.includes(n) ? +a[a.indexOf(n) + 1] : d), w = val('--w', 720), h = val('--h', 1280);
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-gpu-watchdog'] }), p = await b.newPage({ viewport: { width: 400, height: 400 } });
  p.on('pageerror', (e) => console.log('[error]', e.message.slice(0, 900)));
  await p.goto((process.env.URL || 'http://127.0.0.1:5190/film.html') + '?still&gl&reel'); await p.waitForFunction('window.ready', null, { timeout: 120000 });
  await p.evaluate(([w, h]) => window.reel.size(w, h), [w, h]);
  if (a[0] === 'plan') { const r = await p.evaluate(() => window.reel.plan()); fs.writeFileSync(a[1], JSON.stringify(r)); console.log(JSON.stringify({ frames: r.frames, seconds: r.frames / 30, still: r.still, beats: r.beats, cues: r.cues.length })); } else {
    const dir = a[1], from = +a[2], to = +a[3]; fs.mkdirSync(dir, { recursive: true }); const t0 = Date.now();
    for (let n = from; n < to; n++) { const f = path.join(dir, String(n).padStart(5, '0') + '.png'); if (fs.existsSync(f)) continue; const png = await p.evaluate((n) => window.reel.frame(n), n); fs.writeFileSync(f + '.part', Buffer.from(png, 'base64')); fs.renameSync(f + '.part', f); if ((n - from) % 20 === 0) console.log(n, Math.round((Date.now() - t0) / 1000) + ' s'); }
  }
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
