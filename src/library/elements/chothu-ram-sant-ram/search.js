// By name, by family or by product code. The code is matched however it is typed: with
// dashes, with spaces or with neither.
import { css, html, pic } from '../../kit.js';
import store, { ic } from './_store.js';
import { FAMILIES } from './_home.js';
import { TOOL } from './_tool.js';

const flat = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
const ROWS = [{ t: TOOL.name, s: TOOL.sku, pic: 'crsr-deskar', also: 'drilling insert' }, ...FAMILIES.map((f) => ({ t: f, s: 'Product family' })), { t: 'DESKAR', s: 'Brand' }];
export default {
  store,
  css: css`
.wrap { position: absolute; inset: 0; padding: 26px 24px; } h4 { margin: 6px 0 18px; font-size: 34px; font-weight: 600; letter-spacing: -.03em; line-height: 1.05; }
.box { border-radius: 18px; overflow: hidden; } .f { position: relative; display: block; } .f .i { position: absolute; left: 18px; top: 19px; color: var(--soft); } input { width: 100%; height: 58px; padding: 0 18px 0 50px; border: 0; background: #0f141666; font-size: 16px; outline: none; -webkit-appearance: none; } input::placeholder { color: var(--soft); }
.rows { position: relative; height: 236px; border-top: 1px solid var(--rim); overflow: hidden; } .rows a { position: absolute; left: 0; right: 0; top: 0; display: grid; grid-template-columns: 1fr auto; align-items: center; gap: 12px; height: 59px; padding: 0 18px; border-bottom: 1px solid var(--rim); transition: transform .4s var(--e), opacity .2s, background-color .2s; } .rows a:is(:hover, .is-over) { background: #ffffff0f; } .rows b { display: block; font-size: 14.5px; font-weight: 600; line-height: 1.3; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; } .rows small { display: block; color: var(--soft); font-size: 11.5px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; } .rows span { min-width: 0; } .rows img { width: 42px; height: 42px; border-radius: 8px; object-fit: cover; background: #fff; } .rows i { color: var(--red); } mark { background: #f17c7133; color: #ffc9c3; border-radius: 3px; }
.none { position: absolute; left: 18px; right: 18px; top: 18px; color: var(--soft); opacity: 0; visibility: hidden; transition: opacity .2s; pointer-events: none; } .is-none .none { opacity: 1; visibility: visible; }`,
  html: html`<div class="wrap"><p class="eye">Specification first</p><h4>Find the exact tool.</h4><div class="box glass"><label class="f"><span class="sr">Search tools or SKU</span>${ic.search(20)}<input type="search" placeholder="Search tools / SKU" autocomplete="off" spellcheck="false"></label>
<div class="rows">${ROWS.map((r) => `<a href="#"><span><b>${r.t}</b><small>${r.s}</small></span>${r.pic ? `<img src="${pic(r.pic)}" alt="">` : '<i>↗</i>'}</a>`).join('')}<p class="none">Nothing listed by that name. Send us the size and we’ll look for it.</p></div></div></div>`,
  start(c) {
    const q = c.$('input'), rows = c.$$('.rows a'), box = c.$('.rows');
    // marks the letters that matched, stepping over the dashes and spaces between them
    const mark = (text, s) => {
      const at = [...text].map((ch, i) => [ch.toLowerCase(), i]).filter(([ch]) => /[a-z0-9]/.test(ch));
      const from = at.map(([ch]) => ch).join('').indexOf(s);
      if (!s || from < 0) return text;
      const a = at[from][1], b = at[from + s.length - 1][1] + 1;
      return `${text.slice(0, a)}<mark>${text.slice(a, b)}</mark>${text.slice(b)}`;
    };
    const look = () => {
      const s = flat(q.value);
      let n = 0;
      rows.forEach((el, i) => {
        const r = ROWS[i], on = !s || [r.t, r.s, r.also].some((x) => x && flat(x).includes(s));
        el.style.opacity = +on; el.toggleAttribute('inert', !on);
        if (on) el.style.transform = `translateY(${59 * n++}px)`;
        el.querySelector('b').innerHTML = mark(r.t, s); el.querySelector('small').innerHTML = mark(r.s, s);
      });
      box.classList.toggle('is-none', !n);
    };
    c.on(q, 'input', look);
    look();
    c.demo(async (d) => { await d.type(q, 'spmg 0602', 130); await d.wait(1700); q.value = ''; look(); });
  },
};
