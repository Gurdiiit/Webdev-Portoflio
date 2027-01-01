// The store's header: one island of dark glass, 104 pixels tall at the top and 80 once the page
// has moved.
import { css, html } from '../../kit.js';
import { ic } from './_store.js';

export const NAV = ['Eyeglasses', 'Sunglasses'];
export const strip = html`<div class="strip"><span>Malviya Nagar, New Delhi<b> · Eyewear, with a personal touch</b></span><span class="wide">Visit the boutique →</span></div>`;
export const header = ({ after = '' } = {}) => html`<header class="island glass"><button class="m" aria-label="Menu" data-menu>${ic.menu(22)}</button><a class="logo" href="#" aria-label="Shiva Opticals"><i class="brand"></i></a>
<nav aria-label="Main">${NAV.map((n, i) => `<button aria-expanded="false" data-nav="${i}">${n}${ic.down(13)}</button>`).join('')}<a href="#">Contact lenses</a><a href="#">Brands</a><a href="#">Our story</a></nav>
<div class="acts"><button aria-label="Search" data-note="Opens the search">${ic.search()}</button><button aria-label="Your account" data-note="Opens your account">${ic.person()}</button><button aria-label="Your tray" data-cart>${ic.bag()}<b class="badge" data-count>0</b></button></div>${after}</header>`;

export const wideCss = css`
.strip { position: absolute; left: 0; right: 0; top: 0; height: 36px; padding: 0 28px; display: flex; align-items: center; justify-content: space-between; background: #1b4a49; font-size: 12.5px; font-weight: 500; }
.sv:not(.is-day) .island { background: linear-gradient(115deg, #29494af8, #153133fa 40%, #1b3a3bf8); }
.island { position: absolute; z-index: 10; left: 16px; right: 16px; top: 48px; height: 104px; padding: 0 28px; display: flex; align-items: center; justify-content: space-between; border-radius: 30px; transition: height .38s var(--e), border-radius .38s var(--e); }
.island::after { content: ''; position: absolute; inset: 0; z-index: -1; border-radius: inherit; background: linear-gradient(115deg, #ffffff18, transparent 34%, transparent 76%, #d4bb8a0b); box-shadow: inset 0 1px #ffffff21; }
.island .brand { display: block; width: 236px; height: 40px; transition: width .38s var(--e), height .38s var(--e); }
.is-compact .island { height: 80px; border-radius: 24px; } .is-compact .brand { width: 200px; height: 34px; }
.island nav { display: flex; gap: 4px; } .island nav > * { display: flex; align-items: center; gap: 7px; height: 42px; padding: 0 14px; border-radius: 12px; font-size: 14.5px; font-weight: 500; transition: background-color .2s; } .island nav > :is(:hover, .is-over, [aria-expanded='true']) { background: color-mix(in srgb, var(--surface) 40%, #fff1); }
.island nav svg { transition: transform .3s var(--e); } .island nav [aria-expanded='true'] svg { transform: rotate(180deg); }
.acts { display: flex; padding: 2px; border-radius: 18px; box-shadow: inset 0 0 0 1px var(--rim); } .acts button, .m { position: relative; display: grid; place-items: center; width: 44px; height: 44px; border-radius: 14px; transition: background-color .2s, transform .35s var(--e); } .acts button:is(:hover, .is-over) { background: #ffffff14; } .acts button:is(:active, .is-down) { transform: scale(.92); }
.acts .badge { right: 3px; top: 3px; } .m { display: none; }
@container stage (max-width: 749px) {
  .strip { justify-content: center; } .strip .wide, .strip b { display: none; }
  .island { left: 10px; right: 10px; top: 44px; height: 76px; padding: 0 12px 0 8px; border-radius: 24px; } .is-compact .island { height: 64px; border-radius: 20px; }
  .island nav { display: none; } .m { display: grid; } .island .brand { width: 132px; height: 24px; } .is-compact .brand { width: 120px; height: 22px; } .logo { margin-right: auto; margin-left: 4px; }
  .acts button { width: 38px; height: 38px; } .acts button:nth-child(2) { display: none; }
}
`;
// between a phone and a wide window the five links don't fit beside the name: the theme shows its
// menu button there, and smaller links on a small laptop
export const headerCss = wideCss + css`
@container stage (min-width: 750px) and (max-width: 1090px) { .island { height: 84px; padding: 0 18px; border-radius: 24px; } .is-compact .island { height: 68px; } .island nav { display: none; } .m { display: grid; } .logo { margin: 0 auto 0 8px; } .island .brand { width: 200px; height: 34px; } .is-compact .brand { width: 182px; height: 31px; } }
@container stage (min-width: 1091px) and (max-width: 1290px) { .island { padding: 0 20px; } .island nav { gap: 0; } .island nav > * { padding: 0 11px; font-size: 13.5px; } .island .brand { width: 200px; height: 34px; } }
`;
