// "A little out of sight.": the headline of the page that is not there is out of focus, and the
// lens under the pointer brings it back. Pointing at the way out makes all of it sharp.
import { clamp, css, enter, html } from '../../kit.js';
import store, { ic } from './_store.js';

const NONE = [
  ['Lost page', 'A little out of sight.', 'This page could not be found. Explore our eyewear collection or use search.', 'Shop eyewear'],
  ['Empty tray', 'Your tray is waiting.', 'Explore the collection and find a pair that feels like you.', 'Explore the collection'],
  ['No results', 'No frames found.', 'Try removing a filter or exploring another collection.', 'Explore the collection'],
];
export default {
  store,
  css: css`
.ab { position: absolute; inset: 0; display: grid; grid-template-rows: auto 1fr auto; justify-items: center; gap: 6px; padding: 16px 20px 34px; text-align: center; background: radial-gradient(64% 54% at 50% 42%, #2c5a5799, transparent); }
.tb { display: flex; gap: 4px; padding: 4px; border-radius: 18px; } .tb button { min-height: 44px; padding: 0 15px; border-radius: 14px; color: var(--muted); font-size: 13.5px; font-weight: 500; transition: color .2s, background-color .2s; } .tb [aria-pressed='true'] { color: var(--on-gold); background: var(--gold); }
.sc { position: relative; display: grid; place-items: center; width: 100%; cursor: none; touch-action: pan-y; } .sc h4, .ls span { max-width: 6.2em; font-size: 78px; line-height: .98; text-align: center; text-wrap: balance; } .sc h4 { filter: blur(7px); opacity: .82; transition: filter .5s var(--e), opacity .4s; } .is-clear h4 { filter: none; opacity: 1; }
.ls { position: absolute; left: 0; top: 0; width: 196px; height: 196px; border-radius: 50%; box-shadow: 0 0 0 3px var(--gold), 0 0 0 7px #0b1d1f, 0 0 0 8px #d4bb8a66, 0 22px 44px #0009; pointer-events: none; transition: opacity .3s; } .ls::before { content: ''; position: absolute; left: 50%; top: calc(100% + 5px); width: 15px; height: 34px; margin-left: -7.5px; border-radius: 3px 3px 8px 8px; background: var(--fill); transform-origin: 50% -103px; transform: rotate(-38deg); } .ls b { position: absolute; inset: 0; overflow: hidden; border-radius: 50%; background: radial-gradient(circle at 50% 44%, #2b5653, #1a393b 78%); } .ls span { position: absolute; left: 0; top: 0; width: max-content; color: #fffdf3; transform-origin: 0 0; } .ls b::after { content: ''; position: absolute; inset: 0; border-radius: 50%; background: linear-gradient(132deg, #ffffff30, #ffffff0a 30%, transparent 46% 74%, #ffffff12); } .is-clear .ls { opacity: 0; }
.ab p { text-wrap: balance; max-width: 42ch; min-height: 48px; color: var(--muted); font-size: 16px; line-height: 1.5; } .to { display: flex; gap: 10px; margin-top: 16px; } .to .glass { width: 48px; height: 48px; display: grid; place-items: center; border-radius: 16px; }
@container stage (min-width: 750px) { .sc h4, .ls span { font-size: 104px; } .ls { width: 230px; height: 230px; } .ls::before { transform-origin: 50% -120px; } }
@container stage (max-width: 469px) { .ab { padding: 14px 16px 30px; } .tb button { padding: 0 12px; } .sc h4, .ls span { font-size: 66px; } .ls { width: 168px; height: 168px; } .ls::before { transform-origin: 50% -89px; } }`,
  html: html`<div class="ab"><div class="tb glass" role="group" aria-label="What is not there">${NONE.map(([n], i) => `<button aria-pressed="${!i}">${n}</button>`).join('')}</div>
<div class="sc"><h4 class="serif"></h4><div class="ls" aria-hidden="true"><b><span class="serif"></span></b></div></div>
<div class="ft"><p role="status"></p><div class="to" style="justify-content: center"><button class="gold" data-note="Opens the collection"><b></b>${ic.arrow()}</button><button class="glass" aria-label="Search" data-note="Opens the search">${ic.search()}</button></div></div></div>`,
  start(c) {
    const box = c.$('.ab'), sc = c.$('.sc'), head = c.$('.sc h4'), ls = c.$('.ls'), twin = c.$('.ls span'), tabs = c.$$('.tb button'), P = c.$('.ft p'), b = c.$('.gold b');
    const BIG = 1.1;
    let w = 0, h = 0, r = 0, hx = 0, hy = 0, x = 0, y = 0, tx = 0, ty = 0, end = null, held = false;
    const put = () => {
      ls.style.transform = `translate(${(x - r).toFixed(1)}px, ${(y - r).toFixed(1)}px)`;
      twin.style.transform = `translate(${(r - (x - hx) * BIG).toFixed(1)}px, ${(r - (y - hy) * BIG).toFixed(1)}px) scale(${BIG})`;
    };
    const run = () => { end ??= c.frame((dt) => { const k = 1 - Math.exp(-dt * 11); x += (tx - x) * k; y += (ty - y) * k; put(); if (Math.abs(tx - x) + Math.abs(ty - y) < 0.2) { end(); end = null; } }); };
    const to = (a, d) => { tx = clamp(a, 0, w); ty = clamp(d, h * 0.16, h * 0.84); if (c.calm) { x = tx; y = ty; put(); } else run(); };
    const size = () => { w = sc.clientWidth; h = sc.clientHeight; r = ls.offsetWidth / 2; twin.style.width = `${head.offsetWidth}px`; hx = head.offsetLeft; hy = head.offsetTop; };
    const show = (i, first) => {
      const [, title, text, label] = NONE[i];
      tabs.forEach((t, k) => t.setAttribute('aria-pressed', k === i)); head.textContent = twin.textContent = title; P.textContent = text; b.textContent = label;
      size(); put(); if (first) return;
      if (!c.calm) { enter([P, c.$('.to')], { step: 70, y: 10 }); head.animate([{ filter: 'blur(18px)', opacity: 0 }, {}], { duration: 420, easing: 'ease-out' }); }
      if (!held) to(w * (i % 2 ? 0.34 : 0.62), h * (i === 1 ? 0.36 : 0.6));
    };
    c.size(() => { size(); x = tx = w * 0.62; y = ty = h * 0.6; put(); });
    document.fonts?.ready.then(() => { size(); put(); });
    c.on(sc, 'pointermove', (e) => { const q = sc.getBoundingClientRect(); held = true; to(e.clientX - q.left, e.clientY - q.top); });
    c.on(sc, 'pointerdown', (e) => { const q = sc.getBoundingClientRect(); held = true; to(e.clientX - q.left, e.clientY - q.top); });
    for (const el of [c.$('.gold')]) { for (const on of ['pointerenter', 'focus']) c.on(el, on, () => box.classList.add('is-clear')); for (const no of ['pointerleave', 'blur']) c.on(el, no, () => box.classList.remove('is-clear')); }
    c.press('.tb button', (t) => show(tabs.indexOf(t)));
    show(0, true);
    c.demo(async (d) => {
      for (const [a, e] of [[0.3, 0.3], [0.7, 0.32], [0.36, 0.68], [0.64, 0.64]]) { to(w * a, h * e); await d.wait(900); }
      box.classList.add('is-clear'); await d.over('.gold', 1100); box.classList.remove('is-clear');
      await d.tap(tabs[1]); await d.wait(1500); await d.tap(tabs[2]); await d.wait(1500); await d.tap(tabs[0]);
    });
  },
};
