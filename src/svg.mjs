// Inline SVG illustrations. Inline art costs no extra requests and scales to any screen,
// which keeps the hero fast on phones. One visual language: a bay at dusk, ink lines, one ember accent.

export const heroScene = () => `
<svg class="hero-art" viewBox="0 0 1600 1000" preserveAspectRatio="xMaxYMax slice" aria-hidden="true" focusable="false">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#1b2036"/>
      <stop offset=".55" stop-color="#3b3456"/>
      <stop offset=".8" stop-color="#8a5468"/>
      <stop offset="1" stop-color="#e3946a"/>
    </linearGradient>
    <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#c47b66"/>
      <stop offset=".35" stop-color="#4a3c58"/>
      <stop offset="1" stop-color="#151a2c"/>
    </linearGradient>
    <radialGradient id="glow">
      <stop offset=".45" stop-color="#f6d6b0" stop-opacity=".35"/>
      <stop offset="1" stop-color="#f6d6b0" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1600" height="1000" fill="url(#sky)"/>
  <g fill="#f4efe6" opacity=".6">
    <circle cx="210" cy="90" r="1.6"/><circle cx="420" cy="260" r="1.2"/><circle cx="640" cy="70" r="1.4"/>
    <circle cx="930" cy="180" r="1.1"/><circle cx="1180" cy="60" r="1.6"/><circle cx="1420" cy="150" r="1.2"/>
    <circle cx="1520" cy="330" r="1"/><circle cx="1290" cy="420" r="1.2"/><circle cx="1050" cy="380" r="1"/>
    <circle cx="1560" cy="40" r="1.4"/><circle cx="1360" cy="250" r="1"/><circle cx="760" cy="310" r="1"/>
  </g>
  <g transform="translate(0 240)">
    <circle cx="1250" cy="440" r="150" fill="url(#glow)"/>
    <circle cx="1250" cy="440" r="58" fill="#f6d6b0"/>
    <path d="M0 470 L120 430 L250 452 L390 400 L520 440 L640 418 L760 446 L900 404 L1040 438 L1180 442 L1320 450 L1460 412 L1600 440 V520 H0Z" fill="#5a3f5c"/>
    <path d="M0 500 Q180 462 360 488 T720 480 T1080 492 T1440 474 T1600 486 V530 H0Z" fill="#3e2f4c"/>
    <rect y="520" width="1600" height="240" fill="url(#sea)"/>
    <g stroke="#f6d6b0" stroke-linecap="round" opacity=".55">
      <path d="M1200 548 H1300" stroke-width="3"/><path d="M1180 572 H1320" stroke-width="2"/>
      <path d="M1215 598 H1285" stroke-width="2"/><path d="M1190 630 H1310" stroke-width="1.5"/>
      <path d="M1230 668 H1270" stroke-width="1.5"/>
    </g>
    <g stroke="#f4efe6" stroke-width="1.2" stroke-linecap="round" opacity=".18" fill="none">
      <path d="M80 590 q30 -6 60 0 t60 0"/><path d="M420 640 q30 -6 60 0 t60 0"/><path d="M780 700 q30 -6 60 0 t60 0"/>
      <path d="M300 720 q30 -6 60 0 t60 0"/><path d="M1420 690 q30 -6 60 0 t60 0"/>
    </g>
    <g class="boat" transform="translate(1390 566)">
      <path d="M0 0 H120 L104 22 H14Z" fill="#141826"/>
      <path d="M58 0 V-92" stroke="#141826" stroke-width="4"/>
      <path d="M62 -88 L112 -8 H62Z" fill="#141826"/>
      <circle cx="20" cy="-8" r="5" fill="#ffc46b"/>
      <circle cx="20" cy="-8" r="14" fill="#ffc46b" opacity=".2"/>
    </g>
    <g class="lark" transform="translate(900 250)">
      <path d="M0 0 C14 -18 30 -22 44 -8 C56 -24 76 -26 92 -12 C74 -14 60 -6 48 8 C40 0 24 -4 0 0Z" fill="#141826"/>
    </g>
    <g class="lark lark-2" transform="translate(1400 300) scale(.6)">
      <path d="M0 0 C14 -18 30 -22 44 -8 C56 -24 76 -26 92 -12 C74 -14 60 -6 48 8 C40 0 24 -4 0 0Z" fill="#141826"/>
    </g>
  </g>
</svg>`;

