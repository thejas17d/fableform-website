# Fableform Labs — website

The studio website for **Fableform Labs**: a fast, static, multi-page site with a three.js hero,
presenting the studio's three projects with real screenshots:
**The Ascent** (horror, Godot), **Hollow Hours** (co-op survival, Unity) and **SpaceView** (AR measuring app).

- **Live:** https://fableform-website.vercel.app
- **Primary host:** Vercel (indexed, canonical)
- **Mirror:** Render at https://fableform-website.onrender.com (`noindex`, so search engines never see duplicate content)
- **CI/CD:** GitHub Actions. Every push is built, SEO-checked and Lighthouse-tested on mobile and desktop.
  Production deploys only when all of that passes.

Deployment steps are in [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md). Analytics (GA4 via Tag Manager, Clarity, Vercel
Analytics and Speed Insights, Search Console) and the move to a custom domain: [docs/ANALYTICS.md](docs/ANALYTICS.md).

## Quick start

```bash
npm ci              # three.js + esbuild (build), Lighthouse CI and the Archivo font source (dev)
npm test            # build + SEO/link checks
npm run serve       # preview dist/ at http://localhost:4173
npm run lhci:mobile # Lighthouse, mobile budgets (needs Chrome)
npm run lhci:desktop
```

Node 20 or newer (`.nvmrc` pins 22 for CI).

## The design

Dark and cinematic, built around the games' own palette: near-black `#09090d`, warm off-white `#f1efe9`,
an ember accent `#ff5a1f`, and one colour per project (Ascent torch amber `#e8a25a`, Hollow Hours lantern
red `#ff4d3a`, SpaceView yellow `#ffd400`). Type is one self-hosted variable font, **Archivo**
(weight and width axes), used condensed and uppercase for display and normal width for reading, with
system monospace for labels.

What moves, and why it stays fast:

| Feature | How |
|---|---|
| **3D hero** (three.js): a night city in the rain, lit windows, street lamps reflected on wet asphalt, and a SpaceView-style “186.4 m ± 0.9 m” measurement on the tallest tower. The camera follows the cursor and rises as you scroll. | Runs in a **Web Worker on an OffscreenCanvas**, so the page's main thread never waits for it. Started only when the page is idle. One instanced draw call for ~300 buildings; windows, rain and lamps are shaders. Pauses when off screen or in a background tab. |
| Poster frame of the same scene | Shown first (it is the LCP image), and instead of the 3D where WebGL would run in software (`failIfMajorPerformanceCaveat`), on Save-Data, or without OffscreenCanvas. Rendered from the real scene by `tools/make_poster.mjs`. |
| Headline words rise in; ticker; scroll-lit statement; images unmask and drift (parallax); header tucks away on scroll | CSS transforms and opacity only; one passive scroll listener batched into `requestAnimationFrame`; nothing hidden without JS |
| Work list with a cursor-following preview (mouse only) | Thumbnails inline on touch screens instead |
| Screenshot lightbox with keyboard arrows | Native `<dialog>`; each thumbnail is a plain link to the full image without JS |
| Cross-page fade | CSS View Transitions (`@view-transition`), ignored by browsers without support |
| Motion switch in the header | Remembers the choice; defaults to the system's reduced-motion setting; freezes the 3D to a still frame |

Performance choices: plain HTML generated at build time (no framework), CSS (~20 KB) inlined, one 5 KB
deferred script, a 44 KB preloaded font subset with `font-display: optional` (no late swap, no shift),
WebP screenshots at two sizes with `srcset`, `width`/`height` on every image, lazy loading below the fold,
`content-visibility: auto` on lower sections, and content-hashed scripts cached for a year.

CI fails the build if mobile or desktop performance drops below 95, SEO below 100, accessibility or
best practices below 95, LCP above 2.5 s, CLS above 0.1 or TBT above 200 ms
(`lighthouserc.mobile.json`, `lighthouserc.desktop.json`).

### SEO built in

