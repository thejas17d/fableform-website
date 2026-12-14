# Deployment

```
GitHub (thejas17d/fableform-website)
  └─ push / PR ──> GitHub Actions "CI/CD"
                     quality: build → SEO checks → Lighthouse mobile + desktop
                       ├─ PR:   Vercel preview deployment
                       └─ main: Vercel production deployment   (primary, indexed)
                   Render watches main and deploys once the checks pass (mirror, noindex)
```

Nothing reaches production unless the quality job passes. Vercel's own Git auto-deploy is turned off in
`vercel.json` (`git.deploymentEnabled: false`) so that GitHub Actions is the only path to production.

## Status (14 Dec 2026)

| Host | URL | Deploys |
|---|---|---|
| Vercel (primary, indexed) | https://fableform-website.vercel.app | GitHub Actions, after checks pass (secrets set) |
| Render (mirror, noindex) | https://fableform-website.onrender.com | Blueprint `fableform-website`, auto after checks pass |

## 1. Vercel (primary)

One-time setup, from this folder:

```bash
npx vercel login                    # opens the browser
npx vercel link --yes --project fableform-website
npx vercel deploy --prod            # first production deploy
```

`vercel link` writes `.vercel/project.json` (git-ignored) containing `orgId` and `projectId`.

Then connect CI. In the Vercel dashboard, create a token (Account Settings → Tokens; scope it to this team
and give it an expiry), and add three repository secrets on GitHub (Settings → Secrets and variables → Actions):

| Secret | Value |
|---|---|
| `VERCEL_TOKEN` | the token |
| `VERCEL_ORG_ID` | `orgId` from `.vercel/project.json` |
| `VERCEL_PROJECT_ID` | `projectId` from `.vercel/project.json` |

or with the GitHub CLI:

```bash
gh secret set VERCEL_TOKEN      -R thejas17d/fableform-website
gh secret set VERCEL_ORG_ID     -R thejas17d/fableform-website --body "<orgId>"
gh secret set VERCEL_PROJECT_ID -R thejas17d/fableform-website --body "<projectId>"
```

From then on, every push to `main` that passes the checks deploys to production, and every PR gets a preview URL
in the job summary.

## 2. Render (mirror)

1. Render dashboard → **New → Blueprint** → connect GitHub → pick `thejas17d/fableform-website`.
2. Render reads `render.yaml` and creates the static site `fableform-website`. Apply.
3. It builds with `npm ci && node scripts/build.mjs` and serves `dist/`. Later deploys happen automatically after the GitHub
   checks on `main` pass (`autoDeployTrigger: checksPass`).

The mirror sends `X-Robots-Tag: noindex` and its pages' canonical tags point to the Vercel URL, so Google
indexes one copy only. If Render should ever become the primary host, remove that header and set `SITE_URL`
to the Render URL.

## 3. After the first deploy

- Check that `SITE_URL` (in `render.yaml`, and the fallback in `src/site.mjs`) matches the real Vercel production URL.
  If Vercel gave the project a different domain, update both and push.
- Google Search Console: add the property, verify it (DNS for a custom domain; for `*.vercel.app` use the
  HTML-tag method: add the `<meta name="google-site-verification">` tag to the head in `src/pages.mjs`), then submit
  `/sitemap.xml`.
- Bing Webmaster Tools: import from Search Console.
- Run PageSpeed Insights on the live URL (https://pagespeed.web.dev/) for real-network numbers. Field data
  (CrUX) appears once the site has enough visitors.

## Custom domain (when you have one)

1. Vercel → Project → Settings → Domains → add `fableform.com` (or similar) and set the DNS records Vercel shows.
2. Vercel → Project → Settings → Environment Variables: `SITE_URL=https://<your-domain>` (Production).
3. Set the same value in `render.yaml` (`SITE_URL`) and in the fallback in `src/site.mjs`; push.
4. Add the domain to Search Console and resubmit the sitemap.

## Rollback

- Vercel: Deployments → pick the previous good deployment → **Promote to Production** (instant).
- Render: Deploys → previous deploy → **Rollback**.
- Or `git revert` the bad commit and push; the pipeline redeploys both.
