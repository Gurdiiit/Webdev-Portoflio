// Five cloths. Each is a small photograph of the weave that repeats without a seam.
import { css } from '../../kit.js';
import { startStrips, strips, stripsCss } from '../../strips.js';
import store, { sw } from './_store.js';

export default {
  store,
  css: stripsCss + css`.mat { --si: 6px; --sr: 12px; } .mat .sw { z-index: 0; } .fab-green, .fab-red { color: #fbf3df; --sc: #e9b949b3; } .fab-haldi { --sc: #a3122ab3; } .fab-ivory, .fab-raw { box-shadow: inset 0 0 0 1px #10231a1f; --sc: #a3122a80; } .mat > b { padding-left: 18px; padding-bottom: 16px; }`,
  html: strips([['Neem', 'fab-green', sw], ['Ivory', 'fab-ivory', sw], ['Raw khadi', 'fab-raw', sw], ['Haldi', 'fab-haldi', sw], ['Red', 'fab-red', sw]]),
  start: startStrips,
};
