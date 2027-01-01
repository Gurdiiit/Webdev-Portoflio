// The store's home page, as far as the elements that stand on a page need it: the tied parcel,
// then the best sellers in their arched windows.
import { css, html, pic, rupees } from '../../kit.js';
import { ic, sw } from './_store.js';

const LOOP = 'M-8,-3 C-44,-60 -134,-62 -137,-12 C-139,32 -58,29 -8,5 M8,-3 C46,-62 131,-56 135,-10 C138,34 56,28 8,5';
const TAILS = 'M-3,8 C-10,28 -32,36 -30,60 C-29,72 -37,82 -40,92 M3,8 C12,34 37,48 35,76 C34,88 39,96 37,104';
const thread = (d) => [['#fbf3df', 11.3], ['#650d1c', 7.8], ['#a3122a', 5.5]].map(([c, w]) => `<path class="tie" d="${d}" pathLength="1" stroke="${c}" stroke-width="${w}"/>`).join('');
export const charkha = `<svg class="charkha" viewBox="0 0 84 64" width="68" height="52" fill="none" stroke="#10231a" stroke-width="1.25" stroke-linecap="round" aria-hidden="true"><path d="M5,60 H81 M13,60 V38 M70,60 V49"/><path d="M28,9 L71,42 M28,51 L71,46" stroke-width=".8" stroke-dasharray="2.2 1.8"/><g class="wheel"><circle cx="28" cy="30" r="21"/><circle cx="28" cy="30" r="17.5"/><path d="M28,9 V51 M7,30 H49 M13.2,15.2 L42.8,44.8 M42.8,15.2 L13.2,44.8"/></g><circle cx="28" cy="30" r="3.4" fill="#e9b949"/><path d="M59,44 H82"/>${[6.3, 5.2, 4.1, 3, 1.9].map((ry) => `<ellipse cx="70" cy="44" rx="7.5" ry="${ry}" fill="#a3122a" stroke="#6e0c1c" stroke-width=".8"/>`).join('')}</svg>`;

export const PACKS = [
  { id: 'reetha', pic: 'khadi-shampoo', name: 'Reetha & Honey Herbal Shampoo', price: 185, size: '210 ml', herbs: ['Reetha', 'Amla', 'Tulsi'], for: 'Hair' },
  { id: 'heena', pic: 'khadi-heena', name: 'Heena-Amla & Honey Herbal Shampoo', price: 185, size: '210 ml', herbs: ['Amla', 'Heena'], for: 'Hair' },
  { id: 'kesar', pic: 'khadi-cream', name: 'Kesar, Aloe Vera & Honey Moisturising Cream', price: 195, size: '210 ml', herbs: ['Kesar', 'Aloe vera'], for: 'Skin' },
];

export const parcel = html`<section class="parcel">
<i class="band"></i><i class="cord cord-a"></i><i class="cord cord-b"></i><i class="cord cord-v"></i>
<svg class="bow" viewBox="-150 -80 300 200" fill="none" stroke-linecap="round" aria-hidden="true">${thread(TAILS)}${thread(LOOP)}<rect class="knot" x="-13" y="-10" width="26" height="20" rx="8" fill="#a3122a" stroke="#650d1c" stroke-width="1.7"/></svg>
<p class="word" lang="hi">खादी</p>
<p class="patch st" style="--r:13px;--si:4px">${sw}Herbal care, handmade in Kashipur</p>
<div class="cta st" style="--r:26px;--si:6px">${sw}<button class="btn btn-green" data-shop>${sw}Shop Best Sellers${ic('arrow', 18)}</button>${charkha}</div>
</section>`;

export const window_ = (p, flag) => html`<article class="win"><div class="arch"><div class="arch-in"><img src="${pic(p.pic)}" alt=""></div></div>${flag ? '<span class="flag"><em>Best</em>Seller</span>' : ''}<i class="sill"></i>
<h4 class="hf">${p.name}</h4><p class="cost"><b>${rupees(p.price)}</b><span class="mono">${p.size}</span></p><p class="herbs">${p.herbs.map((h) => `<span>${h}</span>`).join('')}</p></article>`;

export const best = html`<section class="best"><header class="sh"><div class="sh-no">${sw}<i>No.</i><b>01</b></div><div class="sh-t"><span class="lab">Best sellers · 8 products</span><h2 class="hf">Best results</h2></div><div class="sh-rule"></div><a class="va" href="#">${sw}View all<span class="va-n">8</span><span class="va-go">${ic('arrow', 17)}</span></a></header>
<div class="wall fab-green st st-gold" style="--r:30px;--si:9px">${sw}${PACKS.map((p, i) => window_(p, !i)).join('')}</div></section>`;

