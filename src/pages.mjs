// Page templates. Each returns { path, html-body parts } that scripts/build.mjs wraps in the layout.
import { site, products, rules, log } from './site.mjs';
import { heroScene, ruleSvg, markSvg, logoSvg } from './svg.mjs';

export const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const abs = (p) => site.url + p;
const ext = (href, text) => `<a href="${esc(href)}" rel="noopener">${esc(text)}</a>`;

const org = {
  '@type': 'Organization',
  '@id': `${site.url}/#org`,
  name: site.name,
  url: `${site.url}/`,
  logo: `${site.url}/icon-512.png`,
  email: site.email,
  sameAs: [site.github],
  description: site.description,
};

// ---------- Layout ----------
export function layout({ path, title, description, ogImage, body, jsonld = [], navCurrent, css, jsFile, noindex = false }) {
  const url = abs(path);
  const ld = jsonld.length
    ? `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': jsonld }).replace(/</g, '\\u003c')}</script>`
    : '';
  const nav = [
    ['/work/', 'Work', 'work'],
    ['/#rules', 'How we build', 'rules'],
    ['/#log', 'Studio log', 'log'],
    ['/#contact', 'Contact', 'contact'],
  ]
    .map(([h, t, k]) => `<li><a href="${h}"${navCurrent === k ? ' aria-current="page"' : ''}>${t}</a></li>`)
    .join('');
  return `<!doctype html>
<html lang="${site.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
${noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url}">\n<meta name="robots" content="index, follow, max-image-preview:large">`}
<meta name="theme-color" content="${site.themeColor}">
<meta name="color-scheme" content="light">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${site.name}">
<meta property="og:locale" content="${site.locale}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${abs(ogImage)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${abs(ogImage)}">
<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<style>${css}</style>
<script src="/assets/${jsFile}" defer></script>
${ld}
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="site-header">
<div class="wrap">
<a class="brand" href="/" aria-label="${site.name}, home">${logoSvg()}<span>${site.name}</span></a>
<nav class="nav" aria-label="Main"><ul>${nav}</ul></nav>
<button class="motion-toggle" type="button" aria-pressed="false">Turn off animation</button>
</div>
</header>
<main id="main">
${body}
</main>
<footer class="site-footer">
<div class="wrap">
<div>
<p class="foot-note">${site.name} is an independent studio making offline-first apps and games. Products marked in development or testing are not yet on general release.</p>
<p class="foot-note">© ${new Date().getFullYear()} ${site.name}</p>
</div>
<ul class="foot-links">
<li><a href="/work/">Work</a></li>
<li><a href="/privacy/">Privacy</a></li>
<li><a href="mailto:${site.email}">${site.email}</a></li>
<li>${ext(site.github, 'GitHub')}</li>
</ul>
</div>
</footer>
</body>
</html>`;
}

// ---------- Shared pieces ----------
const card = (p, headingLevel = 'h3') => `
<li class="reveal">
<article class="card" style="--card-c:${p.color}">
<div class="card-top">${markSvg(p.slug, 64)}<span class="card-no">No. ${p.no}</span></div>
<${headingLevel}><a href="/work/${p.slug}/">${esc(p.name)}</a></${headingLevel}>
<p>${esc(p.line)}</p>
<div class="card-meta"><span class="chip chip-status" data-stage="${p.stage}">${esc(p.status)}</span><span class="chip">${esc(p.kind)} · ${esc(p.platform)}</span></div>
</article>
</li>`;

const contact = () => `
<section class="section section-dark contact lazy-section" id="contact" aria-labelledby="contact-h">
<div class="wrap reveal">
<p class="eyebrow">Contact</p>
<h2 id="contact-h">Let’s talk.</h2>
<p class="hero-lede" style="margin-bottom:0">Questions, bug reports, press or a project in mind: write to us. We read everything and reply within a few days.</p>
<div class="contact-row">
<a class="email-link" href="mailto:${site.email}">${site.email}</a>
<button class="copy-btn" type="button" data-copy="${site.email}" hidden>Copy address</button>
</div>
<ul class="contact-links"><li>${ext(site.github, 'GitHub')}</li><li><a href="/work/">All our work</a></li></ul>
</div>
</section>`;

// ---------- Home ----------
const demoStates = [
  { c: 'Textured wood, good light', v: '142.3 cm', e: '0.4 cm', b: 'Good', l: 'good', n: 'Plenty of detail to track. The error is small, and shown anyway.' },
  { c: 'Painted wall, indoor light', v: '142 cm', e: '1 cm', b: 'Good', l: 'good', n: 'Still reliable. The ± widens a little as the surface gets plainer.' },
  { c: 'Plain wall, dim light', v: '142 cm', e: '3 cm', b: 'Fair', l: 'fair', n: 'Usable for planning. For a cut, check with a tape measure.' },
  { c: 'Glossy floor, low light', v: '140 cm', e: '7 cm', b: 'Rough', l: 'rough', n: 'A rough estimate, and the app says so in plain words.' },
  { c: 'Glass, in the dark', v: '—', e: '', b: 'Out of range', l: 'none', n: 'Not enough detail to measure. The app says so instead of inventing a number.' },
];

export function home() {
  const start = demoStates[1];
  const body = `
