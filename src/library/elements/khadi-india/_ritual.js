// The four rituals of the campaign page: words, photos and the product each one is about.
import { css, html, pic } from '../../kit.js';
import { sw } from './_store.js';

export const RITUALS = [
  { id: 'hair', pic: 'khadi-story-hair', cap: 'Heena-Amla shampoo', title: 'Henna and amla, the way it was always done.', text: 'Heena-Amla & Honey Herbal Shampoo, free of SLS and parabens, made in small batches in Kashipur.', item: ['khadi-heena', 'Heena-Amla & Honey Herbal Shampoo', '210 ml · ₹185'] },
  { id: 'bath', pic: 'khadi-story-bath', cap: 'Lavender & Jasmine bath', title: 'An evening soak in lavender and jasmine.', text: 'Pour under running water, swirl to a rich foam, then sink in and relax.', item: ['khadi-pack-sg-lavender', 'Lavender & Jasmine Bubble Bath', '210 ml · ₹210'] },
  { id: 'skin', pic: 'khadi-story-skin', cap: 'Neem Tulsi face wash', title: 'Neem and tulsi, for a face that feels clean.', text: 'Wet your face, massage the face wash in gently, and rinse. Every morning and night.', item: ['khadi-pack-fw-neem-tulsi', 'Neem Tulsi Herbal Face Wash', '210 ml · ₹195'] },
  { id: 'body', pic: 'khadi-story-body', cap: 'Almond & Olive oil', title: 'Almond and olive, warmed between the palms.', text: 'Apply gently and massage in slow, circular motions. For adults only.', item: ['khadi-pack-mo-almond-olive', 'Almond & Olive Massage Oil', '210 ml · ₹225'] },
];
export const item = ([photo, name, meta], more = '') => html`<div class="it"><a href="#"><span class="it-p"><img src="${pic(photo)}" alt=""></span><span><strong>${name}</strong><small class="mono">${meta}</small></span></a>${more}</div>`;
export const itemCss = css`
.it { display: inline-flex; align-items: center; gap: 14px; padding: 8px 18px 8px 8px; border-radius: 18px; background: #fffdf8; box-shadow: 0 0 0 1px #10231a1f; } .it a { display: flex; align-items: center; gap: 14px; color: inherit; } .it-p { flex: none; display: grid; place-items: center; width: 58px; height: 58px; border-radius: 12px; background: #f5f1e9; overflow: hidden; } .it-p img { width: 54px; height: 54px; object-fit: contain; mix-blend-mode: multiply; } .it strong { display: block; font-size: 15px; line-height: 1.25; } .it small { display: block; margin-top: 3px; color: #4f483f; font-size: 12px; }
@container stage (max-width: 749px) { .it { gap: 10px; padding: 7px 12px 7px 7px; } .it a { gap: 10px; } .it-p { width: 48px; height: 48px; } .it-p img { width: 44px; height: 44px; } .it strong { font-size: 13.5px; } .it small { font-size: 11.5px; } }`;
// a running stitch that is sewn as far as --p says, with the needle at its tip
export const thread = '<i class="thr"><b></b></i>';
export const threadCss = css`
.thr { position: relative; display: block; height: 3px; background: repeating-linear-gradient(90deg, #10231a42 0 5px, #0000 5px 9px) 0 50% / 100% 2px no-repeat; } .thr b { position: absolute; left: 0; top: 0; width: calc(var(--p, 0) * 100%); height: 3px; background: repeating-linear-gradient(90deg, #a3122a 0 5px, #0000 5px 9px); } .thr b::after { content: ''; position: absolute; right: -19px; top: 0; width: 20px; height: 3px; background: linear-gradient(#c9c6bc, #7e7b72); clip-path: polygon(0 0, 100% 50%, 0 100%); opacity: var(--pin, 0); }`;
export { sw };
