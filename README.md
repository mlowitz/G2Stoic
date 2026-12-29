# G2 Stoic

A daily Stoic quote for Even Realities G2 glasses: an Even Hub app and a dashboard widget.
Portraits of five Stoics are 1-bit dithered busts and one engraving. The light changes with the theme of the quote. Sources are listed in [CREDITS.md](CREDITS.md).

![App pages in the Even Hub simulator](docs/glasses.png)

## On the glasses

| Input | Action |
| --- | --- |
| Tap | Switch between the quote and a short exercise |
| Swipe | Earlier and later days (never past today) |
| Double tap | Close |
| Menu | Today, exercise, random, favorite |

The app works offline and has no account or tracking. Favorites stay in the Even app's local storage.

## Run it

```bash
npm install
npm test
npm run dev          # then, in another terminal:
npm run simulate     # desktop simulator
npx evenhub qr --port 5173   # or scan this in the Even app's developer mode
```

## The dashboard widget

Widgets need Even Realities App 2.5.0 or later. The phone fetches widget content from an HTTPS address,
so the daily quote needs a small server: `worker/index.ts`, a stateless Cloudflare Worker.

The deployed widget endpoint is `https://g2-stoic.morris-lowitz.workers.dev/today`. Use it for release builds of `com.mlowitz.g2stoic`.

```bash
npx wrangler login
npm run deploy:widget     # prints https://g2-stoic.<you>.workers.dev
WIDGET_ENDPOINT=https://g2-stoic.<you>.workers.dev/today npm run pack
```

Without `WIDGET_ENDPOINT` the package still builds, but its widget only has one sample quote.
To check it on your phone first, run `npm run dev` and scan the QR code from
**Even Hub → profile → Developer hub → Widget preview**.

Both widget views use the same Greek-key divider as the glasses app. The divider is served by the widget Worker.

The request carries the phone's time zone, so the day turns over at local midnight.

![Approximate widget preview](docs/widget.png)

## Publish

`npm run pack` writes `g2-stoic.ehpk`. Set your own `package_id` in `app.json` first if needed, then:

```bash
npx evenhub login
npx evenhub create g2-stoic.ehpk --name "G2 Stoic" --tagline "A Stoic thought for each day" \
  --description-file store/description.md --icon store/icon.png
```

For later versions, raise `version` in `app.json`, pack again, and run
`npx evenhub upload g2-stoic.ehpk -m "What changed"`. Public release goes through review in the Even Hub portal.

## Editing

- `src/quotes.ts`: quotes, themes and exercises. Tests check that each one fits the lens.
- `src/portraits.ts` and `src/portraitData.ts`: the portraits. `npx tsx scripts/sheet.ts sheet.png` draws every face and mood.
- `scripts/widget.ts`: widget layout.

## Quotes

The quotes follow public-domain translations: George Long (Marcus Aurelius and Epictetus),
R. M. Gummere (Seneca's letters), Aubrey Stewart (Seneca's *Of Providence* and *On the Shortness of Life*),
and R. D. Hicks (Diogenes Laertius). They were checked against those texts on 28 December 2026.
Some are excerpts. Basore's 1932 Loeb translation is not used, because it is not yet public domain
in the United States.

The app is named **G2 Stoic**. "The Daily Stoic" is the title of Ryan Holiday's book and brand,
so do not use that name in a store listing without checking the trademark.
