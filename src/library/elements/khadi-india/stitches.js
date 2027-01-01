// The needle goes round the edge, in and out, and leaves the stitches behind it. A dash pattern
// grows by one stitch at a time, so the line never slides: what is sewn stays where it is.
import { clamp, css, html, pic } from '../../kit.js';
import store, { ic } from './_store.js';

const DASH = 4.4, GAP = 4.2;
const needle = '<g class="needle"><path d="M-46-1.6C-41-2.6-24-2.2-3-.3L0 0l-3 .3C-24 2.2-41 2.6-46 1.6-47.4 1.2-47.4-1.2-46-1.6Z" fill="#d9dee2" stroke="#7c858b" stroke-width=".7"/><ellipse cx="-42" cy="0" rx="2.6" ry=".8" fill="#10231a"/></g>';
const piece = (cls, inside, color) => html`<button class="p ${cls}" data-sew data-color="${color}" aria-label="Sew it again">${inside}<svg class="thread" aria-hidden="true"><path fill="none" stroke="${color}" stroke-width="1.7" stroke-linecap="round"/>${needle}</svg></button>`;
export default {
  store,
  css: css`
.w { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; gap: 64px; padding: 0 34px; } .p { position: relative; display: flex; align-items: center; flex: none; text-align: left; transition: transform .45s cubic-bezier(.3, 1.5, .5, 1); } .p:is(:active, .is-down) { transform: scale(.965); } .thread { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; pointer-events: none; } .needle { opacity: 0; transition: opacity .25s; } .is-sewing .needle { opacity: 1; }
.pack { width: 330px; height: 150px; gap: 16px; padding: 20px 24px 20px 20px; border-radius: 26px; background-color: #fffdf8; box-shadow: 0 0 0 1px #10231a1f; } .pack i { flex: none; width: 82px; height: 108px; background: center / contain no-repeat; mix-blend-mode: multiply; } .pack b { font: 500 21px/1.15 var(--hf); } .pack span { display: block; margin-top: 7px; font: 500 12px/1 var(--lf); color: #4f483f; } .bt { height: 68px; padding: 0 30px; gap: 12px; border-radius: 22px; color: #fbf3df; font-size: 18px; font-weight: 700; } .round { width: 132px; height: 132px; justify-content: center; border-radius: 50%; corner-shape: round; text-align: center; font-size: 14px; font-weight: 800; line-height: 1.2; letter-spacing: .05em; text-transform: uppercase; }
@container stage (min-width: 750px) and (max-width: 900px) { .w { gap: 34px; padding: 0 20px; } .pack { width: 292px; } }
@container stage (max-width: 749px) { .w { flex-wrap: wrap; gap: 16px 20px; padding: 0 16px; align-content: center; } .pack { width: 100%; height: 112px; border-radius: 22px; padding: 14px 16px; } .pack i { width: 60px; height: 84px; } .pack b { font-size: 18px; } .round { width: 92px; height: 92px; font-size: 10.5px; } .bt { height: 58px; padding: 0 22px; font-size: 16px; } }`,
  html: html`<div class="w">${piece('pack', `<i style="background-image:url(${pic('khadi-heena')})"></i><b>Heena-Amla &amp; Honey Herbal Shampoo<span>₹185 · 210 ml</span></b>`, '#a3122a')}${piece('bt fab-green', `${ic('bag', 20)}<span>Add to cart</span>`, '#e9b949')}${piece('round fab-haldi', '<span>SLS and <br>paraben <br>free</span>', '#a3122a')}</div>`,
  start(c) {
    const jobs = c.$$('[data-sew]').map((b) => {
      const line = b.querySelector('.thread > path'), n = b.querySelector('.needle');
      let len = 0, stop = null;
      const shape = () => {
        const w = b.offsetWidth, h = b.offsetHeight, i = 7, r = Math.min(parseFloat(getComputedStyle(b).borderTopLeftRadius) || 0, h / 2, w / 2) - i * 0.6, x = w - i, y = h - i;
        const R = getComputedStyle(b).borderTopLeftRadius === '50%' ? h / 2 - i : r;
        line.setAttribute('d', `M${i + R} ${i}H${x - R}A${R} ${R} 0 0 1 ${x} ${i + R}V${y - R}A${R} ${R} 0 0 1 ${x - R} ${y}H${i + R}A${R} ${R} 0 0 1 ${i} ${y - R}V${i + R}A${R} ${R} 0 0 1 ${i + R} ${i}Z`);
        len = line.getTotalLength(); put(1);
      };
      const put = (t) => {
        if (!len) return; // not laid out yet
        // a whole number of stitches, so the last one meets the first
        const all = Math.round(len / (DASH + GAP)), step = len / all, dash = step * (DASH / (DASH + GAP)), k = clamp(t) * all, whole = Math.floor(k), rest = Math.min(dash, (k - whole) * step);
        line.style.strokeDasharray = `${`${dash.toFixed(2)} ${(step - dash).toFixed(2)} `.repeat(whole)}${whole < all ? `${rest.toFixed(2)} 9999` : ''}`;
        const at = Math.min(len, k * step), p = line.getPointAtLength(at), q = line.getPointAtLength(Math.min(len, at + 2)), o = line.getPointAtLength(Math.max(0, at - 2));
        // it dips under the cloth and comes up again with every stitch
        n.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${((Math.atan2(q.y - o.y, q.x - o.x) * 180) / Math.PI).toFixed(1)}) translate(${(Math.sin(k * Math.PI * 2) * 3 + 12).toFixed(1)} 0) scale(${(0.84 + Math.cos(k * Math.PI * 2) * 0.1).toFixed(3)})`);
      };
      const sew = () => {
        if (!len) shape();
        const t0 = performance.now(), ms = Math.max(1100, len * 2.6);
        stop?.(); b.classList.add('is-sewing');
        stop = c.frame(() => { const t = Math.min(1, (performance.now() - t0) / ms); put(t); if (t === 1) { stop(); b.classList.remove('is-sewing'); } });
      };
      return { b, shape, sew };
    });
    c.size(() => jobs.forEach((j) => j.shape()));
    c.press('[data-sew]', (b) => jobs.find((j) => j.b === b).sew());
    if (!c.calm) c.after(250, () => jobs.forEach((j) => j.sew()));
    c.demo(async (d) => { await d.wait(3200); for (const j of jobs) { await d.tap(j.b); await d.wait(1500); } });
  },
};
