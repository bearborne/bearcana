# What can match astro-charts.com?

Type: research
Label: wayfinder:research
Status: resolved
Blocked by: none
Map: ../map.md

## Question

Which calculation sources can match astro-charts.com to the minute of a degree, for planets, Chiron, nodes, Lilith, angles and Placidus houses? Compare the app's present astronomy.js plus its Chiron simulation with Swiss Ephemeris in the browser: measured accuracy across birth years, licence duties for this app, download size, offline use and whether it runs without a build step.

## Answer

Swiss Ephemeris 3 in the browser (`swe3wasm`) is the best technical fit on paper and covers every item, but it was only read about, not run, and it has licence duties. The app's present code is close, not exact.

Measured:
- JPL Horizons, rounded to the nearest minute, matched 143 of 143 planet and Chiron positions on 13 astro-charts.com pages.
- Present code, planets only: 118 of 130 matched when rounded to the nearest minute, 56 of 130 with the app's present rounding down. Worst planet error against JPL, 1920-2030: 0.30 arc-minutes (Neptune).
- Chiron can be corrected to 13 of 13. astro-charts.com shows the mean node (13 of 13).
- Test formulas for mean node, mean Lilith, angles and Placidus houses came within 0.02 arc-minutes of Astrodienst's published values.

Read:
- `swe3wasm`: AGPL for the whole project, or CHF 700 per 6 years. 5.4 MB, needs a module script, very new, and its README says it is untested in Chrome and Safari.
- The repo is publicly readable and has no LICENSE file.

Open: whether AGPL reaches the card art and texts, whether the paid version may sit in a public repo, which Lilith the site uses, and which exact coordinates it uses for angles (Paul Newman's were about 1 degree off, cause unconfirmed).

Findings: branch `research/chart-source` (commit e6eca0e, local only), file `docs/research/chart-source.md`. Read it with `git show research/chart-source:docs/research/chart-source.md`.
