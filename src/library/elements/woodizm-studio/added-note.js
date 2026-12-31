// A slip of paper comes up from the edge, says what went in, and leaves by itself.
import { again, css, html, pic } from '../../kit.js';
import store, { wood } from './_store.js';
import { bag } from './_header.js';

export default {
  store,
  css: css`
.w { position: absolute; inset: 0; display: grid; justify-items: center; align-content: start; padding-top: 34px; gap: 26px; } .top { display: flex; align-items: center; gap: 10px; font-size: 13.5px; font-weight: 500; } .top b { display: grid; place-items: center; width: 27px; height: 27px; border: 1px solid #34251f66; border-radius: 50%; font-size: 12px; }
.slip { position: absolute; left: 50%; bottom: 18px; width: min(400px, 100cqw - 28px); display: grid; grid-template-columns: 58px 1fr auto; align-items: center; gap: 14px; padding: 10px 18px 10px 10px; background: var(--ink); color: var(--cream); box-shadow: 0 14px 34px #1b120d59; transform: translate(-50%, 130px); overflow: hidden; } .slip img { width: 58px; height: 58px; object-fit: cover; } .slip p { font-size: 13.5px; line-height: 1.35; } .slip small { display: block; color: var(--blue); font-size: 12px; } .slip button { font-size: 13px; font-weight: 600; text-decoration: underline; text-underline-offset: 4px; } .slip i { position: absolute; left: 0; bottom: 0; width: 100%; height: 3px; background: var(--blue); transform: scaleX(var(--left, 1)); transform-origin: 0 50%; }`,
  html: html`<div class="w"><p class="top">${bag()}Your bag <b data-count>0</b></p>${wood('Add to bag', 'data-add')}</div><div class="slip" role="status" inert><img src="${pic('woodizm-coasters')}" alt=""><p>Resin Wood Coaster (Blue Pearl) <small>Added to bag</small></p><button data-note="Opens the bag">View bag</button><i></i></div>`,
  start(c) {
    const slip = c.$('.slip'), count = c.$('[data-count]');
    let n = 0, y = 1, left = 0, stop = null, up = false;
    const put = (t) => { y = t; slip.style.transform = `translate(-50%, ${(t * 130).toFixed(1)}px)`; };
    const go = (to) => { up = !to; slip.toggleAttribute('inert', !up); stop?.(); stop = c.glide(up ? 'land' : 'tap', y, to, put, () => { stop = null; }); };
    c.press('[data-add]', () => { count.textContent = ++n; again(count, 'pops'); left = 3; go(0); });
    c.frame((dt) => { if (!up || slip.matches(':hover')) return; left -= dt; slip.style.setProperty('--left', Math.max(0, left / 3).toFixed(3)); if (left <= 0) go(1); });
    if (c.calm) { n = 1; count.textContent = 1; left = 1e6; go(0); }
    c.demo(async (d) => { await d.tap('[data-add]'); });
  },
};
