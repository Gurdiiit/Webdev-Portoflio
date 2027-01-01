// The store's header: ivory cloth with a stitched hem, and the green tab with its spool of
// thread, which drops out from under it once the page has moved.
import { css, html } from '../../kit.js';
import { ic, sw } from './_store.js';

export const NAV = ['Hair', 'Skin', 'Bath & Body', 'Ranges & Gifts'];
const spool = '<span class="spool"><svg viewBox="0 0 34 34" aria-hidden="true"><circle class="fl" cx="17" cy="17" r="15.5"/><circle class="yarn" cx="17" cy="17" r="14.2"/><circle class="wind" cx="17" cy="17" r="12"/><path class="feed" d="M31.20 17 V 36.5"/><g class="hub"><circle cx="17" cy="17" r="4.2"/><circle class="ho" cx="17" cy="14.6" r=".9"/><circle class="ho" cx="19.1" cy="18.2" r=".9"/><circle class="ho" cx="14.9" cy="18.2" r=".9"/></g></svg></span>';
export const pull = html`<span class="pull-w"><button class="pull" aria-label="Back to the top"><svg class="pull-st" aria-hidden="true"><rect class="pk"/><rect class="sn"/></svg>${spool}<span class="pull-t">Top · <span data-far>0</span>%</span></button></span>`;
// t is how far down the page is, 0 to 1
export const wind = (c, t) => {
  const p = c.$('.pull');
  p.classList.toggle('on', t > 0.04);
  p.style.setProperty('--t', t.toFixed(4));
  c.$('[data-far]').textContent = Math.round(t * 100);
};

export const header = ({ after = '', bar = '' } = {}) => html`<header class="hdr"><div class="hdr-bar"><div class="hdr-in">
<a class="logo" href="#" aria-label="Khadi India"></a>
<nav class="nav" aria-label="Main">${NAV.map((n, i) => `<button class="nl" aria-expanded="false" data-nav="${i}">${n}${ic('down', 14)}</button>`).join('')}<a class="nl" href="#">Our Story</a><a class="nl" href="#">Best Sellers</a></nav>
<div class="acts"><button class="ib ib-plain" aria-label="Search" data-note="Opens the search">${sw}${ic('search', 21)}</button><button class="ib ib-plain hide-sm" aria-label="Wishlist" data-note="Opens the wishlist">${sw}${ic('heart', 21)}<span class="cnt cnt-abs">0</span></button><button class="btn btn-haldi btn-sm" aria-label="Cart" data-cart>${sw}${ic('bag', 18)}<span data-count>0</span></button><button class="ib menu-btn" aria-label="Menu" data-menu>${sw}${ic('menu')}</button></div>
</div>${bar}</div>${after}</header>`;

export const headerCss = css`
.hdr { position: absolute; left: 0; right: 0; top: 0; z-index: 10; --hh: 116px; }
.hdr .cnt-abs { top: -2px; right: -2px; box-shadow: 0 0 0 2px #fbf8f2; }
.acts .btn-haldi { margin-left: 6px; } .menu-btn { margin-left: 4px; }
.nl { gap: 6px; }
.pull { --t: 0; }
.pull-st .sn { clip-path: inset(-14px calc((1 - var(--t)) * 100%) -14px -6px); }
.spool .yarn, .spool .wind { transform: scale(calc(1 - .5 * var(--t))); }
.spool .hub { transform: rotate(calc(var(--t) * 1080deg)); }
@container stage (max-width: 749px) { .hdr .logo, .compact .hdr .logo { width: 126px; } .acts { gap: 5px; } .acts .ib { width: 40px; } .acts .btn-haldi { margin: 0; } .hdr-in { padding: 0 14px; } }
@container stage (max-width: 349px) { .hdr .logo, .compact .hdr .logo { width: 108px; } .acts { gap: 2px; } .hdr-in { gap: 6px; padding: 0 10px; } }
`;
