// One tall sheet of paper laid over the page, in large type, with every kind of piece on it.
import { css, html } from '../../kit.js';
import store, { ic } from './_store.js';
import { header, headerCss } from './_header.js';
import { hero, homeCss } from './_home.js';

const part = (t, list) => `<p class="caps">${t}</p>${list.map(([n, more]) => `<a class="serif" href="#">${n}<i>↗</i></a>${more ? `<small>${more}</small>` : ''}`).join('')}`;
export default {
  store,
  css: headerCss + homeCss + css`
.page { padding-top: 106px; }
.dim { position: absolute; z-index: 11; inset: 0; background: #1d1310; opacity: 0; transition: opacity .3s; pointer-events: none; } .dim.is-on { opacity: .62; pointer-events: auto; }
.sheet { position: absolute; z-index: 12; left: 14px; right: 14px; top: 14px; padding: 14px 20px 14px; background: var(--cream); box-shadow: 0 24px 50px #1d131060; transform-origin: 30px 40px; will-change: transform; }
.sheet header { display: flex; align-items: center; justify-content: space-between; height: 44px; } .sheet header button { width: 44px; height: 44px; margin-right: -12px; display: grid; place-items: center; }
.sheet .caps { margin-top: 13px; font-size: 9px; } .sheet header .caps { margin: 0; font-size: 10.5px; } .sheet small { display: block; margin-top: 2px; color: var(--muted); font-size: 11.5px; line-height: 1.45; }
.sheet a { display: flex; align-items: center; justify-content: space-between; padding: 6px 0; font-size: 23px; letter-spacing: -.03em; opacity: 0; transform: translateY(10px); } .sheet.is-on a { opacity: 1; transform: none; transition: opacity .35s calc(var(--i) * 24ms), transform .5s calc(var(--i) * 24ms) var(--e); } .sheet a i { font: 400 19px/1 'DM Sans'; transition: transform .35s var(--e); } .sheet a:is(:hover, .is-over) i { transform: translate(3px, -3px); }`,
  html: html`<div class="page">${hero}</div><div class="top">${header}</div><div class="dim"></div><aside class="sheet" hidden aria-label="Menu"><header><span class="caps">Explore Woodizm</span><button aria-label="Close the menu" data-shut>${ic.close(22)}</button></header>
${part('Furniture', [['Tables', 'Centre tables · coffee tables<br>Console tables · live-edge pieces']])}${part('Objects &amp; art', [['Serving trays'], ['Coasters'], ['Chessboards'], ['Wall clocks'], ['Geode art']])}${part('The Woodizm world', [['For gifting'], ['Inside Woodizm'], ['A piece for you'], ['View all pieces']])}</aside>`,
  start(c) {
    const sheet = c.$('.sheet'), dim = c.$('.dim'), b = c.$('[data-menu]');
    sheet.querySelectorAll('a').forEach((a, i) => a.style.setProperty('--i', i));
    let stop = null;
    const set = (on) => {
      if ((b.getAttribute('aria-expanded') === 'true') === on) return;
      b.setAttribute('aria-expanded', on); dim.classList.toggle('is-on', on); sheet.hidden = false;
      requestAnimationFrame(() => sheet.classList.toggle('is-on', on));
      const from = stop ? stop() : on ? 0 : 1;
      stop = c.glide(on ? 'land' : 'tap', from, on ? 1 : 0, (x) => { sheet.style.transform = `translateY(${((1 - x) * -26).toFixed(1)}px) rotate(${((1 - x) * -2.4).toFixed(2)}deg) scale(${(0.94 + 0.06 * x).toFixed(4)})`; sheet.style.opacity = Math.min(1, Math.max(0, x * 1.6)); }, () => { stop = null; if (!on) sheet.hidden = true; });
    };
    c.press('[data-menu]', () => set(true));
    c.press('[data-shut], .dim', () => set(false));
    c.on(c.root, 'keydown', (e) => { if (e.key === 'Escape') set(false); });
    if (c.calm) set(true);
    c.demo(async (d) => { await d.tap('[data-menu]'); await d.wait(1100); await d.over(c.$('.sheet a:nth-of-type(3)'), 700); });
  },
};
