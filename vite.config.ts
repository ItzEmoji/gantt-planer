import { readFileSync } from 'node:fs';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

/** Puts the licence of this project next to the built files. */
const licence: Plugin = {
  name: 'licence',
  apply: 'build',
  generateBundle() {
    this.emitFile({ type: 'asset', fileName: 'LICENSE.txt', source: readFileSync('LICENSE') });
  },
};

export default defineConfig({
  plugins: [react(), licence],
  // Relative addresses let the built files work in any folder of a web server.
  base: './',
  // ExcelJS is large. It is loaded at the start on purpose, so that the export
  // also works when the internet connection is lost later.
  build: { chunkSizeWarningLimit: 1500 },
});
