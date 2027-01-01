// An address has two halves joined by an @, glasses have two lenses joined by a bridge. The frame
// grows with what is typed, and only a complete address gives a complete pair of glasses.
import { again, css, fields, html, says } from '../../kit.js';
import store, { ic } from './_store.js';

export default {
  store,
  css: css`
.all { display: grid; place-content: center; justify-items: center; grid-template-columns: minmax(0, 1fr); text-align: center; padding: 20px; } .all::before { content: ''; position: absolute; inset: 0; background: radial-gradient(60% 52% at 50% 52%, #2c5a5788, transparent); } .all > * { position: relative; }
h4 { font-size: 60px; } .all > p { margin-top: 12px; color: var(--muted); font-size: 16px; }
form { width: 100%; margin-top: 34px; display: grid; justify-items: center; } .w { display: grid; width: 100%; } label { position: relative; display: block; width: 100%; height: 112px; cursor: text; } label input { position: absolute; inset: 0; width: 100%; padding: 0; border: 0; background: none; text-align: center; font-family: inherit; letter-spacing: .07em; font-weight: 400; color: var(--ink); outline: none; caret-color: var(--gold); } label input::placeholder { color: #93a8a0; opacity: 1; }
.fr { position: absolute; left: 50%; top: 0; height: 100%; width: 0; color: #6f8a82; transition: color .3s; } .fr > * { position: absolute; top: 0; left: 0; } .ln { height: 100%; border: 2.5px solid currentColor; border-radius: 30px 30px 50px 50px / 30px 30px 62px 62px; background: linear-gradient(118deg, #ffffff1c, #ffffff05 46%); overflow: hidden; } .ln::after { content: ''; position: absolute; inset: -20% auto -20% -60%; width: 46%; background: linear-gradient(90deg, transparent, #fff8e57a, transparent); transform: skewX(-22deg); opacity: 0; }
.br { top: 25px; height: 15px; border: 2.5px solid currentColor; border-bottom: 0; border-radius: 50% 50% 0 0 / 100% 100% 0 0; } .ar { top: 21px; width: 30px; height: 9px; border-radius: 3px; background: currentColor; transform: scaleX(0); transition: transform .2s; } .ar.l { transform-origin: 100% 50%; border-radius: 9px 2px 2px 3px; } .ar.r { transform-origin: 0 50%; border-radius: 2px 9px 3px 2px; } .wait .ln.r { border-style: dashed; background: none; }
label input:focus-visible { outline: none; } .ln { transition: box-shadow .3s; } label:focus-within .ln { box-shadow: 0 0 0 4px #e3cf9a3d, 0 0 26px #e3cf9a2e; } label:hover .fr { color: #95aca3; } label:focus-within .fr { color: #b9a67e; } .is-ok .fr, .is-ok:hover .fr { color: var(--gold); } .is-ok .ar { transform: none; transition: transform .5s .08s cubic-bezier(.3, 1.9, .5, 1); } .is-bad .fr { color: #e39a82; } .nudge { animation: no .38s; } @keyframes no { 25% { transform: translateX(-7px); } 55% { transform: translateX(5px); } 80% { transform: translateX(-2px); } }
.is-sent .fr { animation: nod .8s cubic-bezier(.3, 0, .3, 1); } @keyframes nod { 25% { transform: translateY(9px) scale(1.01, .96); } 55% { transform: translateY(-5px); } 78% { transform: translateY(1px); } } .is-sent .ln::after { animation: glint .9s .15s; } .is-sent .ln.r::after { animation-delay: .3s; } @keyframes glint { 0% { opacity: 1; transform: translateX(0) skewX(-22deg); } 100% { opacity: 1; transform: translateX(560%) skewX(-22deg); } }
form .gold { margin-top: 18px; min-width: 168px; } form em, form output { grid-row: 2; grid-column: 1; min-height: 21px; margin-top: 12px; font-size: 14px; font-style: normal; } form em { color: #f0b9a6; opacity: 0; } .is-bad em { opacity: 1; } form output { color: var(--gold-hi); font-weight: 500; }
@container stage (max-width: 469px) { .all { padding: 14px; } h4 { font-size: 45px; } .all > p { max-width: 24ch; font-size: 15.5px; } form { margin-top: 30px; } label { height: 94px; } .ln { border-radius: 26px 26px 42px 42px / 26px 26px 52px 52px; } .br { top: 20px; } .ar { top: 17px; } }`,
  html: html`<h4 class="serif">Stay in the frame</h4><p>Receive news from Shiva Opticals Southend.</p>
<form novalidate><div data-f class="w"><label><span class="fr" aria-hidden="true"><i class="ar l"></i><i class="ln l"></i><i class="br"></i><i class="ln r"></i><i class="ar r"></i></span><input name="email" type="email" aria-label="Email address" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="you@example.com"></label><em data-err></em><output role="status"></output></div><button class="gold"><b>Subscribe</b>${ic.arrow()}</button></form>`,
  start(c) {
    const label = c.$('label'), field = c.$('input'), box = c.$('[data-f]'), fr = c.$('.fr'), out = c.$('output'), [al, l, br, r, ar] = fr.children;
    const pen = document.createElement('canvas').getContext('2d');
    let now = null, stop = null, size = 0;
    const long = (t, s = size) => { pen.font = `400 ${s}px 'IBM Plex Sans', system-ui, sans-serif`; return pen.measureText(t).width + t.length * s * 0.07; };
    // where the two lenses end: [left from, left to, right from, right to, how far all of it moves]
    const aim = () => {
      const text = field.value || field.placeholder, k = text.indexOf('@'), wide = label.clientWidth, most = Math.min(wide, 640) - 96, big = c.width < 470 ? 20 : 27;
      size = Math.max(16, Math.min(big, (big * most) / long(text, big)));
      // the rim runs through the small gap between two letters
      const all = Math.min(long(text), most), gap = size * 0.035, a = k < 0 ? all : Math.min(all, long(text.slice(0, k))), b = k < 0 ? a + size * 1.1 : Math.min(all, long(text.slice(0, k + 1))), rest = k < 0 || k === text.length - 1, pad = size * 0.95;
      const x = [-all / 2 - pad, -all / 2 + a - gap + 1.3, -all / 2 + b - gap - 1.3, rest ? -all / 2 + b + size * 2.6 : all / 2 + pad];
      box.classList.toggle('wait', rest);
      return [...x, -(x[0] + x[3]) / 2];
    };
    const put = (v) => {
      now = v; const [a, b, d, e, m] = v;
      l.style.cssText = `left:${a.toFixed(1)}px;width:${Math.max(30, b - a).toFixed(1)}px`; r.style.cssText = `left:${d.toFixed(1)}px;width:${Math.max(30, e - d).toFixed(1)}px`;
      br.style.cssText = `left:${(b - 3).toFixed(1)}px;width:${Math.max(8, d - b + 6).toFixed(1)}px`; al.style.left = `${(a - 29).toFixed(1)}px`; ar.style.left = `${(e - 1).toFixed(1)}px`;
      label.style.transform = `translateX(${m.toFixed(1)}px)`;
    };
    const fit = (jump) => {
      const from = now, goal = aim(); field.style.fontSize = `${size.toFixed(2)}px`; stop?.(); stop = null;
      if (!from || jump === true || c.calm) { put(goal); return; }
      stop = c.glide('pop', 0, 1, (t) => put(goal.map((g, i) => from[i] + (g - from[i]) * t)));
    };
    fields(c, 'form', { email: (v) => (!v ? 'Please enter your email address.' : /^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(v) ? '' : v.includes('@') ? 'The second half is not complete yet.' : 'The @ that joins the two halves is missing.') }, () => {
      out.textContent = 'Thank you for subscribing.'; again(box, 'is-sent'); says(c, c.$('.gold'), 'Subscribed'); c.hold(false);
    });
    c.on(field, 'input', () => { fit(); out.textContent = ''; box.classList.remove('is-sent'); });
    c.size(() => fit(true)); document.fonts?.ready.then(() => fit(true));
    if (c.calm) { field.value = 'asha@example.com'; field.dispatchEvent(new Event('input', { bubbles: true })); }
    c.demo(async (d) => { await d.wait(600); await d.type(field, 'asha'); await d.wait(500); await d.tap('.gold'); await d.wait(1300); await d.type(field, 'asha@example.com', 70); await d.wait(500); await d.tap('.gold'); await d.wait(1800); });
  },
};
