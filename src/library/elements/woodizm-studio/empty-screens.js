// "A little room for wonder": the empty bag is an empty shelf with a place kept free. Press the
// place, or point at the way out, and one of the studio's clocks rolls in to stand there.
import { css, html, pic } from '../../kit.js';
import store, { star } from './_store.js';

const CLOCKS = ['woodizm-round-bark', 'woodizm-round-geode', 'woodizm-round-sea'];
export default {
  store,
  css: css`
.all { display: grid; grid-template-rows: minmax(0, 1fr) auto; } .rm { position: relative; overflow: hidden; background: linear-gradient(#f5efdf, #e9dfcb 62%, #dccfb6); }
.sf { position: absolute; left: 50%; bottom: 30px; width: min(80%, 560px); height: 26px; margin-left: calc(min(80%, 560px) / -2); border-radius: 5px; background: url(${pic('woodizm-button')}) 50% 46% / 108% 470%; box-shadow: inset 0 2px 1px #ffd9a055, inset 0 -5px 7px #1a0c0677, 0 12px 20px -5px #34251f80; } .sf::before { content: ''; position: absolute; left: 2%; right: 2%; bottom: 100%; height: 8px; background: linear-gradient(#5f3a25, #7d4d30); clip-path: polygon(2.4% 0, 97.6% 0, 100% 100%, 0 100%); }
.pl { position: absolute; left: 50%; bottom: 60px; width: 168px; height: 168px; margin-left: -84px; border-radius: 50%; color: #6c5b50; display: grid; place-items: center; z-index: 1; } .pl::before { content: ''; position: absolute; inset: 2px; border: 2px dashed #6c5b5099; border-radius: 50%; transition: transform .7s cubic-bezier(.3, 1.5, .5, 1), opacity .25s; } .pl:is(:hover, .is-over)::before { transform: rotate(24deg) scale(1.03); } .has .pl::before { opacity: 0; } .pl .star { transition: opacity .25s, transform .7s cubic-bezier(.3, 1.5, .5, 1); } .pl:is(:hover, .is-over) .star { transform: rotate(90deg) scale(1.25); } .has .pl .star { opacity: 0; }
.ck { position: absolute; left: 50%; bottom: 60px; width: 168px; height: 168px; margin-left: -84px; visibility: hidden; filter: drop-shadow(3px 6px 5px #34251f66); } .ck img { display: block; width: 100%; height: 100%; } .ck.on { visibility: visible; } .sd { position: absolute; left: 50%; bottom: 55px; width: 120px; height: 12px; margin-left: -60px; border-radius: 50%; background: radial-gradient(closest-side, #1a0c06aa, transparent); opacity: 0; }
.say { display: grid; justify-items: center; gap: 9px; padding: 20px 22px 28px; text-align: center; background: var(--cream); box-shadow: 0 -1px var(--line); } .say .caps { color: #34616a; } .say h4 { font-size: 38px; } .say p { text-wrap: balance; max-width: 36ch; color: var(--muted); font-size: 15px; } .sec { display: inline-flex; align-items: center; gap: 26px; min-height: 54px; margin-top: 9px; padding: 12px 24px 12px 20px; border: 1px solid #56372c80; border-radius: 4px; background: #f7f0dd; box-shadow: inset -5px 0 0 var(--blue); font-size: 14px; font-weight: 600; transition: background-color .25s, box-shadow .35s var(--e); } .sec:is(:hover, .is-over) { background: #eee1c5; box-shadow: inset -14px 0 0 var(--blue); } .sec b { font-size: 19px; line-height: 1; transition: transform .35s var(--e); } .sec:is(:hover, .is-over) b { transform: translate(-5px, -2px); } .sec:is(:active, .is-down) { transform: translateY(1px); }
@container stage (max-width: 469px) { .say h4 { font-size: 34px; } .sf { width: 86%; margin-left: -43%; } }`,
  html: html`<div class="rm"><i class="sf"></i><i class="sd"></i>${CLOCKS.map((n) => `<div class="ck"><img src="${pic(n)}" width="264" height="264" alt=""></div>`).join('')}<button class="pl" aria-label="Show a piece that could stand here">${star(20)}</button></div>
<div class="say"><span class="caps">A little room for wonder</span><h4 class="serif">Your bag is empty.</h4><p>There is a place for a clock, a table or a chessboard.</p><button class="sec" data-note="Opens the collection"><span>Explore the collection</span><b>↗</b></button></div>`,
  start(c) {
    const rm = c.$('.rm'), all = c.$$('.ck'), sf = c.$('.sf'), sd = c.$('.sd'), R = 84;
    const at = all.map(() => 0), stops = all.map(() => null);
    let now = -1;
    const put = (i, x) => { at[i] = x; all[i].style.transform = `translateX(${x.toFixed(1)}px)`; all[i].firstElementChild.style.transform = `rotate(${(x / R).toFixed(4)}rad)`; if (i === now) { sd.style.transform = `translateX(${x.toFixed(1)}px)`; sd.style.opacity = 1; } };
    const roll = (i, from, to, done) => { stops[i]?.(); stops[i] = null; all[i].classList.add('on'); if (c.calm) { put(i, to); done?.(); return; } stops[i] = c.glide([0.95, 0.24], from, to, (x) => put(i, x), () => { stops[i] = null; done?.(); }); };
    const next = () => {
      const far = rm.clientWidth / 2 + R + 20, old = now; now = (now + 1) % all.length; rm.classList.add('has');
      if (old >= 0) roll(old, at[old], far, () => { if (old !== now) all[old].classList.remove('on'); });
      roll(now, -far, 0);
      if (!c.calm) c.after(430, () => sf.animate([{ transform: 'none' }, { transform: 'translateY(3px)' }, { transform: 'none' }], { duration: 260, easing: 'ease-out' }));
    };
    // whoever only points at the way out sees one too, and it rolls off again
    const away = () => { if (now < 0) return; const i = now, far = rm.clientWidth / 2 + R + 20; now = -1; rm.classList.remove('has'); sd.style.opacity = 0; roll(i, at[i], far, () => { if (now !== i) all[i].classList.remove('on'); }); };
    let turn = -1;
    c.press('.pl', () => { next(); turn = now; });
    for (const on of ['pointerenter', 'focus']) c.on(c.$('.sec'), on, () => { if (now < 0) { now = turn; next(); turn = now; rm.dataset.peek = ''; } });
    for (const no of ['pointerleave', 'blur']) c.on(c.$('.sec'), no, () => { if ('peek' in rm.dataset) { delete rm.dataset.peek; away(); } });
    c.demo(async (d) => { await d.wait(700); await d.tap('.pl'); await d.wait(1700); await d.tap('.pl'); await d.wait(1700); away(); await d.wait(600); now = turn; next(); turn = now; await d.over('.sec', 1500); away(); });
  },
};
