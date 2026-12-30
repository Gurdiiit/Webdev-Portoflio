import { defineConfig } from 'vite';

// The site has two openings. The ordinary build opens on one button; `--mode group` opens
// on the loose group of parts (src/gl/group.js) and goes to its own folder. Everything
// after the opening is the same code, so a change to the page reaches both.
export default defineConfig(({ mode }) => ({
  base: './',
  define: { __GROUP__: mode === 'group' },
  build: {
    outDir: mode === 'group' ? 'dist-group' : 'dist',
    target: 'es2022',
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      // khadi.html is the Khadi India hero as its own page; the Khadi mini site frames it
      input: { main: 'index.html', khadi: 'khadi.html' },
    },
  },
}));
