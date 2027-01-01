// Daybreak Dashboard: the hour before the first meeting, with the sun standing for the week's
// goal. Colours, sky and figures are those of its demo (src/sites/daybreak.js). Every name and
// figure is made up, and they add up: change one and the others have to follow.
import { css, icon } from '../../kit.js';

export const ic = {
  play: (s = 16) => icon('<path d="M7 4.5v15l12-7.5z" fill="currentColor"/>', s),
  pause: (s = 16) => icon('<path d="M8 5v14M16 5v14"/>', s, 3.4),
  again: (s = 16) => icon('M4.5 12a7.5 7.5 0 1 1 2.4 5.5M4.5 18.5v-5h5', s, 2.1),
  tick: (s = 18) => icon('m5 12.5 4.5 4.5L19 7.5', s, 2.8),
  close: (s = 16) => icon('M6 6l12 12M18 6 6 18', s, 2.6),
  up: (s = 9) => icon('<path d="M12 5 21 19H3z" fill="currentColor" stroke="none"/>', s),
  into: (s = 22) => icon('M12 16V5M7.5 9 12 4.5 16.5 9M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3', s, 1.9),
  eye: (s = 18) => icon('<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>', s, 1.9),
  sheet: (s = 20) => icon('M6 3h8l4 4v14H6zM9 12h6M9 16h6M9 8h2', s, 1.8),
};

// Product lines: what each sold this week in lakh, how that compares with last week in percent,
// why, and its seven days up to yesterday, a Thursday. A day below zero is one the reason is about.
export const LINES = [
  { name: 'Kitchen', sold: 7.4, change: 19, why: 'Two new products did most of it.', days: [44, 58, 62, 50, 64, 74, 84] },
  { name: 'Baby care', sold: 4.9, change: 17, why: 'Last month’s buyers came back early.', days: [50, 62, 66, 54, 60, 72, 78] },
  { name: 'Snacks', sold: 3.5, change: -8, why: 'Its ads ran out of money on 3 of the last 7 days.', days: [64, 80, -34, 58, -26, -30, 72] },
  { name: 'Wellness', sold: 2.8, change: 17, why: 'A weekend offer lifted it, and it held.', days: [48, 82, 84, 66, 64, 68, 70] },
  { name: 'Home', sold: 2.2, change: 16, why: 'Marketplaces did most of the work.', days: [52, 66, 70, 58, 62, 70, 74] },
  { name: 'Fragrance', sold: 1.6, change: 23, why: 'Gift packs sold out on Sunday.', days: [56, 76, 84, 60, 58, 62, 66] },
  { name: 'Tea', sold: 0.9, change: 2, why: 'Steady. Nothing here needs you.', days: [58, 64, 66, 58, 60, 60, 62] },
  { name: 'Gifts', sold: 0.6, change: -3, why: 'A little quiet after the holidays.', days: [62, 68, 66, 56, 54, 56, 58] },
  { name: 'Pets', sold: 0.4, change: 11, why: 'Delivery apps brought in new buyers.', days: [46, 58, 62, 54, 60, 66, 70] },
  { name: 'Bags', sold: 0.3, change: -21, why: 'Two best sellers ran out on Monday.', days: [70, 84, 80, -34, -28, -26, -22] },
];
export const CHANNELS = ['Web', 'Market', 'Apps', 'Trade', 'Stores'];
export const DAYS = ['Friday', 'Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'];
export const lakh = (n) => n.toFixed(1);
export const chip = (n, rest = '') => `<span class="chip${n < 0 ? ' is-down' : ''}">${ic.up()}<b>${Math.abs(n)}%</b>${rest}</span>`;
// seven days as bars, with the ones the reason is about in amber
export const week = (days) => `<ol class="week">${days.map((v, i) => `<li class="${v < 0 ? 'is-out' : ''}" style="--i:${i};--v:${Math.abs(v)}"><i></i><span aria-hidden="true">${DAYS[i][0]}</span></li>`).join('')}</ol>`;
export const sun = '<i class="sun" aria-hidden="true"><i></i></i>';

