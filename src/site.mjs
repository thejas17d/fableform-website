// All site content lives here. Edit this file to change copy, products or the studio log.
// Pages are generated from it by scripts/build.mjs. Screenshots come from tools/make_images.py.

// The canonical (primary) URL. Search engines are told this is the real address of every page.
// Set SITE_URL in the host's environment once a custom domain exists.
const fromVercel = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : null;

export const site = {
  name: 'Fableform Labs',
  shortName: 'Fableform',
  url: (process.env.SITE_URL || fromVercel || 'https://fableform-website.vercel.app').replace(/\/+$/, ''),
  email: 'fableformlabs@gmail.com',
  github: 'https://github.com/thejas17d',
  locale: 'en_IN',
  lang: 'en',
  tagline: 'Independent game and app studio, India',
  description:
    'Fableform Labs is an independent studio in India building games, AR apps and real-time 3D: The Ascent, Hollow Hours and SpaceView. See our services and work.',
  themeColor: '#09090d',
};

// Analytics and search tools. These IDs are public (they end up in every page's source), so they live here.
// Leave an ID empty to switch that tool off. See docs/ANALYTICS.md for where each one comes from.
export const analytics = {
  gtm: process.env.GTM_ID || '', // Google Tag Manager container, GTM-XXXXXXX. GTM loads GA4 (and any tag added there later).
  ga4: '', // GA4 measurement ID, G-XXXXXXXXXX. Only used by tools/make_gtm.mjs to fill the GTM import file.
  clarity: process.env.CLARITY_ID || '', // Microsoft Clarity project ID
  googleVerification: '', // Search Console "HTML tag" token (the content="..." value)
  bingVerification: '', // Bing Webmaster Tools msvalidate.01 token (not needed if you import from Search Console)
  vercelWebAnalytics: false, // set true once Web Analytics is enabled in the Vercel dashboard (else its script 404s)
  vercelSpeedInsights: false, // set true once Speed Insights is enabled in the Vercel dashboard
};
// GA4 and Clarity set cookies, so they only load after the visitor says yes. Vercel's tools are cookieless.
export const needsConsent = Boolean(analytics.gtm || analytics.clarity);

// A screenshot written by tools/make_images.py: /images/<slug>/<name>-<w>.webp
// 'land' = 16:9 at 640 and 1280 wide; 'port' = 9:16 at 360 and 720 wide.
const shot = (slug, name, alt, orient = 'land') => ({ slug, name, alt, orient });

