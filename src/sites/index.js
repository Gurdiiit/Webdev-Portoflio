// The five mini sites. Each is a small live copy of the parts that carry the project:
// real colours, type, textures and component shapes, with the interactions playing.
import './sites.css';
import './khadi.css';
import './tanjore.css';
import './shiva.css';
import './crsr.css';
import './woodizm.css';
import khadi from './khadi.js';
import tanjore from './tanjore.js';
import shiva from './shiva.js';
import crsr from './crsr.js';
import woodizm from './woodizm.js';
import { createMini } from './kit.js';

export const SITES = { khadi, tanjore, shiva, crsr, woodizm };
export const mountMini = (host, id, options) => createMini(host, SITES[id], options);
