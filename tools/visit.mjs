// A visitor who goes from every page of a site to every other one, by pressing what is there: the logo,
// the header, the phone's menu, a project, the footer. Before most presses they have scrolled somewhere.
// On every page that comes: is it the right one, does it stand at its top, can its headline be read, is the
// menu shut, is "Let's talk" there, is anything left over from the page change, did anything fail?
// Then the back button, page after page, and a reload half way down.
//   npm run build:group && node tools/serve-sites.mjs 5400 &
//   NODE_PATH=$(npm root -g) node tools/visit.mjs <site> <phone|computer> [part of 3: 1, 2 or 3] [address]
import { createRequire } from 'node:module';

const { chromium } = createRequire(import.meta.url)('playwright');
const [site = 'first-light', size = 'phone', part = '', base = 'http://127.0.0.1:5400'] = process.argv.slice(2), phone = size === 'phone', root = `/${site}/`;
const JOBS = ['khadi-india', 'daybreak-dashboard', 'shiva-opticals', 'tanjore', 'chothu-ram-sant-ram', 'woodizm-studio'];
const KINDS = ['home', 'solutions', 'work', 'project', 'elements', 'about', 'contact'];
let job = 0; const at = (k) => (k === 'home' ? root : k === 'project' ? `${root}work/${JOBS[job % 6]}/` : `${root}${k}/`);

/** every ordered pair of kinds once, as one walk */
function walk(from = 'home') {
  const left = new Map(KINDS.map((k) => [k, KINDS.filter((o) => o !== k)])), stack = [from], out = [];
  while (stack.length) { const k = stack.at(-1), to = left.get(k); if (to.length) stack.push(to.pop()); else out.push(stack.pop()); }
  return out.reverse();
}

/** in the page: what is wrong with it, now that it has come */
function wrong([path, contact]) {
  const out = [], root = document.documentElement, seen = (e) => { if (!e) return 0; let o = 1; for (let n = e; n && n !== document; n = n.parentElement) { const s = getComputedStyle(n); if (s.visibility === 'hidden' || s.display === 'none') return 0; o *= +s.opacity; } const r = e.getBoundingClientRect(); return r.width && r.height ? o : 0; };
  if (location.pathname !== path) out.push(`it is ${location.pathname}`);
  if (!performance.getEntriesByType('paint').length) out.push('not drawn yet'); // what covers it while it arrives comes with its first picture
  if (/is-leaving|is-sheet|is-sinking/.test(root.className)) out.push(`still "${root.className}"`);
  if (scrollY > 4 && !location.hash) out.push(`stands at ${Math.round(scrollY)} px`);
  const h1 = document.querySelector('main h1'), lit = h1?.querySelector('canvas') || root.querySelector('.letters'); if (!h1) out.push('no headline'); else if (seen(h1) < .9 && !(lit && seen(lit) > .9)) out.push(`headline at ${seen(h1).toFixed(2)}`);
  const top = document.querySelector('.top'); if (seen(top) < .9) out.push(`header at ${seen(top).toFixed(2)}`); if (top?.matches('.has-sheet, .has-menu')) out.push('the menu is still open');
  const sheet = document.getElementById('sheet'); if (sheet && !sheet.hidden && seen(sheet)) out.push('the phone menu is still there');
  for (const e of document.querySelectorAll('.crossing, .toss')) if (seen(e) > .02) out.push(`left over: ${e.className}`);
  const talk = [...document.querySelectorAll('.talk')].filter((e) => seen(e) > .9 && e.getBoundingClientRect().top < innerHeight && e.getBoundingClientRect().bottom > 0).length;
  if (contact ? talk : talk !== 1) out.push(`${talk} lime buttons`);
  if (root.scrollWidth > innerWidth + 1) out.push(`${root.scrollWidth - innerWidth} px too wide`);
  return out;
}

const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const context = await browser.newContext(phone ? { viewport: { width: 390, height: 760 }, isMobile: true, hasTouch: true } : { viewport: { width: 1280, height: 760 } });
const page = await context.newPage(); let said = [], bad = 0, calm = 0; page.setDefaultTimeout(20000);
page.on('pageerror', (e) => said.push(`error: ${e.message.slice(0, 200)}`));
page.on('console', (m) => { if (['error', 'warning'].includes(m.type()) && !/GPU stall|GL Driver|WebGL|preload/.test(m.text())) said.push(m.text().slice(0, 200)); });
page.on('response', (r) => { if (r.status() >= 400) said.push(`${r.status()} ${new URL(r.url()).pathname}`); });
const say = (what, list) => { const all = [...list, ...new Set(said)]; said = []; if (all.length) { bad++; console.log(`${site} ${size} ${what}: ${all.join(' · ')}`); } else calm++; };

