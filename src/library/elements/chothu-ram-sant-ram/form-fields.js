// The label starts inside the field and moves up out of the way, so it can still be read once
// the field is filled in.
import { css, fields, html, says } from '../../kit.js';
import store, { ic } from './_store.js';

export default {
  store,
  css: css`
.w { position: absolute; inset: 0; margin: auto; width: min(440px, 100cqw - 28px); height: fit-content; padding: 22px 22px 20px; border-radius: 24px; } .w h4 { margin: 3px 0 16px; font-size: 27px; font-weight: 600; letter-spacing: -.035em; line-height: 1.1; } .two { display: grid; grid-template-columns: 1fr 1fr; gap: 0 12px; }
.f { position: relative; display: block; padding-bottom: 21px; } .f :is(input:not([type='checkbox']), textarea) { width: 100%; height: 54px; padding: 20px 14px 4px; border: 1px solid var(--line); border-radius: 13px; background: #0f1517; font-size: 16px; outline: none; transition: border-color .2s, box-shadow .2s; } .f textarea { height: 76px; padding-top: 25px; resize: none; } .f > b { position: absolute; left: 15px; top: 16px; color: var(--soft); font-size: 15px; font-weight: 400; pointer-events: none; transform-origin: 0 0; transition: transform .35s var(--e), color .2s; } .f:is(.has, :focus-within) > b { transform: translateY(-10px) scale(.76); } .f:focus-within > b { color: #ffb9b1; } .f :is(input, textarea):focus { border-color: var(--red); box-shadow: 0 0 0 3px #f17c7133; }
.f em { position: absolute; left: 3px; bottom: 3px; color: #ffb9b1; font-size: 12px; font-style: normal; font-weight: 600; opacity: 0; transform: translateY(-5px); transition: opacity .2s, transform .35s var(--e); } .is-bad em { opacity: 1; transform: none; } .is-bad :is(input:not([type='checkbox']), textarea) { border-color: var(--red); } .nudge { animation: no .38s; } @keyframes no { 25% { transform: translateX(-6px); } 55% { transform: translateX(5px); } 80% { transform: translateX(-2px); } }
.ok { display: grid; grid-template-columns: 24px 1fr; gap: 11px; font-size: 13px; line-height: 1.4; cursor: pointer; } .ok input { position: absolute; opacity: 0; } .ok i { display: grid; place-items: center; width: 24px; height: 24px; border: 1.5px solid #70818a; border-radius: 8px; transition: background-color .2s, border-color .2s; } .ok i svg { transform: scale(0); transition: transform .4s cubic-bezier(.3, 1.7, .5, 1); } .ok input:checked + i { background: #bd4237; border-color: #bd4237; } .ok input:checked + i svg { transform: none; } .ok input:focus-visible + i { box-shadow: 0 0 0 3px #f17c7159; } .ok em { left: 35px; } .is-bad i { border-color: var(--red); }
.w .red { width: 100%; height: 50px; margin-top: 2px; }
@container stage (max-width: 420px) { .w { padding: 17px 16px 16px; } .w h4 { font-size: 23px; margin-bottom: 12px; } }`,
  html: html`<form class="w glass" novalidate><p class="eye">Direct enquiry</p><h4>Who should we call?</h4><div class="two"><label class="f" data-f><b>Your name</b><input name="name" autocomplete="off"><em data-err></em></label><label class="f" data-f><b>Phone</b><input name="phone" inputmode="tel" autocomplete="off"><em data-err></em></label></div>
<label class="f" data-f><b>Requirement or fit details</b><textarea name="need"></textarea><em data-err></em></label><label class="f ok" data-f><input type="checkbox" name="call"><i>${ic.tick(15)}</i><span>The team may call me about this.</span><em data-err></em></label><button class="red"><span>Send product enquiry</span><i>↗</i></button></form>`,
  start(c) {
    const f = fields(c, '.w', {
      name: (v) => (v.length > 1 ? '' : 'Who should we ask for?'),
      phone: (v) => (/^(\+?91|0)?[6-9]\d{9}$/.test(v.replace(/[\s-]/g, '')) ? '' : 'Ten digits, please'),
      call: (v) => (v ? '' : 'The team answers by phone'),
    }, () => { says(c, c.$('.red'), 'Everything is there', { at: 'span' }); c.hold(false); });
    if (c.calm) { f.all[0].value = 'Harpreet'; f.all[1].value = '98765'; f.check(); }
    c.demo(async (d) => { const [name, phone, need, call] = f.all; await d.type(name, 'Harpreet'); await d.type(phone, '98765 43210'); await d.type(need, 'For a CNC lathe, 12 mm bore'); await d.tap('.red'); await d.wait(1000); await d.tap(call.nextElementSibling); await d.wait(500); await d.tap('.red'); });
  },
};