export default {
  cls: 'dd',
  css: css`
.dd {
  --ink: #ebeef5; --ink-2: #b8becb; --ink-3: #98a0b1; --line: #272d40; --card: #111524; --high: #1b2138; --blue: #7c9fff; --sales: #4468f2; --lime: #c8f23c; --late: #f9667a; --warn: #ffb042; --down: #ff9a4a; --ring: #fff;
  --pop: cubic-bezier(.3, 1.5, .5, 1); --soft: cubic-bezier(.25, 1.18, .4, 1); --jelly: cubic-bezier(.3, 1.9, .5, 1);
  --head: 'Bricolage Daybreak', 'Geist', system-ui, sans-serif;
  color: var(--ink); font: 400 15px/1.4 'Geist', system-ui, sans-serif; letter-spacing: -.005em;
  background: radial-gradient(70% 80% at 98% 0, #6a4fe03d, transparent 70%), radial-gradient(60% 70% at 16% 106%, #2444e02e, transparent 70%), #090d1a;
}
.dd h3, .dd .h { font: 650 30px/1.04 var(--head); letter-spacing: -.02em; }
.dd h4 { font-size: 15px; line-height: 1.2; font-weight: 500; color: var(--ink-2); }
.card { position: relative; padding: 18px 20px; border-radius: 18px; background: var(--card); box-shadow: inset 0 0 0 1px var(--line); }
.big { font-weight: 620; letter-spacing: -.045em; line-height: 1; white-space: nowrap; font-variant-numeric: tabular-nums; } .big small { margin-left: .1em; font-size: .56em; letter-spacing: 0; color: var(--ink-2); }
.chip { display: inline-flex; align-items: center; gap: 5px; height: 26px; padding: 0 9px; border-radius: 9px; font-size: 14px; line-height: 1; white-space: nowrap; background: #0a3123; color: #7be3b3; } .chip b { font-weight: 640; } .chip.is-down { background: #4a2411; color: #ffb184; } .chip.is-down svg { rotate: 180deg; } .chip svg { transition: rotate .4s var(--pop); }
/* what can be chosen: one of a row is on */
.pick { display: flex; flex-wrap: wrap; gap: 8px; } .pick button { height: 44px; padding: 0 17px; border-radius: 14px; font-size: 15px; font-weight: 550; line-height: 1; white-space: nowrap; background: #ffffff12; box-shadow: inset 0 0 0 1px #ffffff24; transition: scale .45s var(--pop), background-color .16s, color .16s; } .pick button:is(:hover, .is-over) { background: #ffffff21; } .pick button[aria-checked='true'] { background: #fff; color: #0d1323; } .pick button:is(:active, .is-down) { scale: 1.05 .84; transition-duration: .08s; }
/* the white button, and the quiet one */
.go { position: relative; display: inline-flex; align-items: center; justify-content: center; gap: 9px; height: 52px; padding: 0 23px; border-radius: 16px; background: #fff; color: #070b2a; font-size: 17px; font-weight: 600; line-height: 1; letter-spacing: -.015em; white-space: nowrap; transition: scale .5s var(--jelly), background-color .2s, color .2s; } .go:is(:hover, .is-over) { scale: 1.04; } .go:is(:active, .is-down) { scale: 1.08 .82; transition-duration: .08s; }
.go.is-quiet { background: #ffffff1f; color: #fff; }
/* the sunrise */
.sky { background: radial-gradient(58% 92% at 100% 100%, #ff9a4a 0, #ff8c4ab8 26%, #e2609a6b 58%, transparent), radial-gradient(56% 60% at 56% 118%, #e2609ad9, transparent), radial-gradient(46% 60% at 0 0, #6a4fe09e, transparent), linear-gradient(163deg, #0b1158 0, #1a35c4 46%, #5b43cf 82%, #a8437f 108%); }
.sun { position: absolute; display: block; width: 0; height: 0; } .sun i { position: absolute; left: -105px; top: -105px; width: 210px; height: 210px; border-radius: 50%; background: radial-gradient(circle, #fff 0 17.5%, #fff6e4 21%, #ffe0b8db 27%, #ffbeb275 37%, #ec9ee233 49%, #d696ec12 60%, transparent 70%); } .sun i.is-landing { animation: dd-land .95s; }
@keyframes dd-land { 0% { scale: .84 1.2; } 30% { scale: .9 1.13; } 52% { scale: 1.13 .87; } 70% { scale: .96 1.05; } 86% { scale: 1.02 .98; } 100% { scale: 1; } }
.week { display: flex; align-items: flex-end; gap: 8px; } .week li { flex: 1; text-align: center; } .week i { display: block; height: calc(var(--v) * var(--bar, 1px)); border-radius: 6px; background: var(--sales); transform-origin: 50% 100%; } .week .is-out i { background: var(--down); } .week span { display: block; margin-top: 8px; font-size: 13px; line-height: 1; color: var(--ink-3); }`,
};
