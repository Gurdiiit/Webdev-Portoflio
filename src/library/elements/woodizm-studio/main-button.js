// A walnut slab that ends in blue resin. A glint crosses the resin when the pointer arrives.
import { css, html } from '../../kit.js';
import store, { wood } from './_store.js';

export default {
  store, middle: true,
  css: css`
.wood { width: 252px; height: 77px; }
@container stage (max-height: 160px) { .wood { margin-top: 14px; width: 236px; height: 72px; } }`,
  html: html`${wood('Explore coasters', 'data-note="Opens the coasters"')}`,
  start(c) { c.demo(async (d) => { await d.over('.wood', 900); }); },
};
