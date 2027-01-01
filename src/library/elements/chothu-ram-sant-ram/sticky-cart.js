// When the product's own button has gone under the header, the tool rolls down from its plate, lands
// on the three round buttons at the foot and pushes them open into a bar with "Add to enquiry".
import { again, clamp, css, html, mix, spot } from '../../kit.js';
import store, { ic } from './_store.js';
import { header, headerCss } from './_header.js';
import { dock, dockCss } from './_dock.js';
import { TOOL, facts, factsCss } from './_tool.js';
import { insert } from './_tools.js';

const ROWS = [['Brand', 'DESKAR'], ['Model', 'SPMG 060204 TG'], ...TOOL.facts, ['SKU', TOOL.sku]];
const bar = html`<div class="info" inert><span class="slot"></span><div><strong>${TOOL.name}</strong><small>${TOOL.facts.filter(([t]) => t !== 'Unit / pack').map(([, v]) => v).join(' · ')}</small></div></div><button class="quiet put" data-add inert><b>Add to enquiry</b><i>+</i></button>`;
export default {
  store,
  css: headerCss + factsCss + dockCss + css`
.page { padding: 104px 40px 150px; } .back { color: var(--soft); font-size: 13px; } .tool { display: grid; grid-template-columns: 1fr 1.15fr; gap: 46px; align-items: center; margin-top: 12px; } .plate { display: grid; place-items: center; height: 342px; border-radius: 20px; background: linear-gradient(160deg, #fbfdfe, #d9e3e8); } .tool h4 { margin: 8px 0 10px; font-size: 40px; font-weight: 600; letter-spacing: -.035em; line-height: 1.05; } .cost { display: flex; align-items: baseline; flex-wrap: wrap; gap: 2px 12px; margin-bottom: 14px; } .cost b { font-size: 23px; } .cost small { color: var(--soft); font-size: 12.5px; } .two { display: flex; gap: 10px; margin-top: 16px; } .quiet { height: 46px; } .quiet i { color: var(--red); font-size: 19px; font-weight: 400; line-height: 1; transition: transform .45s var(--e); } .quiet.is-in { border-color: #f17c71b3; } .is-in i { transform: rotate(135deg); } .two [aria-pressed='true'] { border-color: #f17c71b3; color: #ffb9b1; }
.spec { margin-top: 52px; } .spec h5 { margin: 0; font-size: 30px; font-weight: 600; letter-spacing: -.035em; } .spec > p { margin: 4px 0 18px; color: var(--soft); } .spec dl { display: grid; grid-template-columns: 1fr 1fr; gap: 0 40px; } .spec dl div { display: flex; justify-content: space-between; gap: 20px; padding: 12px 2px; border-bottom: 1px solid var(--line); } .spec dt { color: var(--soft); } .spec dd { font-weight: 600; text-align: right; } .send { display: flex; justify-content: space-between; align-items: center; gap: 30px; margin-top: 40px; padding: 30px 32px; border-radius: 20px; } .send h5 { margin: 0 0 4px; font-size: 25px; font-weight: 600; letter-spacing: -.03em; } .send p { color: var(--soft); }
.ins { width: 300px; height: 300px; } .plate .ins path, .plate .ins circle { opacity: var(--here, 1); } .fly { position: absolute; z-index: 24; left: 0; top: 0; width: 300px; height: 300px; transform-origin: 50% 48.44%; pointer-events: none; visibility: hidden; } .fly ellipse { display: none; } .fly path { transform: rotate(var(--a, 0deg)); transform-origin: 0 0; } .fly path:first-child { transform-origin: 0 8px; }
.dock { display: block; width: 156px; height: 58px; padding: 0; } .dock > button:not(.put) { position: absolute; right: 5px; bottom: 5px; } .dock > [data-compare-all] { right: 54px !important; } .dock > [data-tray] { right: 103px !important; } .dock.on { width: min(668px, 100cqw - 40px); }
.info { position: absolute; left: 7px; top: 7px; right: 330px; display: flex; align-items: center; gap: 12px; opacity: 0; transition: opacity .15s; } .slot { flex: none; width: 44px; height: 44px; border-radius: 22px 12px 12px 22px; background: linear-gradient(160deg, #fbfdfe, #cfdce2); } .info div { min-width: 0; } .info :is(strong, small) { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } .info strong { font-size: 13.5px; font-weight: 650; line-height: 1.3; } .info small { color: var(--soft); font-size: 12px; } .dock > .put { position: absolute; right: 160px; bottom: 6px; display: flex; justify-content: center; width: 164px; height: 44px; border-radius: 14px; opacity: 0; transform: none; visibility: hidden; transition: opacity .15s, visibility 0s .15s, border-color .3s; } .on .info { opacity: 1; transition: opacity .35s .22s; } .on > .put { opacity: 1; visibility: visible; transition: opacity .35s .22s, visibility 0s, border-color .3s; } .put b { font-weight: 600; }
.still, .still * { transition: none !important; } .hop { position: absolute; z-index: 25; left: 0; top: 0; width: 40px; height: 40px; pointer-events: none; } .hop .ins { width: 40px; height: 40px; }
@container stage (max-width: 749px) { .page { padding: 80px 14px 170px; } .tool { grid-template-columns: 1fr; gap: 14px; margin-top: 6px; } .plate { height: 210px; } .ins { width: 190px; height: 190px; } .fly { width: 190px; height: 190px; } .fly .ins { width: 100%; height: 100%; } .tool h4 { margin: 4px 0 8px; font-size: 25px; } .two .quiet { flex: 1; padding: 0 10px; font-size: 12.5px; } .spec { margin-top: 32px; } .spec h5 { font-size: 25px; } .spec dl { display: block; } .spec dl div { padding: 10px 2px; font-size: 13px; } .send { display: block; margin-top: 26px; padding: 20px; } .send .red { margin-top: 14px; }
  .dock.on { width: calc(100cqw - 24px); height: 108px; border-radius: 22px; transition: border-radius .4s; } .info { right: 12px; left: 8px; top: 8px; } .slot { width: 42px; height: 42px; border-radius: 15px 10px 10px 10px; } .dock > .put { left: 7px; right: 158px; width: auto; bottom: 7px; } }`,
  html: () => html`<div class="page"><a class="back" href="#" data-note="Back to the catalogue">← Back to catalogue</a><section class="tool"><div class="plate">${insert('S', 'black')}</div><div><p class="eye">Drilling inserts</p><h4>${TOOL.name}</h4><p class="cost"><b>₹${TOOL.price}.00</b><small>Indicative price. Final rates come from the team.</small></p>${facts}<div class="two"><button class="quiet" data-add><b>Add to enquiry</b><i>+</i></button><button class="quiet" data-compare aria-pressed="false">${ic.compare(17)}<b>Compare</b></button></div></div></section>
<section class="spec"><h5>Specification.</h5><p>Confirm fit and suitability with our team before ordering.</p><dl>${ROWS.map(([t, v]) => `<div><dt>${t}</dt><dd>${v}</dd></div>`).join('')}</dl></section><section class="send glass"><div><h5>Send this requirement.</h5><p>Include the quantity and fit details. Our team follows up by phone.</p></div><button class="red" data-note="Opens the enquiry form"><span>Send an enquiry</span><i>↗</i></button></section></div>${header()}${dock.replace('aria-label="In reach">', `aria-label="In reach">${bar}`)}<div class="fly" aria-hidden="true">${insert('S', 'black')}</div>`,
  start(c) {
    const all = c.$('.all'), page = c.$('.page'), box = c.$('.dock'), plate = c.$('.plate'), fly = c.$('.fly'), two = c.$('.two'), adds = c.$$('[data-add]'), tray = c.$('[data-tray]'), count = c.$('[data-count]');
    let edge = 300, from = [0, 0], to = [0, 0], big = 300, slot = 44, full = [668, 58], open = 0, y = 0, on = null, stop = null;
    c.size(() => {
      const a = spot(plate, page); from = a.mid; big = fly.offsetWidth; edge = spot(two, page).foot - (c.narrow ? 74 : 92);
      // how large the bar is once it is open, and where the tool stands in it then
      const was = box.classList.contains('on'); box.style.cssText = ''; box.classList.add('still', 'on'); const s = spot(c.$('.slot'), all); to = s.mid; slot = s.w; full = [box.offsetWidth, box.offsetHeight];
      box.classList.toggle('on', was); stretch(open); void box.offsetWidth; box.classList.remove('still');
      page.style.minHeight = `${edge / 0.5 + c.host.offsetHeight}px`;
    });
    const size = (k) => mix(k ? 58 : 156, full[k], open);
    const stretch = (t) => { open = t; box.style.width = `${size(0)}px`; box.style.height = `${size(1)}px`; roll(); };
    const roll = () => {
      const t = c.calm ? +on : clamp((y - edge + 190) / 200, 0, 1), k = t * t * (3 - 2 * t), s = mix(1, (slot * 1.06) / big, k);
      plate.style.setProperty('--here', t > 0 ? 0 : 1); fly.style.visibility = t > 0 ? 'visible' : 'hidden';
      // it leaves the plate to the side, then drops on the end of the bar, wherever that is by now
      const x = mix(from[0], to[0] + full[0] - size(0), k * k * (3 - 2 * k)), at = mix(from[1] - y, to[1] + full[1] - size(1), k ** 1.5);
      fly.style.transform = `translate(${(x - big / 2).toFixed(1)}px, ${(at - big * 0.4844).toFixed(1)}px) scale(${s.toFixed(4)})`; fly.style.setProperty('--a', `${(-270 * k).toFixed(1)}deg`);
    };
    const move = (now) => {
      y = now; const wide = y > edge - 6;
      if (wide !== on) { on = wide; box.classList.toggle('on', on); c.$('.info').inert = !on; c.$('.put').inert = !on; stop?.(); if (c.calm) open = +on; else stop = c.glide('land', open, +on, stretch); stretch(open); }
      roll();
    };
    const way = c.pass('.page', move, () => edge / 0.5);
    c.press('[data-add]', () => {
      const n = count.textContent === '0'; adds.forEach((b) => { b.classList.toggle('is-in', n); b.firstChild.textContent = n ? 'In the tray' : 'Add to enquiry'; });
      const done = () => { count.textContent = +n; count.hidden = !n; if (n) { again(count, 'pops'); tray.animate([{ transform: 'none' }, { transform: 'scale(1.16)' }, { transform: 'none' }], { duration: 380, easing: 'ease-out' }); } };
      if (!n || c.calm || !on) { done(); return; }
      const a = to, b = spot(tray, all).mid, hop = document.createElement('div'); hop.className = 'hop'; hop.innerHTML = insert('S', 'black'); hop.querySelector('ellipse').remove(); fly.after(hop);
      hop.animate([{ transform: `translate(${a[0] - 20}px, ${a[1] - 20}px)` }, { transform: `translate(${(a[0] + b[0]) / 2 - 20}px, ${Math.min(a[1], b[1]) - 78}px) rotate(200deg)`, offset: 0.5, easing: 'cubic-bezier(.5, 0, .9, .6)' }, { transform: `translate(${b[0] - 20}px, ${b[1] - 20}px) rotate(360deg) scale(.4)` }], { duration: 560, easing: 'cubic-bezier(.1, .5, .5, 1)' }).onfinish = () => { hop.remove(); done(); };
    });
    c.press('[data-compare]', (b) => { const yes = b.getAttribute('aria-pressed') !== 'true', el = c.$('[data-compared]'); b.setAttribute('aria-pressed', yes); el.textContent = +yes; el.hidden = !yes; if (yes) again(el, 'pops'); });
    c.press('[data-tray]', () => c.note('Opens the enquiry')); c.press('[data-compare-all]', () => c.note('Opens the compare view')); c.press('[data-menu], [data-nav]', () => c.note('Opens the menu'));
    c.demo(async (d) => { way.to(0); await d.wait(1100); way.to(edge * 1.25); await d.wait(1800); await d.tap('.put'); await d.wait(1500); });
  },
};
