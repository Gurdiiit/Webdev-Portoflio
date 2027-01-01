// Up to four frames side by side. Compare on a card drops the picture into the dock; the dock
// opens them next to each other, with the same measurement on the same line.
import { again, clamp, css, enter, html, pic } from '../../kit.js';
import store, { ic } from './_store.js';
import { adds, card, cardCss } from './_card.js';
import { dock, dockCss } from './_dock.js';
import { SHELF } from './_home.js';

const MOST = 4, tick = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>';
const ROWS = [['Price', (f) => `₹${f.price.toLocaleString('en-IN')}`], ['Lens width', (f) => `${f.mm[0]} mm`], ['Bridge', (f) => `${f.mm[1]} mm`], ['Temple', (f) => `${f.mm[2]} mm`], ['Colour', (f) => f.colour], ['Material', () => 'Acetate'], ['Shape', (f) => f.shape], ['Category', () => 'Optical']];
const column = (f) => html`<article class="col" data-col="${f.id}"><img src="${pic(f.pic)}" alt=""><h5>${f.brand}</h5><p>${f.model}</p><dl>${ROWS.map(([t, get]) => `<div><dt>${t}</dt><dd>${get(f)}</dd></div>`).join('')}</dl><div class="acts"><a href="#" data-note="Opens the frame">View frame</a><button data-drop="${f.id}" aria-label="Remove ${f.brand} ${f.model}">Remove</button></div></article>`;
export default {
  store,
  css: cardCss + dockCss + css`
.wall { position: absolute; inset: 0; display: grid; grid-template-columns: repeat(5, 1fr); gap: 14px; padding: 22px 22px 0; align-content: start; } .card { height: 480px; } .card:nth-child(6) { display: none; } .pic { height: 222px; } .pic img { padding: 30px 20px 0; } .card:has([data-compare][aria-pressed='true']) { border-color: var(--gold); } .cmp { min-width: 104px; justify-content: center; }
.fly { position: absolute; z-index: 25; left: 0; top: 0; width: 120px; height: 72px; border-radius: 14px; background: #fff; object-fit: contain; padding: 8px; box-shadow: 0 10px 24px #0006; pointer-events: none; }
.scrim { position: absolute; z-index: 30; inset: 0; background: #04100fb0; opacity: 0; visibility: hidden; }
.cmpd { position: absolute; z-index: 31; inset: 12px 0; width: min(1060px, 100cqw - 24px); margin: auto; display: flex; flex-direction: column; border: 1px solid var(--ctl); border-radius: 30px; background: var(--surface); box-shadow: var(--hi), 0 30px 70px #0008; overflow: hidden; transform-origin: 0 100%; visibility: hidden; }
.cmpd header { display: flex; align-items: center; gap: 22px; padding: 18px 18px 12px 28px; } .cmpd h4 { font-size: 34px; } .cmpd header p { flex: 1; color: var(--muted); font-size: 13px; } .shut { display: grid; place-items: center; width: 44px; height: 44px; border-radius: 14px; } .shut:is(:hover, .is-over) { background: #ffffff14; }
.cols { position: relative; flex: 1; overflow: hidden; margin: 0 28px; } .track { position: absolute; inset: 0; } .col { position: absolute; left: 0; top: 0; padding: 12px; border: 1px solid var(--line); border-radius: 20px; background: color-mix(in srgb, var(--bg) 42%, var(--surface)); will-change: transform; }
.col img { width: 100%; height: 102px; padding: 10px; border-radius: 12px; background: #fff; object-fit: contain; } .col h5 { margin-top: 12px; font-size: 16px; font-weight: 600; line-height: 1.25; } .col > p { color: var(--muted); font-size: 12.5px; }
.col dl { display: block; margin: 10px 0 0; padding: 0; border: 0; } .col dl div { display: flex; justify-content: space-between; gap: 10px; padding: 8px 0 7px; border-top: 1px solid var(--line); } .col dl div + div { padding-left: 0; border-left: 0; } .col dt { color: var(--muted); font-size: 12.5px; line-height: 1.5; } .col dd { font-size: 13.5px; font-weight: 500; line-height: 1.4; font-variant-numeric: tabular-nums; text-align: right; }
.acts { display: flex; justify-content: space-between; align-items: center; margin: 2px -4px -4px; border-top: 1px solid var(--line); font-size: 13px; font-weight: 500; } .acts > * { min-height: 44px; padding: 0 4px; line-height: 44px; } .acts a { text-decoration: underline; text-underline-offset: 4px; } .acts button { color: var(--muted); }
.cmpd footer { display: flex; align-items: center; justify-content: center; gap: 14px; height: 24px; flex: none; font-size: 13px; font-variant-numeric: tabular-nums; } .turn { display: none; place-items: center; width: 44px; height: 44px; border-radius: 50%; box-shadow: inset 0 0 0 1px var(--ctl); } .turn[data-by='-1'] .i { transform: scaleX(-1); } .turn[aria-disabled='true'] { opacity: .35; } footer span { display: none; }
.none { position: absolute; inset: 0; margin: auto; width: 30ch; height: fit-content; text-align: center; color: var(--muted); font-size: 16px; opacity: 0; visibility: hidden; transition: opacity .3s .15s; } .is-none .none { opacity: 1; visibility: visible; }
@container stage (min-width: 750px) and (max-width: 900px) { .wall { grid-template-columns: repeat(4, minmax(0, 1fr)); } .card:nth-child(5) { display: none; } .card dl div + div { padding-left: 7px; } .card dt { font-size: 11px; } .card dd i { display: none; } }
@container stage (max-width: 749px) {
  .wall { grid-template-columns: 1fr 1fr; gap: 8px; padding: 12px 10px 0; } .card { height: 396px; } .card:nth-child(6) { display: flex; } .pic { height: 118px; } .pic img { padding: 34px 6px 0; } .pic small, .card dd i { display: none; } .pic em { left: 8px; top: 9px; bottom: auto; } .cmp { min-width: 0; height: 34px; padding: 0 9px; font-size: 0; gap: 0; } .info { padding: 11px 10px 10px; font-size: 12px; } .card dl div + div { padding-left: 6px; } .card dt { font-size: 10.5px; } .card dd { font-size: 12.5px; } .cost b { font-size: 15px; } .add { font-size: 13px; }
  .cmpd { inset: 8px 0; width: calc(100cqw - 16px); border-radius: 24px; } .cmpd header { padding: 12px 8px 8px 18px; gap: 8px; } .cmpd h4 { flex: 1; font-size: 28px; } .cmpd header p { display: none; } .cols { margin: 0 10px; } .col { padding: 9px; border-radius: 16px; } .col img { height: 76px; } .col h5 { margin-top: 9px; font-size: 15px; } .col > p { font-size: 11.5px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .col dl { margin-top: 7px; } .col dl div { display: block; padding: 6px 0 5px; } .col dt { font-size: 11px; line-height: 1.35; } .col dd { text-align: left; line-height: 1.35; } .acts { margin: 0; font-size: 12.5px; } .acts > * { padding: 0; } .cmpd footer { height: 60px; } .many .turn { display: grid; } .many footer span { display: inline; }
}`,
  html: html`<div class="wall">${SHELF.map(card).join('')}</div>${dock}<div class="scrim" data-shut></div>
<div class="cmpd is-none" role="dialog" aria-label="Compare frames" inert><header><h4 class="serif">A closer comparison.</h4><p>Up to four frames, with the same measurement on the same line.</p><button class="shut" aria-label="Close" data-shut>${ic.close()}</button></header>
<div class="cols"><div class="track"></div><p class="none">Press compare on up to four frames.</p></div><footer><button class="turn" aria-label="Back" data-by="-1">${ic.arrow(18)}</button><span></span><button class="turn" aria-label="On" data-by="1">${ic.arrow(18)}</button></footer></div>`,
  start(c) {
    const box = c.$('.cmpd'), veil = c.$('.scrim'), track = c.$('.track'), cols = c.$('.cols'), here = c.$('[data-compare-all]'), count = c.$('[data-compared]');
    let picked = [], at = 0, x = 0, slide = null, up = false, t = 0, move = null;
    const per = () => (c.narrow ? 2 : MOST), pages = () => Math.max(1, Math.ceil(picked.length / per()));
    const frame = (id) => SHELF.find((f) => f.id === id), button = (id) => c.$(`[data-id="${id}"] [data-compare]`);
    // every column glides to its place, so taking one out closes the gap in front of your eyes
    const lay = (quick) => {
      const w = cols.offsetWidth, gap = c.narrow ? 8 : 14, one = (w - gap * (per() - 1)) / per();
      picked.forEach((id, i) => {
        const el = c.$(`[data-col="${id}"]`), to = Math.floor(i / per()) * (w + gap) + (i % per()) * (one + gap), from = el._x ?? to;
        el.style.width = `${one}px`; el._stop?.(); el._x = to;
        const put = (v) => { el._x = v; el.style.transform = `translate3d(${v.toFixed(1)}px,0,0)`; };
        if (quick || from === to) put(to); else el._stop = c.glide('travel', from, to, put);
      });
      at = Math.min(at, pages() - 1); go(at, quick);
      box.classList.toggle('many', pages() > 1); box.classList.toggle('is-none', !picked.length);
    };
    const go = (n, quick) => {
      at = clamp(n, 0, pages() - 1); const to = at * (cols.offsetWidth + (c.narrow ? 8 : 14)), put = (v) => { x = v; track.style.transform = `translate3d(${(-v).toFixed(1)}px,0,0)`; };
      slide?.(); slide = null; if (quick) put(to); else slide = c.glide('land', x, to, put);
      c.$('footer span').textContent = `${at + 1} / ${pages()}`; c.$$('.turn').forEach((b) => b.setAttribute('aria-disabled', b.dataset.by < 0 ? at === 0 : at === pages() - 1));
    };
    const tell = (id, on) => { const b = button(id); b.setAttribute('aria-pressed', on); b.innerHTML = `${on ? tick : ic.compare(17)}Compare`; count.textContent = picked.length; again(count, 'pops'); };
    const drop = (id) => {
      picked = picked.filter((p) => p !== id); tell(id, false);
      const el = c.$(`[data-col="${id}"]`); el.animate([{ opacity: 1, scale: '1' }, { opacity: 0, scale: '.94' }], { duration: c.calm ? 1 : 180, easing: 'ease-out' }).finished.then(() => { el.remove(); }, () => {});
      el.removeAttribute('data-col'); lay();
    };
    const fly = (id) => {
      if (c.calm) return;
      const from = button(id).closest('.pic').querySelector('img').getBoundingClientRect(), to = here.getBoundingClientRect(), o = c.host.getBoundingClientRect(), img = Object.assign(document.createElement('img'), { src: pic(frame(id).pic), alt: '', className: 'fly' });
      c.$('.all').append(img);
      const a = { x: from.left - o.left + from.width / 2 - 60, y: from.top - o.top + from.height / 2 - 30 }, b = { x: to.left - o.left + to.width / 2 - 60, y: to.top - o.top + to.height / 2 - 40 };
      c.glide([0.62, 0], 0, 1, (k) => { img.style.transform = `translate3d(${(a.x + (b.x - a.x) * k).toFixed(1)}px, ${(a.y + (b.y - a.y) * k - Math.sin(Math.PI * clamp(k)) * 46).toFixed(1)}px, 0) scale(${(1.25 - 1.05 * k).toFixed(3)}) rotate(${(-16 * k).toFixed(1)}deg)`; img.style.opacity = k > 0.9 ? (1 - k) * 10 : 1; }, () => img.remove());
    };
    const put = (k) => { t = k; const e = clamp(k); box.style.visibility = veil.style.visibility = e > 0.01 ? 'visible' : 'hidden'; veil.style.opacity = e.toFixed(3); box.style.opacity = clamp(e * 2.2).toFixed(3); box.style.transform = e >= 1 ? 'none' : `translate3d(0, ${((1 - k) * 46).toFixed(1)}px, 0) scale(${(0.9 + 0.1 * k).toFixed(4)})`; };
    const open = () => { if (up) return; up = true; box.removeAttribute('inert'); at = 0; lay(true); move?.(); move = c.glide('land', t, 1, put); if (!c.calm) enter(c.$$('.col'), { step: 70, y: 34, wait: 60 }); c.hold(); };
    const shut = () => { if (!up) return; up = false; const inside = box.contains(c.root.activeElement); box.toggleAttribute('inert', true); move?.(); move = c.glide('tap', t, 0, put); if (inside) here.focus({ preventScroll: true }); c.hold(false); };
    c.press('[data-compare]', (b) => {
      const { id } = b.closest('.card').dataset;
      if (picked.includes(id)) { drop(id); return; }
      if (picked.length === MOST) { c.note('Up to four frames. Take one out to add another'); return; }
      picked.push(id); track.insertAdjacentHTML('beforeend', column(frame(id))); fly(id); c.after(c.calm ? 0 : 420, () => tell(id, true)); b.setAttribute('aria-pressed', true); lay(true);
    });
    adds(c, () => { const b = c.$('[data-count]'); b.textContent = +b.textContent + 1; again(b, 'pops'); });
    c.press('[data-compare-all]', open); c.press('[data-shut]', shut); c.press('[data-drop]', (b) => { drop(b.dataset.drop); c.$('.shut').focus({ preventScroll: true }); }); c.press('.turn', (b) => go(at + +b.dataset.by));
    c.press('[data-turn]', () => c.$('.all').classList.toggle('is-day')); c.press('[data-cart]', () => c.note('Opens the tray')); c.press('[data-top]', () => c.note('Goes back to the top'));
    c.on(c.root, 'keydown', (e) => { if (e.key === 'Escape') shut(); });
    let from = 0; c.drag(cols, { start(e) { if (pages() < 2 || e.target.closest('button, a')) return false; slide?.(); from = x; }, move(m) { x = from - m.x; track.style.transform = `translate3d(${(-x).toFixed(1)}px,0,0)`; }, end(m) { if (m.moved) go(at + (Math.abs(m.vx) > 0.3 || Math.abs(m.x) > 90 ? -Math.sign(m.x) : 0)); } });
    c.size(() => lay(true)); put(0);
    if (c.calm) { SHELF.slice(0, 4).forEach((f) => button(f.id).click()); open(); }
    c.demo(async (d) => { for (const f of SHELF.slice(0, 4)) { await d.tap(button(f.id)); await d.wait(320); } await d.wait(300); await d.tap(here); await d.wait(2600); });
  },
};
