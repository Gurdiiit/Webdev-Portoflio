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

export const SITES = { khadi, tanjore, shiva, crsr, woodizm, daybreak };
const touch = window.matchMedia('(pointer: coarse)');
// `tall` asks for a site's phone shape, where it has one
export const mountMini = (host, id, { tall = false } = {}) => (touch.matches ? createFilm(host, tall ? `${id}-tall` : id) : createMini(host, SITES[id], { tall }));
