// A wide soft corner, and a bar of glass along the foot of the photograph with the way in.
import { css, html, pic } from '../../kit.js';
import store, { ic } from './_store.js';

export default {
  store,
  css: css`
.shot { position: absolute; inset: 18px; border-radius: 28px; overflow: hidden; background: #163234; } .shot img { position: absolute; inset: -5%; width: 110%; height: 110%; max-width: none; object-fit: cover; object-position: 96% 50%; } .shot::after { content: ''; position: absolute; inset: 0; border-radius: inherit; box-shadow: inset 0 0 0 1px #ffffff40; pointer-events: none; }
.bar { position: absolute; z-index: 1; left: 14px; right: 14px; bottom: 14px; display: flex; justify-content: space-between; align-items: center; height: 58px; padding: 0 20px; border-radius: 19px; font-size: 13px; } .bar b { display: flex; align-items: center; gap: 9px; font-weight: 600; } .bar .i { transition: transform .4s var(--e); } .shot:is(:hover, .is-over) .bar .i { transform: translateX(5px); } @container stage (max-width: 420px) { .bar span span { display: none; } } @container stage (min-width: 560px) and (max-width: 940px) { .shot img { inset: 50% -2% auto auto; width: 176%; height: auto; translate: 0 -47.7%; } }`,
  html: html`<a class="shot" href="#" data-note="Opens the sunglasses"><img src="${pic('shiva-campaign')}" alt=""><div class="bar glass"><span>Selected <span>at Shiva Opticals</span></span><b>Sunglasses ${ic.arrow(17)}</b></div></a>`,
  start(c) {
    const img = c.$('.shot img'), shot = c.$('.shot');
    let x = 0, y = 0, tx = 0, ty = 0;
    c.on(shot, 'pointermove', (e) => { const r = shot.getBoundingClientRect(); tx = 0.5 - (e.clientX - r.left) / r.width; ty = 0.5 - (e.clientY - r.top) / r.height; });
    c.on(shot, 'pointerleave', () => { tx = ty = 0; });
    c.frame((dt) => { const k = 1 - Math.exp(-dt * 6); if (Math.abs(tx - x) + Math.abs(ty - y) < 0.001) return; x += (tx - x) * k; y += (ty - y) * k; img.style.transform = `translate3d(${(x * 26).toFixed(2)}px, ${(y * 20).toFixed(2)}px, 0)`; });
    c.demo(async (d) => { tx = 0.45; ty = -0.3; await d.wait(1300); tx = -0.45; ty = 0.3; await d.wait(1300); tx = ty = 0; });
  },
};
