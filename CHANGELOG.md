# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).
Because this project ships continuously to GitHub Pages rather than publishing
versioned packages, releases are dated (`YYYY.M.D`).

## [Unreleased]

### Added

- GitHub Pages deployment workflow, triggered by pushes to `main` and manual
  dispatch (`.github/workflows/deploy.yml`).
- **Traditional Chinese (`zh-TW`)** translation, bringing the interface to
  26 languages.
- **Copy button for the source input**, in addition to the output.
- The **app version** is now shown in the footer.
- Google Analytics, through the shared `doctorlai.github.io/ga.js` script, and
  Google AdSense in production builds. Each can be switched on or off in
  `site.config.json`, which also sets the AdSense client ID.
- A static page for each language, such as `/zh/`, with the translated text,
  title, description, and keywords in the HTML source, plus canonical and
  `hreflang` links.
- `sitemap.xml`, written by the build, which lists every language page.
- **Privacy Policy** link in the footer.
- A [tutorial](https://doctorlai.github.io/base64-converter/docs/) in English,
  linked from the footer and listed in `sitemap.xml`.

### Changed

- Links are now rendered in yellow in dark mode for better contrast.
- Refactored i18n so each language lives in its own JSON file under
  `src/lang/locales/` instead of a single module.
- `PRIVACY.md` now describes the Google Analytics and AdSense scripts on the
  live site, and how to convert secrets without them.
- Selecting a language now updates the page URL. A language page opens in its
  own language without changing the saved choice.

### Fixed

- **Save File** after **Decode** now saves the exact decoded bytes. Bytes above
  `0x7F` were saved incorrectly, which corrupted binary data and non-ASCII text.
- **Save File** after loading a file to encode now saves the Base64 output as
  `.b64`. After an earlier binary decode, it saved a file containing only
  `null`.
- The **Copy** buttons no longer cover the start of the text in Arabic, Persian,
  and Urdu.
- Removed the broken DeepWiki badge from the README.
- Loading a `.b64` file no longer garbles non-ASCII text.
- **Save File** after **Encode** now saves `output.b64`, not `output.txt`, which
  **Load File** encoded a second time.
- **Load File** now works when you choose the same file twice in a row.
- The page is no longer blank when the browser blocks `localStorage`.
- <kbd>Shift</kbd> + <kbd>Tab</kbd> now moves focus out of the input instead of
  inserting a tab.
- Browsers set to Hong Kong, Macau, or another Traditional Chinese locale now
  get Traditional Chinese instead of Simplified Chinese.
- In Arabic, Persian, and Urdu, Base64 such as `SGVsbG8=` is no longer shown with
  its `=` at the start.
- The page no longer scrolls sideways, or down when everything fits, and the
  footer has enough contrast in both themes.
- The **Copy** buttons no longer say "Copied!" when the browser could not copy.

### Security

- Removed the unused `crypto`, `crypto-browserify`, `js-yaml`, Jest, and Babel
  packages, and updated development packages with known vulnerabilities.
  `npm audit` now reports none. The published site never included code from any
  of them.
- The CI workflow's `GITHUB_TOKEN` is now read-only.
- Language codes in page addresses are now URL-encoded, which resolves a CodeQL
  alert.

## [2026.7.11]

### Added

- **Internationalization (i18n):** the interface can now be displayed in 25
  languages via a language selector, with the choice persisted in `localStorage`.
  Translations live in `src/lang/`.
- **Copy to clipboard** button for the output area.
- **Live character and byte counts** for the input and output.
- ESLint configuration and `npm run lint` / `npm run lint:fix` scripts.
- `npm run check` script that runs formatting, linting, coverage, and build.
- Community health files: `SECURITY.md`, `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`,
  `SUPPORT.md`, `PRIVACY.md`, `CHANGELOG.md`.
- Repository config: `.gitattributes`, `.nvmrc`, `.github/dependabot.yml`, and a
  pull request template.
- A workflow that publishes a **dynamic JavaScript-percentage badge**.
- Many additional badges in the README.

### Changed

- Raised coverage thresholds to 80% across lines, statements, functions, and
  branches, and expanded the test suite to meet them.
- CI now runs linting and coverage in addition to formatting, tests, and build.
- Consolidated the Vitest configuration and corrected the test setup file path.

### Fixed

- Repaired three unit tests in `Functions.test.js` that were wrapped in `if(...)`
  guards and therefore never executed.
- Corrected misleading test descriptions for non-ASCII text detection.

## [1.0.0]

### Added

- Initial release: Base64 encode/decode for text and files, `.b64`/`.bin`
  download, dark mode, tab support, and GitHub Pages deployment.
