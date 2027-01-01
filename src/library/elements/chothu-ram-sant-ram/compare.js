// A table that grows a column for every tool, up to four. The first column stays where it is, so
// on a phone the tools slide past under the name of the fact.
import { again, clamp, css, html } from '../../kit.js';
import store, { ic, red } from './_store.js';
import { header, headerCss } from './_header.js';
import { dock, dockCss } from './_dock.js';
import { TOOLS } from './_tools.js';

const MOST = 4, tool = (id) => TOOLS.find((t) => t.id === id);
const FACTS = [['Brand', 'brand'], ['Model', 'model'], ['Material', () => 'Carbide'], ['Size', 'size'], ['Unit / pack', () => '1 insert'], ['Grade', 'grade'], ['Indicative price', 'price']];
const card = (t) => html`<article class="tl glass"><div class="face">${t.art()}</div><small>${t.family}</small><h5>${t.brand} ${t.model}</h5><div class="two"><button class="quiet plus" aria-label="Add ${t.brand} ${t.model} to the enquiry" aria-pressed="false" data-add="${t.id}"><i>+</i></button><button class="quiet cmp" aria-pressed="false" data-compare="${t.id}">${ic.compare(17)}<span>Compare</span></button></div></article>`;
const head = (t) => html`<th scope="col" data-col="${t.id}"><div class="in"><span class="sm">${t.art()}</span><a href="#" data-note="Opens the tool">${t.brand} ${t.model.split(' ')[0]}</a></div></th>`;
const cell = (t, [, get]) => html`<td data-col="${t.id}"><div class="in">${typeof get === 'function' ? get(t) : t[get]}</div></td>`;
const acts = (t) => html`<td data-col="${t.id}"><div class="in acts"><button class="quiet" data-add="${t.id}" aria-pressed="false"><span>Add to enquiry</span><i>+</i></button><button class="rm" data-drop="${t.id}" aria-label="Remove ${t.brand} ${t.model}">Remove</button></div></td>`;

