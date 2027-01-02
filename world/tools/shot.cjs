// node tools/shot.cjs shots.json outdir [--gl]   draws still pictures of look.html, one per entry
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
(async () => {
  const [file, out, ...rest] = process.argv.slice(2);
  const gl = rest.includes('--gl'), shots = JSON.parse(fs.readFileSync(file, 'utf8'));
  const args = gl ? ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-gpu-watchdog']
    : ['--enable-unsafe-webgpu', '--use-webgpu-adapter=swiftshader', '--enable-features=Vulkan,VulkanFromANGLE,DefaultANGLEVulkan', '--use-angle=vulkan', '--use-vulkan=swiftshader', '--disable-vulkan-surface', '--ignore-gpu-blocklist', '--disable-gpu-watchdog'];
  const b = await chromium.launch({ args });
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  p.on('console', (m) => { if (!/DevTools|powerPreference|vite|ReadPixels/.test(m.text())) console.log('[page]', m.type(), m.text().slice(0, 1800)); });
  p.on('pageerror', (e) => console.log('[error]', e.message.slice(0, 1800)));
  const url = (process.env.URL || 'http://127.0.0.1:5190/look.html') + (gl ? '?gl' : '');
  const t0 = Date.now(); await p.goto(url);
  await p.waitForFunction('window.ready', null, { timeout: 120000 });
  console.log('ready', Date.now() - t0, 'ms');
  fs.mkdirSync(out, { recursive: true });
  for (const [name, s] of Object.entries(shots)) {
    const t = Date.now(); const r = await p.evaluate((x) => window.look(x), s);
    fs.writeFileSync(path.join(out, name + '.png'), Buffer.from(r.png, 'base64')); delete r.png;
    console.log(name, JSON.stringify(r), Date.now() - t, 'ms');
  }
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
