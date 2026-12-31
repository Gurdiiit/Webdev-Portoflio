import { defineConfig } from 'vite';
import { elementsPage } from './src/library/build.js';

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
    if (!site || !filename.endsWith('index.html')) return html;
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

// The site has two openings. The ordinary build opens on one button; `--mode group` opens
// on the loose group of parts (src/gl/group.js) and goes to its own folder. Everything
// after the opening is the same code, so a change to the page reaches both.
export default defineConfig(({ mode }) => ({
  base: './',
  // __LIVE__: the version visitors get, without the panel for trying accent colours
  define: { __GROUP__: mode === 'group', __LIVE__: LIVE },
  plugins: [elementsPage, linkPreview],
  build: {
    outDir: mode === 'group' ? 'dist-group' : 'dist',
    target: 'es2022',
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      // khadi.html is the Khadi India hero as its own page; the Khadi mini site frames it
      input: { main: 'index.html', khadi: 'khadi.html', lost: '404.html', elements: 'elements/index.html' },
    },
  },
}));
