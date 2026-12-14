# Analytics, tracking and search tools

Everything is switched on from one place: `analytics` in `src/site.mjs`. An empty ID means that tool is off.
The IDs are public (they appear in the page source), so they are not secrets.

| Tool | What it gives us | Cookies | Loads |
|---|---|---|---|
| **Google Tag Manager** (`gtm`) | One place to manage tags; loads GA4, and anything added later without a site deploy | via the tags | after the visitor allows analytics |
| **Google Analytics 4** (inside GTM; `ga4` only fills the import file) | Visitors, sources, pages, countries, devices, the site events below, funnels, retention | `_ga`, `_ga_*` | after “Allow” |
| **Microsoft Clarity** (`clarity`) | Heatmaps (click, scroll, area), session replays, rage/dead clicks, quick-backs | `_clck`, `_clsk` | after “Allow” |
| **Vercel Web Analytics** (`vercelWebAnalytics`) | A count of every visit, including people who say no: pages, referrers, countries, devices | none | always, on the production host only |
| **Vercel Speed Insights** (`vercelSpeedInsights`) | Real-user Core Web Vitals (LCP, INP, CLS) per page and device | none | always, on the production host only |
| **Google Search Console** (`googleVerification`) | Search queries, impressions, clicks, position, indexing and Core Web Vitals from Chrome users | none | meta tag on the home page |
| **Bing Webmaster Tools** (`bingVerification`, optional) | The same for Bing, plus Copilot/Bing AI citations | none | meta tag on the home page |

How it works on the page (`src/main.js`, “Analytics”):

- Nothing loads on other hosts: localhost, CI (so Lighthouse scores are unaffected) and the Render mirror never send data.
- Google Consent Mode v2 starts with everything denied. A small card asks “Can we measure your visit?”.
  **Allow** grants `analytics_storage` (ads signals stay denied), loads GTM and Clarity, and tells Clarity
  through its consent API. **No thanks** loads nothing. The answer is remembered; “Cookie settings” in the
  footer reopens the card, and withdrawing deletes the GA and Clarity cookies.
- Returning visitors who allowed it get GTM and Clarity after the page has loaded and gone idle, so the
  page itself is never slowed down.

## Events the site sends

Each goes to the `dataLayer` (GTM forwards it to GA4) and to Clarity as a custom event.

| Event | When | Parameters |
|---|---|---|
| `generate_lead` | Any e-mail link is clicked | `method` (email), `location` |
| `copy_email` | The Copy button next to the e-mail | `location` |
| `cta_click` | A button-style link inside the site (Start a project, What we do…) | `label`, `location`, `link_url` |
| `select_content` | A link to a project page | `content_type` (project), `content_id` (slug), `label`, `location` |
| `external_link` | A link out: download build, GitHub, policies | `label`, `location`, `link_url` |
| `section_view` | A home section reaches the middle of the screen (once each) | `section` (about, services, process, work, log, contact…) |
| `view_screenshot` | A screenshot is opened in the lightbox | `index`, `label`, `product` |
| `motion_toggle` | Motion switched off or on | `state` |
| `hero_3d` | How the 3D hero ended up | `result`: live, poster_no_gpu, poster_unsupported, poster_save_data |
| `scroll_depth` | 25 / 50 / 75 % scrolled (GTM trigger; GA4 itself adds 90 %) | `percent_scrolled` |

Every hit also carries `page_type` (home, work, product, privacy, not_found) and `product` (on project pages).
`location` is the section the click happened in, or header/footer.

## Setting it up (one time)

### 1. Google Analytics 4
1. https://analytics.google.com → Admin → **Create property**: name “Fableform Labs website”, time zone India, currency INR.
2. Business details, then **Web** data stream: URL `fableform-website.vercel.app`, name “Website”.
   Keep **Enhanced measurement** on (page views, 90 % scroll, outbound clicks, file downloads).
