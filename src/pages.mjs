// Page templates. Each returns { path, file, title, description, body, ... } that scripts/build.mjs wraps in layout().
import { site, products, principles, log, services, steps, stats, analytics, needsConsent } from './site.mjs';

export const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const abs = (p) => site.url + p;
const ext = (href, text, cls = '') => `<a href="${esc(href)}"${cls ? ` class="${cls}"` : ''} rel="noopener">${esc(text)}</a>`;
const total = String(products.length).padStart(2, '0');
const projectMail = `mailto:${site.email}?subject=${encodeURIComponent('Project enquiry')}`;

const logo = () =>
  '<svg viewBox="0 0 32 32" aria-hidden="true" focusable="false"><rect width="32" height="32" rx="6" fill="#16171f"/><path d="M9 7h15v5H14v3h8v5h-8v5H9z" fill="#f1efe9"/><rect x="18" y="21.5" width="5" height="3.5" fill="#ff5a1f"/></svg>';

// ---------- Images (files written by tools/make_images.py) ----------
const dims = (s) => (s.orient === 'land' ? { a: 640, b: 1280, w: 1280, h: 720 } : { a: 360, b: 720, w: 720, h: 1280 });
export const shotUrl = (s, big = false) => {
  const d = dims(s);
  return `/images/${s.slug}/${s.name}-${big ? d.b : d.a}.webp`;
};
const srcset = (s) => `${shotUrl(s)} ${dims(s).a}w, ${shotUrl(s, true)} ${dims(s).b}w`;
function img(s, { sizes, eager = false, parallax, alt } = {}) {
  const d = dims(s);
  return `<img src="${shotUrl(s)}" srcset="${srcset(s)}" sizes="${sizes}" width="${d.w}" height="${d.h}" alt="${esc(alt ?? s.alt)}"${
    eager ? ' fetchpriority="high"' : ' loading="lazy"'
  } decoding="async"${parallax ? ` data-parallax="${parallax}"` : ''}>`;
}

// ---------- Structured data ----------
const org = {
  '@type': 'Organization',
  '@id': `${site.url}/#org`,
  name: site.name,
  url: `${site.url}/`,
  logo: `${site.url}/icon-512.png`,
  email: site.email,
  sameAs: [site.github],
  description: site.description,
  address: { '@type': 'PostalAddress', addressCountry: 'IN' },
  knowsAbout: ['Game development', 'Augmented reality', 'Android apps', 'three.js', 'WebGL', 'Online multiplayer'],
  makesOffer: services.map((s) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s.name, description: s.body } })),
};
const breadcrumbs = (items) => ({
  '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: abs(path) })),
});