- Unique `<title>` (≤ 65 chars) and meta description (70–165 chars) per page, enforced by `scripts/check.mjs`
- Absolute canonical URLs, Open Graph + Twitter cards with a 1200×630 card per page built from the screenshots
- JSON-LD: `Organization`, `WebSite`, `VideoGame`/`SoftwareApplication` per product (with screenshots), `BreadcrumbList`, `CollectionPage`
- `sitemap.xml` and `robots.txt` generated from the page list
- One `<h1>` per page, semantic landmarks, skip link, breadcrumbs, descriptive alt text on every screenshot
- Real 404 page (`noindex`), trailing-slash URLs, no broken internal links or image files (checked in CI)
- The old Gridlark, Tashlark and Formlark pages redirect permanently to `/work/`

## Project layout

```
src/
  site.mjs        ALL content: studio info, services, process steps, stats, the three products, principles, log
  pages.mjs       Page templates (home, /work/, /work/<slug>/, /privacy/, 404) and the shared layout/head
  hero-worker.js  The three.js scene (runs in a Web Worker; bundled with three.js by esbuild)
  main.js         Page script: motion switch, header, reveals, parallax, statement, 3D start, lightbox, copy e-mail
  styles.css      The single stylesheet (inlined at build)
public/           Copied as-is: favicons, manifest, fonts/, og/ cards, images/ (screenshots + hero posters)
scripts/
  build.mjs       src -> dist/ (pages, bundled + hashed scripts, sitemap, robots)
  check.mjs       SEO + integrity gate (titles, descriptions, canonicals, h1, img dims, links, srcset files, JSON-LD)
  serve.mjs       Local preview server with the hosts' URL rules and gzip
  lh-summary.mjs  Markdown table of Lighthouse results (used in the CI job summary)
tools/
  make_images.py  Screenshots -> WebP, icons, og/*.jpg cards, Archivo subset (Pillow, fontTools, brotli)
  make_poster.mjs Renders the 3D scene to the hero poster frames (headless Chrome)
  make_gtm.mjs    Writes docs/gtm-container.json, the Tag Manager container to import (GA4 tags)
vercel.json       Vercel build, redirects and headers (Git auto-deploy off: Actions deploys after checks)
render.yaml       Render Blueprint for the static mirror
.github/workflows/pipeline.yml   CI/CD
```

## Common edits

- **Change copy or a status:** edit `src/site.mjs`, run `npm test`.
- **New screenshots:** add or change entries in `SHOTS` in `tools/make_images.py` (source file, name,
  landscape or portrait), reference the same names in `src/site.mjs`, then `npm run images`.
  The Ascent's sources are the game's own capture scripts (`tests/*_shot.gd`), written to
  `%APPDATA%/Godot/app_userdata/The Ascent`; Hollow Hours' come from `HollowHours/docs/citytest_page`;
  SpaceView's are its Play Store screenshots.
- **Change the 3D scene:** edit `src/hero-worker.js`, then `npm run build && npm run poster && npm run build`
  so the poster frame matches.
- **Add a product:** add an entry to `products` in `src/site.mjs` with its screenshots, add its card to
  `og()` in `tools/make_images.py`, and run `npm run images`.
- **Add a studio log entry:** prepend to `log` in `src/site.mjs`.
- **Change services or the About numbers:** edit `services`, `steps` or `stats` in `src/site.mjs`. Each service lists the projects that prove it (`proof`).
- **Custom domain:** see "Custom domain" in [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md). The canonical URL
  comes from `SITE_URL` (falls back to Vercel's production URL, then `https://fableform-website.vercel.app`).

## Content rules

Product statuses must stay factual: nothing is marked as released until it is on general release.
The footer says so. Analytics that set cookies (GA4, Clarity) load only after the visitor allows them, and `/privacy/` is
generated from the same settings, so it always lists what is switched on. Add any new tool to both.

Screenshots are real captures from the games and app. The page structure takes cues from studio and
portfolio sites such as baptistebouault.com; all copy, art and code here are original.
