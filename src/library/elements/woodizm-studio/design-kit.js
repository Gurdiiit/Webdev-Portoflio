// Two complete looks for one shop, and two surfaces for every button. A river of blue resin runs
// across the page; what it leaves behind is the other look.
import { clamp, css, html, icon, mix, pic } from '../../kit.js';
import store, { star } from './_store.js';
import { RIBBON } from './_home.js';

const LOOKS = {
  a: ['River Atelier', '1', html`Small pieces.<br>A world of<br><em>character.</em>`, [['Oat', '#e9dfcb'], ['Espresso', '#34251f'], ['Resin blue', '#88d8ee']]],
  b: ['Colour Cabinet', '2', html`Objects with<br>a <em>colourful</em><br>mind.`, [['Butter', '#ecdfa6'], ['Oxblood', '#602c32'], ['Sky', '#b3e3e8']]],
};
const SURFACES = { 1: 'Blue edge', 2: 'Resin river' };
const slab = (label, attrs) => html`<button type="button" class="wood" ${attrs}><b class="s1"></b><b class="s2"></b><span>${label}</span><i>↗</i></button>`;

export default {
  store,
  css: css`
.kit { position: absolute; inset: 0; display: flex; flex-direction: column; background: #241a16; }
.bar { display: flex; align-items: center; gap: 30px; padding: 9px 26px; color: #f5efdf; } .bar > div { display: flex; align-items: center; gap: 4px; } .bar b { margin-right: 8px; font-size: 12.5px; font-weight: 500; opacity: .72; } .tabs { padding: 4px; border: 1px solid #f5efdf33; border-radius: 9px; } .bar button { min-height: 44px; padding: 0 18px; border-radius: 6px; color: #f5efdfcc; font-size: 13.5px; font-weight: 600; white-space: nowrap; transition: background-color .3s, color .3s, transform .4s var(--e); } .bar button:is(:hover, .is-over) { color: #fff; } .bar button:is(:active, .is-down) { transform: scale(.95); transition-duration: .08s; } .bar .tabs [aria-pressed='true'] { background: #ecdfbf; color: #34251f; } .faces button { display: flex; align-items: center; gap: 9px; padding: 0 12px; } .faces button::before { content: ''; width: 15px; height: 15px; border: 1.5px solid #f5efdfa0; border-radius: 50%; transition: box-shadow .35s var(--e), border-color .2s; } .faces [aria-pressed='true'] { color: #fff; } .faces [aria-pressed='true']::before { border-color: var(--blue); box-shadow: inset 0 0 0 3.5px #241a16, inset 0 0 0 9px var(--blue); }
.inks { margin-left: auto; gap: 16px !important; font-size: 12.5px; } .inks span { display: flex; align-items: center; gap: 7px; } .inks i { width: 17px; height: 17px; border-radius: 50%; border: 1px solid #ffffff55; }
.world { position: relative; flex: 1; overflow: hidden; }
.sh { position: absolute; inset: 0; display: grid; grid-template-rows: 1fr 46px auto; background: var(--paper); color: var(--ink); } .sh[data-look='b'] { --paper: #ecdfa6; --cream: #f8edc8; --ink: #602c32; --muted: #6f4a40; --line: #602c3240; }
.he { position: relative; min-height: 0; } .sh[data-look='b'] .he::before { content: ''; position: absolute; inset: 0 0 0 49%; background: #b3e3e8; } .cp { position: absolute; left: 4.6%; top: 50%; width: 43%; translate: 0 -50%; } .cp .caps { display: flex; align-items: center; gap: 12px; } .cp h4 { margin: 14px 0 12px; font-size: 54px; } .sh[data-look='b'] h4 { font-weight: 600; letter-spacing: -.055em; line-height: .99; } .sh[data-look='b'] h4 em { color: #166078; } .ln { display: flex; align-items: center; gap: 26px; margin-left: -4px; } .ln a { padding: 12px 0; font-weight: 600; } .ln a::after { content: '↗'; margin-left: 9px; }
.ar { position: absolute; right: 5%; top: 26px; bottom: 24px; width: 42%; } .ph { position: absolute; inset: 0; overflow: hidden; border-radius: 46% 45% 6px 6px / 62% 60% 6px 6px; background: var(--dark); } .ph img { width: 100%; height: 100%; object-fit: cover; object-position: 50% 55%; } .sh[data-look='b'] .ph { border: 9px solid #f7edc9; border-radius: 5px; box-shadow: 9px 9px 0 #602c3238; transform: rotate(2deg); }
.nt { position: absolute; right: -24px; top: 12px; width: 108px; height: 108px; padding: 14px 6px 0; text-align: center; background: var(--blue); color: #1f3b44; box-shadow: 5px 7px 0 #34251f20; rotate: 9deg; } .nt p { font-size: 8.5px; font-weight: 600; letter-spacing: .1em; line-height: 1.4; text-transform: uppercase; } .nt em { display: block; margin-top: 8px; font-size: 26px; } .sh[data-look='b'] .nt { background: #602c32; color: #f6e8c6; rotate: -7deg; } .sh[data-look='b'] .nt em { color: var(--blue); }
.pl { position: absolute; left: -42px; bottom: -6px; width: 104px; padding: 7px 7px 9px; background: var(--cream); box-shadow: 0 10px 22px #34251f45; rotate: -10deg; } .pl img { display: block; width: 100%; height: 78px; object-fit: cover; } .pl figcaption { margin-top: 7px; font-size: 6.8px; font-weight: 600; letter-spacing: .09em; line-height: 1.35; text-align: center; text-transform: uppercase; } .sh[data-look='b'] .pl { left: -54px; bottom: 26px; rotate: 8deg; }
.rb { display: flex; align-items: center; justify-content: space-around; background: var(--ink); color: var(--paper); white-space: nowrap; overflow: hidden; } .rb .star { color: var(--blue); }
.st { display: grid; grid-template-columns: 1.25fr 1fr 1fr 1fr; } .st > div { display: grid; align-content: space-between; gap: 10px; min-height: 142px; padding: 15px 20px 17px 30px; border-left: 1px solid var(--line); } .st > div:first-child { border: 0; padding-left: 4.6cqw; } .st small { font-size: 12.5px; color: var(--muted); }
.wood { background: none; isolation: isolate; width: 250px; height: 76px; } .wood b { position: absolute; inset: 0; z-index: -1; background: url(${pic('woodizm-button')}) center / 100% 100% no-repeat; } .wood .s2 { background-image: url(${pic('woodizm-button-river')}); inset: 1px 2px 5px; } .s1, .s2 { transition: clip-path .7s var(--e); } .s2 { clip-path: inset(-4% -4% -4% 104%); } .s1 { clip-path: inset(-4%); } [data-surface='2'] .s2 { clip-path: inset(-4%); } [data-surface='2'] .s1 { clip-path: inset(-4% 104% -4% -4%); } .st .wood { margin: -4px 0 -8px -4px; } [data-surface='2'] .wood i { right: 17%; }
.two { position: relative; display: flex; align-items: center; justify-content: space-between; gap: 14px; width: 100%; max-width: 218px; min-height: 52px; padding: 0 24px 0 18px; border: 1.5px solid #6b4a3c; border-radius: 6px; background: var(--cream); font-size: 13.5px; font-weight: 700; text-align: left; overflow: hidden; transition: transform .4s var(--e), padding .4s var(--e); } .two::after { content: ''; position: absolute; right: 0; top: 0; bottom: 0; width: 7px; background: var(--blue); transition: width .4s var(--e); } .two:is(:hover, .is-over)::after { width: 13px; } .two:is(:active, .is-down) { transform: scale(.97); transition-duration: .08s; } .two.is-on { border-color: #166078; background: #f4f3e6; } .two:disabled { opacity: .5; } .two i { position: relative; }
.rv { position: absolute; inset: 0; z-index: 3; background: url(${pic('woodizm-resin')}) 0 0 repeat-y; visibility: hidden; filter: drop-shadow(0 0 5px #0b4a63); } .is-old { z-index: 0; } .sh { z-index: 1; }
@container stage (min-width: 750px) and (max-width: 1000px) { .bar { gap: 14px; padding: 9px 18px; } .bar button { padding: 0 15px; } .inks { gap: 12px !important; white-space: nowrap; } .ln { gap: 16px; } .ln a { white-space: nowrap; } .cp .wood { width: 224px; height: 68px; } .st > div { padding: 15px 14px 17px 18px; } .two { gap: 8px; padding: 0 20px 0 14px; } }
@container stage (min-width: 750px) and (max-width: 860px) { .bar { gap: 8px; padding: 9px 12px; } .bar button { padding: 0 12px; } .faces b { display: none; } .faces button { padding: 0 8px; } .inks { gap: 9px !important; font-size: 12px; } .cp h4 { font-size: 46px; } .st .wood { width: 196px; height: 60px; } .two { gap: 6px; padding: 0 16px 0 12px; font-size: 13px; white-space: nowrap; } }
@container stage (max-width: 749px) {
  .bar { display: grid; grid-template-columns: 1fr; gap: 0; padding: 6px 10px 2px; } .tabs button { flex: 1; } .faces { justify-content: center; } .faces b, .inks { display: none !important; } .bar .tabs button { min-height: 44px; padding: 0 8px; }
  .sh { grid-template-rows: 1fr 36px auto; } .sh[data-look='b'] .he::before { inset: 48% 0 0; } .cp { left: 20px; top: 18px; width: auto; right: 12px; translate: none; } .cp .caps { display: none; } .cp h4 { margin: 0 0 8px; font-size: 38px; } .ln { gap: 14px; } .ln a { font-size: 13px; white-space: nowrap; } .cp .wood { width: 212px; height: 65px; }
  .ar { left: 26px; right: 26px; width: auto; top: 226px; bottom: 22px; } .ph { border-radius: 42% 42% 6px 6px / 80% 80% 6px 6px; } .nt { right: -14px; top: -8px; width: 88px; height: 88px; padding-top: 10px; } .nt p { font-size: 7px; } .nt em { font-size: 21px; } .pl { left: -14px; bottom: -8px; width: 84px; } .pl img { height: 60px; } .pl figcaption { font-size: 5.6px; } .sh[data-look='b'] .pl { left: -16px; bottom: 4px; } .rb { justify-content: flex-start; gap: 16px; padding: 0 14px; }
  .st { grid-template-columns: 1fr 1fr; gap: 9px 10px; padding: 12px 14px 14px; } .st > div, .st > div:first-child { min-height: 0; padding: 0; border: 0; } .st > div:first-child { display: none; } .st > div:nth-child(2) { grid-column: 1 / -1; } .st small { display: none; } .two { max-width: none; min-height: 48px; padding: 0 19px 0 13px; font-size: 12.5px; gap: 6px; }
}
@container stage (max-width: 389px) { .ln { gap: 10px; } .ln a { font-size: 12.5px; } }
@container stage (max-width: 345px) { .ln a { display: none; } }`,
  html: html`<div class="kit"><div class="bar"><div class="tabs" role="group" aria-label="Look of the shop">${Object.entries(LOOKS).map(([id, [name]]) => `<button type="button" data-go="${id}" aria-pressed="${id === 'a'}">${name}</button>`).join('')}</div>
<div class="faces" role="group" aria-label="Surface of the buttons"><b>Button surface</b>${Object.entries(SURFACES).map(([id, name]) => `<button type="button" data-face="${id}" aria-pressed="${id === '1'}">${name}</button>`).join('')}</div><div class="inks" data-inks></div></div>
<div class="world"><div class="sh" data-look="a" data-surface="1"><section class="he"><div class="cp"><p class="caps">${star(16)} Diwali / The coaster edit</p><h4 class="serif">${LOOKS.a[2]}</h4><div class="ln">${slab('Explore coasters', 'data-note="Opens the coasters"')}<a href="#">Meet Woodizm</a></div></div>
<div class="ar"><figure class="ph"><img src="${pic('woodizm-coasters')}" alt=""></figure><div class="nt"><p>Nature has<br>the best</p><em>ideas.</em></div><figure class="pl"><img src="${pic('woodizm-table')}" alt=""><figcaption>Step into<br>the Woodizm world.</figcaption></figure></div></section>
<p class="rb caps">${RIBBON.map((r) => `<span>${r}</span>${star(17)}`).join('')}</p>
<div class="st"><div><small>Main</small>${slab('Add to bag', 'data-add')}</div><div><small>Second</small><button type="button" class="two" data-note="Opens the story of the studio"><span>Inside Woodizm</span><i>↗</i></button></div><div><small>Chosen</small><button type="button" class="two is-on" aria-pressed="true" data-other><span data-chosen></span><i>${icon('m5 12.5 4.5 4.5L19 7.5', 16, 2.2)}</i></button></div><div><small>Sold out</small><button type="button" class="two" disabled><span>Unavailable</span><i>–</i></button></div></div></div><i class="rv"></i></div></div>`,
  start(c) {
    const world = c.$('.world'), shop = c.$('.sh'), river = c.$('.rv'), inks = c.$('[data-inks]');
    let look = 'a', face = '1', stop = null, old = null;
    const surface = (id) => { face = id; shop.dataset.surface = id; c.$$('[data-face]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.face === id)); shop.querySelector('[data-chosen]').textContent = SURFACES[id]; };
    const wear = (id) => { look = id; shop.dataset.look = id; shop.querySelector('h4').innerHTML = LOOKS[id][2]; c.$$('[data-go]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.go === id)); inks.innerHTML = LOOKS[id][3].map(([name, hex]) => `<span><i style="background:${hex}"></i>${name}</span>`).join(''); surface(LOOKS[id][1]); };
    const end = () => { stop?.(); stop = null; old?.remove(); old = null; shop.style.clipPath = ''; river.style.visibility = ''; };
    // one bank of the river, from the top of the page to its foot
    const bank = (x, s, by, w, h) => Array.from({ length: 19 }, (_, i) => { const y = i / 18; return [x + w * (Math.sin(y * 5.1 + by + s * 1.5) * 0.5 + Math.sin(y * 10.4 - by * 2 + s * 2.1) * 0.2), y * h]; });
    const poly = (pts) => `polygon(${pts.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(',')})`;
    const flow = (id) => {
      end(); if (id === look) return; if (c.calm) { wear(id); return; }
      old = shop.cloneNode(true); old.classList.add('is-old'); old.inert = true; old.setAttribute('aria-hidden', 'true'); shop.before(old); wear(id);
      const w = world.clientWidth, h = world.clientHeight, wave = Math.min(64, w * 0.07), wide = Math.min(210, w * 0.3); let t = 0;
      river.style.visibility = 'visible'; river.style.backgroundSize = `${Math.ceil(wide + wave * 2.2)}px auto`;
      const draw = (s) => {
        const k = clamp(t), e = k < 0.5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2, x = mix(-wide - wave, w + wave, e), b = wide * Math.sin(Math.PI * clamp(0.12 + k * 0.8)), left = bank(x, s, 0.4, wave, h), right = bank(x + b, s, 1.5, wave, h);
        shop.style.clipPath = poly([[-10, 0], ...bank(x + b / 2, s, 1, wave, h), [-10, h]]); river.style.clipPath = poly([...left, ...right.reverse()]); river.style.backgroundPosition = `${(x - wave).toFixed(1)}px ${(s * 46).toFixed(1)}px`;
      };
      draw(0); stop = c.frame((dt, s) => { t += dt / 1.35; draw(s); if (t >= 1) end(); });
    };
    c.press('[data-go]', (b) => flow(b.dataset.go)); c.press('[data-face]', (b) => surface(b.dataset.face)); c.press('[data-other]', () => surface(face === '1' ? '2' : '1'));
    let busy = false; c.press('[data-add]', (b) => { if (busy) return; busy = true; const t = b.querySelector('span'), say = (s) => { t.textContent = s; t.animate([{ opacity: 0, transform: 'translateY(7px)' }, { opacity: 1, transform: 'none' }], { duration: c.calm ? 0 : 300 }); }; b.setAttribute('aria-busy', 'true'); say('Adding…'); c.after(800, () => { b.removeAttribute('aria-busy'); say('Added'); c.after(1500, () => { busy = false; say('Add to bag'); }); }); });
    wear('a');
    c.demo(async (d) => { await d.wait(600); await d.tap('[data-go="b"]'); await d.wait(2400); await d.tap('[data-face="1"]'); await d.wait(1300); await d.tap('[data-add]'); await d.wait(2300); await d.tap('[data-go="a"]'); });
  },
};
