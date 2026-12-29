import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';
import { measureTextWrap, getTextWidth } from '@evenrealities/pretext';
import { describe, expect, it } from 'vitest';
import { BODY_LINES, GlassesView, TEXT_W, footer } from '../src/glasses';
import { encodePng, pngFingerprint, toBase64 } from '../src/png';
import { GLASSES_COLUMN, GLASSES_PORTRAIT, MOODS, SAGES, crop, drawPortrait, drawPortraitAt, forLens, meander } from '../src/portraits';
import { WIDGET_SOURCES } from '../src/portraitData';
import { widgetPayload } from '../src/widget';
import { NAMES, QUOTES, THEMES, dateLabel, dayNumber, quoteFor } from '../src/quotes';
import worker from '../worker/index';

describe('text fits the lens', () => {
  it.each(QUOTES.map((q, i) => [q.source, q, i] as const))('%s', (_, q, i) => {
    expect(measureTextWrap(q.text, TEXT_W).lineCount).toBeLessThanOrEqual(BODY_LINES);
    // Widget text is a little larger than app text: hold it to the card's six lines with a margin.
    expect(measureTextWrap(q.text, 332 * 0.94).lineCount).toBeLessThanOrEqual(6);
    expect(new TextEncoder().encode(q.text).length).toBeLessThanOrEqual(512);
    for (const line of footer(i, true).split('\n')) expect(getTextWidth(line)).toBeLessThanOrEqual(TEXT_W);
  });
  it('exercises', () => {
    for (const t of Object.values(THEMES)) expect(measureTextWrap(t.practice, TEXT_W).lineCount).toBeLessThanOrEqual(BODY_LINES);
  });
});

describe('daily choice', () => {
  it('has no duplicates and shows each quote once per cycle', () => {
    expect(new Set(QUOTES.map((q) => q.text)).size).toBe(QUOTES.length);
    expect(new Set(QUOTES.map((_, i) => quoteFor(20000 + i))).size).toBe(QUOTES.length);
    expect(quoteFor(-1)).toBe(QUOTES.at(-1));
  });
  it('turns over at local midnight', () => {
    const t = new Date('2026-12-27T03:00:00Z');
    expect(dayNumber(t, 'Asia/Tokyo') - dayNumber(t, 'America/New_York')).toBe(1);
    expect(dateLabel(dayNumber(t, 'America/New_York'))).toBe('Sat, Dec 26');
  });
});

describe('portraits', () => {
  it('gives every sage a distinct face per mood, in 16 levels', () => {
    for (const sage of SAGES) {
      const faces = MOODS.map((m) => drawPortrait(sage, m).data);
      expect(new Set(faces.map((f) => f.join())).size).toBe(MOODS.length);
      for (const f of faces) expect(f.every((v) => v % 17 === 0)).toBe(true);
    }
  });
  it('encodes a PNG that decodes to the same pixels', () => {
    // Larger than one 65535-byte deflate block.
    const img = { width: 300, height: 300, data: Uint8Array.from({ length: 90000 }, (_, i) => (i * 7) % 256) };
    const png = Buffer.from(encodePng(img));
    const raw = inflateSync(png.subarray(41, 41 + png.readUInt32BE(33)));
    for (let y = 0; y < 300; y++) expect(raw.subarray(y * 301 + 1, (y + 1) * 301).equals(Buffer.from(img.data.subarray(y * 300, (y + 1) * 300)))).toBe(true);
  });
});

describe('glasses updates', () => {
  type Call = { containerID: number; content?: string; imageData?: Uint8Array };
  async function open(day: number) {
    let emit: (e: object) => void = () => {};
    const text = new Map<number, string>();
    const image = new Map<number, string>();
    let model = { day, practice: false };
    const bridge = {
      createStartUpPageContainer: async (page: { textObject: Call[] }) => {
        for (const t of page.textObject) text.set(t.containerID, t.content!);
        return 0;
      },
      onEvenHubEvent: (cb: typeof emit) => ((emit = cb), () => {}),
      textContainerUpgrade: async (c: Call) => (text.set(c.containerID, c.content!), true),
      updateImageRawData: async (c: Call) => (image.set(c.containerID, pngFingerprint(c.imageData!)), 'success'),
      shutDownPageContainer: async () => true,
    };
    const view: GlassesView = new GlassesView(bridge as never, {
      get: () => model,
      today: () => day,
      set: (next) => { model = { ...model, ...next }; view.render(); },
      isFavorite: () => false,
      toggleFavorite: () => {},
    });
    await view.start();
    const settle = () => new Promise((r) => setTimeout(r, 50));
    await settle();
    return { text, image, model: () => model, send: async (e: object) => { emit(e); await settle(); } };
  }

  it('changes the portrait with the sage, and never shows tomorrow', async () => {
    const day = QUOTES.length * 400 + 1; // Epictetus today, Marcus yesterday
    const app = await open(day);
    const before = app.image.get(4);
    await app.send({ textEvent: { eventType: 2 } });
    expect(app.model().day).toBe(day);
    await app.send({ textEvent: { eventType: 1 } });
    expect(app.text.get(2)).toBe(quoteFor(day - 1).text);
    expect(app.image.get(4)).not.toBe(before);
    await app.send({ textEvent: { eventType: 2 } });
    expect(app.image.get(4)).toBe(before);
  });
  it('treats an event with no type as a tap', async () => {
    const app = await open(0);
    await app.send({ sysEvent: {} });
    expect(app.text.get(2)).toBe(THEMES[quoteFor(0).theme].practice);
  });
});

