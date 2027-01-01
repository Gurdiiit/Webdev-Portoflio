// One drop: letters to press, ten soft keys, and a soft tray for each group.
import { readFileSync } from 'node:fs';
import { WORDS, index } from '../../markup.js';
import { around, end } from '../around.js';

const logo = readFileSync('src/v2/shared/brand/drop-logo.svg', 'utf8');
const opening = () => `<header class="lb-open" data-open-room>
<canvas class="bed" data-bed aria-hidden="true"></canvas>
<h1 class="title" data-title>${WORDS.title}</h1>
<div class="space" data-space></div>
<p class="lb-open__line">${WORDS.line}</p>
${index()}
<canvas class="gel" data-gel aria-hidden="true"></canvas>
<div class="bits" data-bits aria-hidden="true"></div>
</header>`;
// the last words of the page are soft as well, and the drop goes to sleep on them
const last = () => end().replace('<h2 id="end-title">', '<h2 class="title" id="end-title">').replace('</h2>', '</h2>\n<canvas class="bed" data-end-bed aria-hidden="true"></canvas><div class="space" data-end-space></div>');

export default ({ page }) => around(logo, page({ opening: opening(), end: last() }));
