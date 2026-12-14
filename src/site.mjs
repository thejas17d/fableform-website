// All site content lives here. Edit this file to change copy, products or the studio log.
// Pages are generated from it by scripts/build.mjs.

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
  tagline: 'Offline-first apps and games from India',
  description:
    'Fableform Labs is an independent studio in India making offline-first Android apps and games: no account, your data stays on your phone, and honest numbers.',
  themeColor: '#1b2036',
};

// Statuses are kept factual. Update them as products ship.
export const products = [
  {
    slug: 'spaceview',
    no: '01',
    name: 'SpaceView',
    kind: 'App',
    category: 'UtilitiesApplication',
    platform: 'Android',
    status: 'Closed testing on Google Play',
    stage: 'testing',
    color: '#2f6f8f',
    line: 'Measure with your camera. Every number shows its ±.',
    summary:
      'An AR measuring tool that turns your phone’s camera into a tape measure, rangefinder and room planner. It shows the likely error next to every result, and says “out of range” instead of guessing.',
    seoTitle: 'SpaceView — AR measuring app for Android',
    seoDescription:
      'SpaceView measures length, height, area and distance with your Android camera, and shows the ± error next to every number. Private, no account.',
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
      ['Platform', 'Android, with Google Play Services for AR'],
      ['Price', 'Free with ads · Pro subscription or 30-day pass'],
      ['Status', 'Closed testing on Google Play'],
    ],
    links: [['Privacy policy', 'https://thejas17d.github.io/SpaceView/privacy/']],
    image: { src: '/images/spaceview-measure.webp', w: 540, h: 960, alt: 'SpaceView’s “How far?” screen in a café, reading 6.4 m ± 0.12 m with a Fair accuracy badge' },
    icon: { src: '/images/spaceview-icon.webp', w: 192, h: 192 },
  },
  {
    slug: 'gridlark',
    no: '02',
    name: 'Gridlark',
    kind: 'Game',
    category: 'GameApplication',
    genre: 'Puzzle',
    platform: 'Android',
    status: 'In development',
    stage: 'dev',
    color: '#8a5a2b',
    line: 'Four daily logic puzzles. One answer each. No guessing.',
    summary:
      'A fresh set of four logic puzzles every day: Crowns, Sun & Moon, Trail and Sudoku. Every phone gets the same puzzles on the same date, and every puzzle can be solved by reasoning alone.',
    seoTitle: 'Gridlark — daily offline logic puzzles',
    seoDescription:
      'Gridlark serves four new logic puzzles every day: Crowns, Sun & Moon, Trail and Sudoku. One solution each, solvable without guessing, fully offline.',
    sections: [
      {
        h: 'The daily issue',
        items: [
          'Four puzzles a day, numbered like a newspaper issue.',
          'Difficulty follows the week: gentle early, tricky by the weekend.',
          'A practice mode for when one issue a day is not enough.',
        ],
      },
      {
        h: 'Fair puzzles',
        items: [
          'Every puzzle has exactly one solution.',
          'Every one can be solved by logic alone.',
          'Everyone plays the same puzzles on the same date.',
        ],
      },
      {
        h: 'No strings',
        items: [
          'Works offline, with no account and no server.',
          'Considerate ads, and a one-time purchase to remove them.',
        ],
      },
    ],
    facts: [
      ['Platform', 'Android'],
      ['Puzzles', 'Crowns · Sun & Moon · Trail · Sudoku'],
      ['Status', 'In development'],
    ],
  },
  {
    slug: 'tashlark',
    no: '03',
    name: 'Tashlark',
    kind: 'Game',
    category: 'GameApplication',
    genre: 'Card',
    platform: 'Android',
    status: 'In development',
    stage: 'dev',
    color: '#9b2f3a',
    line: 'Indian card games against sharp computer players.',
    summary:
      'Call Break, 29, Court Piece and Mendikot in one offline app. The computer players think ahead by playing out many possible hands before each move.',
    seoTitle: 'Tashlark — Call Break, 29 and Mendikot offline',
    seoDescription:
      'Tashlark brings Call Break, 29, Court Piece and Mendikot to Android, played offline against computer players that think ahead. No gambling, no account.',
    sections: [
      {
        h: 'Four classics',
        items: [
          'Call Break: bid your tricks, then make them.',
          '29: the bidding and trump game played across India.',
          'Court Piece and Mendikot: partnership games of tens and trumps.',
        ],
      },
      {
        h: 'Players worth beating',
        items: [
          'Computer players simulate many possible deals before every card.',
          'Every game can be saved and resumed exactly where you left it.',
        ],
      },
      {
        h: 'Just the cards',
        items: ['Fully offline. No account.', 'No betting, coins or gambling of any kind.'],
      },
    ],
    facts: [
      ['Platform', 'Android'],
      ['Games', 'Call Break · 29 · Court Piece · Mendikot'],
      ['Status', 'In development'],
    ],
  },
  {
    slug: 'formlark',
    no: '04',
    name: 'Formlark',
    kind: 'App',
    category: 'UtilitiesApplication',
    platform: 'Android',
    status: 'In development',
    stage: 'dev',
    color: '#2e5aa8',
    line: 'Photos and documents that pass the upload check the first time.',
    summary:
      'An offline kit for exam, government and passport forms in India. It makes photos, signatures, thumb impressions and PDFs fit the exact pixel size, file-size window and DPI a form asks for, and shows a pass or fail checklist.',
    seoTitle: 'Formlark — exam & form photo resizer, offline',
    seoDescription:
      'Formlark resizes photos, signatures and PDFs to the exact pixels, KB range and DPI that Indian exam and government forms require. Offline; nothing is uploaded.',
    sections: [
      {
        h: 'Exact, not close',
        items: [
          'Hits the exact width and height in pixels.',
          'Lands the file size inside the form’s KB window.',
          'Writes the DPI the form expects.',
        ],
      },
      {
        h: 'Everything a form asks for',
        items: [
          'Photos, signatures, thumb impressions and declarations.',
          'Joins pages into a PDF that stays under the size limit.',
          'Presets for common exams and applications, with a pass or fail checklist.',
        ],
      },
      {
        h: 'Your documents stay with you',
        items: ['Works offline.', 'Aadhaar, PAN and other documents are never uploaded anywhere.'],
      },
    ],
    facts: [
      ['Platform', 'Android'],
      ['Made for', 'Exam, government, passport and visa forms'],
      ['Status', 'In development'],
    ],
  },
  {
    slug: 'the-ascent',
    no: '05',
    name: 'The Ascent',
    kind: 'Game',
    category: 'GameApplication',
    genre: 'Horror',
    platform: 'Android and Windows',
    status: 'Development builds',
    stage: 'build',
    color: '#5a4a7a',
    line: 'Eight floors. The rules on the wall are not always true.',
    summary:
      'A first-person paranormal horror game set in Meridian Tower. Each floor posts its rules, and each rule may be true, incomplete or a lie. Read the clues, keep your dread in check, and climb.',
    seoTitle: 'The Ascent — paranormal horror game',
    seoDescription:
      'The Ascent is a first-person horror game in Meridian Tower: eight floors, rule boards that lie, a Supervisor that learns, and a Dread meter instead of health.',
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
      ['Platform', 'Android and Windows'],
      ['Engine', 'Godot 4'],
      ['Status', 'Playable development builds'],
    ],
    links: [['Builds and source on GitHub', 'https://github.com/thejas17d/The-ASCENT']],
  },
  {
    slug: 'hollow-hours',
    no: '06',
    name: 'Hollow Hours',
    kind: 'Game',
    category: 'GameApplication',
    genre: 'Survival',
    platform: 'Android',
    status: 'Early development',
    stage: 'build',
    color: '#b5482b',
    line: 'An emptied Tokyo. A night of trials. Get your friends through it.',
    summary:
      'A co-op survival game for two to six players on mobile, set in a Tokyo that has emptied overnight. Survivors explore districts, scavenge, and clear lethal trials together, some built on traditional Japanese children’s games.',
    seoTitle: 'Hollow Hours — co-op survival game for mobile',
    seoDescription:
      'Hollow Hours is a 2–6 player co-op survival game for mobile, set in an emptied Tokyo. Explore, scavenge and clear lethal trials together. In early development.',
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
    ],
    facts: [
      ['Platform', 'Android'],
      ['Players', '2–6, online co-op'],
      ['Status', 'Early development'],
    ],
    links: [['Source on GitHub', 'https://github.com/thejas17d/HollowHours']],
  },
];