describe('widget endpoint', () => {
  const get = (path: string, init?: RequestInit) => worker.fetch(new Request(`https://w.example${path}`, init));
  it("serves the wearer's quote of the day", async () => {
    const res = await get('/today?tz=Asia%2FTokyo');
    const text = await res.text();
    const q = quoteFor(dayNumber(new Date(), 'Asia/Tokyo'));
    expect(JSON.parse(text)).toMatchObject({ quote: q.text, author: NAMES[q.sage] });
    expect(text.length).toBeLessThan(256 * 1024);
  });
  it('survives a bad time zone and refuses other requests', async () => {
    expect((await get('/today?tz=Nowhere')).status).toBe(200);
    expect((await get('/')).status).toBe(404);
    expect((await get('/today', { method: 'POST' })).status).toBe(405);
  });
});

describe('widget files', () => {
  it('stay within the documented limits', () => {
    execFileSync('npx', ['tsx', 'scripts/widget.ts'], { stdio: 'ignore' });
    const read = (name: string) => JSON.parse(readFileSync(`public/widget/${name}`, 'utf8'));
    const manifest = read('manifest.json');
    const layout = read('layout.json');
    expect(manifest.interval.seconds).toBe(manifest.data.interval);
    expect(manifest.data.request.url).toBe(manifest.data.endpoint);
    for (const [name, width] of [['card', 352], ['expanded', 576]] as const) {
      const { textObject, imageObject } = layout[name];
      expect(textObject.length).toBeLessThanOrEqual(8);
      expect(imageObject.length).toBeLessThanOrEqual(4);
      for (const c of [...textObject, ...imageObject]) {
        expect(c.xPosition + c.width).toBeLessThanOrEqual(width);
        expect(c.yPosition + c.height).toBeLessThanOrEqual(288);
        expect(manifest.bindings).toHaveProperty(c.containerName);
      }
      for (const c of imageObject) expect(Math.max(c.width, c.height)).toBeLessThanOrEqual(100);
      for (const c of textObject) expect(Buffer.byteLength(manifest.defaultData.response[c.containerName])).toBeLessThanOrEqual(32);
    }
  });
});

describe('public-domain wording', () => {
  it('keeps the checked translations and avoids the earlier paraphrases', () => {
    const texts = QUOTES.map((q) => q.text);
    for (const expected of [
      'There are more things, Lucilius, likely to frighten us than there are to crush us; we suffer more often in imagination than in reality.',
      'Fire tries gold, misfortune tries brave men.',
      'We do not have a very short time assigned to us, but we lose a great deal of it.',
      'Remember that thou art an actor in a play, of such a kind as the teacher (author) may choose.',
      'On no occasion call yourself a philosopher, and do not speak much among the uninstructed about theorems (philosophical rules, precepts); but do that which follows from them.',
      'For thus continuously thou wilt look at human things as smoke and nothing at all.',
      'In the morning when thou risest unwillingly, let this thought be present,—I am rising to the work of a human being.',
    ]) expect(texts).toContain(expected);
    for (const paraphrase of [
      'Fire tests gold, misfortune brave men.',
      'It is not that we have a short time to live, but that we waste a lot of it.',
      'Constantly regard human things as smoke and nothing at all.',
    ]) expect(texts).not.toContain(paraphrase);
    expect(QUOTES.find((q) => q.text.startsWith('We do not have a very short time'))?.source).toBe('On the Shortness of Life 1');
  });
});

