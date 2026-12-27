# In what order is each plan built?

Type: grilling
Label: wayfinder:grilling
Status: resolved
Blocked by: none
Map: ../map.md

## Question

How are Astrology and Dream Roarnle each cut into pieces that can go live one at a time? This includes:

- Which pieces come first, and what the user can try after each one.
- Where the two early phone tests go: how fast a month of transits (and the transits of many dreams) is worked out, and whether press and hold on a word works without selecting text. What is the fallback if either fails?
- What must be kept on the phone so charts and place lookup work offline, and how much that adds. Measure it first; the size is a fact, not a question for the user.

## Answer

Settled with the user, 2026-12-27:

- **Phone test first**: one small test page, before any piece, that the user tries on their own phone. It covers transit speed and press and hold on a word.
- **Astrology, four pieces**, each going live when it works: (1) Sky now with the improved positions, inside the new Astrology page; (2) birth chart; (3) saved charts, plus Manage data; (4) transits. Tabs that are not built yet stay hidden.
- **Dream Roarnle, three pieces**, after Astrology: (1) write and keep dreams, with the three cards, calendar and backup; (2) symbols; (3) the sky and Patterns. Later pieces also work on dreams already written.
- **If transits are slow on the phone**: the page opens at once, the lists fill in when ready, and finished results are kept on the phone.
- **If press and hold selects text**: an "Add a symbol" button instead. Tap it, then tap the word.
- **Offline**: the town list is saved the first time the birth form opens and kept through app updates. The first birth chart needs internet; place lookup works offline after that.

## Measured

2026-12-27, headless Edge on the user's PC, rough test code, no phone:

- A month of transits, Sun to Pluto to 15 points, daily steps with exact times: 125 ms. Finding passes of Jupiter to Pluto 500 days each side: 307 ms.
- Sun, Mercury, Venus, Mars and the Moon for 300 dreams: 295 ms, positions only.
- Chiron was not measured (the test did not run it).
- The app's scripts and styles are about 565 kB compressed; `cards/` is 13 MB. The town list is still an estimate (0.8 MB plus other spellings), because `cities5000.zip` has not been downloaded.
- `sw.js` deletes its whole cache at each release, so the town list needs a cache of its own that `activate` leaves alone.
