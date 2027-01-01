// The joined sites of version 2. `npm run build:group` builds all of it into dist-group
// (tools/build-sites.mjs): one folder per site, and a page to choose between them.
import { resolve } from 'node:path';
import { site } from './src/site/build.js';
import { choose } from './src/site/choose/page.js';

const here = import.meta.dirname, out = resolve(here, 'dist-group');
const common = { root: here, base: './', configFile: false, logLevel: 'warn' };
// Small pictures of Work, Solutions and Elements travel in the script that shows them. All others stay
// files, or the pictures of the menu would come with every page.
const inline = (f) => (/src\/(browse|library)\/.*\.(webp|svg|png|jpg)$/.test(f.replaceAll('\\', '/')) ? undefined : false);
const build = { outDir: out, emptyOutDir: false, target: 'es2022', assetsInlineLimit: inline, chunkSizeWarningLimit: 900, reportCompressedSize: false };

/** one site. folder: '/first-light' beside the others, '' when it is the only one */
export const one = (which, folder) => ({
  ...common, publicDir: false, plugins: [site(which, folder)], define: { __GROUP__: false, __LIVE__: true },
  build: { ...build, rollupOptions: { output: { codeSplitting: { groups: [{ test: /src\/library\/elements\//, debugName: 'library', name: (id) => `lib-${id.match(/elements\/([\w-]+)\//)[1]}` }] } } } },
});
/** what stands beside them: the page to choose on, and the Khadi India theme's first screen, which some pieces open in a frame */
export const rest = (chooser = true) => ({
  ...common, plugins: [{ name: 'choose', transformIndexHtml: { order: 'pre', handler: (html) => html.replace('<!--choose-->', choose) } }],
  build: { ...build, emptyOutDir: true, rollupOptions: { input: { khadi: resolve(here, 'khadi.html'), ...(chooser ? { choose: resolve(here, 'index.sites.html') } : {}) } } },
});
