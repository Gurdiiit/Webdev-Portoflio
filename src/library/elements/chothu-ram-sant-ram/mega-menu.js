// The bar opens downwards into one sheet of glass: tools by family, or by brand.
import { css, html } from '../../kit.js';
import store from './_store.js';
import { header, headerCss } from './_header.js';
import { FAMILIES, hero, homeCss } from './_home.js';

const chips = (list) => list.map((t) => `<a class="quiet" href="#">${t}<i>↗</i></a>`).join('');
const BRANDS = ['DESKAR', 'All brands'];
const PANEL = [
  `<div class="say"><p class="eye">Explore the range</p><h4>Find by tool.</h4><p>Compare specifications, then enquire with the exact requirement.</p><a class="under" href="#">All products ↗</a></div><div><p class="eye">Product families</p><div class="two">${chips(FAMILIES)}</div></div><div><p class="eye">Browse another way</p><div class="one">${chips(['Explore brands', 'All product families'])}</div></div>`,
  `<div class="say"><p class="eye">Explore the range</p><h4>Find by brand.</h4><p>Know the maker already? Go straight to its tools.</p><a class="under" href="#">All brands ↗</a></div><div><p class="eye">Brands</p><div class="two">${chips(BRANDS)}</div></div><div><p class="eye">Browse another way</p><div class="one">${chips(['Product catalogue', 'All product families'])}</div></div>`,
];
export default {
  store,
  css: headerCss + homeCss + css`
.page { padding-top: 104px; }
.fold { position: relative; height: 0; overflow: hidden; } .fold > div { display: grid; grid-template-columns: 1.05fr 1.5fr .8fr; gap: 40px; padding: 24px 24px 30px; } .fold.is-open { overflow: visible; }
.say h4 { margin: 10px 0 8px; font-size: 38px; } .say p:not(.eye) { max-width: 22em; color: var(--soft); } .under { display: inline-block; margin-top: 18px; padding-bottom: 5px; border-bottom: 1.5px solid var(--red); font-weight: 650; }
.two, .one { display: grid; gap: 8px; margin-top: 14px; } .two { grid-template-columns: 1fr 1fr; } .fold .quiet { justify-content: space-between; height: 44px; } .fold .quiet i { transition: transform .35s var(--e); } .fold .quiet:is(:hover, .is-over) i { transform: translate(3px, -3px); color: var(--red); }`,
  html: html`<div class="page">${hero}</div>${header({ panel: '<div class="fold"><div></div></div>' })}`,
  start(c) {
    const fold = c.$('.fold'), inner = fold.firstChild, tabs = c.$$('[data-nav]');
    let on = -1, stop = null, h = 0, wait = null;
    const go = (to, done) => { stop?.(); fold.classList.remove('is-open'); stop = c.glide('land', h, to, (x) => { h = x; fold.style.height = `${Math.max(0, x).toFixed(1)}px`; }, () => { stop = null; done?.(); }); };
    const open = (i) => { wait?.(); wait = null; if (i === on) return; on = i; tabs.forEach((t, k) => t.setAttribute('aria-expanded', k === i)); inner.innerHTML = PANEL[i]; go(inner.offsetHeight); };
    const shut = () => { if (on < 0) return; on = -1; tabs.forEach((t) => t.setAttribute('aria-expanded', false)); go(0); };
    c.on(tabs, 'pointerenter', (e, t) => { if (e.pointerType === 'mouse') open(tabs.indexOf(t)); });
    c.on(c.$('.top'), 'pointerleave', (e) => { if (e.pointerType === 'mouse') wait = c.after(320, shut); });
    c.on(c.$('.top'), 'pointerenter', () => { wait?.(); wait = null; });
    c.press('[data-nav]', (t, e) => { const i = tabs.indexOf(t); if (on !== i) open(i); else if (!e.detail) shut(); });
    c.press('.page', shut);
    c.on(c.root, 'keydown', (e) => { if (e.key === 'Escape') shut(); });
    if (c.calm) open(0);
    c.demo(async (d) => { open(0); await d.wait(1000); await d.over(c.$('.two .quiet:nth-child(3)'), 800); });
  },
};
