import { defineConfig } from 'vite';
import { readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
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
    for (const f of pages) {
      const from = resolve(out, 'designs', f);
      writeFileSync(from, readFileSync(from, 'utf8').replaceAll('../a/', './a/'));
      renameSync(from, resolve(out, f));
    }
    rmSync(resolve(out, 'designs'), { recursive: true });
  },
};

export default defineConfig({
  root: here, base: './', publicDir: false, plugins: [flat],
  build: {
    outDir: out, emptyOutDir: true, target: 'es2022', assetsInlineLimit: 0,
    assetsDir: 'a',
    rollupOptions: {
      input: Object.fromEntries(pages.map((f) => [f.slice(0, -5), resolve(here, 'designs', f)])),
      // short names: every file is listed by name each time the preview goes up
      output: { entryFileNames: 'a/[name]-[hash:6].js', chunkFileNames: 'a/[name]-[hash:6].js', assetFileNames: 'a/[name]-[hash:6][extname]' },
    },
  },
});
