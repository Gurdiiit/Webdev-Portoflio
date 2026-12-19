import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  build: {
    target: 'es2022',
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      // khadi.html is the Khadi India hero as its own page; the Khadi mini site frames it
      input: { main: 'index.html', khadi: 'khadi.html' },
    },
  },
});
