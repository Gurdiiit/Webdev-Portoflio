// For vite.config.js. Writes the whole Elements page into its HTML from the list, so the words
// are there before any script, for people on a slow phone and for search engines. While
// working on it, a change to the list shows at once.
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { problems } from './check.js';
import { page } from './markup.js';

const here = (path) => fileURLToPath(new URL(path, import.meta.url));
const there = (store, id) => existsSync(here(`./elements/${store}/${id}.js`));
const WORDS = /src\/library\/(list|projects|markup)\.js$/;

let server = null;
export const elementsPage = {
  name: 'elements-page',
  configureServer(s) { server = s; },
  handleHotUpdate({ file }) {
    if (server && WORDS.test(file.replaceAll('\\', '/'))) { server.ws.send({ type: 'full-reload' }); return []; }
  },
  transformIndexHtml: {
    order: 'pre',
    async handler(html) {
      if (!html.includes('<!--elements-->')) return html;
      // in the working copy the list is read afresh each time; a build reads it once
      const now = server ? await server.ssrLoadModule('/src/library/markup.js') : { page };
      const wrong = server ? (await server.ssrLoadModule('/src/library/check.js')).problems(there) : problems(there);
      if (wrong.length) throw new Error(`The Elements page is not ready:\n  ${wrong.join('\n  ')}`);
      return html.replace('<!--elements-->', () => now.page());
    },
  },
};