<section class="hero" aria-labelledby="hero-h">
${heroScene()}
<div class="wrap">
<p class="eyebrow">${site.name} · Independent studio, India</p>
<h1 id="hero-h">Small apps and games that keep their promises.</h1>
<p class="hero-lede">We make offline-first Android apps and games. They work without an account, keep your data on your phone, and tell you how far to trust every number they show.</p>
<div class="cta-row">
<a class="btn btn-solid" href="/work/">See the six projects</a>
<a class="btn btn-ghost" href="#contact">Write to us</a>
</div>
</div>
</section>

<section class="section lazy-section" id="rules" aria-labelledby="rules-h">
<div class="wrap">
<div class="section-head reveal">
<p class="eyebrow">How we build</p>
<h2 id="rules-h">Four rules every product follows.</h2>
<p>They are design constraints rather than slogans. When a feature can’t follow them, we leave the feature out.</p>
</div>
<ol class="rules">
${rules
  .map(
    (r, i) => `<li class="rule reveal">${ruleSvg(r.art)}<div><span class="rule-num">Rule ${i + 1} of ${rules.length}</span><h3>${esc(r.title)}</h3><p>${esc(r.body)}</p></div></li>`
  )
  .join('\n')}
</ol>
</div>
</section>

<section class="section section-alt lazy-section" id="proof" aria-labelledby="proof-h">
<div class="wrap proof">
<div class="reveal">
<p class="eyebrow">The proof</p>
<h2 id="proof-h" class="proof-h">An honest number, in practice.</h2>
<p>This is how SpaceView, our camera measuring app, reports a length. Move the slider to make the conditions worse. The reading stays the same, but its <strong>±</strong> grows, the badge changes, and at the end the app declines to guess.</p>
<p>Most measuring apps show “142 cm” in all five cases. We think that is the bug.</p>
<p><a href="/work/spaceview/">More about SpaceView</a></p>
</div>
<div class="demo reveal" data-demo='${esc(JSON.stringify(demoStates))}'>
<div class="demo-screen" aria-live="polite">
<span class="demo-label">Length · <span class="demo-cond">${esc(start.c)}</span></span>
<span class="demo-value">${start.v}<small>± ${start.e}</small></span>
<span class="demo-badge" data-level="${start.l}">${start.b}</span>
<p class="demo-note">${esc(start.n)}</p>
</div>
<div class="demo-controls">
<label for="cond">Surface and light</label>
<input id="cond" type="range" min="0" max="${demoStates.length - 1}" step="1" value="1" aria-valuetext="${esc(start.c)}">
<div class="demo-scale" aria-hidden="true"><span>Ideal</span><span>Hopeless</span></div>
</div>
</div>
</div>
</section>

<section class="section lazy-section" id="work" aria-labelledby="work-h">
<div class="wrap">
<div class="section-head reveal">
<p class="eyebrow">Work</p>
<h2 id="work-h">Six projects, one set of rules.</h2>
<p>Three Android apps, three games. Each card shows where the project stands today.</p>
</div>
<ul class="cards">
${products.map((p) => card(p)).join('')}
</ul>
</div>
</section>

