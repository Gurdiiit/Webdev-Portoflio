// Woodizm Studio: the bag that adds up, filter and sort, and 27 products carried over.
import coasters from '../../sites/img/woodizm-coasters.webp';
import table from './img/woodizm-table.webp';
import red from './img/woodizm-clock-red.webp';
import quill from './img/woodizm-clock-quill.webp';
import sea from './img/woodizm-clock-sea.webp';

const money = (n) => `₹${n.toLocaleString('en-IN')}`;
export const bag = {
  html: `<div class="wd-shot"><img src="${coasters}" alt=""></div><aside class="wd-bag" data-bag><h4>Your bag <small data-n>1</small></h4>
    <div class="wd-line"><img src="${coasters}" alt=""><p>Resin Wood Coaster, set of 4<small>₹3,800 each</small><span><i data-less>−</i><b data-q>1</b><i data-more>+</i></span></p></div>
    <p class="wd-sum">Subtotal<strong data-sum>₹3,800</strong></p><span class="wd-btn">Continue</span></aside>`,
  ready(c) { c.p('[data-bag]', { x: 240 }); },
  async run(c) {
    let q = 1;
    const put = (d) => { q += d; c.say('[data-q]', q); c.$('[data-n]').textContent = q; c.say('[data-sum]', money(3800 * q)); };
    c.p('[data-bag]').to({ x: 0 }, 'stretch'); await c.wait(0.6);
    await c.tap('[data-more]', () => put(1)); await c.wait(0.12);
    await c.tap('[data-more]', () => put(1), { t: 0.12 }); await c.wait(0.5);
    await c.tap('[data-less]', () => put(-1), { t: 0.35 });
    c.away(); await c.wait(1.6);
  },
};

const TILES = [['Tables', table], ['Clocks', red], ['Coasters', coasters], ['Clocks', quill], ['Clocks', sea]];
export const sort = {
  html: `<h4 class="wd-title">Find your <em>kind of character.</em></h4><div class="wd-tools"><span data-ex><small>Explore</small><b data-v>All</b></span><span data-ar><small>Arrange</small><b data-w>Price, low to high</b></span></div>
    ${TILES.map(([n, src], i) => `<figure class="wd-tile" data-t="${i}"><img src="${src}" alt=""><figcaption>${n}</figcaption></figure>`).join('')}`,
  ready(c) { TILES.forEach((_, i) => c.p(`[data-t="${i}"]`, { x: 14 + i * 86 })); },
  async run(c) {
    const S = 1.3, clocks = [1, 3, 4], put = (list) => list.forEach((i, k) => c.p(`[data-t="${i}"]`).to({ x: 14 + k * (78 * S + 13), s: S, o: 1 }, { response: 0.5 + k * 0.05, damp: 0.56 }));
    await c.wait(0.3);
    await c.tap('[data-ex]', () => { c.$('[data-ex]').classList.add('is-on'); c.say('[data-v]', 'Clocks'); for (const i of [0, 2]) c.p(`[data-t="${i}"]`).to({ sx: 0, sy: 0, o: 0 }, { response: 0.26, damp: 1 }); put(clocks); });
    await c.wait(0.9);
    await c.tap('[data-ar]', () => { c.$('[data-ar]').classList.add('is-on'); c.say('[data-w]', 'Price, high to low'); put([...clocks].reverse()); c.p('[data-t="3"]').hit(1); });
    c.away(); await c.wait(1.9);
  },
};

const PICS = [red, coasters, quill, table, sea], N = 27;
export const moved = {
  html: `<div class="wd-old"><b>Old store</b></div><div class="wd-new"><b>New store</b><strong data-n>0</strong></div>
    ${Array.from({ length: N }, (_, i) => `<i class="wd-item" data-i="${i}"><u></u><img src="${PICS[i % 5]}" alt=""></i>`).join('')}`,
  ready(c) {
    c.from = (i) => ({ x: 20 + (i % 3) * 32 + 4, y: 40 + Math.floor(i / 3) * Math.min(20, (c.h - 56) / 9) });
    c.to = (i) => { const g = Math.min(29.5, (c.h - 48) / 5 - 1) ; return { x: 146 + (i % 6) * 33.4, y: 40 + Math.floor(i / 6) * (g + 5) }; };
    for (let i = 0; i < N; i++) c.p(`[data-i="${i}"]`, { ...c.from(i), sx: 1, sy: 0.4, r: 0 });
  },
  async run(c) {
    await c.wait(0.4);
    for (let i = 0; i < N; i++) {
      const e = c.$(`[data-i="${i}"]`), t = c.to(i);
      c.p(e).to({ x: t.x, y: t.y, sx: 1, sy: 1 }, { response: 0.55, damp: 0.6 }).kick({ y: -160, r: (i % 2 ? 1 : -1) * 90 }).to({ r: 0 }, 'stretch');
      e.classList.add('is-new'); c.$('[data-n]').textContent = i + 1;
      await c.wait(i < 4 ? 0.12 : 0.045);
    }
    c.p('[data-n]').hit(1.6); await c.wait(2);
  },
};
