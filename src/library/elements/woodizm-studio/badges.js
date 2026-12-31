// A note stuck to the photograph. It can be picked up, and it goes back where it was.
import { css, html, loose, pic } from '../../kit.js';
import store from './_store.js';

export default {
  store, middle: true,
  css: css`
.w { position: relative; width: 292px; height: 212px; } .w > img { width: 100%; height: 100%; border-radius: 4px; object-fit: cover; } .flag { position: absolute; left: 12px; top: 12px; padding: 8px 11px; background: var(--cream); font-size: 9.5px; }
.stick { position: absolute; right: -6px; bottom: -12px; } .stick > div { width: 152px; padding: 14px 14px 12px; background: var(--blue); border: 1px solid #28728744; box-shadow: 4px 5px 0 #34251f26; rotate: 5deg; font-size: 10.5px; font-weight: 600; letter-spacing: .09em; line-height: 1.35; text-transform: uppercase; } .stick em { display: block; margin-top: 2px; font-size: 30px; text-transform: none; } .stick path { stroke-dasharray: 1; animation: scrib .9s .5s cubic-bezier(.4, 0, .2, 1) backwards; } @keyframes scrib { from { stroke-dashoffset: 1; } }`,
  html: html`<div class="w"><img src="${pic('woodizm-coasters')}" alt=""><span class="flag caps">The collection</span><div class="stick"><div>Nature has the best<em>ideas.</em><svg viewBox="0 0 100 12" width="92" height="11" fill="none" stroke="#34616a" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M2 7C22 2 40 3 58 5S88 8 97 4M12 10c20-3 44-3 66-1" pathLength="1"/></svg></div></div></div>`,
  start(c) { loose(c, c.$('.stick'), { reach: 90, turn: 0.12 }); },
};
