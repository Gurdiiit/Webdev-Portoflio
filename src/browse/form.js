// The short contact form of the whole site (src/talk) opens out of the lime button, dressed for
// the look of this page. What a link already knows (?need=store,seo) is already chosen in it.
import { setup } from '../talk/index.js';

const LOOK = { shutters: () => import('../talk/looks/first-light.js'), dots: () => import('../talk/looks/both-sides.js'), elastic: () => import('../talk/looks/one-drop.js') };
export const form = (button) => { setup({ look: LOOK[document.documentElement.dataset.look], button }); return button; };
