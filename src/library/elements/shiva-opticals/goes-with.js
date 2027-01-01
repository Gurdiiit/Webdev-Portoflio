// The frame in view, more from the same collection, and the frames looked at before. Opening one
// moves it into view, and the one that leaves goes to "Recently viewed", so nothing is lost.
import { css, html, pic } from '../../kit.js';
import store, { ic } from './_store.js';
import { SHELF } from './_home.js';

const cost = (f) => `₹${f.price.toLocaleString('en-IN')}`, by = (id) => SHELF.find((f) => f.id === id), KEEP = 2;
const small = (f) => html`<li data-id="${f.id}"><button data-open="${f.id}" aria-label="${f.brand} ${f.model}, ${f.colour}"><span class="tile"><img src="${pic(f.pic)}" alt=""></span><strong>${f.brand}</strong><small>${f.model}</small><b>${cost(f)}</b></button></li>`;
export default {
  store,
  css: css`
.w { position: absolute; inset: 26px 30px; display: grid; grid-template-columns: minmax(0, 1.04fr) minmax(0, 1fr); gap: 34px; max-width: 1270px; margin: 0 auto; }
.now { display: flex; flex-direction: column; min-height: 0; } .big { position: relative; z-index: 2; flex: 1; min-height: 0; border-radius: 28px; background: #fff; overflow: hidden; } .w :is(.big, .tile, .gh) img { position: absolute; inset: 0; width: 100%; height: 100%; padding: 5% 7% 3%; object-fit: contain; } .gh { position: absolute; z-index: 5; background: #fff; overflow: hidden; pointer-events: none; } .about { display: grid; grid-template-columns: 1fr auto; gap: 2px 20px; align-items: center; padding: 18px 4px 0; } .about h4 { font-size: 34px; } .about p { color: var(--muted); font-size: 14px; } .about > b { font-size: 16px; font-weight: 500; } .about .gold { grid-column: 2; grid-row: 1 / 4; }
.side { display: flex; flex-direction: column; justify-content: space-between; gap: 18px; min-width: 0; } .side h5 { font: 500 29px/1.05 var(--serif); letter-spacing: -.02em; } .side p { margin-top: 3px; color: var(--muted); font-size: 13.5px; } ul { position: relative; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; margin: 13px 0 0; padding: 0; list-style: none; } li { position: relative; min-width: 0; } li button { display: grid; width: 100%; text-align: left; }
.tile { position: relative; display: block; height: 118px; margin-bottom: 9px; border-radius: 18px; background: #fff; overflow: hidden; transition: box-shadow .25s; } .tile img { transition: transform .6s var(--e); } button:is(:hover, .is-over) .tile { box-shadow: 0 0 0 2px var(--gold); } button:is(:hover, .is-over) .tile img { transform: scale(1.07); } li strong { font-size: 14px; font-weight: 600; line-height: 1.3; } li small { color: var(--muted); font-size: 12px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; } li b { margin-top: 2px; font-size: 13.5px; font-weight: 500; }
.hole .tile { background: none; box-shadow: inset 0 0 0 1px var(--line); } .hole .tile::after { content: ''; position: absolute; left: 50%; top: 50%; width: 46px; height: 22px; translate: -50% -50%; opacity: .5; background: radial-gradient(circle at 11px 11px, #0000 9px, var(--ctl) 9.6px 10.6px, #0000 11px), radial-gradient(circle at 35px 11px, #0000 9px, var(--ctl) 9.6px 10.6px, #0000 11px); } .hole > div { display: grid; } .hole :is(strong, small, b) { color: #0000; background: linear-gradient(var(--line), var(--line)) 0 50% / 62% 9px no-repeat; } .hole small { background-size: 42% 8px; } .hole b { background-size: 32% 8px; }
@container stage (max-width: 749px) { .w { inset: 14px 14px 16px; display: flex; flex-direction: column; gap: 16px; } .now { flex: 1; } .big { border-radius: 22px; } .about { padding-top: 11px; gap: 0 12px; } .about h4 { font-size: 27px; } .about p { font-size: 12.5px; } .about > b { font-size: 15px; } .about .gold { height: 46px; padding: 0 18px; }
  .side { gap: 15px; } .side h5 { font-size: 24px; } .side p { font-size: 12.5px; } ul { gap: 10px; margin-top: 9px; } .tile { height: 84px; margin-bottom: 6px; border-radius: 14px; } li strong { font-size: 13px; } li small { font-size: 11px; } li b { font-size: 12.5px; margin-top: 1px; } }`,
  html: html`<section class="w"><article class="now" aria-live="polite"><div class="big"></div><div class="about"></div></article>
<div class="side"><section><h5>Another point of view.</h5><p>Explore more from the collection.</p><ul class="more"></ul></section><section><h5>Recently viewed</h5><p>The frames you looked at, ready for another look.</p><ul class="past"></ul></section></div></section>`,
  start(c) {
    const w = c.$('.w'), big = c.$('.big'), about = c.$('.about'), more = c.$('.more'), past = c.$('.past'), E = 'cubic-bezier(.16, 1, .3, 1)';
    const all = SHELF.filter((f) => !f.sold).map((f) => f.id);
    let now = all[0], seen = c.calm ? [all[1]] : [];
    const tiles = () => new Map([['big', big], ...c.$$('.side li[data-id]').map((li) => [li.dataset.id, li.querySelector('.tile')])].map(([k, el]) => [k, el.getBoundingClientRect()]));
    const draw = () => {
      const f = by(now);
      big.innerHTML = `<img src="${pic(f.pic)}" alt="${f.brand} ${f.model}">`;
      about.innerHTML = html`<h4 class="serif">${f.brand}</h4><p>${f.model}, ${f.colour.toLowerCase()}</p><b>${cost(f)}</b><button class="gold" data-note="Adds the frame to the tray">${ic.plus(17)}Add frame</button>`;
      more.innerHTML = all.filter((id) => id !== now && !seen.includes(id)).concat(seen.filter((id) => id !== now).reverse()).slice(0, 2).map((id) => small(by(id))).join('');
      const old = seen.slice(0, KEEP);
      past.innerHTML = old.map((id) => small(by(id))).join('') + '<li class="hole" aria-hidden="true"><div><span class="tile"></span><strong>.</strong><small>.</small><b>.</b></div></li>'.repeat(KEEP - old.length);
    };
    // a tile that was somewhere else a moment ago comes from there, as a copy that grows or shrinks
    // without pulling the frame out of shape
    const move = (el, from, k = 0) => {
      if (!from) { el.parentElement.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 520, delay: 90 + k * 60, easing: E, fill: 'backwards' }); return; }
      const o = w.getBoundingClientRect(), to = el.getBoundingClientRect(), box = (r) => ({ left: `${r.left - o.left}px`, top: `${r.top - o.top}px`, width: `${r.width}px`, height: `${r.height}px`, borderRadius: r.width > 340 ? '28px' : '18px' });
      if (Math.abs(from.left - to.left) + Math.abs(from.top - to.top) < 2) return;
      const g = document.createElement('span'); g.className = 'gh'; g.append(el.querySelector('img').cloneNode()); w.append(g); el.style.visibility = 'hidden';
      g.animate([box(from), box(to)], { duration: 680, easing: E, fill: 'forwards' }).onfinish = () => { g.remove(); el.style.visibility = ''; };
    };
    const open = (id) => {
      if (id === now) return;
      const was = tiles(), left = now; c.$$('.gh').forEach((g) => g.remove()); big.style.visibility = ''; seen = [left, ...seen.filter((x) => x !== id && x !== left)].slice(0, KEEP); now = id; draw();
      if (c.calm) return;
      move(big, was.get(id)); about.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 480, easing: E });
      c.$$('.past li[data-id]').forEach((li, k) => move(li.querySelector('.tile'), li.dataset.id === left ? was.get('big') : was.get(li.dataset.id), k));
      c.$$('.more li[data-id]').forEach((li, k) => move(li.querySelector('.tile'), was.get(li.dataset.id), k));
    };
    c.press('[data-open]', (b) => open(b.dataset.open));
    draw();
    c.demo(async (d) => { await d.wait(900); await d.tap('.more li:nth-child(2) button'); await d.wait(1500); await d.tap('.more li:nth-child(1) button'); await d.wait(1600); await d.tap('.past li:nth-child(2) button'); });
  },
};