const ruleArt = {
  offline: `
    <path d="M18 92 Q80 72 142 92" class="ln"/>
    <path d="M40 92 Q80 60 120 92" class="fill-ink"/>
    <path d="M78 70 V36" class="ln"/><path d="M80 38 L104 58 H80Z" class="fill-accent"/>
    <path d="M26 104 q10 -4 20 0 t20 0 M96 108 q10 -4 20 0 t20 0" class="ln thin"/>
    <path d="M118 22 l16 16 M134 22 l-16 16" class="ln thin"/>`,
  phone: `
    <rect x="56" y="16" width="48" height="88" rx="8" class="ln"/>
    <path d="M72 24 H88" class="ln thin"/>
    <path d="M70 70 V58 a10 10 0 0 1 20 0 V70" class="ln"/>
    <rect x="66" y="68" width="28" height="22" rx="3" class="fill-accent"/>`,
  scale: `
    <path d="M80 18 V100 M56 100 H104 M28 34 H132" class="ln"/>
    <path d="M28 34 L12 70 H44Z M132 34 L116 70 H148Z" class="ln thin"/>
    <path d="M12 70 a16 8 0 0 0 32 0Z" class="fill-ink"/><path d="M116 70 a16 8 0 0 0 32 0Z" class="fill-accent"/>
    <circle cx="80" cy="18" r="5" class="fill-accent"/>`,
  lark: `
    <path d="M14 96 Q70 84 146 90" class="ln"/>
    <path d="M58 88 C56 70 66 56 84 54 C94 46 106 46 110 54 L122 52 L112 60 C110 76 96 88 76 88Z" class="fill-ink"/>
    <circle cx="103" cy="55" r="2.4" fill="#f4efe6"/>
    <path d="M74 88 L70 98 M84 88 L84 98" class="ln thin"/>
    <path d="M30 40 q8 -8 16 0 q8 -8 16 0" class="ln thin accent"/>`,
};

export const ruleSvg = (key) =>
  `<svg class="rule-art" viewBox="0 0 160 120" aria-hidden="true" focusable="false">${ruleArt[key]}</svg>`;

const marks = {
  spaceview: `
    <path d="M14 26 V14 H26 M54 14 H66 V26 M66 54 V66 H54 M26 66 H14 V54" class="m-ln"/>
    <path d="M40 30 V50 M30 40 H50 M31 56 H49" class="m-ln m-acc"/>`,
  gridlark: `
    <rect x="14" y="14" width="52" height="52" rx="3" class="m-ln"/>
    <path d="M31.3 14 V66 M48.6 14 V66 M14 31.3 H66 M14 48.6 H66" class="m-ln m-thin"/>
    <path d="M33 45 L36 35 L40 41 L44 35 L47 45Z" class="m-fill-acc"/>`,
  tashlark: `
    <rect x="16" y="20" width="30" height="42" rx="4" transform="rotate(-12 31 41)" class="m-ln"/>
    <rect x="34" y="16" width="30" height="42" rx="4" transform="rotate(10 49 37)" class="m-fill-paper m-ln"/>
    <path d="M49 28 C43 35 40 38 44 42 C46 44 48 43 49 41 C50 43 52 44 54 42 C58 38 55 35 49 28Z M49 40 L47 47 H51Z" class="m-fill-acc"/>`,
  formlark: `
    <path d="M20 12 H50 L62 24 V68 H20Z M50 12 V24 H62" class="m-ln"/>
    <path d="M28 34 H52 M28 42 H46" class="m-ln m-thin"/>
    <circle cx="48" cy="56" r="11" class="m-fill-acc"/>
    <path d="M43 56 L47 60 L54 52" class="m-ln m-paper"/>`,
  'the-ascent': `
    <path d="M26 68 V20 L40 10 L54 20 V68" class="m-ln"/>
    <path d="M18 68 H62" class="m-ln"/>
    <rect x="33" y="24" width="5" height="6" class="m-fill-acc"/><rect x="42" y="36" width="5" height="6" class="m-fill-acc"/>
    <rect x="33" y="48" width="5" height="6" class="m-fill-ink"/><rect x="42" y="56" width="5" height="12" class="m-fill-ink"/>`,
  'hollow-hours': `
    <path d="M50 14 A22 22 0 1 0 64 48 A18 18 0 1 1 50 14Z" class="m-fill-acc"/>
    <path d="M10 66 H70 M16 66 V54 H24 V66 M28 66 V46 H38 V66 M56 66 V50 H64 V66" class="m-ln"/>`,
};

export const markSvg = (slug, size = 80) =>
  `<svg class="mark" width="${size}" height="${size}" viewBox="0 0 80 80" aria-hidden="true" focusable="false">${marks[slug]}</svg>`;

export const logoSvg = () => `
<svg class="logo-mark" width="28" height="28" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
  <rect width="32" height="32" rx="7" fill="#1b2036"/>
  <circle cx="21" cy="12" r="4" fill="#e3946a"/>
  <path d="M5 23 C9 18 13 17 17 20 C20 16 24 15 28 17 C24 18 21 20 19 24 C15 21 10 21 5 23Z" fill="#f4efe6"/>
</svg>`;
