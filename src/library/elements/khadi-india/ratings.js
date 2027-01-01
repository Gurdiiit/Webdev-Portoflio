// The visitor gives the stars, so there is no score on show that nobody gave. Each star is an
// outline in running stitch until it is filled.
import { css, html } from '../../kit.js';
import store, { sw } from './_store.js';

const STAR = 'M12 2.6l2.8 6.1 6.6.8-4.9 4.5 1.3 6.6L12 17.3 6.2 20.6l1.3-6.6L2.6 9.5l6.6-.8z';
const SAY = ['Press a star.', 'Not for me.', 'It was all right.', 'Good. I would use it again.', 'Very good.', 'My mother asked where I got it.'];
export default {
  store, middle: true,
  css: css`
.w { position: relative; width: min(400px, 100cqw - 32px); padding: 26px 24px 24px; border-radius: 26px; background: #fffdf8; box-shadow: 0 0 0 1px #10231a1f; text-align: center; --si: 7px; --sr: 15px; --sc: #a3122a73; } .w h4 { font-size: 25px; line-height: 1.15; } .w > p { min-height: 1.6em; margin-top: 12px; font-size: 15px; font-weight: 600; } .w small { display: block; margin-top: 2px; color: #4f483f; font-size: 13px; }
.five { display: flex; justify-content: center; margin-top: 16px; } .five button { width: 56px; height: 58px; display: grid; place-items: center; } .five svg { width: 42px; height: 42px; overflow: visible; transition: transform .35s cubic-bezier(.3, 1.6, .5, 1); } .five button:is(:hover, .is-over) svg { transform: translateY(-3px); } .five button:is(:active, .is-down) svg { transform: scale(.84); }
.so { fill: none; stroke: #a3122a; stroke-width: 1.2; stroke-dasharray: 2.6 1.9; stroke-linejoin: round; } .sf { fill: #e9a21b; transform-origin: 12px 12px; transform: scale(0) rotate(-40deg); transition: transform .5s cubic-bezier(.3, 1.6, .5, 1); transition-delay: calc(var(--d, 0) * 1ms); } .on .sf { transform: none; } .on .so { stroke: #7a0e1e; }`,
  html: html`<div class="w st">${sw}<h4 class="hf">How was the shampoo?</h4><div class="five" role="radiogroup" aria-label="Stars">${[1, 2, 3, 4, 5].map((n) => `<button role="radio" aria-checked="false" aria-label="${n} ${n === 1 ? 'star' : 'stars'}" data-star="${n}"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="sf" d="${STAR}"/><path class="so" d="${STAR}"/></svg></button>`).join('')}</div><p aria-live="polite">${SAY[0]}</p><small>In the store, the stars stand beside the product’s name.</small></div>`,
  start(c) {
    const all = c.$$('[data-star]'), say = c.$('.w > p');
    let n = 0;
    const paint = (to, from = n) => all.forEach((b, i) => { b.classList.toggle('on', i < to); b.style.setProperty('--d', to > from ? Math.max(0, i - from) * 70 : Math.max(0, from - 1 - i) * 40); });
    const set = (to) => { paint(to); n = to; all.forEach((b, i) => b.setAttribute('aria-checked', i === n - 1)); say.textContent = SAY[n]; say.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'ease-out' }); };
    c.press('[data-star]', (b) => set(+b.dataset.star === n ? 0 : +b.dataset.star));
    c.on(c.$('.five'), 'keydown', (e) => { const by = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (!by) return; e.preventDefault(); set(Math.min(5, Math.max(1, n + by))); all[n - 1].focus(); });
    c.demo(async (d) => { await d.tap(all[2]); await d.wait(900); await d.tap(all[4]); });
  },
};
