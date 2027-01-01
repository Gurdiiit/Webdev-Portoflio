// The studio's header: paper, a dark hairline, the bag counted in a circle.
import { css, html, icon, pic } from '../../kit.js';
import { ic } from './_store.js';

export const bag = (s = 21) => icon('<path d="M6 8h12l1 13H5z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>', s, 1.5);
export const header = html`<p class="line caps">Wood · Resin · A little imagination</p><header class="head"><button class="m" aria-label="Menu" aria-expanded="false" data-menu>${ic.menu(24)}</button><a class="logo" href="#" aria-label="Woodizm Studio"><img src="${pic('woodizm-logo')}" alt=""></a>
<nav aria-label="Main"><a href="#">Explore the collection</a><a href="#">For gifting</a><a href="#">Inside Woodizm</a><a href="#">A piece for you</a></nav>
<div class="acts"><button aria-label="Search" data-note="Opens the search">${ic.search(21)}</button><button class="bag" aria-label="Your bag" data-cart>${bag()}<b data-count>0</b></button></div></header>`;
export const headerCss = css`
.top { position: absolute; z-index: 10; left: 0; right: 0; top: 0; background: var(--paper); box-shadow: 0 1px 0 var(--ink); }
.line { height: 34px; padding: 0 28px; border-bottom: 1px solid var(--line); line-height: 34px; }
.head { display: flex; align-items: center; justify-content: space-between; height: 92px; padding: 0 28px; } .logo img { width: 78px; height: auto; } .head nav { display: flex; gap: 30px; font-size: 13.5px; font-weight: 500; }
.acts { display: flex; align-items: center; gap: 6px; } .acts button, .m { display: grid; place-items: center; min-width: 42px; height: 42px; } .acts .bag { display: flex; align-items: center; gap: 8px; } .bag b { display: grid; place-items: center; width: 24px; height: 24px; border: 1px solid var(--line); border-radius: 50%; font-size: 11px; font-weight: 700; } .m { display: none; }
@container stage (max-width: 749px) { .line { height: 28px; padding: 0 18px; font-size: 8.5px; line-height: 28px; } .head { height: 76px; padding: 0 10px; } .head nav { display: none; } .m { display: grid; } .logo { position: absolute; left: 50%; translate: -50% 0; } .logo img { width: 62px; } .acts { gap: 0; } }
`;
