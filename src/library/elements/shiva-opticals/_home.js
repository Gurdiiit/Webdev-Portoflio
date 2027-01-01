// The store's home page, as far as the elements that stand on a page need it.
import { css, html, pic } from '../../kit.js';
import { SHAPES, ic, shape } from './_store.js';

export const hero = html`<section class="hero"><div class="copy"><h4 class="serif">See beyond style.</h4><p>Sunglasses that redefine everyday luxury.</p>
<button class="gold" data-shop>Explore sunglasses${ic.arrow()}</button><a class="find" href="#">Find your frame</a>
<div class="near glass">${ic.pin()}<p><b>A familiar place. A personal approach.</b><span>Visit us in Malviya Nagar, New Delhi.</span></p></div></div>
<figure class="shot"><img src="${pic('shiva-campaign')}" alt=""><figcaption class="glass"><span>Selected at Shiva Opticals</span><b>Sunglasses ${ic.arrow(16)}</b></figcaption></figure></section>`;

export const FRAMES = [
  { id: '2431', pic: 'shiva-burberry-2431', brand: 'Burberry', model: '2431 4161 54', price: 18690, shape: 'Cat eye', mm: [54, 17, 140], colour: 'Black', sold: true },
  { id: '18zv', pic: 'shiva-prada-18zv', brand: 'Prada', model: '18ZV 18I/1O1 56', price: 25210, shape: 'Rectangle', mm: [56, 17, 140], colour: 'Havana' },
  { id: '02v', pic: 'shiva-prada-02v', brand: 'Prada', model: '02V 2581/O1', price: 20330, shape: 'Round', mm: [51, 22, 140], colour: 'Brown' },
  { id: '21zv', pic: 'shiva-21zv', brand: 'Prada', model: '21ZV 11R/1O1 53', price: 27890, shape: 'Cat eye', mm: [53, 17, 145], colour: 'Green' },
];
// the same frame in its other colours, for a row and for the filters
export const SHELF = [
  ...FRAMES,
  { ...FRAMES[2], id: '02v-grey', pic: 'shiva-prada-02v-grey', model: '02V Grey', colour: 'Grey' },
  { ...FRAMES[2], id: '02v-havana', pic: 'shiva-02v-havana', model: '02V 2AU1/O1', colour: 'Havana' },
];

export const mood = html`<section class="mood"><h4 class="serif">Find your frame of mind.</h4><div class="shapes">${Object.keys(SHAPES).map((s) => `<div class="shp">${shape(s, 132)}<span>${SHAPES[s][0]}${ic.arrow(14)}</span></div>`).join('')}</div></section>
<section class="shelf">${FRAMES.map((f) => `<article class="fr"><img src="${pic(f.pic)}" alt=""><b>${f.brand}</b><span>${f.model.split(' ')[0]} · ${f.shape}</span><strong>₹${f.price.toLocaleString('en-IN')}</strong></article>`).join('')}</section>`;

export const homeCss = css`
.hero { position: relative; height: 560px; }
.copy { position: absolute; left: 44px; top: 26px; width: 420px; }
.copy h4 { font-size: 72px; letter-spacing: -.03em; line-height: .96; }
.copy > p { margin: 18px 0 24px; color: var(--muted); font-size: 16px; }
.copy .gold { height: 52px; font-size: 15px; }
.find { display: block; width: max-content; margin: 20px 0 30px; font-weight: 500; text-decoration: underline; text-underline-offset: 5px; }
.near { display: flex; align-items: center; gap: 13px; width: max-content; padding: 14px 20px 14px 16px; border-radius: 20px; } .near b { display: block; font-weight: 600; font-size: 14px; } .near span { color: var(--muted); font-size: 12.5px; }
.shot { position: absolute; right: 24px; top: 0; bottom: 26px; left: 44%; border-radius: 26px; overflow: hidden; }
.shot img { position: absolute; inset: -4%; width: 108%; height: 108%; max-width: none; object-fit: cover; object-position: 100% 50%; }
.shot figcaption { position: absolute; left: 16px; right: 16px; bottom: 16px; display: flex; justify-content: space-between; align-items: center; height: 56px; padding: 0 20px; border-radius: 20px; font-size: 13px; } .shot b { display: flex; align-items: center; gap: 10px; font-weight: 500; }
.mood { padding: 40px 28px 0; border-top: 1px solid var(--line); } .mood h4 { font-size: 44px; text-align: center; }
.shapes { display: grid; grid-template-columns: repeat(6, 1fr); gap: 12px; margin-top: 26px; }
.shp { display: grid; justify-items: center; min-width: 0; gap: 14px; padding: 24px 14px 16px; border: 1px solid var(--line); border-radius: 24px; background: var(--surface); } .shp > svg { max-width: 100%; height: auto; } .shp span { display: flex; align-items: center; gap: 8px; font-weight: 500; }
.shelf { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; padding: 34px 28px 120px; }
.fr { display: grid; gap: 2px; padding-bottom: 16px; border: 1px solid var(--line); border-radius: 24px; background: var(--surface); overflow: hidden; } .fr img { width: 100%; aspect-ratio: 1.35; object-fit: contain; background: #fff; margin-bottom: 12px; } .fr > :not(img) { padding: 0 16px; } .fr b { font-size: 17px; font-weight: 600; } .fr span { color: var(--muted); font-size: 13px; } .fr strong { margin-top: 5px; font-size: 16px; font-weight: 600; }
@container stage (min-width: 750px) and (max-width: 900px) { .copy { left: 30px; width: calc(44% - 46px); } .copy h4 { font-size: 7.4cqw; } .copy > p { font-size: 15px; } .near { width: auto; } }
@container stage (max-width: 749px) {
  .hero { height: auto; padding: 8px 16px 26px; }
  .copy { position: static; width: auto; } .copy h4 { font-size: 46px; max-width: 5em; } .copy > p { margin: 12px 0 18px; font-size: 15px; } .find { margin: 16px 0 18px; } .near { width: auto; }
  .shot { position: relative; inset: auto; height: 250px; margin-top: 18px; border-radius: 22px; } .shot img { inset: auto -4% auto auto; top: 50%; width: 188%; height: auto; min-height: 108%; translate: 0 -50%; }
  .mood { padding: 26px 16px 0; } .mood h4 { font-size: 32px; text-align: left; } .shapes { grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 18px; } .shp svg:first-child { width: 100%; height: auto; }
  .shelf { grid-template-columns: 1fr 1fr; gap: 10px; padding: 22px 16px 120px; }
}
`;
