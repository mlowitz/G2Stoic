import { crop, drawPortrait, forLens, scale } from './portraits';
import { encodePng, toBase64 } from './png';
import { NAMES, THEMES, dateLabel, quoteFor } from './quotes';

/** Dashboard images are at most 100px a side, so the large portrait is four tiles. */
export const TILE = 96;

export function widgetPayload(day: number): Record<string, string> {
  const q = quoteFor(day);
  const { mood, practice } = THEMES[q.theme];
  const face = forLens(drawPortrait(q.sage, mood));
  const large = scale(face, 4);
  const tile = (x: number, y: number) => toBase64(encodePng(crop(large, x * TILE, y * TILE, TILE, TILE)));
  return {
    date: dateLabel(day),
    quote: q.text,
    author: NAMES[q.sage],
    source: q.source,
    practice,
    portrait: toBase64(encodePng(scale(face, 2))),
    p0: tile(0, 0),
    p1: tile(1, 0),
    p2: tile(0, 1),
    p3: tile(1, 1),
  };
}
