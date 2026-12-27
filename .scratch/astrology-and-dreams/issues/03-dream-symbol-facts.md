# Which dream symbol sources can we use?

Type: research
Label: wayfinder:research
Status: resolved
Blocked by: none
Map: ../map.md

## Question

Which dream symbol sources may legally be used or adapted, and how can symbols be found reliably in plain dream text on the device (plurals, word forms, phrases, words with two meanings, negation)? Which existing entries in symbols.js overlap with common dream symbols?

## Answer

Write our own short, self-first meanings, and pick the symbols from dream research. Match with hand-made word lists, phrases and a "no water" rule. No library.

- Miller's dream book is public domain in the USA (other countries not checked), but it is fortune-telling folklore. DreamBank's licence is non-commercial, so its data should not ship.
- Research shows how often things appear in dreams, not what they mean. A grouped list of 97 candidate symbols is in the findings.
- `symbols.js` has 38 entries: 10 nearly work, 12 need a dream meaning, 5 are possible later, 11 are for cards only.
- Small test on 18 invented sentences with 35 expected symbols: 30 found, 5 missed, 1 false. Real dreams will score worse. English only.
- Typo correction misfired on ordinary words; letting the user add or remove a symbol by tapping is suggested instead.

Findings: branch `research/dream-symbols` (commit 4093a96, local only), file `docs/research/dream-symbols.md`. Read it with `git show research/dream-symbols:docs/research/dream-symbols.md`.
