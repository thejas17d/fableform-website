// Renders the home page's 3D scene to still posters in public/images/hero/ (shown before the scene loads,
// and instead of it where WebGL would run in software). Run after changing src/hero-worker.js:
//   node scripts/build.mjs && node tools/make_poster.mjs && node scripts/build.mjs
// Needs Chrome or Chromium; set CHROME=/path/to/chrome if it is not found.
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const out = join(root, 'public/images/hero');
const chromePath = process.env.CHROME || [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
].find(existsSync);
if (!chromePath) throw new Error('Chrome not found: set CHROME');

const types = { '.html': 'text/html', '.js': 'text/javascript', '.webp': 'image/webp', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };
const srv = createServer(async (req, res) => {
  const p = decodeURIComponent(req.url.split('?')[0]);
  const f = join(dist, p.endsWith('/') ? p + 'index.html' : p);
  if (!existsSync(f)) return res.writeHead(404).end();
  res.writeHead(200, { 'content-type': types[extname(f)] || 'application/octet-stream' }).end(await readFile(f));
});
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const url = `http://127.0.0.1:${srv.address().port}/?force3d`;

const port = 9400 + Math.floor(Math.random() * 400);
const chrome = spawn(chromePath, ['--headless=new', `--remote-debugging-port=${port}`, '--no-first-run', '--enable-unsafe-swiftshader',
  '--use-angle=swiftshader', '--hide-scrollbars', `--user-data-dir=${join(tmpdir(), `ff-poster-${port}`)}`, 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let targets;
for (let i = 0; i < 60 && !targets; i++) { try { targets = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); } catch { await sleep(250); } }
const ws = new WebSocket(targets.find((t) => t.type === 'page').webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let id = 0; const pending = new Map();
ws.onmessage = (m) => { const d = JSON.parse(m.data); if (pending.has(d.id)) { pending.get(d.id)(d); pending.delete(d.id); } };
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const hide = `const s=document.createElement('style');s.textContent='.site-header,.hero .wrap,.measure,.hero-poster,.ticker{visibility:hidden!important}.hero::after{display:none!important}';document.head.append(s)`;

await mkdir(out, { recursive: true });
// [file, css width, css height, device scale]
for (const [file, w, h, dpr, mobile] of [
  ['poster-1600.webp', 1600, 900, 1, false],
  ['poster-800.webp', 800, 450, 1, false],
  ['poster-m-780.webp', 390, 844, 2, true],
  ['poster-m-390.webp', 390, 844, 1, true],
]) {
  await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: dpr, mobile });
  await send('Page.navigate', { url });
  let live = false;
  for (let i = 0; i < 60 && !live; i++) {
    await sleep(250);
    live = (await send('Runtime.evaluate', { expression: `!!document.querySelector('.hero-3d.is-live')`, returnByValue: true })).result.result.value;
  }
  if (!live) throw new Error('3D scene did not start');
  await send('Runtime.evaluate', { expression: hide });
  await sleep(2500); // let the canvas fade in and the rain settle
  const shot = await send('Page.captureScreenshot', { format: 'webp', quality: 70, clip: { x: 0, y: 0, width: w, height: h, scale: 1 } });
  await writeFile(join(out, file), Buffer.from(shot.result.data, 'base64'));
  console.log('wrote', file);
}
ws.close(); chrome.kill(); srv.close();