/** it has come and come to rest; one that is in order is not looked at for longer than that takes */
async function rest(path, contact, there = false) { // there: whoever leaves a project may stand before its picture on the Work page
  let list = ['it never came']; const t0 = Date.now(), look = () => page.evaluate(wrong, [path, contact]).then((l) => (there ? l.filter((w) => !w.startsWith('stands at')) : l), () => ['it is still changing']);
  while (Date.now() - t0 < 12000) { list = await look(); if (!list.length) break; await page.waitForTimeout(250); }
  const took = Date.now() - t0; if (!list.length) { await page.waitForTimeout(500); list = await look(); }
  return { list, took };
}
const press = async (find, arg) => {
  const how = await page.waitForFunction(find, arg, { timeout: 9000, polling: 120 }).then((h) => h.jsonValue(), () => null); if (!how) return false;
  if (phone) await page.touchscreen.tap(how.x, how.y); else { await page.mouse.move(how.x - 3, how.y); await page.mouse.click(how.x, how.y); } return true;
};
const point = async (find, arg) => { const how = await page.waitForFunction(find, arg, { timeout: 9000, polling: 120 }).then((h) => h.jsonValue(), () => null); if (how) { await page.mouse.move(how.x - 3, how.y); await page.mouse.move(how.x, how.y); } return !!how; };
/** in the page: the middle of the first of these that can be pressed just now */
const free = (sel) => { for (const e of document.querySelectorAll(sel)) { const r = e.getClientRects()[0]; if (!r || r.top < 0 || r.bottom > innerHeight) continue; const x = r.left + r.width / 2, y = r.top + r.height / 2, hit = document.elementFromPoint(x, y); if (hit && (hit === e || e.contains(hit))) return { x, y }; } return null; };
const end = () => page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));

async function go(from, to, n) {
  const path = at(to);
  if (to === 'contact' || (n % 5 === 4 && to !== 'project' && to !== 'home')) { await end(); await page.waitForTimeout(500); await end(); return [path, await press(free, `.foot a[href="${path}"]`), 'footer']; }
  await page.evaluate(async () => { const top = document.querySelector('.top'); for (let i = 0; i < 12 && top.getBoundingClientRect().top < -4; i++) { scrollBy({ top: -40, behavior: 'instant' }); await new Promise((r) => setTimeout(r, 60)); } }); // it goes up while one scrolls down and comes back with the first move up
  if (to === 'home') return [path, await press(free, '.top .logo'), 'logo'];
  if (phone) { if (!await press(free, '.burger')) return [path, false, 'Menu']; await page.waitForTimeout(450); if (to === 'project') await page.evaluate((h) => document.querySelector(`.sheet a[href="${h}"]`).scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'instant' }), path); return [path, await press(free, to === 'solutions' ? '.sheet .is-open a' : `.sheet a[href="${path}"]`), 'phone menu']; }
  if (to === 'project') { if (!await point(free, `.top__link[href="${root}work/"]`)) return [path, false, 'Work']; await page.waitForTimeout(700); return [path, await press(free, `.mm.is-open a.mm-job[href="${path}"]`), 'menu']; }
  if ((to === 'solutions' || to === 'work') && n % 2) { if (!await point(free, `.top__link[href="${path}"]`)) return [path, false, 'header']; await page.waitForTimeout(450); } // with the menu open under it, and pressed at once
  return [path, await press(free, `.top__link[href="${path}"]`), 'header'];
}

const all = walk(), third = Math.ceil((all.length - 1) / 3), route = part ? all.slice((part - 1) * third, part * third + 1) : all;
await page.goto(base + at(route[0])); { const { list } = await rest(at(route[0]), route[0] === 'contact'); say(`${route[0]}, opened by its address`, list); }
const been = [at(route[0])], times = [];
for (let i = 1; i < route.length; i++) {
  const from = route[i - 1], to = route[i]; if (to === 'project') job++;
  if (i % 3) { await page.evaluate((k) => scrollTo({ top: (document.documentElement.scrollHeight - innerHeight) * k, behavior: 'instant' }), [.35, .7, .92][i % 3]); await page.waitForTimeout(350); }
  const [path, ok, by] = await go(from, to, i); if (!ok) { say(`${from} to ${to}`, [`nothing to press (${by})`]); await page.goto(base + path); }
  const { list, took } = await rest(path, to === 'contact', from === 'project' && to === 'work'); say(`${from} to ${to} (${by})`, list); been.push(path); times.push(took);
}
for (let i = been.length - 2; i >= Math.max(0, been.length - 5); i--) {
  await page.evaluate(() => history.back()); await page.waitForTimeout(700);
  let list = []; for (let t = 0; t < 30; t++) { list = (await page.evaluate(wrong, [been[i], been[i].endsWith('contact/')]).catch(() => ['it is still changing'])); if (list.some((w) => /^stands at/.test(w))) list = list.filter((w) => !/^(stands|headline) at|lime buttons/.test(w)); if (!list.length) break; await page.waitForTimeout(250); }
  say(`back to ${been[i].slice(root.length) || 'home'}`, list);
}
await page.evaluate(() => scrollTo({ top: (document.documentElement.scrollHeight - innerHeight) * .5, behavior: 'instant' })); await page.waitForTimeout(700);
const was = await page.evaluate(() => scrollY); await page.reload(); await page.waitForTimeout(2200); const now = await page.evaluate(() => scrollY);
say(`a reload half way down ${(await page.evaluate(() => location.pathname)).slice(root.length) || 'home'}`, Math.abs(now - was) > 60 && !new URL(page.url()).hash ? [`was at ${Math.round(was)} px, is at ${Math.round(now)}`] : []);
await browser.close(); console.log(`${site} ${size}${part && ` part ${part}`}: ${calm} steps in order, ${bad} not. In place after ${(times.reduce((a, b) => a + b, 0) / times.length / 1000).toFixed(1)} s on average here, ${(Math.max(...times) / 1000).toFixed(1)} s at most.`); process.exitCode = bad ? 1 : 0;
