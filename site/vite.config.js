import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { portfolio } from './src/portfolio.js';

import { SNAPSHOT_FILE, fetchSnapshot } from './scripts/static-snapshot.mjs';

const base = process.env.VITE_BASE_PATH || '/';

// The client and server builds share a single validated snapshot. In dev, cache
// the in-flight request too so simultaneous locale loads cannot race each other.
function staticData(command) {
  let snapshot;
  return {
    name: 'static-data',
    resolveId(id) {
      if (/^virtual:static\/(ru|en)$/.test(id)) return '\0' + id;
    },
    async load(id) {
      const match = /^\0virtual:static\/(ru|en)$/.exec(id);
      if (!match) return;
      snapshot ??=
        command === 'build' ? JSON.parse(readFileSync(SNAPSHOT_FILE, 'utf8')) : fetchSnapshot();
      const view = portfolio(await snapshot, match[1], base);
      return 'export default ' + JSON.stringify(view) + ';';
    },
  };
}

export default defineConfig(({ command, isSsrBuild }) => ({
  base,
  plugins: [
    react(),
    staticData(command),
    !isSsrBuild && {
      name: 'preview-robots',
      generateBundle() {
        this.emitFile({ type: 'asset', fileName: 'robots.txt', source: 'User-agent: *\nDisallow: /\n' });
      },
    },
  ],
  build: isSsrBuild
    ? { outDir: 'dist-ssr' }
    : {
        rollupOptions: {
          input: {
            en: resolve(import.meta.dirname, 'index.html'),
            ru: resolve(import.meta.dirname, 'ru/index.html'),
          },
        },
      },
}));
