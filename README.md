# Simon Twogood

A static Astro portfolio at [simontwogood.dev](https://simontwogood.dev). The homepage introduces Simon’s work in applied AI and product engineering. The [résumé](https://simontwogood.dev/resume) is a separate, printable page.

## Develop

Use Node.js 24.15 or later and npm. No API keys or external services are needed.

```sh
npm ci
npm run dev
```

Build with `npm run build` and serve the resulting `dist/` directory with `npm run preview`. Cloudflare Pages can deploy that directory as static assets. Publish only `dist/`. The old server adapter, GitHub token and contact-key query string are no longer used.

## Update the résumé

1. Edit shared roles, products and URLs in `src/lib/profile.ts`. The summary, education, markup and print styles live in `src/pages/resume.astro`.
2. Run `npm run resume` to build the site and refresh `public/Simon-Twogood.pdf`. The script also updates the copy in `dist/`.
3. Review the page and commit the source and PDF together. The regular static build includes the checked-in PDF, so deployment needs no browser.
4. Run `npm run verify` before publishing. It checks types, builds, prints the résumé again in Chrome, verifies both files are one 612 × 792 pt sheet, and checks the published PDF’s source fingerprint. It also exercises the navigation, artwork, product previews, download and print controls, responsive widths, the no-script fallback and automated accessibility checks.

The export and verification commands use a local Google Chrome installation. Set `CHROME_PATH` for a different Chrome binary. All page requests resolve to local build files during these checks.

To print directly, open `/resume`, choose **Print**, then select Letter, portrait and 100% scale with browser headers and footers off. The stylesheet sets page margins. The Download PDF link works without JavaScript.

### Private copies

Copy `.env-empty` to `.env` and fill in either or both contact fields. Run `npm run resume:private`. The script inserts those details into an isolated browser page and writes `output/pdf/Simon-Twogood-private.pdf`. Both `.env` and `output/` are ignored by Git. The public résumé does not read these variables, even if someone supplies a query string.

## Artwork

- The terrain worker samples a seeded height field. WebGL draws the visible points and handles subtle pointer movement. Visitors can change the seed or pause the animation. The site honors reduced motion and uses a still when scripting or WebGL is unavailable.
- The fence previews come from Postline’s marketing project. The load illustrations come from Lowdeck’s marketing project. They are local copies in `public/work/`.
- The globe uses Natural Earth coastlines from `world-atlas`. The illustrated routes are fictional.
- `npm run artwork` regenerates the globe, Apple touch icon, social preview and terrain fallback from the current build. Run the normal build again to include the updated images.

Type is self-hosted via Fontsource. The product brief, design reference and positioning notes are repository documents and stay outside the published site.