// ---------- Content Security Policy: only the third parties that are switched on ----------
function csp() {
  const src = { script: ["'self'"], connect: ["'self'"], img: ["'self'", 'data:'], style: ["'self'", "'unsafe-inline'"], font: ["'self'"] };
  if (analytics.gtm) {
    // Tag Manager + GA4, and Tag Assistant's preview mode
    src.script.push('https://*.googletagmanager.com', 'https://tagmanager.google.com');
    src.connect.push('https://*.google-analytics.com', 'https://*.analytics.google.com', 'https://*.googletagmanager.com');
    src.img.push('https://*.google-analytics.com', 'https://*.googletagmanager.com', 'https://ssl.gstatic.com', 'https://www.gstatic.com');
    src.style.push('https://tagmanager.google.com', 'https://fonts.googleapis.com');
    src.font.push('https://fonts.gstatic.com');
  }
  if (analytics.clarity) {
    src.script.push('https://*.clarity.ms');
    src.connect.push('https://*.clarity.ms');
    src.img.push('https://*.clarity.ms', 'https://c.bing.com');
  }
  return `default-src 'self'; img-src ${src.img.join(' ')}; style-src ${src.style.join(' ')}; script-src ${src.script.join(' ')}; font-src ${src.font.join(' ')}; connect-src ${src.connect.join(' ')}; object-src 'none'; base-uri 'self'; form-action 'self'`;
}
const pageType = (path) =>
  path === '/' ? 'home' : path === '/work/' ? 'work' : path.startsWith('/work/') ? 'product' : path === '/404.html' ? 'not_found' : path.replace(/\//g, '') || 'page';

// ---------- Layout ----------
export function layout({ path, title, description, ogImage, body, jsonld = [], navCurrent, css, jsFile, noindex = false, preload = '' }) {
  const url = abs(path);
  const ld = jsonld.length
    ? `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': jsonld }).replace(/</g, '\\u003c')}</script>`
    : '';
  const links = [
    ['/#about', 'About', 'about'],
    ['/#services', 'Services', 'services'],
    ['/work/', 'Work', 'work'],
    ['/#contact', 'Contact', 'contact'],
  ];
  const product = path.startsWith('/work/') ? path.split('/')[2] || '' : '';
  const data = [
    ['host', new URL(site.url).host],
    ['page', pageType(path)],
    ['product', product],
    ['gtm', analytics.gtm],
    ['clarity', analytics.clarity],
    ['va', analytics.vercelWebAnalytics ? '1' : ''],
    ['si', analytics.vercelSpeedInsights ? '1' : ''],
  ]
    .filter(([, v]) => v)
    .map(([k, v]) => ` data-${k}="${esc(v)}"`)
    .join('');
  const verify =
    path === '/'
      ? [
          analytics.googleVerification && `<meta name="google-site-verification" content="${esc(analytics.googleVerification)}">`,
          analytics.bingVerification && `<meta name="msvalidate.01" content="${esc(analytics.bingVerification)}">`,
        ]
          .filter(Boolean)
          .join('\n')
      : '';
  const li = links.map(([h, t, k]) => `<li><a href="${h}"${navCurrent === k ? ' aria-current="page"' : ''}>${t}</a></li>`).join('');
  return `<!doctype html>
<html lang="${site.lang}"${data}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta http-equiv="Content-Security-Policy" content="${csp()}">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
${noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url}">\n<meta name="robots" content="index, follow, max-image-preview:large">`}
<meta name="theme-color" content="${site.themeColor}">
<meta name="color-scheme" content="dark">
${verify}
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
<link rel="preload" href="/fonts/archivo.woff2" as="font" type="font/woff2" crossorigin>
${preload}
<style>${css}</style>
<script src="/assets/${jsFile}" defer></script>
${ld}
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="site-header">
<div class="wrap hdr">
<a class="brand" href="/" aria-label="${site.name}, home">${logo()}<span>Fableform</span> <small>Labs</small></a>
<nav class="nav" aria-label="Main"><ul>${li}</ul></nav>
<a class="hdr-cta" href="/#contact">Start a project</a>
<details class="menu"><summary>Menu</summary><nav aria-label="Main (mobile)"><ul>${li}<li><a href="/#contact">Start a project</a></li></ul></nav></details>
<button class="motion-toggle" type="button" aria-pressed="false"><span>Motion on</span></button>
</div>
</header>
<main id="main">
${body}
</main>
<footer class="site-footer">
<div class="wrap">
<div class="foot">
<div class="foot-lead">
<p>Games, AR apps and real-time 3D, made in India.</p>
<a class="btn btn-solid" href="${projectMail}">Start a project <span class="arr" aria-hidden="true">→</span></a>
</div>
<nav class="foot-cols" aria-label="Footer">
<div><p class="label">Services</p><ul>${services.map((s) => `<li><a href="/#svc-${s.id}">${esc(s.name)}</a></li>`).join('')}</ul></div>
<div><p class="label">Work</p><ul>${products.map((p) => `<li><a href="/work/${p.slug}/">${esc(p.name)}</a></li>`).join('')}<li><a href="/work/">All work</a></li></ul></div>
<div><p class="label">Studio</p><ul><li><a href="/#about">About</a></li><li><a href="/#log">Studio log</a></li><li><a href="/privacy/">Privacy</a></li>${needsConsent ? '<li><button class="linkish" type="button" data-consent-open hidden>Cookie settings</button></li>' : ''}<li><a href="mailto:${site.email}">Email</a></li><li>${ext(site.github, 'GitHub')}</li></ul></div>
</nav>
</div>
<div class="foot-base">
<p class="foot-note">${site.name} is an independent game and app studio in India. Products marked in development or testing are not on general release yet.</p>
<p class="foot-note">© ${new Date().getFullYear()} ${site.name}</p>
</div>
</div>
<div class="wordmark" aria-hidden="true"></div>
</footer>
</body>
</html>`;
}

// ---------- Shared pieces ----------
const statusPill = (p) => `<span class="label status" style="--c:${p.color}"><span class="dot"></span>${esc(p.status)}</span>`;

const contact = () => `
<section class="section contact lazy" id="contact" aria-labelledby="contact-h">
<div class="wrap rv">
<p class="label">(Contact)</p>
<h2 class="display big" id="contact-h">Let’s talk.</h2>
<div class="contact-grid">
<div>
<p class="lede">A game, an app or a 3D idea you want built? Tell us about it. Press, playtesting and bug reports are welcome too. We read everything and reply within a few days.</p>
<div class="mail-row">
<a class="mail" href="${projectMail}">${site.email}</a>
<button class="copy" type="button" data-copy="${site.email}" hidden>Copy</button>
</div>
</div>
<div class="brief">
<p class="label">A good first e-mail covers</p>
<ol>
<li>What you are making, in a few lines</li>
<li>Platforms: phone, PC or web</li>
<li>Where it is now: an idea, a prototype or a build</li>
<li>Your timeline and budget range</li>
</ol>
</div>
</div>
<div class="contact-meta label">
<span>Studio: <b>India</b> · <b data-clock>IST</b></span>
<span>Code: ${ext(site.github, 'github.com/thejas17d')}</span>
<span>Replies: <b>within a few days</b></span>
</div>
</div>
</section>`;

// Words wrapped for the scroll-lit statement. Segments: [text] or [text, colour].
const statementHtml = (segs) =>
  segs
    .map(([t, c]) =>
      t
        .split(' ')
        .filter(Boolean)
        .map((w) => `<span class="w">${c ? `<em style="--c:${c}">${esc(w)}</em>` : esc(w)}</span>`)
        .join(' ')
    )
    .join(' ');

function chapter(p, i) {
  const land = p.hero.orient === 'land';
  const media = land
    ? `<div class="ch-media">
<div class="media">${img(p.hero, { sizes: '(min-width: 960px) 56vw, 100vw', parallax: '0.06' })}</div>
<div class="media sub">${img(p.feature[0], { sizes: '(min-width: 960px) 25vw, 44vw' })}</div>
</div>`
    : `<div class="ch-media"><div class="phones">${p.feature
        .map((s) => `<div class="phone">${img(s, { sizes: '(min-width: 960px) 17vw, 30vw' })}</div>`)
        .join('')}</div></div>`;
  return `
<article class="chapter${i % 2 ? ' flip' : ''}" style="--c:${p.color}" aria-labelledby="ch-${p.slug}">
<div class="wrap rv">
<div class="ch-meta label"><span><b>${p.no}</b> / ${total} — ${esc(p.genre || p.kind)} · ${esc(p.platform)}</span>${statusPill(p)}</div>
<h3 class="title ch-title" id="ch-${p.slug}"><a href="/work/${p.slug}/">${esc(p.name)}</a></h3>
<div class="ch-grid">
<div class="ch-text">
<p class="ch-line">${esc(p.line)}</p>
<p class="lede">${esc(p.summary)}</p>
<p><a class="btn btn-solid" href="/work/${p.slug}/">Explore ${esc(p.name)} <span class="arr" aria-hidden="true">→</span></a></p>
</div>
${media}
</div>
</div>
</article>`;
}

// ---------- Home ----------
export function home() {
  const h1 = [['Games.'], ['AR', 'apps.'], ['Real-time', '3D.']];
  let k = 0;
  const h1Html = h1
    .map((ln, li) => `<span class="ln${li === 2 ? ' ac' : ''}">${ln.map((w) => `<span style="--i:${k++}">${esc(w)}</span>`).join(' ')}</span>`)
    .join('');
  const tick = [
    ['Game development', 'Godot · Unity'],
    ['AR apps', 'ARCore · Kotlin'],
    ['Online co-op', '2–6 players'],
    ['Real-time 3D', 'three.js · WebGL'],
    ['Ships to', 'Android · Windows · Web'],
    ['Studio', 'India'],
  ];
  const tickUl = (hidden) =>
    `<ul${hidden ? ' aria-hidden="true"' : ''}>${tick.map(([a, b]) => `<li>${esc(a)} — <b>${esc(b)}</b></li>`).join('')}</ul>`;
  const [ascent, hollow, space] = ['the-ascent', 'hollow-hours', 'spaceview'].map((s) => products.find((p) => p.slug === s));
  const proofLink = (slug) => {
    if (slug === 'site') return '<a href="#main">This website</a>';
    const p = products.find((x) => x.slug === slug);
    return `<a href="/work/${p.slug}/">${esc(p.name)}</a>`;
  };

  const body = `
<section class="hero" aria-labelledby="hero-h">
<picture class="hero-poster"><source media="(max-aspect-ratio: 1/1)" srcset="/images/hero/poster-m-390.webp 390w, /images/hero/poster-m-780.webp 780w" sizes="100vw" width="390" height="844"><img src="/images/hero/poster-800.webp" srcset="/images/hero/poster-800.webp 800w, /images/hero/poster-1600.webp 1600w" sizes="100vw" width="1600" height="900" alt="" fetchpriority="high" decoding="async"></picture>
<div class="hero-3d" data-src="/assets/%HERO%"></div>
<div class="wrap">
<p class="label"><span class="dot"></span>${site.name} — independent studio, India</p>
<h1 class="display" id="hero-h">${h1Html}</h1>
<div class="hero-foot">
<p class="lede">We design and build games, augmented-reality apps and interactive 3D: our own, and yours. From the first prototype to the store release.</p>
<div class="cta">
<a class="btn btn-solid" href="#services">What we do <span class="arr" aria-hidden="true">↓</span></a>
<a class="btn" href="#work">See our work</a>
</div>
</div>
</div>
</section>

<div class="ticker" aria-label="What we work with"><div class="ticker-track">${tickUl(false)}${tickUl(true)}</div></div>

<section class="section about" id="about" aria-labelledby="about-h">
<div class="wrap intro-grid">
<h2 class="label" id="about-h">(About us)</h2>
<div>
<p class="statement">${statementHtml([
    ['Fableform Labs is an independent studio from India. We make games and apps of our own:'],
    ['horror that plays fair,', ascent.color],
    ['co-op nights worth surviving together,', hollow.color],
    ['and'],
    ['tools that tell you how far to trust them.', space.color],
    ['Then we bring the same craft to yours.'],
  ])}</p>
<div class="about-cols rv">
<p>We work across the whole stack: game design, 3D art and lighting, engine code, networking, Android, AR and the web. Everything on this site was designed, built, tested and put in front of players by us.</p>
<p>That is the point. When you work with us, you get people who know the whole road from a rough prototype to a store listing, and who care about how it feels on an ordinary phone.</p>
</div>
</div>
</div>
<div class="wrap">
<ul class="stats rv">
${stats.map((s) => `<li><b class="num"${s.count ? ` data-count="${s.count}" data-pad="${s.value.length}"` : ''}>${esc(s.value)}</b><span>${esc(s.text)}</span></li>`).join('\n')}
</ul>
</div>
</section>

<section class="section services" id="services" aria-labelledby="services-h">
<div class="wrap">
<div class="sec-head">
<h2 class="h2" id="services-h">What we do</h2>
<p class="label">(Services) · Each one proven in our own work</p>
</div>
<ol class="svc-list">
${services
  .map(
    (s, i) => `<li class="svc rv" id="svc-${s.id}" style="--c:${s.color}">
<p class="label svc-no">(0${i + 1})</p>
<div class="svc-main">
<h3>${esc(s.name)}</h3>
<p class="svc-text">${esc(s.body)}</p>
<ul class="chips" aria-label="Tools">${s.tools.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
</div>
<div class="svc-side">
<ul class="svc-items">${s.items.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
<p class="label proof">Seen in: ${s.proof.map(proofLink).join(' · ')}</p>
</div>
</li>`
  )
  .join('\n')}
</ol>
</div>
</section>

<section class="section lazy" id="process" aria-labelledby="process-h" style="padding-top:0">
<div class="wrap">
<div class="sec-head"><h2 class="h2" id="process-h">How we work</h2><p class="label">(Process) · Four steps</p></div>
<ol class="steps rv">
${steps.map((r, i) => `<li><p class="label">Step 0${i + 1}</p><h3>${esc(r.title)}</h3><p>${esc(r.body)}</p></li>`).join('\n')}
</ol>
<p class="steps-cta"><a class="btn btn-solid" href="#contact">Start a project <span class="arr" aria-hidden="true">→</span></a></p>
</div>
</section>

<section id="work" aria-labelledby="work-h">
<div class="wrap sec-head work-head">
<div>
<h2 class="h2" id="work-h">Our work</h2>
<p class="lede">Our own products, built end to end. Each one is the services above, in practice.</p>
</div>
<p class="label">(${total} projects) · <a href="/work/">All work →</a></p>
</div>
${products.map(chapter).join('')}
</section>

<section class="section lazy" aria-labelledby="care-h" style="border-top:1px solid var(--line)">
<div class="wrap">
<div class="sec-head"><h2 class="h2" id="care-h">What we care about</h2></div>
<ol class="principles rv">
${principles.map((r, i) => `<li><p class="label">(0${i + 1})</p><h3>${esc(r.title)}</h3><p>${esc(r.body)}</p></li>`).join('\n')}
</ol>
</div>
</section>

<section class="section lazy" id="log" aria-labelledby="log-h">
<div class="wrap">
<div class="sec-head"><h2 class="h2" id="log-h">Studio log</h2><p class="label">Newest first</p></div>
<ol class="log rv">
${log.map((e) => `<li><time class="label" datetime="${e.date}">${e.label}</time><p>${esc(e.text)}</p></li>`).join('\n')}
</ol>
</div>
</section>
${contact()}`;

  return {
    path: '/',
    file: 'index.html',
    title: `${site.name} — game, AR app & 3D web studio in India`,
    description: site.description,
    ogImage: '/og/default.jpg',
    body,
    preload:
      '<link rel="preload" as="image" type="image/webp" media="(max-aspect-ratio: 1/1)" href="/images/hero/poster-m-780.webp" imagesrcset="/images/hero/poster-m-390.webp 390w, /images/hero/poster-m-780.webp 780w" imagesizes="100vw" fetchpriority="high">\n' +
      '<link rel="preload" as="image" type="image/webp" media="not all and (max-aspect-ratio: 1/1)" href="/images/hero/poster-1600.webp" imagesrcset="/images/hero/poster-800.webp 800w, /images/hero/poster-1600.webp 1600w" imagesizes="100vw" fetchpriority="high">',
    jsonld: [
      org,
      { '@type': 'WebSite', '@id': `${site.url}/#site`, name: site.name, url: `${site.url}/`, publisher: { '@id': `${site.url}/#org` }, inLanguage: 'en' },
    ],
  };
}

