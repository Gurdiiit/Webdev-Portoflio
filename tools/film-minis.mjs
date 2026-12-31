// Films the mini sites, for phones and tablets.
//
//   node tools/film-minis.mjs [khadi tanjore ...] [--out folder]
//   node tools/film-minis.mjs khadi-parcel        (one piece of the library, see WHOLE below)
//
// Each mini site is a page of its own that is drawn again and again while it plays. Five of
// them cost an iPhone more memory than it gives one page, so on touch screens the site plays
// a film of them instead (src/sites/film.js). A film is one round of the demo, 60 pictures a
// second, taken with the browser's clock held still between pictures, so no frame is ever
// late or missing however slow this computer is. Run it again after a mini site changes.
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createServer } from 'vite';

const args = process.argv.slice(2);
const at = args.indexOf('--out');
const out = at < 0 ? 'src/sites/films' : args.splice(at, 2)[1];
const ids = args.length ? args : ['khadi', 'tanjore', 'shiva', 'crsr', 'woodizm'];
const CHROME = process.env.CHROME || '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const FPS = 60, STEP = 1000 / FPS, DPR = 1.75, W = 640, H = 400; // 1120 x 700, a phone's own pixels
const LIMIT = 100 * FPS; // a round is never longer than this
// Whole pages that are filmed for the library (src/library), where a phone gets the film too.
const WHOLE = {
  'khadi-parcel': { page: 'khadi.html', w: 336, h: 600, out: 'src/library/films', ready: "!!(window.__hd && window.__hd.phase) && document.fonts.status === 'loaded'", before: 11, start: "document.querySelector('.hd-replay').click()", secs: 12.6 },
};
// how hard each is pressed: Khadi's cloth fills the whole frame, and its grain hides it well
const PRESS = { khadi: 30, 'khadi-parcel': 31 };

// what every phone's own video chip can play, and the first frame as a picture to wait behind
const run = (list, input) => new Promise((res, rej) => { const p = spawn('ffmpeg', ['-y', '-loglevel', 'error', ...input, ...list], { stdio: ['ignore', 'inherit', 'inherit'] }); p.on('close', (c) => (c ? rej(new Error('ffmpeg')) : res())); });
async function pack(id, raw, first, out) {
  await run(['-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', 'slow', '-crf', String(PRESS[id] || 22), '-profile:v', 'high', '-g', '120',
    '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', join(out, `${id}.mp4`)], ['-i', raw]);
  await run(['-c:v', 'libwebp', '-quality', '82', join(out, `${id}.webp`)], ['-i', first]);
}

