// Three cards that read the same figures. The last one lists what needs somebody, and dealing
// with it there moves the other two: the missing file brings 6.2 lakh that was not counted yet.
import { again, css, html } from '../../kit.js';
import store, { CHANNELS, ic } from './_store.js';

const SOLD = [8.1, 6.9, 4.3, 2.1, 3.2], OWED = 6.2;
const SPARK = 'M0 40 L13 36 26 39 39 30 52 33 65 25 78 28 91 19 104 23 117 14 130 17 143 8';
// A figure whose digits roll like a counter: a reel holds the ten digits twice over, so a digit
// can pass 9 and carry on up.
const REEL = Array.from({ length: 23 }, (_, i) => (i + 9) % 10).join('\n');
const reels = [0, 1, 2].map((i) => `${i === 2 ? '<span>.</span>' : ''}<span class="reel" style="--i:${i}"><i>${REEL}</i></span>`).join('');
const job = (id, cls, sign, name, late, press) => `<li class="${cls}" data-job="${id}"><i class="mark">${sign}${ic.tick(15)}</i><p><b>${name}</b><span data-say>${late}</span></p><button class="fix" data-fix="${id}">${press}</button></li>`;
export default {
  store,
  css: css`
.three { position: absolute; inset: 14px; display: grid; gap: 10px; grid-template: 172px 172px 1fr / 1fr; }
.card { overflow: hidden; }
.chip { position: absolute; right: 16px; top: 14px; }
.big { margin-top: 14px; font-size: 50px; } .reel { display: inline-block; height: 1em; overflow: hidden; vertical-align: top; } .reel i { display: block; font-style: normal; white-space: pre; translate: 0 calc((var(--n, 0) + 1) * -1em); transition: translate 1s calc(var(--i) * .05s) var(--soft); }
.spark { position: absolute; left: 0; bottom: 0; width: 100%; height: 66px; } .spark .l { fill: none; stroke: var(--blue); stroke-width: 2.6; stroke-linecap: round; stroke-linejoin: round; }
.cols { --lakh: 9.6px; position: absolute; left: 20px; right: 20px; bottom: 15px; height: 124px; display: flex; gap: 9px; } .cols li { flex: 1; }
.cols button { position: relative; display: block; width: 100%; height: 100%; } .cols i, .cols u { position: absolute; left: 0; right: 0; bottom: 21px; height: calc(var(--v) * var(--lakh)); border-radius: 6px; } .cols i { background: var(--sales); transition: background-color .15s; } .cols button:is(:hover, .is-over, .is-on) i { background: var(--blue); }
.cols u { bottom: calc(23px + 3.2 * var(--lakh)); border: 1.5px dashed var(--late); transition: border-color .15s; } .cols u::after { content: ''; position: absolute; inset: -1.5px; border-radius: 6px; background: var(--lime); transform-origin: 50% 100%; scale: 1 0; transition: scale .18s ease-in; } .is-told .cols u { border-color: transparent; } .is-told .cols u::after { scale: 1; transition: scale .7s .1s var(--pop); }
.cols span { position: absolute; left: -9px; right: -9px; bottom: 0; text-align: center; font-size: 13px; line-height: 1; color: var(--ink-3); } .cols button:is(:hover, .is-over, .is-on) span { color: #fff; }
.tip { position: absolute; right: 16px; top: 13px; height: 26px; padding: 0 10px; border-radius: 9px; background: #222947; font-size: 14px; font-weight: 560; line-height: 26px; white-space: nowrap; opacity: 0; translate: 0 4px; transition: opacity .12s, translate .3s var(--pop); } .tip.is-on { opacity: 1; translate: 0 0; }
.look { padding-bottom: 12px; } .many { position: absolute; right: 16px; top: 13px; min-width: 26px; height: 26px; padding: 0 8px; border-radius: 13px; background: #4b161e; color: #ffa6ae; font-size: 15px; font-weight: 640; line-height: 26px; text-align: center; transition: background-color .25s, color .25s; } .many.is-1 { background: #3d2a02; color: #f2d07d; } .many.is-0 { background: #0a3123; color: #7be3b3; }
.jobs { display: grid; gap: 12px; margin-top: 18px; } .jobs li { display: flex; align-items: center; gap: 12px; } .jobs p { flex: 1; font-size: 14px; line-height: 1.3; color: var(--ink-3); } .jobs b { display: block; font-size: 17px; font-weight: 560; color: var(--ink); } .mark { position: relative; flex: none; width: 34px; height: 34px; border-radius: 11px; background: #e0405a; color: #fff; transition: background-color .2s; } .is-ads .mark { background: #eab444; color: #2a1c00; } .mark svg { position: absolute; inset: 0; margin: auto; transition: opacity .12s, scale .5s .06s var(--pop); } .mark svg + svg { opacity: 0; scale: .2; } .is-done .mark { background: #1f9d63; color: #fff; animation: nc-boing .7s var(--jelly); } .is-done .mark svg { opacity: 0; scale: .2; } .is-done .mark svg + svg { opacity: 1; scale: 1; } @keyframes nc-boing { 0% { scale: 1.3 .6; } 100% { scale: 1; } }
.fix { height: 44px; min-width: 96px; padding: 0 15px; border-radius: 13px; background: #ffffff14; box-shadow: inset 0 0 0 1px #ffffff26; font-size: 14.5px; font-weight: 560; line-height: 1; white-space: nowrap; transition: scale .45s var(--pop), background-color .16s, opacity .2s; } .fix:is(:hover, .is-over) { background: #ffffff26; } .fix:is(:active, .is-down) { scale: 1.06 .82; transition-duration: .08s; } .is-done .fix { padding-right: 0; text-align: right; background: none; box-shadow: none; color: var(--ink-3); font-weight: 500; } .is-done .fix:is(:hover, .is-over) { color: var(--ink); }
@container stage (max-width: 345px) { .three { inset: 10px; } .jobs li { gap: 10px; } .fix { min-width: 0; padding: 0 12px; font-size: 13.5px; } }
@container stage (min-width: 750px) { .three { inset: 20px; gap: 14px; grid-template: 1fr / 1fr 1fr 1.12fr; } .card { padding: 24px 26px; } .chip, .tip, .many { right: 22px; top: 20px; } .big { margin-top: 20px; font-size: clamp(48px, 5.4cqw, 74px); } .spark { height: 88px; } .cols { --lakh: 14.4px; left: 26px; right: 26px; bottom: 22px; height: 180px; gap: 12px; } .cols i, .cols u { bottom: 23px; } .cols u { bottom: calc(25px + 3.2 * var(--lakh)); } .jobs { gap: 18px; margin-top: 30px; } }
@container stage (min-width: 750px) and (max-width: 960px) { .three { inset: 16px; gap: 12px; grid-template: 1fr / 1fr 1fr 1.5fr; } .card { padding: 22px 18px; } .chip, .tip, .many { right: 16px; top: 18px; } .cols { left: 15px; right: 15px; gap: 8px; } .cols span { font-size: 11.5px; } }`,
  html: html`<div class="three">
<section class="card"><h4>Sales</h4><span class="chip">${ic.up()}<b data-growth>12%</b></span><p class="big"><span class="sr" data-sum aria-live="polite">₹24.6 lakh</span><span aria-hidden="true">₹${reels}<small>L</small></span></p><svg class="spark" viewBox="0 0 143 50" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7c9fff" stop-opacity=".28"/><stop offset="1" stop-color="#7c9fff" stop-opacity="0"/></linearGradient></defs><path d="${SPARK} V50 H0z" fill="url(#f)"/><path class="l" d="${SPARK}" vector-effect="non-scaling-stroke"/></svg></section>
<section class="card"><h4>By channel</h4><p class="tip" aria-hidden="true"></p><ul class="cols">${SOLD.map((v, i) => `<li><button data-col="${i}" aria-label="${CHANNELS[i]}, ${v} lakh">${i === 4 ? `<u style="--v:${OWED}"></u>` : ''}<i style="--v:${v}"></i><span>${CHANNELS[i]}</span></button></li>`).join('')}</ul></section>
<section class="card look"><h4>Needs a look</h4><p class="many is-2">2</p><ul class="jobs">${job('stores', '', ic.close(15), 'Stores', '3 days missing', 'Add the file')}${job('ads', 'is-ads', '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v8M12 18.6v.1"/></svg>', 'Snacks', 'Ads ran out', 'Top them up')}</ul></section></div>`,
  start(c) {
    const three = c.$('.three'), many = c.$('.many'), tip = c.$('.tip'), SAY = { stores: ['3 days missing', 'All in', 'Add the file'], ads: ['Ads ran out', 'Back on', 'Top them up'] };
    const open = new Set(['stores', 'ads']);
    const roll = (at) => c.$$('.reel').forEach((r, i) => r.style.setProperty('--n', at[i]));
    const tell = () => {
      const all = !open.has('stores'), sum = all ? 30.8 : 24.6;
      three.classList.toggle('is-told', all); roll(all ? [13, 20, 18] : [12, 14, 16]);
      c.$('[data-growth]').textContent = all ? '15%' : '12%'; c.$('[data-sum]').textContent = `₹${sum} lakh`; c.$('[data-col="4"]').setAttribute('aria-label', `Stores, ${all ? 9.4 : 3.2} lakh`);
      many.textContent = open.size; many.className = `many is-${open.size}`; again(many, 'is-new');
    };
    const point = (b) => { c.$$('.cols button').forEach((x) => x.classList.toggle('is-on', x === b)); if (b) tip.textContent = `${CHANNELS[b.dataset.col]} ₹${(SOLD[b.dataset.col] + (b.dataset.col === '4' && !open.has('stores') ? OWED : 0)).toFixed(1)} L`; tip.classList.toggle('is-on', Boolean(b)); };
    // dealt with, and taken back with the same button
    c.press('[data-fix]', (b) => {
      const id = b.dataset.fix, li = b.closest('li'), on = open.delete(id); if (!on) open.add(id);
      li.classList.toggle('is-done', on); li.querySelector('[data-say]').textContent = SAY[id][on ? 1 : 0]; b.textContent = on ? 'Undo' : SAY[id][2]; b.setAttribute('aria-label', `${b.textContent}: ${id === 'ads' ? 'Snacks' : 'Stores'}`); tell(); point(null);
    });
    c.on('.cols button', 'pointerenter', (e, b) => { if (e.pointerType === 'mouse') point(b); }); c.on('.cols', 'pointerleave', () => point(null));
    c.on('.cols button', 'focus', (e, b) => { if (b.matches(':focus-visible')) point(b); }); c.on('.cols button', 'blur', () => point(null)); c.press('.cols button', (b) => point(b));
    roll([12, 14, 16]);
    c.demo(async (d) => { await d.tap('[data-fix="stores"]'); await d.wait(1500); await d.tap('[data-col="4"]'); await d.wait(1100); await d.tap('[data-fix="ads"]'); await d.wait(900); point(null); });
  },
};
