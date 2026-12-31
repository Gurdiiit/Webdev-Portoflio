// Red steel glass. The light on it follows the pointer, as it would on polished metal.
import { css, html } from '../../kit.js';
import store, { red } from './_store.js';

export default {
  store, middle: true,
  css: css`
.red { height: 52px; padding: 0 22px; border-radius: 16px; font-size: 14.5px; }
@container stage (max-height: 160px) { .red { margin-top: 14px; } }`,
  html: html`${red('Send an enquiry', 'data-note="Opens the enquiry form"')}`,
  start(c) {
    const b = c.$('.red');
    c.on(b, 'pointermove', (e) => { const r = b.getBoundingClientRect(); b.style.setProperty('--x', `${(((e.clientX - r.left) / r.width) * 100).toFixed(1)}%`); });
    c.demo(async (d) => { await d.over(b, 700); });
  },
};
