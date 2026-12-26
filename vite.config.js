import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

// viteSingleFile packs everything into one HTML file, so the build
// can be opened with a double-click or sent to a friend.
export default defineConfig({
  base: './',
  // GitHub Pages serves the docs folder.
  build: { outDir: 'docs' },
  plugins: [react(), viteSingleFile()],
});
