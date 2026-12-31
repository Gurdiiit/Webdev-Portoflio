// Three questions, asked the way a person would, on the café's own clay.
import { again, css, fields, html, says } from '../../kit.js';
import store, { go } from './_store.js';

export default {
  store,
  css: css`
.w { position: absolute; left: 50%; top: 50%; width: min(440px, 100cqw - 28px); translate: -50% -50%; padding: 22px 26px 26px; border: 1.6px solid var(--red); border-radius: 34px; background: var(--surface); } .w h4 { margin-bottom: 12px; font-size: 34px; } .two { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
.f { position: relative; display: block; padding-bottom: 20px; } .f > b { display: block; margin-bottom: 5px; font-size: 13.5px; font-weight: 600; } .f input { width: 100%; height: 48px; padding: 0 15px; border: 1px solid var(--field); border-radius: 12px; background: #fff; font-size: 16px; outline: none; transition: border-color .2s, box-shadow .2s, border-radius .5s var(--e); } .f input:focus { border-color: var(--red); border-radius: 22px 12px 22px 12px; box-shadow: 0 0 0 3px #7b1c1326; }
.f em { position: absolute; left: 2px; bottom: 1px; color: var(--red); font-size: 12px; font-style: normal; font-weight: 600; opacity: 0; transform: translateY(-5px); transition: opacity .2s, transform .35s var(--e); } .is-bad em { opacity: 1; transform: none; } .is-bad input { border-color: var(--red); box-shadow: inset 0 0 0 1px var(--red); } .nudge input, .nudge .num { animation: no .38s; } @keyframes no { 25% { transform: translateX(-6px); } 55% { transform: translateX(5px); } 80% { transform: translateX(-2px); } }
.num { position: relative; display: block; } .num input { padding: 0 48px; text-align: center; font-variant-numeric: tabular-nums; } .num button { position: absolute; top: 4px; width: 40px; height: 40px; border-radius: 50%; color: var(--red); font-size: 21px; line-height: 1; transition: background-color .2s, transform .35s var(--e); } .num button:first-of-type { left: 4px; } .num button:last-of-type { right: 4px; } .num button:is(:hover, .is-over) { background: #7b1c1314; } .num button:is(:active, .is-down) { transform: scale(.86); } .jump { animation: jump .3s var(--e); } @keyframes jump { from { font-size: 20px; } }
.w .clay { width: 100%; height: 50px; margin-top: 6px; justify-content: center; border-radius: 26px; font-size: 15px; }
@container stage (max-width: 420px) { .w { padding: 18px 18px 20px; border-radius: 28px; } .w h4 { font-size: 29px; } .two { gap: 10px; } }`,
  html: html`<form class="w" novalidate><h4 class="serif">Dosas for <em>your party.</em></h4><label class="f" data-f><b>Who are we cooking for?</b><input name="name" autocomplete="off" placeholder="Your name"><em data-err></em></label><div class="two"><label class="f" data-f><b>Your phone</b><input name="phone" inputmode="tel" autocomplete="off"><em data-err></em></label><label class="f" data-f><b>How many people?</b><span class="num"><button type="button" aria-label="Ten fewer" data-by="-10">−</button><input name="many" inputmode="numeric" value="40" autocomplete="off"><button type="button" aria-label="Ten more" data-by="10">+</button></span><em data-err></em></label></div><button class="clay"><span>Send the enquiry</span>${go}</button></form>`,
  start(c) {
    const f = fields(c, '.w', {
      name: (v) => (v.length > 1 ? '' : 'A name to ask for'),
      phone: (v) => (/^(\+?91|0)?[6-9]\d{9}$/.test(v.replace(/[\s-]/g, '')) ? '' : 'Ten digits, please'),
      many: (v) => (+v > 0 ? '' : 'A guess is fine'),
    }, () => { says(c, c.$('.clay'), 'All filled in', { at: 'span' }); c.hold(false); });
    const many = f.all[2];
    c.press('[data-by]', (b) => { many.value = Math.max(10, (+many.value || 0) + +b.dataset.by); again(many, 'jump'); });
    if (c.calm) { f.all[0].value = 'Meera'; f.all[1].value = '987'; f.check(); }
    c.demo(async (d) => { const [name, phone] = f.all; await d.type(name, 'Meera'); await d.tap('[data-by="10"]'); await d.wait(150); await d.tap('[data-by="10"]'); await d.tap('.clay'); await d.wait(1000); await d.type(phone, '98765 43210'); await d.tap('.clay'); });
  },
};
