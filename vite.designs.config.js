import { defineConfig } from 'vite';
import { existsSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

// The Work and Solutions designs, each page on its own, to look at before one of them joins
// the site. `npx vite -c vite.designs.config.js` serves them at /designs/<page>.html and
// `npx vite build -c vite.designs.config.js` writes them to dist-designs.
const here = import.meta.dirname, out = resolve(here, process.env.PREVIEW || 'dist-designs');
const pages = readdirSync(resolve(here, 'designs')).filter((f) => f.endsWith('.html') && !(process.env.PREVIEW && /^(parts|samples)\.html$/.test(f)));

// the built pages sit next to index.html instead of in a folder of their own
const flat = {
  name: 'flat-pages', apply: 'build',
  closeBundle() {
    if (!existsSync(resolve(out, 'designs'))) return; // the build stopped before this, and says why itself
    for (const f of pages) {
      const from = resolve(out, 'designs', f);
      // the builder forgets blocking="render", without which the next page shows a blank frame before its first picture (see src/browse/carry.js)
      writeFileSync(from, readFileSync(from, 'utf8').replaceAll('../a/', './a/').replace('<script type="module" crossorigin', '<script type="module" blocking="render" crossorigin'));
      renameSync(from, resolve(out, f));
    }
    rmSync(resolve(out, 'designs'), { recursive: true });
  },
};

export default defineConfig({
  root: here, base: './', publicDir: false, plugins: [flat],
  build: {
    outDir: out, emptyOutDir: true, target: 'es2022', assetsInlineLimit: (f) => (/\.(webp|svg|png|jpg)$/.test(f) ? undefined : false),
    assetsDir: 'a',
    rollupOptions: {
      // khadi.html is that theme's own first screen, which the Khadi India pieces open in a frame
      input: { ...Object.fromEntries(pages.map((f) => [f.slice(0, -5), resolve(here, 'designs', f)])), khadi: resolve(here, 'khadi.html') },
      // short names: every file is listed by name each time the preview goes up
      // and the library's pieces travel one parcel to a project, since a project page shows most of them
      output: { codeSplitting: { groups: [{ test: /src\/library\/elements\//, debugName: 'library', name: (id) => `lib-${id.match(/elements\/([\w-]+)\//)[1]}` }] }, entryFileNames: 'a/[name]-[hash:8].js', chunkFileNames: 'a/[name]-[hash:8].js', assetFileNames: 'a/[name]-[hash:8][extname]' },
    },
  },
});
