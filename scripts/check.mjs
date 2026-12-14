// SEO and integrity checks on dist/. Fails (exit 1) on any problem. Run after the build.
//   node scripts/check.mjs
import { readFile, readdir, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, dirname, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const errors = [];
const fail = (file, msg) => errors.push(`${file}: ${msg}`);

async function walk(dir) {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...(await walk(p)));
    else out.push(p);
  }
  return out;
}

const all = await walk(dist);
const htmlFiles = all.filter((f) => f.endsWith('.html'));
const titles = new Map();
const descs = new Map();
const BUDGET_HTML = 60 * 1024; // per page, uncompressed, CSS included

const resolves = (href) => {
  const path = decodeURI(href.split('#')[0].split('?')[0]);
  if (!path) return true;
  const target = join(dist, path);
  if (path.endsWith('/')) return existsSync(join(target, 'index.html'));
  return existsSync(target);
};

for (const file of htmlFiles) {
  const rel = relative(dist, file).split(sep).join('/');
  const html = await readFile(file, 'utf8');
  const is404 = rel === '404.html';

  if ((await stat(file)).size > BUDGET_HTML) fail(rel, `HTML is over the ${BUDGET_HTML / 1024} KB budget`);
  if (!/<html lang="[a-z-]+"/.test(html)) fail(rel, 'missing <html lang>');
  if (!/<meta name="viewport"/.test(html)) fail(rel, 'missing viewport meta');

  const title = html.match(/<title>([^<]*)<\/title>/)?.[1];
  if (!title) fail(rel, 'missing <title>');
  else {
    if (title.length > 65) fail(rel, `title is ${title.length} chars (max 65): "${title}"`);
    if (titles.has(title)) fail(rel, `duplicate title with ${titles.get(title)}`);
    titles.set(title, rel);
  }

  const desc = html.match(/<meta name="description" content="([^"]*)"/)?.[1];
  if (!desc) fail(rel, 'missing meta description');
  else {
    const len = desc.replace(/&[a-z#0-9]+;/g, 'x').length;
    if (len < 70 || len > 165) fail(rel, `description is ${len} chars (want 70-165)`);
    if (descs.has(desc)) fail(rel, `duplicate description with ${descs.get(desc)}`);
    descs.set(desc, rel);
  }

  if (!is404) {
    if (!/<link rel="canonical" href="https:\/\/[^"]+"/.test(html)) fail(rel, 'missing absolute canonical');
    if (!/<meta property="og:image" content="https:\/\/[^"]+"/.test(html)) fail(rel, 'missing absolute og:image');
  }
  const og = html.match(/<meta property="og:image" content="https:\/\/[^/"]+(\/[^"]+)"/)?.[1];
  if (og && !resolves(og)) fail(rel, `og:image file not found: ${og}`);
  for (const m of html.matchAll(/\b(?:srcset|imagesrcset)="([^"]+)"/g)) {
    for (const part of m[1].split(',')) {
      const u = part.trim().split(/\s+/)[0];
      if (u.startsWith('/') && !resolves(u)) fail(rel, `srcset file not found: ${u}`);
    }
  }
  if (/%HERO%/.test(html)) fail(rel, 'unreplaced %HERO% placeholder');

  const h1s = html.match(/<h1[\s>]/g) || [];
  if (h1s.length !== 1) fail(rel, `has ${h1s.length} <h1> (want 1)`);

  for (const img of html.match(/<img\b[^>]*>/g) || []) {
    if (!/\balt="/.test(img)) fail(rel, `img without alt: ${img}`);
    if (!/\bwidth="\d+"/.test(img) || !/\bheight="\d+"/.test(img)) fail(rel, `img without width/height (CLS): ${img}`);
    const src = img.match(/src="([^"]+)"/)?.[1];
    if (src?.startsWith('/') && !resolves(src)) fail(rel, `img src not found: ${src}`);
  }

  for (const m of html.matchAll(/\b(?:href|src)="(\/[^"]*)"/g)) {
    if (!resolves(m[1])) fail(rel, `broken internal link: ${m[1]}`);
  }

  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try { JSON.parse(m[1]); } catch (e) { fail(rel, `invalid JSON-LD: ${e.message}`); }
  }

  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
  const dup = ids.find((id, i) => ids.indexOf(id) !== i);
  if (dup) fail(rel, `duplicate id "${dup}"`);
}

// sitemap + robots
const sitemap = await readFile(join(dist, 'sitemap.xml'), 'utf8');
const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
if (locs.length !== htmlFiles.length - 1) fail('sitemap.xml', `${locs.length} URLs but ${htmlFiles.length - 1} indexable pages`);
const robots = await readFile(join(dist, 'robots.txt'), 'utf8');
if (!/Sitemap: https:\/\//.test(robots)) fail('robots.txt', 'missing absolute Sitemap line');
for (const f of ['favicon.ico', 'favicon.svg', 'apple-touch-icon.png', 'site.webmanifest', 'og/default.jpg', 'fonts/archivo.woff2']) {
  if (!existsSync(join(dist, f))) fail(f, 'missing');
}

if (errors.length) {
  console.error(`✗ ${errors.length} problem(s):\n  ` + errors.join('\n  '));
  process.exit(1);
}
console.log(`✓ ${htmlFiles.length} pages pass SEO and link checks; sitemap has ${locs.length} URLs.`);
