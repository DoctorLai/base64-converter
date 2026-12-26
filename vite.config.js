import { defineConfig, runnerImport } from 'vite';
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
    {
      // Replaces the empty index.html with one static page per language and
      // adds sitemap.xml.
      name: 'localized-pages',
      apply: 'build',
      enforce: 'post',
      async generateBundle(_, bundle) {
        const { module } = await runnerImport('./src/renderPages.jsx');
        const index = bundle['index.html'];
        for (const file of module.renderPages(index.source)) {
          if (file.fileName === 'index.html') index.source = file.source;
          else this.emitFile({ type: 'asset', ...file });
        }
      },
    },
  ],
  build: {
    outDir: 'dist',
    // List new pages in the sitemap too (see src/renderPages.jsx).
    rolldownOptions: { input: ['index.html', 'docs/index.html'] },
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