// ---------- Work index ----------
export function workIndex() {
  const rows = products
    .map((p) => {
      const land = p.hero.orient === 'land';
      const thumb = land
        ? `<span class="media" style="display:block">${img(p.hero, { sizes: '100vw', alt: '' })}</span>`
        : `<span class="phones" style="display:grid">${p.feature.map((s) => `<span class="phone">${img(s, { sizes: '30vw', alt: '' })}</span>`).join('')}</span>`;
      return `<li><a class="wl-row" href="/work/${p.slug}/" style="--c:${p.color}" data-img="${shotUrl(land ? p.hero : p.gallery[3])}">
<span class="label">${p.no}</span>
<span class="title">${esc(p.name)}</span>
<span class="arr" aria-hidden="true">↗</span>
<span class="wl-info label"><span>${esc(p.genre || p.kind)} · ${esc(p.platform)}</span><span><span class="dot"></span>${esc(p.status)}</span></span>
<span class="wl-thumb">${thumb}</span>
</a></li>`;
    })
    .join('\n');
  const body = `
<section class="page-head">
<div class="wrap">
<nav class="crumbs label" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li aria-current="page">Work</li></ol></nav>
<h1 class="display">Work</h1>
<p class="lede">Two games and one app, each with its own page, screenshots and current status. Nothing here is on general release yet, and the statuses say so.</p>
</div>
</section>
<section class="wrap" aria-label="Projects">
<ul class="wl">
${rows}
</ul>
<div class="wl-preview" aria-hidden="true"><img src="${shotUrl(products[0].hero)}" alt="" width="640" height="360" loading="lazy" decoding="async"></div>
</section>
${contact()}`;
  return {
    path: '/work/',
    file: 'work/index.html',
    title: `Work — The Ascent, Hollow Hours and SpaceView | ${site.shortName}`,
    description:
      'The games and apps of Fableform Labs: The Ascent, a horror game set in Mumbai; Hollow Hours, co-op survival in Tokyo; and SpaceView, an AR tape measure.',
    ogImage: '/og/default.jpg',
    body,
    navCurrent: 'work',
    jsonld: [
      org,
      {
        '@type': 'CollectionPage',
        name: `Work — ${site.name}`,
        url: abs('/work/'),
        isPartOf: { '@id': `${site.url}/#site` },
        mainEntity: {
          '@type': 'ItemList',
          itemListElement: products.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: abs(`/work/${p.slug}/`), name: p.name })),
        },
      },
      breadcrumbs([['Home', '/'], ['Work', '/work/']]),
    ],
  };
}

