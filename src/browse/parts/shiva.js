// Shiva Opticals: the exact colour from page to tray, browsing by frame shape, and comparing.
import brown from '../../sites/img/shiva-prada-02v.webp';
import grey from '../../sites/img/shiva-prada-02v-grey.webp';
import zv from '../../sites/img/shiva-prada-18zv.webp';
import burberry from '../../sites/img/shiva-burberry-2431.webp';

const cartIcon = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 7h14l1 14H4L5 7Zm3 1V6a4 4 0 0 1 8 0v2"/></svg>';
export const colour = {
  html: `<div class="sh-photo" data-photo><img src="${brown}" alt="" data-a><img src="${grey}" alt="" data-b><b data-cap>Brown</b></div>
    <div class="sh-buy"><h4>Prada</h4><p>02V</p><strong>₹20,330.00</strong>
      <span class="sh-chip is-on" data-c="0"><img src="${brown}" alt="">Brown</span><span class="sh-chip" data-c="1"><img src="${grey}" alt="">Grey</span></div>
    <span class="sh-gold sh-add" data-add>Add frame to tray</span>
    <div class="sh-tray" data-tray><img src="${grey}" alt=""><p><b>Prada 02V</b><span data-t>Grey</span></p><strong>₹20,330.00</strong><i>${cartIcon}<b>1</b></i></div>`,
  ready(c) { c.p('[data-tray]', { y: 90 }); c.p('[data-b]', { x: 210 }); c.p('[data-a]', { x: 0 }); },
  async run(c) {
    await c.wait(0.3);
    await c.tap('[data-c="1"]', () => {
      c.$('[data-c="0"]').classList.remove('is-on'); c.$('[data-c="1"]').classList.add('is-on');
      c.p('[data-a]').to({ x: -210 }, 'stretch'); c.p('[data-b]').to({ x: 0 }, 'stretch'); c.p('[data-photo]').kick({ sx: 0.8 });
      c.say('[data-cap]', 'Grey');
    });
    await c.wait(0.75);
    await c.tap('[data-add]', () => c.p('[data-tray]').to({ y: 0 }, 'stretch'), { t: 0.55 });
    c.away(); await c.wait(0.35);
    for (const q of ['[data-cap]', '[data-c="1"]', '[data-t]']) { c.p(q).hit(1.5); await c.wait(0.2); }
    await c.wait(1.2);
  },
};

