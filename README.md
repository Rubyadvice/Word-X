# Word-X

[Play Word-X](https://word-x.evanmaryniuk.workers.dev/)

Guess a hidden word in six tries. Choose from six categories and any word length from 3 to 10 letters. Use the on-screen keyboard or type with your physical keyboard. Each round, theme, setting, and lifetime statistic is saved in your browser.

## Local development

Use Node.js 22.12 or later.

```bash
npm install
npm run dev
npm test
npm run build
```

The production build is in `dist/`. Run `npm run preview` to preview it locally. To deploy the built files with an authenticated [Cloudflare CLI](https://developers.cloudflare.com/cf/projects/), run `cf deploy ./dist`.

## Guess validation

All bundled answers are valid guesses. With Strict Dictionary Check enabled, an unfamiliar guess is sent to the [Free Dictionary API](https://dictionaryapi.dev/). The browser caches completed lookups for up to seven days. During an outage or offline, the game accepts correctly sized alphabetical guesses when it has no cached result. Disable the setting to check guesses locally by length and allowed characters.
