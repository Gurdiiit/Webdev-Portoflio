// For vite.config.js: the header, menu and footer every page has (src/v2/shared/blocks.js),
// written into the contact pages where they say <!--header first-light--> and <!--footer-->.
import { readFileSync } from 'node:fs';
import { header, footer } from '../src/v2/shared/blocks.js';
import { reach } from '../src/talk/person.js';

const LOGO = { 'first-light': 'light', 'both-sides': 'sides', 'one-drop': 'drop' };
// "First light" shows each solution as its small building, as its home page does
const MODELS = { 'first-light': (id) => `/src/v2/city/models/${id}.webp` };
const logo = (look) => readFileSync(`src/v2/shared/brand/${LOGO[look]}-logo.svg`, 'utf8');

// Links to this page, on this page: "Contact" is where you are, "Privacy" is further down, and
// WhatsApp and Email open straight away.
const here = (html) => html
  .replaceAll('href="/contact/"', 'href="#top" aria-current="page"')
  .replaceAll('href="/contact/#privacy"', 'href="#privacy"')
  .replaceAll('href="/contact/?', 'href="?')
  .replace(/href="\/contact\/#(whatsapp|email|call)"/g, (_, way) => `href="${reach[way].replaceAll('&', '&amp;')}"${way === 'whatsapp' ? ' target="_blank" rel="noopener"' : ''}`);

export const contactPages = {
  name: 'contact-pages',
  transformIndexHtml: {
    order: 'pre',
    handler: (html) => html
      .replace(/<!--header ([\w-]+)-->/, (_, look) => here(header({ mark: logo(look), name: '', models: MODELS[look] })))
      .replace('<!--footer-->', () => here(footer())),
  },
};
