// Woodizm Studio: walnut, blue resin and paper. Values from docs/source-notes/woodizm.md.
import { css, icon, pic } from '../../kit.js';

export const star = (s = 14) => `<svg class="star" viewBox="0 0 24 24" width="${s}" height="${s}" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6 5.6 18.4"/></svg>`;
export const ic = {
  search: (s = 20) => icon('<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>', s, 1.5),
  close: (s = 20) => icon('m6 6 12 12M18 6 6 18', s, 1.5),
  menu: (s = 22) => icon('M4 8h16M4 16h16', s, 1.5),
  down: (s = 16) => icon('m6 9 6 6 6-6', s, 1.5),
};
// The wood button: the whole surface is a walnut slab that ends in blue resin.
export const wood = (label, attrs = '', cls = '') => `<button type="button" class="wood ${cls}" ${attrs}><span>${label}</span><i>↗</i></button>`;

export default {
  cls: 'wz',
  css: css`
.wz {
  --paper: #e9dfcb; --cream: #f5efdf; --ink: #34251f; --muted: #6c5b50; --blue: #88d8ee; --line: #34251f30; --dark: #352b27; --ring: #34616a;
  --e: cubic-bezier(.16, 1, .3, 1); --serif: 'Fraunces', Georgia, serif;
  background: var(--paper); color: var(--ink); font: 400 14px/1.5 'DM Sans', system-ui, sans-serif;
}
.serif { font-family: var(--serif); font-weight: 500; letter-spacing: -.045em; line-height: 1.02; }
em { font: italic 400 1em/1 Georgia, 'Times New Roman', serif; letter-spacing: -.02em; }
.caps { font-size: 10.5px; font-weight: 600; letter-spacing: .15em; text-transform: uppercase; }
.wz i { font-style: normal; }
.wood { position: relative; display: block; width: 260px; height: 79px; padding: 0 0 3px 34px; text-align: left; color: #fff8df; font-size: 14px; font-weight: 700; text-shadow: 0 1px 3px #000, 0 0 6px #2b160e; background: url(${pic('woodizm-button')}) center / 100% 100% no-repeat; filter: drop-shadow(0 5px 4px #34251f45); transition: transform .4s var(--e); }
.wood i { position: absolute; right: 13%; top: 50%; translate: 0 -58%; font-size: 23px; color: #082e40; text-shadow: none; transition: transform .25s; }
.wood::after { content: ''; position: absolute; right: 4%; top: 12%; bottom: 16%; width: 30%; border-radius: 30% 40% 40% 30%; background: linear-gradient(120deg, transparent 20%, #d5faffb0, transparent 80%); opacity: 0; transform: translateX(-12px); transition: opacity .25s, transform .5s; }
.wood:is(:hover, .is-over) { transform: translateY(-2px); }
.wood:is(:hover, .is-over)::after { opacity: 1; transform: translateX(6px); }
.wood:is(:hover, .is-over) i { transform: translate(3px, -3px); }
.wood:is(:active, .is-down) { transform: translateY(1px) scale(.97); transition-duration: .08s; }
@keyframes wz-pop { 40% { transform: scale(1.4); } }
.pops { animation: wz-pop .45s var(--e); }
`,
};
