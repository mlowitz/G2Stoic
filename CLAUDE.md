# G2 Stoic

Even Hub app and dashboard widget for Even Realities G2 glasses. One Stoic quote per local day, with a dithered bust portrait and a short exercise.

## Layout

- `src/quotes.ts`: 52 quotes, themes, exercises, and the shared day-number rule.
- `src/portraits.ts` and `src/portraitData.ts`: bust portraits, ordered dithering, and mood lighting.
- `src/glasses.ts`: glasses page, tap/swipe/menu handling.
- `src/main.ts`: phone page, favorites in Even local storage.
- `src/widget.ts` and `scripts/widget.ts`: dashboard widget payload and files.
- `worker/index.ts`: stateless Cloudflare Worker for the widget, deployed at https://g2-stoic.morris-lowitz.workers.dev/today. No bindings or paid features.
- `app.json`: package `com.mlowitz.g2stoic`, display name `G2 Stoic`, version `1.0.5`.
- `store/`: listing icon and description.

## Commands

```bash
npm install
npm test
npm run build
npx tsc --noEmit
npm run pack
```

There is no separate lint script. `tsc --noEmit` is the type check, and `npm run build` runs it.

Always set `WIDGET_ENDPOINT=https://g2-stoic.morris-lowitz.workers.dev/today` when packing a release, for example `WIDGET_ENDPOINT=https://g2-stoic.morris-lowitz.workers.dev/today npm run pack`.

`npm run pack` writes `g2-stoic.ehpk`. Without `WIDGET_ENDPOINT`, the widget endpoint is `https://g2-stoic.example/today`, which never resolves, so the widget shows its built-in sample quote.

## Quotes

Use only public-domain translations:

- George Long: Marcus Aurelius, *The Thoughts*; Epictetus, *Encheiridion*.
- Richard M. Gummere: Seneca, *Moral Letters*.
- Aubrey Stewart (1889): Seneca, *Of Providence* and *On the Shortness of Life*.
- R. D. Hicks: Diogenes Laertius, including Zeno and Cleanthes.

Do not use Ryan Holiday's *The Daily Stoic*. Do not use John W. Basore's 1932 Loeb translation until it is public domain in the United States (1 January 2028).

The display name is `G2 Stoic`. Do not rename it to "Daily Stoic" without asking Morris: that title is associated with Ryan Holiday's book and brand.

## Current state

The app and widget are implemented. Quotes were checked against the public-domain texts on 2026-12-28 and seven wordings were corrected. The widget Worker is deployed, and version 1.0.1 points the dashboard widget at it.

Even Hub has build 1.0.5, build id 249692, assigned to beta on December 29, 2026 at Morris's request. The public channel is empty. Keep new uploads private. Do not promote to beta or the public store unless Morris asks.

## Portraits

- Portraits are public-domain bust photos and one engraving, stored as grayscale plus a mask in `src/portraitData.ts`. See `CREDITS.md`.
- `drawPortraitAt()` applies mood lighting, then an 8 x 8 Bayer ordered dither, and writes 1-bit pixels.
- Glasses portraits are 192 px tall, centered in a 260 px left column. The quote starts at x=272 and is 304 px wide. Widget portraits remain 72 px tall. Widget views remove only empty black margins around these portraits, without moving their visible pixels.
- 1.0.4 keeps the 1.0.3 Bayer stipple and the same source images. Marcus and Seneca are cropped tighter so the head is larger, and their shoulders are a little less solid. Epictetus is cropped to the head and centered, without the cut-off figure on the left. Zeno and Cleanthes keep their framing and are slightly sparser.
- Moods change gain and contrast, because a photograph cannot change expression. A blink darkens the eye boxes.
- Cleanthes is a head only. Epictetus is an engraving.
- The glasses image containers are two stacked 260 x 144 containers, within the SDK 0.0.16 limit of 288 x 144. Generate larger glasses portraits from the full-resolution cutouts with the same crops and tones; the local 1.0.5 generation scripts are /workspace/g2-stoic/work/portrait105.py and write105.py. Those scripts match the tone distribution of 1.0.4. Do not upscale the old dithered art.
- `forLens()` maps lit pixels to the display levels.
- The store icon must stay 24 x 24, 1-bit, built from 2 x 2 blocks, so it cannot gain resolution.
- Both widget views show the app Greek-key divider as two 96 x 20 images. A widget view allows at most four images, each at most 100 x 100. The Worker retains the old portrait fields for previously installed versions.
