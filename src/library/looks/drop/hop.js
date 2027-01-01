// The small drop that goes down the page with the reader. When the next tray comes up it falls
// on its rim, and the rim gives. Nothing runs once it lies still.
import { clamp } from '../../../v2/lib/gl.js';

const G = 2600;
export function hopper(page, { phone, calm, onland = () => {} }) {
  const drop = document.createElement('i'), dent = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), R = phone ? 17 : 22, W = phone ? 104 : 168, DEEP = phone ? 17 : 24, REST = phone ? 5 : 7;
  drop.className = 'hop'; drop.setAttribute('aria-hidden', 'true'); dent.setAttribute('class', 'dent'); dent.setAttribute('viewBox', `0 0 ${W} ${DEEP}`); dent.setAttribute('aria-hidden', 'true');
  dent.innerHTML = `<path d="M0 0C${W * .24} 0 ${W * .3} ${DEEP} ${W / 2} ${DEEP}S${W * .76} 0 ${W} 0Z"/>`; page.append(dent, drop);
  const s = { x: 0, y: 0, v: 0, q: 0, vq: 0, d: 0, vd: 0, rim: 0, air: false, on: null }; let raf = 0, last = 0;
  const show = () => { drop.style.transform = `translate(${(s.x - R).toFixed(1)}px, ${(s.y - R).toFixed(1)}px) scale(${((1 + s.q) ** -.55).toFixed(3)}, ${(1 + s.q).toFixed(3)})`; dent.style.transform = `translate(${(s.x - W / 2).toFixed(1)}px, ${s.rim.toFixed(1)}px) scale(1, ${clamp(s.d / DEEP, 0, 1.6).toFixed(3)})`; };
  const step = (now) => {
    const dt = clamp((now - last) / 1000, 0, .05), n = Math.max(1, Math.round(dt * 240)), h = dt / n; last = now; raf = 0;
    for (let i = 0; i < n; i++) {
      const foot = s.y + R * (1 + s.q);
      if (s.air) { s.v += G * h; s.y += s.v * h; if (foot >= s.rim) { s.air = false; s.vd = Math.min(s.v * .36, 480); s.vq -= clamp(s.v / 190, 1, 6.5); onland(s.on, s.v); } }
      else { s.vd += ((REST - s.d) * 360 - s.vd * 13) * h; s.d += s.vd * h; s.y = s.rim + s.d - R * (1 + s.q) + 1; }
      s.vq += (((s.air ? clamp(s.v / 5200, 0, .2) : -.05) - s.q) * 420 - s.vq * 10) * h; s.q = clamp(s.q + s.vq * h, -.46, .5);
    }
    show(); if (s.air || Math.abs(s.vd) + Math.abs(s.vq) * 20 > .6) raf = requestAnimationFrame(step);
  };
  const lay = (g) => { s.on = g; s.x = g.offsetLeft + g.offsetWidth - (phone ? 60 : 118); s.rim = g.offsetTop; drop.classList.add('is-on'); dent.classList.add('is-on'); };
  function fall(g) {
    if (g === s.on || g.hidden) return; lay(g); const top = -page.getBoundingClientRect().top, seen = s.rim > top && s.rim < top + innerHeight;
    Object.assign(s, { d: 0, vd: 0, v: 0, q: 0, vq: 0, air: !calm && seen }); s.y = s.air ? top - R : s.rim + REST - R; if (!s.air) s.d = REST; show(); if (s.air && !raf) { last = performance.now(); raf = requestAnimationFrame(step); }
  }
  const groups = [...page.querySelectorAll('.lb-group')], seen = new IntersectionObserver((list) => { for (const e of list) if (e.isIntersecting) fall(e.target.parentElement); }, { rootMargin: '0px 0px -26% 0px' });
  for (const g of groups) seen.observe(g.querySelector('.lb-head'));
  // the page was laid out anew: it stays where it lies
  const again = () => { if (!s.on || s.air) return; if (s.on.hidden) { s.on = null; drop.classList.remove('is-on'); dent.classList.remove('is-on'); return; } lay(s.on); s.y = s.rim + s.d - R * (1 + s.q) + 1; show(); };
  new ResizeObserver(again).observe(page);
  return { again };
}
