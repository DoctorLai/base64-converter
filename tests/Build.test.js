// @vitest-environment node
import { JSDOM } from 'jsdom';
import { build } from 'vite';
import { describe, it, expect } from 'vitest';

const SITE = 'https://doctorlai.github.io/base64-converter/';

describe('production build', () => {
  it('publishes a page at every URL in the sitemap', async () => {
    const { output } = await build({
      logLevel: 'silent',
      build: { write: false },
    });
    const read = (name) => output.find((f) => f.fileName === name)?.source;

    const locs = [...read('sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g)];
    expect(locs.map(([, url]) => url)).toContain(`${SITE}docs/`);
    for (const [, url] of locs) {
      const html = read(`${url.slice(SITE.length)}index.html`);
      const { document } = new JSDOM(html).window;
      expect(document.querySelector('link[rel="canonical"]')?.href).toBe(url);
    }
  }, 30_000);
});
