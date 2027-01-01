// Three questions everybody asks sit ready as buttons. A typed question is matched to the same
// short list, and anything that is not on it is sent on to a person.
import { clamp, css, html } from '../../kit.js';
import store, { go, ic, kolam } from './_store.js';
import { dock, dockCss } from './_dock.js';
import { hero, homeCss } from './_home.js';

const HOURS = 'The café lists 9 am to 11 pm. Please check today’s hours before you set out.';
const CATER = 'Catering has its own enquiry. Tell the café the date, the place and how many people.';
const ASK = [['Opening hours', HOURS], ['Catering', CATER], ['My enquiry', 'Type your enquiry number and I will look for the latest on it.']];
const KNOWS = [
  [/veg|egg|meat|chicken/i, 'Everything at Tanjore is vegetarian.'],
  [/hour|open|close|time|late|today/i, HOURS],
  [/cater|party|wedding|office|guests/i, CATER],
  [/franchis/i, 'Franchising has its own enquiry. You find it under “In good company” in the menu.'],
  [/where|address|gk|reach|location|come/i, 'GK1, M Block, in South Delhi.'],
  [/menu|dosa|idli|uttapam|thali|coffee|food|eat|breakfast/i, 'Breakfast, dosa, uttapam, rice and thali, sweet bites and coffee. The menu page has all of it.'],
  [/^\W*\d{3,}\W*$/, 'In the real chat this looks up the enquiry with that number.'],
];
const ELSE = 'That one is not on my list. For a personal reply, please send an enquiry.';
export default {
  store,
  css: homeCss + dockCss + css`
.page .copy h4 { font-size: 46px; } .page .copy { left: 5%; }
.panel { position: absolute; right: 22px; bottom: 96px; width: 392px; height: calc(100% - 114px); display: flex; flex-direction: column; border-radius: 28px; background: var(--surface); box-shadow: 0 0 0 1px var(--line), 0 20px 46px #2528253d; overflow: hidden; transform-origin: calc(100% - 92px) calc(100% + 34px); } .panel header { position: relative; display: flex; align-items: center; justify-content: space-between; padding: 15px 14px 15px 22px; overflow: hidden; } .panel h4 { font-size: 26px; } .panel header p { font-size: 13px; opacity: .85; } .panel header .kolam { position: absolute; right: 44px; top: -34px; width: 150px; opacity: .16; } .x { position: relative; display: grid; place-items: center; width: 42px; height: 42px; border-radius: 50%; box-shadow: inset 0 0 0 1px #fafbf973; transition: transform .45s var(--e); } .x:is(:hover, .is-over) { transform: rotate(90deg); }
.log { flex: 1; display: flex; flex-direction: column; gap: 9px; min-height: 0; padding: 16px 16px 6px; overflow: hidden auto; overscroll-behavior: contain; scrollbar-width: none; } .log > :first-child { margin-top: auto; } .m { max-width: 86%; padding: 10px 15px; border-radius: 20px 20px 20px 6px; background: #eff1ee; font-size: 14.5px; line-height: 1.45; animation: m .45s var(--e) backwards; transform-origin: 0 100%; } .m.me { align-self: flex-end; border-radius: 20px 20px 6px 20px; background-color: #7b1c13; color: var(--pale); transform-origin: 100% 100%; } @keyframes m { from { opacity: 0; transform: translateY(10px) scale(.94); } }
.dots { display: flex; gap: 5px; padding: 15px 17px; } .dots i { width: 7px; height: 7px; border-radius: 50%; background: var(--stone); animation: dot .9s infinite; } .dots i:nth-child(2) { animation-delay: .14s; } .dots i:nth-child(3) { animation-delay: .28s; } @keyframes dot { 0%, 60%, 100% { transform: none; opacity: .4; } 30% { transform: translateY(-5px); opacity: 1; } }
.chips { display: flex; gap: 7px; padding: 8px 16px 4px; } .chips button { height: 36px; padding: 0 13px; border: 1px solid var(--red); border-radius: 12px; color: var(--red); font-size: 13px; font-weight: 600; white-space: nowrap; transition: background-color .2s, color .2s, transform .35s var(--e); } .chips button:is(:hover, .is-over) { background: var(--red); color: var(--pale); } .chips button:is(:active, .is-down) { transform: scale(.94); } .hint { padding: 6px 18px 0; color: var(--muted); font-size: 11.5px; line-height: 1.4; }
.type { display: flex; gap: 8px; padding: 10px 14px 14px; } .type input { flex: 1; min-width: 0; height: 46px; padding: 0 16px; border: 1px solid var(--field); border-radius: 14px; background: #fff; font-size: 16px; outline: none; } .type input:focus { border-color: var(--red); box-shadow: 0 0 0 3px #7b1c1326; } .type button { flex: none; display: grid; place-items: center; width: 46px; height: 46px; border-radius: 50%; transition: transform .35s var(--e); } .type button:is(:active, .is-down) { transform: scale(.88); } .type .go { box-shadow: none; } .type .go svg { width: 18px; height: 18px; }
.dock [data-chat][aria-expanded='true'] { background: #ffffff2e; }
@container stage (max-width: 749px) { .panel { right: 12px; bottom: 84px; width: min(392px, 100cqw - 24px); height: calc(100% - 96px); border-radius: 24px; } .panel h4 { font-size: 24px; } .chips { padding: 8px 12px 2px; gap: 6px; } .chips button { padding: 0 11px; font-size: 12.5px; } }
@container stage (max-width: 345px) { .chips { gap: 5px; } .chips button { padding: 0 9px; font-size: 12px; } }`,
  html: html`<div class="page" inert>${hero}</div><section class="panel" role="dialog" aria-label="Ask Tanjore" inert style="visibility:hidden"><header class="terra">${kolam()}<div><h4 class="serif">Vanakkam! Ask Tanjore</h4><p>Menu, cafés and thoughtful help</p></div><button class="x" aria-label="Close" data-shut>${ic.close(18)}</button></header>
<div class="log" role="log" aria-label="The conversation" tabindex="0"><p class="m">Welcome to Tanjore. I can help with our menu, hours, cafés, catering, franchising and enquiry updates.</p></div>
<div class="chips">${ASK.map(([q], i) => `<button data-ask="${i}">${q}</button>`).join('')}</div><p class="hint">Please leave personal details out of this chat.</p><form class="type"><input aria-label="Ask about Tanjore" placeholder="Ask about Tanjore…" autocomplete="off"><button class="terra" aria-label="Send">${go}</button></form></section>${dock}`,
  start(c) {
    const panel = c.$('.panel'), log = c.$('.log'), open = c.$('[data-chat]'), box = c.$('.type input');
    let t = 0, stop = null, up = false;
    const put = (x) => { t = x; const k = clamp(x, 0, 1.2); panel.style.transform = `scale(${(0.5 + 0.5 * k).toFixed(3)})`; panel.style.opacity = clamp(x * 1.7).toFixed(2); panel.style.visibility = x > 0.02 ? 'visible' : 'hidden'; };
    const show = (on) => { up = on; open.setAttribute('aria-expanded', on); panel.toggleAttribute('inert', !on); stop?.(); stop = c.glide(on ? 'pop' : 'tap', t, on ? 1 : 0, put, () => { stop = null; }); };
    const add = (text, cls = '') => { const p = Object.assign(document.createElement('p'), { className: `m ${cls}`, textContent: text }); log.append(p); log.scrollTo({ top: log.scrollHeight, behavior: 'smooth' }); return p; };
    const reply = (text) => { const p = add('', 'dots'); p.innerHTML = '<i></i><i></i><i></i>'; c.after(c.calm ? 0 : 850, () => { p.remove(); add(text); }); };
    const ask = (q, a) => { add(q, 'me terra'); c.after(260, () => reply(a)); };
    c.press('[data-ask]', (b) => ask(...ASK[+b.dataset.ask]));
    c.on('.type', 'submit', (e) => { e.preventDefault(); const q = box.value.trim(); if (!q) return; box.value = ''; ask(q, (KNOWS.find(([k]) => k.test(q)) || [0, ELSE])[1]); c.hold(false); });
    c.on(box, 'input', () => c.hold(!!box.value));
    c.press('[data-chat]', () => show(!up));
    c.press('[data-shut]', () => { show(false); open.focus({ preventScroll: true }); });
    c.press('[data-wa]', () => c.note('Opens WhatsApp')); c.press('[data-top]', () => c.note('Goes back to the top'));
    if (c.calm) { put(1); up = true; panel.removeAttribute('inert'); open.setAttribute('aria-expanded', true); add(ASK[0][0], 'me terra'); add(HOURS); } else c.after(250, () => show(true));
    c.demo(async (d) => { await d.wait(500); await d.tap('[data-ask="0"]'); await d.wait(2400); await d.type(box, 'Is it all vegetarian?'); await d.tap('.type button'); });
  },
};
