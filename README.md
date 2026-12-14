# Fableform Labs — website

The studio website for **Fableform Labs**: a fast, static, multi-page site presenting the studio's
rules and its six projects (SpaceView, Gridlark, Tashlark, Formlark, The Ascent, Hollow Hours).

- **Live:** https://fableform-website.vercel.app
- **Primary host:** Vercel (indexed, canonical)
- **Mirror:** Render at https://fableform-website.onrender.com (`noindex`, so search engines never see duplicate content)
- **CI/CD:** GitHub Actions. Every push is built, SEO-checked and Lighthouse-tested on mobile and desktop.
  Production deploys only when all of that passes.

Deployment steps are in [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

## Quick start

```bash
npm ci              # installs Lighthouse CI only; the site itself has zero dependencies
npm test            # build + SEO/link checks
npm run serve       # preview dist/ at http://localhost:4173
npm run lhci:mobile # Lighthouse, mobile budgets (needs Chrome)
npm run lhci:desktop
```

Node 20 or newer (`.nvmrc` pins 22 for CI).

## Why it is built this way

Search ranking and phone experience both depend on Core Web Vitals, so the site removes everything
that usually makes pages slow:

| Choice | Effect |
|---|---|
| Plain HTML generated at build time, no framework | Nothing to hydrate; pages are readable the moment the HTML arrives |
| CSS (~14 KB) inlined into each page | No render-blocking stylesheet request |
| System font stacks, no web fonts | No font download, no layout shift from font swap |
| Hero and illustrations are inline SVG | The largest paint is text; no hero image to wait for |
| One 3 KB script, `defer`, content-hashed, cached for a year | Near-zero blocking time; the site works with JS off |
| Every `<img>` has `width`/`height`, lazy below the fold, WebP | No layout shift, little data |
| `content-visibility: auto` on long lower sections | Less rendering work on slow phones |

Measured with Lighthouse against the live site (https://fableform-website.vercel.app, 14 Dec 2026, real network;
mobile = simulated slow 4G on a mid-range phone):

| | Performance | Accessibility | Best practices | SEO | LCP | CLS |
|---|---|---|---|---|---|---|
| Mobile | 98–100 | 100 | 100 | 100 | 0.8–1.1 s | 0 |
| Desktop | 100 | 100 | 100 | 100 | 0.3 s | 0 |

CI fails the build if mobile or desktop performance drops below 95, SEO below 100, accessibility or
best practices below 95, LCP above 2.5 s, CLS above 0.1 or TBT above 200 ms
(`lighthouserc.mobile.json`, `lighthouserc.desktop.json`).

### SEO built in

- Unique `<title>` (≤ 65 chars) and meta description (70–165 chars) per page, enforced by `scripts/check.mjs`
- Absolute canonical URLs, Open Graph + Twitter cards with a 1200×630 image per page
- JSON-LD: `Organization`, `WebSite`, `SoftwareApplication` per product, `BreadcrumbList`, `CollectionPage`
- `sitemap.xml` and `robots.txt` generated from the page list
- One `<h1>` per page, semantic landmarks, skip link, breadcrumbs, internal linking between products
- Real 404 page (`noindex`), trailing-slash URLs everywhere, no broken internal links (checked in CI)

## Project layout

```
src/
  site.mjs        ALL content: studio info, products, the four rules, studio log. Edit this first.
  pages.mjs       Page templates (home, /work/, /work/<slug>/, /privacy/, 404) and the shared layout/head
  svg.mjs         Inline SVG art: hero dusk scene, rule illustrations, product marks, logo
  styles.css      The single stylesheet (inlined at build)
  main.js         The single script: motion toggle, scroll reveals, the ± demo, copy e-mail
public/           Copied as-is: favicons, manifest, og/ share images, images/
scripts/
  build.mjs       src -> dist/ (pages, sitemap, robots, hashed JS)
  check.mjs       SEO + integrity gate (titles, descriptions, canonicals, h1, img dims, links, JSON-LD)
  serve.mjs       Local preview server with the hosts' URL rules and gzip
  lh-summary.mjs  Markdown table of Lighthouse results (used in the CI job summary)
tools/
  make_images.py  Regenerates icons, og/*.png share cards and SpaceView images (Pillow)
vercel.json       Vercel build + headers (Git auto-deploy off: Actions deploys after checks)
render.yaml       Render Blueprint for the static mirror
.github/workflows/pipeline.yml   CI/CD
```

## Common edits

- **Change copy, a status or a product:** edit `src/site.mjs`, run `npm test`.
- **Add a product:** add an entry to `products` in `src/site.mjs`, add its mark to `marks` in
  `src/svg.mjs`, then run `npm run images` to create its share card.
- **Add a studio log entry:** prepend to `log` in `src/site.mjs`.
- **Custom domain:** see "Custom domain" in [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md). The canonical URL
  comes from `SITE_URL` (falls back to Vercel's production URL, then `https://fableform-website.vercel.app`).

## Design notes

The structure takes cues from studio and portfolio sites in the style of baptistebouault.com: a
plain-spoken hero, a numbered "layers" explainer, a live proof on the home page, numbered case cards,
a dated log and a large contact block. All copy, art and code here are original.

The visual language is a bay at dusk with a lark (a nod to Gridlark, Tashlark and Formlark): ink navy
`#1b2036`, paper `#f4efe6`, ember `#e3946a`, and `#a8442c` for accent text (AA contrast on paper).
Animation is subtle, off for `prefers-reduced-motion`, and can be switched off with the header toggle.

## Content rules

Product statuses must stay factual: nothing is marked as released until it is on general release.
The footer says so. The site sets no cookies and loads no third-party resources. Keep it that way
or update `/privacy/`.
