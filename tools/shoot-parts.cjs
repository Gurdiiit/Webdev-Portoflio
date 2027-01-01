// The first picture of every small scene, for designs that need it as a texture before the
// scene itself starts. Run the designs server first:
//   npx vite -c vite.designs.config.js --port 5190 --strictPort --host 127.0.0.1
//   node tools/shoot-parts.cjs [khadi/bar ...]
const { execFileSync } = require('child_process'); const { mkdirSync } = require('fs'); const { resolve } = require('path');
let chromium; try { ({ chromium } = require('playwright')); } catch { ({ chromium } = require('/opt/node22/lib/node_modules/playwright')); }
(async () => {
  const out = resolve(__dirname, '../src/browse/parts/stills'), only = process.argv.slice(2); mkdirSync(out, { recursive: true });
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 400, height: 260 }, deviceScaleFactor: 2.5 });
  await p.goto('http://127.0.0.1:5190/designs/parts.html?film&only=none', { waitUntil: 'load' });
  const list = await p.evaluate(async () => { const { PARTS } = await import('/src/browse/parts/index.js'); return Object.entries(PARTS).flatMap(([k, ids]) => ids.map((id) => `${k}/${id}`)); });
  const done = []; // saved together at the end: writing a picture makes the server reload the page
  await p.addStyleTag({ content: 'body{padding:0!important;display:block!important;background:#000}.shot{position:relative;width:360px;height:225px}.pt__f{visibility:hidden}' });
  for (const one of list) {
    if (only.length && !only.includes(one)) continue;
    const [k, id] = one.split('/');
    await p.evaluate(async ([k, id]) => {
      document.querySelectorAll('.shot').forEach((e) => e.remove()); const { warm, show } = await import('/src/browse/parts/index.js');
      const h = document.createElement('div'); h.className = 'shot'; document.body.append(h); await warm(k); await show(h, k, id); await document.fonts.ready;
      await Promise.all([...h.querySelectorAll('img')].map((i) => i.decode().catch(() => {})));
    }, [k, id]);
    await p.waitForTimeout(250);
    const png = `/tmp/part-${k}-${id}.png`; await (await p.$('.shot')).screenshot({ path: png });
    done.push([png, `${out}/${k}-${id}.webp`]);
  }
  await b.close();
  for (const [png, to] of done) execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', png, '-c:v', 'libwebp', '-quality', '80', '-compression_level', '6', to]);
  console.log('done');
})();
