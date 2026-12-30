## 2026-12-29 — G2 Stoic 1.0.5 beta

- Morris requested a beta release. Version 1.0.5, build 249692, was assigned to the beta channel only at 7:12 PM ET. Public channel remains empty; not submitted for review.
- Only Morris.lowitz@gmail.com was invited as a tester. The invitation was pending acceptance. Install from the Even Realities app under Me → Beta tester after accepting.

## 2026-12-29 — G2 Stoic 1.0.5 larger glasses portraits and widget divider

- Glasses portraits redrawn from the full-resolution 1.0.4 source cutouts at 192 px tall, with the same crops and 8 x 8 Bayer dither. Tones match the 1.0.4 density. Two stacked 260 x 144 containers display the left column.
- Text moved to x=272, width 304. All quotes and exercises fit in six lines.
- Widget portraits are pixel-identical to 1.0.4. Both widget views add the app's Greek-key divider, split into two 96 x 20 images. Expanded portrait now uses one image with only empty margins removed, freeing image slots.
- Renders: /workspace/g2-stoic/renders/screen-1.0.5.png, screen-1.0.5-longest.png, widget-1.0.5.png.
- Version 1.0.5. Tests: 67/67.
- Type check and build passed. Package /workspace/g2-stoic/g2-stoic-1.0.5.ehpk, 178,959 bytes, SHA-256 43a8226878999cc9367ee0fd7a371c5e307fa1064d52f845c742eb7ff648d917.
- Redeployed widget Worker g2-stoic, version ab4a172e-4070-49a1-84c8-e10f331ef411. /today returned HTTP 200 with the divider and portrait images.
- Uploaded from theclaw through carter-xfer and the samantha-carter bridge after self-check. Private draft 21235026-8514-4f6f-9766-87cd86ae919e. Verified with ls; no channel. Not promoted. Temporary files on theclaw removed.

## 2026-12-28 — G2 Stoic 1.0.4 portrait refinements

- Kept the 1.0.3 look: same source images and 8 x 8 Bayer stipple. Changes are refinements.
- Marcus and Seneca: tighter crop, larger head, shoulders slightly less solid and faded toward the bottom.
- Epictetus: fixed the broken crop. The head is cropped from the engraving and centered.
- Zeno and Cleanthes: same framing, slightly sparser dots.
- Blink eye boxes for Marcus, Seneca, and Epictetus moved with the new crops.
- Renders: /workspace/g2-stoic/renders/portraits-1.0.1-1.0.2-1.0.4.png, portraits-enki-side-by-side-1.0.4.png, screen-1.0.4.png.
- Version 1.0.4. Tests: 66/66. Type check and build passed.
- Package /workspace/g2-stoic/g2-stoic-1.0.4.ehpk, 87,372 bytes, SHA-256 e4fad594d1bec69eec0bcad832a6251f486b81f7ddd00c1c481ced49afe1f3a4.
- Redeployed widget Worker g2-stoic, version f440bc48-5af8-4a14-85c6-efe64a19f6ba. /today returned HTTP 200.
- Uploaded from theclaw through the samantha-carter bridge as morris. Self-check: Morris.lowitz@gmail.com (Developer). Version 1.0.4 created, status Private. Draft id d96eed0b-39a3-46ab-992f-12f33acbf974. evenhub ls shows 1.0.4 Private, no channel. Not promoted. Temporary files on theclaw were removed.

## 2026-12-28 — G2 Stoic 1.0.3 bust portraits

- Replaced the procedural faces with public-domain bust photos and the 1715 Epictetus engraving. Credits and licenses are in CREDITS.md.
- Glasses portraits are 78 px tall, 1-bit, 8 x 8 Bayer ordered dither, placed at the top left of the 240 px portrait canvas. Widget portraits are 72 px tall and centered.
- Moods change gain and contrast. A blink darkens the eyes.
- Cleanthes is a marble head, not shoulders. Epictetus is an engraving.
- Compared with the enkiRIDION quote screen. That portrait measures about 89 x 93 px. The chooser portraits are about 73 x 77 px. The earlier Atkinson 112 px portraits were larger and more broken into strokes. Bayer at 78 px is closer to the reference stipple.
- Renders: /workspace/g2-stoic/renders/portraits-1.0.1-1.0.2-1.0.3.png, portraits-enki-side-by-side.png, screen-1.0.3.png.
- Redeployed widget Worker g2-stoic, version 5cbaa2c5-7b25-4c52-894f-3522229b4d83. /today returned HTTP 200 and a 1-bit portrait.
- Version 1.0.3. Tests: 66/66.
- Package /workspace/g2-stoic/g2-stoic-1.0.3.ehpk, 82,684 bytes, SHA-256 57a9c2222b937f6278ee57fb3658227c68edd5ca8ed83bf49767d182486b23c4.
- Even Hub upload was not done: this machine is not logged in to Even Hub. The package is ready for a private upload. Do not promote it.


