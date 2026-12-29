import { WIDGET_CARD_PORTRAIT, WIDGET_EXPANDED_PORTRAIT, crop, drawPortraitAt, forLens, meander } from './portraits';
import { encodePng, toBase64 } from './png';
import { NAMES, THEMES, dateLabel, quoteFor } from './quotes';

/** Dashboard images are at most 100px a side. The 72 px portrait fits in one tile. */
export const TILE = 96;

export function widgetPayload(day: number): Record<string, string> {
  const q = quoteFor(day);
  const { mood, practice } = THEMES[q.theme];
  const face = forLens(drawPortraitAt(q.sage, mood, false, WIDGET_CARD_PORTRAIT));
  const large = forLens(drawPortraitAt(q.sage, mood, false, WIDGET_EXPANDED_PORTRAIT));
  const tile = (x: number, y: number) => toBase64(encodePng(crop(large, x * TILE, y * TILE, TILE, TILE)));
  // The same Greek-key divider as the glasses app, split into widget-sized images.
  const bar = meander(12, 2, 3);
  const barData = new Uint8Array(bar.width * 20);
  barData.set(bar.data, 4 * bar.width);
  const divider = { width: bar.width, height: 20, data: barData };
  const half = (i: number) => toBase64(encodePng(crop(divider, i * TILE, 0, TILE, 20)));
  return {
    divider0: half(0),
    divider1: half(1),
    cardPortrait: toBase64(encodePng(crop(face, 0, 0, TILE, 88))),
    expandedPortrait: toBase64(encodePng(crop(large, 48, 48, TILE, TILE))),
    date: dateLabel(day),
    quote: q.text,
    author: NAMES[q.sage],
    source: q.source,
    practice,
    portrait: toBase64(encodePng(face)),
    p0: tile(0, 0),
    p1: tile(1, 0),
    p2: tile(0, 1),
    p3: tile(1, 1),
  };
}
