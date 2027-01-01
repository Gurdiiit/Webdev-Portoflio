// The store's product page, as far as the elements that live on it need it.
import { css, html, pic, rupees } from '../../kit.js';
import { ic, sw } from './_store.js';
import { LATIN, herb } from './_herbs.js';
import { PACKS } from './_home.js';

export const P = PACKS[0];
export const qty = (cls = '') => html`<div class="qty ${cls}" role="group" aria-label="How many"><button aria-label="One less" data-by="-1">−</button><output data-n>1</output><button aria-label="One more" data-by="1">+</button></div>`;
export const crumb = html`<nav class="crumb" aria-label="Breadcrumb"><a href="#">Home</a><span>/</span><a href="#">Shampoo</a><span>/</span><b>${P.name}</b></nav>`;
export const shot = (p = P) => html`<figure class="shot"><img src="${pic(p.pic)}" alt=""><span class="tag">${sw}Best seller</span><span class="seal">SLS and paraben free</span></figure>`;
export const buy = html`<div class="buy">${qty()}<button class="btn btn-green" data-buy>${sw}${ic('bag', 19)}<b>Add to cart · <span data-sum>${rupees(P.price)}</span></b></button><button class="ib" aria-label="Save for later" aria-pressed="false" data-heart>${sw}${ic('heart')}</button></div>`;
export const spec = html`<dl class="spec"><dt>Key herbs</dt><dd>Reetha, Amla, Tulsi, Neem</dd><dt>Size</dt><dd>210 ml</dd><dt>Shelf life</dt><dd>2 years from manufacture</dd></dl>`;
export const top = html`<section class="pp">${crumb}${shot()}<div class="tell"><p class="lab">Shampoo · 210 ml</p><h4 class="hf">${P.name}</h4>
<p class="cost"><strong data-sum>${rupees(P.price)}</strong><span class="mono">In stock</span><small>MRP, inclusive of all taxes</small></p>
<p class="say">Herbal hair care, made in-house at Kashipur, Uttarakhand, in the foothills of the Himalayas.</p>${buy}${spec}</div></section>`;
export const head = (n, title, line = '') => html`<header class="hd"><span class="no fab-green st st-gold" style="--r:14px;--si:4px">${sw}<b>${n}</b></span><div><h4 class="hf">${title}</h4>${line ? `<p>${line}</p>` : ''}</div></header>`;
const FROM = { reetha: 'Fruit', amla: 'Fruit', tulsi: 'Leaf', neem: 'Leaf' };
export const herbs = html`<section class="more">${head('01', 'Key herbs', 'What goes into the bottle.')}<div class="four">${Object.keys(FROM).map((h, i) => `<article class="herb herb-k">${herb(h)}<div class="hk-top"><span class="lab">No. 0${i + 1}</span><span class="lab">${FROM[h]}</span></div><div class="hk-b"><span class="herb-lat">${LATIN[h][1]}</span><b>${LATIN[h][0]}</b></div></article>`).join('')}</div></section>`;
export const details = html`<section class="more">${head('02', 'Details')}<div class="acc"><button aria-expanded="true">How to use${ic('plus', 20)}</button><p class="ans">Gently massage the shampoo in hair, and repeat if required.</p></div><div class="acc"><button aria-expanded="true">Ingredients${ic('plus', 20)}</button><p class="ans">Reetha, madhu, tulsi, jatamansi, neem patra, amla, shikakai, methi, sugandhwala, preservatives, distilled water.</p></div><div class="acc"><button aria-expanded="false">Where it is made${ic('plus', 20)}</button></div></section>`;

