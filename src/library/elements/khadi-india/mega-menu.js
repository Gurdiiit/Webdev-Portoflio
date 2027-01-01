// A sheet of cloth that drops out from under the header and is drawn back up into it. Herbs on
// the way to the products, because that is how this store's customers choose.
import { css, html, pic, rupees } from '../../kit.js';
import store, { ic, sw } from './_store.js';
import { header, headerCss } from './_header.js';
import { PACKS, homeCss, parcel } from './_home.js';
import { col, herbCol, linkCol, ranges } from './_nav.js';

const packs = (kind) => col(`${kind}, best sellers`, PACKS.filter((p) => p.for === kind).map((p) => `<a class="mpk" href="#"><i class="ph" style="background-image:url(${pic(p.pic)})"></i><span><b class="hf">${p.name}</b><em>${rupees(p.price)}</em></span></a>`).join(''));
const feat = (p, t) => `<a class="mega-feat" href="#"><span class="mega-img"><span class="ph ph-cover" style="background-image:url(${pic(p)})"></span></span><b>${t}</b></a>`;
const PANELS = [
  linkCol('Hair, by concern', ['Hair fall', 'Dandruff', 'Early greying', 'Dry and frizzy', 'All hair care']) + herbCol(['reetha', 'amla', 'neem', 'bhringraj']) + packs('Hair') + feat('khadi-hair', 'Shop hair care →'),
  packs('Skin') + herbCol(['kesar', 'aloe', 'haldi', 'neem']) + feat('khadi-cream', 'Shop skin care →'),
  herbCol(['neem', 'haldi', 'tulsi', 'aloe']) + feat('khadi-hair', 'Shop bath and body →'),
  ranges,
];
export default {
  store,
  css: headerCss + homeCss + css`
.page { padding-top: 116px; }
.nav { display: flex !important; } .hdr .menu-btn { display: none !important; }
.mega { padding-bottom: 40px; }
.mega-in { display: grid !important; grid-template-columns: repeat(var(--n), minmax(0, 1fr)) !important; min-height: 306px; }
.mega .lab { margin: 0 0 10px; } .mh b { display: block; font-size: 15px; font-weight: 600; line-height: 1.2; } .mh .herb-lat { font-size: 14px; }
.mpk { display: grid; grid-template-columns: 68px 1fr; gap: 14px; align-items: center; padding: 7px 0; } .mpk .ph { width: 68px; height: 86px; border-radius: 12px; } .mpk b { display: block; font-size: 15.5px; line-height: 1.2; } .mpk em { display: block; margin-top: 5px; font-style: normal; font-weight: 800; }
.mega-feat b { font-size: 15px; } .mega-img { height: 190px; }
@container stage (max-width: 1180px) { .hdr .logo { width: 180px; } .nl { padding: 0 9px; font-size: 14px; } .mega-in { gap: 22px; padding: 26px 28px; } .hdr-in { padding: 0 24px; gap: 10px; } }
@container stage (max-width: 940px) { .nl:not([data-nav]) { display: none; } /* the two words without a sheet: there is no room for them between the logo and the cart */ }
@container stage (max-width: 700px) { .hdr .logo { width: 126px; } .nl { padding: 0 5px; } .hdr-in { padding: 0 16px; } .mega-in { grid-template-columns: none !important; grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr); min-height: 0; padding: 20px 24px; } .mega-feat { display: none !important; } }
@container stage (max-width: 624px) { .hdr .logo { width: 104px; } .nl { padding: 0 3px; font-size: 13px; gap: 3px; } .hdr-in { padding: 0 12px; gap: 6px; } }`,
  html: html`<div class="page">${parcel}</div>${header({ after: '<div class="mega" hidden></div>' })}`,
  start(c) {
    const box = c.$('.mega'), tabs = c.$$('.nl[data-nav]');
    let on = -1, wait = null;
    const open = (i) => {
      wait?.(); wait = null;
      if (i === on) return;
      const fresh = on < 0;
      on = i;
      tabs.forEach((t, k) => t.setAttribute('aria-expanded', k === i));
      const n = (PANELS[i].match(/class="(lab mega-h|mega-feat|mega-sec)/g) || []).length;
      box.hidden = false;
      box.innerHTML = `<div class="mega-p st" style="--n:${n}${fresh ? '' : ';animation:none'}">${sw}<div class="mega-in">${PANELS[i]}</div></div>`;
    };
    const shut = () => {
      if (on < 0) return;
      on = -1;
      tabs.forEach((t) => t.setAttribute('aria-expanded', false));
      box.firstChild.classList.add('lift');
      c.after(160, () => { if (on < 0) box.hidden = true; });
    };
    c.on(tabs, 'pointerenter', (e, t) => { if (e.pointerType === 'mouse') open(tabs.indexOf(t)); });
    c.on(c.$('.hdr'), 'pointerleave', (e) => { if (e.pointerType === 'mouse') wait = c.after(320, shut); });
    c.on(c.$('.hdr'), 'pointerenter', () => { wait?.(); wait = null; });
    c.press('.nl[data-nav]', (t, e) => { const i = tabs.indexOf(t); if (on === i && e.detail) return; if (on === i) shut(); else open(i); });
    c.press('.page', shut);
    c.on(c.root, 'keydown', (e) => { if (e.key === 'Escape') shut(); });
    if (c.calm) open(0);
    c.demo(async (d) => { open(0); await d.wait(2100); open(1); await d.wait(1500); open(0); });
  },
};
