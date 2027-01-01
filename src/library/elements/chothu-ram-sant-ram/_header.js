// The site's header: one bar of steel glass, with search and the enquiry button always in it.
import { css, html } from '../../kit.js';
import { ic, mark } from './_store.js';

export const header = ({ panel = '' } = {}) => html`<header class="top glass"><div class="topbar"><a class="who" href="#" aria-label="Chothu Ram Sant Ram">${mark(44)}<span><b>Chothu Ram<br>Sant Ram</b><i>Precision tool traders</i></span></a>
<nav aria-label="Main"><button aria-expanded="false" data-nav="0">Catalogue${ic.down(13)}</button><button data-nav="1" aria-expanded="false">Brands${ic.down(13)}</button><a href="#">Our story</a><a href="#">Services</a><a href="#">My account</a></nav>
<label class="find"><span class="sr">Search tools or SKU</span><input type="search" placeholder="Search tools / SKU">${ic.search(17)}</label><button class="red ask" data-note="Opens the enquiry form"><span>Send an enquiry</span><i>↗</i></button><button class="m" aria-label="Menu" aria-expanded="false" data-menu>${ic.menu(24)}</button></div>${panel}</header>`;

export const wideCss = css`
.top { position: absolute; z-index: 10; left: 24px; right: 24px; top: 10px; border-radius: 20px; background: linear-gradient(135deg, #3a4a53fc, #1c292efc 55%, #2f3f47fc); }
.topbar { position: relative; z-index: 2; display: flex; align-items: center; height: 76px; padding: 0 14px 0 18px; gap: 26px; }
.who { display: flex; align-items: center; gap: 12px; } .who b { display: block; font-size: 12px; font-weight: 700; letter-spacing: .05em; line-height: 1.1; text-transform: uppercase; white-space: nowrap; } .who i { display: block; margin-top: 4px; color: var(--red); font-size: 7.5px; font-weight: 700; letter-spacing: .1em; text-transform: uppercase; }
.top nav { display: flex; gap: 2px; margin: 0 auto; } .top nav > * { display: flex; align-items: center; gap: 7px; height: 42px; padding: 0 12px; border-radius: 12px; font-size: 13.5px; font-weight: 600; white-space: nowrap; transition: background-color .2s; } .top nav > :is(:hover, .is-over, [aria-expanded='true']) { background: #ffffff14; } .top nav svg { transition: transform .35s var(--e); } .top nav [aria-expanded='true'] svg { transform: rotate(180deg); }
.find { position: relative; display: block; } .find input { width: 176px; height: 44px; padding: 0 40px 0 14px; border: 1px solid var(--rim); border-radius: 14px; background: #0f1416b0; font-size: 13px; outline: none; } .find input:focus { border-color: var(--red); } .find input::placeholder { color: var(--soft); } .find .i { position: absolute; right: 13px; top: 14px; pointer-events: none; }
.ask { flex: none; height: 46px; font-size: 13px; } .m { display: none; }
@container stage (max-width: 1100px) { .find { display: none; } }
@container stage (max-width: 749px) {
  .top { left: 8px; right: 8px; top: 8px; } .topbar { height: 60px; padding: 0 8px 0 10px; gap: 8px; } .top nav { display: none; } .who { margin-right: auto; gap: 9px; } .who svg { width: 36px; height: 36px; } .who b { font-size: 10px; } .who i { display: none; }
  .ask { height: 40px; padding: 0 12px; font-size: 11.5px; border-radius: 12px; } .ask i { display: none; } .m { display: grid; place-items: center; width: 42px; height: 42px; border-radius: 12px; }
}
@container stage (max-width: 345px) { .topbar { gap: 4px; padding: 0 5px 0 9px; } .who { gap: 7px; } .who b { font-size: 9.5px; } .ask { padding: 0 9px; font-size: 11px; } }
`;
// between a phone and a wide window the links don't fit: the theme shows its menu button there
export const headerCss = wideCss + css`
@container stage (min-width: 750px) and (max-width: 1100px) { .top nav { display: none; } .who { margin-right: auto; } .find { display: block; } .topbar { gap: 14px; } .m { display: grid; place-items: center; width: 44px; height: 44px; border-radius: 13px; } }
@container stage (min-width: 1101px) and (max-width: 1190px) { .find { display: none; } }
`;