const line = {
  round: '<circle cx="43" cy="39" r="23"/><circle cx="117" cy="39" r="23"/><path d="M66 35c7-5 21-5 28 0M20 31l-9-4m129 4 9-4"/>',
  oval: '<ellipse cx="43" cy="40" rx="27" ry="20"/><ellipse cx="117" cy="40" rx="27" ry="20"/><path d="M70 36c5-4 15-4 20 0M16 32l-8-3m136 3 8-3"/>',
  rect: '<rect x="13" y="23" width="58" height="34" rx="9"/><rect x="89" y="23" width="58" height="34" rx="9"/><path d="M71 32c5-3 13-3 18 0M13 29l-7-2m141 2 7-2"/>',
  square: '<path d="M20 17h43c5 0 8 3 8 8l-3 29c-1 5-4 8-9 8H26c-5 0-8-3-9-8l-4-29c0-5 3-8 7-8Zm77 0h43c5 0 8 3 8 8l-5 29c-1 5-4 8-9 8h-32c-5 0-8-3-9-8l-4-29c0-5 3-8 8-8ZM71 28c5-4 13-4 18 0M14 24l-7-2m140 2 7-2"/>',
  aviator: '<path d="M14 25c4-7 42-9 51 0 8 9-3 37-16 39-13 1-33-18-35-31v-8Zm132 0c-4-7-42-9-51 0-8 9 3 37 16 39 13 1 33-18 35-31v-8ZM65 29c7-5 23-5 30 0M51 17h58M14 26l-7-2m139 2 7-2"/>',
  cat: '<path d="m12 20 9 31c3 11 30 15 40 3 7-8 11-21 8-26-7-9-31-4-57-8Zm136 0-9 31c-3 11-30 15-40 3-7-8-11-21-8-26 7-9 31-4 57-8ZM69 32c6-5 16-5 22 0M12 20l-5-3m141 3 5-3"/>',
};
const SHAPES = [['round', 'Round'], ['rect', 'Rectangle'], ['cat', 'Cat eye'], ['square', 'Square'], ['oval', 'Oval'], ['aviator', 'Aviator']];
const FOUND = { rect: [zv, 'Prada', '18ZV', '₹25,210.00', 'Rectangle · Acetate'], round: [brown, 'Prada', '02V', '₹20,330.00', 'Round · Combination'], cat: [burberry, 'Burberry', '2431', '₹18,690.00', 'Cat eye · Acetate'] };
export const shape = {
  html: `<h4 class="sh-title" data-title>Find your frame of mind.</h4>
    ${SHAPES.map(([id, n]) => `<span class="sh-shape" data-s="${id}"><svg viewBox="0 0 160 76" fill="none" stroke="currentColor" stroke-width="3.4">${line[id]}</svg><b>${n}</b></span>`).join('')}
    <div class="sh-found" data-found><div class="sh-white"><img alt="" data-img></div><p><b data-b></b><span data-m></span><strong data-p></strong><small data-k></small></p></div>`,
  ready(c) {
    const h = Math.min(74, (c.h - 58) / 2);
    SHAPES.forEach(([id], i) => c.p(`[data-s="${id}"]`, { x: 12 + (i % 3) * 114, y: 44 + Math.floor(i / 3) * (h + 8), sx: 1, sy: h / 74 }));
    c.p('[data-found]', { y: c.h + 20 });
  },
  async run(c) {
    const pick = (id, first) => {
      SHAPES.forEach(([s], i) => {
        const p = c.p(`[data-s="${s}"]`), on = s === id;
        c.$(`[data-s="${s}"]`).classList.toggle('is-on', on); c.$(`[data-s="${s}"]`).classList.add('is-row');
        // the six close up into one row; the chosen one keeps a little more room
        p.to({ x: 12 + i * 57 - 27, y: 12 - (74 - 74 * 0.46) / 2 + 2, sx: on ? 0.5 : 0.44, sy: on ? 0.56 : 0.44, o: on ? 1 : 0.75 }, first ? { response: 0.5 + i * 0.03, damp: 0.6 } : 'pop');
      });
      const [src, b, m, pr, k] = FOUND[id], f = c.p('[data-found]');
      const fill = () => { c.$('[data-img]').src = src; c.$('[data-b]').textContent = b; c.$('[data-m]').textContent = m; c.$('[data-p]').textContent = pr; c.$('[data-k]').textContent = k; };
      if (first) { fill(); c.p('[data-title]').to({ o: 0, y: -16 }, 'press'); f.to({ y: 0 }, 'stretch').kick({ sy: 2 }); } else { f.to({ sy: 0.02 }, 'press'); return c.wait(0.12).then(() => { fill(); f.to({ sy: 1 }, 'stretch'); }); }
      return null;
    };
    await c.wait(0.3);
    await c.tap('[data-s="rect"]', () => pick('rect', true), { soft: true }); await c.wait(1.1);
    await c.tap('[data-s="round"]', null, { soft: true }); await pick('round'); await c.wait(1);
    await c.tap('[data-s="cat"]', null, { soft: true }); await pick('cat');
    c.away(); await c.wait(1.3);
  },
};

const ROWS = [['54 mm', 'Lens', '56 mm', 1], ['17 mm', 'Bridge', '17 mm', 0], ['140 mm', 'Temple', '140 mm', 0], ['Cat eye', 'Shape', 'Rectangle', 1]];
export const compare = {
  min: 226,
  html: `<div class="sh-vs" data-l><div class="sh-white"><img src="${burberry}" alt=""></div><b>Burberry</b><span>2431</span></div>
    <div class="sh-vs is-r" data-r><div class="sh-white"><img src="${zv}" alt=""></div><b>Prada</b><span>18ZV</span></div>
    <ul class="sh-rows">${ROWS.map(([a, n, b, diff], i) => `<li data-row="${i}" class="${diff ? 'is-diff' : ''}"><b>${a}</b><span>${n}</span><b>${b}</b></li>`).join('')}</ul>`,
  ready(c) {  ROWS.forEach((_, i) => c.p(`[data-row="${i}"]`, { y: 26, sy: 0.4, o: 0 })); },
  async run(c) {
    const l = c.p('[data-l]'), r = c.p('[data-r]');
    l.to({ x: -34, r: -3 }, { response: 0.42, damp: 1 }); r.to({ x: 34, r: 3 }, { response: 0.42, damp: 1 }); await c.wait(0.4);
    l.to({ x: 0, r: 0 }, { response: 0.4, damp: 0.5 }).kick({ x: 420 }); r.to({ x: 0, r: 0 }, { response: 0.4, damp: 0.5 }).kick({ x: -420 });
    await c.wait(0.16); l.hit(-1); r.hit(-1); await c.wait(0.3);
    for (let i = 0; i < ROWS.length; i++) { c.p(`[data-row="${i}"]`).to({ y: 0, sy: 1, o: 1 }, 'pop'); await c.wait(0.13); }
    await c.wait(0.6);
    c.s.classList.add('is-told');
    for (const i of [0, 3]) { c.p(`[data-row="${i}"]`).hit(1.4); await c.wait(0.2); }
    await c.wait(1.9);
  },
};
