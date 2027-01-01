// Writes the HTML of one page of one site, while the site is built: the head, the header with its
// menu, the page itself and the footer. Header and footer are the same for every page of a look,
// so there is nothing between two pages to notice. What is between them was made by the thread of
// that page and is read from where it was made.
import { existsSync, readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { gzipSync } from 'node:zlib';
import { footer } from '../v2/shared/blocks.js';
import { PAGES as WORDS, SMALL } from '../v2/shared/words.js';
import { page as elements } from '../library/markup.js';
import { kit } from '../talk/markup.js';
import { reach } from '../talk/person.js';
import { skyline } from '../../contact/skyline.js';
import { SITES } from './table.js';

const load = async (path) => (await import(pathToFileURL(resolve(path)))).default;
const read = (path) => readFileSync(resolve(path), 'utf8');
const between = (html, from, to) => { const a = html.indexOf(from), b = html.lastIndexOf(to); if (a < 0 || b < a) throw new Error(`no ${from} ... ${to}`); return html.slice(a, b); };
const attr = (s) => s.replaceAll('&', '&amp;').replaceAll('"', '&quot;');
// the size of an element's own file as it would be sent, in KB
const weigh = (store, id) => Math.max(0.1, gzipSync(readFileSync(resolve(`src/library/elements/${store}/${id}.js`))).length / 1024).toFixed(1);

/** the header with its menu, as the home page of that look writes it, with this page marked in it */
async function top(site, page) {
  const html = (await load(`src/v2/${site}/page.js`))().split('<main', 1)[0].trim(), word = { solutions: 'solutions', work: 'work', project: 'work', elements: 'elements', about: 'about' }[page.kind];
  if (!word) return html;
  const is = page.kind === 'project' ? 'true' : 'page';
  return html.replace(`class="top__link" href="/${word}/"`, `class="top__link" aria-current="${is}" href="/${word}/"`);
}
const foot = (page) => { const word = page.kind === 'project' ? 'work' : page.kind, is = page.kind === 'project' ? 'true' : 'page'; return footer().replace(`<a href="/${word}/">`, `<a href="/${word}/" aria-current="${is}">`); };

// Links to the contact page, on the contact page: "Contact" is where you are, "Privacy" is further
// down, and WhatsApp and Email open straight away.
const onContact = (html) => html
  .replace(/href="\/contact\/"/g, 'href="#top"').replaceAll('href="/contact/#privacy"', 'href="#privacy"').replaceAll('href="/contact/?', 'href="?')
  .replace(/href="\/contact\/#(whatsapp|email|call)"/g, (_, way) => `href="${attr(reach[way])}"${way === 'whatsapp' ? ' target="_blank" rel="noopener"' : ''}`);

// ---- each kind of page: what stands between header and footer, its styles, its scripts
const KINDS = {
  async home(site) {
    const html = (await load(`src/v2/${site}/page.js`))();
    // "Daybreak Labs is run by …" belongs to the end of this page, so the footer under it is the one every page has
    const who = html.match(/<p class="foot__who">.*?<\/p>/)?.[0] || '';
    return { main: html.slice(html.indexOf('<main'), html.indexOf('<footer class="foot"')) + who, styles: [`/src/v2/${site}/style.css`], scripts: [`/src/v2/${site}/main.js`] };
  },
  async elements(site) {
    const { elements: look } = SITES[site], html = (await load(`src/library/looks/${look}/page.js`))({ page: elements, weigh });
    return { main: html.slice(html.indexOf('<main'), html.indexOf('<footer class="foot"')), styles: [`/src/library/looks/${look}/style.css`], scripts: [`/src/library/looks/${look}/main.js`] };
  },
  about(site) {
    const { about } = SITES[site], html = read(`about/${about}/index.html`), head = html.slice(0, html.indexOf('</head>'));
    const main = between(html, '<!--header', '<!--footer-->').replace(/^<!--header.*?-->/, '');
    return { main, styles: ['/src/about/common.css', `/src/about/${about}.css`], scripts: [`/src/about/${about}.js`], head: [...head.matchAll(/<link rel="preload"[^>]*as="image"[^>]*>|<noscript>.*?<\/noscript>/g)].map((m) => m[0]).join('\n') };
  },
  contact(site) {
    const html = read(`contact/${site}/index.html`), form = kit('tkp');
    const main = between(html, '<!--header', '<!--footer-->').replace(/^<!--header.*?-->/, '').replace(/<!--talk:(full|next)-->/g, (_, what) => form[what]()).replace('<!--skyline-->', skyline);
    return { main: onContact(main), styles: [`/contact/${site}.css`], scripts: [`/src/site/contact/${site}.js`], body: ' id="top"', viewport: ', interactive-widget=resizes-content' };
  },
  missing() {
    const { missing: m } = SMALL;
    return { main: `<main class="lost"><div class="lost__say"><h1>${m.title}</h1><p>${m.line}</p><p class="lost__go"><a class="dock" href="/">${m.home}</a><a class="see" href="/work/">${m.work}</a></p></div></main>`, styles: ['/src/site/lost.css'], scripts: ['/src/site/lost.js'] };
  },
  ...Object.fromEntries(['work', 'solutions', 'project'].map((kind) => [kind, (site) => ({ main: '<main id="page"></main>', styles: [], scripts: [`/src/browse/${SITES[site].look}/${kind}.js`], early: true })])),
};

/** One page, whole. Its links are the plain addresses (/work/, /about/ …); build.js puts the site's folder in front. */
export async function write(site, page) {
  const S = SITES[site], words = page.kind === 'missing' ? { title: `${SMALL.missing.title} · Daybreak Labs`, line: SMALL.missing.line } : WORDS[page.id], icons = `/src/brand/${S.brand}`;
  const part = await KINDS[page.kind](site), contact = page.kind === 'contact' ? onContact : (html) => html;
  for (const f of [...part.styles, ...part.scripts]) if (!existsSync(resolve(f.slice(1)))) throw new Error(`${site} ${page.id}: ${f} is not there`);
  return `<!doctype html>
<html lang="en" data-site="${site}" data-look="${S.look}" data-hand="${S.hand}" data-page="${page.kind}"${page.kind === 'project' ? ` data-project="${page.id}"` : ''}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover${part.viewport || ''}">
<!--first-->
<title>${words.title}</title>
<meta name="description" content="${attr(words.line)}">
<meta name="color-scheme" content="dark">
<meta name="theme-color" content="${S.ground}">
<link rel="icon" href="${icons}/favicon.ico" sizes="32x32">
<link rel="icon" href="${icons}/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="${icons}/apple-touch-icon.png">
${S.fonts.map((f) => `<link rel="preload" href="/src/assets/fonts/${f}.woff2" as="font" type="font/woff2" crossorigin>`).join('\n')}
${part.head || ''}
${part.styles.map((f) => `<link rel="stylesheet" href="${f}">`).join('\n')}
<!--shell-->
</head>
<body${part.body || ''}>
${contact(await top(site, page))}
${part.main.trim()}
${contact(foot(page))}
${page.kind === 'contact' ? '' : '<a class="talk" data-talk href="/contact/">Let’s talk</a>'}
${part.scripts.map((f) => `<script type="module" src="${f}"></script>`).join('\n')}
</body>
</html>
`;
}
export const early = (page) => ['work', 'solutions', 'project'].includes(page.kind);
