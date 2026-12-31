// The mini sites. Each is a small live copy of the parts that carry the project:
// real colours, type, textures and component shapes, with the interactions playing.
// Phones and tablets are shown a film of the same thing (see film.js).
import './sites.css';
import './khadi.css';
import './tanjore.css';
import './shiva.css';
import './crsr.css';
import './woodizm.css';
import './daybreak.css';
import khadi from './khadi.js';
import tanjore from './tanjore.js';
import shiva from './shiva.js';
import crsr from './crsr.js';
import woodizm from './woodizm.js';
import daybreak from './daybreak.js';
import { createMini } from './kit.js';
import { createFilm } from './film.js';
export { cuesOf } from './film.js';

export const SITES = { khadi, tanjore, shiva, crsr, woodizm, daybreak };
const touch = window.matchMedia('(pointer: coarse)');
export const playsFilm = () => touch.matches;
// `tall` asks for a site's phone shape, where it has one; `from` for the scene it begins with;
// and `live` for the site itself even on a touch screen, for when the visitor is to use it.
export const mountMini = (host, id, { tall = false, from = 0, live = false } = {}) => (touch.matches && !live
  ? createFilm(host, tall ? `${id}-tall` : id, { from })
  : createMini(host, SITES[id], { tall, from }));
