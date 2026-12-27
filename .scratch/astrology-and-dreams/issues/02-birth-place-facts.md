# How can birth places and old time zones be looked up?

Type: research
Label: wayfinder:research
Status: resolved
Blocked by: none
Map: ../map.md

## Question

What are the options for turning a typed birthplace into coordinates and the correct historical UTC offset, in a website with no server? Compare a bundled city list with online lookup: coverage, size, licence, cost, privacy and offline use. How far back are browser time zones right?

## Answer

Recommended: bundle a trimmed GeoNames `cities5000` list, find offsets with the browser's own `Intl`, add a small correction table for births before 1970, and always let the user change the offset. Open-Meteo is the best optional online extra.

- City list: about 50,000 places with time zones, CC BY 4.0 (needs a credit). Trimmed size is an estimate: 0.8 MB compressed, plus alternate names. Confirming it needs the user's OK to download `cities5000.zip` (5.5 MB).
- Turkish spelling: stripping accents is not enough; `ı` must also be mapped to `i`. Large districts such as Kadıköy may be missing.
- From 1970: Istanbul and London test cases were right in Chrome and Edge 159.
- Before 1970: Chrome and Edge are wrong where zones were merged (Stockholm July 1945 by 2 hours, Oslo July 1960 by 1 hour).
- Clock changes: ask when a time happened twice, warn when it never happened. For very old births use longitude x 4 minutes.
- Not tested: Firefox, Safari, phones. Size of the correction table is unknown.

Findings: branch `research/birth-place` (commit 9f4fa2a, local only), file `docs/research/birth-place.md`. Read it with `git show research/birth-place:docs/research/birth-place.md`.
