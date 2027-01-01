// The bag opens as a sheet of paper. Walnut and resin only on the button that matters.
import { again, basket, css, drawer, html, pic, roll, rupees } from '../../kit.js';
import store, { ic, wood } from './_store.js';
import { header, headerCss } from './_header.js';

const PIECE = { id: 'coaster', name: 'Resin Wood Coaster (Blue Pearl)', kind: 'Set of 4', price: 3800, pic: 'woodizm-coasters' };
const line = (id, n) => html`<article class="ln"><img src="${pic(PIECE.pic)}" alt=""><div><h5 class="serif">${PIECE.name}</h5><p>${PIECE.kind} · ${rupees(PIECE.price)} each</p><div class="few"><span class="num"><button aria-label="One less" data-by="-1">−</button><output data-n>${n}</output><button aria-label="One more" data-by="1">+</button></span><button class="rm" data-out>Remove</button></div></div></article>`;
export default {
  store,
  css: headerCss + css`
.piece { position: absolute; inset: 126px 0 0; display: grid; grid-template-columns: 1.15fr 1fr; } .piece > img { width: 100%; height: 100%; object-fit: cover; } .say { padding: 44px 56px; } .say h4 { margin: 14px 0 16px; font-size: 46px; } .say > p:not(.caps) { max-width: 26em; color: var(--muted); font-size: 15px; } .cost { display: block; margin: 22px 0 18px; font-size: 22px; font-weight: 600; }
.scrim { position: absolute; inset: 0; z-index: 30; background: #1b120dab; opacity: 0; }
.sheet { position: absolute; z-index: 31; right: 0; top: 0; bottom: 0; width: 440px; display: flex; flex-direction: column; background: var(--cream); box-shadow: -18px 0 50px #1b120d4d; } .sheet header { display: flex; align-items: center; gap: 14px; padding: 22px 16px 18px 28px; border-bottom: 1px solid var(--line); } .sheet h4 { font-size: 32px; } .sheet header i { display: grid; place-items: center; width: 28px; height: 28px; border: 1px solid var(--line); border-radius: 50%; font-size: 12px; font-weight: 700; } .shut { display: grid; place-items: center; width: 44px; height: 44px; margin-left: auto; }
.body { position: relative; flex: 1; padding: 20px 28px 0; overflow: hidden; } .ln { display: grid; grid-template-columns: 108px 1fr; gap: 18px; padding-bottom: 20px; border-bottom: 1px solid var(--line); } .ln img { width: 108px; height: 124px; object-fit: cover; border-radius: 3px; } .ln h5 { font-size: 19px; letter-spacing: -.02em; line-height: 1.2; } .ln p { margin-top: 6px; color: var(--muted); font-size: 13px; }
.few { display: flex; align-items: center; gap: 16px; margin-top: 12px; } .num { display: flex; align-items: center; height: 38px; border: 1px solid #34251f66; border-radius: 40px; } .num button { width: 36px; height: 36px; font-size: 16px; } .num output { min-width: 18px; text-align: center; font-weight: 600; } .rm { color: var(--muted); font-size: 13px; text-decoration: underline; text-underline-offset: 3px; }
.none { position: absolute; left: 28px; right: 28px; top: 38%; text-align: center; color: var(--muted); opacity: 0; visibility: hidden; transition: opacity .3s; } .none b { display: block; margin-bottom: 6px; color: var(--ink); font-size: 26px; } .is-none .none { opacity: 1; visibility: visible; transition-delay: .15s; }
.sheet footer { padding: 18px 28px 24px; border-top: 1px solid var(--line); } .sheet footer p { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 14px; } .sheet footer b { font-size: 24px; font-variant-numeric: tabular-nums; } .sheet .wood { width: 100%; height: 84px; } .is-none .wood { opacity: .45; pointer-events: none; }
@container stage (max-width: 749px) { .piece { top: 104px; display: block; } .piece > img { height: 260px; } .say { padding: 22px 20px; } .say h4 { margin: 8px 0; font-size: 30px; } .cost { margin: 12px 0; } .say > p:not(.caps) { display: none; } .sheet { width: 92%; } .sheet header { padding: 14px 8px 12px 20px; } .body { padding: 16px 20px 0; } .ln { grid-template-columns: 84px 1fr; gap: 14px; } .ln img { width: 84px; height: 100px; } .ln h5 { font-size: 17px; } .sheet footer { padding: 14px 20px 18px; } .none { left: 20px; right: 20px; } }`,
  html: html`<div class="top">${header}</div><section class="piece"><img src="${pic(PIECE.pic)}" alt=""><div class="say"><p class="caps">Coasters</p><h4 class="serif">${PIECE.name}, <em>set of 4</em></h4><p>Four little pieces in wood and blue resin. A bold first impression.</p><strong class="cost">${rupees(PIECE.price)}</strong>${wood('Add to bag', 'data-add')}</div></section>
<div class="scrim"></div><div class="sheet" role="dialog" aria-label="Your bag"><header><h4 class="serif">Your bag</h4><i data-count>0</i><button class="shut" aria-label="Close the bag" data-shut>${ic.close(22)}</button></header><div class="body"><div class="lines"></div><p class="none"><b class="serif">Nothing in it yet.</b>Take your time.</p></div><footer><p><span>Subtotal</span><b class="serif" data-total>₹0</b></p>${wood('Checkout', 'data-note="Opens the checkout"')}</footer></div>`,
  start(c) {
    const box = drawer(c, '.sheet', '.scrim'), counts = c.$$('[data-count]'), total = c.$('[data-total]');
    const inside = basket(c, '.lines', {
      draw: line, price: () => PIECE.price,
      onChange(n, sum, was) { counts.forEach((el) => { if (el.textContent !== `${n}`) { el.textContent = n; again(el, 'pops'); } }); roll(c, total, was, sum, rupees); c.$('.sheet').classList.toggle('is-none', !n); },
    });
    c.$('.sheet').classList.add('is-none');
    c.press('[data-add]', () => { box.open(); c.after(180, () => inside.add(PIECE.id)); });
    c.press('[data-cart]', box.open); 
    if (c.calm) { inside.add(PIECE.id, 1, true); box.open(); }
    c.demo(async (d) => { await d.tap('[data-add]'); await d.wait(1000); await d.tap('[data-line] [data-by="1"]'); });
  },
};
