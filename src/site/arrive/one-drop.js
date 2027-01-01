// One drop: this page's name still fills the screen. It loses its hold and falls flat on the floor, and
// behind it is the page.
import { ready } from './begin.js';
import { land, fall } from '../../browse/elastic/go.js';

const landing = land();
if (landing) ready(() => fall(landing));
