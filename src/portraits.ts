import { GLASSES_SOURCES, WIDGET_SOURCES, type PortraitSource } from './portraitData';
/**
 * Original pixel-art portraits, drawn in code for the G2's 16 grey levels.
 * Black is transparent on the lens, so every figure is lit out of darkness.
 * Pure module: runs in the WebView, in the widget Worker and in tests.
 */
export const SAGES = ['marcus', 'epictetus', 'seneca', 'zeno', 'cleanthes'] as const;
export type Sage = (typeof SAGES)[number];

export const MOODS = ['calm', 'stern', 'warm', 'grave', 'wonder', 'resolve'] as const;
export type Mood = (typeof MOODS)[number];

/** Portraits are SIZE x SIZE cells, scaled by whole numbers so pixels stay crisp. */
export const SIZE = 48;

export interface Gray {
  width: number;
  height: number;
  /** One byte per pixel, always a multiple of 17 (the 16 display levels). */
  data: Uint8Array;
}

interface Look {
  /** Hair: how far the mass stands off the skull, and the y where it starts on the brow. */
  hair: number;
  hairline: number;
  bald: boolean;
  curl: number;
  /** Beard: lowest y, half-width at the jaw; 0 means clean-shaven. */
  beard: number;
  beardWidth: number;
  /** Mean grey of hair and beard. */
  tone: number;
  faceWidth: number;
  wrinkles: number;
  band?: boolean;
  brooch?: boolean;
  staff?: boolean;
}

const LOOKS: Record<Sage, Look> = {
  marcus: { hair: 4.4, hairline: 12, bald: false, curl: 3.4, beard: 36, beardWidth: 9, tone: 7, faceWidth: 8.8, wrinkles: 1, brooch: true },
  epictetus: { hair: 2.8, hairline: 11, bald: false, curl: 2.6, beard: 42, beardWidth: 8.5, tone: 10, faceWidth: 8.2, wrinkles: 2, band: true, staff: true },
  seneca: { hair: 1.4, hairline: 10, bald: true, curl: 2.4, beard: 0, beardWidth: 0, tone: 9, faceWidth: 9.4, wrinkles: 3 },
  zeno: { hair: 2, hairline: 11, bald: false, curl: 2.2, beard: 40, beardWidth: 6.5, tone: 7.5, faceWidth: 7.9, wrinkles: 2 },
  cleanthes: { hair: 2.4, hairline: 9, bald: true, curl: 3, beard: 38, beardWidth: 10, tone: 11, faceWidth: 9.2, wrinkles: 1 },
};

const CX = 24;
const FACE_Y = 20;
const FACE_H = 12.5;

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

function hash(x: number, y: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
}

/** Shade of a head of curls: each cell of a jittered grid is one small lit lock. */
function curls(x: number, y: number, size: number, tone: number): number {
  const gx = Math.floor(x / size);
  const gy = Math.floor(y / size);
  let best = 9;
  let light = 0;
  for (let j = -1; j <= 1; j++) {
    for (let i = -1; i <= 1; i++) {
      const px = (gx + i + 0.2 + 0.6 * hash(gx + i, gy + j)) * size;
      const py = (gy + j + 0.2 + 0.6 * hash(gy + j, gx + i + 9)) * size;
      const d = Math.hypot(x - px, y - py) / size;
      if (d < best) {
        best = d;
        light = (px - x + (py - y)) / size;
      }
    }
  }
  return tone + light * 6 - (best > 0.55 ? 4 : 0);
}

/** Quantise to a short ramp: flat bands read as pixel art, smooth ones as mush. */
const RAMP = [0, 2, 4, 6, 8, 10, 12, 14, 15];
function band(v: number): number {
  let out = 0;
  for (const r of RAMP) if (Math.abs(r - v) < Math.abs(out - v)) out = r;
  return out;
}

