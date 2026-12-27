# What does Dream Roarnle look like?

Type: prototype
Label: wayfinder:prototype
Status: resolved
Blocked by: 09, 10, 11, 12
Map: ../map.md

## Question

How are the home button, calendar, dream entry, symbols and patterns arranged on a phone and on a computer, keeping it light? Where do the day's transits, card of the day and dream card sit?

From [Which dream symbols does the app know?](11-dream-symbol-list.md): also show the highlighted words, the symbol box with its typing box, the symbol tags on a dream, and the symbol browser. Test press and hold on a phone, where it normally selects text, and how a symbol of two or more words is made.

## Comments

2026-12-27: prototype built in [labs/dream-prototype.html](../../../labs/dream-prototype-round1.html) (throwaway; `?variant=A|B|C`, and `&state=full|nochart|empty`). A is three tabs like Astrology, with each dream one long page. B opens on a blank page to write on, and a dream's day is three tiles that open one at a time. C is a calendar of Moon phases with dream nights lit, a "The dream / The day" switch, and the calendar kept beside the dream on a computer. Proposed in all three: a held word opens the box with "+ neighbouring word" buttons to make a symbol of several words; the home button is a fourth one, "Dream Roarnle". Dreams, transits and meanings are made up. Script-checked at 390 x 660; C also looked at at 1240 x 780. Not on a real phone, so press and hold is still untested there. Waiting for the user's pick.

2026-12-27, round 2: the user liked B opening straight on writing the dream, and rejected the rest as "too much like an accounting app, lacking magic, occult and compact easy to use, intuitive design". Round 1 is kept as the file above. [labs/dream-prototype.html](../../../labs/dream-prototype-round2.html) holds D (Moon altar), E (Constellation) and F (Dream cards). All open ready to write, with no ruled lists or section heads; each dream symbol has its own small line drawing; patterns are a star map (repeated symbols, joined when they share dreams) with cards and Moons below; built-in meanings show one at a time. If kept, each of the 97 symbols needs a drawing. Script-checked at 390 x 660 and looked at in phone and computer size, not on a real phone. Waiting for the user's pick.

2026-12-27, round 2 answer: D, E and F all rejected: "all look very tacky and lacking spine and foundation". Still liked: opening straight on writing the dream. Likely causes (the agent's reading, not confirmed): glows, tilted cards and icon-like drawings; pieces floating in the centre with no shared edge or frame; no one thing leading the page. Asked the user for a reference picture or one of three foundations (manuscript page, engraved plate, bare page) before building round 3.

2026-12-27, round 3: the user named the Bearcana reading summary as the inspiration. [labs/dream-prototype.html](../../../labs/dream-prototype.html) now holds G and H, built on the summary's own classes: gold title, a level row of three plates (The day: card of the day; The night: the Moon in its sign; The dream: dream card), small gold headings, names hanging on a hairline, no symbol drawings, no glow. G opens on writing with the plates only on a finished dream, and symbols hang on the hairline. H shows the plates above the writing too, and symbols are tiles as in the summary. Each symbol has a one- to three-word keynote ("bear: strength"). Script-checked at 390 x 660, looked at in phone and computer size, not on a real phone. Waiting for the user's pick.

2026-12-27, round 3 answer: "like layout but calender needs to change, neither are working well for the look". So the reading-summary layout is liked; G or H was not said, G is assumed. The same file now has three calendars (`?cal=1|2|3`): 1 Night ring (the month as a circle, the chosen night's Moon in the middle), 2 Week of nights (seven small Moon plates), 3 Nights on the line (only nights with a dream, by month, plus "Another night"). On a phone it opens from the date; on a computer it stays in the left column. Waiting for the user's pick.

2026-12-27, answer on the calendar: "calender should come up when clicked otherwise it should show something else". It is now hidden until the date is clicked. On a computer the left column shows the three plates, and clicking the date swaps them for the calendar in place; picking a night brings the plates back. On a phone it opens as a panel from the bottom. The same date button is on a finished dream. Which calendar (1, 2 or 3) is still not answered.

2026-12-27: "use the tarot card look, with a button to access calender". Read as: the three plates always show (phone too), and a Calendar button beside Symbols and Patterns opens the calendar; the date itself is no longer a button. The mock-up is now this one layout, symbols on the gold line, with the Night ring as its calendar (the agent's recommendation, not yet confirmed).

2026-12-27: "clicking on date should bring up date selection". The date, on the writing page and on a finished dream, opens "Which night?" with the same Night ring; picking a night sets that dream's date, and the Moon and the card of the day follow it. The Calendar button stays for finding dreams: picking a night there opens its dream, or an empty page for that night.

2026-12-27: "use waxing and waning for moon, both calender and clicking the date do the same thing, change the calender to a more simple one". Moon phases are now New, Waxing, Full, Waning (this renames "growing" and "shrinking" from [Which dream patterns are shown?](12-dream-patterns.md)). One calendar, opened by the date; the Calendar button is gone. It is a plain month: a gold dot under nights with a dream, a thin circle on the chosen night. With an empty page it opens that night's dream or an empty page for it; once words are typed (or a dream is being edited) it sets the date. A finished dream has "Another dream this night".

## Answer

Settled with the user, 2026-12-27. Asset: [labs/dream-prototype.html](../../../labs/dream-prototype.html) (throwaway code: rewrite it for the app). Rejected rounds are beside it as `-round1.html` and `-round2.html`.

**Look**

- Built on the reading summary, reusing its styles: gold serif title, a level row of cards, small gold headings, names hanging on a gold hairline, three columns on a computer and one on a phone.
- No glows, no tilted cards, no drawings for symbols, no dense ruled lists.

**Writing page** (what Dream Roarnle opens on, ready to type)

- Title is the night ("Last night"), then three cards: **The day** (card of the day), **The night** (the Moon's phase and sign), **The dream** (dream card, or "Draw"). With no card of the day, The day is left out.
- "What did you dream?", Save dream, Symbols and Patterns buttons, then Earlier dreams on the hairline: date left, name and first words right.

**Calendar**

- One calendar, opened by clicking the date. No separate Calendar button.
- A plain month: a gold dot under nights with a dream, a thin circle on the chosen night.
- With nothing typed, picking a night opens its dream, or an empty page for that night. With words typed, or while editing, it moves the dream to that night.

**A finished dream**

- Name (tap to rename), date, the same three cards, the words with their symbols in gold, Symbols on the hairline (your latest meaning, or the Jungian one), The sky (first four transits, then "All"), "Another dream this night", Delete. Edit is at the top right.
- Tapping a gold word opens its box: name, a keynote of one to four words ("bear: strength"), the typing box, your meanings, then Jungian, Psyche and Tradition. "Not a symbol" removes it from the dream.
- Pressing and holding any other word opens the same box. "+ the" and "+ were" buttons add the neighbouring words, which is how a symbol of several words is made.

**Symbols and Patterns**

- Symbols: search, then tiles with name and keynote, then "Add your own".
- Patterns: number of dreams, 30 days / This year / All time, repeated cards as a row, then symbols, pairs, the Moon and transits on the hairline with the count at the left.
- Moon phases are called New, Waxing, Full and Waning.

**Home**: a fourth button, "Dream Roarnle".

Some details came from the mock-up the user accepted as a whole and were not asked one by one: the held-word buttons, the keynotes and the home button.

Checked by script at 390 x 660 and 1240 x 760 in the PC browser. **Not tried on a real phone**, press and hold included: the build must test that first.
