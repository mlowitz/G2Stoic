import { writeFileSync, mkdirSync } from 'node:fs';
import { encodePng } from '../src/png';
import { GLASSES_PORTRAIT, MOODS, SAGES, drawPortrait, drawPortraitAt, forLens, scale, type Gray } from '../src/portraits';

const out = process.argv[2] ?? '/workspace/g2-stoic/renders';
mkdirSync(out, { recursive: true });

function blank(width: number, height: number): Gray {
  return { width, height, data: new Uint8Array(width * height) };
}
function blit(dst: Gray, src: Gray, x0: number, y0: number) {
  for (let y = 0; y < src.height; y++) {
    dst.data.set(src.data.subarray(y * src.width, (y + 1) * src.width), (y0 + y) * dst.width + x0);
  }
}
function green(img: Gray): Uint8Array {
  // Simulate the G2: grey levels become green on black.
  const rgba = new Uint8Array(img.width * img.height * 4); // not used; png encoder is grey
  return rgba;
}
void green;

const cell = 288;
const gap = 12;
const cols = SAGES.length;
const before = blank(cols * (cell + gap) + gap, cell + gap * 2);
const after = blank(cols * (cell + gap) + gap, cell + gap * 2);
SAGES.forEach((sage, i) => {
  const old = scale(forLens(drawPortrait(sage, 'calm')), 5);
  const neu = forLens(drawPortraitAt(sage, 'calm', false, GLASSES_PORTRAIT));
  blit(before, old, gap + i * (cell + gap), gap);
  blit(after, neu, gap + i * (cell + gap), gap);
});
writeFileSync(out + '/portraits-before.png', encodePng(before));
writeFileSync(out + '/portraits-after.png', encodePng(after));

const side = blank(before.width, before.height * 2 + gap);
blit(side, before, 0, 0);
blit(side, after, 0, before.height + gap);
writeFileSync(out + '/portraits-side-by-side.png', encodePng(side));

// Mood sheet, after.
const moods = blank(MOODS.length * (cell + gap) + gap, SAGES.length * (cell + gap) + gap);
SAGES.forEach((sage, row) => {
  MOODS.forEach((mood, col) => {
    blit(moods, forLens(drawPortraitAt(sage, mood, false, GLASSES_PORTRAIT)), gap + col * (cell + gap), gap + row * (cell + gap));
  });
});
writeFileSync(out + '/portraits-after-moods.png', encodePng(moods));
console.log('wrote', out);
