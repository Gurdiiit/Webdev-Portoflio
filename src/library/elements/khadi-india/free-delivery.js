// The needle sews along the line as the basket fills. When it reaches the end, delivery is free.
import { again, css, html, pic, rupees } from '../../kit.js';
import store, { ic, sw } from './_store.js';
import { P } from './_product.js';

const NEED = 3;
const SAY = ['Add three and delivery is free.', 'Two more for free delivery.', 'One more for free delivery.', 'Delivery is free.'];
export default {
  store, middle: true,
  css: css`
.w { width: min(420px, 100cqw - 32px); } .ship { gap: 12px; padding: 18px 20px 20px; border-radius: 22px; } .ship p { display: flex; align-items: center; gap: 9px; font-size: 16px; font-weight: 700; } .ship p .ic { color: #1f4d36; transform: scale(0); transition: transform .5s cubic-bezier(.3, 1.6, .5, 1); margin-left: -29px; } .is-free p .ic { transform: none; margin-left: 0; } .is-free p { color: #1f4d36; } .ship-t { height: 22px; } .ship-t::before { top: 10px; } .ship-t i { top: 9.5px; height: 3px; } .is-free .ship-t i { background: repeating-linear-gradient(90deg, #1f4d36 0 5px, transparent 5px 9.5px); } .ship-t svg { top: 1px; width: 34px; height: 21px; }
.row { display: flex; align-items: center; gap: 12px; margin-top: 14px; padding: 12px 16px 12px 12px; border-radius: 22px; background: #fffdf8; box-shadow: 0 0 0 1px #10231a1a; } .row .ph { width: 64px; height: 64px; border-radius: 14px; background: #f5f1e9 center / contain no-repeat; } .row b { flex: 1; font: 500 17px/1.2 var(--hf); } .row b span { display: block; margin-top: 4px; font: 500 11.5px/1 var(--lf); color: #4f483f; letter-spacing: .04em; } .row .qty { height: 46px; } .row .qty button { height: 46px; } @container stage (max-width: 420px) { .row { gap: 10px; padding: 10px 12px 10px 10px; } .row .ph { width: 52px; height: 60px; } .row b { font-size: 15px; } .row .qty button { width: 32px; } }`,
  html: html`<div class="w"><div class="ship"><p aria-live="polite">${ic('tick', 20)}<span data-say></span></p><div class="ship-t"><i></i><svg viewBox="0 0 26 16" aria-hidden="true"><path d="M1 8h20" stroke="#8d9296" stroke-width="2.2" stroke-linecap="round"/><path d="m20 5.6 5.5 2.4L20 10.4z" fill="#8d9296"/><ellipse cx="4" cy="8" rx="2.6" ry="1" fill="#fffdf8"/></svg></div></div>
<div class="row"><i class="ph" style="background-image:url(${pic(P.pic)})"></i><b>${P.name}<span>${rupees(P.price)} · 210 ml</span></b><div class="qty"><button aria-label="One less" data-by="-1">−</button><output data-n>0</output><button aria-label="One more" data-by="1">+</button></div></div></div>`,
  start(c) {
    const w = c.$('.w'), line = c.$('.ship-t i'), pin = c.$('.ship-t svg'), out = c.$('[data-n]');
    let n = 0;
    const set = (to) => { n = Math.min(9, Math.max(0, to)); const t = Math.min(1, n / NEED) * 100; out.textContent = n; again(out, 'tug-a'); line.style.width = `${t}%`; pin.style.left = `calc(${t}% - ${t * 0.26}px)`; c.$('[data-say]').textContent = SAY[Math.min(NEED, n)]; w.classList.toggle('is-free', n >= NEED); };
    c.press('[data-by]', (b) => set(n + +b.dataset.by));
    set(1);
    c.demo(async (d) => { await d.tap('[data-by="1"]'); await d.wait(700); await d.tap('[data-by="1"]'); });
  },
};
