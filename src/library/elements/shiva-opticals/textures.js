// Glass by night, glass by day, and the gold that only the buttons wear.
import { css, pic } from '../../kit.js';
import { startStrips, strips, stripsCss } from '../../strips.js';
import store from './_store.js';

export default {
  store,
  css: stripsCss + css`
.mats { --mat-r: 22px; } .night, .day { background: url(${pic('shiva-campaign')}) 82% 50% / auto 150%; } @container stage (min-width: 750px) { .night, .day { background-size: auto 175%; background-position: 92% 50%; } } .night::before, .day::before { content: ''; position: absolute; inset: 0; border-radius: inherit; } .night::before { background: linear-gradient(125deg, #2f5557e0, #12292be8 45%, #1f4244e0); box-shadow: inset 0 0 0 1px #d7ead966, inset 0 1.5px 0 #ebffe480, inset 0 -1px 0 #061718; } .day { color: #173d3d; } .day::before { background: linear-gradient(132deg, #fffefae6, #e6eee5cc 48%, #fffdf5e6); box-shadow: inset 0 0 0 1px #fff, inset 0 -1px 0 #8d9f8d59; } .champagne { background: linear-gradient(120deg, #e8d2a4, #c9ac74 48%, #dfc692); color: var(--on-gold); box-shadow: inset 0 1px #ffffff80, inset 0 -1px #0000002e; }`,
  html: strips([['Night glass', 'night'], ['Day glass', 'day'], ['Champagne', 'champagne']]),
  start: startStrips,
};
