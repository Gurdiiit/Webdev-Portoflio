// The store's product page, as far as the elements that live on it need it.
import { css, html, pic } from '../../kit.js';
import { ic } from './_store.js';

export const COST = 20330;
export const COLOURS = [
  { id: 'brown', name: 'Brown · 2581/O1', word: 'Brown', pics: ['shiva-prada-02v', 'shiva-02v-turned', 'shiva-02v-side'] },
  { id: 'havana', name: 'Brown · 2AU1/O1', word: 'Dark brown Havana', pics: ['shiva-02v-havana', 'shiva-02v-havana-turned'] },
  { id: 'grey', name: 'Grey', word: 'Grey', pics: ['shiva-prada-02v-grey', 'shiva-02v-grey-turned'], chip: true },
];
export const price = (n) => `₹${n.toLocaleString('en-IN')}.00`;
export const chips = html`<div class="chips" role="group" aria-label="Colour">${COLOURS.map((k, i) => `<button class="chip" aria-pressed="${!i}" data-colour="${i}">${k.chip ? `<img src="${pic(k.pics[0])}" alt="">` : ''}${k.name}</button>`).join('')}</div>`;
export const views = html`<figure class="view"><img src="${pic(COLOURS[0].pics[0])}" alt="" data-view></figure><div class="thumbs" role="group" aria-label="Pictures">${COLOURS[0].pics.map((p, i) => `<button class="thumb" aria-pressed="${!i}" data-thumb="${i}" aria-label="Picture ${i + 1}"><img src="${pic(p)}" alt=""></button>`).join('')}</div>`;
export const top = html`<section class="pp"><nav class="crumbs" aria-label="Breadcrumb"><a href="#">Home</a><i>/</i><a href="#">Shop eyewear</a><i>/</i><span>Prada</span></nav><div class="left">${views}</div>
<div class="tell"><h4 class="serif">Prada</h4><p class="model">02V</p><p>Category: Optical</p><p class="cost">${price(COST)}</p><p class="small">Prescription lenses are priced separately where available.</p>${chips}
<div class="buy"><label><span>Quantity</span><span class="num"><button aria-label="One less" data-by="-1">−</button><output data-n>1</output><button aria-label="One more" data-by="1">+</button></span></label><button class="gold" data-buy><b>Add frame to tray</b></button></div>
<div class="panel"><h5 class="serif">Made for your vision</h5><p>Start with your chosen frame. Prescription lenses are configured separately, with clear choices and an itemized review.</p></div></div></section>`;
export const rows = html`<section class="rows"><div class="fold-row"><b>How prescription ordering works</b>${ic.down(17)}</div><p class="how">The standard purchase is for the frame only. Prescription lenses are chosen and priced separately.</p><a class="fold-row" href="#"><u>Request home testing</u>${ic.arrow(17)}</a><div class="fold-row"><b>Details &amp; dimensions</b>${ic.down(17)}</div><dl class="dims">${[['Lens', '51 mm'], ['Bridge', '22 mm'], ['Temple', '140 mm'], ['Shape', 'Round'], ['Gender', 'Unisex'], ['Origin', 'Italy']].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></section>`;

export const productCss = css`
.pp { display: grid; grid-template-columns: minmax(0, 1.12fr) minmax(0, 1fr); gap: 14px 52px; padding: 0 34px; } .crumbs { grid-column: 1 / -1; display: flex; gap: 9px; color: var(--muted); font-size: 12.5px; } .crumbs i { font-style: normal; }
.view { height: 350px; border-radius: 24px; background: #fff; overflow: hidden; } .view img { width: 100%; height: 100%; padding: 18px 46px; object-fit: contain; }
.thumbs { display: flex; gap: 10px; margin-top: 12px; } .thumb { width: 84px; height: 70px; padding: 8px; border-radius: 13px; background: #fff; box-shadow: 0 0 0 0 var(--gold); transition: box-shadow .25s, transform .35s var(--e); } .thumb img { width: 100%; height: 100%; object-fit: contain; } .thumb[aria-pressed='true'] { box-shadow: 0 0 0 2.5px var(--gold); } .thumb:is(:active, .is-down) { transform: scale(.94); }
.tell { color: var(--muted); font-size: 13px; } .tell h4 { color: var(--ink); font-size: 40px; } .model { margin: 4px 0; font-size: 15px; } .cost { margin: 12px 0 4px; color: var(--ink); font-size: 20px; font-weight: 600; font-variant-numeric: tabular-nums; } .small { font-size: 12px; }
.chips { display: flex; flex-wrap: wrap; gap: 9px; margin: 16px 0; } .chip { display: flex; align-items: center; gap: 9px; height: 50px; padding: 0 15px; border-radius: 14px; border: 1px solid var(--ctl); color: var(--ink); font-size: 13px; font-weight: 500; transition: border-color .25s, box-shadow .25s, transform .35s var(--e); } .chip img { width: 54px; height: 36px; margin-left: -8px; padding: 3px; border-radius: 9px; background: #fff; object-fit: contain; } .chip[aria-pressed='true'] { border-color: var(--gold); box-shadow: 0 0 0 1px var(--gold); } .chip:is(:active, .is-down) { transform: scale(.96); }
.buy { display: flex; align-items: end; gap: 12px; } .buy label { display: grid; gap: 6px; color: var(--ink); } .num { display: flex; align-items: center; height: 48px; border: 1px solid var(--ctl); border-radius: 12px; background: var(--surface); color: var(--ink); } .num button { width: 38px; height: 46px; font-size: 18px; } .num output { min-width: 22px; text-align: center; font-size: 15px; font-weight: 500; } .buy .gold { flex: 1; } .gold b { font-weight: 600; }
.panel { margin-top: 20px; padding: 20px 22px; border: 1px solid var(--line); border-radius: 20px; background: var(--surface); } .panel h5 { margin: 0 0 8px; color: var(--ink); font-size: 26px; }
.rows { padding: 44px 34px 0; } .fold-row { display: flex; align-items: center; justify-content: space-between; height: 58px; border-bottom: 1px solid var(--line); font-size: 15px; } .fold-row u { text-underline-offset: 4px; } .fold-row b { font-weight: 600; } .how { padding: 16px 0; border-bottom: 1px solid var(--line); color: var(--muted); } .dims { display: grid; grid-template-columns: repeat(6, 1fr); gap: 14px; padding: 20px 0; } .dims dt { color: var(--muted); font-size: 12.5px; } .dims dd { font-size: 16px; font-weight: 500; }
@container stage (max-width: 749px) {
  .pp { display: block; padding: 0 16px; } .crumbs { margin-bottom: 10px; } .left { margin-bottom: 14px; } .view { height: 178px; border-radius: 20px; } .view img { padding: 12px 30px; } .thumbs { margin-top: 9px; gap: 8px; } .thumb { width: 58px; height: 48px; padding: 5px; border-radius: 11px; }
  .tell h4 { font-size: 30px; } .tell > p:not(.model, .cost), .small { display: none; } .model { display: inline; margin: 0; } .cost { margin: 5px 0 0; font-size: 18px; } .chips { gap: 7px; margin: 12px 0; } .chip { height: 42px; padding: 0 11px; font-size: 12px; } .chip img { width: 42px; height: 28px; margin-left: -5px; } .buy label > span:first-child { display: none; } .num button { width: 34px; } .buy { gap: 9px; } .buy .gold { padding: 0 12px; }
  .panel { padding: 16px 18px; } .panel h5 { font-size: 23px; } .rows { padding: 16px 16px 0; } .dims { grid-template-columns: repeat(3, 1fr); }
}
`;
