// A sheet of cloth that drops out from under the header and is drawn back up into it. Herbs on
// the way to the products, because that is how this store's customers choose.
import { css, html, pic, rupees } from '../../kit.js';
import store, { ic, sw } from './_store.js';
import { NAV, header, headerCss } from './_header.js';
import { PACKS, homeCss, parcel } from './_home.js';
import { LATIN, herb } from './_herbs.js';

const link = (t) => `<a class="mega-a" href="#">${t}</a>`;
const col = (title, inner) => `<div><p class="lab mega-h">${title}</p>${inner}</div>`;
const herbs = (ids) => col('Key herbs', ids.map((id) => `<a class="mh" href="#">${herb(id)}<span><b>${LATIN[id][0]}</b><i class="herb-lat">${LATIN[id][1]}</i></span></a>`).join(''));
const packs = (kind) => col(`${kind}, best sellers`, PACKS.filter((p) => p.for === kind).map((p) => `<a class="mpk" href="#"><i class="ph" style="background-image:url(${pic(p.pic)})"></i><span><b class="hf">${p.name}</b><em>${rupees(p.price)}</em></span></a>`).join(''));
const feat = (p, t) => `<a class="mega-feat" href="#"><span class="mega-img"><span class="ph ph-cover" style="background-image:url(${pic(p)})"></span></span><b>${t}</b></a>`;
const range = (cls, name, line, items) => `<div class="mega-sec ${cls}"><p class="mega-rh"><b class="hf">${name}</b><span class="mega-rn">${line}</span></p>${items.map((i) => `<a class="mega-a" href="#">${i}</a>`).join('')}</div>`;
const PANELS = [
  col('Hair, by concern', ['Hair fall', 'Dandruff', 'Early greying', 'Dry and frizzy', 'All hair care'].map(link).join('')) + herbs(['reetha', 'amla', 'neem', 'bhringraj']) + packs('Hair') + feat('khadi-hair', 'Shop hair care →'),
  packs('Skin') + herbs(['kesar', 'aloe', 'haldi', 'neem']) + feat('khadi-cream', 'Shop skin care →'),
  herbs(['neem', 'haldi', 'tulsi', 'aloe']) + feat('khadi-hair', 'Shop bath and body →'),
  range('', 'Herbal Range', 'Everyday', NAV.slice(0, 3)) + range('mega-gold', 'Golden Range', 'Gifts', ['Hair', 'Skin', 'Combos']),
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
@container stage (max-width: 1180px) { .hdr .logo { width: 180px; } .nl { padding: 0 9px; font-size: 14px; } .mega-in { gap: 22px; padding: 26px 28px; } .hdr-in { padding: 0 24px; gap: 10px; } }`,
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
