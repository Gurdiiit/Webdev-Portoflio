// 116 pixels of ivory cloth at the top, 66 once the page has moved, and a spool that unwinds.
import { css } from '../../kit.js';
import store, { ic } from './_store.js';
import { header, headerCss, pull, wind } from './_header.js';
import { best, homeCss, parcel } from './_home.js';

const strip = `<div class="marq fab-haldi st-h"><div class="kmarq">${`<span>Handmade in Kashipur, Uttarakhand</span><svg class="xst" viewBox="0 0 10 10"><path d="M1 1l8 8M9 1L1 9"/></svg>`.repeat(12)}</div></div>`;
export default {
  store,
  css: headerCss + homeCss + css`
.marq { position: absolute; left: 0; right: 0; top: 0; z-index: 11; }
.page { padding-top: 154px; }
.hdr { top: 38px; }
.is-compact .hdr { transform: translateY(-38px); } .hdr { transition: transform .3s cubic-bezier(.2,.8,.2,1); }
.is-compact .marq { transform: translateY(-100%); } .marq { transition: transform .3s cubic-bezier(.2,.8,.2,1); }
@container stage (max-width: 749px) { .page { padding-top: 122px; } }`,
  html: `<div class="page">${parcel}${best}</div>${strip}${header({ after: pull })}`,
  start(c) {
    const all = c.$('.all');
    const page = c.pass('.page', (y, t) => { const on = y > 40; all.classList.toggle('is-compact', on); all.classList.toggle('compact', on); wind(c, t); });
    c.press('.pull, .logo', () => page.to(0));
    c.press('[data-shop]', () => page.to(c.narrow ? 470 : 560));
    c.press('.nl[data-nav], [data-menu]', () => c.note('Opens the menu'));
    c.press('[data-cart]', () => c.note('Opens the cart'));
  },
};
