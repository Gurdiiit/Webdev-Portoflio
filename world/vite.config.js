import { defineConfig } from 'vite';
import glsl from './tools/glsl.js';

export default defineConfig({
  base: './',
  plugins: [glsl()],
  build: { target: 'es2022', assetsInlineLimit: 0, chunkSizeWarningLimit: 1400, rollupOptions: { input: ['index.html', 'sound/index.html'] } },
  server: { host: '127.0.0.1', port: 5190, strictPort: true },
});
