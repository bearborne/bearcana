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

## Phone test results

2026-12-27, the user's iPhone, Safari 27.2, 414 x 715, `labs/phone-test.html`:

- A month of transits, Chiron and passes included: 249 ms, then 181 ms. Pass (limit 1 second).
- Transits of 300 dreams: 565 ms, then 522 ms. Pass (limit 1 second).
- Old clock changes: 19 of 19. Pass.
- Tapping, holding two words and scrolling all worked, and it felt easy.
- **Open**: the user answered yes to "did the phone select text, or show its own menu". The page itself saw no selection inside the dream and no menu, so what appeared is not known yet. Press and hold is not passed until it is.
- Asked what appeared: the user saw both highlighted text and a pop-up menu. Round 1 blocked selection only inside the dream, so the likely cause is that the phone picked text outside it, such as the word box or the lines nearby (not confirmed). Round 2 of the page blocks selection everywhere but the results box, and records what gets selected and where.
- The user chose to skip trying round 2. Press and hold is checked on the iPhone when dream symbols are built, with the "Add a symbol" button as the fallback.

## Town list, measured

2026-12-27: 70,280 towns, 3.0 MB, 1.4 MB compressed (limit 2 MB). Old time zones: 88 zones, 13 kB, 4 kB compressed.
