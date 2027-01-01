// The foot of every page is one slab of stone. The rows answer what people scroll down for.
import { css, enter, html, pic } from '../../kit.js';
import store, { go, ic, kolam, leaf } from './_store.js';

const TABLE = [['Menu', 'Opens the menu'], ['Catering', 'Opens the catering enquiry'], ['Franchising', 'Opens the franchise enquiry']];
export default {
  store,
  css: css`
.foot { position: absolute; left: 0; right: 0; bottom: 0; top: 34px; display: grid; grid-template-columns: 1.5fr 1fr 1.15fr; gap: 0 56px; align-content: space-between; padding: 44px 46px 24px; border-radius: 40px 40px 0 0; overflow: hidden; } .foot::before { content: ''; position: absolute; inset: 0; background: linear-gradient(90deg, #2a2f2cc7, #2a2f2c80 60%, #2a2f2cb3); } .foot > * { position: relative; }
.mark { display: block; width: 132px; height: auto; margin-bottom: 20px; } .big { max-width: 10em; margin-bottom: 26px; font-size: 45px; text-wrap: balance; } .big em { display: block; color: #edc1a6; } h4 { margin-bottom: 8px; font: 500 23px/1.2 var(--serif); }
.r { display: flex; align-items: center; justify-content: space-between; gap: 12px; width: 100%; padding: 10px 0; border-top: 1px solid #fafbf92e; font-size: 15px; font-weight: 500; text-align: left; transition: padding .4s var(--e), color .2s; } .r:is(:hover, .is-over) { padding-left: 8px; color: #fff; } .r:is(:hover, .is-over) .go { transform: translateX(3px); } .r > span { display: flex; align-items: center; gap: 11px; } .hours { padding: 11px 0; border-top: 1px solid #fafbf92e; font-size: 14px; line-height: 1.45; } .hours small { display: block; font-size: 12.5px; opacity: .78; }
.end { grid-column: 1 / -1; display: flex; justify-content: space-between; gap: 20px; margin-top: 26px; padding-top: 16px; border-top: 1px solid #fafbf92e; font-size: 12.5px; opacity: .85; } .kolam { position: absolute !important; right: 34%; bottom: -70px; width: 290px; opacity: .09; }
@container stage (max-width: 749px) { .foot { top: 14px; grid-template-columns: 1fr 1fr; gap: 20px 18px; padding: 24px 18px 14px; border-radius: 28px 28px 0 0; } .brand { grid-column: 1 / -1; } .mark { width: 104px; margin-bottom: 12px; } .big { max-width: none; font-size: 31px; margin-bottom: 18px; } h4 { font-size: 21px; } .r { font-size: 14px; } .r .i { display: none; } .hours { font-size: 13px; } .end { margin-top: 0; padding-top: 12px; } .end span:last-child { display: none; } .kolam { right: -60px; bottom: auto; top: -40px; } }`,
  html: html`<footer class="foot stone">${kolam()}<div class="brand"><img class="mark" src="${pic('tanjore-wordmark')}" alt="Tanjore"><p class="big serif">Tanjore. <em>A table worth returning to.</em></p>${leaf('Explore the menu', 'data-note="Opens the menu"')}</div>
<div><h4>At your table</h4>${TABLE.map(([t, n]) => `<button class="r" data-note="${n}">${t}${go}</button>`).join('')}</div>
<div><h4>Stay in touch</h4><button class="r" data-note="Opens WhatsApp"><span>${ic.whatsapp(20)}WhatsApp Tanjore</span>${go}</button><p class="hours">9 am to 11 pm<small>Please confirm today’s hours.</small></p></div>
<p class="end"><span>100% vegetarian · GK1 M Block · Filter coffee</span><span>South Delhi</span></p></footer>`,
  start(c) {
    if (!c.calm) enter([c.$('.mark'), c.$('.big'), c.$('.leaf'), ...c.$$('h4, .r, .hours')], { step: 45, y: 18, wait: 150 });
    c.demo(async (d) => { for (const r of c.$$('.r')) await d.over(r, 420); await d.over('.leaf', 700); });
  },
};
