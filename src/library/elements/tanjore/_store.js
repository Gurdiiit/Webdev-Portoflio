// Tanjore: banana leaf, terracotta and stone. Values from the theme (docs/source-notes/tanjore.md).
import { css, icon, pic } from '../../kit.js';

const LEAF = 'M1 44C21 11 79 2 144 6c68 3 124 16 155 30-23 30-79 43-148 39C84 72 29 61 1 44Z';
const mask = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 300 80' preserveAspectRatio='none'%3E%3Cpath d='${LEAF}'/%3E%3C/svg%3E")`;
const veins = `<svg class="veins" viewBox="0 0 300 80" preserveAspectRatio="none" fill="none" stroke-linecap="round" aria-hidden="true"><path class="rib" d="M7 13C88 27 206 51 292 66" pathLength="1" stroke="#b6ca79" stroke-opacity=".68" stroke-width="1.7"/><path d="M33 18 36 3m15 19L58 3m14 23L81 5m12 25 12-24m10 29 14-27m7 31 17-29m7 33 19-28m3 32 21-24m1 28 22-20m0 25 20-15M37 19 18 29m40-6L32 42m46-15L52 52m48-21L75 60m47-24-22 30m45-25-19 30m41-26-15 30m36-26-10 28m32-23-5 23m27-19v20m22-15 3 13" stroke="#b6ca79" stroke-opacity=".34" stroke-width=".8"/><path d="M15 12C91 9 209 20 267 51" stroke="#f1f4bc" stroke-opacity=".12" stroke-width="1.2"/></svg>`;
export const go = '<i class="go"><svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h16m-6-6 6 6-6 6"/></svg></i>';
export const leaf = (label, attrs = '', cls = '') => `<button type="button" class="leaf ${cls}" ${attrs}><span class="leaf-in">${veins}</span><span>${label}</span>${go}</button>`;
export const clay = (label, attrs = '') => `<button type="button" class="clay" ${attrs}><span>${label}</span>${go}</button>`;
export const ic = {
  whatsapp: (s = 24) => icon('<path d="M20 11.5a8 8 0 0 1-12 7l-5 1 1-5A8 8 0 1 1 20 11.5Z"/><path d="M8 7c-3 3 4 10 7 7l-2-2-1 1-3-3 1-1Z"/>', s),
  chat: (s = 24) => icon('<path d="M20 11a8 8 0 0 1-8 8H5l-3 3V11a9 9 0 0 1 18 0Z"/><path d="M7 10h9M7 14h6"/>', s),
  up: (s = 24) => icon('M12 19V5m-6 6 6-6 6 6', s),
  down: (s = 14) => icon('m6 9 6 6 6-6', s, 2.2),
  search: (s = 18) => icon('<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>', s, 1.8),
  close: (s = 20) => icon('m6 6 12 12M18 6 6 18', s, 1.8),
  menu: (s = 22) => icon('M4 8h16M4 16h16', s, 1.7),
  sun: (s = 20) => icon('<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>', s),
  moon: (s = 20) => icon('M20.3 14.8A8.8 8.8 0 0 1 9.2 3.7a8.8 8.8 0 1 0 11.1 11.1Z', s),
};
// the kolam is drawn in ivory; on pale clay it turns to terracotta
export const kolam = (cls = '') => `<img class="kolam ${cls}" src="${pic('tanjore-kolam')}" alt="">`;

export default {
  cls: 'tj',
  css: css`
.tj {
  --page: #f5f5f4; --surface: #fdfdfc; --pale: #fafbf9; --ink: #252825; --muted: #5b605c; --line: #c8cec8; --field: #737d73; --red: #7b1c13; --leaf: #354d2c; --stone: #414644; --ring: #7b1c13;
  --e: cubic-bezier(.16, 1, .3, 1); --serif: 'Cormorant Garamond', Georgia, serif;
  color: var(--ink); font: 400 14px/1.5 'DM Sans', system-ui, sans-serif; background-color: var(--page);
  background-image: radial-gradient(circle at 44px 60px, #25282559 1.1px, transparent 1.9px), radial-gradient(circle at 192px 24px, #25282540 1px, transparent 1.7px), radial-gradient(circle at 262px 176px, #25282559 1.2px, transparent 2px), radial-gradient(circle at 116px 236px, #2528254d 1px, transparent 1.8px);
  background-size: 320px 288px;
}
.terra { color: var(--pale); background: #7b1c13 url(${pic('tanjore-tex-terracotta')}) 0 0 / 512px; }
.stone { color: var(--pale); background: #414644 url(${pic('tanjore-tex-stone')}) 0 0 / 512px; }
.serif { font-family: var(--serif); font-weight: 500; letter-spacing: -.022em; line-height: 1.06; }
.serif em, em.serif { font-style: italic; font-weight: 400; color: var(--red); }
.go { flex: none; display: grid; place-items: center; width: 20px; height: 20px; border-radius: 50%; box-shadow: inset 0 0 0 1px currentColor; font-style: normal; transition: transform .4s var(--e); }
.leaf { position: relative; isolation: isolate; display: inline-flex; align-items: center; gap: 10px; height: 46px; padding: 0 23px 0 30px; color: var(--pale); font-size: 13.5px; font-weight: 600; white-space: nowrap; filter: drop-shadow(0 6px 8px #25282536); transition: transform .5s var(--e); }
.leaf-in { position: absolute; inset: -7px -8px; z-index: -1; background: #354d2c url(${pic('tanjore-tex-leaf')}) -225px 50% / 340px; transition: background-position .9s var(--e), filter .4s; -webkit-mask: ${mask} center / 100% 100% no-repeat; mask: ${mask} center / 100% 100% no-repeat; }
.veins { position: absolute; inset: 0; width: 100%; height: 100%; }
.rib { stroke-dasharray: 1; }
.leaf:is(:hover, .is-over) { transform: translateY(-1px) rotate(-1.5deg); }
.leaf:is(:hover, .is-over) .leaf-in { background-position: -186px 50%; filter: brightness(1.14); }
.leaf:is(:hover, .is-over) .rib { animation: tj-rib .9s var(--e); }
.leaf:is(:hover, .is-over) .go, .clay:is(:hover, .is-over) .go { transform: translateX(3px); }
.leaf:is(:active, .is-down), .clay:is(:active, .is-down) { transform: scale(.955); transition-duration: .08s; }
@keyframes tj-rib { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
.clay { display: inline-flex; align-items: center; gap: 10px; height: 42px; padding: 0 12px 0 18px; border-radius: 25px; color: var(--pale); font-size: 13.5px; font-weight: 600; white-space: nowrap; background: #7b1c13 url(${pic('tanjore-tex-terracotta')}) 40px 60px / 512px; box-shadow: inset 0 1px #fff4ee57, inset 0 -2px 2px #3b0d0c4d, 0 5px 14px #25282529; transition: transform .5s var(--e), filter .3s; }
.clay:is(:hover, .is-over) { filter: brightness(1.15); transform: translateY(-1px); }
.kolam.is-red { filter: brightness(0) saturate(100%) invert(14%) sepia(63%) saturate(2600%) hue-rotate(352deg) brightness(88%); }
`,
};
