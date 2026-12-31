// A banana leaf, veins and all. Under the pointer it tips a little and light runs down the rib.
import { css, html } from '../../kit.js';
import store, { leaf } from './_store.js';

export default {
  store, middle: true,
  css: css`
.leaf { height: 54px; padding: 0 28px 0 38px; font-size: 15px; }
@container stage (max-height: 160px) { .leaf { margin-top: 14px; height: 50px; } }`,
  html: html`${leaf('Explore the menu', 'data-note="Opens the menu"')}`,
  start(c) { c.demo(async (d) => { await d.over('.leaf', 900); }); },
};
