import { homepage } from '../../package.json';
import {
  translations,
  languageNames,
  DEFAULT_LANG,
  RTL_LANGUAGES,
} from './translations';

const SITE_URL = `${homepage}/`;

// The tutorial, docs/index.html, which is in English only.
export const DOCS_URL = `${SITE_URL}docs/`;

/**
 * Translate a key for the given language, falling back to the default
 * language and finally to the key itself if it is missing.
 *
 * @param {string} lang - The language code (e.g. 'en', 'fr').
 * @param {string} key - The translation key.
 * @returns {string} The translated string.
 */
export function t(lang, key) {
  const base = translations[DEFAULT_LANG];
  const dict = translations[lang] || base;
  return dict[key] ?? base[key] ?? key;
}

/**
 * Return true if the given language is written right-to-left.
 *
 * @param {string} lang - The language code.
 * @returns {boolean}
 */
export function isRTL(lang) {
  return RTL_LANGUAGES.includes(lang);
}

/**
 * Return true if the given language code has a translation table.
 *
 * @param {string} lang - The language code.
 * @returns {boolean}
 */
export function isSupported(lang) {
  return Object.prototype.hasOwnProperty.call(translations, lang);
}

/**
 * Return the list of available languages as `{ code, name }` objects,
 * sorted with the default language first and the rest alphabetically by
 * native name.
 *
 * @returns {Array<{ code: string, name: string }>}
 */
export function getLanguageOptions() {
  return Object.keys(translations)
    .map((code) => ({ code, name: languageNames[code] || code }))
    .sort((a, b) => {
      if (a.code === DEFAULT_LANG) return -1;
      if (b.code === DEFAULT_LANG) return 1;
      return a.name.localeCompare(b.name);
    });
}

/**
 * Resolve the initial language: a previously saved choice, otherwise the
 * browser language if supported, otherwise the default language.
 *
 * @param {string|null} saved - A previously persisted language code.
 * @param {string} [browserLang] - The browser's language (e.g. `navigator.language`).
 * @returns {string}
 */
export function resolveInitialLang(saved, browserLang) {
  if (saved && isSupported(saved)) return saved;
  if (browserLang) {
    // Exact match first (e.g. "zh-TW"), then a normalized BCP-47 form
    // (e.g. "zh-tw" -> "zh-TW"), then the 2-letter language prefix ("zh").
    if (isSupported(browserLang)) return browserLang;
    const [primary, region] = browserLang.split('-');
    if (region) {
      const bcp47 = `${primary.toLowerCase()}-${region.toUpperCase()}`;
      if (isSupported(bcp47)) return bcp47;
    }
    // These are Traditional Chinese too, but share only "zh" with "zh-TW".
    if (/^zh-(hant|hk|mo)\b/i.test(browserLang)) return 'zh-TW';
    if (primary && isSupported(primary.toLowerCase())) {
      return primary.toLowerCase();
    }
  }
  return DEFAULT_LANG;
}

/**
 * Return the public URL of a language's page: the site root for the default
 * language, and a subdirectory such as `zh-TW/` for the others.
 *
 * @param {string} lang - The language code.
 * @returns {string}
 */
export function langUrl(lang) {
  return lang === DEFAULT_LANG
    ? SITE_URL
    : `${SITE_URL}${encodeURIComponent(lang)}/`;
}

/**
 * Return the language of a page path such as `/base64-converter/zh-TW/`, or
 * null if the path does not name a supported language.
 *
 * @param {string} pathname - The page path (e.g. `location.pathname`).
 * @returns {string|null}
 */
export function langFromPath(pathname) {
  const [code] = pathname.slice(new URL(SITE_URL).pathname.length).split('/');
  return isSupported(code) ? code : null;
}

/**
 * Set the language, direction, title, and metadata of a page. The build uses
 * this for the static pages, and the app uses it when the language changes.
 *
 * @param {Document} doc - The document to update.
 * @param {string} lang - The language code.
 */
export function setPageLang(doc, lang) {
  doc.documentElement.lang = lang;
  doc.documentElement.dir = isRTL(lang) ? 'rtl' : 'ltr';
  doc.title = t(lang, 'pageTitle');
  for (const name of ['description', 'keywords']) {
    doc
      .querySelector(`meta[name="${name}"]`)
      ?.setAttribute('content', t(lang, name));
  }
  doc
    .querySelector('link[rel="canonical"]')
    ?.setAttribute('href', langUrl(lang));
}

export { DEFAULT_LANG, RTL_LANGUAGES };