3. Copy the **Measurement ID** (`G-…`).
4. Admin → Data collection and modification → **Data retention** → events: **14 months**.
5. Admin → Custom definitions → **Create custom dimension** (scope Event) for each parameter you want in
   reports: `page_type`, `section`, `location`, `label`, `product`, `content_id`, `result`, `state`, `method`.
   (Events arrive without this; the dimensions make the parameters show up in reports and explorations.)
6. Admin → Events → mark `generate_lead` (and `external_link` if download clicks matter) as **key events**.

### 2. Google Tag Manager
1. https://tagmanager.google.com → **Create account**: account “Fableform Labs”, country India,
   container `fableform-website.vercel.app`, target **Web**. Copy the container ID (`GTM-…`).
   Skip the install snippet; the site loads GTM itself.
2. Put the GA4 ID in `analytics.ga4` and run `npm run gtm`, which writes `docs/gtm-container.json`.
   (Or import with the placeholder and edit the variable **GA4 Measurement ID** afterwards.)
3. Admin → **Import container** → choose that file → workspace **Default** → **Merge**, “Rename conflicting tags”.
   It adds: *GA4 - Google tag* (every page), *GA4 - Site events*, *GA4 - Scroll depth*, their triggers and variables.
4. **Preview** with `https://fableform-website.vercel.app/` (allow analytics in the card) and check the tags fire,
   then **Submit** → Publish.

If the import is ever refused, create the same by hand: a Google tag with the GA4 ID on *Initialization - All Pages*;
a GA4 Event tag with event name `{{Event}}`, the parameters from the table above as Data Layer Variables, fired by a
Custom Event trigger matching the regex `^(generate_lead|copy_email|cta_click|select_content|external_link|section_view|view_screenshot|motion_toggle|hero_3d)$`.

### 3. Microsoft Clarity
1. https://clarity.microsoft.com → **New project**: name “Fableform Labs website”, URL the site.
2. Choose “Install manually” only to read the **Project ID** (Settings → Overview); the site loads Clarity itself.
3. Settings → Masking: **Balanced** (default) is fine; the site has no forms.
4. Settings → Setup → **Google Analytics integration** → connect the GA4 property (adds Clarity replay links to GA4).

### 4. Google Search Console
1. https://search.google.com/search-console → Add property → **URL prefix** → `https://fableform-website.vercel.app/`.
2. Method **HTML tag**: copy only the `content="…"` value into `analytics.googleVerification`, deploy, then click **Verify**.
   (Once GTM/GA4 are live, the Google Analytics or Tag Manager methods also work.)
3. **Sitemaps** → submit `sitemap.xml`.
4. In GA4: Admin → Product links → **Search Console links** → link this property.

### 5. Bing Webmaster Tools (optional, two minutes)
https://www.bing.com/webmasters → **Import from Google Search Console**. No code change needed.

### 6. Vercel
Project → **Analytics** → Enable (then set `vercelWebAnalytics: true`), and **Speed Insights** → Enable.
Both are free on the Hobby plan within its monthly limits.

## Moving to the .com domain later

1. Vercel → Project → Settings → **Domains** → add `example.com` and `www.example.com`, set the DNS records it
   shows at the registrar, and make one redirect to the other.
2. Set `SITE_URL=https://example.com` in Vercel (Settings → Environment Variables → Production) and redeploy.
   Canonicals, sitemap, share cards, structured data and the analytics host check all follow it.
3. Point the old address at the new one: in Vercel Domains, edit `fableform-website.vercel.app` to redirect
   (308) to the new domain.
4. Search Console: add a **Domain** property for `example.com` (DNS TXT record), submit the sitemap again,
   and use **Settings → Change of address** on the old vercel.app property.
5. GA4: Admin → Data streams → edit the stream URL. Clarity: Settings → edit the site URL. GTM needs no change.
6. Add the new domain in Bing Webmaster Tools (import again from Search Console).
