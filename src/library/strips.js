// The samples in "Materials": strips side by side, and the one that is touched opens. A light
// follows the pointer over it, because that is how a material shows what it is.
import { css, html } from './kit.js';

export const strips = (list) => html`<div class="mats" role="group" aria-label="Materials">${list.map(([name, cls, inside = ''], i) => `<button class="mat ${cls}" aria-pressed="${!i}" data-mat>${inside}<i class="shine"></i><b><span>${name}</span></b></button>`).join('')}</div>`;
export const stripsCss = css`
.mats { position: absolute; inset: 12px; display: flex; gap: 7px; } .mat { position: relative; flex: 1 1 0; min-width: 0; overflow: hidden; border-radius: var(--mat-r, 18px); text-align: left; transition: flex-grow .6s cubic-bezier(.3, 1.25, .5, 1); } .mat[aria-pressed='true'] { flex-grow: 4.2; } .mat:is(:active, .is-down) { filter: brightness(.96); }
.mat > b { position: absolute; left: 0; right: 0; bottom: 0; padding: 26px 14px 12px; font-size: 13.5px; font-weight: 600; white-space: nowrap; overflow: hidden; } .mat > b span { opacity: 0; transition: opacity .25s; } .mat[aria-pressed='true'] > b span { opacity: 1; transition-delay: .18s; }
.shine { position: absolute; left: 0; top: 0; width: 340px; height: 340px; margin: -170px 0 0 -170px; border-radius: 50%; background: radial-gradient(circle, #ffffff52, #ffffff1f 38%, transparent 68%); opacity: 0; transition: opacity .35s; pointer-events: none; will-change: transform; } .mats.is-lit [aria-pressed='true'] .shine { opacity: 1; }`;
export const startStrips = (c) => {
  const box = c.$('.mats'), all = c.$$('[data-mat]');
  const open = (b) => all.forEach((o) => o.setAttribute('aria-pressed', o === b));
  const light = (b, x, y) => { b.querySelector('.shine').style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`; };
  c.press('[data-mat]', open);
  c.on(box, 'pointerover', (e) => { if (e.pointerType !== 'mouse') return; const b = e.target.closest('[data-mat]'); if (b) open(b); });
  c.on(box, 'pointermove', (e) => { const b = e.target.closest('[data-mat]'); if (!b) return; const r = b.getBoundingClientRect(), k = r.width / b.offsetWidth || 1; box.classList.add('is-lit'); light(b, (e.clientX - r.left) / k, (e.clientY - r.top) / k); });
  c.on(box, 'pointerleave', () => box.classList.remove('is-lit'));
  c.demo(async (d) => {
    for (const b of [...all.slice(1), all[0]]) {
      open(b); box.classList.add('is-lit');
      await d.wait(350);
      const w = b.offsetWidth, h = b.offsetHeight;
      c.glide('travel', 0, 1, (t) => light(b, w * t, h * (0.75 - 0.5 * t)));
      await d.wait(1100);
    }
    box.classList.remove('is-lit');
  });
};
