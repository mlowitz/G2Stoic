# G2 Stoic

Even Hub app and dashboard widget for Even Realities G2 glasses. One Stoic quote per local day, with a pixel-art portrait and a short exercise.

## Layout

- `src/quotes.ts`: 52 quotes, themes, exercises, and the shared day-number rule.
- `src/portraits.ts`: pixel portraits and moods.
- `src/glasses.ts`: glasses page, tap/swipe/menu handling.
- `src/main.ts`: phone page, favorites in Even local storage.
- `src/widget.ts` and `scripts/widget.ts`: dashboard widget payload and files.
- `worker/index.ts`: stateless Cloudflare Worker for the widget, deployed at https://g2-stoic.morris-lowitz.workers.dev/today. No bindings or paid features.
- `app.json`: package `com.mlowitz.g2stoic`, display name `G2 Stoic`, version `1.0.2`.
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

- Source art is still the 48 x 48 procedural drawing.
- `drawPortraitAt()` resamples the shading at the output size. Glasses and the phone preview use 240 x 240. The widget card uses 96 x 96, and the expanded widget portrait uses 192 x 192, split into four 96 px tiles.
- The glasses image containers are 240 x 120 each, within the SDK 0.0.16 limit of 288 x 144.
- Output stays 4-bit green-on-black. `forLens()` maps the levels for the display.
- The store icon must stay 24 x 24, 1-bit, built from 2 x 2 blocks, so it cannot gain resolution.
