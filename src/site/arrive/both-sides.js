// Both sides: the wall of discs with this page's name on it is still up. It turns over from where the
// press was, and behind it is the page.
import { ready } from './begin.js';
import { land } from '../../browse/dots/go.js';

const landing = land();
if (landing) ready(landing.open);
