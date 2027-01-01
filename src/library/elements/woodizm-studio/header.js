// The header gives up its first line and shrinks at 120 pixels, and is back at 35. Then its hairline
// turns into the edge of a board, and blue resin runs along it as far as the page has been read.
import { clamp, css, html, mix, pic } from '../../kit.js';
import store from './_store.js';
import { header, headerCss } from './_header.js';
import { hero, homeCss } from './_home.js';

const edge = (x) => 4.4 + 2.1 * Math.sin(x / 67) + 1.4 * Math.sin(x / 29 + 1.3) + 0.6 * Math.sin(x / 13 + 4);
const deep = (x) => 4.6 + 1.5 * Math.sin(x / 41 + 2) + 0.9 * Math.sin(x / 17);
const card = ([name, n], i) => html`<article class="cd"><div class="ph"><img src="${pic(`woodizm-piece-${n}`)}" alt=""><button aria-label="Open ${name}" data-note="Opens the piece">↗</button></div><p class="caps"><span>Coasters</span><span>0${i + 1} / Woodizm</span></p><h5 class="serif">${name}</h5><p class="pr"><span>₹3,800</span><span>View piece ↗</span></p></article>`;
const edit = html`<section class="edit"><header><div><p class="caps">Your first piece of Woodizm</p><h4 class="serif">The coaster edit.<br><em>A colourful beginning.</em></h4></div><p>Start small. Discover a world of furniture, objects and art with a creative streak.</p></header>
<div class="cds">${[['Resin Wood Coaster (Blue Pearl), set of 4', 15], ['Curved Edges Resin Wood Coaster (Blue Pearl), set of 4', 14]].map(card).join('')}<aside><p class="caps">A small object. A distinctive world.</p><h5 class="serif">Big character.<br><em>Little gestures.</em></h5><p>Two Blue Pearl coaster designs, each offered as a set of four.</p></aside></div></section>`;
export default {
  store,
  css: headerCss + homeCss + css`
.page { padding-top: 126px; } .top { box-shadow: none; transition: transform .38s var(--e); } .line { display: flex; justify-content: space-between; } .head { position: relative; z-index: 1; transition: height .38s var(--e); background: var(--paper); } .logo img { transition: width .38s var(--e); } .head nav a { padding: 12px 0; transition: box-shadow .2s; } .head nav a:is(:hover, .is-over) { box-shadow: 0 1px 0 var(--ink); }
.slim { transform: translateY(-34px); } .slim .head { height: 62px; } .slim .logo img { width: 58px; }
.edge { position: absolute; z-index: 2; left: 0; top: calc(100% - 1px); width: 100%; height: 18px; overflow: visible; pointer-events: none; } .edge g { transform-origin: 0 0; } .wd { fill: var(--paper); } .rim { fill: none; stroke: var(--ink); stroke-width: 1.2; vector-effect: non-scaling-stroke; }
.edit { padding: 54px 5% 120px; } .edit header { display: flex; align-items: flex-end; justify-content: space-between; gap: 30px; margin-bottom: 28px; } .edit header > p { max-width: 25em; font-size: 14px; } .edit h4 { margin-top: 12px; font-size: 48px; }
.cds { display: grid; grid-template-columns: 1fr 1fr 2fr; gap: 22px; } .ph { position: relative; aspect-ratio: 1; overflow: hidden; background: var(--dark); } .ph img { width: 100%; height: 100%; object-fit: cover; } .ph button { position: absolute; right: 12px; bottom: 12px; width: 44px; height: 44px; border-radius: 50%; background: var(--cream); font-size: 18px; transition: transform .5s var(--e), background-color .3s; } .ph button:is(:hover, .is-over) { transform: rotate(45deg); background: var(--blue); } .cd p { display: flex; justify-content: space-between; gap: 8px; } .cd .caps { margin: 12px 0 5px; color: var(--muted); font-size: 9.5px; } .cd h5 { min-height: 2.4em; font-size: 18px; letter-spacing: -.02em; line-height: 1.2; } .pr { margin-top: 9px; padding-top: 9px; border-top: 1px solid var(--line); font-size: 12.5px; }
.cds aside { align-self: start; aspect-ratio: 2.07; padding: 34px 32px; background: var(--blue); color: #1f3b44; } .cds aside h5 { margin: 16px 0 14px; font-size: 40px; } .cds aside > p:last-child { max-width: 24em; }
@container stage (max-width: 749px) { .page { padding-top: 104px; } .line span:last-child { display: none; } .slim { transform: translateY(-28px); } .slim .head { height: 56px; } .slim .logo img { width: 50px; } .edit { padding: 34px 18px 110px; } .edit header { display: block; margin-bottom: 20px; } .edit header > p { margin-top: 12px; } .edit h4 { font-size: 35px; } .cds { grid-template-columns: 1fr 1fr; gap: 20px 12px; } .cd .caps { font-size: 8px; letter-spacing: .08em; } .cd h5 { min-height: 3.6em; font-size: 15px; } .pr { font-size: 11.5px; } .cds aside { grid-column: 1 / -1; aspect-ratio: auto; padding: 26px 22px; } .cds aside h5 { font-size: 32px; } }`,
  html: html`<div class="page">${hero}${edit}</div><div class="top">${header.replace('Wood · Resin · A little imagination', '<span>Wood · Resin · A little imagination</span><span>Objects &amp; furniture by Woodizm Studio</span>')}
<svg class="edge" aria-hidden="true"><defs><linearGradient id="rs" gradientUnits="userSpaceOnUse" x1="0" x2="460" spreadMethod="reflect"><stop stop-color="#0d7fb4"/><stop offset=".34" stop-color="#3fb4dc"/><stop offset=".56" stop-color="#dff8ff"/><stop offset=".72" stop-color="#5cc4e6"/><stop offset="1" stop-color="#1580ae"/></linearGradient><clipPath id="far"><rect x="-10" y="-4" height="40"/></clipPath></defs><g><path class="wd"/><path class="run" fill="url(#rs)" clip-path="url(#far)"/><path class="rim"/><circle class="tip" fill="url(#rs)"/></g></svg></div>`,
  start(c) {
    const top = c.$('.top'), box = c.$('.edge g'), run = c.$('rect'), tip = c.$('.tip'), shine = c.$('#rs');
    let w = 1, wave = 0, far = 0, at = 0, slim = null, stop = null, end = null;
    c.size((width) => {
      w = width; const xs = Array.from({ length: Math.ceil(w / 8) + 2 }, (_, i) => i * 8), up = xs.map((x) => `${x} ${edge(x).toFixed(2)}`);
      c.$('.wd').setAttribute('d', `M0-2L${up.join('L')}V-2Z`); c.$('.rim').setAttribute('d', `M${up.join('L')}`);
      c.$('.run').setAttribute('d', `M${up.join('L')}L${xs.reverse().map((x) => `${x} ${(edge(x) + deep(x)).toFixed(2)}`).join('L')}Z`); draw(0);
    });
    // the resin follows the reading with a little weight, and gathers at its front while it runs
    const draw = (v) => {
      const x = at * w, fat = Math.min(3.4, Math.abs(v) * 4); box.style.transform = `scaleY(${Math.max(0.002, wave).toFixed(3)})`; run.setAttribute('width', Math.max(0, x + 10));
      tip.setAttribute('cx', x.toFixed(1)); tip.setAttribute('cy', (edge(x) + deep(x) / 2).toFixed(1)); tip.setAttribute('r', (x > 3 ? deep(x) / 2 + 0.6 + fat : 0).toFixed(1)); shine.setAttribute('gradientTransform', `translate(${(at * 700).toFixed(0)})`);
    };
    const way = c.pass('.page', (y, t) => {
      far = clamp(t); const small = y > 120 ? true : y < 35 ? false : slim;
      if (small !== slim) { slim = small; top.classList.toggle('slim', !!slim); stop?.(); if (c.calm) wave = +!!slim; else stop = c.glide('turn', wave, +!!slim, (a) => { wave = a; draw(0); }); }
      if (c.calm) { at = far; draw(0); } else end ??= c.frame((dt) => { const was = at; at = mix(at, far, 1 - Math.exp(-dt * 9)); draw((at - was) / dt); if (Math.abs(far - at) < 0.0004) { at = far; draw(0); end(); end = null; } });
    });
    c.press('.logo', () => way.to(0)); c.press('[data-shop]', () => way.to(c.$('.edit').offsetTop - 60)); c.press('[data-cart]', () => c.note('Opens the bag')); c.press('[data-menu]', () => c.note('Opens the menu'));
  },
};
