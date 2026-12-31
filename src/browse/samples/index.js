// The nine samples, one for each solution. Each is fetched when it is first wanted.
import { stand } from './stage.js';

const files = {
  store: () => import('./store.js'), landing: () => import('./landing.js'), website: () => import('./website.js'),
  dashboard: () => import('./dashboard.js'), systems: () => import('./systems.js'), automation: () => import('./automation.js'),
  seo: () => import('./seo.js'), speed: () => import('./speed.js'), conversion: () => import('./conversion.js'),
};
export const SAMPLES = Object.keys(files);
export const warm = (id) => files[id]();
/** Stand one in a window. The window must have a size. */
export async function sample(host, id, opts) { const m = (await files[id]()).default; return stand(host, m, { label: m.label, ...opts }); }
