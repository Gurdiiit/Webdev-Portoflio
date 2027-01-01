// Tools go into a tray with their sizes and how many, and one form sends the lot. What has been
// typed stays while tools are added or taken out.
import { again, basket, css, drawer, html, pic } from '../../kit.js';
import store, { ic, red } from './_store.js';
import { header, headerCss } from './_header.js';
import { FAMILIES } from './_home.js';
import { TOOL } from './_tool.js';
import { dock, dockCss } from './_dock.js';

const LIST = [{ id: 'deskar', name: TOOL.name, sku: `SKU ${TOOL.sku}`, pic: 'crsr-deskar' }, ...FAMILIES.map((f, i) => ({ id: `f${i}`, name: f, sku: 'Any brand, any size', no: `0${i + 1}` }))];
const find = (id) => LIST.find((t) => t.id === id);
const tile = (t) => html`<article class="tile glass"><div class="face">${t.pic ? `<img src="${pic(t.pic)}" alt="">` : `<b>${t.no}</b>`}</div><h5>${t.name}</h5><p>${t.sku}</p><button class="quiet" data-add="${t.id}" aria-pressed="false"><span>Add to enquiry tray</span><i>+</i></button></article>`;
const line = (id, n) => { const t = find(id); return html`<div class="ln"><div><b>${t.name}</b><small>${t.sku}</small></div><span class="num"><button aria-label="One less" data-by="-1">−</button><output data-n>${n}</output><button aria-label="One more" data-by="1">+</button></span><button class="rm" data-out>Remove</button></div>`; };
const field = (id, label, more = '', type = 'text') => html`<label class="f"><span>${label}</span><input id="${id}" type="${type}" autocomplete="off" ${more}></label>`;

