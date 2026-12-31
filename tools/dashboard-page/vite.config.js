import { fileURLToPath } from 'node:url';
import { readdirSync, rmSync } from 'node:fs';
import { defineConfig } from 'vite';

const here = (p) => fileURLToPath(new URL(p, import.meta.url));
// the other mini sites come along in the build, because the tour can mount any of them;
// this page never does, so their pictures and films are left out
const only = {
  name: 'only-the-dashboard',
  closeBundle() {
    const folder = here('../../dist-dashboard/assets');
    for (const f of readdirSync(folder)) if (!/^(index|daybreak|bricolage|geist-latin|dl-|doto|onest)/.test(f)) rmSync(`${folder}/${f}`);
  },
};
export default defineConfig({
  root: here('.'), base: './',
  define: { __GROUP__: false, __LIVE__: true },
  server: { host: '127.0.0.1', port: 5181, strictPort: true, fs: { allow: [here('../..')] } },
  build: { outDir: here('../../dist-dashboard'), emptyOutDir: true, target: 'es2022', assetsInlineLimit: 0, chunkSizeWarningLimit: 900 },
  plugins: [only],
});
