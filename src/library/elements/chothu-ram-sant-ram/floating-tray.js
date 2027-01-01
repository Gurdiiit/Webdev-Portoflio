// The enquiry tray, the compare list and WhatsApp, each with its own count.
import { again, css, html, pic } from '../../kit.js';
import store, { ic } from './_store.js';
import { header, headerCss } from './_header.js';
import { FAMILIES } from './_home.js';
import { TOOL, facts, factsCss } from './_tool.js';
import { dock, dockCss } from './_dock.js';

export default {
  store,
  css: headerCss + factsCss + dockCss + css`
.page { padding: 108px 28px 110px; } .tool { display: grid; grid-template-columns: 1fr 1.2fr; gap: 40px; align-items: center; } .tool figure { display: grid; place-items: center; height: 300px; border-radius: 18px; background: #f4f7f8; } .tool img { height: 270px; mix-blend-mode: multiply; } .tool h4 { margin: 8px 0 12px; font-size: 38px; font-weight: 600; letter-spacing: -.035em; line-height: 1.05; } .two { display: flex; gap: 10px; margin-top: 16px; } .two .quiet { height: 46px; } .two [aria-pressed='true'] { border-color: #f17c71b3; } .two i { color: var(--red); font-size: 18px; font-weight: 400; line-height: 1; }
.fams { display: grid; grid-template-columns: repeat(5, 1fr); gap: 12px; margin-top: 44px; } .fams article { padding: 16px; border-radius: 16px; } .fams b { display: block; min-height: 2.6em; margin: 30px 0 14px; font-size: 17px; font-weight: 600; line-height: 1.25; } .fams .quiet { width: 100%; padding: 0 10px; font-size: 12px; }
@container stage (max-width: 749px) { .page { padding: 82px 12px 100px; } .tool { grid-template-columns: 1fr; gap: 14px; } .tool figure { height: 170px; } .tool img { height: 158px; } .tool h4 { margin: 4px 0 8px; font-size: 23px; } .two { margin-top: 12px; } .two .quiet { flex: 1; padding: 0 10px; font-size: 12px; } .fams { grid-template-columns: 1fr 1fr; gap: 9px; margin-top: 22px; } .fams b { margin: 14px 0 10px; font-size: 15px; } }`,
  html: html`<div class="page"><section class="tool"><figure><img src="${pic('crsr-deskar')}" alt=""></figure><div><p class="eye">SPMG 060204 TG LF6018</p><h4>${TOOL.name}</h4>${facts}<div class="two"><button class="quiet" data-add aria-pressed="false"><b>Add to enquiry tray</b><i>+</i></button><button class="quiet" data-compare aria-pressed="false">${ic.compare(17)}<b>Compare</b></button></div></div></section>
<section class="fams">${FAMILIES.map((f, i) => `<article class="glass"><small>0${i + 1}</small><b>${f}</b><button class="quiet" data-add aria-pressed="false"><b hidden></b>Add to enquiry</button></article>`).join('')}</section></div>${header()}${dock}`,
  start(c) {
    const count = (s, by) => { const el = c.$(s), n = Math.max(0, +el.textContent + by); el.textContent = n; el.hidden = !n; if (n) again(el, 'pops'); };
    const flip = (b, s) => { const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); count(s, on ? 1 : -1); };
    c.pass('.page', null, c.narrow ? 360 : 300);
    c.press('[data-add]', (b) => flip(b, '[data-count]')); c.press('[data-compare]', (b) => flip(b, '[data-compared]'));
    c.press('[data-tray]', () => c.note('Opens the enquiry')); c.press('[data-compare-all]', () => c.note('Opens the compare view')); c.press('[data-menu]', () => c.note('Opens the menu'));
    c.demo(async (d) => { await d.tap('.two [data-add]'); await d.wait(420); await d.tap('[data-compare]'); await d.wait(500); await d.over('.wa', 900); });
  },
};