export function drawPortrait(sage: Sage, mood: Mood, blink = false, features = true): Gray {
  const look = LOOKS[sage];
  const g = new Uint8Array(SIZE * SIZE);
  const put = (x: number, y: number, v: number) => {
    if (x >= 0 && y >= 0 && x < SIZE && y < SIZE) g[y * SIZE + x] = clamp(Math.round(v), 0, 15);
  };
  const shade = (x: number, y: number, by: number) => {
    if (x >= 0 && y >= 0 && x < SIZE && y < SIZE) put(x, y, g[y * SIZE + x]! + by);
  };

  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      const dx = x + 0.5 - CX;
      const dy = y + 0.5 - FACE_Y;
      const ax = Math.abs(dx);
      let v = 0;

      // Mantle: shoulders with folds running to the lit side.
      const top = 35 + Math.max(0, ax - 7) * 0.42;
      if (y >= top && ax < 23) {
        const fold = Math.sin((dx * 0.75 + y * 0.9) * (dx < 0 ? 1 : -0.8));
        v = 6 - dx * 0.12 + fold * 3.2 - (y - top < 1 ? -3 : 0);
        if (ax < 6 - (y - 35) * 0.8) v = 8 - dx * 0.4;
      }

      // Neck.
      if (ax < 5.6 && y >= 28 && y < 37 && !(y >= top && ax >= 5)) v = 7 - dx * 0.75 - (y < 35 ? 4 : 0);

      // Hair mass behind the face.
      const hw = look.faceWidth + look.hair;
      const hr = Math.hypot(dx / hw, (dy + 1) / (FACE_H + look.hair));
      const wob = 0.05 * (hash(Math.floor(x / 2), Math.floor(y / 2)) - 0.5) * look.hair;
      if (hr + wob < 1 && dy < 7) v = curls(x, y, look.curl, look.tone) - dx * 0.16;

      // Face: an egg that narrows to the jaw, lit from the upper left.
      const w = look.faceWidth * (dy > 3 ? 1 - ((dy - 3) / FACE_H) ** 2 * (look.beard ? 0.55 : 0.3) : 1);
      const fx = dx / w;
      const fy = dy / FACE_H;
      const r2 = fx * fx + fy * fy;
      const brow = look.bald ? 0 : look.hairline + ax * ax * 0.045 + hash(x, 3) * 1.4;
      if (r2 < 1 && y >= brow) {
        const nz = Math.sqrt(1 - r2);
        v = 3 + 11.5 * clamp(-fx * 0.5 - fy * 0.28 + nz * 0.78, 0, 1);
        if (look.bald && dy < -2 && ax > w - 2.2) v = curls(x, y, look.curl, look.tone);
      }

      // Beard: follows the jaw, leaves the mouth clear, tapers to its point.
      if (look.beard && y >= 23) {
        const t = (y - 23) / (look.beard - 23);
        const bw = (t < 0.35 ? look.faceWidth + 0.4 : look.beardWidth + 1) * Math.sqrt(Math.max(0, 1 - t ** 2.6));
        const inner = y < 27 ? look.faceWidth - 1.6 - (y - 23) * 0.7 : 0;
        if (t <= 1 && ax < bw && ax > inner) v = curls(x + 40, y, look.curl * 0.86, look.tone) - dx * 0.2;
      }
      put(x, y, band(v));
    }
  }

  // Ears, where the hair is short enough to show them.
  if (features && look.hair < 2.5) {
    const e = Math.floor(look.faceWidth);
    for (let y = 19; y < 24; y++) {
      put(CX - e - 1, y, y === 21 ? 6 : 11);
      put(CX + e, y, y === 21 ? 2 : 6);
    }
  }
  if (features && look.band) {
    for (let x = CX - 11; x < CX + 11; x++) {
      const y = 11 + Math.round(((x + 0.5 - CX) / 11) ** 2 * 2);
      put(x, y, x < CX + 4 ? 15 : 10);
      put(x, y + 1, x < CX + 4 ? 8 : 4);
    }
  }
  if (features && look.brooch) {
    for (const [x, y, v] of [[33, 42, 12], [34, 41, 15], [35, 41, 15], [36, 42, 10], [34, 42, 15], [35, 42, 12], [33, 43, 10], [34, 43, 12], [35, 43, 8], [36, 43, 6], [34, 44, 6], [35, 44, 6]] as const) put(x, y, v);
  }
  if (features && look.staff) {
    for (let y = 9; y < SIZE; y++) {
      put(42, y, 11);
      put(43, y, 5);
    }
    for (let x = 38; x < 47; x++) {
      put(x, 8, 13);
      put(x, 9, 6);
    }
  }

  if (features) drawExpression(put, shade, look, mood, blink);

  const data = new Uint8Array(SIZE * SIZE);
  for (let i = 0; i < g.length; i++) data[i] = g[i]! * 17;
  return { width: SIZE, height: SIZE, data };
}

type Plot = (x: number, y: number, v: number) => void;

