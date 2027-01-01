// The studio's home page, as far as the elements that stand on a page need it.
import { css, html, pic } from '../../kit.js';
import { star, wood } from './_store.js';

export const hero = html`<section class="hero"><div class="copy"><p class="caps">${star(17)} Diwali / The coaster edit</p><h4 class="serif">Small pieces.<br>A world of <em>character.</em></h4><p class="say">A little wood. A little colour. A thoughtful way to begin. Explore Blue Pearl coasters, the first step into the Woodizm world.</p>${wood('Explore coasters', 'data-shop')}</div>
<div class="art"><figure class="arch"><img src="${pic('woodizm-coasters')}" alt=""></figure>
<div class="note" data-push><p>Nature has<br>the best</p><em>ideas.</em><svg viewBox="0 0 40 8" width="44" height="9" fill="none" stroke="#34616a" stroke-width="1.4" stroke-linecap="round" aria-hidden="true"><path d="M2 5c4-4 6 3 10 0s6-3 9 0 6 2 9-1 5-1 8 1"/></svg></div>
<figure class="pola" data-push><img src="${pic('woodizm-table')}" alt=""><figcaption>Step into<br>the Woodizm world.</figcaption></figure></div></section>`;
export const RIBBON = ['The beauty is in the grain', 'The joy is in the colour', 'Woodizm Studio'];
export const TILES = [
  { pic: 'woodizm-oreo-table', kind: 'Tables', name: 'Oreo Cookie Centre Table', out: true },
  { pic: 'woodizm-cherry-clock', kind: 'Clocks', name: '“Cherry on the cake” resin Wall Clock' },
  { pic: 'woodizm-bark-clock', kind: 'Clocks', name: 'Resin Wall Clock' },
  { pic: 'woodizm-sea-clock', kind: 'Clocks', name: 'Resin Wall Clock' },
];
export const homeCss = css`
.hero { position: relative; height: 560px; }
.copy { position: absolute; left: 5%; top: 44px; width: 44%; } .copy .caps { display: flex; align-items: center; gap: 14px; }
.copy h4 { margin: 22px 0 22px; font-size: min(74px, 5.2cqw); white-space: nowrap; } .copy h4 em { letter-spacing: -.04em; }
.say { max-width: 25em; margin-bottom: 26px; font-size: 16px; }
.art { position: absolute; right: 5%; top: 30px; width: 45%; height: 470px; }
.arch { position: absolute; inset: 0; border-radius: 46% 45% 6px 6px / 52% 50% 6px 6px; overflow: hidden; background: var(--dark); } .arch img { position: absolute; left: 50%; top: -3%; height: 106%; width: auto; min-width: 106%; max-width: none; object-fit: cover; translate: -50% 0; }
.note { position: absolute; right: -22px; top: 26px; width: 138px; height: 138px; padding: 17px 10px; text-align: center; background: var(--blue); border: 1px solid #28728744; box-shadow: 6px 8px 0 #34251f20; color: #1f3b44; rotate: 9deg; } .note p { font-size: 10.5px; font-weight: 600; letter-spacing: .1em; line-height: 1.35; text-transform: uppercase; } .note em { display: block; margin: 7px 0 6px; font-size: 32px; } .note svg { margin: 0 auto; }
.pola { position: absolute; left: -46px; bottom: -18px; width: 136px; padding: 9px 9px 12px; background: var(--cream); box-shadow: 0 10px 22px #34251f45; rotate: -10deg; } .pola img { width: 100%; height: 112px; object-fit: cover; } .pola figcaption { margin-top: 9px; font-size: 8.5px; font-weight: 600; letter-spacing: .09em; line-height: 1.35; text-align: center; text-transform: uppercase; }
@container stage (max-width: 749px) {
  .hero { height: auto; padding: 22px 18px 34px; } .copy { position: static; width: auto; } .copy h4 { margin: 14px 0; font-size: 41px; white-space: normal; } .say { font-size: 14.5px; margin-bottom: 16px; }
  .art { position: relative; right: 0; top: 0; width: 100%; height: 290px; margin-top: 22px; } .note { right: -8px; top: 0; width: 104px; height: 104px; padding: 11px 6px; } .note p { font-size: 8.5px; } .note em { font-size: 25px; margin: 5px 0; } .pola { left: -4px; bottom: -10px; width: 104px; padding: 7px 7px 9px; } .pola img { height: 78px; } .pola figcaption { font-size: 6.5px; }
}
`;