# Progress

## 2026-12-28 — G2 Stoic 1.0.2 sharper portraits
- Compared with Even Hub app enkiRIDION (`com.d3hospitality.sophicon`). Its store screenshots are 576 x 288 and use only black and pure green. Portraits are about 60–80 px, drawn as 1-bit dithered dots.
- G2 Stoic portraits were 48 x 48 cells, enlarged 5x to 240 x 240, so each art pixel was a 5 px block.
- `drawPortraitAt()` now samples the same portraits at native output resolution: 240 x 240 on the glasses, 96 x 96 on the widget card, 192 x 192 on the expanded widget. Shading uses the display's grey levels.
- Store icon stays 24 x 24 because Even Hub requires that size and 2 x 2 lit blocks.
- Renders: `/workspace/g2-stoic/renders/`.
- Redeployed widget Worker. Version 1.0.2. Tests: 65/65.
- Uploaded to Even Hub at 8:14 PM ET as private build 247852 (draft id `46382050-12ba-469e-b11e-9e5dc74a8915`). Not promoted. Package `/workspace/g2-stoic/g2-stoic-1.0.2.ehpk`, 64,184 bytes.


## 2026-12-28 — G2 Stoic 1.0.1 with live dashboard widget
- Changed the widget's sample/offline label from "Daily Stoic" to "G2 Stoic". No other user-facing "Daily Stoic" text was found.
- Deployed the stateless Worker `g2-stoic` to Morris's Cloudflare account: https://g2-stoic.morris-lowitz.workers.dev/today. No bindings or paid features.
- Verified HTTP 200, `application/json`, and today's quote (Dec 28, 2026, Eastern time).
- Version 1.0.1 built and packed with that `WIDGET_ENDPOINT`: 64/64 tests, build and type check passed.
- Package: `/workspace/g2-stoic/g2-stoic-1.0.1.ehpk`, 57,446 bytes, SHA-256 `a37a10b895c37dd74f9778f475b06ec1ec3bf1cd3e066fa65b465ba8af24ffee`.
- Uploaded to Even Hub at 8:05 PM ET as private build 247813 (draft/upload id `e421d5a7-4199-4de7-906d-c3b12364e262`). Not promoted. Temporary files on theclaw were removed.

## Next for 1.0.1
- Morris installs the update in the Even app and checks the dashboard widget.

## Earlier entries

## 2026-12-28 — Finish G2 Stoic

- Cloned https://github.com/mlowitz/G2Stoic into `~/code/g2-stoic`.
- Branches `main` and `claude/nice-davinci-6fjtwn` both point at `4c615f1` (26 Dec 2026). GitHub default branch is `claude/nice-davinci-6fjtwn`.
- theclaw: no Stoic repo, notes, or unpushed commits in carter's areas or, via the samantha-carter bridge, in morris's `~/code` and workspace notes. The GitHub copy is the newest work.
- The repo already contained the designed app: daily quote, exercise, earlier days, favorites, portraits, and a dashboard widget.
- README said the quotes were written from memory and not checked. Compared all 52 with public-domain texts and corrected seven:
  - Seneca, Letters 13.4: restored "Lucilius," (Gummere).
  - Seneca, Of Providence 5: "Fire tries gold, misfortune tries brave men." (Stewart).
  - Seneca, On the Shortness of Life 1: Stewart's wording, and the citation no longer uses Basore's 1.3.
  - Epictetus, Enchiridion 17 and 46: restored Long's parenthetical glosses.
  - Marcus Aurelius 10.31: Long's "For thus continuously thou wilt look..."
  - Marcus Aurelius 5.1: Long's dash instead of a colon.
- Left the display name as `G2 Stoic`. The widget's offline sample label still says "Daily Stoic".
- Widget Worker not deployed. Production deploy needs Morris's approval.

## Even Hub

- Private build uploaded from theclaw through the samantha-carter bridge, after self-check.
- Package `com.mlowitz.g2stoic`, name G2 Stoic, version 1.0.0, status Private, no beta or public channel.
- Draft/build id `e43899af-0451-4d9d-b13b-697f57426f0b`.
- Package file: `/workspace/g2-stoic/g2-stoic-1.0.0.ehpk`, 57,436 bytes, SHA-256 `bb6a4dd4838364c9fb45bd4e38a94427a6d237e3f4ff4e511ceca0cab4e33408`.
- Built without `WIDGET_ENDPOINT`, so the dashboard widget shows its sample quote.
- Temporary files on theclaw were removed. Not submitted to the public store.

## Next

- Decide whether to deploy the widget Worker and rebuild the package with `WIDGET_ENDPOINT`.
- Decide whether the widget sample label "Daily Stoic" should become "G2 Stoic".
- Private Even Hub build only, unless Morris asks for a public store submission.
