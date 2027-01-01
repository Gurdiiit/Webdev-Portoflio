import { defineConfig } from 'vite';
import { existsSync, readdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { elementsPage } from './src/library/build.js';
import { talkForm } from './src/talk/build.js';
import { contactPages } from './contact/build.js';

// Set by Cloudflare while it builds; empty on a computer of ours.
const env = process.env;
const LIVE = env.CF_PAGES === '1';

// The site's own address. Cloudflare gives the address of this one deployment
// (https://1a2b3c.project.pages.dev), so its first part is dropped. SITE_URL overrides it
// once the site has a domain.
function address() {
  if (env.SITE_URL) return env.SITE_URL.replace(/\/+$/, '');
  if (!LIVE || !env.CF_PAGES_URL) return '';
  return `https://${new URL(env.CF_PAGES_URL).hostname.split('.').slice(-3).join('.')}`;
}

// Chats and social sites want full addresses in the link preview, so these are written
// in only when the address is known.
const linkPreview = {
  name: 'link-preview',
  transformIndexHtml(html, { filename, path }) {
    const site = address();
    if (!site || !filename.endsWith('index.html') || /[\\/]v2[\\/]/.test(filename)) return html;
    const page = `${site}${path.replace(/index\.html$/, '')}`;
    const meta = (property, content) => ({ tag: 'meta', attrs: { property, content }, injectTo: 'head' });
    return [
      { tag: 'link', attrs: { rel: 'canonical', href: page }, injectTo: 'head' },
      meta('og:url', page),
      meta('og:image', `${site}/share.jpg`),
      meta('og:image:width', '1200'),
      meta('og:image:height', '630'),
      meta('og:image:alt', 'Buttons, tags and labels from five shops, gathered over a line of light'),
    ];
  },
};

// Version 2: each direction lives in v2/<name>/index.html. Its words are written into the
// page here, from src/v2/<name>/page.js, so they are there before any script runs.
const V2 = existsSync('v2') ? readdirSync('v2').filter((n) => existsSync(`v2/${n}/index.html`)) : [];
let dev = null;
const words = {
  name: 'v2-words',
  configureServer(server) { dev = server; },
  transformIndexHtml: { order: 'pre', async handler(html, { filename }) {
    const name = filename.replaceAll('\\', '/').match(/\/v2\/([\w-]+)\/index\.html$/)?.[1];
    if (!name || !existsSync(`src/v2/${name}/page.js`)) return html;
    const { default: page } = dev ? await dev.ssrLoadModule(`/src/v2/${name}/page.js`) : await import(pathToFileURL(`src/v2/${name}/page.js`));
    return html.replace('<!--page-->', page());
  } },
};

// The About page, once for each direction: the header, menu and footer are the ones every page has.
const about = {
  name: 'about-dress',
  transformIndexHtml: { order: 'pre', async handler(html, { filename }) {
    if (!/\/about\/\w+\/index\.html$/.test(filename.replaceAll('\\', '/'))) return html;
    const { dress } = dev ? await dev.ssrLoadModule('/src/about/dress.js') : await import(pathToFileURL('src/about/dress.js'));
    return dress(html);
  } },
};

// The site has two openings. The ordinary build opens on one button; `--mode group` opens
// on the loose group of parts (src/gl/group.js) and goes to its own folder. Everything
// after the opening is the same code, so a change to the page reaches both.
export default defineConfig(({ mode }) => ({
  base: './',
  // __LIVE__: the version visitors get, without the panel for trying accent colours
  define: { __GROUP__: mode === 'group', __LIVE__: LIVE },
  plugins: [words, about, contactPages, elementsPage, talkForm, linkPreview],
  build: {
    outDir: mode === 'group' ? 'dist-group' : 'dist',
    target: 'es2022',
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      // khadi.html is the Khadi India hero as its own page; the Khadi mini site frames it
      input: {
        main: 'index.html', khadi: 'khadi.html', lost: '404.html', elements: 'elements/index.html',
        ...Object.fromEntries(V2.map((n) => [n, `v2/${n}/index.html`])),
        // the contact page and the About page, once for each direction
        ...Object.fromEntries(V2.map((n) => [`contact-${n}`, `contact/${n}/index.html`])),
        ...Object.fromEntries(['floors', 'sides', 'drop'].map((n) => [n, `about/${n}/index.html`])),
        // the Elements page in each look (src/library/looks)
        ...Object.fromEntries(V2.filter((n) => existsSync(`v2/${n}/elements/index.html`)).map((n) => [`${n}-elements`, `v2/${n}/elements/index.html`])),
      },
    },
  },
}));