export const productCss = css`
.pp { display: grid; grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr); gap: 16px 46px; max-width: 1240px; margin: 0 auto; padding: 20px 40px 0; } .crumb { grid-column: 1 / -1; } .crumb b { min-width: 0; overflow: hidden; text-overflow: ellipsis; font-weight: 500; color: #10231a; }
.shot { position: relative; height: 430px; border-radius: 28px; background: #fffdf8; box-shadow: 0 0 0 1px #10231a1f; display: grid; place-items: center; overflow: hidden; } .shot img { height: 96%; width: 90%; object-fit: contain; mix-blend-mode: multiply; } .shot .tag { left: 20px; top: 20px; } .shot .seal { position: absolute; right: 20px; top: 20px; rotate: -6deg; }
.tell > .lab { color: #a3122a; } .tell h4 { margin: 8px 0 14px; font-size: 36px; line-height: 1.08; letter-spacing: -.01em; } .cost { display: grid; grid-template-columns: 1fr auto; align-items: center; padding: 14px 0; border: 1px solid #10231a21; border-width: 1px 0; } .cost strong { font-size: 32px; font-weight: 800; line-height: 1; font-variant-numeric: tabular-nums; } .cost span { color: #1f4d36; font-size: 11.5px; letter-spacing: .06em; text-transform: uppercase; } .cost small { margin-top: 6px; color: #4f483f; font-size: 13px; }
.say { margin: 16px 0; font-size: 15px; line-height: 1.55; color: #2b2a25; } .buy { display: flex; gap: 10px; margin-bottom: 18px; } .buy .btn { flex: 1; max-width: 270px; } .btn b { font-weight: 700; font-variant-numeric: tabular-nums; } .buy .ib { width: 48px; height: 48px; }
.more { max-width: 1240px; margin: 0 auto; padding: 60px 40px 0; } .hd { display: flex; align-items: center; gap: 16px; margin-bottom: 20px; } .hd p { color: #4f483f; } .hd h4 { font-size: 30px; line-height: 1.1; } .no { display: grid; place-items: center; flex: none; width: 56px; height: 58px; border-radius: 14px; color: #fbf3df; } .no b { font-size: 19px; }
.four { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; } .herb-k b { font-size: 16px; } .herb .ink { fill: none; stroke: #10231a; stroke-width: 1.4; } .herb .sew { fill: none; stroke: #a3122a; stroke-width: 3; }
.ans { padding: 0 0 20px; color: #2b2a25; } .acc svg { flex: none; }
@container stage (min-width: 750px) and (max-width: 1090px) { .pp { gap: 16px 30px; padding: 20px 32px 0; } .more { padding: 50px 32px 0; } .four { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@container stage (min-width: 750px) and (max-width: 860px) { .buy { gap: 7px; } .buy .btn { padding: 0 10px; font-size: 14px; gap: 7px; } .buy .qty button { width: 34px; } .buy .qty output { min-width: 20px; } .buy .ib { width: 44px; } }
@container stage (max-width: 749px) {
  .pp { display: block; padding: 14px 16px 0; } .crumb { font-size: 10px; white-space: nowrap; overflow: hidden; flex-wrap: nowrap; } .shot { height: 218px; margin: 12px 0 14px; border-radius: 22px; } .shot .seal { width: 58px; height: 58px; font-size: 7.2px; right: 12px; top: 12px; } .shot .tag { left: 12px; top: 12px; }
  .tell h4 { margin: 6px 0 10px; font-size: 25px; } .cost { padding: 10px 0; } .cost strong { font-size: 25px; } .cost small { margin-top: 3px; font-size: 12px; } .say { display: none; } .buy { gap: 7px; margin: 12px 0 14px; } .buy .btn { max-width: none; padding: 0 10px; font-size: 13.5px; gap: 6px; } .buy .qty button { width: 32px; } .buy .qty output { min-width: 20px; } .buy .ib { width: 44px; }
  .more { padding: 34px 16px 0; } .hd { margin-bottom: 14px; } .hd h4 { font-size: 25px; } .hd p { font-size: 13px; } .four { grid-template-columns: 1fr; gap: 9px; }
}
@container stage (max-width: 329px) { .buy .ib { display: none; } }
`;