/** Brow height per column from the nose outwards, eye opening, and mouth curve. */
const FACES: Record<Mood, { brow: number[]; open: number; mouth: number[]; frown: number; look: number }> = {
  calm: { brow: [16, 16, 15, 15, 16], open: 1, mouth: [0, 0, 0, 0], frown: 0, look: 0 },
  stern: { brow: [18, 17, 16, 16, 16], open: 1, mouth: [0, 0, 0, 1], frown: 2, look: 0 },
  warm: { brow: [16, 15, 15, 15, 16], open: 1, mouth: [1, 1, 0, -1], frown: 0, look: 0 },
  grave: { brow: [14, 15, 16, 16, 17], open: 1, mouth: [0, 0, 1, 2], frown: 1, look: 1 },
  wonder: { brow: [15, 14, 13, 13, 14], open: 2, mouth: [0, 0, 0, 0], frown: 0, look: -1 },
  resolve: { brow: [17, 16, 16, 15, 15], open: 1, mouth: [0, 0, 0, 0], frown: 1, look: 0 },
};

function drawExpression(put: Plot, shade: Plot, look: Look, mood: Mood, blink: boolean): void {
  const f = FACES[mood];
  // side -1 is the lit half. Columns count outwards from the nose.
  for (const side of [-1, 1]) {
    const col = (i: number) => (side < 0 ? CX - 3 - i : CX + 2 + i);
    const dim = side < 0 ? 0 : 2;
    f.brow.forEach((y, i) => {
      put(col(i), y, 2);
      put(col(i), y - 1, look.tone > 8 ? 13 - dim : 4);
    });
    // Socket, lids, white and pupil.
    for (let i = 0; i < 5; i++) shade(col(i), 18, -3);
    for (let i = 0; i < 5; i++) put(col(i), 19, i === 4 ? 4 : 2);
    if (blink) {
      for (let i = 0; i < 5; i++) put(col(i), 20, i === 0 || i === 4 ? 5 : 1);
      for (let i = 0; i < 5; i++) put(col(i), 19, 9 - dim);
    } else {
      const top = 19;
      if (f.open === 2) for (let i = 0; i < 5; i++) put(col(i), top - 1, i === 0 || i === 4 ? 5 : 2);
      for (let y = top + (f.open === 2 ? 0 : 1); y <= 21; y++) {
        for (let i = 0; i < 5; i++) put(col(i), y, i === 0 || i === 4 ? 6 - dim : 13 - dim * 2);
      }
      // A two-cell iris that touches the upper lid, with a catch-light on its left.
      const iris = side < 0 ? CX - 5 : CX + 3;
      const py = f.look > 0 ? 21 : top + (f.open === 2 ? 0 : 1);
      for (let y = py; y <= (f.open === 2 ? 20 : 21); y++) {
        put(iris, y, 1);
        put(iris + 1, y, 1);
      }
      if (f.look <= 0) put(iris, py, 9);
    }
    for (let i = 1; i < 4; i++) put(col(i), 22, 5 - dim);
    // Bags and crow's feet.
    if (look.wrinkles > 1) for (let i = 0; i < 3; i++) shade(col(i), 24, -3);
    if (look.wrinkles > 2) {
      shade(col(1), 26, -4);
      shade(col(1), 27, -4);
      shade(col(2), 28, -4);
    }
    if (mood === 'warm') for (let i = 1; i < 4; i++) put(col(i), 23, 14 - dim * 2);
  }

  // Furrows.
  for (let i = 0; i < f.frown; i++) put(CX - 1 + i, 15, 3);
  if (look.bald || look.wrinkles > 2) {
    const lift = mood === 'wonder' ? -2 : 0;
    for (let x = CX - 4; x < CX + 4; x++) shade(x, 13 + lift, -3);
    for (let x = CX - 3; x < CX + 3; x++) shade(x, 11 + lift, -2);
  }

  // Nose: bright ridge, shadowed right flank, nostrils.
  for (let y = 17; y < 26; y++) {
    put(CX - 1, y, 14);
    put(CX, y, y < 19 ? 10 : 12);
    put(CX + 1, y, y < 19 ? 7 : 5);
  }
  put(CX - 2, 24, 11); put(CX - 2, 25, 9); put(CX + 2, 24, 7); put(CX + 2, 25, 4);
  put(CX - 1, 25, 15); put(CX, 25, 13);
  for (let x = CX - 2; x < CX + 3; x++) put(x, 26, x === CX - 2 || x === CX + 1 ? 2 : 5);

  // Moustache.
  if (look.beard) {
    for (let i = 0; i < 6; i++) {
      const y = 27 + (i > 3 ? 1 : 0);
      put(CX - 1 - i, y, look.tone + (i % 2 ? 1 : 4));
      put(CX + i, y, look.tone + (i % 2 ? -2 : 1));
    }
  }

  // Chin.
  if (!look.beard) {
    for (let x = CX - 3; x < CX + 2; x++) put(x, 31, 12 - Math.abs(x - CX + 1));
    for (let x = CX - 4; x < CX + 4; x++) shade(x, 33, -1);
  }

  // Mouth.
  const my = 29;
  for (let i = 0; i < 4; i++) {
    const y = my + f.mouth[i]!;
    for (const x of [CX - 1 - i, CX + i]) {
      if (mood === 'wonder' && i < 2) {
        put(x, y, 0);
        put(x, y + 1, 0);
        put(x, y + 2, 11);
      } else {
        put(x, y, 1);
        if (i < 3) put(x, y + 1, (x < CX ? 12 : 9) - (look.beard ? 0 : 2));
      }
    }
  }
}

