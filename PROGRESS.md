# Progress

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
