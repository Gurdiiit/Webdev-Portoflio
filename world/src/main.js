import { createStage } from './stage.js';
import { createSea } from './sea.js';
import { createSky } from './sky.js';
import { createSun } from './sun.js';
import { createPier } from './pier.js';
import { createCity } from './city.js';
import { createDock } from './dock.js';
import { createBoy } from './boy.js';
import { createRope } from './rope.js';
import { createFilm } from './film.js';

const q = new URLSearchParams(location.search);
const stage = await createStage(document.getElementById('c'), { webgl: q.has('gl') });
const parts = { sun: createSun(), sea: createSea(), sky: createSky(), pier: createPier(), boy: await createBoy(), rope: createRope(), city: createCity(), dock: createDock() };
stage.scene.add(parts.sky.mesh, parts.sun.group, parts.sea.mesh, parts.pier.group, parts.boy.root, parts.rope.mesh, parts.city.group, parts.dock.group);
const film = createFilm({ parts, sound: null, camera: stage.camera, look: stage.look });
if (q.has('still')) { const { installStill } = await import('./still.js'); installStill(stage, film, () => parts.city.drawMirror(stage.renderer)); }
window.ready = true;