/**
 * The lens emits light in proportion to the level, so mid greys look almost
 * white. Darken them so the eye sees the shading that was drawn.
 */

/**
 * Draw the same portrait at `size` x `size` output pixels.
 * Shading is sampled continuously, so edges are one output pixel instead of a 5 px block.
 * Facial features stay the designed marks, stamped from the 48 px drawing.
 */
export function drawPortraitAt(sage: Sage, mood: Mood, blink: boolean, size: number): Gray {
  return renderBust(sage, mood, blink, size);
}

/** Glasses portrait: 288 px, one pixel per lens pixel. */
export const GLASSES_PORTRAIT = 288;
export const GLASSES_COLUMN = 260;
/** Widget card portrait container is 96 px. */
export const WIDGET_CARD_PORTRAIT = 96;
/** Widget expanded portrait is four 96 px tiles. */
export const WIDGET_EXPANDED_PORTRAIT = 192;

export function forLens(img: Gray): Gray {
  const data = img.data.map((v) => (v ? Math.max(1, Math.round((v / 255) ** 2 * 15)) * 17 : 0));
  return { ...img, data };
}

export function scale(img: Gray, k: number): Gray {
  const width = img.width * k;
  const height = img.height * k;
  const data = new Uint8Array(width * height);
  for (let y = 0; y < height; y++) {
    const row = Math.floor(y / k) * img.width;
    for (let x = 0; x < width; x++) data[y * width + x] = img.data[row + Math.floor(x / k)]!;
  }
  return { width, height, data };
}

export function crop(img: Gray, x0: number, y0: number, width: number, height: number): Gray {
  const data = new Uint8Array(width * height);
  for (let y = 0; y < height; y++) data.set(img.data.subarray((y0 + y) * img.width + x0, (y0 + y) * img.width + x0 + width), y * width);
  return { width, height, data };
}

/** A strip of Greek key, `cells` repeats wide, used to divide quote from source. */
export function meander(cells: number, k: number, level = 7): Gray {
  const key = ['11111110', '10000010', '10111010', '10101010', '10001011', '11111000'];
  // The unit is read as line art: lit where the key runs, dark elsewhere.
  const w = cells * 8;
  const img: Gray = { width: w, height: key.length, data: new Uint8Array(w * key.length) };
  for (let y = 0; y < key.length; y++) {
    for (let x = 0; x < w; x++) img.data[y * w + x] = key[y]![x % 8] === '1' ? level * 17 : 0;
  }
  return scale(img, k);
}

/** Glasses portraits are 192 px tall across two stacked containers. Widget portraits are 72 px tall. */
export const GLASSES_BUST_HEIGHT = 192;
export const WIDGET_BUST_HEIGHT = 72;

type Eye = readonly [number, number, number, number];
/** Eye boxes on the original 78 px glasses crops: x0, y0, x1, y1. */
const EYE_REFERENCE_WIDTH: Record<Sage, number> = { marcus: 93, epictetus: 66, seneca: 101, zeno: 55, cleanthes: 53 };
const EYES: Record<Sage, readonly Eye[]> = {
  marcus: [[35, 15, 43, 20], [46, 15, 54, 20]],
  epictetus: [[24, 23, 32, 28]],
  seneca: [[41, 15, 49, 20], [51, 15, 59, 20]],
  zeno: [[18, 16, 26, 20], [31, 16, 40, 20]],
  cleanthes: [[13, 23, 22, 28], [29, 23, 39, 28]],
};

