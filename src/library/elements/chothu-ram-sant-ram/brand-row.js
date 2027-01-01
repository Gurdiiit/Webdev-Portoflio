// The brands are engraved in steel plates, and the light on them stands still while they move: the
// steel lies still under the row, and what moves is the names and the dark between the plates. The
// scale below is a caliper: its jaw spans the brands in view, and pulling the jaw moves the row.
import { clamp, css, html, shelf } from '../../kit.js';
import store from './_store.js';

const BRANDS = ['Addison', 'DESKAR', 'Birla Precision / BPT', 'ChuanRun', 'IT Dagger', 'Sandvik Coromant', 'Dormer Pramet', 'HADSTO', 'TOTEM', 'Norton Saint-Gobain', 'ZCC.CT', 'EVERSHINE', 'FEIDA'], N = BRANDS.length;
const two = (n) => String(n).padStart(2, '0');
export default {
  store,
  css: css`
.all { display: grid; grid-template: auto minmax(0, 1fr) 46px / minmax(0, 1fr); gap: 9px; padding: 13px 26px 14px; } .hd { display: flex; align-items: baseline; justify-content: space-between; } .hd b { font-size: 11.5px; font-weight: 700; letter-spacing: .1em; font-variant-numeric: tabular-nums; } .hd b i { color: var(--soft); font-weight: 500; }
.view { position: relative; overflow: hidden; border-radius: 13px; container: view / inline-size; background: linear-gradient(104deg, #f6ffff00 27%, #f6ffffeb 43%, #f6ffffad 48%, #f6ffff00 64%), linear-gradient(104deg, #1f3d4d66 0, #1f3d4d00 27% 66%, #1f3d4d59 100%), repeating-linear-gradient(0deg, #ffffff2b 0 1px, #6b7c8612 1px 3px), linear-gradient(180deg, #e6edf0, #c0ccd2 52%, #d8e1e5); }
.track { position: relative; display: flex; gap: 11px; width: max-content; height: 100%; will-change: transform; cursor: grab; } .track:active { cursor: grabbing; }
.pl { position: relative; display: grid; place-items: center; width: calc((100cqw - 55px) / 6); padding: 0 20px; border-radius: 13px; text-align: center; color: #24343d; background: linear-gradient(168deg, #ffffff2e, #fff0 46%, #1f3d4d12); box-shadow: inset 0 1px #fff, inset 0 -2px 2px #5b6c7640, 0 0 0 11px var(--page); } .track::before, .track::after { content: ''; position: absolute; top: 0; bottom: 0; width: 400px; background: var(--page); } .track::before { right: calc(100% + 1px); } .track::after { left: calc(100% + 1px); } .pl b { font-size: clamp(15px, 1.95cqw, 19px); font-weight: 800; letter-spacing: -.03em; line-height: 1.06; text-transform: uppercase; text-wrap: balance; text-shadow: 0 1px 0 #ffffffd9, 0 -1px 0 #0b161c59; transition: color .3s; } .pl i { position: absolute; right: 11px; top: 7px; color: #a52821; font-size: 15px; opacity: 0; transform: translate(-5px, 5px); transition: opacity .25s, transform .4s var(--e); } .pl:is(:hover, .is-over, :focus-visible) { z-index: 1; } .pl:is(:hover, .is-over, :focus-visible) b { color: #a52821; } .pl:is(:hover, .is-over, :focus-visible) i { opacity: 1; transform: none; } .pl:focus-visible { outline-offset: -4px; outline-color: #a52821; }
.cal { position: relative; border-radius: 6px; background: linear-gradient(180deg, #eef3f5, #cad5da 42%, #b4c1c8 58%, #d5dee2); box-shadow: inset 0 1px #fff, inset 0 -1px #5b6c7659, 0 6px 16px #0006; cursor: pointer; } .cal svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; } .cal path { stroke: #2b3b44; stroke-width: 1; fill: none; } .cal text { fill: #2b3b44; font: 600 10.5px 'IBM Plex Sans', system-ui, sans-serif; text-anchor: middle; }
.jaw { position: absolute; left: 0; top: -5px; bottom: -5px; cursor: grab; border-radius: 5px; background: linear-gradient(180deg, #c33a2f2e, #c33a2f12); box-shadow: inset 0 0 0 2px #b93a2f, 0 4px 12px #0005; will-change: transform; } .jaw:active { cursor: grabbing; } .jaw::before, .jaw::after { content: ''; position: absolute; top: -8px; width: 15px; height: 9px; background: #b93a2f; } .jaw::before { left: 0; clip-path: polygon(0 0, 100% 100%, 0 100%); } .jaw::after { right: 0; clip-path: polygon(100% 0, 100% 100%, 0 100%); } .jaw:focus-visible { outline: 2px solid var(--ring); outline-offset: 3px; }
@container stage (min-width: 750px) and (max-width: 1100px) { .pl { padding: 0 12px; } .pl i { right: 8px; top: 5px; } }
@container stage (max-width: 749px) { .all { padding: 12px 12px 14px; } .pl { width: calc((100cqw - 11px) / 2); padding: 0 12px; } .pl b { font-size: 18px; } .jaw::before, .jaw::after { width: 11px; } }`,
  html: html`<div class="hd"><span class="eye">The names in the range</span><b data-at></b></div><div class="view"><div class="track">${BRANDS.map((b) => `<a class="pl" href="#" data-note="Opens the tools of ${b}"><b>${b}</b><i aria-hidden="true">↗</i></a>`).join('')}</div></div>
<div class="cal"><svg aria-hidden="true"><path/>${BRANDS.map((_, i) => `<text>${i + 1}</text>`).join('')}</svg><div class="jaw" role="slider" tabindex="0" aria-label="Brands in view" aria-valuemin="1" aria-valuemax="${N}"></div></div>`,
  start(c) {
    const cal = c.$('.cal'), jaw = c.$('.jaw'), at = c.$('[data-at]'), marks = c.$$('.cal text');
    let wide = 1, span = 1, seen = 6, from = 0;
    c.size((w, narrow) => {
      wide = cal.offsetWidth; seen = narrow ? 2 : 6; const unit = wide / N, fine = narrow ? 5 : 10; span = unit * seen; jaw.style.width = `${span}px`;
      c.$('.cal path').setAttribute('d', Array.from({ length: N * fine + 1 }, (_, i) => `M${Math.min(wide - 0.5, Math.round((i * unit) / fine) + 0.5)} 0v${i % fine === 0 ? 20 : i % (fine / 5 > 1 ? 5 : 99) === 0 ? 14 : 8}`).join(''));
      marks.forEach((t, i) => { t.setAttribute('x', ((i + 0.5) * unit).toFixed(1)); t.setAttribute('y', 36); });
    });
    const s = shelf(c, '.track', (t, x) => {
      const k = Math.round(x / (s?.step() ?? 1)), a = clamp(k, 0, N - seen) + 1, b = a + seen - 1;
      jaw.style.transform = `translateX(${((wide - span) * t).toFixed(1)}px)`; at.innerHTML = `${two(a)}–${two(b)} <i>/ ${N}</i>`;
      jaw.setAttribute('aria-valuenow', a); jaw.setAttribute('aria-valuetext', `Brands ${a} to ${b} of ${N}`); marks.forEach((m, i) => { m.style.opacity = i >= a - 1 && i < b ? 1 : 0.5; });
    });
    const snap = (x) => s.go(Math.round(x / s.step()) * s.step());
    c.drag(jaw, { start() { s.set(from = s.x); }, move(m) { s.set(from + (m.x * s.far) / (wide - span)); }, end(m) { if (m.moved) snap(s.x); } });
    c.on(cal, 'click', (e) => { if (e.target.closest('.jaw')) return; const r = cal.getBoundingClientRect(); snap((((e.clientX - r.left) / r.width) * wide - span / 2) * (s.far / (wide - span))); });
    c.on(jaw, 'keydown', (e) => { const by = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (by) s.by(by); else if (e.key === 'Home') s.go(0); else if (e.key === 'End') s.go(s.far); else return; e.preventDefault(); });
    c.demo(async (d) => { await d.over('.pl', 700); s.by(3); await d.wait(1200); s.go(s.far); await d.wait(1700); s.go(0); });
  },
};
