// Contact sheet of every sage and mood, for reviewing the art: npx tsx scripts/sheet.ts out.png
import { writeFileSync } from 'node:fs';
import { encodePng } from '../src/png';
import { MOODS, SAGES, SIZE, drawPortrait, scale, type Gray } from '../src/portraits';

const k = 4;
const cell = SIZE * k + 8;
const cols = MOODS.length + 1; // last column is the blink frame
const sheet: Gray = { width: cell * cols, height: cell * SAGES.length, data: new Uint8Array(cell * cols * cell * SAGES.length) };
SAGES.forEach((sage, row) => {
  for (let col = 0; col < cols; col++) {
    const img = scale(drawPortrait(sage, MOODS[col] ?? 'calm', col === MOODS.length), k);
    for (let y = 0; y < img.height; y++) {
      sheet.data.set(img.data.subarray(y * img.width, (y + 1) * img.width), (row * cell + y) * sheet.width + col * cell);
    }
  }
});
writeFileSync(process.argv[2] ?? 'sheet.png', encodePng(sheet));
