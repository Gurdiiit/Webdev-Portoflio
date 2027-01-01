// Six digits, and the customer knows whether it comes to them. Every digit sews a sixth of the road
// from the workshop, and when all six are right the truck runs along the seam to the door.
import { again, clamp, css, html, icon } from '../../kit.js';
import store, { sw } from './_store.js';

const TRUCK = 'M3 7h11v9H3zM14 10h4l3 3v3h-7M7 19.6a1.6 1.6 0 1 0 0-3.2 1.6 1.6 0 0 0 0 3.2zM17 19.6a1.6 1.6 0 1 0 0-3.2 1.6 1.6 0 0 0 0 3.2z';
const PLACE = 'M12 21s-6-5.6-6-11a6 6 0 0 1 12 0c0 5.4-6 11-6 11zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z';
const SURE = [[TRUCK, 'Cash on delivery', 'Pay when it arrives'], ['M4 10a8 8 0 1 1 2.3 5.7M4 10V5M4 10h5', 'Easy returns', 'On unopened items'], [PLACE, 'Made in Kashipur', 'Uttarakhand, India']];
const arch = (w, h) => `M${-w} 0V${-h * 0.56}C${-w} ${-h * 0.8} ${-w * 0.5} ${-h * 0.9} 0 ${-h}C${w * 0.5} ${-h * 0.9} ${w} ${-h * 0.8} ${w} ${-h * 0.56}V0Z`;
const WIDE = { box: '0 0 560 172', road: 'M60 118H128C186 118 192 48 270 48S354 118 412 118H498', from: [60, 118], to: [498, 118], stop: [106, 444], n: 46, size: 2.3 };
const SMALL = { box: '0 0 340 150', road: 'M38 104H98C128 104 128 42 172 42S216 104 244 104H300', from: [38, 104], to: [300, 104], stop: [80, 251], n: 28, size: 1.95 };
export default {
  store,
  css: css`
.w { position: absolute; inset: 0; margin: auto; width: min(640px, 100cqw - 28px); height: fit-content; display: grid; gap: 18px; }
.map { position: relative; height: 196px; border-radius: 26px; --r: 26px; --si: 8px; --sc: #2a170375; overflow: hidden; } .map svg:not(.sw) { position: absolute; inset: 0; width: 100%; height: 100%; } .road { fill: none; stroke: #2a170340; stroke-width: 1.6; stroke-dasharray: 2 5; } .sts path { stroke: #a3122a; stroke-width: 3.4; stroke-linecap: round; opacity: 0; } .sts .on { opacity: 1; } .ndl { opacity: 0; transition: opacity .25s; fill: #f4f1e8; stroke: #3b2405; stroke-width: .7; } .ndl.on { opacity: 1; }
.ptc { fill: #fffdf8; stroke: #10231a; stroke-width: 1.5; stroke-linejoin: round; stroke-linecap: round; } .dr { fill: #e9a21b; stroke: #10231a; stroke-width: 1.5; transition: fill .3s; } .home.on .dr { fill: #a3122a; } .home g { transform-box: fill-box; transform-origin: 50% 100%; } .home.on g { animation: in .6s cubic-bezier(.3, 1.7, .5, 1); } @keyframes in { 0% { transform: scale(1); } 35% { transform: scale(1.16, .9); } } .map text { font: 600 11.5px/1 var(--lf); letter-spacing: .06em; text-anchor: middle; fill: #2a1703; }
.f { display: grid; grid-template-columns: auto 1fr auto; gap: 0 12px; align-items: center; } .f .lab { color: #10231a; } .in { position: relative; display: block; font: 500 21px/1 var(--lf); } .in .field { width: 100%; height: 52px; padding: 0 20px 3px; font: inherit; letter-spacing: .5em; } .in .field::placeholder { font: 400 16px/1 var(--bf); letter-spacing: 0; color: #6a6357; opacity: 1; } .in i { position: absolute; left: calc(19px + var(--k) * (1ch + .5em)); bottom: 11px; width: calc(1ch + 2px); height: 2px; border-radius: 2px; background: #10231a33; transition: background .2s, transform .4s cubic-bezier(.3, 1.7, .5, 1); transform: scaleX(.6); } .in i.on { background: #a3122a; transform: none; } .f .btn { height: 52px; min-width: 92px; } .nudge .in { animation: no .38s; } @keyframes no { 25% { transform: translateX(-6px); } 55% { transform: translateX(5px); } 80% { transform: translateX(-2px); } }
.out { grid-column: 1 / -1; min-height: 20px; margin: 10px 0 0 3px; font-size: 14.5px; line-height: 20px; font-weight: 600; color: #1f4d36; } .is-bad .out { color: #a3122a; } .is-bad .field { box-shadow: inset 0 0 0 1.5px #a3122a; }
.sure { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; margin: 0; padding: 0; list-style: none; } .sure li { display: grid; align-content: start; gap: 5px; padding: 14px; border-radius: 16px; background: #fffdf8; box-shadow: 0 0 0 1px #10231a1f; } .sure .i { color: #a3122a; margin-bottom: 2px; } .sure strong { font-size: 14px; line-height: 1.25; } .sure span { font-size: 12.5px; line-height: 1.4; color: #4f483f; }
@container stage (max-width: 479px) { .w { gap: 15px; } .map { height: 150px; border-radius: 22px; --r: 22px; --si: 6px; } .f { grid-template-columns: 1fr auto; gap: 8px 10px; } .f .lab { grid-column: 1 / -1; margin-left: 3px; } .out { margin-top: 2px; } .sure { gap: 7px; } .sure li { padding: 12px 10px; } .sure strong { font-size: 13px; } .sure span { font-size: 12px; } }`,
  html: html`<div class="w"><div class="map fab-haldi" aria-hidden="true">${sw}<svg></svg></div>
<form class="f" novalidate><label class="lab" for="pin">Deliver to</label><span class="in"><input class="field" id="pin" inputmode="numeric" autocomplete="postal-code" maxlength="6" placeholder="Pincode" aria-describedby="out">${[0, 1, 2, 3, 4, 5].map((k) => `<i style="--k: ${k}"></i>`).join('')}</span><button class="btn btn-ivory">${sw}Check</button><p class="out" id="out" role="status"></p></form>
<ul class="sure">${SURE.map(([d, t, s]) => `<li>${icon(d, 22)}<strong>${t}</strong><span>${s}</span></li>`).join('')}</ul></div>`,
  start(c) {
    const m = c.width < 480 ? SMALL : WIDE, svg = c.$('.map svg:not(.sw)'), f = c.$('.f'), field = c.$('.field'), out = c.$('.out'), lines = c.$$('.in i');
    svg.setAttribute('viewBox', m.box);
    svg.innerHTML = html`<path class="road" d="${m.road}"/><g class="sts"></g><g class="home" transform="translate(${m.to})"><g><path class="ptc" d="${arch(23, 58)}"/><path class="dr" d="${arch(9.5, 28)}"/></g></g><g class="ndl"><path d="M0-1.7 24-.5 27 0 24 .5 0 1.7Q-3 0 0-1.7Z"/></g><g class="tr"><path class="ptc" d="${TRUCK}"/></g><g transform="translate(${m.from[0] - 25} ${m.from[1] - 44}) scale(2.1)"><path class="ptc" d="${PLACE}" stroke-width="1"/></g><text x="${Math.max(m.from[0], 58)}" y="${m.from[1] + 22}">Kashipur</text><text class="to" x="${m.to[0]}" y="${m.to[1] + 22}"></text>`;
    const road = svg.querySelector('.road'), len = road.getTotalLength(), at = (u) => road.getPointAtLength(clamp(u) * len), lean = (u) => { const a = at(u - 0.01), b = at(u + 0.01); return (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI; };
    const sts = svg.querySelector('.sts'), ndl = svg.querySelector('.ndl'), tr = svg.querySelector('.tr'), home = svg.querySelector('.home'), to = svg.querySelector('.to');
    sts.innerHTML = Array.from({ length: m.n }, (_, k) => { const a = at(k / m.n), b = at((k + 0.56) / m.n); return `<path d="M${a.x.toFixed(1)} ${a.y.toFixed(1)}L${b.x.toFixed(1)} ${b.y.toFixed(1)}"/>`; }).join('');
    // how far along the road a place is that lies so far to the right
    const reach = (x) => { let a = 0, b = 1; for (let k = 0; k < 14; k++) { const h = (a + b) / 2; if (at(h).x < x) a = h; else b = h; } return a; };
    const all = [...sts.children], [A, B] = m.stop.map(reach), { size } = m;
    let p = 0, u = A, sew = null, go = null, there = false;
    const sewn = (x) => { p = x; all.forEach((el, k) => el.classList.toggle('on', k < x * m.n - 0.2)); const q = at(x); ndl.setAttribute('transform', `translate(${q.x.toFixed(1)} ${q.y.toFixed(1)}) rotate(${lean(x).toFixed(1)})`); };
    const drive = (x, sq = 0) => { u = x; const q = at(x); tr.setAttribute('transform', `translate(${q.x.toFixed(1)} ${q.y.toFixed(1)}) rotate(${lean(x).toFixed(1)}) scale(${(size * (1 - sq)).toFixed(3)} ${(size * (1 + sq)).toFixed(3)}) translate(-12 -20.4)`); };
    const say = (text, bad) => { f.classList.toggle('is-bad', !!bad); field.setAttribute('aria-invalid', !!bad); out.textContent = text; };
    const typed = () => {
      const v = field.value.replace(/\D/g, '').slice(0, 6); if (v !== field.value) field.value = v;
      lines.forEach((el, k) => el.classList.toggle('on', k < v.length)); to.textContent = v;
      if (out.textContent) say('');
      if (there) { there = false; go?.(); home.classList.remove('on'); go = c.glide('turn', u, A, drive); }
      sew?.(); if (c.calm) { sewn(v.length / 6); return; }
      ndl.classList.add('on'); sew = c.glide('land', p, v.length / 6, sewn, () => { sew = null; ndl.classList.remove('on'); });
    };
    const check = () => {
      if (!/^[1-9]\d{5}$/.test(field.value)) { say('Please enter a 6-digit pincode.', true); again(f, 'nudge'); return; }
      say('We deliver here. Cash on delivery available.'); if (there) return; there = true; go?.();
      const in_ = () => { home.classList.add('on'); };
      if (c.calm) { drive(B); in_(); return; }
      let t = 0; const from = u;
      const end = c.frame((dt) => { t = Math.min(1, t + dt / 1.35); const e = t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2; drive(from + (B - from) * e, Math.sin(t * 46) * 0.02 * Math.sin(t * Math.PI)); if (t >= 1) { end(); in_(); go = c.glide('pop', 0.14, 0, (s) => drive(B, s)); } });
      go = end;
    };
    sewn(0); drive(A);
    c.on(field, 'input', typed); c.on(f, 'submit', (e) => { e.preventDefault(); check(); });
    if (c.calm) { field.value = '244713'; typed(); check(); }
    c.demo(async (d) => { await d.wait(500); await d.type(field, '2447'); await d.tap('.f .btn'); await d.wait(1500); await d.type(field, '244713'); await d.wait(300); await d.tap('.f .btn'); });
  },
};
