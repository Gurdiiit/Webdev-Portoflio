// node tools/sheet.cjs out.png "0.5,2,4" [--w 480] [--h 270] [--gl] [--cols 4]     a sheet of moments of the film, played alone
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
(async () => {
  const a = process.argv.slice(2), out = a[0], gl = a.includes('--gl'), val = (n, d) => (a.includes(n) ? +a[a.indexOf(n) + 1] : d), w = val('--w', 480), h = val('--h', Math.round((w * 9) / 16)), cols = val('--cols', 4);
  const list = a[1].split(',').map((x) => (x.includes(':') ? { beat: x.split(':')[0], t: +x.split(':')[1] } : { t: +x }));
  const args = gl ? ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-gpu-watchdog']
    : ['--enable-unsafe-webgpu', '--use-webgpu-adapter=swiftshader', '--enable-features=Vulkan,VulkanFromANGLE,DefaultANGLEVulkan', '--use-angle=vulkan', '--use-vulkan=swiftshader', '--disable-vulkan-surface', '--ignore-gpu-blocklist', '--disable-gpu-watchdog'];
  const b = await chromium.launch({ args }), p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  p.on('console', (m) => { if (!/DevTools|powerPreference|vite|ReadPixels/.test(m.text())) console.log('[page]', m.type(), m.text().slice(0, 1500)); });
  p.on('pageerror', (e) => console.log('[error]', e.message.slice(0, 1500)));
  await p.goto((process.env.URL || 'http://127.0.0.1:5190/film.html') + '?still' + (gl ? '&gl' : ''));
  await p.waitForFunction('window.ready', null, { timeout: 120000 });
  const shots = [];
  for (const s of list) { const t = Date.now(), r = await p.evaluate((x) => window.still(x), { ...s, w, h }); shots.push(r); console.log(`${r.at}s ${r.beat}+${r.bt} ${r.hint} ${r.ms}ms (${Date.now() - t})`); if (a.includes('--each')) fs.writeFileSync(out.replace(/\.png$/, `-${shots.length}.png`), Buffer.from(r.png, 'base64')); }
  const q = await b.newPage({ viewport: { width: cols * (w + 4), height: 100 } });
  await q.setContent(`<body style="margin:0;background:#222;display:grid;grid-template-columns:repeat(${cols},${w}px);gap:4px;font:12px monospace;color:#ccc">${shots.map((r) => `<div><img src="data:image/png;base64,${r.png}" style="display:block"><div>${r.at} ${r.beat}+${r.bt} ${r.hint}</div></div>`).join('')}</body>`);
  await q.screenshot({ path: out, fullPage: true }); await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