// Our four rules. Rendered as the layered explainer on the home page.
export const rules = [
  {
    title: 'It works offline',
    body: 'Our apps need no account and no server to do their job. Puzzles, card games and measuring all work in airplane mode.',
    art: 'offline',
  },
  {
    title: 'Your data stays on your phone',
    body: 'Photos, documents and measurements are processed on the device. We do not upload them, so we cannot lose them.',
    art: 'phone',
  },
  {
    title: 'Numbers come with their error',
    body: 'If a result can be wrong, we show by how much. If we cannot know, we say so instead of guessing.',
    art: 'scale',
  },
  {
    title: 'Ads that keep out of the way',
    body: 'Ads never cover the camera, a puzzle or a hand of cards. Where there are ads, a fair purchase removes them.',
    art: 'lark',
  },
];

// Studio log, newest first. Keep entries short and dated.
export const log = [
  { date: '2026-12', label: 'Dec 2026', text: 'Hollow Hours reaches version 0.2: the night loop, the Last Train and the first hunter trial.' },
  { date: '2026-11', label: 'Nov 2026', text: 'SpaceView enters testing on Google Play. The Ascent’s first public build, version 0.11, goes up on GitHub.' },
  { date: '2026-10', label: 'Oct 2026', text: 'Work starts on Gridlark, Tashlark and Formlark, three offline Android apps.' },
];
