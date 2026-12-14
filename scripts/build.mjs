// Static site build (Node >= 20). Needs `npm ci` first: esbuild bundles the scripts, three.js included.
//   node scripts/build.mjs   ->   dist/
import { readFile, writeFile, mkdir, rm, cp } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { site, products } from '../src/site.mjs';
import { layout, home, workIndex, productPage, privacy, notFound } from '../src/pages.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'dist');

const minifyCss = (css) =>
  css
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\s+/g, ' ')
    .replace(/\s*([{}:;,>~+])\s*/g, '$1')
    .replace(/;}/g, '}')
    .replace(/\(\s+/g, '(')
    .replace(/\s+\)/g, ')')
    // keep the space in calc/clamp math and in selectors like "a :hover" (none used) — restore "+ " in math
    .trim();

// Line-based HTML minify: safe because no page uses <pre> or whitespace-sensitive blocks.
const minifyHtml = (html) =>
  html
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .join('\n');

async function write(rel, data) {
  const file = join(out, rel);
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, data);
}

const t0 = Date.now();
await rm(out, { recursive: true, force: true });
await cp(join(root, 'public'), out, { recursive: true });

let css = minifyCss(await readFile(join(root, 'src/styles.css'), 'utf8'));
// clamp()/calc() need spaces around + and -; the minifier above only strips around "+" so put them back.
css = css.replace(/(\d|\))\+(\d|var|\()/g, '$1 + $2');

// Scripts: main.js (small, deferred on every page) and hero-worker.js (the three.js scene, a Web Worker main.js starts when idle).
const bundle = async (entry, format) => {
  const r = await build({ entryPoints: [join(root, entry)], bundle: true, minify: true, format, target: 'es2020', write: false, legalComments: 'none' });
  return r.outputFiles[0].text;
};
const hashed = (name, text) => `${name}.${createHash('sha256').update(text).digest('hex').slice(0, 10)}.js`;
const heroJs = await bundle('src/hero-worker.js', 'iife');
const heroFile = hashed('hero', heroJs);
await write(`assets/${heroFile}`, heroJs);
const js = await bundle('src/main.js', 'iife');
const jsFile = hashed('main', js);
await write(`assets/${jsFile}`, js);

const pages = [home(), workIndex(), ...products.map(productPage), privacy(), notFound()];
for (const p of pages) {
  await write(p.file, minifyHtml(layout({ ...p, css, jsFile })).replace('%HERO%', heroFile));
}

const today = new Date().toISOString().slice(0, 10);
const indexable = pages.filter((p) => !p.noindex);
await write(
  'sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${indexable.map((p) => `<url><loc>${site.url}${p.path}</loc><lastmod>${today}</lastmod></url>`).join('\n')}
</urlset>
`
);
await write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${site.url}/sitemap.xml\n`);

const kb = (Buffer.byteLength(css) / 1024).toFixed(1);
const jsKb = (t) => (Buffer.byteLength(t) / 1024).toFixed(1);
console.log(`Built ${pages.length} pages for ${site.url} in ${Date.now() - t0} ms (inline CSS ${kb} KB, ${jsFile} ${jsKb(js)} KB, ${heroFile} ${jsKb(heroJs)} KB).`);