<section class="section section-alt lazy-section" id="log" aria-labelledby="log-h">
<div class="wrap">
<div class="section-head reveal">
<p class="eyebrow">Studio log</p>
<h2 id="log-h">What happened, and when.</h2>
</div>
<ol class="log">
${log.map((l) => `<li class="reveal"><time datetime="${l.date}">${l.label}</time><p>${esc(l.text)}</p></li>`).join('\n')}
</ol>
</div>
</section>
${contact()}`;
  return {
    path: '/',
    file: 'index.html',
    title: `${site.name} — ${site.tagline}`,
    description: site.description,
    ogImage: '/og/default.png',
    body,
    jsonld: [
      org,
      { '@type': 'WebSite', '@id': `${site.url}/#site`, url: `${site.url}/`, name: site.name, publisher: { '@id': `${site.url}/#org` }, inLanguage: 'en' },
    ],
  };
}

// ---------- Work index ----------
export function workIndex() {
  const body = `
<section class="page-head">
<div class="wrap">
<nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li aria-current="page">Work</li></ol></nav>
<p class="eyebrow" style="margin-top:1.5rem">Work</p>
<h1>Apps and games by ${site.name}</h1>
<p>Three offline Android apps and three games, each built to the same four rules. Every project page says honestly where it stands.</p>
</div>
</section>
<section class="section">
<div class="wrap">
<ul class="cards">
${products.map((p) => card(p, 'h2')).join('')}
</ul>
</div>
</section>
${contact()}`;
  return {
    path: '/work/',
    file: 'work/index.html',
    title: `Apps and games — ${site.name}`,
    description:
      'SpaceView, Gridlark, Tashlark, Formlark, The Ascent and Hollow Hours: offline-first Android apps and games from Fableform Labs, with their current status.',
    ogImage: '/og/default.png',
    navCurrent: 'work',
    body,
    jsonld: [
      org,
      {
        '@type': 'CollectionPage',
        name: `Apps and games by ${site.name}`,
        url: abs('/work/'),
        hasPart: products.map((p) => ({ '@type': 'SoftwareApplication', name: p.name, url: abs(`/work/${p.slug}/`) })),
      },
      breadcrumbs([['Home', '/'], ['Work', '/work/']]),
    ],
  };
}

function breadcrumbs(items) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map(([name, p], i) => ({ '@type': 'ListItem', position: i + 1, name, item: abs(p) })),
  };
}

// ---------- Product pages ----------
export function productPage(p, i) {
  const prev = products[(i - 1 + products.length) % products.length];
  const next = products[(i + 1) % products.length];
  const media = p.image
    ? `<figure class="shot" style="margin:0"><img src="${p.image.src}" width="${p.image.w}" height="${p.image.h}" alt="${esc(p.image.alt)}" loading="lazy" decoding="async"></figure>`
    : '';
  const links = p.links?.length
    ? `<ul class="ext-links">${p.links.map(([t, h]) => `<li>${ext(h, t)} ↗</li>`).join('')}</ul>`
    : '';
  const body = `
<section class="p-hero" style="--card-c:${p.color}">
<div class="wrap">
<nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li><a href="/work/">Work</a></li><li aria-current="page">${esc(p.name)}</li></ol></nav>
<div style="--card-c:${p.color}">${markSvg(p.slug, 88)}</div>
<div>
<p class="eyebrow">No. ${p.no} · ${esc(p.kind)} for ${esc(p.platform)} · ${esc(p.status)}</p>
<h1>${esc(p.name)}</h1>
<p class="lede">${esc(p.line)}</p>
</div>
</div>
</section>
<section class="section" style="--card-c:${p.color}">
<div class="wrap">
<div class="p-body${media ? ' has-media' : ''}">
<div>
<p class="p-summary">${esc(p.summary)}</p>
<div class="p-sections">
${p.sections
  .map((s) => `<div class="reveal"><h2>${esc(s.h)}</h2><ul class="ticks">${s.items.map((it) => `<li>${esc(it)}</li>`).join('')}</ul></div>`)
  .join('\n')}
</div>
</div>
<aside class="aside" aria-label="${esc(p.name)} at a glance">
${media}
<dl class="facts">${p.facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
${links}
</aside>
</div>
<nav class="next-prev" aria-label="More projects" style="margin-top:4rem">
<a href="/work/${prev.slug}/"><span>← Previous</span><strong>${esc(prev.name)}</strong></a>
<a href="/work/${next.slug}/" style="text-align:right"><span>Next →</span><strong>${esc(next.name)}</strong></a>
</nav>
</div>
</section>
${contact()}`;
  const app = {
    '@type': 'SoftwareApplication',
    name: p.name,
    url: abs(`/work/${p.slug}/`),
    description: p.summary,
    applicationCategory: p.category,
    operatingSystem: p.platform.includes('Windows') ? 'Android, Windows' : 'Android',
    author: { '@id': `${site.url}/#org` },
    publisher: { '@id': `${site.url}/#org` },
    image: abs(`/og/${p.slug}.png`),
  };
  if (p.genre) app.genre = p.genre;
  return {
    path: `/work/${p.slug}/`,
    file: `work/${p.slug}/index.html`,
    title: `${p.seoTitle} | ${site.shortName}`,
    description: p.seoDescription,
    ogImage: `/og/${p.slug}.png`,
    navCurrent: 'work',
    body,
    jsonld: [org, app, breadcrumbs([['Home', '/'], ['Work', '/work/'], [p.name, `/work/${p.slug}/`]])],
  };
}

