// First light: the library as a small model of a city, in the dark, under one lamp. A street
// for each group, a building for each element, and as many floors as there are stores that have it.
import home from '../../../v2/first-light/page.js';
import { WORDS, index, groupsWithSome } from '../../markup.js';
import { around, end } from '../around.js';

// the picture is as high as its streets need: under each other on a phone, in two blocks or in three
const rows = () => { const n = groupsWithSome().length; return `--one:${n};--two:${Math.ceil(n / 2)};--three:${Math.ceil(n / 3)}`; };
const opening = () => `<header class="lb-open" data-open-room>
<div class="lb-say"><h1 data-title>${WORDS.title}</h1><p>${WORDS.line}</p></div>
<div class="room" data-room style="${rows()}"><canvas class="room__model" data-model aria-hidden="true"></canvas>${index()}<div class="sign" data-sign aria-hidden="true"><span class="face"></span></div></div>
</header>`;

export default ({ page }) => around(home, page({ opening: opening(), end: end() }));
