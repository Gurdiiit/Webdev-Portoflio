// Five cloths, and under them six things that go into the jars. Each is a small picture that
// repeats without a seam, so one file covers a wall of any size.
import { css, html, pic } from '../../kit.js';
import { startStrips, strips, stripsCss } from '../../strips.js';
import store, { sw } from './_store.js';

const goes = (name) => `background-image: url(${pic(`khadi-goes-${name}`)}); background-size: auto 190px;`;
export default {
  store,
  css: stripsCss + css`
.two { position: absolute; inset: 12px; display: grid; grid-template-rows: repeat(2, minmax(0, 1fr)); gap: 7px; } .two .mats { position: relative; inset: 0; } .mat { --si: 6px; --sr: 12px; } .mat .sw { z-index: 0; } .mat > b { padding: 22px 14px 12px 18px; } .go > b { padding-left: 15px; }
.fab-green, .fab-red { color: #fbf3df; --sc: #e9b949b3; } .fab-haldi { --sc: #a3122ab3; } .fab-ivory, .fab-raw { box-shadow: inset 0 0 0 1px #10231a1f; --sc: #a3122a80; }
.go { background-position: 50% 40%; color: #fbf3df; } .go > b::before { content: ''; position: absolute; inset: 0; background: linear-gradient(transparent, #0b140ecc); opacity: 0; transition: opacity .3s; } .go[aria-pressed='true'] > b::before { opacity: 1; } .go > b span { position: relative; } .pale { color: #10231a; box-shadow: inset 0 0 0 1px #10231a1f; } .pale > b::before { background: linear-gradient(#f6f1e700, #f6f1e7e6 70%); }
.g-neem { ${goes('neem')} } .g-honey { ${goes('honey')} } .g-rose { ${goes('rose')} background-position: 64% 60%; } .g-kesar { ${goes('kesar')} } .g-reetha { ${goes('reetha')} background-position: 30% 50%; } .g-sandal { ${goes('sandalwood')} background-size: auto 260px; }
@container stage (max-width: 430px) { .two { inset: 9px; gap: 6px; } .mats { gap: 6px; } .mat > b { padding: 14px 12px 7px 14px; font-size: 13px; } .mat { --mat-r: 14px; } .go { background-size: auto 130px !important; } }`,
  html: html`<div class="two">${strips([['Neem', 'fab-green', sw], ['Ivory', 'fab-ivory', sw], ['Raw khadi', 'fab-raw', sw], ['Haldi', 'fab-haldi', sw], ['Red', 'fab-red', sw]])}${strips([['Neem leaf', 'go g-neem'], ['Honey', 'go g-honey'], ['Rose', 'go pale g-rose'], ['Kesar', 'go pale g-kesar'], ['Reetha', 'go g-reetha'], ['Sandalwood', 'go pale g-sandal']], 2).replace('aria-label="Materials"', 'aria-label="What goes into the jars"')}</div>`,
  start: startStrips,
};
