// Build-time rendering of one static page per language, so that the translated
// text and metadata are in the HTML source, plus a sitemap of those pages and
// the tutorial. Used by the `localized-pages` plugin in vite.config.js.

import { JSDOM } from 'jsdom';
import { renderToStaticMarkup } from 'react-dom/server';
import App from './App';
import {
  DEFAULT_LANG,
  DOCS_URL,
  getLanguageOptions,
  langUrl,
  setPageLang,
} from './lang';

// `template` is the index.html built by Vite, with the asset, analytics, and ad
// tags that all pages share. Returns the files to write as { fileName, source }.
export function renderPages(template) {
  const dom = new JSDOM(template);
  const { document } = dom.window;
  const langs = getLanguageOptions().map(({ code }) => code);

  const alternates = langs.map((lang) => [lang, langUrl(lang)]);
  alternates.push(['x-default', langUrl(DEFAULT_LANG)]);
  document.head.insertAdjacentHTML(
    'beforeend',
    alternates
      .map(
        ([hreflang, url]) =>
          `<link rel="alternate" hreflang="${hreflang}" href="${url}">\n`
      )
      .join('')
  );

  const pages = langs.map((lang) => {
    setPageLang(document, lang);
    document.getElementById('root').innerHTML = renderToStaticMarkup(
      <App prerenderLang={lang} />
    );
    const directory = langUrl(lang).slice(langUrl(DEFAULT_LANG).length);
    return { fileName: `${directory}index.html`, source: dom.serialize() };
  });

  const urls = [...langs.map((lang) => langUrl(lang)), DOCS_URL].map(
    (url) => `  <url><loc>${url}</loc></url>`
  );
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>
`;
  return [...pages, { fileName: 'sitemap.xml', source: sitemap }];
}
