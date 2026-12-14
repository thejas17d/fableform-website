// Writes docs/gtm-container.json: a Google Tag Manager container to import (Admin -> Import container).
// It sets up GA4 for this site: the Google tag on every page, one GA4 event tag for the site's own events
// (see src/main.js -> track()), and scroll-depth events. Run: node tools/make_gtm.mjs
// The GA4 measurement ID comes from src/site.mjs (analytics.ga4); if empty, a placeholder is written and
// you change the "GA4 Measurement ID" variable in GTM after importing.
import { writeFileSync, mkdirSync } from 'node:fs';
import { analytics } from '../src/site.mjs';

const ga4 = analytics.ga4 || 'G-XXXXXXXXXX';
const ids = { account: '0', container: '0' };
const base = (extra) => ({ accountId: ids.account, containerId: ids.container, ...extra });
const T = (key, value) => ({ type: 'TEMPLATE', key, value });
const row = (parameter, parameterValue) => ({ type: 'MAP', map: [T('parameter', parameter), T('parameterValue', parameterValue)] });

// Events pushed by the site, and the parameters they carry
const EVENTS = ['generate_lead', 'copy_email', 'cta_click', 'select_content', 'external_link', 'section_view', 'view_screenshot', 'motion_toggle', 'hero_3d'];
const PARAMS = ['label', 'location', 'link_url', 'product', 'section', 'state', 'result', 'method', 'content_type', 'content_id', 'index', 'page_type'];

let vid = 1;
const variable = [
  base({ variableId: String(vid++), name: 'GA4 Measurement ID', type: 'c', parameter: [T('value', ga4)] }),
  ...PARAMS.map((p) =>
    base({
      variableId: String(vid++),
      name: `DL - ${p}`,
      type: 'v',
      parameter: [{ type: 'INTEGER', key: 'dataLayerVersion', value: '2' }, { type: 'BOOLEAN', key: 'setDefaultValue', value: 'false' }, T('name', p)],
    })
  ),
];

const trigger = [
  base({
    triggerId: '101',
    name: 'Site events',
    type: 'CUSTOM_EVENT',
    customEventFilter: [{ type: 'MATCH_REGEX', parameter: [T('arg0', '{{_event}}'), T('arg1', `^(${EVENTS.join('|')})$`)] }],
  }),
  base({
    triggerId: '102',
    name: 'Scroll 25/50/75',
    type: 'SCROLL_DEPTH',
    parameter: [
      { type: 'BOOLEAN', key: 'verticalThresholdOn', value: 'true' },
      T('verticalThresholdUnits', 'PERCENT'),
      T('verticalThresholdsPercent', '25,50,75'),
      { type: 'BOOLEAN', key: 'horizontalThresholdOn', value: 'false' },
      T('triggerStartOption', 'WINDOW_LOAD'),
    ],
  }),
];

const INIT_ALL_PAGES = '2147479573'; // built-in "Initialization - All Pages"
const tag = [
  base({
    tagId: '1',
    name: 'GA4 - Google tag',
    type: 'googtag',
    parameter: [
      T('tagId', '{{GA4 Measurement ID}}'),
      { type: 'LIST', key: 'configSettingsTable', list: [row('page_type', '{{DL - page_type}}'), row('product', '{{DL - product}}')] },
    ],
    firingTriggerId: [INIT_ALL_PAGES],
    tagFiringOption: 'ONCE_PER_EVENT',
  }),
  base({
    tagId: '2',
    name: 'GA4 - Site events',
    type: 'gaawe',
    parameter: [
      { type: 'BOOLEAN', key: 'sendEcommerceData', value: 'false' },
      T('eventName', '{{Event}}'),
      T('measurementIdOverride', '{{GA4 Measurement ID}}'),
      { type: 'LIST', key: 'eventSettingsTable', list: PARAMS.filter((p) => p !== 'page_type').map((p) => row(p, `{{DL - ${p}}}`)) },
    ],
    firingTriggerId: ['101'],
    tagFiringOption: 'ONCE_PER_EVENT',
  }),
  base({
    tagId: '3',
    name: 'GA4 - Scroll depth',
    type: 'gaawe',
    parameter: [
      { type: 'BOOLEAN', key: 'sendEcommerceData', value: 'false' },
      T('eventName', 'scroll_depth'),
      T('measurementIdOverride', '{{GA4 Measurement ID}}'),
      { type: 'LIST', key: 'eventSettingsTable', list: [row('percent_scrolled', '{{Scroll Depth Threshold}}')] },
    ],
    firingTriggerId: ['102'],
    tagFiringOption: 'ONCE_PER_EVENT',
  }),
];

const builtInVariable = [
  ['PAGE_URL', 'Page URL'],
  ['PAGE_HOSTNAME', 'Page Hostname'],
  ['PAGE_PATH', 'Page Path'],
  ['REFERRER', 'Referrer'],
  ['EVENT', 'Event'],
  ['SCROLL_DEPTH_THRESHOLD', 'Scroll Depth Threshold'],
  ['SCROLL_DEPTH_UNITS', 'Scroll Depth Units'],
  ['SCROLL_DEPTH_DIRECTION', 'Scroll Direction'],
].map(([type, name]) => base({ type, name }));

const out = {
  exportFormatVersion: 2,
  exportTime: new Date().toISOString().replace('T', ' ').slice(0, 19),
  containerVersion: base({
    path: 'accounts/0/containers/0/versions/0',
    containerVersionId: '0',
    container: base({ path: 'accounts/0/containers/0', name: 'Fableform Labs website', publicId: analytics.gtm || 'GTM-XXXXXXX', usageContext: ['WEB'] }),
    tag,
    trigger,
    variable,
    builtInVariable,
  }),
};
mkdirSync(new URL('../docs/', import.meta.url), { recursive: true });
writeFileSync(new URL('../docs/gtm-container.json', import.meta.url), JSON.stringify(out, null, 2) + '\n');
console.log(`Wrote docs/gtm-container.json (GA4 ID: ${ga4}${analytics.ga4 ? '' : ' — placeholder, set it in GTM after import'})`);
