// The hair shelf. Choose a herb, a kind or a price: the bottles that do not fit are taken off,
// the others slide together, rock for a moment as glass does, and stand there larger. All of them
// share one small picture; a sharper one is fetched only for a bottle that stands large.
import { clamp, css, html, pic, rupees } from '../../kit.js';
import { drawn, drawnCss } from './_herbs.js';
import store, { sw } from './_store.js';

const KINDS = ['Shampoo', 'Shampoo with conditioner', 'Hair oil', 'Hair conditioner'];
// name, kind, price, herbs, where the middle of the bottle stands in its picture (560 wide)
const SHELF = [
  ['Reetha & Honey Herbal Shampoo', 0, 185, 'reetha amla tulsi neem', 278], ['Heena-Amla & Honey Herbal Shampoo', 0, 185, 'amla', 268], ['Neem-Tulsi & Honey Herbal Shampoo', 0, 185, 'neem tulsi', 274], ['Rose Sandal & Honey Herbal Shampoo', 0, 185, 'rose', 272],
  ['Lemon Juice & Amla Herbal Shampoo', 0, 185, 'amla', 296], ['Satreetha Herbal Shampoo', 0, 185, 'reetha', 323], ['Shikakai & Amla Herbal Shampoo', 0, 185, 'amla', 295], ['Onion & Tulsi Herbal Shampoo', 0, 185, 'onion tulsi', 283],
  ['Reetha & Honey Shampoo with Conditioner', 1, 195, 'reetha', 271], ['Heena-Amla & Honey Shampoo with Conditioner', 1, 195, 'amla', 266], ['Neem-Tulsi & Honey Shampoo with Conditioner', 1, 195, 'neem tulsi', 273], ['Rose Sandal & Honey Shampoo with Conditioner', 1, 195, 'rose', 279],
  ['Amla & Brahmi Herbal Hair Oil', 2, 145, 'amla', 281], ['Bhringraj & Buransh Herbal Hair Oil', 2, 145, 'bhringraj', 276], ['Triphala Herbal Hair Oil', 2, 185, 'amla', 349], ['Onion with Hibiscus Herbal Hair Oil', 2, 185, 'onion', 281],
  ['Aloe & Jojoba Hair Conditioner', 3, 195, 'aloe', 337], ['Amla & Brahmi Hair Conditioner', 3, 195, 'amla', 278], ['Orange & Lemon Hair Conditioner', 3, 195, '', 262],
];
const HERB = [['amla', 'Amla'], ['tulsi', 'Tulsi'], ['reetha', 'Reetha'], ['neem', 'Neem'], ['rose', 'Rose'], ['onion', 'Onion'], ['bhringraj', 'Bhringraj'], ['aloe', 'Aloe vera']];
const PRICES = [['Under ₹150', (p) => p < 150], ['₹150 to ₹190', (p) => p >= 150 && p <= 190], ['Above ₹190', (p) => p > 190]];
// every choice: which group it is in, what it says, and which bottles it keeps
const PICKS = [...HERB.map(([id, name]) => ['herb', name, (b) => b[3].split(' ').includes(id), id]), ...KINDS.map((k, i) => ['kind', k, (b) => b[1] === i]), ...PRICES.map(([t, ok]) => ['price', t, (b) => ok(b[2])])];
const box = (i) => `<button class="cbx" role="checkbox" aria-checked="false" data-i="${i}"><span class="box"></span>${PICKS[i][1]}<span class="n"></span></button>`;
const S = 250, FOOT = 521 / 560;
export default {
  store,
  css: drawnCss + css`
.all { display: grid; grid-template-columns: 236px minmax(0, 1fr); gap: 46px; padding: 34px 40px 0 44px; } .fside h4 { margin: 2px 0 8px; font-size: 68px; line-height: .95; } .shw { margin-bottom: 18px; font-size: 12.5px; color: #4f483f; } .fside > .lab { color: #a3122a; } .fgrp { padding-top: 14px; border-top: 1px solid #10231a21; } .fgrp + .fgrp { margin-top: 14px; } .cbx { min-height: 36px; transition: opacity .25s; } .cbx[disabled] { opacity: .4; } .clr { min-height: 44px; margin-top: 8px; font-size: 13.5px; font-weight: 700; color: #a3122a; text-decoration: underline; text-underline-offset: 4px; visibility: hidden; } .is-set .clr { visibility: visible; }
.fmain { display: grid; grid-template: auto minmax(0, 1fr) / minmax(0, 1fr); min-width: 0; } .fherbs { display: flex; gap: 8px; } .hrb { position: relative; flex: 1 1 0; display: flex; align-items: center; gap: 7px; min-width: 0; height: 74px; padding: 0 8px 0 10px; border-radius: 16px; background: #fffdf8; box-shadow: inset 0 0 0 1px #10231a2e; text-align: left; font-size: 13px; font-weight: 600; white-space: nowrap; --r: 16px; --si: 5px; --so: 0; --sc: #a3122acc; transition: opacity .25s, box-shadow .2s, transform .4s cubic-bezier(.3, 1.5, .5, 1); } .hrb .sw { opacity: 0; transition: opacity .2s; } .hrb .bot { width: 33px; height: 44px; transition: transform .4s cubic-bezier(.3, 1.5, .5, 1); } .hrb .ink { stroke-width: 1.3; } .hrb .sew { opacity: 0; } .hrb small { display: block; font-size: 12px; font-weight: 400; color: #4f483f; } .hrb:is(:hover, .is-over) { box-shadow: inset 0 0 0 1px #a3122a80; } .hrb:is(:hover, .is-over) .bot { transform: rotate(-5deg) translateY(-2px); } .hrb:is(:active, .is-down) { transform: scale(.95); } .hrb[disabled] { opacity: .38; } .hrb[aria-pressed='true'] { background: #e9a21b var(--tx-haldi) 0 0 / 260px; box-shadow: none; } .hrb[aria-pressed='true'] :is(.sw, .sew) { opacity: 1; } .hrb[aria-pressed='true'] small { color: #10231a; }
.racks { position: relative; margin-top: 14px; } .ldg { position: absolute; left: 0; right: 0; top: 0; height: 22px; border-radius: 8px; box-shadow: 0 12px 16px -10px #10231a73, inset 0 1px #fff3; transition: transform .7s cubic-bezier(.3, 1.14, .36, 1), opacity .25s; } .ldg.gone { opacity: 0; }
.btl { position: absolute; left: 0; top: 0; transition: transform .8s cubic-bezier(.34, 1.16, .4, 1), opacity .2s; } .rk { position: absolute; left: 50%; bottom: 0; width: 0; height: 0; transition: transform .4s cubic-bezier(.3, 1.5, .5, 1); } .rk b { position: absolute; width: ${S}px; height: ${S}px; top: ${-S * FOOT}px; background: url(${pic('khadi-bottles')}) 0 0 / 700% 300%; transition: transform .8s cubic-bezier(.34, 1.16, .4, 1); } .rk img { width: 100%; height: 100%; } .btl:is(:hover, .is-over) { z-index: 3; } .btl:is(:hover, .is-over) .rk { transform: rotate(-3deg) translateY(-5px); } .btl.gone { opacity: 0; pointer-events: none; } .btl.gone .rk { transform: translateY(-34px) rotate(7deg); } .jump :is(.btl, b, .ldg), .btl.new, .new b { transition: none; }
.btl > span { position: absolute; left: 50%; top: 100%; width: max-content; padding: 6px 11px; border-radius: 9px; background: #fffdf8; box-shadow: 0 0 0 1px #10231a26, 0 8px 18px -8px #10231a66; font-size: 12.5px; font-weight: 600; line-height: 1.25; text-align: center; opacity: 0; transform: translateX(calc(-50% + var(--dx, 0px))); pointer-events: none; transition: opacity .15s; } .btl small { font-size: 12px; font-weight: 400; margin-left: 7px; white-space: nowrap; } .btl:is(:hover, .is-over, :focus-visible) > span { opacity: 1; } .named .btl > span { top: calc(100% + 27px); width: var(--sw); padding: 0 6px; background: none; box-shadow: none; opacity: 1; text-wrap: balance; } .named .btl small { display: block; margin: 2px 0 0; } .named .btl.gone > span { opacity: 0; }
@container stage (min-width: 750px) and (max-width: 1330px) { .fherbs { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); } .hrb { height: 58px; } .hrb .bot { width: 30px; height: 40px; } }
@container stage (min-width: 750px) and (max-width: 1000px) { .all { grid-template-columns: 218px minmax(0, 1fr); gap: 28px; padding: 30px 28px 0 30px; } }
@container stage (max-width: 749px) { .all { display: flex; flex-direction: column; gap: 0; padding: 20px 16px 0; } .fside { display: flex; flex-wrap: wrap; align-items: baseline; gap: 0 12px; } .fside > .lab { display: none; } .fside h4 { margin: 0; font-size: 46px; } .shw { margin: 0 0 0 auto; } .frail { order: 3; display: flex; gap: 6px; width: calc(100% + 32px); margin: 12px -16px 0; padding: 0 16px; overflow-x: auto; overscroll-behavior-x: contain; scrollbar-width: none; } .frail::-webkit-scrollbar { display: none; } .fgrp { display: flex; gap: 6px; margin: 0 !important; padding: 0; border: 0; } .fgrp .lab, .cbx .box { display: none; } .cbx { width: auto; min-height: 44px; padding: 0 13px; gap: 7px; border-radius: 14px; background: #fffdf8; box-shadow: inset 0 0 0 1px #10231a2e; font-size: 13.5px; font-weight: 600; white-space: nowrap; } .cbx[aria-checked='true'] { background: var(--g) var(--gtex) 0 0 / 220px; color: #fbf3df; } .cbx[aria-checked='true'] .n { color: #e9b949; } .clr { display: none; margin: -12px -6px -12px 0; padding: 0 6px; } .is-set .clr { display: block; }
  .fmain { flex: 1; min-height: 0; } .fherbs { gap: 6px; margin: 10px -16px 0; padding: 0 16px 2px; overflow-x: auto; overscroll-behavior-x: contain; scrollbar-width: none; } .fherbs::-webkit-scrollbar { display: none; } .hrb { flex: none; gap: 7px; height: 60px; padding: 0 12px 0 9px; } .hrb .bot { width: 30px; height: 40px; } .ldg { height: 17px; } .named .btl > span { top: calc(100% + 20px); font-size: 12px; padding: 0 3px; } .racks { margin-top: 12px; } }`,
  html: () => html`<div class="fside"><span class="lab">Collection</span><h4 class="hf">Hair</h4><p class="shw mono" role="status"></p><div class="frail"><div class="fgrp" role="group" aria-label="Product type"><span class="lab">Product type</span>${KINDS.map((_, i) => box(i + 8)).join('')}</div><div class="fgrp" role="group" aria-label="Price"><span class="lab">Price</span>${PRICES.map((_, i) => box(i + 12)).join('')}</div></div><button class="clr">Clear all</button></div>
<div class="fmain"><div class="fherbs" role="group" aria-label="Key herbs">${HERB.map(([id, name], i) => `<button class="hrb st" aria-pressed="false" data-i="${i}">${sw}${drawn(id)}<span>${name}<small class="n"></small></span></button>`).join('')}</div>
<div class="racks">${'<i class="ldg st-h fab-haldi" aria-hidden="true"></i>'.repeat(4)}${SHELF.map(([name, , price, , mid], i) => `<button class="btl" data-note="Opens the product"><i class="rk"><b style="left: ${((-mid / 560) * S).toFixed(1)}px; transform-origin: ${((mid / 560) * S).toFixed(1)}px ${S * FOOT}px; background-position: ${((i % 7) / 6) * 100}% ${Math.floor(i / 7) * 50}%"></b></i><span>${name}<small class="mono">${rupees(price)}</small></span></button>`).join('')}</div></div>`,
  start(c) {
    const room = c.$('.all') ?? c.$('.fside').parentElement, racks = c.$('.racks'), all = c.$$('.btl'), ledges = c.$$('.ldg'), picks = c.$$('[data-i]'), says = c.$('.shw');
    const on = new Set(); let was = [];
    // one choice from each group at a time; `but` leaves one group out, for the counts
    const keep = (but, extra) => SHELF.map((b, i) => i).filter((i) => [...on].filter((k) => PICKS[k][0] !== but).concat(extra ?? []).every((k) => PICKS[k][2](SHELF[i])));
    const DEEP = () => (c.narrow ? 17 : 22);
    const plan = (n, w, H) => {
      let b = { h: 0 };
      for (const lab of [56, 78, 0]) for (let r = 1; r <= 4; r++) {
        // the herbs at the foot of the first and the last bottle stay on the shelf
        const per = Math.ceil(n / r), h = Math.min(H / r - DEEP() - lab - 8, w / (0.47 * (per - 1) + 0.8), 420), s = per > 1 ? Math.min((w - 0.8 * h) / (per - 1), h * 0.95) : h;
        if (lab && s < (lab > 60 ? 98 : 150)) continue;
        // names and prices stay under the bottles as long as the bottles do not get too small for it
        if (h > b.h * (b.lab && !lab ? (n <= 6 && b.h > 96 ? 9 : 1.3) : 1)) b = { h, r, per, lab, s };
      }
      return b;
    };
    const sharp = (i, k) => {
      if (k * devicePixelRatio < 1.25 || all[i].near) return;
      const img = (all[i].near = new Image()); img.alt = ''; img.src = pic(`khadi-bottle-${i}`);
      img.decode().then(() => { const b = all[i].querySelector('b'); b.style.background = 'none'; b.append(img); }).catch(() => {});
    };
    const lay = (jump) => {
      const list = keep(), w = racks.clientWidth, H = racks.clientHeight - 14, n = Math.max(1, list.length), b = plan(n, w, H), k = (b.h * 560) / 526 / S, row = H / b.r, bw = b.h * 0.34;
      racks.classList.toggle('jump', !!jump || c.calm); racks.classList.toggle('named', !!b.lab); room.classList.toggle('is-set', !!on.size);
      // what stands on fewer shelves than there is room for stands in the middle of it
      ledges.forEach((l, r) => { l.classList.toggle('gone', r >= b.r); l.style.transform = `translateY(${(Math.min(r, b.r - 1) + 1) * row - b.lab - DEEP()}px)`; });
      all.forEach((el, i) => {
        const at = list.indexOf(i), ok = at >= 0, old = was[i]; el.classList.toggle('gone', !ok); el.inert = !ok;
        if (!ok) { was[i] = null; return; }
        const r = Math.floor(at / b.per), here = Math.min(b.per, n - r * b.per), x = (w - here * b.s) / 2 + ((at % b.per) + 0.5) * b.s, y = (r + 1) * row - b.lab - DEEP() + 5;
        // a bottle that comes back is put in its place, it does not cross the shelf
        if (!old) el.classList.add('new');
        const half = Math.min(w / 2, SHELF[i][0].length * 3.7 + 42);
        el.style.cssText = `width: ${bw.toFixed(1)}px; height: ${b.h.toFixed(1)}px; transform: translate(${(x - bw / 2).toFixed(1)}px, ${(y - b.h).toFixed(1)}px); --sw: ${Math.min(b.s, 190).toFixed(0)}px; --dx: ${b.lab ? 0 : (clamp(x, half, w - half) - x).toFixed(0)}px`;
        el.querySelector('b').style.transform = `scale(${k.toFixed(4)})`; sharp(i, k); was[i] = [x, y];
        if (jump || c.calm) return;
        const rk = el.firstChild;
        if (!old) { rk.animate([{ transform: 'translateY(-44px) rotate(-5deg)' }, { transform: 'none', offset: 0.5 }, { transform: 'translateY(-5px) rotate(2deg)', offset: 0.68 }, { transform: 'none', offset: 0.84 }, { transform: 'rotate(-.8deg)', offset: 0.92 }, { transform: 'none' }], { duration: 760, delay: 90 + at * 14, easing: 'ease-in-out', fill: 'backwards' }); return; }
        const a = clamp((x - old[0]) / 26, -10, 10) || (at % 2 ? 1.5 : -1.5);
        rk.animate([{ transform: 'none' }, { transform: `rotate(${-a}deg)`, offset: 0.24 }, { transform: `rotate(${a * 0.7}deg)`, offset: 0.52 }, { transform: `rotate(${-a * 0.35}deg)`, offset: 0.72 }, { transform: `rotate(${a * 0.15}deg)`, offset: 0.87 }, { transform: 'none' }], { duration: 1050, easing: 'ease-in-out' });
      });
      void racks.offsetWidth; all.forEach((el) => el.classList.remove('new'));
      picks.forEach((p) => { const i = +p.dataset.i, m = keep(PICKS[i][0], [i]).length; p.querySelector('.n').textContent = m; p.disabled = !m && !on.has(i); p.setAttribute(p.matches('.hrb') ? 'aria-pressed' : 'aria-checked', on.has(i)); });
      says.textContent = `Showing ${list.length} of ${SHELF.length}`;
    };
    c.press('[data-i]', (p) => {
      const i = +p.dataset.i, yes = !on.has(i); [...on].forEach((k) => PICKS[k][0] === PICKS[i][0] && on.delete(k)); if (yes) on.add(i);
      if (yes && p.matches('.hrb')) { const g = p.querySelector('.bot').parentElement; g.classList.remove('go'); void g.offsetWidth; if (!c.calm) g.classList.add('go'); }
      const rail = p.closest('.fherbs, .frail'); if (c.narrow) rail.scrollTo({ left: p.offsetLeft - rail.clientWidth / 2 + p.offsetWidth / 2, behavior: c.calm ? 'auto' : 'smooth' });
      lay();
    });
    c.press('.clr', () => { on.clear(); lay(); });
    c.size(() => lay(true));
    c.demo(async (d) => { await d.wait(800); await d.tap(picks.find((p) => p.dataset.i === '0')); await d.wait(2000); await d.tap(picks.find((p) => p.dataset.i === '10')); await d.wait(2200); await d.tap(picks.find((p) => p.dataset.i === '0')); await d.wait(1900); await d.tap(c.$('.clr')); });
  },
};
