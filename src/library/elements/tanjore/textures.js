// What the food is served on: banana leaf, terracotta, and the stone the batter is ground on.
import { css, pic } from '../../kit.js';
import { startStrips, strips, stripsCss } from '../../strips.js';
import store from './_store.js';

export default {
  store,
  css: stripsCss + css`.mats { --mat-r: 26px; } .mat { color: var(--pale); } .banana { background: #354d2c url(${pic('tanjore-tex-leaf')}) 50% 50% / 520px; } .mat > b { background: linear-gradient(transparent, #0006); }`,
  html: strips([['Banana leaf', 'banana'], ['Terracotta', 'terra'], ['Stone', 'stone']]),
  start: startStrips,
};
