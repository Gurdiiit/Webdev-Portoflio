// An account with no enquiries yet, laid like the table before a meal: an empty banana leaf, and
// the guest sprinkles the water. Drops run together, roll out of the way and come to rest.
import { clamp, css, html, pic } from '../../kit.js';
import store, { go, leaf } from './_store.js';

const SHAPE = 'M1 50C6 30 34 11 82 5 132-1 236 2 297 4L299 96C240 99 134 101 84 95 36 89 7 70 1 50Z';
const MASK = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 300 100' preserveAspectRatio='none'%3E%3Cpath d='${SHAPE}'/%3E%3C/svg%3E")`;
const FIRST = [[0.2, 0.34, 9], [0.27, 0.62, 6], [0.38, 0.26, 7], [0.46, 0.7, 11], [0.58, 0.3, 8], [0.66, 0.66, 6], [0.76, 0.38, 12], [0.86, 0.68, 7], [0.9, 0.28, 5], [0.53, 0.76, 5]];
export default {
  store,
  css: css`
.all { display: grid; grid-template-rows: minmax(0, 1fr) auto; } .slab { position: relative; display: grid; grid-template-columns: minmax(0, 1fr); place-items: center; min-height: 0; overflow: hidden; box-shadow: inset 0 -14px 22px -14px #0007; }
.ila { position: relative; width: min(86%, 620px); aspect-ratio: 300 / 118; max-height: 86%; cursor: pointer; touch-action: pan-y; -webkit-tap-highlight-color: transparent; filter: drop-shadow(0 16px 14px #0009); } .ila .tx { position: absolute; inset: 0; overflow: hidden; -webkit-mask: ${MASK} center / 100% 100% no-repeat; mask: ${MASK} center / 100% 100% no-repeat; } .ila .tx::before { content: ''; position: absolute; left: 50%; top: 50%; width: 100cqw; height: 100cqw; translate: -50% -50%; rotate: 90deg; background: url(${pic('tanjore-leaf-large')}) center / 100% 100%; } .ila .tx::after { content: ''; position: absolute; inset: 0; background: linear-gradient(100deg, #0c1f0999, transparent 26% 62%, #f3ffcf26 78%, #0c1f0955), linear-gradient(#ffffff2b, transparent 30% 70%, #06140566); }
.dp { position: absolute; left: 0; top: 0; border-radius: 50%; background: radial-gradient(circle at 34% 28%, #fff 0 7%, #ffffff8a 13%, #ffffff1f 34%, #0a230822 62%, #e9ffd060 92%); box-shadow: 0 2px 3px #0a1f0899, inset 0 0 1px #ffffffb3; pointer-events: none; will-change: transform; }
.say { display: grid; justify-items: center; gap: 10px; padding: 24px 24px 30px; text-align: center; } .say h4 { font-size: 40px; text-wrap: balance; } .say p { max-width: 42ch; color: var(--muted); font-size: 15.5px; line-height: 1.5; text-wrap: pretty; } .to { display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: 6px 24px; margin-top: 10px; } .to .tl { display: inline-flex; align-items: center; gap: 9px; min-height: 46px; padding: 0 4px; font-weight: 600; font-size: 14px; text-decoration: underline; text-decoration-color: #7b1c1366; text-underline-offset: 6px; } .to .tl:is(:hover, .is-over) { color: var(--red); } .to .tl:is(:hover, .is-over) .go { transform: translateX(3px); }
@container stage (max-width: 469px) { .ila { width: 92%; } .say { padding: 20px 18px 24px; } .say h4 { font-size: 34px; } .say p { font-size: 15px; } }`,
  html: html`<div class="slab stone"><div class="ila" aria-hidden="true"><div class="tx"></div></div></div>
<div class="say"><h4 class="serif">Your conversations <em>start here.</em></h4><p>No enquiries from your account yet. Send an enquiry while signed in to see updates here.</p><div class="to">${leaf('Plan catering', 'data-note="Opens the catering page"')}<button class="tl" data-note="Opens the enquiry form">Send an enquiry${go}</button></div></div>`,
  start(c) {
    const ila = c.$('.ila'), all = [];
    let W = 0, H = 0, end = null, mx = -99, my = -99, vx = 0, vy = 0;
    // the leaf is narrow at its tip, so the water stays further in there
    const room = (x) => H * 0.5 * (x < W * 0.3 ? 0.32 + (x / (W * 0.3)) * 0.54 : 0.86);
    const put = (d) => { d.el.style.transform = `translate(${(d.x - d.r).toFixed(1)}px, ${(d.y - d.r).toFixed(1)}px) scale(${(d.s * (1 + d.sq)).toFixed(3)}, ${(d.s * (1 - d.sq)).toFixed(3)})`; };
    const size = (d) => { d.el.style.width = d.el.style.height = `${(d.r * 2).toFixed(1)}px`; };
    const add = (x, y, r, s = 1) => {
      let d = all.length < 22 ? null : all.shift();
      if (!d) { d = { el: document.createElement('i') }; d.el.className = 'dp'; ila.append(d.el); }
      Object.assign(d, { x, y, r, s, vs: 0, sq: 0, vx: 0, vy: 0 }); all.push(d); size(d); put(d); return d;
    };
    const step = (dt) => {
      let busy = false;
      for (const d of all) {
        const dx = d.x - mx, dy = d.y - my, q = Math.hypot(dx, dy) || 1, near = d.r + 26;
        if (q < near) { const f = (1 - q / near) * 4200; d.vx = clamp(d.vx + ((dx / q) * f + vx * 70) * dt, -620, 620); d.vy = clamp(d.vy + ((dy / q) * f + vy * 70) * dt, -620, 620); }
        const drag = Math.exp(-dt * 3.2); d.vx *= drag; d.vy *= drag; d.x += d.vx * dt; d.y += d.vy * dt;
        const lim = room(d.x) - d.r, off = d.y - H / 2;
        if (Math.abs(off) > lim) { d.y = H / 2 + Math.sign(off) * lim; d.vy *= -0.35; }
        if (d.x < W * 0.07 + d.r || d.x > W * 0.97 - d.r) { d.x = clamp(d.x, W * 0.07 + d.r, W * 0.97 - d.r); d.vx *= -0.35; }
        d.vs += ((1 - d.s) * 420 - d.vs * 19) * dt; d.s += d.vs * dt;
        const go_ = Math.hypot(d.vx, d.vy); d.sq += (clamp(go_ / 900, 0, 0.16) - d.sq) * Math.min(1, dt * 12);
        if (go_ > 3 || Math.abs(1 - d.s) > 0.004 || Math.abs(d.vs) > 0.02) busy = true;
      }
      // two drops that touch become one
      for (let i = 0; i < all.length; i++) for (let j = all.length - 1; j > i; j--) {
        const a = all[i], b = all[j]; if (Math.hypot(a.x - b.x, a.y - b.y) > (a.r + b.r) * 0.82) continue;
        const ma = a.r ** 2, mb = b.r ** 2, m = ma + mb;
        Object.assign(a, { x: (a.x * ma + b.x * mb) / m, y: (a.y * ma + b.y * mb) / m, vx: (a.vx * ma + b.vx * mb) / m, vy: (a.vy * ma + b.vy * mb) / m, r: Math.min(15, Math.sqrt(m)), vs: 3.4 });
        size(a); b.el.remove(); all.splice(j, 1); busy = true;
      }
      all.forEach(put); vx *= 0.8; vy *= 0.8;
      if (!busy && mx < 0) { end?.(); end = null; }
    };
    const run = () => { if (!c.calm) end ??= c.frame((dt) => step(Math.min(dt, 0.032))); };
    const sprinkle = (x, y) => {
      for (const [a, b, r] of [[0, 0, 8], [34, -17, 5], [-30, 15, 6], [15, 27, 4.5], [-21, -24, 4]]) { const px = clamp(x + a, W * 0.1, W * 0.94), lim = room(px) - r - 2; add(px, H / 2 + clamp(y + b - H / 2, -lim, lim), r, c.calm ? 1 : 0.1); }
      run();
    };
    c.size(() => { const w = ila.clientWidth, h = ila.clientHeight; if (W) for (const d of all) { d.x *= w / W; d.y *= h / H; put(d); } W = w; H = h; if (!all.length) for (const [x, y, r] of FIRST) add(x * W, H / 2 + clamp(y * H - H / 2, -room(x * W) + r, room(x * W) - r), r); });
    const at = (e) => { const q = ila.getBoundingClientRect(); return [e.clientX - q.left, e.clientY - q.top]; };
    c.on(ila, 'pointermove', (e) => { const [x, y] = at(e); if (mx > -90) { vx = x - mx; vy = y - my; } mx = x; my = y; run(); });
    c.on(ila, 'pointerleave', () => { mx = my = -99; });
    c.on(ila, 'click', (e) => { mx = my = -99; sprinkle(...at(e)); });
    c.demo(async (d) => {
      for (const [x, y] of [[0.34, 0.4], [0.68, 0.6], [0.5, 0.34]]) { sprinkle(W * x, H * y); await d.wait(620); }
      mx = W * 0.1; my = H * 0.5;
      for (let i = 0; i <= 26; i++) { const x = W * (0.12 + (i / 26) * 0.8), y = H * (0.5 + 0.2 * Math.sin(i / 3)); vx = x - mx; vy = y - my; mx = x; my = y; run(); await d.wait(34); }
      mx = my = -99; await d.wait(700); await d.over('.leaf', 900);
    });
  },
};
