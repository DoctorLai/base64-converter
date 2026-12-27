# Privacy Policy

_Last updated: 2026-12-26_

**Base64 Converter** is designed with privacy as a first principle.

## The Short Version

- **Everything runs in your browser.** Encoding, decoding, and file conversion
  are performed entirely on your device using client-side JavaScript.
- **We do not collect, store, or transmit your text or files.** The converter
  never uploads the text you type or the files you load to any server.
- **No accounts.** The application does not require sign-in.
- **Analytics and ads.** The live site loads Google Analytics and Google
  AdSense, which may use cookies. See
  [Analytics and Advertising](#analytics-and-advertising).

## Data You Provide

Any text or file you convert is processed in memory in your browser and
discarded when you close or refresh the page. It is not persisted anywhere by
this application beyond the current session.

## Local Storage

The application uses your browser's `localStorage` only to remember your
**preferences**, such as:

- Your **dark / light mode** choice.
- Your selected **interface language**.

These preferences stay in your browser and can be cleared at any time via your
browser settings. The page URL can identify the interface language (for example,
`/base64-converter/fr/` for French), so GitHub Pages and the Google services
below may receive it.

## Analytics and Advertising

The live site loads two Google services. Each can be turned off in
[`site.config.json`](site.config.json):

- **Google Analytics** measures visits. The
  [shared script](https://doctorlai.github.io/ga.js) from `doctorlai.github.io`
  loads Google Tag Manager from `www.googletagmanager.com` on HTTPS pages.
- **Google AdSense** shows ads using Google's script from
  `pagead2.googlesyndication.com`.

Google may receive your IP address, browser and device details, and the page
URL. It may use cookies or similar technologies to measure visits and to
deliver, measure, and personalize ads, subject to applicable consent choices.
Base64 Converter does not pass the text or files you convert to these services.
Their scripts do run on the same page as the converter, so they could
technically read what you enter. To convert passwords or other secrets without
them, [run the app on your own computer](README.md#-installation): `npm run dev`
loads neither service.

Third-party vendors, including Google, use cookies to serve ads based on your
prior visits to this website or other websites. Google's use of advertising
cookies enables it and its partners to serve ads to you based on your visits to
this and/or other sites on the Internet. You can opt out of personalized
advertising in Google's [Ads Settings](https://www.google.com/settings/ads), or
opt out of some third-party vendors' use of cookies for personalized advertising
at [www.aboutads.info](https://www.aboutads.info/choices/).

See [how Google uses information from sites or apps that use its services](https://policies.google.com/technologies/partner-sites),
[Google's advertising privacy information](https://policies.google.com/technologies/ads),
and the [Google Privacy Policy](https://policies.google.com/privacy).

## Hosting

The live version is served as static files via **GitHub Pages**. As with any web
host, GitHub may collect standard technical logs (such as IP addresses) subject
to [GitHub's Privacy Statement](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement).
This project itself does not control or receive that data.

## Third-Party Links

The app links to external sites (for example, the maintainer's website and
"buy me a coffee" page). Those sites have their own privacy policies, and this
policy does not apply to them.

## Changes to This Policy

If this policy changes, the "Last updated" date above will be revised.

## Contact

Questions about privacy? Reach out via
[https://justyy.com](https://justyy.com) or open an
[issue](https://github.com/DoctorLai/base64-converter/issues).
