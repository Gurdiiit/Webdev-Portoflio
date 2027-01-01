// Three bottles standing together. One press ties them with red thread and puts all three in.
import { again, css, html, pic, rupees } from '../../kit.js';
import store, { ic, sw } from './_store.js';
import { PACKS } from './_home.js';

const SUM = PACKS.reduce((n, p) => n + p.price, 0);
const BOW = 'M-3 0C-20-30-62-30-64-6S-26 14-3 2M3 0C22-30 60-28 62-5S28 14 3 2M-2 4C-6 16-18 22-20 40M2 4C8 18 20 24 18 42';
const thread = (d, len) => [['#fbf3df', 8.5], ['#650d1c', 6], ['#a3122a', 4.2]].map(([k, w]) => `<path class="tie" d="${d}" pathLength="1" stroke="${k}" stroke-width="${w}" style="${len}"/>`).join('');
export default {
  store,
  css: css`
.kit { position: absolute; inset: 0; margin: auto; width: min(440px, 100cqw - 32px); height: fit-content; } .kit-ph { height: 238px; align-items: flex-end; } .kit-ph .ph { width: 40%; height: 90%; margin: 0 -5.5%; background: center bottom / contain no-repeat; mix-blend-mode: multiply; transition: transform .7s cubic-bezier(.3, 1.4, .5, 1); } .kit-ph .ph:nth-child(1) { transform: translateX(-10%); } .kit-ph .ph:nth-child(3) { transform: translateX(10%); } .is-tied .ph:nth-child(1) { transform: translateX(7%) rotate(1.5deg) !important; } .is-tied .ph:nth-child(3) { transform: translateX(-7%) rotate(-1.5deg) !important; }
.cord { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; fill: none; stroke-linecap: round; } .tie { stroke-dasharray: 1 2; stroke-dashoffset: 1; opacity: 0; transition: stroke-dashoffset .55s cubic-bezier(.4, 0, .2, 1), opacity .1s; } .is-tied .tie { stroke-dashoffset: 0; opacity: 1; } .is-tied .bow .tie { transition-delay: .42s; } .knot { transform: scale(0); transform-box: fill-box; transform-origin: 50% 50%; transition: transform .4s cubic-bezier(.3, 1.7, .5, 1); } .is-tied .knot { transform: none; transition-delay: .5s; }
.kit-b { display: grid; grid-template-columns: 1fr auto; align-items: center; gap: 3px 16px; padding: 16px 20px 20px !important; } .kit-b strong { font-size: 21px; } .kit-b > span { grid-column: 1; color: #4f483f; font-size: 13.5px; } .kit-b .btn { grid-area: 1 / 2 / 3 / 3; min-width: 150px; } .btn b { font-weight: 700; } .sum { margin-right: 5px; color: #10231a; font-size: 17px; font-weight: 800; }
@container stage (max-width: 749px) { .kit .kit-ph { height: 212px !important; } .kit-b { padding: 14px 16px 16px !important; } .kit-b .btn { min-width: 128px; padding: 0 14px; } }
@container stage (max-height: 352px) { .kit .kit-ph { height: 180px !important; } }
@container stage (min-width: 750px) and (max-height: 412px) { .kit .kit-ph { height: 180px !important; } }
@container stage (max-width: 374px) and (max-height: 398px) { .kit .kit-ph { height: 168px !important; } }`,
  html: html`<article class="kit">${sw}<div class="kit-ph">${PACKS.map((p) => `<i class="ph" style="background-image:url(${pic(p.pic)})"></i>`).join('')}<svg class="cord" viewBox="0 0 400 238" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g>${thread('M74 150C130 162 270 162 326 150', '')}</g><g class="bow" transform="translate(200 157)">${thread(BOW, '')}<rect class="knot" x="-8" y="-7" width="16" height="14" rx="5" fill="#a3122a" stroke="#650d1c" stroke-width="1.4"/></g></svg></div>
<div class="kit-b"><strong class="hf">Three that go together</strong><span><b class="sum">${rupees(SUM)}</b> 3 bottles, 210 ml each</span><button class="btn btn-haldi" aria-pressed="false" data-kit>${sw}${ic('bag', 18)}<b>Add all three</b></button></div></article>`,
  start(c) {
    const kit = c.$('.kit'), b = c.$('[data-kit]');
    c.press('[data-kit]', () => { const on = kit.classList.toggle('is-tied'); b.setAttribute('aria-pressed', on); b.querySelector('b').textContent = on ? 'All three added' : 'Add all three'; again(b, 'tug-a'); });
    if (c.calm) { kit.classList.add('is-tied'); b.querySelector('b').textContent = 'All three added'; b.setAttribute('aria-pressed', true); }
    c.demo(async (d) => { await d.tap(b); });
  },
};
