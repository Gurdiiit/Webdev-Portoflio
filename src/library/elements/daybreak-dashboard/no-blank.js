// The first time a page is opened it shows its own shape while it loads, so nothing jumps when
// the figures come. It is kept, and the second time it is just there.
import { css, html } from '../../kit.js';
import store, { ic } from './_store.js';

const WAIT = 1100; // ms, so that there is something to see here
const PAGES = {
  Sales: '<div class="sales"><p class="big">₹24.6<small> L</small></p><p class="up">Up 12% on last week</p><div class="line"><svg viewBox="0 0 300 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 52 L43 40 86 46 129 28 172 33 215 16 258 21 300 6"/></svg></div></div>',
  Stock: [['Kitchen', 26, .86], ['Tea', 18, .6], ['Bags', 2, .08]].map(([n, d, v]) => `<p class="row${d < 5 ? ' is-low' : ''}" style="--v:${v}"><span>${n}</span><i><u></u></i><b>${d} days left</b></p>`).join(''),
};
const NAMES = Object.keys(PAGES);
export default {
  store,
  css: css`
.nb { position: absolute; inset: 18px 20px 20px; display: flex; flex-direction: column; } .bar { display: flex; align-items: center; gap: 8px; } .bar button { height: 44px; padding: 0 18px; border-radius: 14px; background: #ffffff12; box-shadow: inset 0 0 0 1px #ffffff24; font-size: 15px; font-weight: 550; line-height: 1; transition: scale .45s var(--pop), background-color .16s, color .16s; } .bar button:is(:hover, .is-over) { background: #ffffff21; } .bar button[aria-selected='true'] { background: #fff; color: #0d1323; } .bar button:is(:active, .is-down) { scale: 1.05 .84; transition-duration: .08s; }
.bar span { margin-left: auto; font-size: 14px; color: var(--ink-2); } .bar .redo { display: grid; place-items: center; width: 44px; padding: 0; }
.page_ { flex: 1; margin-top: 18px; } .page_:not([hidden]) { display: grid; align-content: center; gap: 14px; } .sales { display: grid; gap: 12px; } .big { justify-self: start; font-size: 52px; } .up { justify-self: start; font-size: 16px; font-weight: 560; line-height: 1.3; color: #7be3b3; } .line { height: 92px; } .line svg { width: 100%; height: 100%; overflow: visible; fill: none; stroke: var(--blue); stroke-width: 2.8; stroke-linecap: round; stroke-linejoin: round; } .line path { vector-effect: non-scaling-stroke; }
.row { display: grid; grid-template-columns: 64px 1fr 88px; align-items: center; gap: 14px; height: 44px; padding: 0 4px; font-size: 16px; font-weight: 520; line-height: 1; } .row i { height: 12px; border-radius: 6px; background: #ffffff17; overflow: hidden; } .row u { display: block; height: 100%; border-radius: inherit; background: var(--sales); transform: scaleX(var(--v)); transform-origin: 0 50%; } .row b { justify-self: end; font-weight: 560; white-space: nowrap; } .is-low u { background: var(--down); } .is-low b { color: #ffb27d; }
/* while it loads, everything is a plain bar where it is going to be, and one light passes over them all */
.is-loading :is(.big, .up, .line, .row) { position: relative; overflow: hidden; color: transparent; border-radius: 10px; background: #ffffff17; } .is-loading :is(.big, .up, .line, .row) > * { visibility: hidden; } .is-loading :is(.big, .up, .line, .row)::after { content: ''; position: absolute; left: 0; top: 0; bottom: 0; width: 220px; background: linear-gradient(90deg, transparent, #ffffff30, transparent); animation: nb-pass 1s linear infinite; } @keyframes nb-pass { from { transform: translateX(-220px); } to { transform: translateX(900px); } }
.is-ready :is(.big, .up, .line, .row) { animation: nb-up .5s var(--pop) backwards; } .is-ready :is(.up, .row:nth-child(2)) { animation-delay: .05s; } .is-ready :is(.line, .row:nth-child(3)) { animation-delay: .1s; } @keyframes nb-up { from { opacity: 0; transform: translateY(10px) scale(.985, .9); } }
@container stage (min-width: 750px) { .nb { inset: 26px 30px 30px; } .sales { grid-template: 1fr auto auto 1fr / auto 1fr; gap: 10px 56px; align-items: end; } .big { grid-area: 2 / 1; font-size: 84px; } .up { grid-area: 3 / 1; font-size: 18px; } .line { grid-area: 1 / 2 / 5 / 3; height: 190px; align-self: center; } .row { grid-template-columns: 90px 1fr 110px; gap: 22px; height: 54px; font-size: 18px; } .row i { height: 16px; border-radius: 8px; } }`,
  html: html`<div class="nb"><div class="bar"><div role="tablist" aria-label="Pages" style="display:flex;gap:8px">${NAMES.map((n, i) => `<button role="tab" aria-selected="${!i}" tabindex="${i ? -1 : 0}" data-i="${i}">${n}</button>`).join('')}</div><span role="status"></span><button class="redo" aria-label="Forget both pages and start again">${ic.again(18)}</button></div>
${NAMES.map((n, i) => `<div class="page_" role="tabpanel" aria-label="${n}"${i ? ' hidden' : ''}>${PAGES[n]}</div>`).join('')}</div>`,
  start(c) {
    const tabs = c.$$('[role="tab"]'), pages = c.$$('.page_'), note = c.$('[role="status"]'), had = new Set();
    let at = -1, stop = null;
    const open = (n) => {
      if (n === at) return; at = n; stop?.(); const first = !had.has(n), page = pages[n];
      tabs.forEach((t, i) => { t.setAttribute('aria-selected', i === n); t.tabIndex = i === n ? 0 : -1; }); pages.forEach((p, i) => { p.hidden = i !== n; });
      page.classList.remove('is-ready'); page.classList.toggle('is-loading', first); note.textContent = first ? 'Loading' : 'Already here';
      const ready = () => { had.add(n); page.classList.remove('is-loading'); page.classList.add('is-ready'); if (first) note.textContent = 'Loaded once'; };
      if (first) stop = c.after(WAIT, ready); else ready();
    };
    const redo = () => { had.clear(); at = -1; open(0); };
    c.press('[role="tab"]', (b) => open(+b.dataset.i)); c.press('.redo', redo);
    c.on('[role="tab"]', 'keydown', (e, t) => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); const n = (+t.dataset.i + 1) % tabs.length; open(n); tabs[n].focus(); } });
    had.add(0); open(0); note.textContent = 'Loaded once';
    c.demo(async (d) => { await d.tap('.redo'); await d.wait(WAIT + 900); await d.tap(tabs[1]); await d.wait(WAIT + 1000); await d.tap(tabs[0]); await d.wait(1100); await d.tap(tabs[1]); });
  },
};
