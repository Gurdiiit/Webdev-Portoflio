// The year, first. For a buyer who has never heard of the shop, it answers the question.
import { clamp, css, html } from '../../kit.js';
import store from './_store.js';

export default {
  store, middle: true,
  css: css`
.w { width: min(350px, 100cqw - 32px); padding: 17px 24px 17px; border: 1px solid #445351; border-radius: 22px; background: linear-gradient(115deg, #202a29, #2b3835 68%, #25302e); box-shadow: 0 14px 30px #0006; } .w small { color: #ffb9b1; font-size: 15px; font-weight: 700; } .w b { display: block; color: #ffb9b1; font-size: 66px; font-weight: 700; letter-spacing: -.05em; line-height: .95; font-variant-numeric: tabular-nums; } .w p { margin: 10px 0; padding-top: 11px; border-top: 1px solid #f17c7180; font-size: 14.5px; } .w a { font-weight: 650; } .w a i { display: inline-block; transition: transform .4s var(--e); } .w a:is(:hover, .is-over) i { transform: translate(3px, -3px); }`,
  html: html`<div class="w"><small>Since</small><b role="img" aria-label="1947"><span aria-hidden="true">1947</span></b><p>Chothu Ram Sant Ram. A Ludhiana family business, looking ahead.</p><a href="#" data-note="Opens the story of the shop">Our story <i>↗</i></a></div>`,
  start(c) {
    const el = c.$('b span'), now = new Date().getFullYear();
    const wind = () => { el._stop?.(); el._stop = c.glide('travel', 0, 1, (t) => { el.textContent = Math.round(now + (1947 - now) * clamp(t)); }); };
    if (!c.calm) c.after(500, wind);
    c.press('b', wind);
  },
};
