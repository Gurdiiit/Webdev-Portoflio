// The brands in one row. It moves with the finger or with the two round buttons.
import { css, html, shelf } from '../../kit.js';
import store, { ic } from './_store.js';

const BRANDS = ['Burberry', 'Cartier', 'Gucci', 'Marc Jacobs', 'Masunaga', 'Maybach', 'Miu Miu', 'Mont Blanc'];
export default {
  store,
  css: css`
.w { position: absolute; inset: 0; display: flex; align-items: center; gap: 14px; padding: 0 22px; } .nudge { flex: none; display: grid; place-items: center; width: 46px; height: 46px; border-radius: 50%; transition: transform .35s var(--e), opacity .25s; } .nudge:first-child .i { rotate: 180deg; } .nudge:is(:active, .is-down) { transform: scale(.88); } .nudge[aria-disabled='true'] { opacity: .35; cursor: default; }
.view { flex: 1; min-width: 0; container: view / inline-size; overflow: hidden; border-radius: 22px; } .track { display: flex; gap: 12px; width: max-content; will-change: transform; cursor: grab; } .track > a { width: calc((100cqw - 60px) / 6); display: grid; place-items: center; height: 92px; border: 1px solid var(--line); border-radius: 22px; background: var(--surface); font-size: clamp(18px, 2.85cqw, 26px); white-space: nowrap; transition: background-color .3s, color .3s; } .track > a:is(:hover, .is-over) { background: #1d4042; color: var(--gold-hi); } .track > a:focus-visible { outline-offset: -4px; }
@container stage (max-width: 749px) { .w { padding: 0 12px; gap: 9px; } .nudge { width: 42px; height: 42px; } .track { gap: 9px; } .track > a { width: calc((100cqw - 9px) / 2); height: 84px; font-size: min(21px, 9.1cqw); } }`,
  html: html`<div class="w"><button class="nudge glass" aria-label="Brands before" data-go="-1">${ic.arrow(18)}</button><div class="view"><div class="track">${BRANDS.map((b) => `<a class="serif" href="#" data-note="Opens ${b}">${b}</a>`).join('')}</div></div><button class="nudge glass" aria-label="More brands" data-go="1">${ic.arrow(18)}</button></div>`,
  start(c) {
    const [before, after] = c.$$('[data-go]');
    const s = shelf(c, '.track', (t, x, far) => { before.setAttribute('aria-disabled', x < 4); after.setAttribute('aria-disabled', x > far - 4); });
    c.press('[data-go]', (b) => s.by(+b.dataset.go * 2));
    c.demo(async (d) => { await d.tap(after); await d.wait(1500); await d.tap(before); });
  },
};
