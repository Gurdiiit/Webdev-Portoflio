// The bare film, for checking: film.html?still
import { build } from './build.js';
const { stage, film, parts } = await build(document.getElementById('c'));
const { installStill } = await import('./still.js'); installStill(stage, film, () => parts.city.drawMirror(stage.renderer));
Object.assign(window, { stage, parts, film, ready: true });
