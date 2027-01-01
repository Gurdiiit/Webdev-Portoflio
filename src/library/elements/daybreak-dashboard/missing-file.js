// Fourteen days from five places, and three of them have not come in. The file can be dragged
// into the box, or pressed and it goes by itself. It breaks into the days it holds, each flies
// home to its own gap, and once the last one lands the news runs back through the whole table.
import { clamp, css, html } from '../../kit.js';
import store, { ic } from './_store.js';

const ROWS = ['Website', 'Marketplaces', 'Delivery apps', 'Trade', 'Stores'], DAYS = 14, LATE = 3;
const day = (x, y) => (y === 4 && x >= DAYS - LATE ? `<i class="gap" style="--d:${x + y}">${ic.close(14)}${ic.tick(17)}</i>` : `<i style="--d:${x + y}"></i>`);
export default {
  store,
  css: css`
.state { position: relative; height: 28px; margin-top: 11px; } .state b { position: absolute; left: 0; top: 0; display: flex; align-items: center; gap: 7px; height: 28px; padding: 0 11px 0 9px; border-radius: 9px; font-size: 15px; font-weight: 600; line-height: 1; white-space: nowrap; transform-origin: 0 50%; transition: opacity .12s, scale .5s var(--pop); } .late { background: #4b161e; color: #ffa6ae; } .in { background: #0a3123; color: #7be3b3; } .in, .is-in .late { opacity: 0; scale: .5; } .is-in .in { opacity: 1; scale: 1; }
.table { position: absolute; left: 20px; right: 20px; top: 20px; } .rows { display: grid; gap: 8px; margin-top: 20px; } .rows li { display: flex; align-items: center; } .rows b { flex: none; width: 112px; font-size: 15px; font-weight: 500; line-height: 1; color: var(--ink-2); } .rows div { flex: 1; display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; gap: 5px; } .rows i { position: relative; display: block; height: 30px; border-radius: 7px; background: #33457f; } .rows i:nth-child(-n + 7) { display: none; }
.gap { background: var(--late) !important; transition: background-color .12s; } .gap svg { position: absolute; inset: 0; margin: auto; color: #4b0714; transition: opacity .1s, scale .5s var(--jelly); } .gap svg + svg { opacity: 0; scale: .2; color: #1a2700; } .gap.is-home { background: var(--lime) !important; } .gap.is-home svg { opacity: 0; } .gap.is-home svg + svg { opacity: 1; scale: 1; }
.is-in .rows i { animation: mf-wave .55s calc((17 - var(--d)) * 26ms) backwards; } @keyframes mf-wave { 30% { transform: scale(1.18, .82); background: #7c9fff; } 62% { transform: scale(.95, 1.07); } }
.zone { position: absolute; left: 16px; right: 16px; bottom: 100px; height: 156px; border-radius: 20px; border: 2px dashed #46508a; background: #10162c; color: #a5c2ff; transition: scale .5s var(--jelly), background-color .2s, border-color .2s; } .zone p { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 11px; padding: 0 20px; text-align: center; font-size: 18px; font-weight: 550; line-height: 1.25; transition: opacity .15s, translate .4s var(--soft); } .zone p + p { opacity: 0; translate: 0 16px; color: #e9ffb0; }
.is-over .zone { scale: 1.02 1.05; border-color: var(--lime); background: #1b2433; } .is-over .zone p { translate: 0 -12px; } .is-gone .zone { animation: mf-gulp .8s; } .is-gone .zone p:first-child { opacity: 0; } .is-in .zone { border-color: #c8f23c80; background: #131c26; } .is-in .zone p:first-child { opacity: 0; } .is-in .zone p + p { opacity: 1; translate: 0 0; } @keyframes mf-gulp { 0% { scale: 1.02 1.05; } 14% { scale: 1.04 .8; } 34% { scale: .985 1.08; } 54% { scale: 1.01 .96; } 100% { scale: 1; } }
.file { position: absolute; z-index: 4; left: 20px; bottom: 25px; display: flex; align-items: center; gap: 11px; height: 54px; padding: 0 19px 0 15px; border-radius: 15px; background: #fff; color: #0d1323; box-shadow: 0 16px 30px -8px #000a; font-size: 16px; font-weight: 600; line-height: 1; letter-spacing: -.01em; white-space: nowrap; cursor: grab; transform: rotate(-5deg); transition: scale .45s var(--pop), box-shadow .2s, opacity .1s, visibility 0s; } .file svg { color: #1f9d63; } .file:is(:hover, .is-over) { scale: 1.05; } .file.is-held { cursor: grabbing; scale: 1.08; box-shadow: 0 30px 50px -12px #000c; } .is-gone .file { opacity: 0; scale: .3; visibility: hidden; transition: opacity .1s, scale .16s, visibility 0s .16s; }
.hint { position: absolute; right: 20px; bottom: 32px; width: 112px; font-size: 14.5px; line-height: 1.35; color: var(--ink-3); transition: opacity .2s; } .is-gone .hint { opacity: 0; }
.back { position: absolute; left: 16px; bottom: 24px; opacity: 0; visibility: hidden; transition: opacity .2s, scale .5s var(--jelly), visibility 0s .2s; } .is-in .back { opacity: 1; visibility: visible; transition: opacity .2s .5s, scale .5s var(--jelly), visibility 0s .5s; }
.bit { position: absolute; z-index: 5; left: 0; top: 0; width: 28px; height: 28px; margin: -14px 0 0 -14px; border-radius: 8px; background: #fff; opacity: 0; pointer-events: none; }
@container stage (min-width: 750px) { .table { left: 32px; right: 40%; top: 32px; } .rows { gap: 9px; margin-top: 30px; } .rows b { width: 138px; font-size: 16px; } .rows div { gap: 6px; } .rows i { height: 32px; } .rows i:nth-child(-n + 7) { display: block; } .state { position: absolute; right: 0; top: 2px; margin: 0; } .state b { left: auto; right: 0; transform-origin: 100% 50%; } .zone { left: 64%; right: 24px; top: 24px; bottom: 24px; height: auto; } .zone p { font-size: 21px; } .file { left: 36px; bottom: 34px; height: 58px; font-size: 17px; } .hint { left: 226px; right: auto; bottom: 51px; width: auto; font-size: 15.5px; } .back { left: 32px; bottom: 34px; } }`,
  html: html`<div class="files"><div class="table"><h3>Is everything in?</h3><p class="state" role="status"><b class="late">${ic.close(12)}3 days missing</b><b class="in">${ic.tick(14)}All in</b></p>
<ul class="rows">${ROWS.map((r, y) => `<li><b>${r}</b><div aria-hidden="true">${Array.from({ length: DAYS }, (_, x) => day(x, y)).join('')}</div></li>`).join('')}</ul></div>
<div class="zone"><p>${ic.into(26)}Drop the file here</p><p aria-hidden="true">${ic.tick(28)}All in. Every page is up to date.</p></div>
<button class="file" aria-label="stores.xlsx, put it in">${ic.sheet(22)}stores.xlsx</button><p class="hint" aria-hidden="true">Drag it in, or press it.</p><button class="go is-quiet back">${ic.again()}Start again</button>
${'<i class="bit"></i>'.repeat(LATE)}</div>`,
  start(c) {
    const box = c.$('.files'), file = c.$('.file'), zone = c.$('.zone'), gaps = c.$$('.gap'), bits = c.$$('.bit'), say = c.$$('.state b');
    let x = 0, y = 0, r = -5, lean = -5, last = 0, held = false, gone = false, stop = null, ends = [];
    const put = () => { file.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${r.toFixed(2)}deg)`; };
    const mid = (el) => { const o = c.host.getBoundingClientRect(), q = el.getBoundingClientRect(); return [q.left - o.left + q.width / 2, q.top - o.top + q.height / 2]; };
    const over = () => { const [a, b] = mid(file), z = zone.getBoundingClientRect(), o = c.host.getBoundingClientRect(); return a > z.left - o.left && a < z.right - o.left && b > z.top - o.top - 10 && b < z.bottom - o.top + 10; };
    const tell = (all) => { say[0].setAttribute('aria-hidden', all); say[1].setAttribute('aria-hidden', !all); };
    // it swings with the hand that carries it
    c.frame((dt) => { const flying = held || stop; lean = flying ? clamp((x - last) / Math.max(dt, .001) / 45, -17, 17) : -5; last = x; if (Math.abs(lean - r) < .05 && !flying) return; r += (lean - r) * (1 - Math.exp(-dt * 11)); if (!gone) put(); });
    const drop = () => {
      const from = mid(file); gone = true; held = false; stop?.(); stop = null; file.classList.remove('is-held'); box.classList.remove('is-over'); box.classList.add('is-gone');
      bits.forEach((b, i) => {
        const to = mid(gaps[i]), sx = from[0] + (i - 1) * 32, high = Math.min(sx === to[0] ? 0 : 70, from[1], to[1]);
        const fly = b.animate([{ opacity: 1, transform: `translate(${sx}px, ${from[1]}px) scale(1.1, .9)`, easing: 'cubic-bezier(.2, .7, .4, 1)' }, { opacity: 1, transform: `translate(${(sx * .45 + to[0] * .55).toFixed(1)}px, ${(Math.min(from[1], to[1]) - high * .6).toFixed(1)}px) scale(.94, 1.1)`, offset: .5, easing: 'cubic-bezier(.6, 0, .8, .4)' }, { opacity: 1, transform: `translate(${to[0].toFixed(1)}px, ${to[1].toFixed(1)}px)` }], { duration: c.calm ? 1 : 560, delay: 90 * i, fill: 'backwards' });
        fly.onfinish = () => { if (gone) gaps[i].classList.add('is-home'); };
      });
      ends = [c.after(c.calm ? 30 : 860, () => { box.classList.add('is-in'); tell(true); if (c.root.activeElement === file) c.$('.back').focus({ preventScroll: true }); })];
    };
    // pressed instead of dragged, it goes in by itself
    const send = () => { if (gone || stop) return; const [a, b] = mid(file), [zx, zy] = mid(zone), fx = x, fy = y; stop = c.glide([.5, .12], 0, 1, (t) => { x = fx + (zx - a) * t; y = fy + (zy - b) * t - Math.sin(clamp(t) * Math.PI) * 26; put(); box.classList.toggle('is-over', over()); if (t > .96 && !gone) c.after(0, () => { if (!gone) drop(); }); }); };
    const home = () => { const fx = x, fy = y; stop?.(); stop = c.glide('land', 1, 0, (t) => { x = fx * t; y = fy * t; put(); }, () => { stop = null; }); };
    c.drag(file, {
      axis: 'xy', start() { if (gone) return false; stop?.(); stop = null; file._from = [x, y]; },
      move(m) { if (gone) return; held = true; file.classList.add('is-held'); x = file._from[0] + m.x; y = file._from[1] + m.y; put(); box.classList.toggle('is-over', over()); },
      end(m) { if (gone) return; held = false; file.classList.remove('is-held'); if (m.moved) { if (over()) drop(); else { box.classList.remove('is-over'); home(); } } },
    });
    c.press('.file', send);
    c.press('.back', () => { ends.forEach((f) => f()); gone = false; x = y = 0; r = -5; box.classList.remove('is-in', 'is-gone'); gaps.forEach((g) => g.classList.remove('is-home')); tell(false); put(); file.animate([{ transform: 'translateY(90px) rotate(-5deg) scale(.9)' }, { transform: 'translateY(-8px) rotate(-7deg) scale(1.02, 1.04)', offset: .55 }, { transform: 'rotate(-5deg)' }], { duration: 480, easing: 'cubic-bezier(.2, .8, .3, 1)' }); if (c.root.activeElement === c.$('.back')) file.focus({ preventScroll: true }); });
    tell(false); put();
    c.demo(async (d) => { await d.tap('.file'); await d.wait(3600); await d.tap('.back'); });
  },
};
