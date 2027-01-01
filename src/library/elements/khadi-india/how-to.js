// Three steps, sewn together. The needle goes from one number to the next, and the product the
// steps are about waits underneath with its price.
import { css, html, pic } from '../../kit.js';
import store from './_store.js';
import { item, itemCss, sw } from './_ritual.js';

const WAYS = [
  { tab: 'Hair', pic: 'khadi-pour', at: '50% 30%', of: 'Lemon Juice & Amla Shampoo', title: 'Wash day, in three steps', steps: [['Apply', 'Apply to wet hair.'], ['Lather', 'Massage into a rich lather.'], ['Rinse', 'Rinse thoroughly.']], item: ['khadi-pack-sh-lemon', 'Lemon Juice & Amla Herbal Shampoo', '210 ml · ₹185'] },
  { tab: 'Skin', pic: 'khadi-story-skin', at: '50% 32%', of: 'Neem Tulsi Face Wash', title: 'A clean face, morning and night', steps: [['Wet', 'Wet your face.'], ['Massage', 'Gently massage the face wash in.'], ['Rinse', 'Rinse with water.']], item: ['khadi-pack-fw-neem-tulsi', 'Neem Tulsi Herbal Face Wash', '210 ml · ₹195'] },
  { tab: 'Bath', pic: 'khadi-leaf-bath', at: '50% 50%', of: 'Calendula & Jojoba Bath', title: 'A foam bath, the slow way', steps: [['Pour', 'Pour into the tub under running water.'], ['Swirl', 'Swirl to a rich, foamy lather.'], ['Soak', 'Sink in and relax.']], item: ['khadi-pack-sg-calendula', 'Calendula & Jojoba Bubble Bath', '210 ml · ₹210'] },
  { tab: 'Body', pic: 'khadi-story-body', at: '50% 24%', of: 'Almond & Olive Massage Oil', title: 'An oil massage, in slow circles', steps: [['Apply', 'Apply the massage oil gently.'], ['Massage', 'Massage in slow, circular motions.']], say: 'For adults only.', item: ['khadi-pack-mo-almond-olive', 'Almond & Olive Massage Oil', '210 ml · ₹225'] },
];
export default {
  store,
  css: itemCss + css`
.wrap { position: absolute; inset: 24px 40px 26px; display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.02fr); grid-template-rows: auto 1fr; gap: 16px 54px; max-width: 1240px; margin: 0 auto; } .tabs { grid-column: 1 / -1; display: flex; gap: 8px; } .tabs .chip { height: 44px; }
.ph { position: relative; border-radius: 30px; overflow: hidden; --r: 30px; --si: 9px; --sc: #fff8e8f2; } .ph img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; } .ph .sw { z-index: 2; }
.way { align-self: center; } .way > .lab { color: #a3122a; } .way h4 { margin: 10px 0 24px; font-size: 42px; line-height: 1.04; text-wrap: balance; } .stps { position: relative; display: grid; gap: 22px; margin: 0 0 26px; padding: 0; list-style: none; } .stp { display: grid; grid-template-columns: 56px 1fr; gap: 20px; align-items: center; } .stp i { position: relative; z-index: 1; display: grid; place-items: center; width: 56px; height: 56px; border-radius: 50%; corner-shape: round; color: #2a1703; font: 600 25px/1 var(--hf); } .stp strong { display: block; font-size: 19px; line-height: 1.3; } .stp span { font-size: 15.5px; color: #2b2a25; }
.sewn { position: absolute; left: 27px; top: 30px; bottom: 30px; width: 2px; } .sewn b { position: absolute; left: 0; top: 0; width: 2px; height: calc(var(--p, 1) * 100%); background: repeating-linear-gradient(#a3122a 0 6px, #0000 6px 11px); } .sewn b::after { content: ''; position: absolute; left: -1.2px; bottom: -24px; width: 4.4px; height: 26px; background: linear-gradient(90deg, #d9d6cc, #7e7b72); clip-path: polygon(0 0, 100% 0, 50% 100%); opacity: var(--pin, 0); transition: opacity .25s; } .say { display: block; margin: -6px 0 16px; color: #7a0e1e; font-size: 13px; } .it .btn { margin-left: 6px; min-width: 76px; }
@container stage (max-width: 749px) { .wrap { inset: 14px 14px 16px; display: flex; flex-direction: column; gap: 12px; } .tabs { gap: 6px; } .tabs .chip { flex: 1; padding: 0 6px; } .ph { flex: 1; min-height: 0; border-radius: 22px; --r: 22px; --si: 6px; } .way { align-self: auto; } .way h4 { margin: 6px 0 14px; font-size: 27px; } .stps { gap: 12px; margin-bottom: 15px; } .stp { grid-template-columns: 46px 1fr; gap: 14px; } .stp i { width: 46px; height: 46px; font-size: 21px; } .stp strong { font-size: 16.5px; } .stp span { font-size: 14px; } .sewn { left: 22px; } .it { display: flex; } .it a { flex: 1; min-width: 0; } .it .btn { padding: 0 14px; min-width: 62px; height: 44px; } .say { margin: -4px 0 10px; } }`,
  html: html`<section class="wrap"><div class="tabs" role="group" aria-label="Choose a ritual">${WAYS.map((w, i) => `<button class="chip" aria-pressed="${!i}" data-i="${i}">${sw}${w.tab}</button>`).join('')}</div><figure class="ph">${sw}</figure><div class="way" aria-live="polite"></div></section>`,
  start(c) {
    const ph = c.$('.ph'), way = c.$('.way'), tabs = c.$$('.tabs .chip');
    let stop = null, sets = 0;
    const show = (i, first) => {
      const w = WAYS[i], n = w.steps.length, me = ++sets; tabs.forEach((t, k) => t.setAttribute('aria-pressed', k === i));
      way.innerHTML = html`<span class="lab">${w.of}</span><h4 class="hf">${w.title}</h4><ol class="stps"><li class="sewn" aria-hidden="true"><b></b></li>${w.steps.map(([t, d], k) => `<li class="stp"><i class="fab-haldi">${k + 1}</i><div><strong>${t}</strong><span>${d}</span></div></li>`).join('')}</ol>${w.say ? `<span class="say mono">${w.say}</span>` : ''}${item(w.item, `<button class="btn btn-green btn-sm" data-add>${sw}<span>Add</span></button>`)}`;
      const old = ph.querySelector('img'), img = Object.assign(new Image(), { src: pic(w.pic), alt: '' }); img.style.objectPosition = w.at; ph.append(img);
      const clear = () => { if (me === sets) ph.querySelectorAll('img').forEach((x) => { if (x !== img) x.remove(); }); };
      stop?.(); stop = null; const seam = way.querySelector('.sewn');
      if (c.calm || first) { clear(); if (c.calm) return; } else {
        // the new photo is hung over the old one
        const go = () => { img.animate([{ clipPath: 'inset(0 0 100% 0)', transform: 'translateY(-26px) scale(1.06)' }, { clipPath: 'inset(0 0 0 0)', transform: 'none' }], { duration: 720, easing: 'cubic-bezier(.16, 1, .3, 1)' }).onfinish = clear; old?.animate([{ transform: 'none' }, { transform: 'translateY(26px)' }], { duration: 720, easing: 'cubic-bezier(.16, 1, .3, 1)' }); };
        if (img.complete) go(); else { img.style.visibility = 'hidden'; img.decode().catch(() => {}).then(() => { img.style.visibility = ''; go(); }); }
      }
      const steps = [...way.querySelectorAll('.stp')], up = (el, wait) => el.animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 560, delay: wait, easing: 'cubic-bezier(.2, .9, .3, 1.12)', fill: 'backwards' });
      if (!first) [...way.children].forEach((el, k) => { if (!el.matches('.stps')) up(el, k * 55); });
      steps.forEach((el) => { el.style.opacity = 0; }); seam.style.setProperty('--p', 0); seam.style.setProperty('--pin', 1);
      let seen = -1, t = 0;
      stop = c.frame((dt) => {
        t = Math.min(1, t + dt / (0.55 * n)); const e = t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2; seam.style.setProperty('--p', e.toFixed(4));
        for (let k = seen + 1; k < n && e >= (k / (n - 1)) * 0.97 - 0.02; k++) { seen = k; steps[k].style.opacity = ''; up(steps[k], 0); steps[k].firstElementChild.animate([{ transform: 'scale(.5)' }, { transform: 'scale(1.16)', offset: 0.5 }, { transform: 'none' }], { duration: 460, easing: 'ease-out' }); }
        if (t >= 1) { stop(); stop = null; seam.style.setProperty('--pin', 0); }
      });
    };
    c.press('[data-i]', (b) => { if (b.getAttribute('aria-pressed') !== 'true') show(+b.dataset.i); });
    c.press('[data-add]', (b) => { const s = b.querySelector('span'); s.textContent = 'Added'; c.note('Goes into the cart'); c.after(1600, () => { s.textContent = 'Add'; }); });
    show(0, true);
    c.demo(async (d) => { await d.wait(2200); await d.tap('[data-i="1"]'); await d.wait(2600); await d.tap('[data-i="2"]'); });
  },
};