// ---------- Privacy ----------
export function privacy() {
  const body = `
<section class="page-head">
<div class="wrap">
<nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li aria-current="page">Privacy</li></ol></nav>
<p class="eyebrow" style="margin-top:1.5rem">Privacy</p>
<h1>This website’s privacy notice</h1>
<p>Short, because this site collects almost nothing.</p>
</div>
</section>
<section class="section">
<div class="wrap prose">
<p>This notice covers this website only. Each app has its own privacy policy, linked from its page and its store listing.</p>
<h2>What this site does not do</h2>
<ul>
<li>It sets no cookies.</li>
<li>It runs no analytics, advertising or tracking scripts.</li>
<li>It loads nothing from other companies: no fonts, embeds or widgets.</li>
<li>It has no forms and no accounts.</li>
</ul>
<h2>What the hosting provider sees</h2>
<p>Like any website, the servers that deliver these pages (Vercel, and Render for our mirror) receive standard technical data such as your IP address, browser type and the page requested. They use it to deliver and protect the service and keep it in short-lived logs. We do not use it to identify you.</p>
<h2>One setting stored in your browser</h2>
<p>If you press “Turn off animation”, your choice is saved in your browser’s local storage so the site remembers it. It never leaves your device. Clearing your browser data removes it.</p>
<h2>E-mail</h2>
<p>If you write to <a href="mailto:${site.email}">${site.email}</a>, we use your message and address only to reply.</p>
<h2>Contact</h2>
<p>Questions about this notice: <a href="mailto:${site.email}">${site.email}</a>.</p>
<p><em>Last updated: 11 December 2026.</em></p>
</div>
</section>`;
  return {
    path: '/privacy/',
    file: 'privacy/index.html',
    title: `Privacy — ${site.name}`,
    description: 'The Fableform Labs website sets no cookies and runs no analytics or tracking. What the hosting provider sees, and how to contact us.',
    ogImage: '/og/default.png',
    body,
    jsonld: [org, breadcrumbs([['Home', '/'], ['Privacy', '/privacy/']])],
  };
}

// ---------- 404 ----------
export function notFound() {
  const body = `
<section class="page-head" style="min-height:60vh">
<div class="wrap">
<p class="eyebrow">Error 404</p>
<h1>This page drifted off.</h1>
<p>The address may be mistyped, or the page has moved. These might help:</p>
<div class="cta-row" style="margin-top:2rem">
<a class="btn btn-solid" href="/">Home</a>
<a class="btn btn-ghost" href="/work/">All projects</a>
</div>
</div>
</section>`;
  return {
    path: '/404.html',
    file: '404.html',
    title: `Page not found — ${site.name}`,
    description: 'This page could not be found on the Fableform Labs website. Try the home page or the list of our apps and games.',
    ogImage: '/og/default.png',
    body,
    noindex: true,
  };
}
