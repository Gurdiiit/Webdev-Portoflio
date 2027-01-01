// "Compare" and "Add to enquiry tray" from the product page. Each remembers that it was pressed.
import { css, html } from '../../kit.js';
import store, { ic } from './_store.js';

export default {
  store, middle: true,
  css: css`
.set { display: flex; gap: 10px; }
.quiet { height: 48px; padding: 0 16px; border-radius: 14px; }
.quiet .i { color: var(--soft); transition: color .3s, transform .5s var(--e); }
.quiet[aria-pressed='true'] { border-color: #f17c71c0; }
.quiet[aria-pressed='true'] .i { color: var(--red); transform: rotate(180deg); }
.add { min-width: 176px; }
.add i { width: 14px; font-size: 17px; line-height: 1; transition: transform .5s var(--e); }
.add[aria-pressed='true'] i { transform: rotate(135deg) scale(1.1); color: var(--red); }`,
  html: html`<div class="set">
<button class="quiet" aria-pressed="false">${ic.compare(19)}Compare</button>
<button class="quiet add" aria-pressed="false" data-add><span>Add to enquiry tray</span><i>+</i></button>
</div>`,
  start(c) {
    c.press('.quiet', (b) => {
      const on = b.getAttribute('aria-pressed') !== 'true';
      b.setAttribute('aria-pressed', on);
      if (b.matches('[data-add]')) b.firstChild.textContent = on ? 'In your tray' : 'Add to enquiry tray';
    });
    c.demo(async (d) => { await d.tap('[data-add]'); await d.wait(500); await d.tap('.quiet'); });
  },
};
