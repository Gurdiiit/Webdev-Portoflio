// Dark mode comes down over the page like the visor of a welder's mask, and lands hard enough to
// make the tool jump. Both looks are on the page. Everything stands still in both, only the edge
// of the visor moves. The second switch takes the store's tips away.
import { css, goTo, html, icon } from '../../kit.js';
import store, { mark } from './_store.js';
import { TOOL } from './_tool.js';
import { insert } from './_tools.js';

const moon = icon('M20 14.6A8.4 8.4 0 1 1 9.4 4a6.8 6.8 0 0 0 10.6 10.6Z', 18, 1.7), bulb = icon('M9 18h6M10 21h4M8 14a6 6 0 1 1 8 0c-1 1-1 2-1 2H9s0-1-1-2Z', 18, 1.6);
const key = (id, sign, name, on) => `<button class="key glass" data-${id} aria-pressed="${on}">${sign}<span>${name}</span><i class="tr"></i></button>`;
const side = (day) => html`<div class="side${day ? ' is-day' : ''}"><div class="bar glass">${mark(36)}<b>Chothu Ram Sant Ram</b><nav><span>Catalogue</span><span>Brands</span><span>Our story</span></nav></div><div class="pl">${insert('S', 'black')}</div>
<div class="say"><p class="eye">Drilling inserts</p><h4>${TOOL.name}</h4><p class="cost"><b>₹${TOOL.price}.00</b><small>Indicative price</small></p></div><div class="tipbox"><div><p class="tp">${bulb}<span>Check the SKU and listed specifications, then add this tool to your enquiry tray.</span></p></div></div>
<div class="panel" role="group" aria-label="Display"><span class="eye">Display</span>${key('dark', moon, 'Dark mode', false)}${key('tips', bulb, 'Helpful tips', true)}</div></div>`;
export default {
  store,
  css: css`
.is-day { --page: #e9eef1; --surface: #f8fafb; --panel: #eef3f5; --ink: #1d292f; --soft: #52616a; --line: #c9d3d8; --rim: #ffffffc2; --red: #b42318; --ring: #b42318; --glass: linear-gradient(130deg, #ffffffe0, #edf6f8a8 48%, #f8fcfdd0); } .is-day .glass { box-shadow: 0 10px 26px #1c3b4c1f, inset 0 1px #fffffeed, inset 0 -1px #8da6b52b; }
.side { position: absolute; inset: 0; display: grid; grid-template: 56px minmax(0, 1fr) auto auto / 41% minmax(0, 1fr); gap: 0 14px; padding: 12px; background: var(--page); color: var(--ink); } .bar { grid-column: 1 / -1; display: flex; align-items: center; gap: 11px; padding: 0 16px 0 10px; border-radius: 17px; } .bar b { font-size: 14.5px; font-weight: 700; letter-spacing: -.02em; } .bar nav { display: none; gap: 26px; margin-left: auto; color: var(--soft); font-size: 13.5px; font-weight: 600; }
.pl { position: relative; margin-top: 12px; border-radius: 16px; background: linear-gradient(160deg, #fff, #dbe4e9); } .pl .ins { position: absolute; inset: 0; width: 100%; height: 100%; max-height: 330px; margin: auto; padding: 8px; } .say { align-self: center; margin-top: 12px; } .say h4 { margin: 7px 0 10px; font-size: 23px; font-weight: 600; letter-spacing: -.03em; line-height: 1.1; } .cost b { margin-right: 10px; font-size: 18px; } .cost small { color: var(--soft); font-size: 12px; white-space: nowrap; }
.tipbox { grid-column: 1 / -1; display: grid; grid-template-rows: 1fr; transition: grid-template-rows .5s var(--e), opacity .3s; } .tipbox > div { min-height: 0; overflow: hidden; } .tp { display: flex; align-items: center; gap: 10px; margin-top: 12px; padding: 10px 14px 10px 12px; border-radius: 14px; background: color-mix(in srgb, var(--red) 11%, var(--surface)); font-size: 13px; line-height: 1.4; } .tp .i { flex: none; color: var(--red); } .no-tips .tipbox { grid-template-rows: 0fr; opacity: 0; }
.panel { grid-column: 1 / -1; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px 10px; margin-top: 12px; } .panel .eye { grid-column: 1 / -1; } .key { display: flex; align-items: center; gap: 8px; height: 50px; padding: 0 12px; border-radius: 14px; font-size: 13px; font-weight: 650; text-align: left; white-space: nowrap; transition: transform .35s var(--e); } .key span { flex: 1; } .key:is(:active, .is-down) { transform: scale(.97); transition-duration: .08s; }
.tr { flex: none; position: relative; width: 36px; height: 22px; border-radius: 22px; background: color-mix(in srgb, var(--soft) 45%, transparent); transition: background-color .25s; } .tr::after { content: ''; position: absolute; left: 3px; top: 3px; width: 16px; height: 16px; border-radius: 50%; background: #fff; box-shadow: 0 1px 3px #0005; transition: transform .45s cubic-bezier(.3, 1.7, .5, 1), width .2s; } .key[aria-pressed='true'] .tr { background: #b93a2f; } .key[aria-pressed='true'] .tr::after { transform: translateX(14px); } .key:is(:active, .is-down) .tr::after { width: 20px; } .key[aria-pressed='true']:is(:active, .is-down) .tr::after { transform: translateX(10px); }
.visor { position: absolute; z-index: 2; inset: 0 0 -54px; overflow: hidden; border-radius: 0 0 50% 50% / 0 0 54px 54px; visibility: hidden; will-change: transform; box-shadow: 0 3px 0 #0a0f11, 0 6px 0 #b93a2f, 0 18px 34px #0e1c2499; } .visor > .side { bottom: 54px; will-change: transform; } .visor::after { content: ''; position: absolute; inset: 0; border-radius: inherit; pointer-events: none; box-shadow: inset 0 -2px 0 #d5ecf699, inset 0 -40px 46px -30px #9fc6d659; }
.streak { position: absolute; inset: -10% 0; pointer-events: none; background: linear-gradient(112deg, transparent 30%, #d9f1fb33 38%, #d9f1fb14 47%, transparent 48%, transparent 51%, #d9f1fb26 52%, transparent 58%); }
@container stage (max-width: 369px) { .panel { gap: 8px; } .key { gap: 6px; padding: 0 9px; font-size: 12.5px; letter-spacing: -.01em; } .key .i { width: 16px; } .tr { width: 32px; } .key[aria-pressed='true'] .tr::after { transform: translateX(10px); } .key[aria-pressed='true']:is(:active, .is-down) .tr::after { transform: translateX(6px); } }
@container stage (min-width: 750px) { .side { grid-template-columns: 46% minmax(0, 1fr); gap: 0 34px; padding: 16px; } .bar b { font-size: 16px; } .bar nav { display: flex; } .pl { grid-row: 2 / span 3; } .tipbox, .panel { grid-column: 2; } .panel { grid-template-columns: repeat(2, minmax(0, 196px)); margin-bottom: 4px; } .say h4 { font-size: 32px; } .tp { font-size: 14px; max-width: 402px; } }`,
  html: html`${side(true)}<div class="visor" inert>${side(false)}<i class="streak"></i></div>`,
  start(c) {
    const day = c.$('.is-day'), visor = c.$('.visor'), night = visor.firstElementChild, streak = c.$('.streak'), tools = c.$$('.ins');
    let dark = false, peek = 0, y = 0, high = 480, stop = null, landed = true;
    const put = (to) => {
      y = to; const down = Math.max(0, 1 - Math.abs(1 - y)), up = (down - 1) * (high + 46); // past the foot it has hit the sill, and bounces
      visor.style.visibility = down > 0.001 ? 'visible' : 'hidden'; visor.style.transform = `translateY(${up.toFixed(1)}px)`; night.style.transform = `translateY(${(-up).toFixed(1)}px)`; streak.style.transform = `translateX(${(-78 + 196 * down).toFixed(1)}%)`;
      if (dark && !landed && y >= 1) { landed = true; tools.forEach((t) => t.animate([{ transform: 'none' }, { transform: 'translateY(-15px) rotate(-7deg)', offset: 0.34, easing: 'ease-in' }, { transform: 'none', offset: 0.68 }, { transform: 'translateY(-3px) rotate(1deg)', offset: 0.82 }, { transform: 'none' }], { duration: 520, easing: 'ease-out' })); }
    };
    const go = (kind) => { stop?.(); stop = c.glide(kind, y, +dark + (dark ? -peek : peek), put, () => { stop = null; }); };
    c.size(() => { high = visor.offsetHeight; if (!stop) put(y); });
    c.press('[data-dark]', (b, e) => {
      dark = !dark; peek = 0; landed = !dark; c.$$('[data-dark]').forEach((k) => k.setAttribute('aria-pressed', dark)); day.inert = dark; visor.inert = !dark;
      visor.style.visibility = 'visible'; goTo(e, (dark ? visor : day).querySelector('[data-dark]'));
      if (c.calm) { stop?.(); stop = null; landed = true; put(+dark); } else go(dark ? [0.75, 0.42] : [0.6, 0]);
    });
    c.press('[data-tips]', () => { const off = c.$('.all').classList.toggle('no-tips'); c.$$('[data-tips]').forEach((k) => k.setAttribute('aria-pressed', !off)); });
    // a hand over the switch already lets the edge of it in
    const look = (on) => { if (c.calm) return; peek = on ? (dark ? 0.06 : 0.17) : 0; go('land'); };
    c.on('[data-dark]', 'pointerenter', (e) => { if (e.pointerType === 'mouse') look(true); }); c.on('[data-dark]', 'pointerleave', (e) => { if (e.pointerType === 'mouse') look(false); });
    c.demo(async (d) => { look(true); await d.over(day.querySelector('[data-dark]'), 800); await d.tap(day.querySelector('[data-dark]')); await d.wait(1700); await d.tap(visor.querySelector('[data-tips]')); await d.wait(1100); await d.tap(visor.querySelector('[data-dark]')); await d.wait(900); await d.tap(day.querySelector('[data-tips]')); });
  },
};
