// Is every page of a site the same site? Measures the header, the wide menu, the phone's menu, the
// footer, the lime button and the headings on every page and says where one differs from the home page.
//   npm run build:group && node tools/serve-sites.mjs 5400 &
//   NODE_PATH=$(npm root -g) node tools/seams.mjs [http://127.0.0.1:5400] [first-light,both-sides,one-drop]
import { createRequire } from 'node:module';
import { SITES } from '../src/site/table.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const [base = 'http://127.0.0.1:5400', only] = process.argv.slice(2), sites = only ? only.split(',') : Object.keys(SITES);
const PAGES = ['', 'solutions/', 'work/', 'work/khadi-india/', 'work/daybreak-dashboard/', 'elements/', 'about/', 'contact/', 'no-such-page/'];

/** in the page: everything of the frame as plain numbers and words */
function look(wide) {
  const r1 = (n) => Math.round(n * 2) / 2, type = (e) => { const s = getComputedStyle(e), size = parseFloat(s.fontSize); return `${s.fontFamily.split(',')[0].replace(/['"]/g, '')} ${s.fontWeight} ${r1(size)}px/${s.lineHeight === 'normal' ? 'normal' : (parseFloat(s.lineHeight) / size).toFixed(2)} ${s.letterSpacing === 'normal' ? 0 : (parseFloat(s.letterSpacing) / size).toFixed(3)}em${['fontFeatureSettings', 'fontVariationSettings', 'fontKerning', 'textRendering', 'fontOpticalSizing', 'fontSynthesis', 'wordSpacing', 'fontStretch', 'webkitFontSmoothing'].map((k) => ` ${s[k]}`).join('').replace(' normal normal auto optimizelegibility auto weight style small-caps 0px 100% antialiased', '')}`; };
  const box = (e, from = { left: 0, top: 0 }) => { const b = e.getBoundingClientRect(); return [b.left - from.left, b.top - from.top, b.width, b.height].map(r1).join(' '); }, out = {};
  const put = (name, e, from, more = []) => { if (!e) { out[name] = 'missing'; return; } const s = getComputedStyle(e); out[name] = [box(e, from), type(e), s.color, ...more.map((k) => s[k])].join(' | '); };
  const top = document.querySelector('.top'); put('header', top, undefined, ['backgroundColor', 'zIndex', 'paddingLeft']); put('logo', top.querySelector('.logo svg'));
  if (wide) top.querySelectorAll('.top__link').forEach((a) => { const s = getComputedStyle(a); out[`header word ${a.textContent.trim()}`] = [box(a), type(a)].join(' | '); }); else put('the word Menu', top.querySelector('.burger'));
  const foot = document.querySelector('.foot'), f = foot?.getBoundingClientRect(); put('footer', foot, { left: 0, top: f?.top }, ['paddingTop', 'paddingBottom', 'paddingLeft', 'zIndex']);
  foot?.querySelectorAll('a, p').forEach((a) => { if (!a.matches('[aria-current]')) put(`footer ${a.matches('p') ? 'line' : a.textContent.trim()}`, a, f); });
  const heads = {}; for (const h of document.querySelectorAll('main :is(h1, h2, h3)')) { const b = h.getBoundingClientRect(); if (!b.width || h.closest('.mini, .lb-stage, .pt, .sm, .front, .screen')) continue; const t = type(h).replace(/ [\d.]+px/, ' ').replace('/', ''), k = `${h.tagName} ${t}`; (heads[k] ||= []).push(Math.round(parseFloat(getComputedStyle(h).fontSize))); }
  return { out, heads };
}
function menu() { const r1 = (n) => Math.round(n * 2) / 2, out = {}; for (const e of document.querySelectorAll('.sheet button, .sheet a, .sheet .face, .mm.is-open .mm-panel, .mm.is-open .mm-panel a, .mm.is-open .mm-panel b')) { const b = e.getBoundingClientRect(), s = getComputedStyle(e); if (!b.width || e.matches('[aria-current]')) continue; out[`${e.closest('.sheet') ? 'phone menu' : 'wide menu'} ${e.tagName} ${e.textContent.trim().slice(0, 24)}`] = [b.left, b.top, b.width, b.height].map(r1).join(' ') + ` ${s.fontSize} ${s.fontWeight} ${s.backgroundColor} ${s.borderRadius}`; } return out; }

const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); let bad = 0;
for (const site of sites) for (const [w, h, phone] of [[1440, 860, false], [390, 760, true]]) {
  const context = await browser.newContext({ viewport: { width: w, height: h }, isMobile: phone, hasTouch: phone }); let first = null; const heads = {};
  for (const at of PAGES) {
    const page = await context.newPage(); await page.goto(`${base}/${site}/${at}`); await page.waitForTimeout(2600);
    const name = at || 'home', it = await page.evaluate(look, !phone);
    if (phone) await page.evaluate(() => document.querySelector('.burger').click()); else await page.evaluate(() => document.querySelector('[data-menu] > .top__link').click());
    await page.waitForTimeout(500); await page.evaluate(() => { for (let i = 0; i < 3; i++) document.getAnimations().forEach((a) => { if (a.effect?.target?.closest('.top, .sheet')) try { a.finish(); } catch { /* it goes on for ever */ } }); });
    await page.waitForTimeout(700); Object.assign(it.out, await page.evaluate(menu)); await page.evaluate((p) => { if (p) document.querySelector('.burger').click(); else dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); }, phone);
    // the lime button, in its corner, half way down the page
    await page.evaluate(() => scrollTo(0, (document.documentElement.scrollHeight - innerHeight) * 0.5)); await page.waitForTimeout(1500);
    const talk = await page.evaluate(() => { const t = document.querySelector('.talk'); if (!t) return 'none'; const m = t.querySelector('.talk__words'), s = getComputedStyle(m || t); return `${s.fontFamily.split(',')[0]} ${s.fontWeight} ${s.fontSize}`; }); it.out['the lime button'] = talk; await page.close();
    for (const [k, v] of Object.entries(it.heads)) ((heads[k] ||= {})[name] = [...new Set(v)].join(','));
    if (!first) { first = it.out; continue; }
    const off = Object.keys({ ...first, ...it.out }).filter((k) => first[k] !== it.out[k] && !(at === 'contact/' && k === 'the lime button') && !/footer line/.test(k));
    for (const k of off) { if (first[k] === undefined || it.out[k] === undefined) { const own = first[k] === undefined ? it.out : first; if (/ (Solutions|Work|Elements|About|Contact)$/.test(k) || /menu/.test(k)) continue; console.log(`${site} ${w} ${name}: ${k}: only ${own === first ? 'at home' : 'here'}: ${own[k]}`); bad++; continue; } bad++; console.log(`${site} ${w} ${name}: ${k}\n      home ${first[k]}\n      here ${it.out[k]}`); }
  }
  console.log(`\n${site} ${w} headings`); for (const [k, v] of Object.entries(heads)) console.log(`   ${k.padEnd(44)} ${Object.entries(v).map(([p, s]) => `${p} ${s}`).join(' · ')}`); console.log('');
  await context.close();
}
await browser.close(); console.log(bad ? `${bad} differences` : 'one frame on every page');
