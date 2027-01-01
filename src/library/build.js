// For vite.config.js. Writes the whole Elements page into its HTML from the list, so the words
// are there before any script, for people on a slow phone and for search engines. While
// working on it, a change to the list shows at once.
//   <!--elements-->        the page by itself (elements/index.html)
//   <!--elements:light-->  the page in one of the three looks (looks/light, sides or drop)
import { existsSync, readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { problems } from './check.js';

const here = (path) => fileURLToPath(new URL(path, import.meta.url));
const file = (store, id) => here(`./elements/${store}/${id}.js`);
const there = (store, id) => existsSync(file(store, id));
// the size of an element's own file as it would be sent, in KB. What it shares is not counted.
const weigh = (store, id) => Math.max(0.1, gzipSync(readFileSync(file(store, id))).length / 1024).toFixed(1);
const WORDS = /src\/library\/(list|projects|markup)\.js$|src\/library\/looks\/(links|\w+\/page)\.js$/;

let server = null;
// in the working copy everything is read afresh each time; a build reads it once
const get = (path) => (server ? server.ssrLoadModule(`/src/library/${path}`) : import(pathToFileURL(here(`./${path}`))));
export const elementsPage = {
  name: 'elements-page',
  configureServer(s) { server = s; },
  handleHotUpdate({ file: f }) {
    if (server && WORDS.test(f.replaceAll('\\', '/'))) { server.ws.send({ type: 'full-reload' }); return []; }
  },
  transformIndexHtml: {
    order: 'pre',
    async handler(html) {
      const [mark, look] = html.match(/<!--elements(?::(\w+))?-->/) || [];
      if (!mark) return html;
      const wrong = server ? (await get('check.js')).problems(there) : problems(there);
      if (wrong.length) throw new Error(`The Elements page is not ready:\n  ${wrong.join('\n  ')}`);
      const { page } = await get('markup.js'), { preview } = await get('looks/links.js');
      const body = look ? (await get(`looks/${look}/page.js`)).default({ page, weigh }) : page();
      return html.replace(mark, () => preview(body, look || 'plain'));
    },
  },
};
