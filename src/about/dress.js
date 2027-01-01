// Used only while the site is built: puts the header, menu and footer that every page has into
// the About pages, where they say <!--header light--> and <!--footer-->.
import { readFileSync } from 'node:fs';
import { header, footer } from '../v2/shared/blocks.js';

const logo = (look) => readFileSync(`src/v2/shared/brand/${look}-logo.svg`, 'utf8');
const here = (html) => html.replaceAll('href="/about/"', 'href="/about/" aria-current="page"');
const PRIVACY = '<a href="/contact/#privacy">Privacy</a>';

export const dress = (html) => html
  .replace(/<!--header (\w+)-->/, (_, look) => here(header({ mark: logo(look), name: '' })))
  .replace('<!--footer-->', () => { const f = here(footer()); return f.includes('#privacy') ? f : f.replace(/<\/nav>(\s*<p class="foot__now")/, `${PRIVACY}</nav>$1`); });
