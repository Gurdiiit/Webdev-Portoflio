// Green cloth with a gold hem. The needle sews the hem while the foot of the page comes in.
import { css, html, pic } from '../../kit.js';
import store, { ic, sw } from './_store.js';

const SHOP = ['Hair', 'Skin', 'Bath & Body', 'Ranges & Gifts'], MORE = ['Best Sellers', 'Our Story', 'Search', 'Your wishlist'];
const list = (title, rows) => `<nav aria-label="${title}"><h5 class="lab">${title}</h5>${rows.map((r) => `<a href="#" data-note="Opens ${r}">${r.replace('&', '&amp;')}</a>`).join('')}</nav>`;
export default {
  store,
  css: css`
.w { position: absolute; left: 0; right: 0; bottom: 0; top: 34px; display: flex; flex-direction: column; } .green { flex: 1; display: grid; grid-template-columns: 1.7fr 1fr 1fr; gap: 40px; padding: 42px 46px 20px; border-radius: 34px 34px 0 0; color: #fbf3df; } .say { max-width: 12em; font-size: 42px; line-height: 1.08; } .say + .btn { margin-top: 24px; } h5.lab { margin-bottom: 10px; color: #f0c156; } nav a { position: relative; display: block; color: #fbf3df; width: max-content; padding: 6px 0; font-size: 16px; font-weight: 500; } nav a::after { content: ''; position: absolute; left: 0; right: 0; bottom: 4px; height: 1.5px; background: repeating-linear-gradient(90deg, #e9b949 0 4.4px, transparent 4.4px 8.6px); clip-path: inset(0 100% 0 0); transition: clip-path .4s cubic-bezier(.3, .1, .2, 1); } nav a:is(:hover, .is-over)::after { clip-path: inset(0); } nav a:is(:hover, .is-over) { color: #f0c156; }
.sewn { position: relative; flex: none; width: 100%; height: 26px; cursor: pointer; } .sewn i { position: absolute; left: 0; right: 0; top: 10px; height: 2px; background: repeating-linear-gradient(90deg, #e9b949 0 6px, transparent 6px 11px); clip-path: inset(-2px calc(100% - var(--at, 100%)) -2px 0); } .needle { position: absolute; left: var(--at, 100%); top: 5px; width: 44px; height: 12px; margin-left: -4px; opacity: 0; transition: opacity .3s; } .is-sewing .needle { opacity: 1; }
.strip { position: relative; display: flex; align-items: center; justify-content: space-between; gap: 20px; margin-top: -4px; padding: 20px 46px 18px; border-radius: 26px 26px 0 0; color: #10231a; } .strip::before { content: ''; position: absolute; left: 18px; right: 18px; top: 7px; height: 1.5px; background: repeating-linear-gradient(90deg, #a3122a8c 0 5px, transparent 5px 9.5px); } .strip .logo { width: 118px; height: 34px; background-size: contain; background-repeat: no-repeat; background-position: 0 50%; } .tm { gap: 16px; }
@container stage (max-width: 749px) { .w { top: 14px; } .green { grid-template-columns: 1fr 1fr; gap: 22px 18px; padding: 26px 20px 10px; border-radius: 26px 26px 0 0; align-content: start; } .brand { grid-column: 1 / -1; } .say { font-size: 32px; } .say + .btn { margin-top: 16px; } nav a { font-size: 15px; padding: 5px 0; } .strip { flex-wrap: wrap; gap: 12px; padding: 20px 20px 16px; } .tm > span:last-child { font-size: 12.5px; } }`,
  html: html`<footer class="w"><div class="green fab-green"><div class="brand"><p class="say hf">Herbal care, handmade in Kashipur</p><button class="btn btn-haldi" data-note="Opens the best sellers">${sw}Shop Best Sellers${ic('arrow', 18)}</button></div>${list('Shop', SHOP)}${list('More', MORE)}</div>
<button class="sewn fab-green" aria-label="Sew the hem again"><i></i><svg class="needle" viewBox="0 0 44 12" aria-hidden="true"><path d="M0 6h5" stroke="#e9b949" stroke-width="2"/><path d="M4 4.2C9 3.2 28 3.6 44 6 28 8.4 9 8.8 4 7.8 2.6 7.4 2.6 4.6 4 4.2Z" fill="#d9dee2" stroke="#7c858b" stroke-width=".7"/><ellipse cx="8" cy="6" rx="2.6" ry=".9" fill="#10231a"/></svg></button>
<div class="strip fab-ivory"><div class="tm"><span class="logo" role="img" aria-label="Khadi India"></span><span>Kashipur, Uttarakhand, India</span></div><div class="pays"><span class="pay">Taxes included</span></div></div></footer>`,
  start(c) {
    const hem = c.$('.sewn');
    let stop = null;
    const sewHem = () => {
      const t0 = performance.now(), ms = c.narrow ? 1500 : 2300;
      stop?.(); hem.classList.add('is-sewing');
      stop = c.frame(() => { const t = Math.min(1, (performance.now() - t0) / ms); hem.style.setProperty('--at', `${(t * 100).toFixed(2)}%`); if (t === 1) { stop(); hem.classList.remove('is-sewing'); } });
    };
    c.press('.sewn', sewHem);
    if (!c.calm) c.after(300, sewHem);
    c.demo(async (d) => { await d.wait(2600); for (const a of c.$$('nav a').slice(0, 4)) await d.over(a, 420); });
  },
};
