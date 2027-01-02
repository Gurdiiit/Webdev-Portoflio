// The bare film, for checking and for making pictures: film.html?still, film.html?reel
import { build } from './build.js';
const q = new URLSearchParams(location.search), reel = q.has('reel') ? await import('./reel.js') : null, ear = reel?.listener();
const { stage, film, parts } = await build(document.getElementById('c'), ear?.sound ?? null);
const { installStill } = await import('./still.js'); installStill(stage, film, () => parts.city.drawMirror(stage.renderer));
reel?.installReel(stage, film, parts, ear);
Object.assign(window, { stage, parts, film, ready: true });
