// Which scene belongs to which project. Each project's file is fetched when it is first wanted.
import { play } from './kit.js';
export { puppet, WIDE } from './kit.js';

const files = {
  khadi: () => import('./khadi.js'), shiva: () => import('./shiva.js'), crsr: () => import('./crsr.js'),
  tanjore: () => import('./tanjore.js'), woodizm: () => import('./woodizm.js'), daybreak: () => import('./daybreak.js'),
};
export const PARTS = {
  khadi: ['bar', 'cart', 'quick'], daybreak: ['sentence', 'why', 'missing'], shiva: ['colour', 'shape', 'compare'],
  tanjore: ['menu', 'chat', 'whatsapp'], crsr: ['search', 'filter', 'tray'], woodizm: ['bag', 'sort', 'moved'],
};
// Seconds each one lasts, so a key can show how long is left.
export const TOOK = {
  khadi: { bar: 6.4, cart: 7.4, quick: 5.6 }, daybreak: { sentence: 5.3, why: 5.3, missing: 5.1 }, shiva: { colour: 6.3, shape: 7.8, compare: 5.8 },
  tanjore: { menu: 4.9, chat: 6.2, whatsapp: 8 }, crsr: { search: 6.1, filter: 7, tray: 6.4 }, woodizm: { bag: 6.1, sort: 6.1, moved: 5.8 },
};
const type = {
  khadi: ['600 16px Figtree', '500 16px Fraunces', '500 12px "Geist Mono"'], shiva: ['500 16px "Cormorant Garamond"', '500 16px "IBM Plex Sans"'], crsr: ['600 16px "IBM Plex Sans"'],
  tanjore: ['500 16px "Cormorant Garamond"', 'italic 500 16px "Cormorant Garamond"', '500 16px "DM Sans"'], woodizm: ['500 16px Fraunces', '500 16px "DM Sans"'], daybreak: ['600 16px Figtree'],
};
/** Fetch a project's scenes, and the type they are set in, before they are needed. */
export const warm = async (key) => { const m = await files[key](); for (const f of type[key]) document.fonts.load(f).catch(() => {}); return m; };
/** Put one in a window and let it play. The window must have a size. */
export async function show(host, key, id, opts) { return play(host, (await files[key]())[id], key, opts); }
