// The stone tray: WhatsApp, the chat, and back to the top.
import { css, html } from '../../kit.js';
import { ic } from './_store.js';

export const dock = html`<div class="dock stone" role="group" aria-label="In reach"><button aria-label="WhatsApp Tanjore" data-wa>${ic.whatsapp()}<span class="tip">WhatsApp Tanjore</span></button><button aria-label="Ask Tanjore" data-chat>${ic.chat()}<span class="tip">Ask Tanjore</span></button><button aria-label="Back to the top" data-top>${ic.up()}<span class="tip">Back to the top</span></button></div>`;
export const dockCss = css`
.dock { position: absolute; z-index: 20; right: 22px; bottom: 20px; display: flex; gap: 2px; padding: 6px; border-radius: 21px 27px; box-shadow: inset 0 1px #ffffff2e, inset 0 -2px 3px #0004, 0 12px 26px #25282552; } .dock button { position: relative; display: grid; place-items: center; width: 52px; height: 50px; border-radius: 16px 20px; transition: background-color .3s, transform .4s var(--e); } .dock button:is(:hover, .is-over) { background: #ffffff24; transform: translateY(-2px); } .dock button:is(:active, .is-down) { transform: scale(.88); transition-duration: .08s; }
.tip { position: absolute; bottom: calc(100% + 13px); right: 50%; padding: 7px 11px; border-radius: 9px; background: #303831; color: var(--pale); font-size: 12.5px; white-space: nowrap; opacity: 0; transform: translate(50%, 6px); pointer-events: none; transition: opacity .2s, transform .35s var(--e); } button:is(:hover, .is-over, :focus-visible) > .tip { opacity: 1; transform: translate(50%, 0); } .dock button:last-child .tip { right: 0; transform: translate(0, 6px); } .dock button:last-child:is(:hover, .is-over, :focus-visible) > .tip { transform: none; }
@container stage (max-width: 749px) { .dock { right: 12px; bottom: 12px; } }
@media (hover: none) { .tip { display: none; } }
`;
