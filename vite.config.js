import { defineConfig } from 'vite';
import { cpSync, existsSync } from 'node:fs';

/** Copy static media Vite does not emit (runtime-fetched sprites / PNGs /
    data JSON + table CSVs / global libs loaded via <script> in index.html). */
function copyStaticAssets() {
  return {
    name: 'copy-static-assets',
    closeBundle() {
      if (existsSync('images')) {
        cpSync('images', 'dist/images', { recursive: true });
      }
      if (existsSync('data')) {
        cpSync('data', 'dist/data', { recursive: true });
      }
      if (existsSync('libs')) {
        cpSync('libs', 'dist/libs', { recursive: true });
      }
    },
  };
}

export default defineConfig({
  /* Relative base so Catalyst / nested hosts resolve assets correctly. */
  base: './',
  plugins: [copyStaticAssets()],
  server: {
    /* Listen on IPv4 + IPv6 loopback so `localhost` and `127.0.0.1` both
       hit this app. Binding only 127.0.0.1 leaves [::1]:5173 free for another
       Vite (e.g. analytics_proto-Model registry), which looks like a different
       Home page with no org name in the topbar. */
    host: true,
    port: 5173,
    strictPort: true,
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
  },
});
