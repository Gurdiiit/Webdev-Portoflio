// The three round buttons at the foot of every page, and the hairline ring round them.
import { css, html } from '../../kit.js';
import { ic } from './_store.js';

export const dock = html`<div class="dock glass" role="group" aria-label="In reach"><button aria-label="Enquiry tray" data-tray>${ic.tray()}<b class="n" data-count hidden>0</b><span class="tip">Enquiry tray</span></button><button aria-label="Compare" data-compare-all>${ic.compare()}<b class="n" data-compared hidden>0</b><span class="tip">Compare</span></button><button class="wa" aria-label="WhatsApp" data-note="Opens WhatsApp">${ic.whatsapp()}<span class="tip">WhatsApp</span></button></div>`;
export const dockCss = css`
.dock { position: absolute; z-index: 20; right: 20px; bottom: 20px; display: flex; gap: 3px; padding: 5px; border-radius: 60px; background: linear-gradient(135deg, #34454ff5, #1c292ef7 55%, #2c3d46f5); } .dock button { position: relative; display: grid; place-items: center; width: 46px; height: 46px; border-radius: 50%; transition: background-color .25s, transform .4s var(--e); } .dock button:is(:hover, .is-over) { background: #ffffff1a; } .dock button:is(:active, .is-down) { transform: scale(.88); transition-duration: .08s; } .dock .wa { color: #5fd8a8; }
.n { position: absolute; right: 1px; top: 1px; display: grid; place-items: center; min-width: 18px; height: 18px; padding: 0 4px; border-radius: 18px; background: #c33a2f; color: #fff; font-size: 10.5px; font-weight: 700; line-height: 1; box-shadow: 0 0 0 2px #26343c; }
.tip { position: absolute; bottom: calc(100% + 12px); left: 50%; padding: 6px 10px; border-radius: 9px; background: #f2f8fb; color: #1d292f; font-size: 12px; font-weight: 600; white-space: nowrap; opacity: 0; transform: translate(-50%, 6px); pointer-events: none; transition: opacity .2s, transform .35s var(--e); } .dock button:last-child .tip { left: auto; right: 0; transform: translate(0, 6px); } button:is(:hover, .is-over, :focus-visible) > .tip { opacity: 1; transform: translate(-50%, 0); } .dock button:last-child:is(:hover, .is-over, :focus-visible) > .tip { transform: none; }
@container stage (max-width: 749px) { .dock { right: 12px; bottom: 12px; } }
@media (hover: none) { .tip { display: none; } }
`;
