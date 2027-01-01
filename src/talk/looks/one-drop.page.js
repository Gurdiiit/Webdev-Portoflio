// The look as the contact page wears it: with its scene, the drop that turns into whatever is asked for.
// The short form does without the scene, so the other pages never load it.
import look from './one-drop.js';
import { drop as scene } from './drop.js';

export default { ...look, scene };
