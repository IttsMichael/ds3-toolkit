import { defineConfig, type Plugin } from 'vite';
import preact from '@preact/preset-vite';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = dirname(fileURLToPath(import.meta.url));
const BASE = '/ds3-toolkit/';

function wikiSpaFallback(): Plugin {
  const rewrite = (url: string | undefined): string | null => {
    if (!url) return null;
    const clean = url.split('?')[0];
    if (
      clean.startsWith(`${BASE}wiki/`) &&
      !clean.startsWith(`${BASE}wiki/data/`) &&
      !clean.startsWith(`${BASE}wiki/src/`) &&
      !clean.includes('.')
    ) {
      return `${BASE}wiki/index.html`;
    }
    return null;
  };
  return {
    name: 'wiki-spa-fallback',
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        const target = rewrite(req.url);
        if (target) req.url = target;
        next();
      });
    },
    configurePreviewServer(server) {
      server.middlewares.use((req, _res, next) => {
        const target = rewrite(req.url);
        if (target) req.url = target;
        next();
      });
    },
  };
}

export default defineConfig({
  base: BASE,
  plugins: [preact(), wikiSpaFallback()],
  resolve: {
    alias: {
      react: 'preact/compat',
      'react-dom': 'preact/compat',
    },
  },
  build: {
    rollupOptions: {
      input: {
        landing: resolve(rootDir, 'index.html'),
        calc: resolve(rootDir, 'calc/index.html'),
        wiki: resolve(rootDir, 'wiki/index.html'),
      },
    },
  },
  test: {
    environment: 'node',
  },
});