/** Light and contrast per mood. A photographed bust cannot change expression, so the light does. */
const MOOD_LIGHT: Record<Mood, { gain: number; contrast: number }> = {
  calm: { gain: 1, contrast: 1 },
  warm: { gain: 1.28, contrast: 0.92 },
  stern: { gain: 0.82, contrast: 1.25 },
  grave: { gain: 0.62, contrast: 1.1 },
  wonder: { gain: 1.16, contrast: 0.85 },
  resolve: { gain: 0.94, contrast: 1.4 },
};

function decodeB64(text: string): Uint8Array {
  const bin = atob(text);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

function unpackMask(src: PortraitSource): Uint8Array {
  const packed = decodeB64(src.mask);
  const n = src.width * src.height;
  const out = new Uint8Array(n);
  for (let i = 0; i < n; i++) out[i] = (packed[i >> 3]! >> (7 - (i & 7))) & 1;
  return out;
}

/** 8x8 Bayer matrix. Ordered dither gives the even single-pixel stipple of the reference. */
const BAYER8 = [
  0, 32, 8, 40, 2, 34, 10, 42,
  48, 16, 56, 24, 50, 18, 58, 26,
  12, 44, 4, 36, 14, 46, 6, 38,
  60, 28, 52, 20, 62, 30, 54, 22,
  3, 35, 11, 43, 1, 33, 9, 41,
  51, 19, 59, 27, 49, 17, 57, 25,
  15, 47, 7, 39, 13, 45, 5, 37,
  63, 31, 55, 23, 61, 29, 53, 21,
];

function ordered(gray: Float32Array, mask: Uint8Array, width: number, height: number): Uint8Array {
  const out = new Uint8Array(width * height);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = y * width + x;
      if (!mask[i]) continue;
      const thr = ((BAYER8[(y % 8) * 8 + (x % 8)]! + 0.5) / 64) * 255;
      out[i] = gray[i]! > thr ? 255 : 0;
    }
  }
  return out;
}

function renderBust(sage: Sage, mood: Mood, blink: boolean, size: number): Gray {
  const glasses = size > 192;
  const src = glasses ? GLASSES_SOURCES[sage] : WIDGET_SOURCES[sage];
  const gray = decodeB64(src.gray);
  const mask = unpackMask(src);
  const light = MOOD_LIGHT[mood];
  const work = new Float32Array(gray.length);
  for (let i = 0; i < gray.length; i++) {
    if (!mask[i]) continue;
    let v = gray[i]! / 255;
    v = (v - 0.5) * light.contrast + 0.5;
    v *= light.gain;
    work[i] = clamp(v, 0, 1) * 255;
  }
  if (blink) {
    const scale = src.height / 78;
    const scaleX = glasses ? src.width / EYE_REFERENCE_WIDTH[sage] : scale;
    for (const [x0, y0, x1, y1] of EYES[sage]) {
      const xa = Math.round(x0 * scaleX);
      const ya = Math.round(y0 * scale);
      const xb = Math.round(x1 * scaleX);
      const yb = Math.round(y1 * scale);
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          if (x < 0 || y < 0 || x >= src.width || y >= src.height) continue;
          const i = y * src.width + x;
          if (mask[i]) work[i] = Math.min(work[i]!, 28);
        }
      }
    }
  }
  const bits = ordered(work, mask, src.width, src.height);
  const data = new Uint8Array(size * size);
  // Glasses: large bust centered in the left column, quote beside it. Widget: centered in its tile.
  const ox = glasses ? Math.floor((Math.min(size, GLASSES_COLUMN) - src.width) / 2) : Math.floor((size - src.width) / 2);
  const oy = Math.floor((size - src.height) / 2);
  for (let y = 0; y < src.height; y++) {
    for (let x = 0; x < src.width; x++) {
      if (!bits[y * src.width + x]) continue;
      const dx = ox + x;
      const dy = oy + y;
      if (dx < 0 || dy < 0 || dx >= size || dy >= size) continue;
      data[dy * size + dx] = 255;
    }
  }
  return { width: size, height: size, data };
}
