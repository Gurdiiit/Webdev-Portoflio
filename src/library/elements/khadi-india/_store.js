// Khadi India: cloth, stitches and herbs. The stylesheet is the theme's own, fitted to a stage.
import base from '../../../khadi/theme/base.css?inline';
import { adapt, css, pic } from '../../kit.js';

// The running stitch round a piece of cloth, and the icons the theme draws.
export const sw = '<svg class="sw" aria-hidden="true"><rect/></svg>';
const PATHS = {
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  down: '<path d="M6 9l6 6 6-6"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>',
  heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  bag: '<path d="M5 8h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h10"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  tick: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
};
export const ic = (name, size = 20) => `<svg class="ic" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true">${PATHS[name]}</svg>`;
export const x = '<svg class="xst" viewBox="0 0 10 10" aria-hidden="true"><path d="M1 1l8 8M9 1L1 9"/></svg>';

export default {
  cls: 'paper th-fr bf-fg lf-gm gs-l kh',
  css: css`
:host { --tx-haldi: url(${pic('khadi-tex-haldi')}); --tx-khadi-ivory: url(${pic('khadi-tex-ivory')}); --tx-khadi-raw: url(${pic('khadi-tex-raw')}); --tx-khadi-neem-l: url(${pic('khadi-tex-neem')}); }
${adapt(base).replaceAll("'Fraunces'", "'Fraunces Khadi','Fraunces'")}
.kh { background: #fbf8f2 var(--tx-khadi-ivory) 0 0 / 240px; color: #10231a; font-family: var(--bf); --ring: #a3122a; }
.logo { background-image: url(${pic('khadi-logo')}); }
`,
};
