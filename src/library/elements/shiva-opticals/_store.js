// Shiva Opticals: dark glass, thin light edges and champagne gold. Values from the theme
// (docs/source-notes/shiva.md). Night is how the store opens; .is-day is its other side.
import { css, icon, pic } from '../../kit.js';

export const ic = {
  arrow: (s = 18) => icon('M4 12h16m-6-6 6 6-6 6', s),
  search: (s = 21) => icon('<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>', s),
  person: (s = 21) => icon('<circle cx="12" cy="8" r="3.6"/><path d="M5 20c1-4 4-5.5 7-5.5s6 1.5 7 5.5"/>', s),
  bag: (s = 21) => icon('<path d="M5 7h14l1 14H4L5 7Z"/><path d="M8 8V6a4 4 0 0 1 8 0v2"/>', s),
  compare: (s = 21) => icon('M9 4H4v16h5M15 4h5v16h-5M9 8h6M9 16h6M12 5v14', s),
  sun: (s = 21) => icon('<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>', s),
  moon: (s = 21) => icon('M20.3 14.8A8.8 8.8 0 0 1 9.2 3.7a8.8 8.8 0 1 0 11.1 11.1Z', s),
  menu: (s = 21) => icon('M4 8h16M4 16h16', s),
  close: (s = 21) => icon('m6 6 12 12M18 6 6 18', s),
  plus: (s = 18) => icon('M12 5v14M5 12h14', s),
  down: (s = 16) => icon('m6 9 6 6 6-6', s),
  pin: (s = 20) => icon('<path d="M12 21c4.5-5 7-8.6 7-11.5a7 7 0 0 0-14 0C5 12.4 7.5 16 12 21Z"/><circle cx="12" cy="9.5" r="2.4"/>', s),
};
// The lens the "back to top" button fills as the page goes by.
export const LENS = 'M20 3.5C28.2 3.5 35.5 6.1 35.5 13.5c0 10.2-6.4 23-15.5 23S4.5 23.7 4.5 13.5C4.5 6.1 11.8 3.5 20 3.5Z';

export default {
  cls: 'sv',
  css: css`
.sv {
  --bg: #0d2325; --surface: #163234; --ink: #f5f3e9; --muted: #b3c1ba; --line: #3c5350; --ctl: #819c94; --gold: #d4bb8a; --gold-hi: #e6cc9b; --on-gold: #102b2d;
  --glass: #163234e6; --rim: #d7ead94d; --hi: inset 0 1px 0 #ebffe447, inset 0 -1px 0 #06171880; --drop: 0 16px 40px #0314164d; --ring: #b6dedb;
  --fill: linear-gradient(140deg, var(--gold), color-mix(in srgb, var(--gold) 90%, #163234));
  --e: cubic-bezier(.16, 1, .3, 1); --serif: 'Cormorant Garamond', Georgia, serif;
  background: var(--bg); color: var(--ink); font: 400 14px/1.5 'IBM Plex Sans', system-ui, sans-serif;
}
.sv.is-day, .is-day { --bg: #f6f5ef; --surface: #fffefa; --ink: #173d3d; --muted: #526563; --line: #d6ddd4; --ctl: #7e9188; --gold: #c5ab78; --gold-hi: #d3bc8e; --glass: linear-gradient(132deg, #fffefae0, #e6eee5d0 48%, #fffdf5e0); --rim: #ffffffdd; --hi: inset 0 1px 0 #fffffff0, inset 0 -1px 0 #8d9f8d30; --drop: 0 14px 34px #173d3d1a; --ring: #225e69; }
.glass { background: var(--glass); box-shadow: 0 0 0 1px var(--rim), var(--hi), var(--drop); }
.gold { display: inline-flex; align-items: center; justify-content: center; gap: 12px; height: 48px; padding: 0 23px; border-radius: 16px; color: var(--on-gold); font-weight: 600; white-space: nowrap; background: var(--fill); box-shadow: inset 0 1px #ffffff38, inset 0 -1px #0000001a, 0 5px 12px #0000001f; transition: transform .35s var(--e), filter .3s; }
.gold .i { transition: transform .4s var(--e); }
.gold:is(:hover, .is-over) { filter: brightness(1.08); transform: translateY(-1px); }
.gold:is(:hover, .is-over) .i { transform: translateX(4px); }
.gold:is(:active, .is-down) { transform: translateY(1px) scale(.97); transition-duration: .08s; }
.serif { font-family: var(--serif); font-weight: 500; letter-spacing: -.02em; line-height: 1.02; }
.brand { width: 200px; height: 33px; background: var(--ink); -webkit-mask: url(${pic('shiva-logo')}) 0 50% / contain no-repeat; mask: url(${pic('shiva-logo')}) 0 50% / contain no-repeat; }
.badge { position: absolute; display: grid; place-items: center; min-width: 17px; height: 17px; padding: 0 4px; border-radius: 17px; background: var(--gold); color: var(--on-gold); font-size: 10px; font-weight: 600; line-height: 1; }
@keyframes sv-pop { 40% { transform: scale(1.45); } }
.pops { animation: sv-pop .45s var(--e); }
`,
};

// Frame shapes, as the "find your frame of mind" cards draw them (viewBox 0 0 160 76). The
// lenses are first, so they can be tinted.
export const SHAPES = {
  round: ['Round', '<circle class="lens" cx="43" cy="39" r="23"/><circle class="lens" cx="117" cy="39" r="23"/><path d="M66 35c7-5 21-5 28 0M20 31l-9-4m129 4 9-4"/>'],
  oval: ['Oval', '<ellipse class="lens" cx="43" cy="40" rx="27" ry="20"/><ellipse class="lens" cx="117" cy="40" rx="27" ry="20"/><path d="M70 36c5-4 15-4 20 0M16 32l-8-3m136 3 8-3"/>'],
  rectangle: ['Rectangle', '<rect class="lens" x="13" y="23" width="58" height="34" rx="9"/><rect class="lens" x="89" y="23" width="58" height="34" rx="9"/><path d="M71 32c5-3 13-3 18 0M13 29l-7-2m141 2 7-2"/>'],
  square: ['Square', '<path class="lens" d="M20 17h43c5 0 8 3 8 8l-3 29c-1 5-4 8-9 8H26c-5 0-8-3-9-8l-4-29c0-5 3-8 7-8Zm77 0h43c5 0 8 3 8 8l-5 29c-1 5-4 8-9 8h-32c-5 0-8-3-9-8l-4-29c0-5 3-8 8-8Z"/><path d="M71 28c5-4 13-4 18 0M14 24l-7-2m140 2 7-2"/>'],
  aviator: ['Aviator', '<path class="lens" d="M14 25c4-7 42-9 51 0 8 9-3 37-16 39-13 1-33-18-35-31v-8Zm132 0c-4-7-42-9-51 0-8 9 3 37 16 39 13 1 33-18 35-31v-8Z"/><path d="M65 29c7-5 23-5 30 0M51 17h58M14 26l-7-2m139 2 7-2"/>'],
  cat: ['Cat eye', '<path class="lens" d="m12 20 9 31c3 11 30 15 40 3 7-8 11-21 8-26-7-9-31-4-57-8Zm136 0-9 31c-3 11-30 15-40 3-7-8-11-21-8-26 7-9 31-4 57-8Z"/><path d="M69 32c6-5 16-5 22 0M12 20l-5-3m141 3 5-3"/>'],
};
export const shape = (id, w = 120) => `<svg class="shape" viewBox="0 0 160 76" width="${w}" height="${(w * 76) / 160}" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SHAPES[id][1]}</svg>`;