// Statuses are kept factual. Update them as products ship.
export const products = [
  {
    slug: 'the-ascent',
    no: '01',
    name: 'The Ascent',
    kind: 'Game',
    category: 'GameApplication',
    genre: 'Horror',
    platform: 'Android · Windows',
    engine: 'Godot 4',
    status: 'Playable development builds',
    color: '#e8a25a',
    line: 'Eight floors. The rules on the wall are not always true.',
    summary:
      'A first-person paranormal horror game set in Meridian Tower, Mumbai, sealed since the night it fell in 1998. Every floor posts its rules, and every rule may be true, incomplete or a lie. Read the clues, keep your dread in check, and climb.',
    seoTitle: 'The Ascent — paranormal horror game set in Mumbai',
    seoDescription:
      'The Ascent is a first-person horror game in a Mumbai tower: eight floors, rule boards that lie, a Supervisor that learns, and a Dread meter instead of health.',
    hero: shot('the-ascent', 'tower', 'Meridian Tower at night in the rain, a lone figure standing in its lit doorway'),
    feature: [
      shot('the-ascent', 'rules', 'A torch-lit notice board: Rules of the building. Walk, do not run. If you hear knocking, do not knock back. Room 213 does not exist.'),
      shot('the-ascent', 'red', 'Floor 8: a red-lit room scattered with points of light, a pale figure waiting by a door'),
    ],
    gallery: [
      shot('the-ascent', 'mumbai', 'The opening: rain falling over Mumbai at 03:31, Meridian Tower in the distance'),
      shot('the-ascent', 'lie', 'A notice board under torchlight with one rule marked in red as a lie'),
      shot('the-ascent', 'corridor', 'The Floor 2 corridor, worn wallpaper and a single ceiling lamp'),
      shot('the-ascent', 'stairs', 'The stairwell at Floor G, a mother’s voice on cassette: “Arjun, beta… Papa called again.”'),
      shot('the-ascent', 'grid', 'The hidden floor: a blue wireframe office floating in the dark'),
      shot('the-ascent', 'red', 'Floor 8, lit red, with a figure standing by the far door'),
    ],
    sections: [
      {
        h: 'The tower',
        items: [
          'Eight floors, from Reception to the Roof, and a ninth that is hidden.',
          'Every floor posts rules. Some are true, some incomplete, some false, and the clues are always there.',
        ],
      },
      {
        h: 'The pressure',
        items: [
          'A Dread meter replaces health. High dread makes your own senses unreliable.',
          'The Supervisor is one recurring antagonist that learns how you play, and stays fair.',
          'On the early floors a mistake drops you a floor. From Floor 5, it can kill you.',
        ],
      },
      {
        h: 'The story',
        items: ['A 1998 cover-up, a missing father, and two endings decided by what you find and who you trust.'],
      },
    ],
    facts: [
      ['Genre', 'First-person paranormal horror'],
      ['Platforms', 'Android and Windows'],
      ['Built with', 'Godot 4 · GDScript · GitHub Actions'],
      ['Status', 'Playable development builds (v0.11)'],
    ],
    links: [
      ['Download the latest build', 'https://github.com/thejas17d/The-ASCENT/releases/tag/latest-build'],
      ['Source on GitHub', 'https://github.com/thejas17d/The-ASCENT'],
    ],
  },
  {
    slug: 'hollow-hours',
    no: '02',
    name: 'Hollow Hours',
    kind: 'Game',
    category: 'GameApplication',
    genre: 'Survival',
    platform: 'Android',
    engine: 'Unity 6',
    status: 'Early development (v0.2)',
    color: '#ff4d3a',
    line: 'An emptied Tokyo. One night of trials. Get your friends through it.',
    summary:
      'A co-op survival game for two to six players on mobile, set in a Tokyo that has emptied overnight. Survivors explore rain-soaked districts, scavenge, and clear lethal trials together, some built on traditional Japanese children’s games.',
    seoTitle: 'Hollow Hours — co-op survival game in an empty Tokyo',
    seoDescription:
      'Hollow Hours is a 2–6 player co-op survival game for mobile, set in an emptied Tokyo. Explore, scavenge and clear lethal trials together. In early development.',
    hero: shot('hollow-hours', 'lanterns', 'A rain-wet Tokyo alley at night, red shop signs and paper lanterns reflected in the street'),
    feature: [
      shot('hollow-hours', 'alley', 'A narrow Tokyo alley lined with vending machines, shuttered shops and glowing yakitori lanterns'),
      shot('hollow-hours', 'signs', 'Looking up at neon shop signs and rain between the buildings'),
    ],
    gallery: [
      shot('hollow-hours', 'alley', 'A narrow Tokyo alley lined with vending machines, shuttered shops and glowing yakitori lanterns'),
      shot('hollow-hours', 'signs', 'Looking up at neon shop signs and rain between the buildings'),
      shot('hollow-hours', 'rain', 'A dark alley in the rain, a game-centre sign glowing blue'),
      shot('hollow-hours', 'lanterns', 'Red shop signs and paper lanterns reflected in a wet street'),
    ],
    sections: [
      {
        h: 'Together, or not at all',
        items: [
          'Online co-op for two to six players.',
          'A downed survivor can be revived once per trial. The second time is final.',
          'Leaving mid-night does not escape it.',
        ],
      },
      {
        h: 'The trials',
        items: [
          'Choice rooms, armed hunters, races and deduction games, all original.',
          'Many draw on traditional Japanese children’s games.',
          'Built so the final trial is hard enough that you will probably fail it the first time.',
        ],
      },
      {
        h: 'Where it is now',
        items: ['Version 0.2 has the night loop, the Last Train and the first hunter trial, in a car park.'],
      },
    ],
    facts: [
      ['Genre', 'Co-op survival'],
      ['Players', '2–6, online co-op'],
      ['Platform', 'Android'],
      ['Built with', 'Unity 6 (URP) · Netcode for GameObjects · Blender'],
      ['Status', 'Early development (v0.2)'],
    ],
    links: [['Source on GitHub', 'https://github.com/thejas17d/HollowHours']],
  },
  {
    slug: 'spaceview',
    no: '03',
    name: 'SpaceView',
    kind: 'App',
    category: 'UtilitiesApplication',
    platform: 'Android',
    status: 'Closed testing on Google Play',
    color: '#ffd400',
    line: 'Measure with your camera. Every number shows its ±.',
    summary:
      'An AR measuring tool that turns your phone’s camera into a tape measure, rangefinder and room planner. It shows the likely error next to every result, and says “out of range” instead of guessing.',
    seoTitle: 'SpaceView — AR measuring app for Android',
    seoDescription:
      'SpaceView measures length, height, area and distance with your Android camera, and shows the ± error next to every number. Private, no account.',
    hero: shot('spaceview', 'measure', 'SpaceView measuring 6.4 m ± 0.12 m across a café, with a Fair accuracy badge', 'port'),
    feature: [
      shot('spaceview', 'measure', 'SpaceView measuring 6.4 m ± 0.12 m across a café', 'port'),
      shot('spaceview', 'accuracy', 'Every result shows its ± and a Good or Fair badge', 'port'),
      shot('spaceview', 'two-sights', 'Too far to reach? Two sights measure a far point', 'port'),
    ],
    gallery: [
      shot('spaceview', 'measure', 'Measure anything, always with its ±', 'port'),
      shot('spaceview', 'tools', 'All the measuring tools in one list: distance, height, rectangle, how far', 'port'),
      shot('spaceview', 'point', 'Point, tap the plus button, and it is measured', 'port'),
      shot('spaceview', 'accuracy', 'Honest accuracy: every result shows its ± and a Good or Fair badge', 'port'),
      shot('spaceview', 'scan', 'Scan frames, TVs and boxes, and keep their true size in the Gallery', 'port'),
      shot('spaceview', 'two-sights', 'Too far to reach? Use two sights', 'port'),
      shot('spaceview', 'hands-free', 'Hands-free mode drops the point when your aim is steady', 'port'),
      shot('spaceview', 'calibrate', 'Calibrate with a tape for extra accuracy; every measurement waits in History', 'port'),
      shot('spaceview', 'four-ways', 'Distance, height, rectangle and how far: four ways to measure', 'port'),
    ],
    sections: [
      {
        h: 'Measure',
        items: [
          'Length: tap two points on a floor, wall or table.',
          'Height: set the base, then tilt up. The line stays upright above the base.',
          'Rectangles: width, height and area of a window, door, TV or frame.',
          'Hands-free: hold the crosshair still and the point drops by itself.',
        ],
      },
      {
        h: 'How far?',
        items: [
          'Close up, from your phone’s AR depth.',
          'On level ground, from your phone’s height and angle.',
          'Far away, with “two sights”: aim, step to the side as the app guides you, and aim again.',
        ],
      },
      {
        h: 'Scan and place',
        items: [
          'Save a frame, box or chair to your Gallery at its true size. The background is removed on the phone.',
          'Stand a saved item on your floor or hang it on your wall, and see “Fits”, “Tight” or “Too big” before you buy.',
        ],
      },
      {
        h: 'Private by design',
        items: [
          'No account and no sign-in.',
          'Measurements, photos and the Gallery stay on your phone. Nothing is uploaded.',
          'Free with ads that never cover the camera while you measure. Pro removes them.',
        ],
      },
    ],
    facts: [
      ['Category', 'AR measuring tool'],
      ['Platform', 'Android, with Google Play Services for AR'],
      ['Built with', 'Kotlin · Jetpack Compose · ARCore · ML Kit'],
      ['Price', 'Free with ads · Pro subscription or 30-day pass'],
      ['Status', 'Closed testing on Google Play'],
    ],
    links: [['Privacy policy', 'https://thejas17d.github.io/SpaceView/privacy/']],
  },
];

