// The label is always above the field. The field being filled in gets a line of thread round it,
// a wrong one says what is wrong underneath, and a right one gets a tick.
import { css, fields, html, says } from '../../kit.js';
import store, { ic, sw } from './_store.js';

const FIELD = (name, label, attrs = '') => html`<label class="f" data-f><b>${label}</b><span class="in">${sw}<input class="field" name="${name}" autocomplete="off" ${attrs}>${ic('tick', 19)}</span><em data-err></em></label>`;
export default {
  store,
  css: css`
.w { position: absolute; inset: 0; margin: auto; width: min(430px, 100cqw - 28px); height: fit-content; padding: 22px 24px 24px; border-radius: 28px; background: #fffdf8; box-shadow: 0 0 0 1px #10231a1f; } .w h4 { margin-bottom: 14px; font-size: 26px; } .two { display: grid; grid-template-columns: 1.45fr 1fr; gap: 12px; }
.f { display: block; margin-bottom: 4px; } .f b { display: block; margin: 0 0 6px 3px; font-size: 13.5px; font-weight: 600; } .in { position: relative; display: block; --si: 4px; --sr: 12px; --so: 0; --sc: #a3122acc; } .f .field { width: 100%; padding: 0 14px; font-size: 16px; } .in .ic { position: absolute; right: 14px; top: 15px; color: #1f4d36; transform: scale(0) rotate(-30deg); transition: transform .45s cubic-bezier(.3, 1.6, .5, 1); } .is-ok .ic { transform: none; } .f:focus-within .in { --so: 1; } .f:focus-within .sw rect { stroke-dashoffset: -34; } .f .field:focus { box-shadow: inset 0 0 0 1px #10231a40; }
.f em { display: block; min-height: 21px; padding: 3px 3px 0; color: #a3122a; font-size: 12.5px; font-style: normal; font-weight: 600; opacity: 0; transform: translateY(-5px); transition: opacity .2s, transform .35s cubic-bezier(.3, 1.4, .5, 1); } .is-bad em { opacity: 1; transform: none; } .is-bad .field, .is-bad .field:focus { box-shadow: inset 0 0 0 1.5px #a3122a; } .nudge .in { animation: no .38s; } @keyframes no { 25% { transform: translateX(-6px); } 55% { transform: translateX(5px); } 80% { transform: translateX(-2px); } }
.w .btn { width: 100%; height: 52px; margin-top: 6px; border-radius: 17px; } .w .btn b { font-weight: 700; }
@container stage (max-width: 420px) { .w { padding: 18px 18px 18px; } .w h4 { font-size: 24px; } }
@container stage (max-width: 349px) { .two { gap: 9px; } .f .field { padding: 0 10px; } .in .ic { right: 7px; } }`,
  html: html`<form class="w" novalidate><h4 class="hf">Where should it go?</h4>${FIELD('name', 'Full name')}<div class="two">${FIELD('phone', 'Phone', 'inputmode="tel"')}${FIELD('pin', 'Pincode', 'inputmode="numeric" maxlength="7"')}</div><button class="btn btn-green">${sw}<b>Save the address</b></button></form>`,
  start(c) {
    const f = fields(c, '.w', {
      name: (v) => (v.length > 1 ? '' : 'The name for the parcel'),
      phone: (v) => (/^(\+?91|0)?[6-9]\d{9}$/.test(v.replace(/[\s-]/g, '')) ? '' : 'Ten digits, please'),
      pin: (v) => (/^[1-9]\d{5}$/.test(v.replace(/\s/g, '')) ? '' : 'Six digits'),
    }, () => { says(c, c.$('.btn'), 'Address saved'); c.hold(false); });
    if (c.calm) { f.all[0].value = 'Asha'; f.all[2].value = '2447'; f.all[1].value = '98765 43210'; f.check(); }
    c.demo(async (d) => { const [name, phone, pin] = f.all; await d.type(name, 'Asha'); await d.type(phone, '98765'); await d.type(pin, '244713'); await d.tap('.btn'); await d.wait(1100); await d.type(phone, '98765 43210'); await d.tap('.btn'); });
  },
};
