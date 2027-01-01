// Both sides: everything has a front and a back. In front a customer sees the element; the back
// says how it works, in which project, and how much code of its own it has.
import { readFileSync } from 'node:fs';
import { WORDS, index, esc } from '../../markup.js';
import { around, end } from '../around.js';

const logo = readFileSync('src/v2/shared/brand/sides-logo.svg', 'utf8');
const opening = () => `<header class="lb-open" data-open-room>
<canvas class="wall" data-wall aria-hidden="true"></canvas>
<div class="lb-say"><h1 data-title>${WORDS.title}</h1><p>${WORDS.line}</p>${index()}</div>
<div class="sign" data-sign aria-hidden="true"></div>
</header>`;

// A fact that names a project stands on that project's card. The others go to the first cards
// that are still free; where one card has the whole width, all that concern it are on it.
const ABOUT = { 'khadi-india': /Khadi/, 'shiva-opticals': /Shiva/, tanjore: /Tanjore/, 'chothu-ram-sant-ram': /Chothu/, 'woodizm-studio': /Woodizm/ };
export function share(e) {
  const on = Object.fromEntries(e.in.map((s) => [s, []])), names = (fact) => e.in.filter((s) => ABOUT[s].test(fact)), all = e.more || [];
  const alone = e.lay === 'wide' || e.lay === 'pan';
  for (const fact of all) for (const s of names(fact)) on[s].push(fact);
  for (const fact of all.filter((f) => !names(f).length)) {
    if (alone) for (const s of e.in) on[s].push(fact);
    else on[e.in.reduce((a, b) => (on[b].length < on[a].length ? b : a))].push(fact);
  }
  return on;
}
// 0.5 with its point as one round dot; the type's own point is a cross of five
const big = (n) => n.replace('.', '<i>.</i>');
const back = (e, store, kb) => `<div class="lb-back" hidden>${share(e)[store].map((f) => `<p class="lb-back__fact">${esc(f)}</p>`).join('')}<p class="lb-back__size"><b>${big(kb)}</b> KB of its own code</p></div>`;
const turn = '<button type="button" class="lb-turn" data-turn aria-pressed="false"><i class="disc"></i>' + WORDS.more + '</button>';

export default ({ page, weigh }) => around(logo, page({ opening: opening(), end: end(), weigh, back, turn }));
