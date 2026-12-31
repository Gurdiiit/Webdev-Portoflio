// Walnut, the blue resin poured into it, and the paper everything is printed on.
import { css, pic } from '../../kit.js';
import { startStrips, strips, stripsCss } from '../../strips.js';
import store from './_store.js';

export default {
  store,
  css: stripsCss + css`.mats { --mat-r: 5px; } .mat { color: #fff8df; } .walnut { background: #5a3420 url(${pic('woodizm-button')}) 8% 50% / auto 210%; } .resin { background: #1f7fa8 url(${pic('woodizm-coasters')}) 53% 54% / auto 460% no-repeat; } .sheet { background: linear-gradient(#f5efdf, #efe6d2); color: var(--ink); box-shadow: inset 0 0 0 1px var(--line); } .walnut > b, .resin > b { background: linear-gradient(transparent, #1b0f0a99); }`,
  html: strips([['Walnut', 'walnut'], ['Blue resin', 'resin'], ['Paper', 'sheet']]),
  start: startStrips,
};
