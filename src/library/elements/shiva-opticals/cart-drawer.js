// The store calls it a tray. It slides in over the frames, and goes back out with a push.
import { again, basket, css, drawer, html, pic, roll } from '../../kit.js';
import store, { ic } from './_store.js';
import { header, headerCss } from './_header.js';
import { SHELF } from './_home.js';
import { adds, card, cardCss, compares } from './_card.js';

const find = (id) => SHELF.find((f) => f.id === id);
const money = (n) => `₹${n.toLocaleString('en-IN')}.00`;
const line = (id, n) => { const f = find(id); return html`<article class="ln"><figure><img src="${pic(f.pic)}" alt=""></figure><div><b>${f.brand}</b><p>${f.model}</p><p>Frame only · ${f.colour}</p><div class="few"><span class="num"><button aria-label="One less" data-by="-1">−</button><output data-n>${n}</output><button aria-label="One more" data-by="1">+</button></span><button class="rm" data-out>Remove</button></div></div><strong data-cost>${money(f.price * n)}</strong></article>`; };
export default {
  store,
  css: headerCss + cardCss + css`
.island { top: 14px; } .shelf { position: absolute; left: 0; right: 0; top: 114px; display: flex; gap: 14px; padding: 0 18px; } .card { flex: none; width: 256px; height: 438px; }
.scrim { position: absolute; inset: 0; z-index: 30; background: #04100fa8; opacity: 0; }
.tray { position: absolute; z-index: 31; right: 10px; top: 10px; bottom: 10px; width: 430px; display: flex; flex-direction: column; border-radius: 28px; border: 1px solid var(--line); background: var(--bg); box-shadow: -20px 0 60px #0006; overflow: hidden; }
.tray header { display: flex; align-items: center; gap: 12px; padding: 20px 14px 14px 24px; } .tray h4 { font-size: 34px; } .tray header i { display: grid; place-items: center; min-width: 26px; height: 26px; padding: 0 7px; border-radius: 26px; background: var(--gold); color: var(--on-gold); font-size: 13px; font-weight: 600; font-style: normal; } .shut { display: grid; place-items: center; width: 44px; height: 44px; margin-left: auto; border-radius: 14px; }
.body { position: relative; flex: 1; padding: 4px 14px; overflow: hidden; } .ln { display: grid; grid-template-columns: 104px minmax(0, 1fr) auto; gap: 14px; margin-bottom: 10px; padding: 12px 16px 12px 12px; border: 1px solid var(--line); border-radius: 18px; background: var(--surface); font-size: 12.5px; color: var(--muted); } .ln figure { height: 78px; border-radius: 12px; background: #fff; } .ln img { width: 100%; height: 100%; padding: 8px; object-fit: contain; } .ln b { color: var(--ink); font-size: 15px; font-weight: 600; } .ln strong { color: var(--ink); font-size: 14px; font-weight: 600; font-variant-numeric: tabular-nums; }
.few { display: flex; align-items: center; gap: 14px; margin-top: 8px; } .num { display: flex; align-items: center; height: 36px; border: 1px solid var(--ctl); border-radius: 11px; color: var(--ink); } .num button { width: 32px; height: 34px; font-size: 16px; } .num output { min-width: 18px; text-align: center; font-weight: 500; } .rm { text-decoration: underline; text-underline-offset: 3px; }
.none { position: absolute; left: 24px; right: 24px; top: 40%; text-align: center; color: var(--muted); opacity: 0; visibility: hidden; transition: opacity .3s; } .is-none .none { opacity: 1; visibility: visible; transition-delay: .15s; } .none b { display: block; color: var(--ink); font-size: 26px; }
.tray footer { padding: 16px 24px 22px; border-top: 1px solid var(--line); } .tray footer p { display: flex; justify-content: space-between; margin-bottom: 14px; font-size: 15px; } .tray footer b { font-size: 18px; font-weight: 600; font-variant-numeric: tabular-nums; } .tray footer .gold { width: 100%; height: 52px; } .is-none footer { opacity: .45; pointer-events: none; }
@container stage (max-width: 749px) { .island { top: 8px; } .shelf { top: 98px; padding: 0 12px; } .card { width: 232px; height: 416px; } .tray { left: 6px; right: 6px; top: 6px; bottom: 6px; width: auto; border-radius: 22px; } .tray header { padding: 14px 8px 10px 20px; } .tray h4 { font-size: 30px; } .body { padding: 4px 10px; } .ln { grid-template-columns: 84px minmax(0, 1fr); padding: 10px; } .ln figure { height: 66px; } .ln strong { grid-column: 2; } .tray footer { padding: 14px 18px 18px; } }`,
  html: html`${header()}<div class="shelf">${SHELF.map(card).join('')}</div><div class="scrim"></div>
<div class="tray" role="dialog" aria-label="Your tray"><header><h4 class="serif">Your tray</h4><i data-count>0</i><button class="shut" aria-label="Close the tray" data-shut>${ic.close(21)}</button></header><div class="body"><div class="lines"></div><p class="none"><b class="serif">Your tray is waiting.</b>Add a frame and it shows up here.</p></div><footer><p><span>Total</span><b data-total>₹0.00</b></p><button class="gold" data-note="Opens the tray as a full page">Review your tray${ic.arrow()}</button></footer></div>`,
  start(c) {
    const box = drawer(c, '.tray', '.scrim'), counts = c.$$('[data-count]'), total = c.$('[data-total]');
    c.$('.all').classList.add('is-compact');
    const inside = basket(c, '.lines', {
      draw: line, price: (id) => find(id).price, write: money,
      onChange(n, sum, was) {
        counts.forEach((el) => { if (el.textContent !== `${n}`) { el.textContent = n; again(el, 'pops'); } });
        roll(c, total, was, sum, money); c.$('.tray').classList.toggle('is-none', !n);
      },
    });
    inside.add('02v', 1, true);
    adds(c, (i) => { box.open(); c.after(180, () => inside.add(SHELF[i].id)); });
    compares(c);
    c.press('[data-cart]', box.open); c.press('[data-menu], [data-nav]', () => c.note('Opens the menu'));
    if (c.calm) box.open();
    c.demo(async (d) => { await d.tap('[data-add="1"]'); });
  },
};