async function browser() {
  const dir = mkdtempSync(join(tmpdir(), 'film-'));
  const p = spawn(CHROME, ['--no-sandbox', '--remote-debugging-port=0', `--user-data-dir=${dir}`, '--deterministic-mode', '--enable-begin-frame-control', '--run-all-compositor-stages-before-draw', '--disable-threaded-animation', '--disable-threaded-scrolling', '--disable-checker-imaging', '--disable-image-animation-resync', '--no-proxy-server', '--hide-scrollbars', '--force-color-profile=srgb', `--force-device-scale-factor=${DPR}`, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  const url = await new Promise((res, rej) => { let s = ''; p.stderr.on('data', (d) => { s += d; const m = s.match(/ws:\/\/\S+/); if (m) res(m[0]); }); p.on('exit', () => rej(new Error(s))); });
  const ws = new WebSocket(url);
  await new Promise((r) => { ws.onopen = r; });
  let n = 0; const asked = new Map(), heard = new Map();
  ws.onmessage = ({ data }) => {
    const m = JSON.parse(data);
    if (m.id) { const q = asked.get(m.id); asked.delete(m.id); if (m.error) q[1](new Error(`${q[2]}: ${m.error.message}`)); else q[0](m.result); return; }
    for (const f of heard.get(m.method) || []) f(m.params);
  };
  const send = (method, params = {}, sessionId) => new Promise((res, rej) => { asked.set(++n, [res, rej, method]); ws.send(JSON.stringify({ id: n, method, params, sessionId })); });
  const on = (method, f) => heard.set(method, [...(heard.get(method) || []), f]);
  return { send, on, close: () => { ws.close(); p.kill(); rmSync(dir, { recursive: true, force: true }); } };
}

async function film(id, base) {
  const b = await browser(), one = WHOLE[id], [w, h] = one ? [one.w, one.h] : [W, H], to = one && at < 0 ? one.out : out;
  try {
    const { targetId } = await b.send('Target.createTarget', { url: 'about:blank', width: w, height: h, enableBeginFrameControl: true });
    const { sessionId } = await b.send('Target.attachToTarget', { targetId, flatten: true });
    const s = (m, p) => b.send(m, p, sessionId);
    const ask = async (expression) => (await s('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: false })).result.value;
    await s('Page.enable'); await s('Runtime.enable');
    b.on('Runtime.exceptionThrown', (e) => console.error(id, 'page error', e.exceptionDetails.exception?.description || e.exceptionDetails.text));
    await s('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: DPR, mobile: false });
    await s('Page.navigate', { url: one ? base + one.page : `${base}tools/film.html?id=${id}` });
    for (let i = 0; !(await ask(one ? one.ready : '!!(window.film && window.film.ready)')); i++) { if (i > 200) throw new Error('the page did not load'); await new Promise((r) => setTimeout(r, 100)); }

    // from here the clock only moves when it is told to
    let done; b.on('Emulation.virtualTimeBudgetExpired', () => done && done());
    const { virtualTimeTicksBase: t0 } = await s('Emulation.setVirtualTimePolicy', { policy: 'pause' });
    let n = 0, last = null;
    const next = async (shoot) => {
      const passed = new Promise((r) => { done = r; });
      await s('Emulation.setVirtualTimePolicy', { policy: 'pauseIfNetworkFetchesPending', budget: STEP });
      await passed;
      n++;
      const r = await s('HeadlessExperimental.beginFrame', { frameTimeTicks: t0 + n * STEP, interval: STEP, ...(shoot ? { screenshot: { format: 'png', optimizeForSpeed: true } } : {}) });
      if (r.screenshotData) last = Buffer.from(r.screenshotData, 'base64');
    };
    if (one) { for (let i = 0; i < one.before * FPS; i++) await next(false); await ask(one.start); } else await ask('window.film.start()');
    // Khadi's film starts where its story does, the others where the demo does
    const cue = id === 'khadi' ? (r) => `window.film.rounds >= ${r} && /^story/.test(window.film.phase())` : (r) => `window.film.rounds >= ${r}`;
    for (let i = 0; !one && !(await ask(cue(2))); i++) { if (i > LIMIT * 2) throw new Error('the demo never came round'); await next(false); }
    mkdirSync(to, { recursive: true });
    const work = mkdtempSync(join(tmpdir(), 'film-raw-')), raw = join(work, `${id}.mkv`), first = join(work, `${id}.png`);
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'png', '-r', String(FPS), '-i', '-', '-c:v', 'libx264rgb', '-qp', '0', '-preset', 'ultrafast', raw], { stdio: ['pipe', 'inherit', 'inherit'] });
    const closed = new Promise((r) => { ff.on('close', r); });
    let frames = 0;
    for (; frames < LIMIT; frames++) {
      if (one ? frames >= one.secs * FPS : frames > FPS && await ask(cue(3))) break;
      await next(true);
      if (!frames) {
        if (!last || last.readUInt32BE(16) !== w * DPR) throw new Error(`the picture is ${last ? last.readUInt32BE(16) : 0} wide, not ${w * DPR}`);
        writeFileSync(first, last);
      }
      if (!ff.stdin.write(last)) await new Promise((r) => { ff.stdin.once('drain', r); });
    }
    ff.stdin.end(); await closed;
    await pack(id, raw, first, to);
    rmSync(work, { recursive: true, force: true });
    console.log(id, `${frames} frames, ${(frames / FPS).toFixed(1)} s, ${Math.round(statSync(join(to, `${id}.mp4`)).size / 1024)} KB`);
  } finally { b.close(); }
}

const server = await createServer({ logLevel: 'error', server: { port: 0, host: '127.0.0.1', hmr: false } });
await server.listen();
const base = `http://127.0.0.1:${server.httpServer.address().port}/`;
try { await Promise.all(ids.map((id) => film(id, base))); } finally { await server.close(); }
process.exit(0);
