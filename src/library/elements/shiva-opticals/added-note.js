// A pane of glass drops from the header, right under the tray it is talking about.
import { again, css, html, pic, says } from '../../kit.js';
import store, { ic } from './_store.js';

export default {
  store,
  css: css`
.bar { position: absolute; left: 14px; right: 14px; top: 14px; display: flex; align-items: center; justify-content: space-between; height: 62px; padding: 0 10px 0 20px; border-radius: 21px; } .bar .brand { display: block; width: 150px; height: 25px; } .bag { position: relative; display: grid; place-items: center; width: 46px; height: 46px; border-radius: 15px; box-shadow: inset 0 0 0 1px var(--rim); } .badge { right: 5px; top: 5px; }
.mid { position: absolute; left: 0; right: 0; bottom: 40px; display: grid; justify-items: center; } .gold b { font-weight: 600; }
.note { position: absolute; z-index: 3; right: 14px; top: 86px; width: min(330px, 100cqw - 28px); display: grid; grid-template-columns: 74px 1fr; gap: 13px; align-items: center; padding: 11px 16px 11px 11px; border-radius: 20px; background: linear-gradient(125deg, #2c4f51, #173436); transform-origin: calc(100% - 32px) -10px; visibility: hidden; } .note::before { content: ''; position: absolute; right: 25px; top: -6px; width: 13px; height: 13px; background: #24474a; rotate: 45deg; border-radius: 3px 0 0; } .note img { width: 74px; height: 56px; padding: 6px; border-radius: 13px; background: #fff; object-fit: contain; } .note b { display: block; font-size: 14.5px; font-weight: 600; } .note span { color: var(--muted); font-size: 12.5px; } .note button { color: var(--gold); font-size: 12.5px; font-weight: 600; }`,
  html: html`<div class="bar glass"><i class="brand"></i><button class="bag" aria-label="Your tray" data-note="Opens the tray">${ic.bag()}<i class="badge" style="font-style:normal" data-count>0</i></button></div><div class="mid"><button class="gold" data-add><b>Add frame to tray</b></button></div>
<div class="note glass" role="status" inert><img src="${pic('shiva-prada-02v')}" alt=""><p><b>Prada 02V is in your tray</b><span>Frame only · Brown</span> · <button data-note="Opens the tray">Review</button></p></div>`,
  start(c) {
    const note = c.$('.note'), count = c.$('[data-count]');
    let n = 0, t = 0, left = 0, stop = null, up = false;
    const put = (x) => { t = x; note.style.transform = `translateY(${((1 - x) * -14).toFixed(1)}px) scale(${(0.86 + 0.14 * x).toFixed(3)})`; note.style.opacity = Math.min(1, Math.max(0, x * 1.6)).toFixed(2); note.style.visibility = x > 0.01 ? 'visible' : 'hidden'; };
    const go = (to) => { up = !!to; note.toggleAttribute('inert', !to); stop?.(); stop = c.glide(to ? 'pop' : 'tap', t, to, put, () => { stop = null; }); };
    c.press('[data-add]', (b) => { count.textContent = ++n; again(count, 'pops'); says(c, b, 'In your tray'); left = 3; go(1); });
    c.frame((dt) => { if (up && !note.matches(':hover') && (left -= dt) <= 0) go(0); });
    if (c.calm) { count.textContent = n = 1; left = 1e6; go(1); }
    c.demo(async (d) => { await d.tap('[data-add]'); });
  },
};