// ---------- Product page ----------
export function productPage(p, i) {
  const land = p.hero.orient === 'land';
  const next = products[(i + 1) % products.length];
  const crumbs = `<nav class="crumbs label" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li><a href="/work/">Work</a></li><li aria-current="page">${esc(p.name)}</li></ol></nav>`;
  const heading = `${crumbs}
<p class="label" style="margin-bottom:1rem"><b>${p.no}</b> / ${total} — ${esc(p.genre || p.kind)} · ${esc(p.platform)}</p>
<h1 class="display">${esc(p.name)}</h1>
<p class="ch-line">${esc(p.line)}</p>
<p style="margin-top:1.5rem">${statusPill(p)}</p>`;

  const hero = land
    ? `<section class="p-hero" style="--c:${p.color}">
<div class="bg">${img(p.hero, { sizes: '100vw', eager: true })}</div>
<div class="wrap">${heading}</div>
</section>`
    : `<section class="p-hero port" style="--c:${p.color}">
<div class="wrap">
<div>${heading}</div>
<div class="phones">${p.feature.map((s, k) => `<div class="phone">${img(s, { sizes: '(min-width: 960px) 15vw, 30vw', eager: k === 1 })}</div>`).join('')}</div>
</div>
</section>`;

  const preloadShot = land ? p.hero : p.feature[1];
  const preload = `<link rel="preload" as="image" type="image/webp" href="${shotUrl(preloadShot)}" imagesrcset="${srcset(preloadShot)}" imagesizes="${land ? '100vw' : '(min-width: 960px) 15vw, 30vw'}" fetchpriority="high">`;

  const links = (p.links || []).map(([t, h], k) => ext(h, t, k ? 'btn' : 'btn btn-solid')).join('');
  const body = `
${hero}
<section class="section" style="--c:${p.color}" aria-label="Overview">
<div class="wrap p-intro">
<p class="p-summary">${esc(p.summary)}</p>
<div>
<dl class="facts">${p.facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
${links ? `<div class="links">${links}</div>` : ''}
<p class="label svc-used">What we did: ${services
  .filter((s) => s.proof.includes(p.slug))
  .map((s) => `<a href="/#svc-${s.id}">${esc(s.name)}</a>`)
  .join(' · ')}</p>
</div>
</div>
</section>
${land ? `<section class="wrap feature land rv" aria-label="Featured screenshots">${p.feature.map((s) => `<div class="media">${img(s, { sizes: '(min-width: 760px) 50vw, 100vw', parallax: '0.04' })}</div>`).join('')}</section>` : ''}
<section class="section" style="--c:${p.color}" aria-label="Details">
<div class="wrap p-sections rv">
${p.sections.map((s) => `<div><h2>${esc(s.h)}</h2><ul>${s.items.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></div>`).join('\n')}
</div>
</section>
<section class="section lazy" aria-labelledby="shots-h" style="padding-top:0">
<div class="wrap">
<div class="sec-head"><h2 class="h2" id="shots-h">Screenshots</h2><p class="label">${p.gallery.length} images · select to enlarge</p></div>
<div class="gallery${land ? '' : ' port'}">
${p.gallery
  .map((s) => `<a class="g-item" href="${shotUrl(s, true)}" data-alt="${esc(s.alt)}" data-orient="${s.orient}">${img(s, { sizes: land ? '(min-width: 960px) 31vw, 48vw' : '(min-width: 960px) 18vw, 31vw' })}</a>`)
  .join('\n')}
</div>
</div>
</section>
<dialog class="lightbox" aria-label="Screenshot viewer">
<div class="lb-bar"><button class="lb-btn lb-prev" type="button" aria-label="Previous screenshot">←</button><button class="lb-btn lb-next" type="button" aria-label="Next screenshot">→</button><button class="lb-btn lb-close" type="button" aria-label="Close">✕</button></div>
<figure><img alt="" src="data:," width="1280" height="720"><figcaption></figcaption></figure>
</dialog>
<a class="next" href="/work/${next.slug}/" style="--c:${next.color}">
<div class="bg">${img(next.hero.orient === 'land' ? next.hero : next.gallery[3], { sizes: '100vw', alt: '' })}</div>
<div class="wrap"><p class="label">Next project — ${next.no} / ${total}</p><p class="title">${esc(next.name)} →</p></div>
</a>
${contact()}`;

  const shots = p.gallery.map((s) => abs(shotUrl(s, true)));
  return {
    path: `/work/${p.slug}/`,
    file: `work/${p.slug}/index.html`,
    title: p.seoTitle,
    description: p.seoDescription,
    ogImage: `/og/${p.slug}.jpg`,
    body,
    preload,
    navCurrent: 'work',
    jsonld: [
      org,
      {
        '@type': p.kind === 'Game' ? ['VideoGame', 'SoftwareApplication'] : 'SoftwareApplication',
        name: p.name,
        description: p.summary,
        url: abs(`/work/${p.slug}/`),
        applicationCategory: p.category,
        ...(p.genre ? { genre: p.genre } : {}),
        operatingSystem: p.platform.replace(' · ', ', '),
        image: abs(`/og/${p.slug}.jpg`),
        screenshot: shots,
        author: { '@id': `${site.url}/#org` },
        publisher: { '@id': `${site.url}/#org` },
      },
      breadcrumbs([['Home', '/'], ['Work', '/work/'], [p.name, `/work/${p.slug}/`]]),
    ],
  };
}

// ---------- Privacy ----------
export function privacy() {
  const ga = Boolean(analytics.gtm);
  const cl = Boolean(analytics.clarity);
  const va = analytics.vercelWebAnalytics;
  const si = analytics.vercelSpeedInsights;
  const named = [ga && 'Google Analytics', cl && 'Microsoft Clarity'].filter(Boolean).join(' and ');
  const optional = needsConsent
    ? `
<h2>Analytics, only if you allow it</h2>
<p>On your first visit we ask whether we may measure how the site is used. If you choose “Allow”, we load ${named}${ga ? ' (through Google Tag Manager)' : ''}. If you choose “No thanks”, or ignore the question, neither is loaded and nothing is set.</p>
<ul>
${ga ? '<li><b>Google Analytics 4</b> counts visits, pages viewed, where visitors came from, rough location (country and city), device type and the actions listed below. It sets first-party cookies named <code>_ga</code> and <code>_ga_*</code> that last up to two years. Google provides it; see <a href="https://policies.google.com/privacy" rel="noopener">Google’s privacy policy</a>.</li>' : ''}
${cl ? '<li><b>Microsoft Clarity</b> records how pages are used (scrolling, clicks and mouse movement) to produce heatmaps and replays of visits, with text in form fields masked. It sets cookies such as <code>_clck</code> and <code>_clsk</code> (up to one year). Microsoft provides it; see the <a href="https://privacy.microsoft.com/privacystatement" rel="noopener">Microsoft privacy statement</a>.</li>' : ''}
</ul>
<p>The actions we count are: which sections you reach, which buttons and project links you select, opening a screenshot, copying or clicking our e-mail address, and switching motion off or on. We do not use any of this for advertising, we do not combine it with other data about you, and we never sell it.</p>
<p>You can change your answer at any time with <b>Cookie settings</b> at the bottom of every page. Choosing “No thanks” after allowing deletes the analytics cookies on this site.</p>`
    : '';
  const always = [
    va && '<li><b>Vercel Web Analytics</b> counts page views without cookies. It does not store your IP address; visits are grouped by a hash that changes every day, so you cannot be followed across days or sites.</li>',
    si && '<li><b>Vercel Speed Insights</b> measures how fast pages load and respond on real devices (Core Web Vitals), without cookies.</li>',
  ].filter(Boolean);
  const body = `
<section class="page-head">
<div class="wrap">
<nav class="crumbs label" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li aria-current="page">Privacy</li></ol></nav>
<h1 class="display">Privacy</h1>
<p class="lede">What this website measures, what it never does, and how to say no.</p>
</div>
</section>
<section class="section" style="padding-top:0">
<div class="wrap prose">
<p>This notice covers this website only. Each app has its own privacy policy, linked from its page and its store listing.</p>
<h2>What this site never does</h2>
<ul>
<li>It shows no ads and sells no data.</li>
<li>It has no forms and no accounts, so it never asks for your name or e-mail.</li>
<li>${needsConsent ? 'It sets no cookies unless you allow analytics.' : 'It sets no cookies.'}</li>
</ul>
${always.length ? `<h2>Cookieless measurement, for everyone</h2>\n<ul>\n${always.join('\n')}\n</ul>` : ''}
${optional}
<h2>What the hosting provider sees</h2>
<p>Like any website, the servers that deliver these pages (Vercel, and Render for our mirror) receive standard technical data such as your IP address, browser type and the page requested. They use it to deliver and protect the service and keep it in short-lived logs.</p>
<h2>Settings stored in your browser</h2>
<p>Your motion setting${needsConsent ? ' and your analytics choice are' : ' is'} saved in your browser’s local storage so the site remembers ${needsConsent ? 'them' : 'it'}. ${needsConsent ? 'They never leave' : 'It never leaves'} your device. Clearing your browser data removes ${needsConsent ? 'them' : 'it'}.</p>
<h2>Your rights</h2>
<p>You can ask what we hold about you, or ask us to delete it, by writing to <a href="mailto:${site.email}">${site.email}</a>. If you write to us, we use your message and address only to reply.</p>
<p><em>Last updated: 14 December 2026.</em></p>
</div>
</section>`;
  return {
    path: '/privacy/',
    file: 'privacy/index.html',
    title: `Privacy — ${site.name}`,
    description: needsConsent
      ? 'What the Fableform Labs website measures, which analytics load only with your consent, what it never does, and how to change your choice.'
      : 'The Fableform Labs website sets no cookies and shows no ads. What it measures without cookies, what the host sees, and how to contact us.',
    ogImage: '/og/default.jpg',
    body,
    jsonld: [org, breadcrumbs([['Home', '/'], ['Privacy', '/privacy/']])],
  };
}

// ---------- 404 ----------
export function notFound() {
  const body = `
<section class="wrap lost">
<p class="label">Error 404</p>
<h1 class="display">This floor does not exist.</h1>
<p class="lede">The address may be mistyped, or the page has moved. Take the stairs back down:</p>
<p class="cta"><a class="btn btn-solid" href="/">Home</a><a class="btn" href="/work/">All work</a></p>
</section>`;
  return {
    path: '/404.html',
    file: '404.html',
    title: `Page not found — ${site.name}`,
    description: 'This page could not be found on the Fableform Labs website. Try the home page or the list of our games and apps.',
    ogImage: '/og/default.jpg',
    body,
    noindex: true,
  };
}
