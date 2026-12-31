// The glass dock: compare, tray, day or night, and a lens that fills as the page goes by.
import { css, html } from '../../kit.js';
import { LENS, ic } from './_store.js';

export const lens = html`<svg class="lens" viewBox="0 0 40 40" width="27" height="27" fill="none" aria-hidden="true"><path class="ring" d="${LENS}"/><path class="fill" d="${LENS}" pathLength="1"/><path class="up" d="M20 28V13m-6 6 6-6 6 6"/></svg>`;
export const dock = html`<div class="dock glass" role="group" aria-label="In reach"><button data-compare-all>${ic.compare()}<i class="badge" data-compared>0</i><span>Compare</span></button><button data-cart>${ic.bag()}<i class="badge" data-count>0</i><span>Cart</span></button><button aria-label="Day or night" data-turn><span class="sky">${ic.sun()}${ic.moon()}</span></button><button data-top>${lens}<span>Top</span></button></div>`;
export const dockCss = css`
.dock { position: absolute; z-index: 20; left: 16px; bottom: 16px; display: flex; gap: 4px; padding: 5px; border-radius: 22px; } .sv:not(.is-day) .dock { background: linear-gradient(125deg, #26474af7, #142f31f9); }
.dock button { position: relative; display: grid; align-content: center; justify-items: center; gap: 2px; min-width: 54px; height: 56px; padding: 0 6px; border-radius: 16px; font-size: 12px; font-weight: 500; line-height: 1.2; transition: background-color .25s, transform .35s var(--e); } .dock button:is(:hover, .is-over) { background: color-mix(in srgb, var(--ink) 11%, transparent); transform: translateY(-1px); } .dock button:is(:active, .is-down) { transform: scale(.93); transition-duration: .08s; } .dock .badge { top: 3px; right: 7px; font-style: normal; }
.sky { position: relative; width: 24px; height: 24px; overflow: hidden; } .sky .i { position: absolute; inset: 0; margin: auto; transition: transform .6s var(--e), opacity .3s; } .sky .i:last-child { transform: translateY(26px) rotate(-40deg); opacity: 0; } .is-day .sky .i:first-child { transform: translateY(-26px) rotate(60deg); opacity: 0; } .is-day .sky .i:last-child { transform: none; opacity: 1; }
.lens { margin: -3px 0 -2px; stroke-linecap: round; stroke-linejoin: round; } .ring { stroke: var(--ctl); stroke-width: 2.4; opacity: .7; } .fill { stroke: var(--gold); stroke-width: 3; stroke-dasharray: 1 2; stroke-dashoffset: calc(1 - var(--t, 0)); } .up { stroke: currentColor; stroke-width: 2.4; }
@container stage (max-width: 749px) { .dock { left: 10px; bottom: 10px; } .dock button { min-width: 49px; height: 54px; font-size: 11.5px; } }
`;
