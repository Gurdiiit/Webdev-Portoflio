// The restaurant's header: a slab of terracotta that gives up 34 pixels, little by little, as
// the page moves under it.
import { css, html, pic } from '../../kit.js';
import { ic, leaf } from './_store.js';

export const header = ({ after = '' } = {}) => html`<header class="slab"><div class="bar terra"><a class="mark" href="#" aria-label="Tanjore"><img class="k" src="${pic('tanjore-kolam')}" alt=""><img class="w" src="${pic('tanjore-wordmark')}" alt=""></a>
<nav aria-label="Main"><a href="#" aria-current="page">Menu</a><a href="#">Visit</a><a href="#">Catering</a></nav>
<span class="end">${leaf('Your enquiries', 'data-note="Opens your enquiries"', 'small')}<button class="more" data-menu aria-expanded="false"><span class="long">Explore Tanjore</span><span class="short">Menu</span>${ic.down()}</button></span></div>${after}</header>`;

export const headerCss = css`
.slab { position: absolute; z-index: 10; left: 24px; right: 24px; top: 12px; --p: 0; }
.bar { display: flex; align-items: center; height: calc(92px - 34px * var(--p)); padding: 0 24px; border: 1px solid #edc1a66b; border-radius: 28px; box-shadow: inset 0 1px 1px #ffd8b933, 0 9px 25px #25282529; }
.mark { display: flex; align-items: center; gap: 12px; } .k { width: calc(50px - 14px * var(--p)); height: auto; } .w { width: calc(150px - 38px * var(--p)); height: auto; }
.bar nav { display: flex; gap: 26px; margin-left: 30px; font-size: 14.5px; font-weight: 500; } .bar nav a { position: relative; padding: 8px 0; } .bar nav a::after { content: ''; position: absolute; left: 50%; bottom: -1px; width: 6px; height: 6px; margin-left: -3px; background: var(--pale); rotate: 45deg; opacity: 0; transition: opacity .25s, transform .4s var(--e); transform: scale(.3); } .bar nav a:is(:hover, .is-over, [aria-current])::after { opacity: 1; transform: none; }
.end { display: flex; align-items: center; gap: 24px; margin-left: auto; } .small { height: calc(38px - 6px * var(--p)); padding: 0 16px 0 22px; font-size: 12.5px; }
.more { display: flex; align-items: center; gap: 9px; height: calc(42px - 6px * var(--p)); padding: 0 17px; border-radius: 26px; box-shadow: inset 0 0 0 1px #fafbf98c; font-size: 13.5px; font-weight: 500; transition: background-color .25s; } .more:is(:hover, .is-over, [aria-expanded='true']) { background: #ffffff1f; } .more svg { transition: transform .4s var(--e); } .more[aria-expanded='true'] svg { transform: rotate(180deg); }
.short { display: none; }
@container stage (min-width: 750px) and (max-width: 959px) { .bar { padding: 0 18px; } .mark { gap: 9px; } .k { width: calc(42px - 8px * var(--p)); } .w { width: calc(124px - 14px * var(--p)); } .bar nav { gap: 19px; margin-left: 24px; font-size: 14px; } .end { gap: 14px; } .small { padding: 0 15px 0 20px; } .more { padding: 0 14px; font-size: 13px; } }
@container stage (min-width: 750px) and (max-width: 860px) { .end { gap: 12px; } .end .go { display: none; } .small { padding: 0 17px 0 19px; } }
@container stage (max-width: 749px) {
  .slab { left: 10px; right: 10px; top: 8px; } .bar { height: calc(76px - 20px * var(--p)); padding: 0 12px; border-radius: 22px; } .bar nav, .long, .more svg { display: none; } .short { display: inline; } .end { gap: 8px; } .mark { gap: 6px; } .k { width: calc(26px - 3px * var(--p)); } .w { width: calc(78px - 8px * var(--p)); } .small { height: 34px; padding: 0 12px 0 13px; font-size: 11px; } .small .go { display: none; } .more { height: 36px; padding: 0 11px; font-size: 13px; }
}
`;
