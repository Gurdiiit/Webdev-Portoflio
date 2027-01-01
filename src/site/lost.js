// What the page for an address that leads nowhere says, in every look. Each one puts a thing of its own
// under it (src/browse/<look>/lost.js).
import { SMALL } from '../v2/shared/words.js';
import { $, make } from '../browse/kit.js';
import './lost.css';

/** key(href, words, first): a key of that look. sign: what stands on the rest of the screen */
export function lost(key, sign) {
  const { missing: m } = SMALL;
  $('#page').replaceChildren(make(`<section class="lost"><div class="lost__say"><h1>${m.title}</h1><p>${m.line}</p><p class="lost__go">${key('/', m.home, true)}${key('/work/', m.work)}</p></div>${sign}</section>`));
}
