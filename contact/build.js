// For vite.config.js: the header with its menu, just as the home page of that look has it
// (everything before <main> in src/v2/<look>/page.js), and the footer every page has, written
// into the contact pages where they say <!--header first-light--> and <!--footer-->. And the
// city at the end of "First light"'s page (<!--skyline-->).
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { footer } from '../src/v2/shared/blocks.js';
import { reach } from '../src/talk/person.js';
import { skyline } from './skyline.js';

let dev = null;
async function header(look) {
  const file = `src/v2/${look}/page.js`;
  const { default: page } = dev ? await dev.ssrLoadModule(resolve(file)) : await import(pathToFileURL(file));
  return page().split('<main', 1)[0].trim();
}

// Links to this page, on this page: "Contact" is where you are, "Privacy" is further down, and
// WhatsApp and Email open straight away.
const here = (html) => html
  .replaceAll('href="/contact/"', 'href="#top" aria-current="page"')
  .replaceAll('href="/contact/#privacy"', 'href="#privacy"')
  .replaceAll('href="/contact/?', 'href="?')
  .replace(/href="\/contact\/#(whatsapp|email|call)"/g, (_, way) => `href="${reach[way].replaceAll('&', '&amp;')}"${way === 'whatsapp' ? ' target="_blank" rel="noopener"' : ''}`);

export const contactPages = {
  name: 'contact-pages',
  configureServer(server) { dev = server; },
  transformIndexHtml: {
    order: 'pre',
    async handler(html) {
      const look = html.match(/<!--header ([\w-]+)-->/)?.[1];
      if (!look) return html;
      const top = here(await header(look));
      return html.replace(`<!--header ${look}-->`, () => top).replace('<!--footer-->', () => here(footer())).replace('<!--skyline-->', skyline);
    },
  },
};