describe('widget sample label', () => {
  it('uses G2 Stoic for the sample and offline label', () => {
    execFileSync('npx', ['tsx', 'scripts/widget.ts'], { stdio: 'ignore' });
    const manifest = JSON.parse(readFileSync('public/widget/manifest.json', 'utf8'));
    const fixture = JSON.parse(readFileSync('public/widget/fixture.json', 'utf8'));
    expect(manifest.defaultData.response.date).toBe('G2 Stoic');
    expect(fixture.response.date).toBe('G2 Stoic');
  });
});

describe('high-resolution portraits', () => {
  it('draws every sage and mood at the glasses size with 4-bit levels', () => {
    for (const sage of SAGES) {
      const faces = MOODS.map((m) => drawPortraitAt(sage, m, false, GLASSES_PORTRAIT));
      for (const face of faces) {
        expect(face.width).toBe(288);
        expect(face.height).toBe(288);
        expect(face.data.every((v) => v % 17 === 0 && v <= 255)).toBe(true);
      }
      expect(new Set(faces.map((f) => f.data.join())).size).toBe(MOODS.length);
      const open = drawPortraitAt(sage, 'calm', false, GLASSES_PORTRAIT);
      const closed = drawPortraitAt(sage, 'calm', true, GLASSES_PORTRAIT);
      expect(closed.data.join()).not.toBe(open.data.join());
    }
    expect(drawPortraitAt('seneca', 'calm', false, 96).width).toBe(96);
    expect(drawPortraitAt('seneca', 'calm', false, 192).width).toBe(192);
  });
});

describe('bust portraits', () => {
  it('puts a large 1-bit bust in the left column of the glasses canvas', () => {
    for (const sage of SAGES) {
      const face = drawPortraitAt(sage, 'calm', false, GLASSES_PORTRAIT);
      let minX = face.width, minY = face.height, maxX = 0, maxY = 0, lit = 0;
      for (let y = 0; y < face.height; y++) {
        for (let x = 0; x < face.width; x++) {
          const v = face.data[y * face.width + x]!;
          expect(v === 0 || v === 255).toBe(true);
          if (!v) continue;
          lit++;
          minX = Math.min(minX, x);
          minY = Math.min(minY, y);
          maxX = Math.max(maxX, x);
          maxY = Math.max(maxY, y);
        }
      }
      expect(lit).toBeGreaterThan(200);
      expect(minX).toBeGreaterThanOrEqual(0);
      expect(maxX).toBeLessThan(GLASSES_COLUMN);
      expect(maxY - minY + 1).toBeLessThanOrEqual(192);
      expect(maxY - minY + 1).toBeGreaterThanOrEqual(180);
    }
  });
});

describe('widget divider', () => {
  it('shows the app divider in both views without covering or changing portraits', () => {
    execFileSync('npx', ['tsx', 'scripts/widget.ts'], { stdio: 'ignore' });
    const layout = JSON.parse(readFileSync('public/widget/layout.json', 'utf8'));
    const data = widgetPayload(0);
    const bar = meander(12, 2, 3);
    const padded = new Uint8Array(192 * 20);
    padded.set(bar.data, 4 * 192);
    const divider = { width: 192, height: 20, data: padded };
    expect(data.divider0).toBe(toBase64(encodePng(crop(divider, 0, 0, 96, 20))));
    expect(data.divider1).toBe(toBase64(encodePng(crop(divider, 96, 0, 96, 20))));
    for (const name of ['card', 'expanded']) {
      const all = [...layout[name].textObject, ...layout[name].imageObject];
      expect(layout[name].imageObject.map((c: { containerName: string }) => c.containerName)).toEqual(
        expect.arrayContaining(['divider0', 'divider1']),
      );
      for (let i = 0; i < all.length; i++) {
        for (let j = i + 1; j < all.length; j++) {
          const a = all[i], b = all[j];
          const overlap = a.xPosition < b.xPosition + b.width && b.xPosition < a.xPosition + a.width &&
            a.yPosition < b.yPosition + b.height && b.yPosition < a.yPosition + a.height;
          expect(overlap, name + ': ' + a.containerName + ' / ' + b.containerName).toBe(false);
        }
      }
    }
    for (const sage of SAGES) {
      expect(WIDGET_SOURCES[sage].height).toBe(72);
      const card = forLens(drawPortraitAt(sage, 'calm', false, 96));
      expect(card.data.subarray(88 * 96).every((v) => v === 0)).toBe(true);
      const large = forLens(drawPortraitAt(sage, 'calm', false, 192));
      expect(crop(large, 48, 48, 96, 96).data.filter(Boolean).length).toBe(large.data.filter(Boolean).length);
    }
  });
});
