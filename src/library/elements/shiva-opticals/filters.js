// The counts are worked out from what the other filters leave, so a number is always what a
// press would give. Frames that stay glide to their new place.
import { again, css, html } from '../../kit.js';
import store, { ic } from './_store.js';
import { adds, card, cardCss, compares } from './_card.js';
import { SHELF } from './_home.js';

const uniq = (get) => [...new Set(SHELF.map(get))];
const KINDS = [['Brand', (f) => f.brand], ['Shape', (f) => f.shape], ['Availability', (f) => (f.sold ? 'Out of stock' : 'In stock')]];
export default {
  store,
  css: cardCss + css`
.wrap { position: absolute; inset: 0; display: grid; grid-template-columns: 210px 1fr; grid-template-rows: auto minmax(0, 1fr); gap: 26px; padding: 26px 28px 0; }
.top { grid-column: 1 / -1; display: flex; align-items: end; justify-content: space-between; padding-bottom: 14px; border-bottom: 1px solid var(--line); } .top h4 { font-size: 40px; } .top p { color: var(--muted); } .top b { color: var(--ink); font-weight: 600; }
.side h5 { display: flex; justify-content: space-between; margin: 0; font-size: 14.5px; font-weight: 600; } .side fieldset + fieldset { margin-top: 12px; padding-top: 12px; border-top: 1px solid var(--line); }
.opt { display: flex; align-items: center; gap: 10px; width: 100%; height: 29px; font-size: 13.5px; text-align: left; transition: opacity .25s; } .opt i { display: grid; place-items: center; width: 17px; height: 17px; border: 1px solid var(--ctl); border-radius: 5px; transition: background-color .2s, border-color .2s; } .opt i svg { opacity: 0; transform: scale(.4); transition: transform .35s var(--e), opacity .15s; } .opt span { flex: 1; } .opt b { color: var(--muted); font-weight: 400; font-variant-numeric: tabular-nums; } .opt[aria-pressed='true'] i { background: var(--gold); border-color: var(--gold); color: var(--on-gold); } .opt[aria-pressed='true'] svg { opacity: 1; transform: none; } .opt[data-n='0']:not([aria-pressed='true']) { opacity: .38; }
.clear { color: var(--muted); font-size: 12.5px; text-decoration: underline; text-underline-offset: 3px; opacity: 0; transition: opacity .2s; } .is-set .clear { opacity: 1; }
.grid { position: relative; } .card { position: absolute; left: 0; top: 0; width: 250px; height: 424px; transition: transform .55s var(--e), opacity .25s; will-change: transform; } .card.is-off { opacity: 0; pointer-events: none; } .pic { height: 166px; }
@container stage (max-width: 749px) {
  .wrap { display: block; padding: 18px 14px 0; } .top { padding-bottom: 10px; } .top h4 { font-size: 30px; }
  .side { display: flex; flex-wrap: wrap; gap: 7px; padding: 12px 0; } .side fieldset { display: contents; } .side h5, .opt i { display: none; } .opt { width: auto; height: 36px; padding: 0 12px; border-radius: 12px; box-shadow: inset 0 0 0 1px var(--line); font-size: 13px; gap: 7px; } .opt[aria-pressed='true'] { background: var(--gold); color: var(--on-gold); box-shadow: none; } .opt[aria-pressed='true'] b { color: inherit; } .opt[data-k='0'] { display: none; }
  .card { height: 396px; } .pic { height: 118px; } .pic img { padding: 34px 6px 0; } .pic small, dd i { display: none; } .pic em { left: 8px; top: 9px; bottom: auto; } .cmp { height: 32px; padding: 0 9px; font-size: 0; gap: 0; } .info { padding: 11px 10px 10px; font-size: 12px; } dl div + div { padding-left: 6px; } dt { font-size: 10.5px; } dd { font-size: 12.5px; } .cost { font-size: 11px; } .cost b { font-size: 15px; } .add { font-size: 13px; }
}`,
  html: html`<div class="wrap"><header class="top"><h4 class="serif">Eye Glasses</h4><p><b data-left>${SHELF.length}</b> <span data-unit>pieces</span></p></header>
<div class="side">${KINDS.map(([t, get], k) => `<fieldset><h5>${t}${k ? '' : '<button class="clear">Clear all</button>'}</h5>${uniq(get).map((v) => `<button class="opt" aria-pressed="false" data-k="${k}" data-v="${v}"><i><svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m3 8.5 3.2 3.2L13 4.8"/></svg></i><span>${v}</span><b>0</b></button>`).join('')}</fieldset>`).join('')}</div>
<div class="grid">${SHELF.map(card).join('')}</div></div>`,
  start(c) {
    const on = KINDS.map(() => new Set()), cards = c.$$('.card'), opts = c.$$('.opt'), left = c.$('[data-left]');
    const fits = (f, skip = -1) => KINDS.every(([, get], k) => k === skip || !on[k].size || on[k].has(get(f)));
    const lay = () => {
      const w = c.$('.grid').offsetWidth, per = c.narrow ? 2 : Math.max(2, Math.floor((w + 14) / 240)), gap = c.narrow ? 8 : 14, cw = (w - gap * (per - 1)) / per;
      let n = 0;
      cards.forEach((el, i) => { const ok = fits(SHELF[i]); el.classList.toggle('is-off', !ok); el.toggleAttribute('inert', !ok); el.style.width = `${cw}px`; if (!ok) return; el.style.transform = `translate3d(${(n % per) * (cw + gap)}px, ${Math.floor(n / per) * ((c.narrow ? 396 : 424) + gap)}px, 0)`; n++; });
      if (left.textContent !== `${n}`) { left.textContent = n; c.$('[data-unit]').textContent = n === 1 ? 'piece' : 'pieces'; again(left, 'pops'); }
      opts.forEach((o) => { const k = +o.dataset.k, get = KINDS[k][1], m = SHELF.filter((f) => fits(f, k) && get(f) === o.dataset.v).length; o.dataset.n = m; o.lastChild.textContent = m; });
      c.$('.wrap').classList.toggle('is-set', on.some((s) => s.size));
    };
    c.press('.opt', (o) => { const s = on[+o.dataset.k], v = o.dataset.v, yes = !s.has(v); if (yes && o.dataset.n === '0') return; yes ? s.add(v) : s.delete(v); o.setAttribute('aria-pressed', yes); lay(); });
    c.press('.clear', () => { on.forEach((s) => s.clear()); opts.forEach((o) => o.setAttribute('aria-pressed', false)); lay(); });
    adds(c); compares(c);
    c.size(lay);
    c.demo(async (d) => { const cat = opts.find((o) => o.dataset.v === 'Round'), stock = opts.find((o) => o.dataset.v === 'Cat eye'); await d.tap(cat); await d.wait(1200); await d.tap(stock); await d.wait(1200); await d.tap(cat); await d.wait(900); await d.tap(stock); });
  },
};
