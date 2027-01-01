// The store's product card: brand, model, price, and the three measurements an optician reads.
import { css, html, pic } from '../../kit.js';
import { ic } from './_store.js';

export const card = (f, i = 0) => html`<article class="card" data-id="${f.id}"><div class="pic"><img src="${pic(f.pic)}" alt=""><small>Optical</small><button class="cmp" aria-pressed="false" data-compare="${i}">${ic.compare(17)}Compare</button>${f.sold ? '<em>Sold out</em>' : ''}</div>
<div class="info"><h4>${f.brand}</h4><p>${f.model}</p><p class="cost"><b>₹${f.price.toLocaleString('en-IN')}</b> Frame only</p><p>${f.shape}</p>
<dl>${['Lens', 'Bridge', 'Temple'].map((t, k) => `<div><dt>${t}</dt><dd>${f.mm[k]} <i>mm</i></dd></div>`).join('')}</dl><p>Colour <b>${f.colour}</b></p>
${f.sold ? '<button class="add" disabled>Sold out</button>' : `<button class="add gold" data-add="${i}">${ic.plus(17)}<span>Add frame</span></button>`}</div></article>`;
export const cardCss = css`
.card { display: flex; flex-direction: column; border: 1px solid var(--line); border-radius: 24px; background: var(--surface); overflow: hidden; box-shadow: inset 0 1px #d7ead94d, 0 5px 15px #071e2110; }
.pic { position: relative; height: 178px; background: #fff; border-radius: 0 0 16px 16px; overflow: hidden; isolation: isolate; } .pic img { width: 100%; height: 100%; padding: 26px 14px 0; object-fit: contain; transition: transform .6s var(--e); } .card:is(:hover, .is-over) .pic img { transform: scale(1.05); }
.pic small { position: absolute; left: 13px; top: 13px; color: #3a5551; font-size: 12px; } .pic em { position: absolute; left: 10px; bottom: 10px; padding: 3px 10px; border: 1px solid #c6cfca; border-radius: 9px; background: #fff; color: #173d3d; font-size: 11.5px; font-style: normal; }
.cmp { position: absolute; right: 8px; top: 8px; display: flex; align-items: center; gap: 7px; height: 38px; padding: 0 12px; border: 1px solid #8ca399; border-radius: 14px; background: #fffefa; color: #173d3d; font-size: 12px; font-weight: 500; transition: background-color .25s, color .25s, transform .35s var(--e); } .cmp:is(:active, .is-down) { transform: scale(.94); } .cmp[aria-pressed='true'] { background: #173d3d; color: #f5f3e9; border-color: #173d3d; }
.info { display: flex; flex-direction: column; gap: 4px; flex: 1; padding: 13px 14px 14px; font-size: 13px; color: var(--muted); } .info h4 { color: var(--ink); font-size: 17px; font-weight: 600; line-height: 1.2; } .info b { color: var(--ink); font-weight: 500; } .cost b { font-size: 16px; font-weight: 600; }
dl { display: grid; grid-template-columns: repeat(3, 1fr); margin: 6px 0 5px; padding: 7px 0; border: 1px solid var(--line); border-width: 1px 0; } dl div + div { padding-left: 11px; border-left: 1px solid var(--line); } dt { font-size: 12px; line-height: 1.3; } dd { color: var(--ink); font-size: 14px; font-weight: 500; line-height: 1.3; } dd i { color: var(--muted); font-size: 11px; font-style: normal; }
.add { display: flex; align-items: center; justify-content: center; gap: 9px; width: 100%; height: 44px; margin-top: auto; border-radius: 14px; font-size: 14px; font-weight: 600; } .add[disabled] { border: 1px solid var(--line); color: var(--muted); cursor: default; }
.add .i { flex: none; transition: transform .5s var(--e); } .is-in .i { transform: rotate(180deg); }
`;
export const adds = (c, onAdd) => c.press('[data-add]', (b) => {
  const t = b.querySelector('span');
  t.textContent = 'In your tray'; b.classList.add('is-in');
  b._back?.(); b._back = c.after(1300, () => { t.textContent = 'Add frame'; b.classList.remove('is-in'); });
  onAdd?.(+b.dataset.add, b);
});
export const compares = (c, onPick) => c.press('[data-compare]', (b) => { const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); onPick?.(on, b); });
