// A pane of the store's glass with the frame, the colour picked and the price. It comes up when
// the button on the page has gone, and picks up a change of colour on the way.
import { again, counter, css, html, pic, says, spot } from '../../kit.js';
import store, { ic } from './_store.js';
import { header, headerCss } from './_header.js';
import { COLOURS, COST, price, productCss, rows, top } from './_product.js';

export default {
  store,
  css: headerCss + productCss + css`
.page { padding: 112px 0 190px; } .island { top: 14px; }
.bar { position: absolute; z-index: 11; left: 50%; bottom: 14px; width: min(760px, 100cqw - 32px); display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; gap: 16px; padding: 10px 10px 10px 12px; border-radius: 24px; background: linear-gradient(120deg, #27494bf5, #122c2ef7); transform: translate(-50%, 130%); visibility: hidden; transition: transform .5s var(--e), visibility 0s .5s; } .bar.on { transform: translate(-50%, 0); visibility: visible; transition-delay: 0s; }
.bar img { width: 78px; height: 54px; padding: 4px; border-radius: 13px; background: #fff; object-fit: contain; } .bar p { display: flex; align-items: baseline; gap: 8px; white-space: nowrap; } .bar p:nth-child(2) { color: var(--muted); font-size: 12.5px; } .bar b { font-weight: 600; } .bar small { color: var(--muted); font-size: 11.5px; } .bar .t { font-size: 15.5px; } .bar .gold { height: 54px; padding: 0 24px; border-radius: 17px; }
@container stage (max-width: 749px) { .page { padding-top: 96px; } .island { top: 8px; } .bar { bottom: 8px; width: calc(100cqw - 16px); grid-template-columns: minmax(0, 1fr) auto; gap: 8px; padding-left: 15px; border-radius: 21px; } .bar img { display: none; } .bar .gold { padding: 0 16px; } } @container stage (max-width: 345px) { .fo { display: none; } }`,
  html: html`<div class="page">${top}${rows}</div>${header()}
<div class="bar glass" inert><img src="${pic(COLOURS[0].pics[0])}" alt=""><div><p class="t"><b>Prada</b> 02V</p><p data-word>${COLOURS[0].name}</p><p><b data-sum>${price(COST)}</b><small><span class="fo">Frame only </span>× <span data-n>1</span></small></p></div><button class="gold" data-buy><b>Add frame</b>${ic.bag(19)}</button></div>`,
  start(c) {
    const bar = c.$('.bar'), page = c.$('.page'), row = c.$('.buy'), count = c.$('[data-count]'), view = c.$('[data-view]');
    let edge = 0, held = 0, at = 0;
    c.$('.all').classList.add('is-compact');
    const n = counter(c, { price: COST, write: price });
    c.size(() => { edge = spot(row, page).foot - 90; page.style.minHeight = `${edge / 0.42 + c.host.offsetHeight}px`; });
    const way = c.pass('.page', (y) => { const on = y > edge; if (on !== bar.classList.contains('on')) { bar.classList.toggle('on', on); bar.toggleAttribute('inert', !on); } }, () => edge / 0.42);
    const show = (k) => { view.src = pic(COLOURS[at].pics[k] ?? COLOURS[at].pics[0]); view.animate([{ opacity: 0, transform: 'translateX(18px)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.16,1,.3,1)' }); c.$$('.thumb').forEach((t, i) => t.setAttribute('aria-pressed', i === k)); };
    c.press('[data-colour]', (b) => {
      at = +b.dataset.colour;
      c.$$('.chip').forEach((x, i) => x.setAttribute('aria-pressed', i === at));
      c.$$('.thumb').forEach((t, i) => { const p = COLOURS[at].pics[i]; t.hidden = !p; if (p) t.firstChild.src = pic(p); });
      c.$('.bar img').src = pic(COLOURS[at].pics[0]); c.$('[data-word]').textContent = COLOURS[at].name; again(c.$('[data-word]'), 'pops'); show(0);
    });
    c.press('[data-thumb]', (b) => show(+b.dataset.thumb));
    c.press('[data-buy]', (b) => { count.textContent = held += n.n; again(count, 'pops'); says(c, b, 'In your tray'); });
    c.press('[data-cart]', () => c.note('Opens the tray')); c.press('[data-menu], [data-nav]', () => c.note('Opens the menu'));
    c.demo(async (d) => { if (way.y < edge) { way.to(edge * 1.12); await d.wait(1100); } });
  },
};
