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
/** Fetch a project's scenes before they are needed. */
export const warm = (key) => files[key]();
/** Put one in a window and let it play. The window must have a size. */
export async function show(host, key, id, opts) { return play(host, (await files[key]())[id], key, opts); }
