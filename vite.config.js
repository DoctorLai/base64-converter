import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import siteConfig from './site.config.json' with { type: 'json' };
import { siteTags } from './src/siteTags.js';

// Note: test configuration lives in vitest.config.js.
export default defineConfig({
  base: '/base64-converter/',
  plugins: [
    react(),
    {
      // Production builds only, so local development is not tracked or served ads.
      name: 'site-tags',
      apply: 'build',
      transformIndexHtml: () => siteTags(siteConfig),
    },
  ],
  build: {
    outDir: 'dist',
  },
  define: {
    'process.env': {},
  },
  optimizeDeps: {
    include: ['crypto-browserify'],
  },
  resolve: {
    alias: {
      crypto: 'crypto-browserify',
    },
  },
});
