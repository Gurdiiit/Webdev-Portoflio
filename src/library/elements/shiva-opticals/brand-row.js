// The brands in one row. It moves with the finger or with the two round buttons.
import { css, html, slides } from '../../kit.js';
import store, { ic } from './_store.js';

const BRANDS = ['Burberry', 'Cartier', 'Gucci', 'Marc Jacobs', 'Masunaga', 'Maybach', 'Miu Miu', 'Mont Blanc'];
export default {
  store,
  css: css`
.w { position: absolute; inset: 0; display: flex; align-items: center; gap: 14px; padding: 0 22px; } .nudge { flex: none; display: grid; place-items: center; width: 46px; height: 46px; border-radius: 50%; transition: transform .35s var(--e), opacity .25s; } .nudge:first-child .i { rotate: 180deg; } .nudge:is(:active, .is-down) { transform: scale(.88); } .nudge[disabled] { opacity: .35; cursor: default; }
.track { flex: 1; display: flex; gap: 12px; min-width: 0; overflow: auto hidden; overscroll-behavior-x: contain; scrollbar-width: none; scroll-snap-type: x mandatory; border-radius: 22px; } .track::-webkit-scrollbar { display: none; } .track > a { flex: 0 0 calc((100% - 60px) / 6); display: grid; place-items: center; height: 92px; border: 1px solid var(--line); border-radius: 22px; background: var(--surface); font-size: 26px; scroll-snap-align: start; transition: background-color .3s, color .3s; } .track > a:is(:hover, .is-over) { background: #1d4042; color: var(--gold-hi); }
@container stage (max-width: 749px) { .w { padding: 0 12px; gap: 9px; } .nudge { width: 42px; height: 42px; } .track { gap: 9px; } .track > a { flex-basis: calc((100% - 9px) / 2); height: 84px; font-size: 21px; } }`,
  html: html`<div class="w"><button class="nudge glass" aria-label="Brands before" data-go="-1">${ic.arrow(18)}</button><div class="track">${BRANDS.map((b) => `<a class="serif" href="#" data-note="Opens ${b}">${b}</a>`).join('')}</div><button class="nudge glass" aria-label="More brands" data-go="1">${ic.arrow(18)}</button></div>`,
  start(c) {
    const track = c.$('.track'), [before, after] = c.$$('[data-go]');
    const s = slides(c, '.track');
    const ends = () => { before.disabled = track.scrollLeft < 4; after.disabled = track.scrollLeft > track.scrollWidth - track.clientWidth - 4; };
    c.on(track, 'scroll', ends); c.size(ends);
    c.press('[data-go]', (b) => s.go(s.i + +b.dataset.go * (c.narrow ? 2 : 1)));
    c.demo(async (d) => { await d.tap(after); await d.wait(700); await d.tap(after); await d.wait(900); await d.tap(before); await d.wait(700); await d.tap(before); });
  },
};
