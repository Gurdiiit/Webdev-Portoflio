// The form in all three looks, as a small site of its own to try on a phone:
//   npx vite build --config dev/talk/preview/vite.config.js      into dist-talk/
// The six pages are written here, so that a look is a line in this list.
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import { talkForm } from '../../../src/talk/build.js';

const here = (p) => fileURLToPath(new URL(p, import.meta.url));
const looks = {
  'first-light': { name: 'First light', ground: '#0b0d12', line: 'One of these lights is your next customer.', more: 'We build online stores, websites and business software, with the marketing engineering that takes people from search to checkout.' },
  'both-sides': { name: 'Both sides', ground: '#0d0e12', line: 'Looking good is the easy half.', more: 'We build online stores, websites and business software. Most of our work goes into the other half: search, speed, checkout and tracking.' },
  'one-drop': { name: 'One drop', ground: '#14161d', line: 'What do you want to wake up to?', more: 'We build online stores, websites and business software, with the marketing engineering that takes people from search to checkout.' },
};
const start = readFileSync(here('./start.html'), 'utf8'), contact = readFileSync(here('./contact.html'), 'utf8');
const input = { index: here('./index.html') };
for (const [id, look] of Object.entries(looks)) {
  const fill = (html) => html.replaceAll('{look}', id).replaceAll('{ground}', look.ground).replaceAll('{line}', look.line).replaceAll('{more}', look.more).replaceAll('{name}', look.name).replaceAll('{logo}', readFileSync(here(`./logos/${id}.svg`), 'utf8').trim());
  mkdirSync(here(`./${id}`), { recursive: true });
  writeFileSync(here(`./${id}/index.html`), fill(start));
  writeFileSync(here(`./${id}/contact.html`), fill(contact));
  input[id] = here(`./${id}/index.html`); input[`${id}-contact`] = here(`./${id}/contact.html`);
}

export default defineConfig({
  root: here('.'),
  base: './',
  plugins: [talkForm],
  server: { fs: { allow: [here('../../..')] } },
  build: { outDir: here('../../../dist-talk'), emptyOutDir: true, target: 'es2022', assetsInlineLimit: 0, rollupOptions: { input } },
});
