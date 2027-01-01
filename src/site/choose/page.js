// The page to choose one of the three sites on: what each is about, a way in, and the same page of all
// three beside each other. It is for the owner's eyes and goes once one site is chosen.
// The pictures are made by tools/choose-pictures.mjs.
import { SITES } from '../table.js';

const SAY = {
  'first-light': { line: 'A city before dawn. Every project is a shop, and its shutter rolls up on the site inside.', press: 'Press a shutter.' },
  'both-sides': { line: 'A wall of discs that turns over. The site is on the front, the work behind it on the back.', press: 'Turn something over.' },
  'one-drop': { line: 'One drop of light, and letters that stretch. Everything gives when you press it.', press: 'Press a letter.' },
};
export const ROWS = [
  ['home', 'Home', ''], ['solutions', 'Solutions', 'solutions/'], ['work', 'Work', 'work/'], ['store', 'A store', 'work/khadi-india/'], ['dashboard', 'The dashboard', 'work/daybreak-dashboard/'],
  ['elements', 'Elements', 'elements/'], ['about', 'About', 'about/'], ['contact', 'Contact', 'contact/'],
];
const names = Object.keys(SITES), at = (n, page = '') => `/${n}/${page}`, pic = (n, id, size) => `/src/site/choose/pictures/${n}-${id}-${size}.webp`;

export const choose = () => `<main>
  <header><h1>Three sites. One stays.</h1><p>Every one is complete, with the same pages and the same words. Open one and click through it, or go down the list and compare them page by page.</p></header>
  <section class="ways">${names.map((n) => `<article class="way way--${n}"><h2>${SITES[n].name}</h2><p>${SAY[n].line}</p><a class="open" href="${at(n)}">Open ${SITES[n].name}</a></article>`).join('')}</section>
  <div class="bar" aria-hidden="true">${names.map((n) => `<b class="way--${n}">${SITES[n].name}</b>`).join('')}</div>
  ${ROWS.map(([id, name, page], i) => `<section class="row"><h3>${name}</h3><div class="row__in">${names.map((n) => `<a href="${at(n, page)}" aria-label="${name}, ${SITES[n].name}"><picture><source media="(min-width: 861px)" srcset="${pic(n, id, 'desk')}" width="640" height="400"><img src="${pic(n, id, 'phone')}" width="260" height="507" alt=""${i > 1 ? ' loading="lazy"' : ''}></picture></a>`).join('')}</div></section>`).join('\n  ')}
</main>`;
