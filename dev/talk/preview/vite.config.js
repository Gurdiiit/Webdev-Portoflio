// The form in all three looks, as a small site of its own to try on a phone:
//   npx vite build --config dev/talk/preview/vite.config.js      into dist-talk/
// The six pages are written here, so that a look is a line in this list. The contact pages are
// the real ones (contact/<look>/index.html), with sending switched off: see contact.js.
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import { talkForm } from '../../../src/talk/build.js';
import { contactPages } from '../../../contact/build.js';

const here = (p) => fileURLToPath(new URL(p, import.meta.url));
const looks = {
  'first-light': { name: 'First light', ground: '#0b0d12', line: 'One of these lights is your next customer.', more: 'We build online stores, websites and business software, with the marketing engineering that takes people from search to checkout.' },
  'both-sides': { name: 'Both sides', ground: '#0d0e12', line: 'Looking good is the easy half.', more: 'We build online stores, websites and business software. Most of our work goes into the other half: search, speed, checkout and tracking.' },
  'one-drop': { name: 'One drop', ground: '#14161d', line: 'What do you want to wake up to?', more: 'We build online stores, websites and business software, with the marketing engineering that takes people from search to checkout.' },
};
const start = readFileSync(here('./start.html'), 'utf8');
// the real page counts its addresses from the top of the repository, which is four folders up
const up = (html) => html.replace(/(["'])\/(src|contact)\/(?=[\w-])/g, '$1../../../../$2/');
const contact = (id) => up(readFileSync(here(`../../../contact/${id}/index.html`), 'utf8')).replace(/^.*icon\.svg.*\n/m, '').replace(/'[^']*contact\/page\.js'/, "'../contact.js'");
const pictures = { name: 'pictures', transformIndexHtml: { order: 'pre', handler: (html) => html.replaceAll('src="/src/', 'src="../../../../src/') } };
const input = { index: here('./index.html') };
for (const [id, look] of Object.entries(looks)) {
  const fill = (html) => html.replaceAll('{look}', id).replaceAll('{ground}', look.ground).replaceAll('{line}', look.line).replaceAll('{more}', look.more).replaceAll('{name}', look.name).replaceAll('{logo}', readFileSync(here(`./logos/${id}.svg`), 'utf8').trim());
  mkdirSync(here(`./${id}`), { recursive: true });
  writeFileSync(here(`./${id}/index.html`), fill(start));
  writeFileSync(here(`./${id}/contact.html`), contact(id));
  input[id] = here(`./${id}/index.html`); input[`${id}-contact`] = here(`./${id}/contact.html`);
}

export default defineConfig({
  root: here('.'),
  base: './',
  plugins: [contactPages, pictures, talkForm],
  server: { fs: { allow: [here('../../..')] } },
  build: { outDir: here('../../../dist-talk'), emptyOutDir: true, target: 'es2022', assetsInlineLimit: 0, rollupOptions: { input } },
});
