// Waits for the page's own style sheets. Import it first in a page's script, before anything that measures.
//
// Chrome runs a page's script only once its style sheets are in. Safari does not wait, wherever the two
// stand in the page: on a first visit the script gets a page without any layout, and whatever it measures
// there (a screen's height, a picture's shape, the width of a word) stays wrong until the page is reloaded.
const late = [...document.querySelectorAll('link[rel="stylesheet"]')].filter((l) => !l.sheet);
if (late.length) await Promise.all(late.map((l) => new Promise((done) => { l.addEventListener('load', done, { once: true }); l.addEventListener('error', done, { once: true }); })));
