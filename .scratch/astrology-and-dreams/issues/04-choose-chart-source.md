# Which calculation source do we use?

Type: grilling
Label: wayfinder:grilling
Status: resolved
Blocked by: 01
Map: ../map.md

## Question

Given the measured accuracy, licence and size, which source works out every position in the app, does Sky now move to it too, and which test charts prove it matches astro-charts.com?

Options left by the research:
1. Keep `astronomy.js`: round to the nearest minute, fix Chiron, add nodes, angles and houses. Free, no new licence duties. About 1 position in 11 would be a minute off unless the planets are also corrected with JPL data (not tried yet).
2. Swiss Ephemeris under AGPL: free, but the whole project's source must be offered under AGPL.
3. Swiss Ephemeris, paid: CHF 700 per 6 years.

## Comments

2026-12-27: the user chose option 1, keep and improve `astronomy.js`. Still to settle: whether to try the JPL correction, whether Sky now uses the same numbers, and which charts prove it.

## Answer

Settled with the user, 2026-12-27:

- Keep `astronomy.js` and improve it. No Swiss Ephemeris, so no AGPL and no fee.
- The build plan includes: rounding to the nearest minute, the Chiron fix, mean node, mean Lilith, angles and Placidus houses. True Lilith is not offered, since this source can be up to 8.9 arc-minutes off.
- Try a small correction table made from NASA JPL data, shipped in the app and working offline. Untested. If it does not close the gap, one-minute planet differences are accepted.
- One calculation serves every page of Astrology, Sky now included.
- Proof: the 13 celebrity charts in the research findings, plus the user's own chart, which they compare themselves. Angles and houses may differ slightly where the two sites use different city coordinates.
- Page structure, from the same answer: Astrology is the main page and Sky now is a page inside it.
