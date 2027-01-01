// Two lines, the second in terracotta italics. That is the store's voice, in every section.
import { css, enter, html } from '../../kit.js';
import store, { go, kolam } from './_store.js';

export default {
  store,
  css: css`
.w { position: absolute; left: 24px; right: 20px; top: 50%; translate: 0 -50%; cursor: pointer; } h4 { font-size: clamp(34px, 12.2cqw, 44px); } h4 span, h4 em { display: inline-block; } h4 em { display: block; } p { margin: 10px 0 14px; color: var(--muted); font-size: 14.5px; } .more { display: inline-flex; align-items: center; gap: 10px; color: var(--red); font-weight: 600; } .more:is(:hover, .is-over) .go { transform: translateX(4px); } .kolam { position: absolute; right: -58px; top: 50%; width: 200px; translate: 0 -50%; opacity: .1; transition: transform 1.6s var(--e); }`,
  html: html`${kolam('is-red')}<section class="w"><h4 class="serif"><span>Podi.</span> <span>Chettinad.</span> <em>Murugan.</em></h4><p>There’s more than one way to make a meal at Tanjore.</p><a class="more" href="#" data-note="Opens the menu">The whole menu ${go}</a></section>`,
  start(c) {
    const k = c.$('.kolam');
    let turn = 0;
    const run = () => { enter([...c.$$('h4 > *'), c.$('p'), c.$('.more')], { step: 100, y: 22, ms: 800 }); k.style.transform = `rotate(${turn += 90}deg)`; };
    c.press('.w h4', run);
    if (!c.calm) c.after(250, run);
    c.demo(async (d) => { await d.wait(1700); await d.tap('.w h4'); });
  },
};