export const homeCss = css`
.parcel { position: relative; height: 560px; overflow: hidden; background: #efe4d2 var(--tx-khadi-raw) 0 0 / 240px; }
.band { position: absolute; left: 36%; top: 0; bottom: 0; width: 80px; background: var(--g) var(--gtex) 0 0 / 220px; }
.band::before { content: ''; position: absolute; left: 100%; top: 0; bottom: 0; width: 62px; background: #a3122a var(--tx-khadi-ivory) 0 0 / 240px; background-blend-mode: multiply; box-shadow: inset 4px 0 #650d1c99, inset -9px 0 0 -7px #fbf3df80; }
.band::after { content: ''; position: absolute; left: calc(100% + 62px); top: 0; bottom: 0; width: 9px; background: conic-gradient(from 45deg at 0 50%, #a3122a 90deg, transparent 0) 0 0 / 9px 13px; }
.cord { position: absolute; background: repeating-linear-gradient(115deg, #a3122a 0 4.4px, #650d1c 4.4px 6.4px); box-shadow: 0 0 0 2.4px #fbf3df, 0 4px 6px #10231a40; }
.cord-a, .cord-b { left: -4px; right: -4px; height: 5px; top: 178px; } .cord-b { top: 316px; }
.cord-v { top: -4px; bottom: -4px; width: 5px; left: 22.6%; background: repeating-linear-gradient(25deg, #a3122a 0 4.4px, #650d1c 4.4px 6.4px); }
.bow { position: absolute; left: calc(22.6% - 129px); top: 189px; width: 264px; height: 176px; overflow: visible; }
.tie { stroke-dasharray: 1 2; }
.word { position: absolute; left: calc(36% + 178px); top: 150px; font: 400 168px/1.25 'Tiro Devanagari Hindi', serif; color: #a3122a; text-shadow: 3px 3px 0 #f0c156, 0 5px 8px #3a050f40; white-space: nowrap; }
.patch { position: absolute; left: calc(36% + 184px); top: 352px; display: grid; place-items: center; height: 52px; padding: 0 26px; border-radius: 13px; background: #fbf8f2 var(--tx-khadi-ivory) 30px 60px / 240px; box-shadow: 0 0 0 1px #10231a2e, 0 5px 14px #10231a1f; font: 500 18px/1 var(--hf); white-space: nowrap; }
.cta { position: absolute; left: 24px; bottom: 44px; display: flex; align-items: center; gap: 16px; padding: 16px 20px 16px 18px; border-radius: 26px; background: #fbf8f2 var(--tx-khadi-ivory) 80px 10px / 240px; box-shadow: 0 0 0 1px #10231a33, 0 12px 28px -8px #10231a4d; }
.cta .btn { height: 56px; border-radius: 18px; font-size: 16px; --si: 5px; --sr: 9px; }
.wheel { transform-origin: 28px 30px; transform-box: view-box; }
.best { padding: 40px 28px 60px; }
.wall { display: flex; justify-content: space-evenly; gap: 24px; margin-top: 22px; padding: 40px 30px 44px; border-radius: 30px; color: #fbf3df; }
.win { position: relative; width: 250px; }
.arch, .arch-in { clip-path: polygon(0 100%, 0 39%, 1.5% 34%, 5% 28.5%, 11% 22.5%, 18% 17.5%, 27% 12.5%, 38% 7%, 50% 0, 62% 7%, 73% 12.5%, 82% 17.5%, 89% 22.5%, 95% 28.5%, 98.5% 34%, 100% 39%, 100% 100%); }
.arch { height: 304px; padding: 11px 11px 0; background: #e9a21b var(--tx-haldi) 0 0 / 220px; }
.arch-in { height: 293px; display: grid; place-items: end center; background: radial-gradient(circle at 50% 78%, #fffdf8, #f1e7d2 70%); }
.arch-in img { width: 172px; height: 238px; object-fit: contain; object-position: 50% 100%; mix-blend-mode: multiply; }
.sill { display: block; position: relative; height: 13px; margin: 0 -7px; border-radius: 5px; background: #e9a21b var(--tx-haldi) 0 0 / 220px; box-shadow: 0 5px 9px #0004; }
.sill::after { content: ''; position: absolute; left: 7px; right: 7px; top: 5.5px; height: 1.5px; background: repeating-linear-gradient(90deg, #650d1c 0 5px, transparent 5px 9.5px); }
.flag { position: absolute; left: -9px; top: 96px; padding: 7px 21px 7px 12px; background: #a3122a; color: #fff3ec; font: 700 8px/1 var(--bf); letter-spacing: .14em; text-transform: uppercase; clip-path: polygon(0 0, 100% 0, 88% 50%, 100% 100%, 0 100%); }
.flag em { display: block; font: italic 500 16px/1 var(--hf); letter-spacing: 0; text-transform: none; }
.win h4 { margin-top: 18px; font-size: 19px; line-height: 1.18; }
.cost { display: flex; align-items: baseline; gap: 10px; margin-top: 8px; } .cost b { font-size: 18px; font-weight: 800; } .cost span { color: #f0c156; font-size: 12px; }
.herbs { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 10px; } .herbs span { height: 28px; padding: 0 11px; border-radius: 9px; background: #fbf3df14; box-shadow: inset 0 0 0 1px #f0c1568c; font-size: 12.5px; font-weight: 600; line-height: 28px; }
@container stage (min-width: 750px) and (max-width: 860px) { .word { top: 160px; font-size: 150px; } .patch { left: auto; right: 20px; padding: 0 20px; font-size: 16px; } }
@container stage (max-width: 749px) {
  .parcel { height: 470px; }
  .band { left: 23%; width: 34px; } .band::before { width: 28px; } .band::after { left: calc(100% + 28px); }
  .cord-a { top: 126px; } .cord-b { top: 236px; } .cord-v { left: 19%; }
  .bow { width: 126px; height: 84px; left: calc(19% - 61px); top: 154px; }
  .word { left: calc(23% + 76px); top: 122px; font-size: 82px; }
  .patch { left: calc(23% + 76px); right: 10px; top: 262px; height: 50px; padding: 0 12px; font-size: 13px; line-height: 1.2; white-space: normal; }
  .cta { left: 14px; bottom: 26px; padding: 12px; gap: 10px; } .cta .btn { height: 52px; padding: 0 18px; font-size: 15px; }
  .best { padding: 28px 14px 90px; }
  .wall { flex-direction: column; align-items: center; padding: 34px 20px; gap: 40px; }
}
`;
