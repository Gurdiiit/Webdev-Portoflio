// What the store's menus lead to: hair by concern, the herbs, and the two ranges.
import { LATIN, herb } from './_herbs.js';
import { NAV } from './_header.js';

export const link = (t) => `<a class="mega-a" href="#">${t}</a>`;
export const col = (title, inner) => `<div><p class="lab mega-h">${title}</p>${inner}</div>`;
export const linkCol = (title, list) => col(title, list.map(link).join(''));
const herbs = (ids) => ids.map((id) => `<a class="mh" href="#">${herb(id)}<span><b>${LATIN[id][0]}</b><i class="herb-lat">${LATIN[id][1]}</i></span></a>`).join('');
export const herbCol = (ids) => col('Key herbs', herbs(ids));
export const herbRow = (title, ids) => col(title, `<div class="two">${herbs(ids)}</div>`);
const range = (cls, name, line, items) => `<div class="mega-sec ${cls}"><p class="mega-rh"><b class="hf">${name}</b><span class="mega-rn">${line}</span></p>${items.map(link).join('')}</div>`;
export const ranges = range('', 'Herbal Range', 'Everyday', NAV.slice(0, 3)) + range('mega-gold', 'Golden Range', 'Gifts', ['Hair', 'Skin', 'Combos']);
