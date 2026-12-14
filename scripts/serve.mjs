// Tiny static server for previewing dist/ locally, with the same URL rules as the hosts
// (directory -> index.html, unknown path -> 404.html with status 404, gzip on).
//   node scripts/serve.mjs [port]
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
import { join, extname, dirname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const port = Number(process.argv[2] || process.env.PORT || 4173);
const types = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json',
  '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.woff2': 'font/woff2',
  '.ico': 'image/x-icon', '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8',
};

async function resolve(urlPath) {
  let p = normalize(join(dist, decodeURIComponent(urlPath.split('?')[0])));
  if (!p.startsWith(dist)) return null;
  try {
    const s = await stat(p);
    if (s.isDirectory()) p = join(p, 'index.html');
    await stat(p);
    return p;
  } catch { return null; }
}

createServer(async (req, res) => {
  // Match the hosts: /work -> /work/
  if (!extname(req.url.split('?')[0]) && !req.url.split('?')[0].endsWith('/')) {
    res.writeHead(308, { Location: req.url.replace(/(\?|$)/, '/$1') });
    return res.end();
  }
  let file = await resolve(req.url);
  let status = 200;
  if (!file) { file = join(dist, '404.html'); status = 404; }
  let body = await readFile(file);
  const type = types[extname(file)] || 'application/octet-stream';
  const headers = { 'Content-Type': type, 'Cache-Control': req.url.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : 'no-cache' };
  if (/text|javascript|json|xml|svg/.test(type) && /gzip/.test(req.headers['accept-encoding'] || '')) {
    body = gzipSync(body);
    headers['Content-Encoding'] = 'gzip';
  }
  res.writeHead(status, headers);
  res.end(body);
}).listen(port, () => console.log(`Serving dist/ on http://localhost:${port}`));
