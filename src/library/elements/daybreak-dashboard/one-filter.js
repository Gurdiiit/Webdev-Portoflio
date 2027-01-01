// One choice at the top, and everything under it follows: the total, its share of all sales, the
// five channels and the seven days. Each is worked out from the same small table.
import { css, html, mix, roll } from '../../kit.js';
import store, { CHANNELS, LINES, chip, week } from './_store.js';

const BY = { All: [8.1, 6.9, 4.3, 2.1, 3.2], Kitchen: [2.6, 2.2, 0.8, 0.8, 1.0], Snacks: [0.4, 0.9, 1.7, 0.2, 0.3], Home: [0.5, 1.1, 0.2, 0.2, 0.2] }, NAMES = Object.keys(BY);
const sum = (list) => Math.round(list.reduce((a, b) => a + b, 0) * 10) / 10, ALL = sum(BY.All);
const line = (n) => LINES.find((l) => l.name === n) ?? { change: 12, why: 'Kitchen carried it.', days: [60, 74, 78, 58, 62, 68, 76] };
export default {
  store,
  css: css`
.one { position: absolute; inset: 16px; display: grid; gap: 10px; grid-template: auto 148px 1fr 132px / 1fr 1fr; } .pick { grid-column: 1 / -1; } .pick button { flex: 1; padding: 0 6px; }
.card { min-width: 0; padding: 16px; } .total .big { margin: 12px 0 14px; font-size: 42px; } .total .chip { padding: 0 8px; } .total .chip u { text-decoration: none; } .because { display: none; }
.share svg { position: absolute; right: 14px; bottom: 14px; width: 92px; height: 92px; rotate: -90deg; } .share circle { fill: none; stroke: #222a47; stroke-width: 11; } .share circle + circle { stroke: var(--sales); stroke-linecap: round; stroke-dasharray: var(--d) 300; } .share b { position: absolute; right: 14px; bottom: 14px; display: grid; place-items: center; width: 92px; height: 92px; font-size: 21px; font-weight: 620; line-height: 1; letter-spacing: -.04em; font-variant-numeric: tabular-nums; }
.by, .days { grid-column: 1 / -1; } .cols { --tall: calc(100% - 46px); position: absolute; inset: 44px 16px 15px; display: flex; gap: 9px; } .cols li { position: relative; flex: 1; text-align: center; } .cols div { position: absolute; left: 0; right: 0; top: 22px; bottom: 22px; overflow: hidden; border-radius: 0 0 5px 5px; } .cols i { display: block; height: 130%; border-radius: 7px 7px 0 0; background: linear-gradient(#5b7bff, #3b5be0 60%); transform: translateY(calc((1 - var(--v)) * 76.9%)); } .cols b { position: absolute; left: 0; right: 0; top: 0; bottom: 22px; font-size: 14.5px; font-weight: 560; line-height: 1; } .cols b span { position: absolute; left: 0; right: 0; top: calc((1 - var(--v)) * (100% - 22px)); font-variant-numeric: tabular-nums; } .cols > li > span { position: absolute; left: -8px; right: -8px; bottom: 0; font-size: 13px; line-height: 1; color: var(--ink-3); }
.days .week { --bar: .52px; position: absolute; left: 16px; right: 16px; bottom: 15px; } .week i { transition: height .5s calc(var(--i) * .03s) var(--pop), background-color .25s; }
@container stage (max-width: 345px) { .total .big { font-size: 36px; } }
@container stage (min-width: 750px) { .because { display: block; position: absolute; left: 24px; right: 20px; bottom: 24px; font-size: 15.5px; line-height: 1.35; color: var(--ink-2); text-wrap: balance; } .one { inset: 24px; gap: 14px; grid-template: auto 1fr / 1.05fr 1fr 1.5fr 1.5fr; } .pick button { flex: none; padding: 0 20px; } .card { padding: 22px 24px; } .by, .days { grid-column: auto; } .total .big { margin: 22px 0 20px; font-size: clamp(44px, 4.3cqw, 60px); } .share svg { right: auto; left: 50%; bottom: 24px; width: min(150px, 78%); height: auto; aspect-ratio: 1; margin-left: max(-75px, -39%); } .share b { left: 0; right: 0; bottom: 24px; width: auto; height: min(150px, 78%); font-size: 30px; } .cols { inset: 60px 24px 22px; gap: 13px; } .days .week { --bar: 1.75px; left: 24px; right: 24px; bottom: 22px; gap: 11px; } }
@container stage (min-width: 750px) and (max-width: 1090px) { .card { padding: 20px 17px; } .total .big { font-size: 40px; } }
@container stage (min-width: 750px) and (max-width: 1040px) and (min-height: 560px) { .card { padding: 22px 24px; } .one { grid-template: auto 206px minmax(0, 1fr) / 1fr 1fr; } .total .big { margin: 14px 0; font-size: 44px; } .share svg { left: auto; right: 24px; bottom: 28px; width: 150px; margin: 0; } .share b { left: auto; right: 24px; bottom: 28px; width: 150px; height: 150px; } }`,
  html: html`<div class="one"><div class="pick" role="radiogroup" aria-label="Show sales of">${NAMES.map((n, i) => `<button role="radio" aria-checked="${!i}" tabindex="${i ? -1 : 0}" data-i="${i}">${n}</button>`).join('')}</div>
<section class="card total" aria-live="polite"><h4>Sales this week</h4><p class="big">₹<b data-total>${ALL}</b><small> L</small></p><p data-chip></p><p class="because"></p></section>
<section class="card share"><h4>Share of sales</h4><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44"/><circle cx="50" cy="50" r="44"/></svg><b data-share>100%</b></section>
<section class="card by"><h4>By channel</h4><ul class="cols">${CHANNELS.map((n) => `<li><div><i></i></div><b><span></span></b><span>${n}</span></li>`).join('')}</ul></section>
<section class="card days"><h4>Last seven days</h4><div data-week></div></section></div>`,
  start(c) {
    const all = c.$$('.pick button'), bars = c.$$('.cols li'), ring = c.$('.share circle + circle'), total = c.$('[data-total]'), share = c.$('[data-share]'), R = 2 * Math.PI * 44;
    let on = -1, now = null, stop = null;
    const draw = (s) => { bars.forEach((li, i) => { li.style.setProperty('--v', Math.max(0, s.v[i] / s.top).toFixed(4)); li.querySelector('b span').textContent = Math.max(0, s.v[i]).toFixed(1); }); ring.style.setProperty('--d', (Math.min(1, Math.max(0, s.part)) * R).toFixed(1)); ring.style.strokeLinecap = s.part > .97 ? 'butt' : 'round'; };
    const pick = (n) => {
      if (n === on) return; const name = NAMES[n], v = BY[name], s = { v, top: Math.max(...v), part: sum(v) / ALL }, from = now, was = on; on = n;
      all.forEach((b, i) => { b.setAttribute('aria-checked', i === n); b.tabIndex = i === n ? 0 : -1; });
      c.$('[data-chip]').innerHTML = chip(line(name).change, '<u>on last week</u>'); c.$('[data-chip] u').hidden = c.narrow;
      c.$('.because').textContent = line(name).why; const days = line(name).days; if (was < 0) c.$('[data-week]').innerHTML = week(days); else c.$$('.week li').forEach((li, i) => { li.style.setProperty('--v', Math.abs(days[i])); li.classList.toggle('is-out', days[i] < 0); });
      if (!from) { now = s; draw(now); return; }
      roll(c, total, sum(BY[NAMES[was]]) * 10, sum(v) * 10, (x) => (x / 10).toFixed(1)); roll(c, share, Math.round(from.part * 100), Math.round(s.part * 100), (x) => `${x}%`);
      stop?.(); stop = c.glide('land', 0, 1, (t) => { now = { v: v.map((x, i) => mix(from.v[i], x, t)), top: mix(from.top, s.top, t), part: mix(from.part, s.part, t) }; draw(now); }, () => { stop = null; });
    };
    c.press('.pick button', (b) => pick(+b.dataset.i));
    c.on(c.$('.pick'), 'keydown', (e) => { const by = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (by) { e.preventDefault(); pick((on + by + all.length) % all.length); all[on].focus(); } });
    c.size(() => { const u = c.$('[data-chip] u'); if (u) u.hidden = c.narrow; });
    pick(0);
    c.demo(async (d) => { for (const i of [1, 2, 3, 0]) { await d.tap(all[i]); await d.wait(1300); } });
  },
};
