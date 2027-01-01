// Takes the pictures of the nine solutions for the menu of One drop: the same scenes as in its
// Solutions section (src/v2/one-drop/scenes.js), at the moment each has made its point, cut out.
//   npm run dev, then:  node tools/drops.mjs [http://localhost:5173] [only these, such as seo,automation]
// Writes src/v2/drop/scenes/<id>.webp, and <id>-s.webp for the three groups of the phone menu.
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');

const base = process.argv[2] || 'http://localhost:5173', out = new URL('../src/v2/drop/scenes/', import.meta.url).pathname; mkdirSync(out, { recursive: true });
const W = 360, H = 268, AT = { store: 4.4, landing: 4.7, website: 4.7, dashboard: 4.4, systems: 4.6, automation: 2.6, seo: 4.6, speed: 2.6, conversion: 5.25 }, LESS = { seo: [.84, 30] }; // LESS: [size, room below] of a scene that would not fit
const only = process.argv[3]?.split(','); // 'still' alone takes only the two pictures at the end
// A picture is taken twice, on black and on white. What changes with the ground is not the scene.
const CUT = async ([dark, light, w, edge]) => {
  const load = async (b) => { const i = new Image(); i.src = `data:image/png;base64,${b}`; await i.decode(); const c = Object.assign(document.createElement('canvas'), { width: i.width, height: i.height }).getContext('2d'); c.drawImage(i, 0, 0); return c.getImageData(0, 0, i.width, i.height); };
  const d = await load(dark), l = await load(light), p = d.data; for (let i = 0; i < p.length; i += 4) { const a = Math.max(0, Math.min(1, 1 - Math.min(l.data[i] - p[i], l.data[i + 1] - p[i + 1], l.data[i + 2] - p[i + 2]) / 255)), k = a > .004 ? 1 / a : 0; p[i] *= k; p[i + 1] *= k; p[i + 2] *= k; p[i + 3] = a * 255; }
  const a = Object.assign(document.createElement('canvas'), { width: d.width, height: d.height }), c = a.getContext('2d'); c.putImageData(d, 0, 0);
  if (edge) { c.globalCompositeOperation = 'destination-in'; for (const [x1, y1] of [[a.width, 0], [0, a.height]]) { const g = c.createLinearGradient(0, 0, x1, y1); g.addColorStop(0, '#0000'); g.addColorStop(edge, '#000'); g.addColorStop(1 - edge, '#000'); g.addColorStop(1, '#0000'); c.fillStyle = g; c.fillRect(0, 0, a.width, a.height); } }
  const s = Object.assign(document.createElement('canvas'), { width: w, height: Math.round(w * a.height / a.width) }), q = s.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(a, 0, 0, s.width, s.height); return s.toDataURL('image/webp', .86).split(',')[1];
};

const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] });
await Promise.all([0, 1, 2].map(async (g) => {
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 2 }); page.on('pageerror', (e) => console.log(e.message));
  await page.goto(`${base}/dev/drops.html?film`); await page.waitForFunction('window.ready', null, { timeout: 60000 }); const on = (c) => page.evaluate((c) => { document.documentElement.style.setProperty('background', c, 'important'); }, c);
  for (const id of Object.keys(AT).slice(g * 3, g * 3 + 3)) {
    if (only && !only.includes(id)) continue;
    await page.evaluate(([id, t, u, up]) => { scene(id, t, u, up); }, [id, AT[id], ...(LESS[id] || [])]); await page.waitForTimeout(200);
    const shots = []; for (const c of ['#000', '#fff']) { await on(c); await page.waitForTimeout(60); shots.push((await page.screenshot()).toString('base64')); }
    const b64 = await page.evaluate(CUT, [...shots, 720, .05]); writeFileSync(`${out}${id}.webp`, Buffer.from(b64, 'base64')); console.log(id, Math.round(b64.length * .75 / 1024), 'KB');
    if ('store dashboard seo'.includes(id)) { const s = await page.evaluate(CUT, [...shots, 312, .05]); writeFileSync(`${out}${id}-s.webp`, Buffer.from(s, 'base64')); console.log(`${id}-s`, Math.round(s.length * .75 / 1024), 'KB'); }
  }
  await page.close();
}));

if (only && !only.includes('still')) { await browser.close(); process.exit(); }

// The opening and the ending as pictures, for a device that can't draw in 3D (src/v2/drop/still/)
const rest = new URL('../src/v2/drop/still/', import.meta.url).pathname; mkdirSync(rest, { recursive: true });
await Promise.all([['', { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1.5 }, 2000], ['-s', { viewport: { width: 390, height: 760 }, deviceScaleFactor: 2.5, hasTouch: true, isMobile: true }, 900]].map(async ([s, how, wide]) => {
  const page = await browser.newPage(how); page.on('pageerror', (e) => console.log(e.message)); await page.goto(`${base}/v2/one-drop/?film`); await page.waitForFunction('window.ready', null, { timeout: 60000 });
  await page.addStyleTag({ content: 'body * { visibility: hidden !important; } .bed, .gel { visibility: visible !important; } body { background: none !important; } html { background: var(--under) !important; }' });
  for (const [name, t, space, up, down] of [['open', 4.1, '[data-space]', 80, 20], ['end', 9, '[data-end-space]', 100, 0]]) {
    const clip = await page.evaluate(([t, space, up, down, first]) => {
      if (first) film(t, 0); else { const y = () => document.querySelector(space).getBoundingClientRect(); film(t - 4, (y().top + scrollY - 160) / page.h); film(t, scrollY / page.h); }
      if (first) { for (const k of story.keys) gel.drop(k.thing.p); if (gel.dawn) gel.dawn.on = .36; story.draw(); } const r = document.querySelector(space).getBoundingClientRect(); return { x: 0, y: Math.round(r.top - up), width: innerWidth, height: Math.round(r.height + up + down) };
    }, [t, space, up, down, name === 'open']);
    // on the page's own ground: the light behind the letters is too soft to be cut out
    await page.evaluate(() => document.documentElement.style.setProperty('--under', '#14161d')); await page.waitForTimeout(90); const shot = (await page.screenshot({ clip })).toString('base64');
    const b64 = await page.evaluate(async ([b, w]) => { const i = new Image(); i.src = `data:image/png;base64,${b}`; await i.decode(); const s = Object.assign(document.createElement('canvas'), { width: w, height: Math.round(w * i.height / i.width) }), q = s.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(i, 0, 0, s.width, s.height); return s.toDataURL('image/webp', .86).split(',')[1]; }, [shot, wide]); writeFileSync(`${rest}${name}${s}.webp`, Buffer.from(b64, 'base64')); console.log(name + s, `${clip.width}x${clip.height}`, Math.round(b64.length * .75 / 1024), 'KB');
  }
}));
await browser.close();
