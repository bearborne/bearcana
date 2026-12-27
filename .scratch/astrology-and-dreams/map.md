# Map: Astrology and Dream Roarnle

Label: wayfinder:map

## Destination

Two written build plans with nothing left to decide: Astrology first (birth charts, saved charts, transits, Sky now), then Dream Roarnle (the dream journal that draws on Astrology and the tarot features). No app code is written on this map.

## Notes

- Scope agreed with the user, 2026-12-27:
  - Chart positions aim to match astro-charts.com to the minute of a degree. One-minute planet differences are accepted if the JPL correction does not work.
  - Astrology shows information only: no interpretations or explanations.
  - Dreams are analysed on the device from a built-in symbol list. No AI, and dream text is not sent anywhere for analysis.
  - The name is spelled exactly "Dream Roarnle".
- Both build plans are written: [Astrology](astrology-spec.md) and [Dream Roarnle](dream-roarnle-spec.md). The map is finished; building starts with the phone test in the Astrology plan.
- Every session: use the `grilling` and `domain-modeling` skills, and read `GLOSSARY.md`.
- The user has ADHD and is a coding beginner: at most five questions a round, plain words, no time estimates.
- Existing pieces: `js/sky.js` (planets, Moon, sign changes, wheel), `astronomy.js`, `symbols.js` (symbols in the card pictures), `js/patterns.js`, `js/history.js` (history, backup), `js/choose-card.js`, card of the day in `js/home.js`. Saved data is in localStorage. Plain scripts, no build step.
- House style: minimal, gold hairlines, IM Fell, terse tiles, one screen on a phone, smooth on a phone.
- Tracker: local markdown. Open tickets are the files in `issues/` whose Status is `open`.
- Research findings live on local `research/...` branches, not pushed.

## Decisions so far

- [What can match astro-charts.com?](issues/01-chart-source-facts.md): NASA JPL positions match it exactly; the present code is within a minute; Swiss Ephemeris fits on paper but brings AGPL or a fee.
- [Which calculation source do we use?](issues/04-choose-chart-source.md): improve `astronomy.js`, try a JPL correction table, use it on every Astrology page, and prove it on 13 celebrity charts plus the user's own.
- [How can birth places and old time zones be looked up?](issues/02-birth-place-facts.md): a bundled city list plus the browser's time zones works from 1970; earlier births need corrections and an offset the user can change.
- [Which dream symbol sources can we use?](issues/03-dream-symbol-facts.md): write our own meanings, pick symbols from dream research, match with hand-made word lists and no library.
- [How are birth details entered?](issues/05-birth-details-entry.md): typed boxes, births from 1920, a built-in town list with no coordinates entry, noon without houses when the time is unknown, and a time zone the user can change.
- [What does a birth chart show?](issues/06-birth-chart-contents.md): 15 points, Placidus houses, five main and six smaller aspects with fixed orbs (its wheel switch was later dropped).
- [What counts as a transit, and when is it in effect?](issues/07-transit-rules.md): Sun to Pluto and Chiron making a main aspect within 1 degree; in-effect and upcoming lists for day, week and month; Moon transits in the day view only; sign changes, retrogrades and new and full Moons in a separate "In the sky" group.
- [How do saved charts work?](issues/08-saved-charts.md): a chart is shown first, then "Save chart?" and a name; one is "My chart", which opens first and is the only one dreams use; edits update everything, past dreams included.
- [What does the Astrology page look like?](issues/09-astrology-page-prototype.md): three tabs (Sky now, Birth chart, Transits) in roomy full-word lists, a name menu to switch charts, a wheel that shows only the tapped planet's lines, and "Astrology" on the home button.
- [What does a dream keep?](issues/10-dream-contents.md): words, optional title and the waking date, kept as you type and finished with Save; its own copy of the card of the day; one optional dream card, drawn or chosen, kept out of the tarot history; that day's transits, worked out each time.
- [Which dream symbols does the app know, and what does it say about them?](issues/11-dream-symbol-list.md): 97 to start and growing; found words are highlighted, any word can become a symbol by press and hold; your own meanings add up across dreams, beside Jungian, psychodynamic and traditional ones; a symbol browser; no overall dream meaning.
- [Which dream patterns are shown?](issues/12-dream-patterns.md): symbols, pairs, cards, fast transits and Moon phases that are in two or more dreams, over 30 days, this year or all time; tapping one lists its dreams; a page of its own, kept apart from the tarot history and patterns.
- [What does Dream Roarnle look like?](issues/13-dream-roarnle-prototype.md): built on the reading summary; opens ready to write under three cards (the day, the night, the dream), one plain month calendar behind the date, symbols as gold words and names on the hairline.
- [Where are dreams stored and backed up?](issues/14-dream-storage-backup.md): on the device in the browser's larger store; one "Manage data" button on the main page saves, restores and clears tarot, astrology and dreams, by section; the latest edit wins; deleted things also leave Drive.
- [What does each dream symbol say?](issues/15-dream-symbol-wording.md): all 97 written in [dream-symbol-wording.md](dream-symbol-wording.md), 56 with a traditional meaning; the user read the first 15 and left the rest to the rules.
- [In what order is each plan built?](issues/16-build-order.md): a phone test first, then Astrology in four pieces and Dream Roarnle in three, each going live when it works; the town list is kept offline once the birth form has been opened.

## Not yet specified

Nothing.

## Out of scope

- Comparing two people's charts (synastry, composite): not asked for.
- Astrology interpretations: the user wants the information only.
- AI dream analysis: costs money and sends dreams to a company.
