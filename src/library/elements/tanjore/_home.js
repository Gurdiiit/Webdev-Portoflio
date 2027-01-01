// The restaurant's home page, as far as the elements that stand on a page need it.
import { css, html, pic } from '../../kit.js';
import { clay, leaf } from './_store.js';

export const hero = html`<section class="hero"><div class="copy"><h4 class="serif">A taste of the South.<em>A table at Tanjore.</em></h4><p>Crisp dosas, familiar favourites and filter coffee, with a little time to linger in GK1.</p>
<div class="row">${leaf('Explore the menu', 'data-shop', 'big')}${clay('Visit Tanjore', 'data-note="Opens the address and the map"')}</div><small>100% vegetarian · GK1 M Block · Filter coffee</small></div>
<figure class="plate"><img src="${pic('tanjore-dosa')}" alt=""></figure><figure class="table terra"><img src="${pic('tanjore-room')}" alt=""><figcaption class="serif">Your South Delhi table.</figcaption></figure></section>`;

export const DISHES = [['tanjore-podi', 'Podi dosa'], ['tanjore-roast', 'Ghee roast dosa'], ['tanjore-thali', 'Thali']];
export const food = html`<section class="food"><h4 class="serif">Podi. Chettinad. <em>Murugan.</em></h4><p>A familiar favourite or something you haven’t tried yet. There’s more than one way to make a meal at Tanjore.</p>
<div class="three">${DISHES.map(([p]) => `<img src="${pic(p)}" alt="">`).join('')}</div></section>
<section class="again"><img src="${pic('tanjore-masala-dosa')}" alt=""><div><h4 class="serif">Find your <em>favourites.</em></h4><p>Breakfast, dosa, uttapam, rice and thali, sweet bites and coffee.</p>${leaf('Explore the menu', 'data-shop', 'big')}</div></section>`;

export const homeCss = css`
.hero { position: relative; height: 510px; }
.copy { position: absolute; left: 9%; top: 48px; width: min(440px, 39%); }
.copy h4, .food h4, .again h4 { font-size: 58px; } .copy h4 { font-size: min(58px, 4.5cqw); white-space: nowrap; } .copy h4 em { display: block; }
.copy > p { margin: 22px 0 28px; max-width: 25em; color: var(--muted); font-size: 16.5px; }
.row { display: flex; align-items: center; gap: 26px; padding-left: 8px; }
.big { height: 52px; font-size: 14.5px; }
.copy small { display: block; margin-top: 30px; color: var(--muted); font-size: 13px; }
.plate { position: absolute; right: 9%; top: 22px; width: 41%; height: 384px; border: 7px solid var(--red); border-radius: 130px 52px 110px 52px; overflow: hidden; box-shadow: 0 20px 44px -18px #25282580; } .plate img { width: 100%; height: 100%; object-fit: cover; }
.table { position: absolute; right: calc(9% - 26px); top: 262px; width: 196px; padding: 8px 8px 15px; border-radius: 28px; text-align: center; box-shadow: 0 16px 34px #25282540; } .table img { width: 100%; height: 124px; object-fit: cover; border-radius: 21px 21px 8px 8px; } .table figcaption { margin-top: 10px; font-size: 22px; }
.food { padding: 34px 9% 0; border-top: 1px solid var(--line); } .food h4, .again h4 { font-size: 46px; } .food p { margin: 12px 0 24px; max-width: 34em; }
.three { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; } .three img { width: 100%; aspect-ratio: 1.55; object-fit: cover; border-radius: 40px 60px 14px 14px; }
.again { display: grid; grid-template-columns: 1.1fr 1fr; gap: 50px; align-items: center; padding: 56px 9% 130px; } .again > img { width: 100%; border-radius: 34px 90px 34px 34px; } .again p { margin: 14px 0 26px; color: var(--muted); max-width: 24em; font-size: 16px; }
@container stage (min-width: 750px) and (max-width: 1080px) { .copy { left: 5%; width: 43%; } .plate { right: calc(5% + 18px); width: 42%; } .table { right: calc(5% - 8px); } .row { gap: 14px; padding-left: 6px; } .big { height: 48px; padding: 0 17px 0 25px; font-size: 13.5px; gap: 9px; } .row .clay { padding: 0 15px 0 18px; font-size: 13.5px; } .food, .again { padding-inline: 5%; } }
@container stage (min-width: 750px) and (max-width: 860px) { .row .go { display: none; } .row .big { padding: 0 22px 0 26px; } .row .clay { padding: 0 18px; } }
@container stage (max-width: 749px) {
  .hero { height: auto; padding: 14px 18px 30px; }
  .copy { position: static; width: auto; } .copy h4 { font-size: 35px; white-space: normal; } .copy > p { margin: 14px 0 20px; font-size: 15px; } .row { flex-wrap: wrap; gap: 14px 12px; padding-left: 6px; } .big { height: 46px; padding: 0 16px 0 24px; font-size: 13.5px; } .copy small { margin-top: 20px; font-size: 12px; }
  .plate { position: relative; inset: auto; right: auto; top: auto; width: 100%; height: 240px; margin-top: 24px; border-width: 5px; border-radius: 84px 34px 70px 34px; } .table { right: 4px; top: auto; bottom: 10px; width: 132px; padding: 6px 6px 10px; border-radius: 22px; } .table img { height: 80px; border-radius: 16px 16px 6px 6px; } .table figcaption { font-size: 16px; margin-top: 7px; }
  .food { padding: 26px 18px 0; } .food h4, .again h4 { font-size: 34px; } .three { grid-template-columns: 1fr; gap: 12px; } .three img { aspect-ratio: 2.1; }
  .again { grid-template-columns: 1fr; gap: 22px; padding: 30px 18px 120px; }
}
`;
