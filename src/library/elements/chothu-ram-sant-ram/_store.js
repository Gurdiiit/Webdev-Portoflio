// Chothu Ram Sant Ram: steel glass and signal red, in the site's own dark scheme. Values from
// the theme (docs/source-notes/crsr.md).
import { css, icon } from '../../kit.js';

export const mark = (s = 40) => `<svg viewBox="0 0 64 64" width="${s}" height="${s}" fill="none" stroke-linecap="square" stroke-linejoin="miter" aria-hidden="true"><rect width="64" height="64" rx="9" fill="#1d292f"/><path d="M32 5v54M5 32h54" stroke="#70818a"/><path d="M24 12H13l-3 3v11l3 3h11M38 29V12h11l3 3v4l-3 3H38m8 0 7 7M24 38H13l-3 3v3l3 3h8l3 3v3l-3 3H10M38 56V39h11l3 3v4l-3 3H38m8 0 7 7" stroke="#f8fafb" stroke-width="3.2"/><path d="M54 5h5v11" stroke="#b42318" stroke-width="5"/></svg>`;
export const ic = {
  tray: (s = 21) => icon('M8 5H5v16h14V5h-3M9 3h6v4H9zM8 12h8M8 16h5', s),
  compare: (s = 21) => icon('M8 4H4v16h4M16 4h4v16h-4M8 9h8m-3-3 3 3-3 3M16 15H8m3-3-3 3 3 3', s),
  whatsapp: (s = 21) => icon('M20 11.5a8 8 0 0 1-12 7l-5 1 1-5A8 8 0 1 1 20 11.5ZM8 7c-3 3 4 10 7 7l-2-2-1 1-3-3 1-1Z', s),
  search: (s = 18) => icon('<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>', s, 1.7),
  close: (s = 20) => icon('m6 6 12 12M18 6 6 18', s, 1.7),
  menu: (s = 21) => icon('M4 7h16M4 12h16M4 17h16', s, 1.6),
  down: (s = 15) => icon('m6 9 6 6 6-6', s, 2),
  up: (s = 21) => icon('m7 12 5-5 5 5M12 7v11', s, 1.7),
  tick: (s = 14) => icon('m5 12.5 4.5 4.5L19 7.5', s, 2.4),
};
export const red = (label, attrs = '', cls = '') => `<button type="button" class="red ${cls}" ${attrs}><span>${label}</span><i>↗</i></button>`;

export default {
  cls: 'cr',
  css: css`
.cr {
  --page: #121719; --surface: #1a2226; --panel: #222d33; --ink: #edf3f5; --soft: #b7c6ce; --line: #3d4c54; --rim: #b9d3df38; --red: #f17c71; --ring: #ffb9b1;
  --glass: linear-gradient(135deg, #3d4e58c4, #1c292ed9 55%, #34454dc4); --e: cubic-bezier(.16, 1, .3, 1);
  background: var(--page); color: var(--ink); font: 400 14px/1.5 'IBM Plex Sans', system-ui, sans-serif;
}
.glass { background: var(--glass); border: 1px solid var(--rim); box-shadow: 0 12px 32px #00000055, inset 0 1px 0 #e1f5ff38, inset 0 -1px 0 #07101566; }
.eye { font-size: 11px; font-weight: 700; letter-spacing: .16em; text-transform: uppercase; color: var(--red); }
i { font-style: normal; }
.red { position: relative; display: inline-flex; align-items: center; justify-content: center; gap: 12px; height: 46px; padding: 0 18px; overflow: hidden; border-radius: 14px; border: 1px solid #ffc9c34d; color: #fff; font-size: 13.5px; font-weight: 700; white-space: nowrap; background: linear-gradient(135deg, #bd4237, #8f302a); box-shadow: inset 0 1px #ffd6d452, 0 7px 20px #00000040; transition: transform .35s var(--e), filter .3s; }
.red::before { content: ''; position: absolute; inset: 0; background: radial-gradient(110px at var(--x, 50%) 0%, #ffffff5c, transparent 80%); opacity: .5; transition: opacity .3s; }
.red i { transition: transform .4s var(--e); }
.red > * { position: relative; }
.red:is(:hover, .is-over) { transform: translateY(-1px); filter: brightness(1.07); }
.red:is(:hover, .is-over)::before { opacity: 1; }
.red:is(:hover, .is-over) i { transform: translate(3px, -3px); }
.red:is(:active, .is-down) { transform: scale(.965); transition-duration: .08s; }
input::-webkit-search-cancel-button { display: none; }
.quiet { display: inline-flex; align-items: center; justify-content: center; gap: 9px; height: 42px; padding: 0 15px; border-radius: 12px; border: 1px solid var(--rim); color: var(--ink); font-size: 13px; font-weight: 600; white-space: nowrap; background: var(--glass); box-shadow: 0 5px 14px #00000033, inset 0 1px #e1f5ff38; transition: transform .35s var(--e), border-color .3s, color .3s; }
.quiet:is(:hover, .is-over) { transform: translateY(-1px); border-color: #f17c71a8; }
.quiet:is(:active, .is-down) { transform: scale(.965); transition-duration: .08s; }
@keyframes cr-pop { 40% { transform: scale(1.5); } }
.pops { animation: cr-pop .45s var(--e); }
`,
};
