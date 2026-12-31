// Press a herb, and the bottles that are made with it step forward.
import { css, html, pic } from '../../kit.js';
import store, { ic, sw } from './_store.js';
import { LATIN, herb } from './_herbs.js';
import { PACKS } from './_home.js';

const HAS = { reetha: ['reetha'], amla: ['reetha', 'heena'], kesar: ['kesar'], aloe: ['kesar'] };
const MANY = ['', 'One bottle', 'Two bottles', 'Three bottles'];
export default {
  store,
  css: css`
.w { position: absolute; inset: 16px 18px; display: grid; grid-template-rows: auto minmax(0, 1fr); gap: 14px; } .cx-ix { display: grid; grid-template-columns: 1fr 1fr; gap: 9px; } .cxi { grid-template-columns: minmax(0, 1fr) 40px; padding: 11px 12px 11px 16px; } .cxi[aria-pressed='true'] { transform: none; } .cxi:hover { transform: translateY(-2px); } .cxi:is(:active, .is-down) { transform: scale(.97); } .cxi .bot { width: 40px; height: 53px; } .cxi-t strong { font-size: 20px; }
.cx-plate { padding: 12px; gap: 12px; border-radius: 26px; min-height: 0; } .cx-ph { flex: 1; aspect-ratio: auto; min-height: 0; border-radius: 17px; background: #f5f1e9; }
.b { position: absolute; bottom: 5%; left: 50%; width: 36%; height: 90%; margin-left: -18%; background: center bottom / contain no-repeat; mix-blend-mode: multiply; transform-origin: 50% 100%; transition: transform .7s cubic-bezier(.3, 1.35, .5, 1), opacity .3s; transform: translateX(var(--x)) scale(.56); opacity: .22; } .b.is-in { transform: translateX(var(--x)) scale(1); opacity: 1; }
.cx-info { grid-template-columns: minmax(0, 1fr) auto; } .cx-claim strong { font-size: 21px; } .cx-claim > span { font-style: italic; font-family: var(--hf); font-size: 14.5px; }
@container stage (max-width: 749px) { .cx-ix { grid-template-columns: 1fr 1fr; } }
@container stage (max-width: 420px) { .w { inset: 12px; gap: 10px; } .cxi { padding: 8px 8px 8px 13px; } .cxi .bot { height: 48px; } .cxi-t strong { font-size: 17px; } .cx-claim strong { font-size: 18px; } }`,
  html: html`<section class="w"><div class="cx-ix" role="group" aria-label="Shop by herb">${Object.keys(HAS).map((h) => `<button class="cxi" aria-pressed="false" data-herb="${h}">${sw}<span class="cxi-t"><strong>${LATIN[h][0]}</strong><span>${MANY[HAS[h].length]}</span></span>${herb(h)}</button>`).join('')}</div>
<div class="cx-plate st" style="--si:5px;--sr:20px">${sw}<div class="cx-ph">${PACKS.map((p) => `<i class="b" data-pack="${p.id}" style="background-image:url(${pic(p.pic)})"></i>`).join('')}</div><div class="cx-info"><div class="cx-claim"><strong aria-live="polite"></strong><span></span></div><button class="btn btn-ivory btn-sm" data-note="Opens the products made with this herb">${sw}See them${ic('arrow', 16)}</button></div></div></section>`,
  start(c) {
    const herbs = c.$$('[data-herb]'), packs = c.$$('[data-pack]'), [say, latin] = [c.$('.cx-claim strong'), c.$('.cx-claim span')];
    const show = (h) => {
      const mine = HAS[h], rest = PACKS.filter((p) => !mine.includes(p.id));
      herbs.forEach((b) => b.setAttribute('aria-pressed', b.dataset.herb === h));
      // the ones with the herb stand in the middle, the others make room at the sides
      packs.forEach((el) => { const i = mine.indexOf(el.dataset.pack), k = rest.findIndex((p) => p.id === el.dataset.pack); el.classList.toggle('is-in', i >= 0); el.style.setProperty('--x', i >= 0 ? `${(i - (mine.length - 1) / 2) * 92}%` : `${(rest.length > 1 && !k ? -1 : 1) * 104}%`); });
      say.textContent = `${MANY[mine.length]} with ${LATIN[h][0]}`; latin.textContent = LATIN[h][1];
    };
    c.press('[data-herb]', (b) => show(b.dataset.herb));
    show('amla');
    c.demo(async (d) => { for (const h of ['kesar', 'reetha', 'amla']) { await d.tap(`[data-herb="${h}"]`); await d.wait(1300); } });
  },
};