// Services, each backed by work on this site ('proof' = product slugs, or 'site' for this website).
export const services = [
  {
    id: 'games',
    name: 'Game development',
    color: '#ff5a1f',
    body: 'Games for phones and PCs, from the first playable prototype to the store build: design, levels, lighting, enemy AI, menus and touch controls. Single-player, or online co-op for small groups.',
    items: [
      'Game design and playable prototypes',
      '3D levels, lighting and atmosphere',
      'Enemy AI, puzzles, saves and progression',
      'Online co-op for 2–6 players, with the rules run on the server',
      'Touch controls and quality settings that hold up on mid-range phones',
    ],
    tools: ['Godot 4', 'Unity 6', 'Netcode for GameObjects', 'Blender'],
    proof: ['the-ascent', 'hollow-hours'],
  },
  {
    id: 'apps',
    name: 'AR & Android apps',
    color: '#ffd400',
    body: 'Native Android apps that make real use of the camera and sensors: augmented reality, on-device machine learning, and screens that stay clear and simple in real-world light.',
    items: [
      'AR measuring, scanning and placing objects in a room',
      'On-device ML: cutting out objects, recognising what the camera sees',
      'Clean, accessible interfaces in Jetpack Compose',
      'Google Play billing, subscriptions and ads',
      'Private by design: no account, nothing uploaded',
    ],
    tools: ['Kotlin', 'Jetpack Compose', 'ARCore', 'ML Kit', 'Play Billing'],
    proof: ['spaceview'],
  },
  {
    id: 'web',
    name: 'Real-time 3D & web',
    color: '#5aa9ff',
    body: 'Interactive 3D in the browser and fast, search-friendly websites. The rainy city at the top of this page is three.js running in a background thread, and this site scores 100 on Lighthouse on phones and desktops.',
    items: [
      'three.js and WebGL scenes with custom shaders',
      'Studio, product and launch websites',
      'Core Web Vitals, accessibility and technical SEO',
      'Share cards, structured data and sitemaps',
      'Hosting and automatic deploys on Vercel, Render and GitHub',
    ],
    tools: ['three.js', 'WebGL / GLSL', 'Vercel', 'GitHub Actions'],
    proof: ['site'],
  },
  {
    id: 'launch',
    name: 'Build, test & launch',
    color: '#3ddc84',
    body: 'The part that gets a project out of the door: automatic builds and tests, performance work on modest hardware, and everything the stores ask for.',
    items: [
      'Android and Windows builds made automatically on every change',
      'Automated test suites and multiplayer smoke tests',
      'Profiling on budget laptops and mid-range phones',
      'Store listings, screenshots and privacy policies',
      'Google Play testing tracks and releases',
    ],
    tools: ['GitHub Actions', 'Gradle', 'Play Console'],
    proof: ['the-ascent', 'spaceview'],
  },
];

