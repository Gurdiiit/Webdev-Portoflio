// One press copies the code and puts it into the box, the next one uses it. Nobody has to
// remember it on the way to the basket.
import { css, html } from '../../kit.js';
import store, { ic, sw } from './_store.js';

const CODE = 'TEST10';
export default {
  store, middle: true,
  css: css`
.w { width: min(430px, 100cqw - 32px); } .cpn { grid-template-columns: auto minmax(0, 1fr) auto; padding: 14px 14px 14px 16px; border-radius: 18px; } .cpn-ic { width: 42px; height: 42px; } .cpn-t strong { font-size: 16px; } .cpn-t > span { font-size: 13px; } .cpn-btn { height: 44px; min-width: 84px; padding: 0 15px; font-size: 12px; }
.cpn .code { justify-self: start; width: auto; padding: 0; border: 0; background: none; box-shadow: none; margin-top: 4px; font: 600 14px/1 var(--lf); letter-spacing: .1em; color: #a3122a; }
.use { position: relative; display: flex; gap: 9px; margin-top: 14px; padding: 14px; border-radius: 20px; background: #fffdf8; box-shadow: 0 0 0 1px #10231a1a; } .use .field { flex: 1; min-width: 0; font-family: var(--lf); letter-spacing: .1em; text-transform: uppercase; } .use .field::placeholder { letter-spacing: 0; text-transform: none; font-family: var(--bf); } .use .btn { padding: 0 20px; }
.fly { position: absolute; left: 0; top: 0; z-index: 5; padding: 8px 12px; border-radius: 10px; background: #fbf0d2; box-shadow: 0 6px 16px #10231a33; font: 600 14px/1 var(--lf); letter-spacing: .1em; color: #a3122a; pointer-events: none; }
.ok { display: flex; align-items: center; gap: 9px; min-height: 22px; margin: 12px 4px 0; color: #1f4d36; font-size: 14.5px; font-weight: 600; opacity: 0; transform: translateY(-6px); transition: opacity .3s, transform .5s cubic-bezier(.3, 1.4, .5, 1); } .is-on .ok { opacity: 1; transform: none; }`,
  html: html`<div class="w"><div class="cpn">${sw}<span class="cpn-ic">${ic('tick', 21)}</span><span class="cpn-t"><strong>Your code</strong><span class="code">${CODE}</span></span><button class="cpn-btn" data-copy>Copy</button></div>
<form class="use"><input class="field" aria-label="Discount code" placeholder="Discount code" autocomplete="off" spellcheck="false"><button class="btn btn-ivory" data-apply>${sw}Apply</button></form><p class="ok" role="status">${ic('tick', 19)}<span></span></p></div>`,
  start(c) {
    const w = c.$('.w'), box = c.$('.field'), copy = c.$('[data-copy]'), ok = c.$('.ok span');
    const at = (el) => { const a = el.getBoundingClientRect(), b = w.getBoundingClientRect(), k = b.width / w.offsetWidth || 1; return [(a.left - b.left) / k, (a.top - b.top) / k]; };
    const clear = () => { w.classList.remove('is-on'); copy.textContent = 'Copy'; };
    c.press('[data-copy]', () => {
      if (box.value === CODE) return;
      copy.textContent = 'Copied';
      navigator.clipboard?.writeText(CODE).catch(() => {}); // only a help: the box is filled anyway
      const f = Object.assign(document.createElement('span'), { className: 'fly', textContent: CODE }), [x, y] = at(c.$('.code')), [tx, ty] = at(box);
      w.append(f); w.style.position = 'relative';
      c.glide('travel', 0, 1, (t) => { f.style.transform = `translate(${(x - 10 + (tx + 6 - x + 10) * t).toFixed(1)}px, ${(y - 8 + (ty + 8 - y + 8) * t - Math.sin(Math.min(1, t) * Math.PI) * 26).toFixed(1)}px)`; }, () => { f.remove(); box.value = CODE; });
    });
    c.press('[data-apply]', () => {
      const typed = box.value.trim().toUpperCase();
      if (!typed) { box.focus(); return; }
      ok.textContent = typed === CODE ? `${CODE} is on. The discount comes off at the checkout.` : 'That code doesn’t work here.';
      c.$('.ok svg').style.display = typed === CODE ? '' : 'none'; c.$('.ok').style.color = typed === CODE ? '' : '#a3122a';
      w.classList.remove('is-on'); void w.offsetWidth; w.classList.add('is-on');
    });
    c.on(box, 'input', clear);
    c.demo(async (d) => { await d.tap('[data-copy]'); await d.wait(1200); await d.tap('[data-apply]'); });
  },
};
