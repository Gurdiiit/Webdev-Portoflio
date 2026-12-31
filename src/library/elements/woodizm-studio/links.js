// A pencil line draws itself under the link.
import { css, html } from '../../kit.js';
import store from './_store.js';

const LINE = '<svg viewBox="0 0 200 12" preserveAspectRatio="none" fill="none" stroke="#34616a" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M3 7C40 2 74 3 108 5s60 4 89-1" pathLength="1" vector-effect="non-scaling-stroke"/></svg>';
export default {
  store, middle: true,
  css: css`
.w { display: grid; justify-items: start; gap: 20px; } nav { display: flex; gap: 10px; } nav a { color: var(--muted); transition: color .2s; } nav a:is(:hover, .is-over) { color: var(--ink); }
.go { position: relative; padding-bottom: 9px; font-size: 23px; } .go i { display: inline-block; margin-left: 8px; font-size: 19px; transition: transform .4s var(--e); } .go:is(:hover, .is-over) i { transform: translate(4px, -4px); } .go svg { position: absolute; left: 0; bottom: 0; width: 100%; height: 10px; } .go path { stroke-dasharray: 1 2; } .go:is(:hover, .is-over) path { animation: pencil .75s cubic-bezier(.4, 0, .2, 1); } @keyframes pencil { from { stroke-dashoffset: 1; } }`,
  html: html`<div class="w"><nav class="caps" aria-label="You are here"><a href="#" data-note="Back to the first page">Home</a><span>/</span><a href="#" data-note="Back to the collection">The collection</a><span>/</span><span>Clocks</span></nav><a class="go serif" href="#" data-note="Opens the whole collection">Explore the <em>collection</em><i>↗</i>${LINE}</a></div>`,
  start(c) { c.demo(async (d) => { await d.over('nav a:nth-of-type(2)', 500); await d.over('.go', 1100); }); },
};
