// The store's product card: the same size everywhere, stitched round the edge.
import { css, html, pic, rupees } from '../../kit.js';
import { ic, sw } from './_store.js';

const KIND = { Hair: 'Shampoo', Skin: 'Cream' };
export const card = (p, i = 0) => html`<article class="pc" data-card="${p.id}">${sw}<div class="pc-img"><i class="ph" style="background-image:url(${pic(p.pic)})"></i><span class="tag">${sw}Best seller</span><span class="seal">SLS and paraben free</span></div>
<div class="pc-specs"><span>${p.size}</span><span>${KIND[p.for]}</span><span>${p.herbs[0]}</span></div><h4 class="pc-title hf">${p.name}</h4>
<div class="pc-buy"><div class="pc-price"><strong>${rupees(p.price)}</strong><span>MRP, taxes in</span></div><button class="ib" aria-label="Save for later" aria-pressed="false" data-heart>${sw}${ic('heart')}</button><button class="btn btn-haldi btn-sm" data-add="${i}"><span class="face">${sw}${ic('bag', 18)}<b>Add</b></span></button></div></article>`;
export const cardCss = css`
.pc { height: 428px; } .pc-title { margin-top: 14px; }
.pc .tag { left: 10px; top: 10px; } .pc .seal { position: absolute; z-index: 2; right: 8px; top: 8px; width: 62px; height: 62px; font-size: 7.6px; }
.face { display: flex; align-items: center; justify-content: center; gap: 7px; } .face b { font-weight: 700; } .pc .btn-haldi { min-width: 92px; }
@container stage (max-width: 749px) { .pc { height: 356px; } .pc .btn-haldi { min-width: 0; } }
/* two cards side by side on a phone: the round seal hangs under the tag, not over it */
@container stage (max-width: 449px) { .shelf .pc .seal { top: 36px !important; right: 6px !important; } }
`;
// a card that has the room keeps its full size on a phone too
export const bigCard = css`
@container stage (max-width: 749px) {
  .pc { height: 428px; padding: 10px; border-radius: 26px; --si: 5px; --sr: 14px; } .pc-img { height: 228px; border-radius: 18px; } .pc-img .ph { inset: 8px 8px 4px; } .pc .seal { width: 62px !important; height: 62px !important; font-size: 7.6px !important; top: 8px !important; right: 8px !important; } .pc .tag { left: 10px !important; top: 10px !important; }
  .pc-specs { grid-template-columns: repeat(3, minmax(0, 1fr)); height: 32px; margin: 12px 2px 0; } .pc-specs span { font-size: 10.5px; } .pc-specs span:nth-child(3) { display: flex; } .pc-title { margin: 14px 6px 0; font-size: 20px; }
  .pc-buy { flex-wrap: nowrap; gap: 8px; padding: 10px 4px 4px 6px; } .pc-price { flex: 1; padding: 0; } .pc-price strong { font-size: 22px; } .pc-price > span { display: block; } .pc-buy .ib { width: 44px; height: 44px; border-radius: 14px; } .pc-buy .btn-sm { flex: none; height: 44px; padding: 0 14px; border-radius: 14px; }
}
`;
// what the add button does: it says "Added" for a moment, and the number in the basket follows
export const adds = (c, onAdd) => c.press('[data-add]', (b) => {
  const t = b.querySelector('b');
  t.textContent = 'Added'; b.classList.add('is-in');
  b._back?.(); b._back = c.after(1300, () => { t.textContent = 'Add'; b.classList.remove('is-in'); });
  onAdd(+b.dataset.add, b);
});
export const hearts = (c, onSave) => c.press('[data-heart]', (b) => { const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); onSave?.(on); });
