// Prints a Markdown table of Lighthouse results (median run per URL) from .lighthouseci/.
//   node scripts/lh-summary.mjs
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const base = join(dirname(fileURLToPath(import.meta.url)), '..', '.lighthouseci');
const pct = (x) => Math.round(x * 100);

for (const ff of ['mobile', 'desktop']) {
  const dir = join(base, ff);
  if (!existsSync(dir)) continue;
  const rows = {};
  for (const f of readdirSync(dir).filter((f) => f.endsWith('.json') && f.startsWith('localhost'))) {
    const r = JSON.parse(readFileSync(join(dir, f), 'utf8'));
    const path = new URL(r.finalDisplayedUrl || r.finalUrl).pathname;
    const c = r.categories, a = r.audits;
    (rows[path] ||= []).push({
      perf: c.performance.score, a11y: c.accessibility.score, bp: c['best-practices'].score, seo: c.seo.score,
      lcp: a['largest-contentful-paint'].numericValue, cls: a['cumulative-layout-shift'].numericValue,
      tbt: a['total-blocking-time'].numericValue,
    });
  }
  console.log(`\n### Lighthouse — ${ff}\n\n| Page | Perf | A11y | Best practices | SEO | LCP | CLS | TBT |\n|---|---|---|---|---|---|---|---|`);
  for (const [path, runs] of Object.entries(rows)) {
    runs.sort((x, y) => x.perf - y.perf);
    const m = runs[Math.floor(runs.length / 2)];
    console.log(`| \`${path}\` | ${pct(m.perf)} | ${pct(m.a11y)} | ${pct(m.bp)} | ${pct(m.seo)} | ${(m.lcp / 1000).toFixed(2)} s | ${m.cls.toFixed(3)} | ${Math.round(m.tbt)} ms |`);
  }
}
