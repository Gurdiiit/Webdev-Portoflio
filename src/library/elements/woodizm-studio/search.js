// Typing clears the wall: what does not match goes, and the pieces that are left come closer.
import { css, html } from '../../kit.js';
import { PIECES, pieces, piecesCss, wall } from './_pieces.js';
import store, { ic } from './_store.js';

export default {
  store,
  css: piecesCss + css`
.all { display: grid; grid-template: auto auto minmax(0, 1fr) / minmax(0, 1fr); padding: 24px 24px 20px; background: var(--cream); } .top { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; } h4 { font-size: clamp(20px, 6.6cqw, 36px); white-space: nowrap; } .ct { color: var(--muted); font-size: 12.5px; white-space: nowrap; } .no { position: absolute; left: 24px; right: 24px; top: 158px; color: var(--muted); opacity: 0; visibility: hidden; transition: opacity .25s; } .is-none .no { opacity: 1; visibility: visible; }
.q { position: relative; display: block; margin: 10px 0 18px; } .q svg { position: absolute; left: 2px; top: 16px; color: var(--muted); } .q input { width: 100%; height: 52px; padding: 0 44px 0 32px; border: 0; border-bottom: 1px solid var(--ink); border-radius: 0; background: none; font: 500 18px/1 'DM Sans', system-ui, sans-serif; color: var(--ink); outline: none; -webkit-appearance: none; } .q input:focus { border-color: #0b7aa6; box-shadow: 0 1px 0 #0b7aa6; } .q input::placeholder { color: #75655a; font-weight: 400; opacity: 1; } .q input::-webkit-search-cancel-button { display: none; } .q::after { content: ''; position: absolute; left: 0; right: 0; bottom: -1px; height: 4px; border-radius: 4px; background: linear-gradient(90deg, #0d8fc4, var(--blue) 70%, #d5f3fb); transform: scaleX(var(--k, 0)); transform-origin: 0 50%; transition: transform .6s var(--e); } .q button { position: absolute; right: -8px; top: 4px; width: 44px; height: 44px; opacity: 0; transform: scale(.6); transition: opacity .2s, transform .35s var(--e); } .q button svg { left: 13px; top: 13px; } .has .q button { opacity: 1; transform: none; }`,
  html: () => html`<div class="top"><h4 class="serif">Find a little wonder.</h4><p class="ct" role="status"></p></div><label class="q"><span class="sr">Search the collection</span>${ic.search(20)}<input type="search" placeholder="Try blue, coaster, tray…" autocomplete="off" spellcheck="false"><button type="button" aria-label="Clear the search">${ic.close(18)}</button></label>${pieces()}<p class="no">No matching pieces. Try “blue”, “tray”, or clear your search.</p>`,
  start(c) {
    const q = c.$('input'), bar = c.$('.q'), box = bar.parentElement, count = c.$('.ct'), w = wall(c), clear = c.$('.q button');
    const look = (jump) => {
      const words = q.value.toLowerCase().split(/\s+/).filter(Boolean), list = PIECES.map((p, i) => [p, i]).filter(([[name, kind, , also]]) => words.every((x) => `${name} ${kind} ${also}`.toLowerCase().includes(x.replace(/s$/, '')))).map(([, i]) => i);
      count.textContent = words.length ? `${list.length} of ${PIECES.length}` : `${PIECES.length} pieces`; // first: the wall measures what is left
      if (list.length) w.lay(list, jump === true); else c.$$('.pc').forEach((el) => { el.classList.add('off'); el.inert = true; });
      box.classList.toggle('has', !!words.length); box.classList.toggle('is-none', !list.length); clear.tabIndex = words.length ? 0 : -1;
      bar.style.setProperty('--k', words.length ? list.length / PIECES.length : 0);
    };
    c.on(q, 'input', look);
    c.press('.q button', (b, e) => { q.value = ''; look(); if (e.isTrusted) q.focus({ preventScroll: true }); });
    look(true);
    c.demo(async (d) => { await d.wait(700); for (const t of ['blue', 'clock', 'coaster']) { await d.type(q, t, 110); await d.wait(1500); } q.value = ''; look(); });
  },
};
