// Writes public/widget/: the dashboard card, the expanded view and their offline sample.
// Set WIDGET_ENDPOINT to the deployed Worker, e.g. https://g2-stoic.<you>.workers.dev/today
import { mkdirSync, writeFileSync } from 'node:fs';
import { QUOTES } from '../src/quotes';
import { TILE, widgetPayload } from '../src/widget';

// .example never resolves, so an unconfigured build shows its sample and calls nobody.
const endpoint = process.env.WIDGET_ENDPOINT ?? 'https://g2-stoic.example/today';
if (!process.env.WIDGET_ENDPOINT) console.warn('WIDGET_ENDPOINT is not set: the widget will only show its sample quote.');

let id = 0;
const box = (containerName: string, xPosition: number, yPosition: number, width: number, height: number) =>
  ({ containerID: ++id, containerName, xPosition, yPosition, width, height });
const view = (textObject: object[], imageObject: object[]) =>
  ({ containerTotalNum: textObject.length + imageObject.length, textObject, imageObject });

const card = view(
  [box('author', 120, 8, 224, 56), box('date', 120, 66, 224, 28), box('quote', 12, 116, 332, 168)],
  [box('cardPortrait', 12, 8, TILE, 88), box('divider0', 12, 96, TILE, 20), box('divider1', 12 + TILE, 96, TILE, 20)],
);
id = 0;
// One image holds the same expanded portrait, freeing room for the divider within the four-image limit.
const expanded = view(
  [box('date', 212, 4, 352, 28), box('quote', 212, 32, 352, 168), box('author', 212, 224, 352, 28), box('source', 212, 252, 352, 28)],
  [
    box('expandedPortrait', 4 + 48, 48 + 48, TILE, TILE),
    box('divider0', 212, 202, TILE, 20),
    box('divider1', 212 + TILE, 202, TILE, 20),
  ],
);

const fields = ['date', 'quote', 'author', 'source', 'cardPortrait', 'expandedPortrait', 'divider0', 'divider1'];
const sampleDay = QUOTES.findIndex((q) => q.source === 'Meditations 4.3');
const sample = widgetPayload(sampleDay);
const INTERVAL = 900;
const response = { ...Object.fromEntries(fields.map((f) => [f, sample[f]])), date: 'G2 Stoic' };
const manifest = {
  layout: 'layout.json',
  config: { timezone: { type: 'string', source: { localStorage: 'timezone' }, required: false } },
  interval: { seconds: INTERVAL }, // the upload portal wants this to match data.interval
  data: {
    interval: INTERVAL,
    endpoint,
    request: { method: 'GET', url: endpoint, query: { tz: { from: 'config.timezone' } } },
    responseMap: Object.fromEntries(fields.map((f) => [f, `$.${f}`])),
  },
  // First paint allows 32 UTF-8 bytes of text per container.
  defaultData: { config: {}, response: { ...response, quote: 'Life is opinion.' } },
  bindings: Object.fromEntries(fields.map((f) => [f, { from: `data.${f}` }])),
};

mkdirSync('public/widget', { recursive: true });
writeFileSync('public/widget/layout.json', JSON.stringify({ card, expanded }, null, 2) + '\n');
writeFileSync('public/widget/manifest.json', JSON.stringify(manifest, null, 2) + '\n');
// The "Add Widget" card in the Even app has room for the whole quote.
writeFileSync('public/widget/fixture.json', JSON.stringify({ config: {}, response }, null, 2) + '\n');