// How a project runs, in four steps.
export const steps = [
  { title: 'Prototype first', body: 'We start with something you can play or hold in your hand, not a long document. It answers the big questions early, while changes are cheap.' },
  { title: 'Build in the open', body: 'You get working builds on your own phone or PC as we go, so you always see where the project really is.' },
  { title: 'Test on real hardware', body: 'We profile on modest laptops and mid-range phones, because that is what most people own.' },
  { title: 'Launch and look after it', body: 'Store listing, screenshots and privacy policy, then updates and fixes once real players arrive.' },
];

// About: the numbers. 'count' animates from 0 when the number is a plain integer.
export const stats = [
  { value: '03', count: 3, text: 'Products in active development: two games and an AR app' },
  { value: '02', count: 2, text: 'Game engines we ship on: Godot and Unity' },
  { value: '2–6', text: 'Players in online co-op, in Hollow Hours' },
  { value: '100', count: 100, text: 'Lighthouse score for this site, on phone and desktop' },
];

// What we care about. Three short principles on the home page.
export const principles = [
  {
    title: 'Atmosphere is the work',
    body: 'Rain on a Mumbai tower, lanterns in an empty Tokyo alley. We spend our time on light, sound and silence, because that is what you remember.',
  },
  {
    title: 'Your phone, your data',
    body: 'No account to play or measure. Photos and measurements are processed on the device and never uploaded, so we cannot lose them.',
  },
  {
    title: 'Honest numbers',
    body: 'If a result can be wrong, we show by how much. If we cannot know, we say so instead of guessing. Our games are fair in the same way: the clues are always there.',
  },
];

// Studio log, newest first. Keep entries short and dated.
export const log = [
  { date: '2026-12', label: 'Dec 2026', text: 'Hollow Hours reaches version 0.2: the night loop, the Last Train and the first hunter trial.' },
  { date: '2026-11', label: 'Nov 2026', text: 'The Ascent’s first public build, version 0.11, goes up on GitHub for Android and Windows.' },
  { date: '2026-11', label: 'Nov 2026', text: 'SpaceView enters closed testing on Google Play.' },
];
