// What is on the menu card: the café on one side, the people you bring on the other.
import { css, html, icon, pic } from '../../kit.js';
import { kolam } from './_store.js';

const rows = (list) => list.map((t, i) => `<a href="#" style="--i:${i}">${t}${icon('M4 12h16m-6-6 6 6-6 6', 18, 1.7)}</a>`).join('');
export const card = html`<div class="card" hidden><div class="l"><b>At the café</b>${rows(['Explore the menu', 'Find a café', 'Our story'])}</div><div class="l"><b>In good company</b>${rows(['Catering enquiries', 'Franchising', 'Your enquiries'])}</div><figure><img src="${pic('tanjore-room')}" alt=""><figcaption>A warm welcome, in Delhi.</figcaption></figure>${kolam('is-red')}</div>`;
export const cardCss = css`
.card { position: absolute; right: 0; top: calc(100% + 12px); width: min(890px, 100%); display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 30px; padding: 26px 28px 24px; border: 2px solid var(--red); border-radius: 30px; color: var(--ink); background-color: var(--page); background-image: radial-gradient(circle at 44px 60px, #25282559 1.1px, transparent 1.9px), radial-gradient(circle at 192px 24px, #25282540 1px, transparent 1.7px); background-size: 240px 190px; box-shadow: 0 18px 38px #25282529; transform-origin: 88% 0; }
.card b { display: block; margin-bottom: 8px; color: var(--red); font-size: 13.5px; font-weight: 600; } .card a { display: flex; align-items: center; justify-content: space-between; padding: 12px 0; border-bottom: 1px solid var(--line); font-size: 15px; font-weight: 500; transition: color .2s; } .card a svg { transition: transform .45s var(--e); } .card a:is(:hover, .is-over) { color: var(--red); } .card a:is(:hover, .is-over) svg { transform: translateX(5px); }
.card img:not(.kolam) { width: 100%; height: 150px; object-fit: cover; border-radius: 22px; } .card figcaption { margin-top: 9px; color: var(--muted); font-size: 12.5px; } .card .kolam { position: absolute; right: -26px; top: -26px; width: 96px; opacity: .5; }
@container stage (max-width: 749px) { .card { grid-template-columns: 1fr 1fr; gap: 16px; padding: 18px 16px 20px; border-radius: 26px; } .card figure, .card .kolam { display: none; } .card a { padding: 11px 0; font-size: 13px; } .card b { font-size: 12.5px; } .card a svg { width: 15px; } }
@container stage (max-width: 345px) { .card { gap: 14px; padding: 18px 13px 20px; } .card a { font-size: 12.5px; } .card a svg { width: 13px; } }
`;
// the card swings down from the button on a spring, and folds back up
export const hang = (c) => {
  const box = c.$('.card'), b = c.$('[data-menu]');
  let on = false, stop = null;
  const show = (x) => { box.style.transform = `perspective(900px) rotateX(${((1 - x) * -34).toFixed(2)}deg) scale(${(0.92 + 0.08 * x).toFixed(4)})`; box.style.opacity = Math.min(1, Math.max(0, x * 1.7)); };
  const set = (to) => {
    if (to === on) return;
    on = to; b.setAttribute('aria-expanded', on);
    const from = stop ? stop() : on ? 0 : 1;
    box.hidden = false;
    stop = c.glide(on ? 'land' : 'tap', from, on ? 1 : 0, show, () => { stop = null; if (!on) box.hidden = true; else box.style.transform = ''; });
  };
  c.press('[data-menu]', () => set(!on));
  c.press('.page', () => set(false));
  c.on(c.root, 'keydown', (e) => { if (e.key === 'Escape') set(false); });
  return { open: () => set(true), shut: () => set(false) };
};