export default {
  store,
  css: headerCss + dockCss + css`
.wall { position: absolute; inset: 92px 0 0; padding: 24px 28px; } .wall h4 { margin: 4px 0 18px; font-size: 40px; font-weight: 600; letter-spacing: -.035em; line-height: 1.05; }
.tiles { display: grid; grid-template-columns: repeat(3, minmax(0, 236px)); gap: 14px; } .tile { padding: 12px; border-radius: 18px; } .face { display: grid; place-items: center; height: 108px; border-radius: 11px; background: #f4f7f8; overflow: hidden; } .face img { height: 104px; mix-blend-mode: multiply; } .face b { color: #1d292f; font-size: 40px; font-weight: 600; letter-spacing: -.05em; } .tile h5 { margin: 11px 2px 1px; font-size: 14.5px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; } .tile p { margin: 0 2px 11px; color: var(--soft); font-size: 11.5px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; } .tile .quiet { justify-content: space-between; width: 100%; height: 40px; font-size: 12.5px; } .tile .quiet i { color: var(--red); font-size: 19px; font-weight: 400; line-height: 1; transition: transform .45s var(--e); } .tile [aria-pressed='true'] { border-color: #f17c71b3; } .tile [aria-pressed='true'] i { transform: rotate(135deg); }
.scrim { position: absolute; inset: 0; z-index: 30; background: #080c0dbd; opacity: 0; }
.sheet { position: absolute; z-index: 31; right: 0; top: 0; bottom: 0; width: 520px; display: flex; flex-direction: column; padding: 24px 26px 20px; border-left: 1px solid var(--rim); background: linear-gradient(200deg, #2a383f, #161e22 62%); box-shadow: -24px 0 60px #0008; } .sheet header { display: flex; justify-content: space-between; } .sheet h4 { margin: 3px 0 14px; font-size: 34px; font-weight: 600; letter-spacing: -.035em; line-height: 1.05; } .shut { display: grid; place-items: center; width: 44px; height: 44px; border-radius: 50%; border: 1px solid var(--rim); }
.lines { max-height: 196px; overflow: hidden auto; overscroll-behavior: contain; margin: 0 -4px 4px; padding: 0 4px; scrollbar-width: none; } .ln { display: grid; grid-template-columns: minmax(0, 1fr) auto auto; align-items: center; gap: 14px; margin-bottom: 8px; padding: 10px 14px; border-radius: 12px; border: 1px solid var(--rim); background: #10171a; } .ln b { display: block; font-size: 14px; font-weight: 650; } .ln b, .ln small { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; } .ln small { display: block; color: var(--soft); font-size: 11.5px; } .num { display: flex; align-items: center; height: 36px; border: 1px solid var(--line); border-radius: 10px; } .num button { width: 31px; height: 34px; font-size: 16px; } .num output { min-width: 20px; text-align: center; font-weight: 600; } .rm { color: var(--red); font-size: 12px; font-weight: 600; text-decoration: underline; text-underline-offset: 3px; }
.form { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 11px 14px; } .f { display: grid; gap: 5px; font-size: 12.5px; font-weight: 600; } .f small { color: var(--soft); font-weight: 400; } input, textarea { width: 100%; height: 42px; padding: 0 13px; border: 1px solid var(--line); border-radius: 10px; background: #0f1517; font-size: 16px; outline: none; transition: border-color .2s, box-shadow .2s; } textarea { height: 62px; padding: 9px 13px; resize: none; } :is(input, textarea):focus { border-color: var(--red); box-shadow: 0 0 0 3px #f17c7133; } .wide { grid-column: 1 / -1; }
.sheet .red { flex: none; width: 100%; height: 50px; margin-top: 14px; } .sheet > .small { margin-top: 10px; color: var(--soft); font-size: 12.5px; text-align: center; text-wrap: balance; } .is-none .form, .is-none .red { opacity: .4; pointer-events: none; } .none { display: none; margin: 0 0 14px; color: var(--soft); } .is-none .none { display: block; }
.sent { position: absolute; inset: 0; display: grid; place-content: center; justify-items: center; gap: 10px; padding: 30px; text-align: center; background: #172024; visibility: hidden; opacity: 0; transition: opacity .3s; } .is-sent .sent { visibility: visible; opacity: 1; } .sent i { display: grid; place-items: center; width: 62px; height: 62px; margin-bottom: 8px; border-radius: 50%; background: linear-gradient(135deg, #bd4237, #8f302a); } .sent b { font-size: 28px; font-weight: 600; letter-spacing: -.03em; } .sent p { max-width: 24em; color: var(--soft); } .sent .quiet { margin-top: 12px; }
@container stage (max-width: 749px) { .wall { inset: 78px 0 0; padding: 16px 12px; } .wall h4 { font-size: 28px; margin-bottom: 12px; } .tiles { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 9px; } .tile { padding: 9px; border-radius: 15px; } .face { height: 74px; } .face img { height: 72px; } .face b { font-size: 30px; } .tile h5 { font-size: 13px; } .tile .quiet { padding: 0 10px; font-size: 11.5px; } .sheet { width: 100%; padding: 14px 14px 12px; border: 0; } .sheet h4 { font-size: 28px; margin-bottom: 10px; } .ln { gap: 10px; padding: 8px 10px; } .rm { font-size: 0; } .rm::after { content: '×'; font-size: 22px; line-height: 1; } .form { gap: 8px 10px; } input { height: 40px; } .lines { max-height: 180px; } textarea { height: 68px; } .f { gap: 3px; } .sheet .red { margin-top: 10px; height: 48px; } .sheet > .small { margin-top: 7px; font-size: 11.5px; } }
@container stage (max-width: 389px) { .tile .quiet { padding: 0 8px; } }
@container stage (max-width: 345px) { .tile [aria-pressed='false'] { justify-content: center; } .tile [aria-pressed='false'] i { display: none; } }
@container stage (max-width: 749px) and (max-height: 430px) { .sheet .wide { display: none; } }`,
  html: html`<section class="wall"><p class="eye">Specification first</p><h4>Product catalogue</h4><div class="tiles">${LIST.map(tile).join('')}</div></section>${header()}${dock}<div class="scrim"></div>
<div class="sheet is-none" role="dialog" aria-label="Your enquiry"><header><div><p class="eye">Direct enquiry</p><h4>Selected tools.</h4></div><button class="shut" aria-label="Close" data-shut>${ic.close(19)}</button></header><p class="none">Nothing picked yet. Add a tool and it shows up here.</p><div class="lines" data-stay></div>
<div class="form">${field('n', 'Your name')}${field('p', 'Phone', 'inputmode="tel"')}${field('e', 'Email', 'inputmode="email"')}${field('o', 'Company <small>optional</small>')}<label class="f wide"><span>Requirement or fit details</span><textarea placeholder="Tell us the machine, fit or application if useful."></textarea></label></div>${red('Send product enquiry', 'data-send')}<p class="small">Our team follows up by phone. No online checkout or payment.</p>
<div class="sent"><i>${ic.tick(28)}</i><b>One message. <span data-count>0</span> <span data-word>tools</span>.</b><p>In the real store this reaches the team with every size and code filled in.</p><button class="quiet" data-again>Start again</button></div></div>`,
  start(c) {
    const box = drawer(c, '.sheet', '.scrim'), sheet = c.$('.sheet'), counts = c.$$('[data-count]');
    const mark = () => c.$$('[data-add]').forEach((b) => { const on = tray.has(b.dataset.add); b.setAttribute('aria-pressed', on); b.firstChild.textContent = on ? 'In the tray' : 'Add to enquiry tray'; });
    const tray = basket(c, '.lines', {
      draw: line, price: () => 0,
      onChange(n) { counts.forEach((el) => { el.textContent = n; el.hidden = !n && el.classList.contains('n'); if (n && el.classList.contains('n')) again(el, 'pops'); }); c.$('[data-word]').textContent = n === 1 ? 'tool' : 'tools'; sheet.classList.toggle('is-none', !n); c.after(0, mark); },
    });
    c.press('[data-add]', (b) => { const id = b.dataset.add; tray.has(id) ? tray.set(id, 0) : tray.add(id); });
    c.$('.ask').removeAttribute('data-note');
    c.press('[data-tray], .ask', box.open);
    c.press('[data-send]', () => { sheet.classList.add('is-sent'); c.hold(false); });
    c.press('[data-again]', () => { sheet.classList.remove('is-sent'); LIST.forEach((t) => tray.has(t.id) && tray.set(t.id, 0)); box.shut(); });
    c.press('[data-compare-all]', () => c.note('Opens the compare view')); 
    c.on('.form input, .form textarea', 'input', () => c.hold(true)); // half filled in: do not take it away
    if (c.calm) { tray.add('f0', 1, true); tray.add('deskar', 1, true); box.open(); }
    c.demo(async (d) => { await d.tap('[data-add="deskar"]'); await d.wait(250); await d.tap('[data-add="f1"]'); await d.wait(250); await d.tap('[data-add="f2"]'); await d.wait(500); await d.tap('[data-tray]'); });
  },
};
