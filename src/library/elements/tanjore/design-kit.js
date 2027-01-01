// The shop's design kit. Colours, materials, movement, shadow and grain are set once and every
// button, the header and the footer follow. One button may leave the family and come back.
import { clamp, css, html, pic } from '../../kit.js';
import store, { ic } from './_store.js';

const COLOURS = {
  signature: ['Clay and leaf', { page: '#f5f5f4', ink: '#252825', clay: '#7b1c13', leaf: '#354d2c', stone: '#414644', muted: '#5b605c' }, 0],
  deep: ['Deep fired', { page: '#f1f2ef', ink: '#252825', clay: '#4d2019', leaf: '#22331f', stone: '#383d39', muted: '#555f53' }, 0.58],
  evening: ['Evening', { page: '#202422', ink: '#f3f4f2', clay: '#7b1c13', leaf: '#354d2c', stone: '#414644', muted: '#c6cec7' }, 0],
};
const MATERIALS = {
  leaf: ['Banana leaf', 'leaf', 'tex-leaf'], 'leaf-fine': ['Banana leaf, fine veins', 'leaf', 'tex-leaf', 'cut-leaf'],
  clay: ['Fired terracotta', 'clay', 'tex-terracotta'], 'clay-etched': ['Terracotta, etched edge', 'clay', 'tex-terracotta', 'cut-clay'],
  stone: ['Honed grey stone', 'stone', 'tex-stone'], 'stone-cut': ['Stone, fine lines', 'stone', 'tex-stone', 'cut-stone'],
  ivory: ['Speckled clay', 'page', ''],
};
const WHAT = { primary: 'Main buttons', secondary: 'Second buttons', header: 'Header', foot: 'Footer and tray', local: 'One button' };
const MOVES = { touch: 'Touch', quiet: 'Quiet', unfurl: 'Unfurl', still: 'Still' };
const SHADOWS = {
  shallow: ['Shallow', '0 3px 9px #18241933, inset 0 1px 0 #fafbf930', '0 3px 4px #18241940'],
  grounded: ['Grounded', '0 7px 15px #1824195c, inset 0 1px 1px #fafbf94d, inset 0 -2px 4px #10181050', '0 7px 8px #1824196b'],
  pressed: ['Engraved', 'inset 0 3px 7px #101810b0, inset 0 -1px 0 #fafbf945', '0 0 0 #0000'],
  none: ['None', '0 0 0 #0000', '0 0 0 #0000'],
};
const BASE = { primary: 'leaf', secondary: 'clay', header: 'clay', foot: 'stone' };
const light = (hex) => { const [r, g, b] = hex.match(/\w\w/g).map((x) => parseInt(x, 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return r * 0.2126 + g * 0.7152 + b * 0.0722; };
const contrast = (a, b) => { const x = light(a), y = light(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const btn = (on, label, note, more = '') => html`<button type="button" class="b is-${on === 'local' ? 'primary' : on}" data-on="${on}" data-note="${note}" ${more}><i class="mt"></i><span>${label}</span></button>`;
const chips = (key, list) => Object.entries(list).map(([id, v]) => `<button type="button" data-${key}="${id}" aria-pressed="false">${[v].flat()[0]}</button>`).join('');

export default {
  store,
  css: css`
.kit { position: absolute; inset: 0; display: grid; grid-template-columns: 352px 1fr; background: #e5e8e3; }
.pn { display: flex; flex-direction: column; gap: 10px; padding: 20px 22px 18px; background: #f8f9f6; border-right: 1px solid #ccd2ca; overflow: hidden; } .pn h4 { margin-bottom: 2px; font-size: 27px; } .pn p { margin: 0; }
.g { display: grid; gap: 5px; } .g > b { display: flex; justify-content: space-between; font-size: 12.5px; font-weight: 600; } .g > b span { color: var(--muted); font-weight: 500; }
.ch { display: flex; flex-wrap: wrap; gap: 5px; } .ch button { flex: 1 1 auto; min-height: 38px; padding: 0 10px; border: 1px solid #c3cbc1; border-radius: 12px; background: #fff; font-size: 13px; font-weight: 500; white-space: nowrap; transition: background-color .25s, color .25s, border-color .25s, transform .4s var(--e); } .ch button:is(:hover, .is-over) { border-color: #354d2c; } .ch button:is(:active, .is-down), .sw button:is(:active, .is-down) { transform: scale(.93); transition-duration: .08s; } .ch [aria-pressed='true'] { background: #283029; border-color: #283029; color: #fafbf9; } [data-what='local'].is-own::after { content: ''; display: inline-block; width: 7px; height: 7px; margin-left: 7px; border-radius: 50%; background: #c8742b; vertical-align: 1px; }
.sw { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 5px; } .sw button { position: relative; isolation: isolate; height: 44px; border-radius: 12px; transition: transform .4s var(--e); } .sw button::after { content: ''; position: absolute; inset: -3px; border: 2px solid #252825; border-radius: 15px; opacity: 0; transform: scale(.9); transition: opacity .2s, transform .4s var(--e); } .sw [aria-pressed='true']::after { opacity: 1; transform: none; } .sw .mt { box-shadow: inset 0 0 0 1px #0002; }
.gr { display: block; width: 100%; height: 26px; margin: 0; -webkit-appearance: none; appearance: none; background: linear-gradient(#9da99b, #9da99b) center / 100% 3px no-repeat; cursor: grab; } .gr::-webkit-slider-thumb { -webkit-appearance: none; width: 20px; height: 20px; border: 0; border-radius: 50%; background: var(--red); box-shadow: 0 0 0 4px #f8f9f6, 0 0 0 5px var(--red); } .gr::-moz-range-thumb { width: 20px; height: 20px; border: 0; border-radius: 50%; background: var(--red); box-shadow: 0 0 0 4px #f8f9f6, 0 0 0 5px var(--red); }
.say { min-height: 39px; color: var(--muted); font-size: 12.5px; line-height: 1.5; } .back { display: flex; gap: 6px; margin-top: auto; } .back button { min-height: 44px; flex: 1 1 auto; padding: 0 9px; white-space: nowrap; border-radius: 12px; box-shadow: inset 0 0 0 1px #354d2c; color: #263a20; font-size: 13px; font-weight: 600; transition: opacity .3s, background-color .2s; } .back button:is(:hover, .is-over) { background: #354d2c14; } .back button:disabled { opacity: .38; }
.pg { position: relative; display: flex; flex-direction: column; margin: 20px; border-radius: 30px; overflow: hidden; background-color: var(--c-page); color: var(--c-ink); box-shadow: 0 16px 40px #2836231f; transition: background-color .6s, color .6s; } .pg::before { content: ''; position: absolute; inset: 0; opacity: .8; background-image: radial-gradient(circle at 44px 60px, #8b918b66 1.1px, transparent 1.9px), radial-gradient(circle at 192px 24px, #8b918b55 1px, transparent 1.7px), radial-gradient(circle at 262px 176px, #8b918b66 1.2px, transparent 2px); background-size: 320px 288px; } .pg > * { position: relative; }
.mt { position: absolute; inset: 0; z-index: -1; border-radius: inherit; background-color: var(--tint); background-image: var(--cut), linear-gradient(var(--wash), var(--wash)), var(--tex); background-position: 0 0, 0 0, var(--at, 0 0); background-size: 100% 100%, 100% 100%, var(--size, 320px); box-shadow: var(--relief); } .mt.is-dots { background-image: radial-gradient(circle at 12px 14px, #8b918baa 1px, transparent 1.7px), radial-gradient(circle at 44px 30px, #8b918b88 1px, transparent 1.6px), radial-gradient(circle at 74px 8px, #8b918baa 1px, transparent 1.7px); background-size: 92px 40px; }
.hd { isolation: isolate; display: flex; align-items: center; gap: 24px; height: 72px; margin: 12px 12px 0; padding: 0 20px; border-radius: 24px; color: var(--on); transition: color .5s; } .hd .k { width: 36px; height: auto; margin-right: -14px; } .hd .w { width: 112px; height: auto; } .hd[data-dark] img { filter: brightness(0) opacity(.8); } .hd nav { display: flex; gap: 20px; margin-left: auto; font-size: 13.5px; font-weight: 500; }
.b { position: relative; isolation: isolate; display: inline-flex; align-items: center; justify-content: center; gap: 12px; min-height: 46px; padding: 0 24px; border-radius: 24px; color: var(--on); font-size: 13.5px; font-weight: 600; white-space: nowrap; filter: drop-shadow(var(--drop)); transition: color .5s, filter .4s; } .b span { display: flex; align-items: center; gap: 10px; } .b .mt { transform-origin: 15% 55%; transition: transform var(--time) var(--e), filter .18s; } .b.is-primary { padding: 0 25px 0 29px; } .b.is-primary .mt { inset: -6px -8px; border-radius: 0; box-shadow: none; -webkit-mask: var(--leaf-shape) center / 100% 100% no-repeat; mask: var(--leaf-shape) center / 100% 100% no-repeat; } .b.is-secondary { filter: none; }
.b:is(:hover, .is-over) .mt { transform: translateY(calc(var(--lift) * -1)) rotate(-.6deg) scaleY(1.045); filter: brightness(1.12); } .b:is(:active, .is-down) .mt { transform: translateY(1px) scaleY(.94); filter: brightness(.92); transition-duration: .08s; } .b[data-move='unfurl']:is(:hover, .is-over) .mt { animation: unfurl .66s var(--e) both; } .b[data-move='still'] .mt { transform: none !important; animation: none !important; filter: none !important; } @keyframes unfurl { 0% { transform: none; } 38% { transform: rotate(-2deg) scaleY(1.14); } 72% { transform: rotate(.6deg) scaleY(.97); } 100% { transform: rotate(-.6deg) scaleY(1.04); } }
.b.is-picked::after { content: ''; position: absolute; inset: -12px -13px; border: 1.5px dashed #c8742b; border-radius: 30px; } .small { min-height: 38px; font-size: 12.5px; }
.he { flex: 1; display: grid; grid-template-columns: 1fr 42%; gap: 34px; align-items: center; padding: 16px 26px 14px 34px; min-height: 0; } .cap { font-size: 11px; font-weight: 600; letter-spacing: .09em; text-transform: uppercase; } .he h4 { margin: 12px 0 10px; font-size: 44px; } .he h4 span { display: block; } .he p.tx { max-width: 27em; margin-bottom: 22px; color: var(--c-muted); font-size: 14.5px; transition: color .6s; } .bs { display: flex; flex-wrap: wrap; gap: 20px; } .ph { position: relative; height: 100%; min-height: 0; } .ph img { position: absolute; object-fit: cover; } .ph img:first-child { inset: 0 0 20px; width: 100%; height: calc(100% - 20px); border-radius: 70px 70px 20px 42px; } .ph img + img { right: -8px; bottom: 0; width: 42%; height: 44%; border: 4px solid var(--c-page); border-radius: 18px 30px 18px 18px; transition: border-color .6s; }
.co { display: flex; align-items: center; justify-content: space-between; gap: 20px; margin: 0 34px; padding: 15px 0 17px; border-top: 1px solid #8b918b55; } .co h4 { font-size: 25px; }
.ft { isolation: isolate; display: flex; align-items: center; justify-content: space-between; gap: 18px; height: 88px; padding: 0 14px 0 34px; border-radius: 30px 30px 0 0; color: var(--on); transition: color .5s; } .ft h4 { font-size: 23px; } .tr { isolation: isolate; position: relative; display: flex; gap: 2px; padding: 5px; border-radius: 19px 24px; } .tr .mt { filter: brightness(1.22); box-shadow: inset 0 1px #ffffff2e, 0 8px 18px #0003; } .tr span { display: grid; place-items: center; width: 44px; height: 42px; }
@container stage (min-width: 750px) and (max-width: 940px) { .kit { grid-template-columns: 330px minmax(0, 1fr); } .pg { margin: 14px; } .pn { padding: 18px 16px 16px; } .hd { gap: 12px; margin: 10px 10px 0; padding: 0 12px 0 16px; } .hd nav { display: none; } .hd .b { margin-left: auto; } .he { grid-template-columns: minmax(0, 1fr) 36%; gap: 20px; padding: 14px 20px 12px 24px; } .he h4 { margin: 8px 0; font-size: 34px; } .he p.tx { margin-bottom: 18px; font-size: 13.5px; } .bs { gap: 16px; } .co { margin: 0 24px; padding: 12px 0 14px; gap: 14px; } .co h4 { font-size: 21px; } .ft { height: 76px; padding-left: 24px; } .ft h4 { font-size: 20px; } }
@container stage (min-width: 941px) and (max-width: 1060px) { .pg { margin: 14px; } .hd nav { display: none; } .hd .b { margin-left: auto; } .he { grid-template-columns: minmax(0, 1fr) 36%; gap: 20px; padding: 14px 22px 12px 26px; } .he h4 { font-size: 36px; } .bs { gap: 14px; } .co { margin: 0 26px; } .co h4 { font-size: 21px; } .co .bs { flex: none; flex-wrap: nowrap; } .ft { padding-left: 26px; } }
@container stage (max-width: 749px) {
  .kit { grid-template-columns: 1fr; grid-template-rows: 1fr auto; } .pg { order: -1; margin: 8px 8px 0; border-radius: 24px 24px 0 0; } .pn { gap: 9px; padding: 13px 12px 12px; border-right: 0; border-top: 1px solid #ccd2ca; } .pn h4, .is-more { display: none; } .ch button { min-height: 44px; padding: 0 7px; font-size: 12.5px; } .ch.is-what { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); } .is-what button { grid-column: span 2; } .is-what button:nth-child(n + 4) { grid-column: span 3; } .say { min-height: 37px; font-size: 12px; }
  .hd { gap: 10px; height: 54px; margin: 8px 8px 0; padding: 0 8px 0 12px; border-radius: 18px; } .hd .k { width: 25px; margin-right: -4px; } .hd .w { width: 84px; } .hd nav { display: none; } .hd .b { margin-left: auto; } .small { min-height: 36px; padding: 0 16px 0 19px !important; font-size: 11.5px; }
  .he { grid-template-columns: 1fr; align-content: center; padding: 10px 16px; } .ph, .cap, .he .tx { display: none; } .he h4 { margin: 0 0 15px; font-size: 29px; } .bs { gap: 17px; padding-left: 4px; } .b { min-height: 44px; padding: 0 17px; font-size: 12.5px; gap: 8px; } .b.is-primary { padding: 0 18px 0 23px; } .b.is-picked::after { inset: -9px -11px; }
  .co { margin: 0 16px; padding: 12px 0 13px; } .co h4 { display: none; } .ft { height: 58px; padding: 0 7px 0 16px; border-radius: 20px 20px 0 0; } .ft h4 { font-size: 17px; line-height: 1.1; text-wrap: balance; } .tr span { width: 38px; height: 34px; }
}
@container stage (max-width: 389px) { .is-what button { padding: 0 2px; font-size: 11.8px; } }`,
  html: html`<div class="kit"><form class="pn" aria-label="Design kit"><h4 class="serif">A little more freedom. <em>The same Tanjore.</em></h4>
<div class="g"><b>Colours</b><div class="ch" role="group" aria-label="Colours">${chips('colours', COLOURS)}</div></div>
<div class="g"><b>What to change</b><div class="ch is-what" role="group" aria-label="What to change">${chips('what', WHAT)}</div></div>
<div class="g"><b>Material <span data-name></span></b><div class="sw" role="group" aria-label="Material">${Object.entries(MATERIALS).map(([id, [name]]) => `<button type="button" data-material="${id}" aria-label="${name}" aria-pressed="false"><i class="mt"></i></button>`).join('')}</div></div>
<div class="g is-more"><b>Movement</b><div class="ch" role="group" aria-label="Movement">${chips('move', MOVES)}</div></div>
<div class="g is-more"><b>Shadow</b><div class="ch" role="group" aria-label="Shadow">${chips('shadow', SHADOWS)}</div></div>
<div class="g is-more"><b>Grain <span data-grain></span></b><input class="gr" type="range" min="30" max="100" value="100" aria-label="Grain"></div>
<p class="say" role="status" data-say></p><div class="back"><button type="button" data-same>Use the shared setting</button><button type="button" data-fresh>Start again</button></div></form>
<div class="pg"><div class="hd" data-on="header"><i class="mt"></i><img class="k" src="${pic('tanjore-kolam')}" alt=""><img class="w" src="${pic('tanjore-wordmark')}" alt="Tanjore"><nav><span>Menu</span><span>Visit</span><span>Catering</span></nav>${btn('primary', 'Your enquiries', 'Opens your enquiries').replace('class="b', 'class="small b')}</div>
<div class="he"><div><p class="cap">Vegetarian South Indian café, Delhi</p><h4 class="serif">A taste of the South. <span>A table at Tanjore.</span></h4><p class="tx">Crisp dosas, familiar favourites and filter coffee, with a little time to linger.</p><div class="bs">${btn('local', 'Explore the menu', 'Opens the menu')}${btn('secondary', 'Visit Tanjore', 'Opens the way to the table')}</div></div><div class="ph"><img src="${pic('tanjore-dosa')}" alt=""><img src="${pic('tanjore-dining')}" alt=""></div></div>
<div class="co"><h4 class="serif">Bring a little Tanjore to the occasion.</h4><div class="bs">${btn('primary', 'Catering enquiry', 'Opens the catering enquiry')}${btn('secondary', 'Franchising', 'Opens the franchise enquiry')}</div></div>
<div class="ft" data-on="foot"><i class="mt"></i><h4 class="serif">Tanjore. A table worth returning to.</h4><div class="tr" data-on="foot"><i class="mt"></i><span>${ic.whatsapp(20)}</span><span>${ic.chat(20)}</span><span>${ic.up(20)}</span></div></div></div></div>`,
  start(c) {
    const pg = c.$('.pg'), things = c.$$('.pg [data-on]'), say = c.$('[data-say]');
    const fresh = () => ({ colours: 'signature', grain: 100, move: 'touch', shadow: 'shallow', own: {} });
    let m = fresh(), what = 'primary';
    pg.style.setProperty('--leaf-shape', `url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 80" preserveAspectRatio="none"><path d="M1 44C21 11 79 2 144 6c68 3 124 16 155 30-23 30-79 43-148 39C84 72 29 61 1 44Z"/></svg>')}")`);
    // theme, then family, then the one button: each keeps what the one before it says until it says otherwise
    const of = (on) => ({ ...(on === 'local' ? of('primary') : { material: BASE[on], move: m.move, shadow: m.shadow }), ...m.own[on] });
    const look = (el, { material, shadow }) => {
      const [, tint, tex, cut] = MATERIALS[material], [, colours, dark] = COLOURS[m.colours], hex = colours[tint], wash = 1 - (m.grain / 100) * (1 - dark);
      el.classList.toggle('is-dots', !tex); for (const [k, v] of [['at', tint === 'leaf' ? '-225px 50%' : '0 0'], ['size', tint === 'leaf' ? '340px' : '320px'], ['tint', hex], ['tex', tex ? `url(${pic(`tanjore-${tex}`)})` : 'none'], ['cut', cut ? `url("${pic(`tanjore-${cut}`)}")` : 'linear-gradient(#0000, #0000)'], ['wash', `${hex}${Math.round(wash * 255).toString(16).padStart(2, '0')}`], ['relief', SHADOWS[shadow][1]]]) el.style.setProperty(`--${k}`, v);
      return { bg: hex, ink: tint === 'page' ? colours.ink : '#fafbf9' };
    };
    // the new material is drawn over the old one, from the left of the page to the right
    const dress = (wipe) => {
      const room = pg.getBoundingClientRect(), [, colours] = COLOURS[m.colours];
      for (const k in colours) pg.style.setProperty(`--c-${k}`, colours[k]);
      for (const el of things) {
        const on = el.dataset.on, s = of(on), key = [s.material, s.shadow, m.colours, m.grain].join(), all = el.querySelectorAll(':scope > .mt'), old = all[all.length - 1];
        el.dataset.move = s.move; el.style.setProperty('--time', { touch: '.52s', quiet: '.24s' }[s.move] || '.4s'); el.style.setProperty('--lift', { touch: '2px', quiet: '.5px' }[s.move] || '0px'); el.style.setProperty('--drop', SHADOWS[s.shadow][2]);
        if (on === 'local') el.classList.toggle('is-picked', what === 'local');
        if (old.dataset.key === key) continue;
        let now = old; if (wipe && !c.calm) { now = old.cloneNode(); old.after(now); }
        now.dataset.key = key; const { ink } = look(now, s); el.style.setProperty('--on', ink); el.toggleAttribute('data-dark', ink !== '#fafbf9' && m.colours !== 'evening');
        if (now === old) continue;
        const wait = clamp((el.getBoundingClientRect().left - room.left) / room.width) * 420, go = now.animate([{ clipPath: 'inset(-20% 100% -20% -8%)' }, { clipPath: 'inset(-20% -8% -20% -8%)' }], { duration: 620, delay: wait, easing: 'cubic-bezier(.3, .8, .3, 1)', fill: 'backwards' });
        go.onfinish = () => old.remove();
      }
      for (const b of c.$$('.sw button')) look(b.firstChild, { material: b.dataset.material, shadow: 'none' });
      const s = of(what), [name, tint] = MATERIALS[s.material], ink = tint === 'page' ? colours.ink : '#fafbf9', own = !!m.own[what];
      for (const [key, v] of [['colours', m.colours], ['what', what], ['material', s.material], ['move', s.move], ['shadow', s.shadow]]) for (const b of c.$$(`[data-${key}]:not([data-on])`)) b.setAttribute('aria-pressed', b.dataset[key] === v);
      c.$('[data-name]').textContent = name; c.$('[data-grain]').textContent = `${m.grain}%`; c.$('.gr').value = m.grain; c.$('[data-same]').disabled = !own; c.$('[data-what="local"]').classList.toggle('is-own', !!m.own.local);
      say.textContent = `${what === 'local' ? (own ? 'Only the outlined button has changed. The others keep their setting.' : 'The outlined button can leave the family. The others will stay.') : `Changes ${{ primary: 'every main button', secondary: 'every second button', header: 'the header', foot: 'the footer and the tray' }[what]} on the shop.`} Contrast of the text: ${contrast(colours[tint], ink).toFixed(1)} to 1.`;
    };
    const shake = () => { if (c.calm) return; for (const el of things) if (el.matches('.b') && (what === 'header' || what === 'foot' || el.dataset.on === what || (what === 'primary' && el.dataset.on === 'local'))) { el.classList.add('is-over'); c.after(700, () => el.classList.remove('is-over')); } };
    const set = (key, v) => { m.own[what] = { ...m.own[what], [key]: v }; };
    c.press('[data-colours]', (b) => { m.colours = b.dataset.colours; dress(true); });
    c.press('[data-what]', (b) => { what = b.dataset.what; dress(); });
    c.press('[data-material]', (b) => { set('material', b.dataset.material); dress(true); });
    c.press('.ch [data-move]', (b) => { set('move', b.dataset.move); dress(); shake(); });
    c.press('[data-shadow]', (b) => { set('shadow', b.dataset.shadow); dress(true); });
    c.press('[data-same]', () => { delete m.own[what]; dress(true); });
    c.press('[data-fresh]', () => { m = fresh(); what = 'primary'; dress(true); });
    c.on(c.$('.gr'), 'input', (e) => { m.grain = +e.target.value; dress(); });
    dress();
    c.demo(async (d) => { await d.wait(500); await d.tap('[data-material="stone-cut"]'); await d.wait(1500); await d.tap('[data-what="local"]'); await d.wait(700); await d.tap('[data-material="clay-etched"]'); await d.wait(1600); await d.tap('[data-colours="evening"]'); await d.wait(1700); await d.tap('[data-same]'); await d.wait(1200); await d.tap('[data-fresh]'); });
  },
};
