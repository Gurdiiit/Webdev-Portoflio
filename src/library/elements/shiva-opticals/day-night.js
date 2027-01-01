// Day and night. The other side of the store opens out of the button that was pressed.
import { css, goTo, html, pic } from '../../kit.js';
import store, { ic } from './_store.js';

const side = (day) => `<div class="side sv${day ? ' is-day' : ''}" ${day ? 'inert' : ''}>
<div class="bar glass"><i class="brand"></i><nav><span>Eyeglasses</span><span>Sunglasses</span><span>Contact lenses</span></nav>
<button class="sun" data-turn aria-label="${day ? 'Night' : 'Day'}">${day ? ic.moon(22) : ic.sun(22)}</button></div>
<div class="shot"><img src="${pic('shiva-prada-02v')}" alt=""></div>
<div class="say"><h4 class="serif">Prada 02V</h4><p class="m">Brown · 2581/O1</p><p class="p">₹20,330.00 <span>Frame only</span></p><button class="gold" data-note="Adds the frame to the tray">Add frame to tray</button></div>
</div>`;
export default {
  store,
  css: css`
.side { position: absolute; inset: 0; background: var(--bg); color: var(--ink); }
.side.is-up { z-index: 1; }
.bar { position: absolute; left: 12px; right: 12px; top: 12px; height: 62px; display: flex; align-items: center; justify-content: space-between; padding: 0 8px 0 22px; border-radius: 22px; }
.brand { width: 142px; height: 24px; }
nav { display: none; gap: 26px; }
.sun { display: grid; place-items: center; width: 48px; height: 48px; border-radius: 16px; transition: background-color .25s, transform .5s var(--e); }
.sun:is(:hover, .is-over) { background: color-mix(in srgb, var(--ink) 9%, transparent); transform: rotate(24deg); }
.sun:is(:active, .is-down) { transform: scale(.9) rotate(24deg); transition-duration: .08s; }
.shot { position: absolute; left: 12px; right: 12px; top: 86px; height: 150px; border-radius: 22px; background: #fff; overflow: hidden; }
.shot img { width: 100%; height: 100%; object-fit: contain; }
.say { position: absolute; left: 24px; right: 24px; top: 254px; }
h4 { font-size: 32px; } .m { color: var(--muted); }
.p { margin: 4px 0 14px; font-size: 18px; font-weight: 500; } .p span { font-size: 13px; font-weight: 400; color: var(--muted); }
.gold { width: 100%; }
@container stage (min-width: 750px) {
  nav { display: flex; }
  .shot { left: 12px; right: 44%; top: 88px; bottom: 12px; height: auto; }
  .say { left: 60%; right: 40px; top: 132px; } h4 { font-size: 46px; } .p { margin: 14px 0 24px; } .gold { width: auto; }
}`,
  html: html`${side(false)}${side(true)}`,
  start(c) {
    const sides = c.$$('.side');
    let on = 0;
    sides[0].classList.add('is-up');
    c.press('[data-turn]', (b, e) => {
      const r = b.getBoundingClientRect(), o = c.host.getBoundingClientRect(), x = r.left - o.left + r.width / 2, y = r.top - o.top + r.height / 2;
      const was = sides[on], now = sides[(on = 1 - on)], far = Math.ceil(Math.hypot(Math.max(x, o.width - x), Math.max(y, o.height - y)));
      was.classList.remove('is-up'); now.classList.add('is-up');
      was.inert = true; now.inert = false;
      goTo(e, now.querySelector('[data-turn]')); // the button that was pressed has gone under
      now.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${far}px at ${x}px ${y}px)`] }, { duration: 620, easing: 'cubic-bezier(.45,0,.15,1)' });
    });
    c.demo(async (d) => { await d.tap(sides[0].querySelector('[data-turn]')); await d.wait(1600); await d.tap(sides[1].querySelector('[data-turn]')); });
  },
};