export default {
  store,
  css: headerCss + dockCss + css`
.wall { position: absolute; inset: 92px 0 0; padding: 22px 24px; } .wall h4 { margin: 4px 0 16px; font-size: 38px; font-weight: 600; letter-spacing: -.035em; line-height: 1.05; }
.tls { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 12px; } .tl { padding: 11px; border-radius: 18px; transition: border-color .3s; } .tl:has([data-compare][aria-pressed='true']) { border-color: #f17c71b3; } .face { display: grid; place-items: center; height: 168px; border-radius: 11px; background: linear-gradient(160deg, #fbfdfe, #dfe7eb); } .ins { width: 124px; height: 124px; transition: transform .7s var(--e); } .tl:is(:hover, .is-over) .ins { transform: rotate(14deg) scale(1.05); }
.tl small { display: block; margin: 12px 3px 2px; color: var(--red); font-size: 11.5px; font-weight: 600; } .tl h5 { min-height: 40px; margin: 0 3px 11px; font-size: 14.5px; font-weight: 650; line-height: 1.36; } .two { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 7px; } .two .quiet { height: 44px; padding: 0 10px; } .plus { width: 44px; } .quiet i { color: var(--red); font-size: 20px; line-height: 1; transition: transform .45s var(--e); } [aria-pressed='true'] > i { transform: rotate(135deg); } .cmp[aria-pressed='true'] { color: #ffb9b1; border-color: #f17c7180; background: #4a2420; }
.scrim { position: absolute; z-index: 30; inset: 0; background: #080c0dbd; opacity: 0; visibility: hidden; }
.pan { position: absolute; z-index: 31; inset: 12px 0; width: min(1120px, 100cqw - 24px); height: fit-content; max-height: calc(100cqh - 24px); margin: auto; display: flex; flex-direction: column; overflow: hidden; border: 1px solid var(--rim); border-radius: 24px; background: linear-gradient(200deg, #2a383f, #161e22 62%); box-shadow: 0 30px 80px #000a; transform-origin: 100% 100%; visibility: hidden; }
.pan > header { display: flex; align-items: flex-start; gap: 20px; padding: 15px 18px 10px 24px; } .pan > header div { flex: 1; } .pan h4 { margin: 2px 0 0; font-size: 31px; font-weight: 600; letter-spacing: -.035em; line-height: 1.08; } .pan > header p:not(.eye) { margin-top: 3px; color: var(--soft); font-size: 13px; } .shut { display: grid; place-items: center; width: 44px; height: 44px; border-radius: 50%; border: 1px solid var(--rim); } .shut:is(:hover, .is-over) { background: #ffffff14; }
.slide { margin: 0 24px; overflow: auto hidden; border: 1px solid var(--line); border-radius: 14px; background: #10171a; scrollbar-width: none; overscroll-behavior-x: contain; } .slide::-webkit-scrollbar { display: none; }
table { border-collapse: separate; border-spacing: 0; table-layout: fixed; font-size: 13.5px; } th, td { height: 38px; padding: 0; border-bottom: 1px solid #2f3d44; border-right: 1px solid #2f3d44; text-align: left; font-weight: 500; vertical-align: middle; overflow: hidden; } tr > :last-child { border-right: 0; } tr:last-child > * { border-bottom: 0; } .in { width: var(--col); padding: 0 14px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
tr > :first-child { position: sticky; left: 0; z-index: 2; width: var(--first); padding: 0 14px; background: #1b252a; color: var(--soft); font-size: 12px; font-weight: 600; } thead th { height: 100px; background: #151d21; } thead .in { display: grid; gap: 7px; } .sm { display: grid; place-items: center; width: 70px; height: 62px; border-radius: 9px; background: linear-gradient(160deg, #fbfdfe, #dfe7eb); } .sm .ins { width: 56px; height: 56px; } thead a { font-weight: 700; } tr.row:is(:hover, .is-over) > td { background: #ffffff0a; } .row:nth-last-child(2) .in { font-weight: 700; }
.last > * { height: 60px; } .acts { display: flex; align-items: center; gap: 12px; } .acts .quiet { justify-content: space-between; height: 44px; padding: 0 12px; font-size: 12.5px; } .rm { min-height: 44px; color: var(--red); font-size: 12.5px; font-weight: 600; text-decoration: underline; text-underline-offset: 3px; }
.pan > footer { display: flex; align-items: center; gap: 20px; padding: 14px 24px 16px; } .pan > footer p { flex: 1; color: var(--soft); font-size: 13px; } .pan .red { height: 46px; } .pan .red[aria-disabled='true'] { opacity: .45; } .clear { min-height: 44px; color: var(--soft); font-size: 13px; text-decoration: underline; text-underline-offset: 3px; }
.none { padding: 30px 24px; } .none b { display: block; margin-bottom: 6px; font-size: 20px; font-weight: 650; } .none p { max-width: 52ch; color: var(--soft); } .is-none table, .pan:not(.is-none) .none { display: none; }
@container stage (min-width: 750px) and (max-width: 1100px) { th, td { height: 35px; } .last > * { height: 92px; } .acts { flex-direction: column; align-items: stretch; gap: 0; } }
@container stage (min-width: 750px) and (max-width: 900px) { .tls { grid-template-columns: repeat(4, minmax(0, 1fr)); } .tl:nth-child(5) { display: none; } .in { padding: 0 9px; } .acts .quiet { gap: 5px; padding: 0 8px; font-size: 12px; } }
@container stage (max-width: 749px) {
  .wall { inset: 78px 0 0; padding: 14px 10px; } .wall h4 { font-size: 28px; margin-bottom: 12px; } .tls { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; } .tl { padding: 8px; border-radius: 15px; } .tl:nth-child(5) { display: none; } .face { height: 108px; } .ins { width: 88px; height: 88px; } .tl small { margin-top: 9px; font-size: 11px; } .tl h5 { font-size: 13px; margin-bottom: 9px; min-height: 36px; } .two .quiet { padding: 0 8px; font-size: 12.5px; gap: 7px; } .plus { width: 44px; }
  .pan { inset: 8px 0; width: calc(100cqw - 16px); max-height: calc(100cqh - 16px); border-radius: 19px; } .pan > header { padding: 14px 10px 10px 16px; gap: 8px; } .pan h4 { font-size: 26px; } .pan > header p:not(.eye) { display: none; } .slide { margin: 0 10px; } .in { padding: 0 11px; } tr > :first-child { padding: 0 10px; font-size: 11.5px; line-height: 1.25; } th, td { height: 41px; font-size: 13px; } .row:nth-child(2) .in { white-space: normal; line-height: 1.2; } .last > * { height: 102px; } .acts { flex-direction: column; align-items: stretch; gap: 0; } .acts .quiet { justify-content: center; padding: 0 6px; font-size: 12px; } .acts .quiet i { display: none; } .pan > footer { flex-wrap: wrap; gap: 4px 16px; padding: 11px 14px 12px; } .pan > footer p { flex: 1 1 100%; font-size: 12.5px; } .pan > footer .red { flex: 1; padding: 0 12px; font-size: 13px; }
}
@container stage (max-width: 389px) { .pan > footer p { order: 0; flex: 1 1 0; } .clear { order: 1; } .pan > footer .red { order: 2; flex: 1 1 100%; } .acts .quiet { padding: 0; font-size: 11.5px; } thead th { height: 94px; } th, td { height: 35px; } .last > * { height: 90px; } }
@container stage (max-width: 345px) { .in, tr > :first-child { padding: 0 8px; } thead a { font-size: 12.5px; } }`,
  html: html`<section class="wall"><p class="eye">Specification first</p><h4>Product catalogue</h4><div class="tls">${TOOLS.map(card).join('')}</div></section>${header()}${dock}<div class="scrim" data-shut></div>
<div class="pan is-none" role="dialog" aria-label="Compare specifications" inert><header><div><p class="eye">Side by side</p><h4>Compare specifications.</h4><p>Choose up to four tools. Confirm final suitability with our team.</p></div><button class="shut" aria-label="Close the comparison" data-shut>${ic.close(19)}</button></header>
<div class="slide" data-stay><div class="none"><b>Choose tools to compare.</b><p>Use Compare on a product card. Your selection stays with you as you browse.</p></div><table><thead><tr><th scope="col">Product</th></tr></thead><tbody>${FACTS.map(([t]) => `<tr class="row"><th scope="row">${t}</th></tr>`).join('')}<tr class="last"><th scope="row">Actions</th></tr></tbody></table></div>
<footer><p data-say></p>${red('Add selected tools to enquiry', 'data-all')}<button class="clear" data-clear>Clear comparison</button></footer></div>`,
  start(c) {
    const pan = c.$('.pan'), veil = c.$('.scrim'), slide = c.$('.slide'), here = c.$('[data-compare-all]'), badge = c.$('[data-compared]'), bag = c.$('[data-count]'), rows = [c.$('thead tr'), ...c.$$('tbody tr')];
    let picked = [], tray = [], up = false, t = 0, move = null;
    const width = () => { const w = slide.clientWidth, first = c.width < 345 ? 74 : c.narrow ? 92 : 132; slide.style.setProperty('--first', `${first}px`); slide.style.setProperty('--col', `${Math.floor(c.narrow ? (w - first) / Math.min(2, Math.max(1, picked.length)) : (w - first) / Math.max(2, picked.length))}px`); };
    const count = (el, n) => { el.textContent = n; el.hidden = !n; if (n) again(el, 'pops'); };
    const tell = () => {
      const n = picked.length;
      count(badge, n); pan.classList.toggle('is-none', !n); c.$('[data-clear]').hidden = !n; c.$('[data-all]').setAttribute('aria-disabled', !n);
      c.$('[data-say]').textContent = n < 2 ? 'Add another tool for a side-by-side comparison.' : `${n} tools selected. Prices are indicative where supplied.`;
      c.$$('[data-compare]').forEach((b) => { const on = picked.includes(b.dataset.compare); b.setAttribute('aria-pressed', on); b.lastChild.textContent = on ? 'Compared' : 'Compare'; });
      c.$$('[data-add]').forEach((b) => { const on = tray.includes(b.dataset.add); b.setAttribute('aria-pressed', on); const s = b.querySelector('span'); if (s) s.textContent = on ? 'In the enquiry' : 'Add to enquiry'; });
    };
    const add = (id) => {
      picked.push(id); const x = tool(id);
      [head(x), ...FACTS.map((f) => cell(x, f)), acts(x)].forEach((h, i) => rows[i].insertAdjacentHTML('beforeend', h));
      width(); tell();
    };
    // the column narrows to nothing, and the ones behind it move up
    const drop = (id) => {
      const gone = c.$$(`[data-col="${id}"]`); picked = picked.filter((p) => p !== id); gone.forEach((el) => el.removeAttribute('data-col'));
      if (c.calm || !up) { gone.forEach((el) => el.remove()); width(); tell(); return; }
      const w = gone[0].offsetWidth; tell();
      c.glide('tap', 1, 0, (k) => gone.forEach((el) => { const s = el.firstChild.style; s.width = `${Math.max(0, w * k).toFixed(1)}px`; s.paddingInline = k < 0.3 ? '0' : ''; s.opacity = clamp(k * 1.6 - 0.6).toFixed(2); }), () => { gone.forEach((el) => el.remove()); width(); });
    };
    const put = (k) => { t = k; const e = clamp(k); pan.style.visibility = veil.style.visibility = e > 0.01 ? 'visible' : 'hidden'; veil.style.opacity = e.toFixed(3); pan.style.opacity = clamp(e * 2.4).toFixed(3); pan.style.transform = e >= 1 ? 'none' : `translate3d(0, ${((1 - k) * 40).toFixed(1)}px, 0) scale(${(0.94 + 0.06 * k).toFixed(4)})`; };
    const open = () => {
      if (up) return; up = true; pan.removeAttribute('inert'); width(); slide.scrollLeft = 0; move?.(); move = c.glide('land', t, 1, put); c.hold();
      if (!c.calm) picked.forEach((id, i) => c.$$(`[data-col="${id}"] .in`).forEach((el, j) => el.animate([{ opacity: 0, transform: 'translateX(34px)' }, { opacity: 1, transform: 'none' }], { duration: 520, delay: 90 + i * 90 + j * 14, easing: 'cubic-bezier(.16, 1, .3, 1)', fill: 'backwards' })));
    };
    const shut = () => { if (!up) return; up = false; const inside = pan.contains(c.root.activeElement); pan.toggleAttribute('inert', true); move?.(); move = c.glide('tap', t, 0, put); if (inside) here.focus({ preventScroll: true }); c.hold(false); };
    c.press('[data-compare]', ({ dataset: { compare: id } }) => { if (picked.includes(id)) drop(id); else if (picked.length === MOST) c.note('Compare up to four tools. Remove one to add another'); else add(id); });
    c.press('[data-add]', ({ dataset: { add: id } }) => { tray = tray.includes(id) ? tray.filter((x) => x !== id) : [...tray, id]; count(bag, tray.length); tell(); });
    c.press('[data-drop]', (b) => { drop(b.dataset.drop); c.$('.shut').focus({ preventScroll: true }); });
    c.press('[data-clear]', () => { [...picked].forEach(drop); c.$('.shut').focus({ preventScroll: true }); });
    c.press('[data-all]', () => { if (!picked.length) return; tray = [...new Set([...tray, ...picked])]; count(bag, tray.length); tell(); shut(); });
    c.press('[data-compare-all]', open); c.press('[data-shut]', shut); c.press('[data-tray]', () => c.note('Opens the enquiry tray'));
    c.on(c.root, 'keydown', (e) => { if (e.key === 'Escape') shut(); });
    c.size(width); tell(); put(0);
    if (c.calm) { ['cnmg', 'tnmg', 'wnmg', 'spmg'].forEach(add); open(); }
    c.demo(async (d) => { for (const id of ['cnmg', 'tnmg', 'wnmg', 'spmg']) { await d.tap(`[data-compare="${id}"]`); await d.wait(260); } await d.wait(200); await d.tap(here); await d.wait(2600); });
  },
};
