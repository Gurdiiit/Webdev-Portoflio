// Specification first: what it is made of and what it fits, then the price and the tray.
import { again, css, html, pic } from '../../kit.js';
import store, { ic, red } from './_store.js';
import { TOOL, facts, factsCss } from './_tool.js';

export default {
  store,
  css: factsCss + css`
.wrap { position: absolute; inset: 0; display: grid; place-items: center; padding-top: 52px; }
.card { width: min(286px, 90cqw); padding: 10px 10px 12px; border-radius: 20px; } .pic { --cut: clamp(0px, 516px - 100cqh, 84px); position: relative; height: calc(160px - var(--cut)); border-radius: 12px; background: #f4f7f8; display: grid; place-items: center; overflow: hidden; } .pic img { height: calc(138px - var(--cut)); mix-blend-mode: multiply; transition: transform .6s var(--e); } .card:is(:hover, .is-over) .pic img { transform: scale(1.06) rotate(-2deg); }
.card h4 { margin: 12px 4px 10px; font-size: 17px; font-weight: 600; line-height: 1.2; letter-spacing: -.01em; } .facts { gap: 7px 14px; padding: 11px 13px; } .cost { display: flex; align-items: baseline; gap: 8px; margin: 11px 4px; font-size: 20px; font-weight: 700; } .cost small { color: var(--soft); font-size: 12px; font-weight: 400; }
.row { display: grid; grid-template-columns: 1fr auto; gap: 8px; } .row .red { height: 44px; padding: 0 12px; } .plus { width: 44px; height: 44px; padding: 0; } .plus i { font-size: 21px; line-height: 1; transition: transform .5s var(--e); } .plus[aria-pressed='true'] { border-color: #f17c71c0; } .plus[aria-pressed='true'] i { transform: rotate(135deg); color: var(--red); }
.head { position: absolute; right: 14px; top: 13px; display: grid; place-items: center; width: 44px; height: 44px; border-radius: 50%; } .n { position: absolute; right: -4px; top: -4px; min-width: 19px; height: 19px; border-radius: 19px; background: var(--red); color: #1a0f0d; font-size: 11px; font-weight: 700; line-height: 19px; text-align: center; }`,
  html: html`<div class="wrap"><article class="card glass"><div class="pic"><img src="${pic('crsr-deskar')}" alt=""></div><h4>${TOOL.name}</h4>${facts}<p class="cost">₹${TOOL.price}.00 <small>Indicative price</small></p><div class="row">${red('Enquire', 'data-note="Opens the enquiry form"')}<button class="quiet plus" aria-pressed="false" aria-label="Add to the enquiry tray" data-add><i>+</i></button></div></article></div><span class="head glass">${ic.tray()}<b class="n" data-count>0</b></span>`,
  start(c) {
    c.press('[data-add]', (b) => { const on = b.getAttribute('aria-pressed') !== 'true', n = c.$('[data-count]'); b.setAttribute('aria-pressed', on); n.textContent = +on; again(n, 'pops'); });
    c.demo(async (d) => { await d.tap('[data-add]'); });
  },
};
