// What the site keeps on the visitor's device, in three sentences. Nothing is ticked beforehand,
// and the same card comes back from the foot of the page.
import { clamp, css, goTo, html, pic } from '../../kit.js';
import store, { ic, red } from './_store.js';
import { header, headerCss } from './_header.js';

const tick = (id, text) => html`<label class="tk"><input type="checkbox" data-${id}><i>${ic.tick(14)}</i><span>${text}</span></label>`;
export default {
  store,
  css: headerCss + css`
.steel { position: absolute; inset: 0 0 52px; overflow: hidden; } .steel img { width: 100%; height: 100%; object-fit: cover; object-position: 60% 50%; } .steel::after { content: ''; position: absolute; inset: 0; background: linear-gradient(180deg, #121719b0, transparent 40%, #121719e6); }
.foot { position: absolute; inset: auto 0 0; display: flex; align-items: center; gap: 22px; height: 52px; padding: 0 24px; border-top: 1px solid var(--line); background: var(--surface); color: var(--soft); font-size: 13px; } .foot span { flex: 1; } .foot > :is(a, button) { min-height: 44px; line-height: 44px; } .foot button { color: var(--ink); font-weight: 600; text-decoration: underline; text-underline-offset: 4px; }
.pb { position: absolute; z-index: 20; inset: auto 18px 70px; padding: 22px 24px; border-radius: 22px; background: linear-gradient(135deg, #3d4e58f7, #1c292efa 55%, #2c3c44f7); will-change: transform; } .pb h4 { margin: 5px 0 9px; font-size: 27px; font-weight: 600; letter-spacing: -.03em; line-height: 1.1; } .pb > p:not(.eye) { max-width: 62ch; text-wrap: pretty; color: var(--soft); font-size: 14px; line-height: 1.55; }
.ln { display: flex; flex-wrap: wrap; gap: 0 20px; margin: 4px 0 8px; } .ln a { min-height: 40px; line-height: 40px; font-size: 13px; text-decoration: underline; text-underline-offset: 3px; }
.tk { display: flex; align-items: center; gap: 12px; min-height: 46px; border-top: 1px solid var(--rim); cursor: pointer; } .tk input { position: absolute; opacity: 0; } .tk i { display: grid; place-items: center; flex: none; width: 24px; height: 24px; border: 1px solid #7f939d; border-radius: 7px; background: #0f1517; transition: background-color .2s, border-color .2s, transform .4s cubic-bezier(.3, 1.7, .5, 1); } .tk svg { stroke-dasharray: 24; stroke-dashoffset: 24; transition: stroke-dashoffset .3s var(--e); } .tk :checked + i { background: #b23d33; border-color: #ffb9b1; transform: scale(1.06); } .tk :checked + i svg { stroke-dashoffset: 0; } .tk :focus-visible + i { outline: 2px solid var(--ring); outline-offset: 3px; } .tk small { color: var(--soft); font-size: 12.5px; }
.go { display: grid; grid-template-columns: 1fr 1fr; gap: 9px; margin-top: 12px; } .go button { width: 100%; height: 46px; border-radius: 14px; font-size: 13.5px; }
@container stage (max-width: 520px) { .pb { inset: auto 10px 62px; padding: 17px 16px; } .pb h4 { font-size: 24px; } .pb > p:not(.eye) { font-size: 13.5px; } .foot { gap: 14px; padding: 0 16px; } .ln { gap: 0 16px; } .ln a { font-size: 12.5px; } .tk { font-size: 13.5px; } .go button { padding: 0 8px; gap: 8px; font-size: 13px; } }`,
  html: html`<figure class="steel"><img src="${pic('crsr-drill')}" alt=""></figure>${header()}<footer class="foot"><span>Ludhiana, since 1947</span><a href="#">Site terms</a><button data-back>Cookie settings</button></footer>
<section class="pb glass" role="dialog" aria-label="Your privacy" tabindex="-1"><p class="eye">Your privacy</p><h4>A little clarity.</h4><p>Essential storage keeps sign-in and selected tools working. No analytics or advertising trackers are installed. Optional welcome memory is off until you choose it.</p>
<div class="ln"><a href="#">Privacy &amp; cookies</a><a href="#">Site terms</a><a href="#">Returns &amp; refunds</a></div>${tick('mind', 'Remember my welcome on this device')}${tick('read', 'I have read the site terms <small>(acknowledgement only)</small>')}<div class="go"><button class="quiet" data-save="">Essential only</button>${red('Save my choices', 'data-save="1"')}</div></section>`,
  start(c) {
    const box = c.$('.pb'), back = c.$('[data-back]'), mind = c.$('[data-mind]');
    let up = true, t = 1, stop = null, kept = false;
    const put = (k) => { t = k; box.style.transform = k >= 1 && k < 1.0001 ? 'none' : `translate3d(0, ${((1 - k) * 110).toFixed(1)}%, 0)`; box.style.opacity = clamp(k * 2).toFixed(3); box.style.visibility = k > 0.02 ? 'visible' : 'hidden'; };
    const go = (to) => { up = to; box.toggleAttribute('inert', !to); stop?.(); stop = c.glide(to ? 'land' : 'tap', t, to ? 1 : 0, put); };
    c.press('[data-save]', (b) => { kept = !!b.dataset.save && mind.checked; mind.checked = kept; const inside = box.contains(c.root.activeElement); go(false); if (inside) back.focus({ preventScroll: true }); });
    c.press('[data-back]', (b, e) => { if (up) return; mind.checked = kept; go(true); goTo(e, box); });
    if (c.calm) { mind.checked = true; } else { put(0); go(true); }
    c.demo(async (d) => { await d.tap('[data-mind]'); await d.wait(700); await d.tap('[data-save="1"]'); await d.wait(1200); await d.tap('[data-back]'); });
  },
};
