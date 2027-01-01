// All 80 dishes set as one page of type. A heading or a family takes the others away, and what is
// left glides together and grows until it fills the page. Every choice says how many it leaves.
import { css, html } from '../../kit.js';
import { FAMILIES, HEADINGS, MENU } from './_dishes.js';
import store, { ic } from './_store.js';

const has = (dish, word) => dish.toLowerCase().includes(word.toLowerCase());
const ROWS = HEADINGS.flatMap((h) => [{ h, head: true }, ...MENU.filter((m) => m[1] === h).map(([d]) => ({ h, d }))]);
const noted = (d) => d.replace(/ \((.+)\)$/, ' <small>$1</small>');
const inked = (d) => { const f = FAMILIES.find((x) => has(d, x)), at = f ? d.toLowerCase().indexOf(f.toLowerCase()) : -1; return f ? `${d.slice(0, at)}<mark data-f="${f}">${d.slice(at, at + f.length)}</mark>${d.slice(at + f.length)}` : noted(d); };
export default {
  store,
  css: css`
.all { display: grid; grid-template: auto auto auto minmax(0, 1fr) / minmax(0, 1fr); padding: 34px 44px 0; } .top { display: flex; align-items: end; justify-content: space-between; gap: 30px; } h4 { font-size: 46px; } h4 em { white-space: nowrap; }
.q { position: relative; display: block; flex: none; width: 330px; } .q svg { position: absolute; left: 15px; top: 14px; color: var(--muted); } .q input { width: 100%; height: 46px; padding: 0 16px 0 43px; border: 1px solid var(--field); border-radius: 9px; background: #fdfdfc80; font-size: 16px; outline: none; -webkit-appearance: none; transition: box-shadow .25s, border-color .25s; } .q input:focus { border-color: var(--red); box-shadow: 0 0 0 3px #7b1c1326; } .q input::placeholder { color: #5b605c; opacity: 1; } .q input::-webkit-search-cancel-button { display: none; }
.rail { display: flex; gap: 6px; } .rail button { flex: none; display: flex; align-items: center; gap: 6px; min-height: 44px; padding: 0 13px; border: 1px solid var(--line); border-radius: 23px; background: #fdfdfcb0; font-size: 13.5px; white-space: nowrap; transition: background-color .25s, border-color .25s, color .25s, opacity .25s; } .rail b { font-weight: 400; font-size: 12px; color: var(--muted); font-variant-numeric: tabular-nums; transition: color .25s; } .rail button:is(:hover, .is-over) { border-color: var(--leaf); } .rail [aria-pressed='true'] { background: var(--leaf); border-color: var(--leaf); color: #f7f5eb; } .rail [aria-pressed='true'] b { color: #d3dcc0; } .rail [disabled] { opacity: .42; border-color: var(--line) !important; }
.heads { margin: 20px 0 9px; } .line { display: flex; justify-content: space-between; align-items: center; padding-bottom: 18px; border-bottom: 1px solid var(--line); } .fams { align-items: center; } .fams > span { margin-right: 7px; font: italic 400 21px/1 var(--serif); color: var(--red); } .fams [aria-pressed='true'] { background: var(--red); border-color: var(--red); } .fams [aria-pressed='true'] b { color: #f0cfc8; } .sum { display: flex; align-items: center; color: var(--muted); font-size: 13px; white-space: nowrap; } .clr { min-height: 44px; margin-right: -12px; padding: 0 12px; text-decoration: underline; text-underline-offset: 3px; visibility: hidden; } .is-set .clr { visibility: visible; }
.page { position: relative; margin-top: 20px; } .page li { position: absolute; left: 0; top: 0; width: max-content; max-width: 100%; transform-origin: 0 0; font: 500 calc(var(--f) * 1px)/1.06 var(--serif); letter-spacing: -.012em; } .page.sizing li { max-width: none; } .page small { font-size: .62em; font-style: italic; color: var(--muted); } .page li.hd { font: 600 calc(var(--hf) * 1px)/1 'DM Sans', system-ui, sans-serif; letter-spacing: .1em; text-transform: uppercase; color: var(--red); } .page li.off { visibility: hidden; } mark { color: inherit; background: linear-gradient(var(--red), var(--red)) 0 98% / 0 .055em no-repeat; transition: background-size .15s, color .3s; } .fam mark { color: var(--red); background-size: 100% .055em; transition: background-size .6s .35s var(--e), color .3s; } .is-long .page { -webkit-mask: linear-gradient(#000 76%, transparent); mask: linear-gradient(#000 76%, transparent); } .none { position: absolute; left: 0; top: 4px; max-width: 30ch; font: 400 27px/1.15 var(--serif); opacity: 0; visibility: hidden; transition: opacity .25s; } .is-none .none { opacity: 1; visibility: visible; }
@container stage (max-width: 1385px) { .rail { gap: 5px; } .rail button { padding: 0 10px; font-size: 12.5px; } }
@container stage (max-width: 1225px) { .rail { overflow-x: auto; overscroll-behavior-x: contain; scrollbar-width: none; } .rail::-webkit-scrollbar { display: none; } .heads { margin-inline: -44px; padding-inline: 44px; } }
@container stage (min-width: 750px) and (max-width: 1000px) { .all { padding-top: 26px; } h4 { font-size: 42px; } .q { width: 300px; } .heads { margin-block: 16px 8px; } .line { padding-bottom: 14px; } .page { margin-top: 16px; } }
@container stage (max-width: 749px) { .all { padding: 22px 18px 0; } .top { display: block; } h4 { font-size: 34px; } h4 em { display: block; } .q { width: 100%; margin-top: 14px; } .rail { margin-inline: -18px; padding-inline: 18px; } .rail button { padding: 0 14px; font-size: 13.5px; } .heads { margin-block: 12px 8px; } .line { display: block; padding: 0; } .fams > span { display: none; } .sum { justify-content: space-between; min-height: 44px; } .page { margin-top: 12px; } }`,
  html: () => html`<div class="top"><h4 class="serif">Find your favourites. <em>Or follow a new flavour.</em></h4><label class="q"><span class="sr">Search all dishes</span>${ic.search()}<input type="search" placeholder="Try dosa, podi or coffee…" autocomplete="off" spellcheck="false"></label></div>
<div class="rail heads" role="group" aria-label="Part of the menu"><button aria-pressed="true" data-h="">All<b></b></button>${HEADINGS.map((h) => `<button aria-pressed="false" data-h="${h}">${h}<b></b></button>`).join('')}</div>
<div class="line"><div class="rail fams" role="group" aria-label="Family"><span aria-hidden="true">Follow</span>${FAMILIES.map((f) => `<button aria-pressed="false" data-fam="${f}">${f}<b></b></button>`).join('')}</div><div class="sum"><p class="got" role="status"></p><button class="clr">Clear</button></div></div>
<div class="page"><ul>${ROWS.map((r) => (r.head ? `<li class="hd">${r.h}</li>` : `<li>${inked(r.d)}</li>`)).join('')}</ul><p class="none">No dishes match those choices. Try a shorter search.</p></div>`,
  start(c) {
    const box = c.$('.top').parentElement, page = c.$('.page'), all = c.$$('.page li'), q = c.$('input'), heads = c.$$('.heads button'), fams = c.$$('.fams [data-fam]'), got = c.$('.got');
    let head = '', fam = '', size = null, was = [], f0 = 20;
    const fits = (r, h = head, f = fam) => (!h || r.h === h) && (!f || has(r.d, f)) && q.value.toLowerCase().split(/\s+/).every((w) => has(`${r.d} ${r.h}`, w.replace(/s$/, '')));
    const many = (h, f) => ROWS.filter((r) => r.d && fits(r, h, f)).length;
    const small = (f) => Math.max(c.narrow ? 9.5 : 10.5, Math.min(13, f * 0.42));
    // every name is measured once at 100 px; from then on a page is only arithmetic
    const measure = () => { page.classList.add('sizing'); page.style.setProperty('--f', 100); page.style.setProperty('--hf', 100); size = all.map((li) => li.offsetWidth / 100); page.classList.remove('sizing'); };
    const set = (list, f, w) => {
      const line = f * 1.34, at = []; let x = 0, y = 0;
      list.forEach((i, k) => {
        const r = ROWS[i], own = size[i] * (r.head ? small(f) : f), next = ROWS[list[k + 1]];
        // a heading never stands alone at the end of a line
        const need = r.head && next ? own + f * 0.55 + Math.min(size[list[k + 1]] * f, w * 0.6) : own;
        if (x && x + need > w) { x = 0; y += line; }
        at[i] = [x, y + (r.head ? f * 0.6 - small(f) * 0.36 : 0)]; x += own + (r.head ? f * 0.55 : f * 0.95);
        if (own > w) { y += f * 1.06 * Math.ceil(own / w + 0.15) + f * 0.28; x = 0; }
      });
      return [at, x ? y + line : y];
    };
    const lay = (jump) => {
      if (!size) measure();
      const w = page.clientWidth, h = page.clientHeight - 20, dishes = ROWS.map((r, i) => i).filter((i) => ROWS[i].d && fits(ROWS[i])), kinds = new Set(dishes.map((i) => ROWS[i].h));
      const list = ROWS.map((r, i) => i).filter((i) => (ROWS[i].head ? kinds.has(ROWS[i].h) && !head : dishes.includes(i)));
      let lo = c.narrow ? 19 : 17, hi = c.narrow ? 44 : 100;
      if (set(list, lo, w)[1] < h) for (let k = 0; k < 14; k++) { const m = (lo + hi) / 2; if (set(list, m, w)[1] <= h) lo = m; else hi = m; }
      const f = Math.floor(lo * 4) / 4, [at, deep] = set(list, f, w);
      page.style.setProperty('--f', f); page.style.setProperty('--hf', small(f));
      box.classList.toggle('is-long', deep > h + 20); box.classList.toggle('is-none', !dishes.length); box.classList.toggle('is-set', !!(head || fam || q.value));
      all.forEach((li, i) => {
        const to = at[i], from = was[i]; li.classList.toggle('off', !to); li.classList.toggle('fam', !!fam && !!to && !ROWS[i].head);
        if (to) li.style.transform = `translate(${to[0].toFixed(1)}px, ${to[1].toFixed(1)}px)`;
        if (jump || c.calm) return;
        const sc = ROWS[i].head ? small(f0) / small(f) : f0 / f, go = li.style.transform;
        if (to && from) li.animate([{ transform: `translate(${from[0]}px, ${from[1]}px) scale(${sc})` }, { transform: go }], { duration: 760, easing: 'cubic-bezier(.3, 1.14, .36, 1)' });
        else if (to) li.animate([{ opacity: 0, transform: `${go} translateY(14px)` }, { opacity: 0, offset: 0.35, transform: `${go} translateY(14px)` }, { opacity: 1, transform: go }], { duration: 620, easing: 'cubic-bezier(.16, 1, .3, 1)' });
        else if (from) li.animate([{ visibility: 'visible', transform: `translate(${from[0]}px, ${from[1]}px) scale(${sc})`, opacity: 1 }, { visibility: 'visible', transform: `translate(${from[0]}px, ${from[1]}px) scale(${sc})`, opacity: 0 }], 170);
      });
      was = at; f0 = f;
      got.textContent = `${dishes.length} of ${MENU.length} dishes`;
      heads.forEach((b) => { const n = many(b.dataset.h, fam); b.lastChild.textContent = n; b.disabled = !n && b.dataset.h !== head; b.setAttribute('aria-pressed', b.dataset.h === head); });
      fams.forEach((b) => { const n = many(head, b.dataset.fam); b.lastChild.textContent = n; b.disabled = !n && b.dataset.fam !== fam; b.setAttribute('aria-pressed', b.dataset.fam === fam); });
    };
    const near = (b) => b.parentElement.scrollTo({ left: b.offsetLeft - b.parentElement.clientWidth / 2 + b.offsetWidth / 2, behavior: c.calm ? 'auto' : 'smooth' });
    c.press('.heads button', (b) => { head = b.dataset.h; near(b); lay(); });
    c.press('.fams [data-fam]', (b) => { fam = fam === b.dataset.fam ? '' : b.dataset.fam; near(b); lay(); });
    c.press('.clr', () => { head = fam = q.value = ''; lay(); });
    c.on(q, 'input', () => lay());
    c.size(() => lay(true)); document.fonts?.ready.then(() => { if (c.signal.aborted) return; size = null; lay(true); });
    c.demo(async (d) => { await d.wait(900); await d.tap(fams[0]); await d.wait(1900); await d.tap(heads[5]); await d.wait(1700); await d.tap(fams[0]); await d.wait(1300); await d.tap(heads[7]); await d.wait(1900); await d.tap(heads[0]); });
  },
};
