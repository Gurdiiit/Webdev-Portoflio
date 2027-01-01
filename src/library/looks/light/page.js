// First light: the library as a small model of a city, in the dark, under one lamp. A street
// for each group, a building for each element, and as many floors as there are stores that have it.
import { readFileSync } from 'node:fs';
import { WORDS, index } from '../../markup.js';
import { around, end } from '../around.js';

const logo = readFileSync('src/v2/shared/brand/light-logo.svg', 'utf8');
const opening = () => `<header class="lb-open" data-open-room>
<div class="lb-say"><h1 data-title>${WORDS.title}</h1><p>${WORDS.line}</p></div>
<div class="room" data-room><canvas class="room__model" data-model aria-hidden="true"></canvas>${index()}<div class="sign" data-sign aria-hidden="true"><span class="face"></span></div></div>
</header>`;

export default ({ page }) => around(logo, page({ opening: opening(), end: end() }));
