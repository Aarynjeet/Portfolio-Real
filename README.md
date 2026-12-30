# Aarynjeet Gill

[Portfolio](https://aarynjeet.dev/) · [Classic View](https://aarynjeet.dev/classic)

The same React and TypeScript content renders at two entry points. Vite prerenders HTML for both. The immersive page uses a Canvas 2D Pegasus, SVG constellations and scroll-triggered scenes. Classic opens the technical experience entries and starts with a project list. It loads neither the Pegasus renderer nor the motion controller.

## Local development

Use Node.js 22.12 or newer and npm. The browser regression script expects Chrome installed locally.

```sh
npm ci
npm run dev
npm run check
npm test
npm run build
npm run preview
node scripts/check-classic.mjs dist
node scripts/check-journey.mjs
```

The development and preview servers bind to localhost. Open the printed URL or append `/classic`. The browser checks start their own production server on ports 5291 and 5186. Run them after building. The tests exercise direct loads, keyboard navigation, history, route switching, shared HTML, résumé viewing and download, and operation with WebGL disabled.

## Content and deployment

See [CONTENT_GUIDE.md](CONTENT_GUIDE.md) for data, assets and publication checks. GitHub Pages uses the root of the `gh-pages` branch for the production files. Source stays on `main`. Build at the domain root and serve only the contents of the reviewed build directory. A directory-aware static host must resolve `/classic` to `classic/index.html` and unknown paths to `404.html`. GitHub Pages can normalize the path to `/classic/`. The CNAME is `aarynjeet.dev`. DNS and TLS are managed separately.

The public folder is intentionally allowlisted in `vite.config.ts`. Inspect the output and browser network panel after changing the asset list.

## Artwork and licenses

- The winged horse adapts the owner-supplied Pegasus reference. The spinning top, star charts and section artwork use SVG.
- Project previews are captures of the public VolunteerFlow and Mathemagic sites. No NASA or reference-site images are redistributed.
- Manrope and Bodoni Moda are self-hosted through Fontsource under the SIL Open Font License. The license files ship with the fonts.
- The composition takes inspiration from [Alyssa Faustino](https://alyssafaustino.com/). The astronomical forms are stylized scenes.

## Limits

The contact path uses email. There is no submission backend or tracking service. Both views link to the approved résumé PDF. Certifications appear only when entered. Browser emulation and automated accessibility audits do not measure physical device performance or replace manual accessibility testing.
