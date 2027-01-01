// One drop: letters to press, a soft key for each group and one for the search, and a soft tray
// for each group.
import home from '../../../v2/one-drop/page.js';
import { WORDS, index } from '../../markup.js';
import { around, end } from '../around.js';

const keys = () => index().replace('</ol>', `<li class="lb-index__find"><button type="button" data-find aria-label="${WORDS.find}"><span>${WORDS.search}</span><i>/</i></button></li></ol>`);
const opening = () => `<header class="lb-open" data-open-room>
<canvas class="bed" data-bed aria-hidden="true"></canvas>
<h1 class="title" data-title>${WORDS.title}</h1>
<div class="space" data-space></div>
<p class="lb-open__line">${WORDS.line}</p>
${keys()}
<canvas class="gel" data-gel aria-hidden="true"></canvas>
<div class="bits" data-bits aria-hidden="true"></div>
</header>`;
// the last words of the page are soft as well, and the drop goes to sleep on them
const last = () => end().replace('<h2 id="end-title">', '<h2 class="title" id="end-title">').replace('</h2>', '</h2>\n<canvas class="bed" data-end-bed aria-hidden="true"></canvas><div class="space" data-end-space></div>');

export default ({ page }) => around(home, page({ opening: opening(), end: last() }));
