# Aarynjeet Gill

[Portfolio](https://aarynjeet.dev/)

A one-page React and TypeScript portfolio. Vite builds the HTML from `content.md`. The page works without JavaScript. Interactive project briefings, the Skills map and Canvas artwork load when JavaScript is available.

## Local development

```sh
npm ci
npm run dev
```

## Verification

```sh
npm test
npm run build
node scripts/check-journey.mjs
npm run preview
```

The browser suite uses installed Chrome and writes screenshots to `test-results/astra`. See [CONTENT_GUIDE.md](CONTENT_GUIDE.md) for content and asset guidance. The production output is `dist`, served from the domain root on GitHub Pages.

The constellation data comes from [D3-Celestial](https://github.com/ofrohn/d3-celestial/tree/master/data). See [the catalogue licence](public/celestial-license.txt).
