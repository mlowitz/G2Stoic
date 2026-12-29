# G2 Stoic

Even Hub app and dashboard widget for Even Realities G2 glasses. One Stoic quote per local day, with a dithered bust portrait and a short exercise.

## Layout

- `src/quotes.ts`: 52 quotes, themes, exercises, and the shared day-number rule.
- `src/portraits.ts` and `src/portraitData.ts`: bust portraits, ordered dithering, and mood lighting.
- `src/glasses.ts`: glasses page, tap/swipe/menu handling.
- `src/main.ts`: phone page, favorites in Even local storage.
- `src/widget.ts` and `scripts/widget.ts`: dashboard widget payload and files.
- `worker/index.ts`: stateless Cloudflare Worker for the widget, deployed at https://g2-stoic.morris-lowitz.workers.dev/today. No bindings or paid features.
- `app.json`: package `com.mlowitz.g2stoic`, display name `G2 Stoic`, version `1.0.4`.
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

Even Hub has private build 1.0.1, build id 247813 (draft id e421d5a7-4199-4de7-906d-c3b12364e262). Version 1.0.0, build 247806, remains private. Keep new uploads private. Do not promote to beta or the public store unless Morris asks.

## Portraits

- Portraits are public-domain bust photos and one engraving, stored as grayscale plus a mask in `src/portraitData.ts`. See `CREDITS.md`.
- `drawPortraitAt()` applies mood lighting, then an 8 x 8 Bayer ordered dither, and writes 1-bit pixels.
- Glasses portraits are 78 px tall and sit at the top left of the 240 x 240 portrait canvas, so the quote stays on the right. Widget portraits are 72 px tall and centered. The widget card is 96 x 96, and the expanded widget portrait is 192 x 192.
- 1.0.4 keeps the 1.0.3 Bayer stipple and the same source images. Marcus and Seneca are cropped tighter so the head is larger, and their shoulders are a little less solid. Epictetus is cropped to the head and centered, without the cut-off figure on the left. Zeno and Cleanthes keep their framing and are slightly sparser.
- Moods change gain and contrast, because a photograph cannot change expression. A blink darkens the eye boxes.
- Cleanthes is a head only. Epictetus is an engraving.
- The glasses image containers are 240 x 120 each, within the SDK 0.0.16 limit of 288 x 144.
- `forLens()` maps lit pixels to the display levels.
- The store icon must stay 24 x 24, 1-bit, built from 2 x 2 blocks, so it cannot gain resolution.
