import { describe, it, expect } from 'vitest';
import template from '../index.html?raw';
import { renderPages } from '../src/renderPages';
import { translations } from '../src/lang/translations';

const SITE = 'https://doctorlai.github.io/base64-converter/';
const RTL = ['ar', 'fa', 'ur'];

const files = Object.fromEntries(
  renderPages(template).map(({ fileName, source }) => [fileName, source])
);
const paths = Object.fromEntries(
  Object.keys(translations).map((lang) => [
    lang,
    lang === 'en' ? '' : `${lang}/`,
  ])
);

const parse = (source, type = 'text/html') =>
  new DOMParser().parseFromString(source, type);
const metadata = (doc) => ({
  pageTitle: doc.title,
  description: doc.querySelector('meta[name="description"]').content,
  keywords: doc.querySelector('meta[name="keywords"]').content,
});

describe('renderPages', () => {
  it('puts the text and metadata of each language in its HTML source', () => {
    for (const [lang, strings] of Object.entries(translations)) {
      const doc = parse(files[`${paths[lang]}index.html`]);
      expect(doc.documentElement.lang).toBe(lang);
      expect(doc.documentElement.dir, lang).toBe(
        RTL.includes(lang) ? 'rtl' : 'ltr'
      );
      expect(strings, lang).toMatchObject(metadata(doc));
      expect(doc.querySelector('h1').textContent).toContain(strings.title);
      expect(doc.body.textContent, lang).toContain(strings.decode);
      expect(doc.querySelector('footer a[href$="/PRIVACY.md"]')).toBeTruthy();
      expect(
        doc.querySelector('footer a[href="/base64-converter/docs/"]')
      ).toBeTruthy();
    }
  });

  it('gives each page its own canonical URL and links to every language', () => {
    const alternates = Object.entries(paths).map(([lang, path]) => [
      lang,
      SITE + path,
    ]);
    alternates.push(['x-default', SITE]);

    for (const path of Object.values(paths)) {
      const doc = parse(files[`${path}index.html`]);
      expect(doc.querySelector('link[rel="canonical"]').href).toBe(SITE + path);
      const links = [...doc.querySelectorAll('link[rel="alternate"]')];
      expect(links.map((link) => [link.hreflang, link.href]).sort()).toEqual(
        alternates.sort()
      );
    }
  });

  it('lists every page and the tutorial once in the sitemap', () => {
    const locs = parse(files['sitemap.xml'], 'text/xml').querySelectorAll(
      'urlset > url > loc'
    );
    expect([...locs].map((loc) => loc.textContent).sort()).toEqual(
      [...Object.values(paths), 'docs/'].map((path) => SITE + path).sort()
    );
  });

  it('uses the same English metadata in index.html and en.json', () => {
    expect(translations.en).toMatchObject(metadata(parse(template)));
  });
});
