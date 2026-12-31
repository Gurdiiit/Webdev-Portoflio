// The two sides of every sample, for the design whose wall turns over from the problem to the
// fix: <id>-a.webp is broken, <id>-b.webp is fixed. Run the designs server first:
//   npx vite -c vite.designs.config.js --port 5190 --strictPort --host 127.0.0.1
//   node tools/shoot-samples.cjs [skin] [store ...]
const { execFileSync } = require('child_process'); const { mkdirSync } = require('fs'); const { resolve } = require('path');
let chromium; try { ({ chromium } = require('playwright')); } catch { ({ chromium } = require('/opt/node22/lib/node_modules/playwright')); }
(async () => {
  const [skin = 'dots', ...only] = process.argv.slice(2), out = resolve(__dirname, `../src/browse/${skin}/sides`); mkdirSync(out, { recursive: true });
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 400, height: 260 }, deviceScaleFactor: 3 });
  await p.goto(`http://127.0.0.1:5190/designs/samples.html?film&only=none&skin=${skin}`, { waitUntil: 'load' }); await p.waitForFunction(() => window.__ready);
  await p.addStyleTag({ content: 'body{padding:0!important}main{display:block!important;padding:0!important}.shot{position:relative;width:360px;height:225px;overflow:hidden}.sm__f{visibility:hidden}' });
  const ids = await p.evaluate(async () => (await import('/src/browse/samples/index.js')).SAMPLES);
  const done = []; // saved together at the end: writing a picture makes the server reload the page
  for (const id of ids) {
    if (only.length && !only.includes(id)) continue;
    for (const side of ['a', 'b']) {
      await p.evaluate(async ([id, skin, side]) => {
        document.querySelectorAll('.shot').forEach((e) => e.remove()); const { sample } = await import('/src/browse/samples/index.js'), { SOLUTIONS } = await import('/src/browse/content.js');
        const h = document.createElement('div'); h.className = 'shot'; h.style.setProperty('--tint', SOLUTIONS.find((s) => s.id === id).tint); document.querySelector('main').prepend(h); scrollTo(0, 0);
        const o = await sample(h, id, { skin }); if (side === 'b') o.fix(true); await window.__step(1500, 90); await document.fonts.ready; await Promise.all([...h.querySelectorAll('img')].map((i) => i.decode().catch(() => {})));
      }, [id, skin, side]);
      await p.waitForTimeout(350);
      const png = `/tmp/side-${id}-${side}.png`; await (await p.$('.shot')).screenshot({ path: png });
      done.push([png, `${out}/${id}-${side}.webp`]);
    }
  }
  await b.close();
  for (const [png, to] of done) execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', png, '-c:v', 'libwebp', '-quality', '82', '-compression_level', '6', to]);
  console.log('done');
})();
