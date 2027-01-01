// First light: the page that was left has sunk into the ground, and this one comes up out of it, block
// by block, the ones next to the press first.
import { handed, page, ready } from './begin.js';
import { rise } from '../../browse/shutters/go.js';

const BLOCKS = {
  home: '.stage, .open > *',
  about: '.roof__say > *, .lobby__room, .board > *, .board',
  elements: '.lb-say > *, .room, .lb-stores--page',
  contact: '.tk-intro > *, .tk-watch > .tk-scene, .tk-group > *, .tk-page__side > *, .tk-dock',
};
if (handed) {
  const list = [...document.querySelectorAll(BLOCKS[page])];
  for (const el of list) el.style.opacity = 0;
  ready(() => rise(list, handed.spot));
}
