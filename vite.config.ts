import { defineConfig } from 'vite';

// GitHub Pages serves the game at /travel-the-ukraine/ (see docs/architecture-map.md §Stack).
export default defineConfig({
  base: '/travel-the-ukraine/',
  server: { port: 8080 },
  preview: { port: 4173 },
  // Phaser alone is about 1.2 MB minified; the warning would fire on every build.
  build: { chunkSizeWarningLimit: 1600 },
});
