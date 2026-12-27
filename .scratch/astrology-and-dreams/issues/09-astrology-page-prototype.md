# What does the Astrology page look like?

Type: prototype
Label: wayfinder:prototype
Status: resolved
Blocked by: 06, 07, 08
Map: ../map.md

## Question

How are Sky now, birth charts and transits arranged on a phone and on a computer, in Bearcana's style? Already settled: Astrology is the main page and Sky now is a page inside it. So does the home button now say Astrology, and does the #sky link still open Sky now?

Also to settle here, from [How do saved charts work?](08-saved-charts.md): what opens when no chart is marked "My chart", and how switching between charts looks.

## Comments

2026-12-27: prototype built in [labs/astrology-prototype.html](../../../labs/astrology-prototype.html) (throwaway; `?variant=A|B|C`, and `&charts=mine|nomine|none`). A is three tabs with a name drop-down, B is a front page, C is one wheel with the birth chart inside and the moving sky outside. Births are made up and positions rough. Waiting for the user's pick.

2026-12-27, round 2: the user rejected A, B and C ("very crowded and hard to pick up") and gave a reference picture: full words ("Sun in Sagittarius"), one fact a line, wide spacing, small section heads, aspects listed by strength. Round 1 kept as `labs/astrology-prototype-round1.html`. Same file now holds D (tabs), E (front page, wheel on its own page) and F (wheel, then folded lines), all in that style, with a wheel that shows aspect lines only for the tapped planet. Waiting for the user's pick.

2026-12-27, round 2 answer: the user picked **D (tabs)**. Changes asked for: houses read downwards, 1-6 in the first column and 7-12 in the second, with the planets in each house shown beside its degrees. Still unanswered: aspect lines only for the tapped planet, the home button's name, the #sky link, one wheel direction, and what opens when no chart is "My chart".

## Answer

Settled with the user, 2026-12-27. Asset: layout D in [labs/astrology-prototype.html](../../../labs/astrology-prototype.html) (throwaway code: rewrite it for the app).

**Arrangement**

- Astrology has three tabs: Sky now, Birth chart, Transits.
- With a "My chart", it opens on the Birth chart tab. Without one, it opens on Sky now, and the other two tabs ask "Whose chart?" and list the saved charts (or offer a new one).
- Switching charts: tap the name under the tabs. A small menu lists the charts, each with Edit, marks "My chart", and ends with "New chart". The choice covers both tabs.
- The home button says "Astrology" instead of "Sky now". The #sky link opens the Sky now tab directly.

**Style** (the user rejected a dense first round as "very crowded and hard to pick up")

- Full words, one fact a line: "Sun in Taurus 26 07", "Jupiter square your Pluto" with its date. One symbol on the left, the number quiet on the right, wide rows, small section heads.
- Birth chart tab, in order: birth details, wheel, Planets, Beyond the planets, Aspects by strength (first 6, then "All"), Smaller aspects (behind "Show"), Houses.
- Tapping a planet opens its house and main aspects. Tapping a transit opens its start, exact dates, end and pass number.
- Houses read downwards, 1-6 in the first column and 7-12 in the second, with the symbols of the planets in each house beside its degrees. On a phone all lists are one column, 1 to 12.
- Sky now: time arrows, wheel, planets, Moon phase. Transits: day, week and month arrows, then the lists. No wheel on the Transits tab.

**Wheel**

- No aspect lines until a planet is tapped, then only that planet's main aspects. This replaces the main lines always shown and the smaller-aspects switch from [What does a birth chart show?](06-birth-chart-contents.md), so a chart has no settings.
- Every wheel runs anticlockwise. Birth charts have the Ascendant on the left; Sky now has Aries on the left and is turned round from its present clockwise direction.

Checked at 390 x 660 and 1240 x 780 in the PC browser, not on a real phone.
