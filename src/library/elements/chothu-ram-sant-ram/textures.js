// Steel, steel seen through dark glass, and the red that only means "send".
import { css, pic } from '../../kit.js';
import { startStrips, strips, stripsCss } from '../../strips.js';
import store from './_store.js';

export default {
  store,
  css: stripsCss + css`.mats { --mat-r: 16px; } .steel { background: #55636b url(${pic('crsr-steel')}) 60% 50% / cover; } .smoke { background: url(${pic('crsr-steel')}) 40% 50% / cover; } .smoke::before { content: ''; position: absolute; inset: 0; border-radius: inherit; background: linear-gradient(135deg, #3d4e58d9, #1c292eeb 55%, #34454dd9); box-shadow: inset 0 0 0 1px #b9d3df4d, inset 0 1px 0 #e1f5ff4d; } .signal { background: linear-gradient(135deg, #bd4237, #8f302a); box-shadow: inset 0 0 0 1px #ffc9c34d, inset 0 1px #ffd6d452; } .steel > b { background: linear-gradient(transparent, #0007); }`,
  html: strips([['Steel', 'steel'], ['Dark glass', 'smoke'], ['Signal red', 'signal']]),
  start: startStrips,
};
