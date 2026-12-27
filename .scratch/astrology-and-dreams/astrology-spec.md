# Build plan 1: Astrology

Built first, before [Dream Roarnle](dream-roarnle-spec.md). Words in this plan follow [GLOSSARY.md](../../GLOSSARY.md). The decisions behind it are listed in the [map](map.md); where this plan is silent, the linked ticket decides.

## What gets built

An Astrology page with three tabs: **Sky now**, **Birth chart**, **Transits**. It shows positions and dates only, never meanings.

| Step | What the user can try after it |
|---|---|
| 0. Phone test | A test page on their own phone |
| 1. Sky now | The present page with better positions, inside Astrology |
| 2. Birth chart | Enter birth details, see the chart |
| 3. Saved charts and Manage data | Keep charts, switch between them, back everything up |
| 4. Transits | Day, week and month |

Rules for every step:

- One step at a time. Each goes live when its checks pass and the user has said yes to pushing.
- A tab that is not built yet is hidden. In step 1 only one tab exists, so no tab row shows.
- New scripts go in `index.html` after `js/sky.js`, and in `APP_FILES` in `sw.js`. Raise the cache number on every release.
- Plain scripts, no build step. Everything is worked out on the device.
- Look: minimal, gold hairlines, IM Fell, full words, one fact a line, wide rows. Follow layout D in [labs/astrology-prototype.html](../../labs/astrology-prototype.html), but rewrite its code.
- The repo is public: never put the user's own birth details in a file, a commit or a test.

## Step 0: phone test

**Done 2026-12-27** on the user's iPhone: speed and old clock changes pass, so neither needs its fallback. Press and hold is checked again in step 2 of the Dream Roarnle plan. Results: [In what order is each plan built?](issues/16-build-order.md).

One page, `labs/phone-test.html`, opened by the user on their phone. Big plain results, nothing saved to the app's data. It tests:

1. **Transit speed**: a month of transits, Sun to Pluto and Chiron, to 15 made-up points, with exact times and passes. PC reference without Chiron: 125 ms for the month plus 307 ms for passes. Pass: under 1 second.
2. **Dream speed**: Sun, Mercury, Venus, Mars and Moon transits for 300 days. PC reference, positions only: 295 ms. Pass: under 1 second.
3. **Press and hold**: a paragraph of words. Holding one opens a box. Pass: the phone does not select text or open its own menu, and scrolling and tapping still work.
4. **Old clock changes**: the page runs the dates in the "Results from 1970 on" table of the birth-place research and shows any that differ.

Record the phone, browser and results in [In what order is each plan built?](issues/16-build-order.md).

If a test fails:

- **Speed** (1 or 2): the page opens at once, the work runs in a background worker, the lists fill in when ready, and finished results are kept on the phone.
- **Press and hold**: use the "Add a symbol" button described in the Dream Roarnle plan.
- **Old clock changes**: add the failing dates to the correction table in step 2.

## Step 1: Sky now with better positions

**Built 2026-12-27.** The correction table worked and is kept: all 13 test charts match on 130 of 130 planets, 13 of 13 Chirons and 13 of 13 nodes, for about 14 kB compressed. The Moon and Mercury are not in the table; they matched without it. Rerun `labs/chart-check.html` after any change to `js/chart-math.js`; it already holds the printed Ascendant and Midheaven for step 2.

Decided in [Which calculation source do we use?](issues/04-choose-chart-source.md). Formulas and measurements: `git show research/chart-source:docs/research/chart-source.md`.

**Calculation**, in a new `js/chart-math.js` used by every page (move the position code out of `js/sky.js`):

1. Keep `astronomy.js`.
2. Round to the nearest minute, not down. Round the whole longitude first, so 29° 59.6′ moves into the next sign.
3. Chiron: restart from the nearest of a set of NASA JPL positions 5 years apart, 1920 to 2050, and add light time and aberration.
4. Mean North Node and mean Lilith.
5. Try a small correction table made from JPL positions. Keep it if the 13 test charts then match on all 130 Sun-to-Pluto positions. If not, leave it out and accept one-minute differences.

**Page**:

- The home button says "Astrology" instead of "Sky now". The `#sky` link and the app icon's shortcut open the Sky now tab.
- Order: time arrows, wheel, planets, Moon phase. Everything Sky now does today stays, except the two changes below.
- The wheel turns anticlockwise, with Aries on the left.
- Remove the one-line Moon notes (`MOON_NOTES`) and the unused planet meanings (`RULES`): Astrology shows information only.

**Checks**: the 13 celebrity charts in the research, planets and Chiron and node, to the minute. Sky now opened from home, from `#sky`, and offline.

## Step 2: birth chart

**Built 2026-12-27.** Form and chart in `js/birth-chart.js`, towns and clocks in `js/birth-place.js`, houses and aspects in `js/chart-math.js`. Checked: house starts within 0.71 of a minute on 12 test charts (Paul Newman is the known exception), all the clock-change dates below, plain spellings, a birth in Tromsø, an unknown time, and offline. Not done: the user's own comparison with astro-charts.com, and a try on a phone.

Differences from the plan: towns with the same name are told apart by the US state or the nearest big town, since region names needed another download; 28 missing Istanbul, Ankara and İzmir districts were added by hand, placed to about 1 km.

Decided in [How are birth details entered?](issues/05-birth-details-entry.md) and [What does a birth chart show?](issues/06-birth-chart-contents.md). Research: `git show research/birth-place:docs/research/birth-place.md`.

**Before starting**: ask the user's OK to download `cities5000.zip` (5.5 MB) from geonames.org.

**Town list** (`places.json`)

- Made once by a small script kept in `labs/`. Keep for each town: name, region, country, coordinates to 2 decimals, time zone, and a few other spellings (Turkish, English, local, old names). Sort by population.
- First list which big Istanbul, Ankara and İzmir districts are missing, then add them by hand (Kadıköy is a likely one).
- Search ignores accents and case. Also turn ı into i, ł into l, ø into o. Use `toLowerCase()`, not the Turkish version.
- Loaded when the birth form opens, not before. `sw.js` keeps it in its own cache, `bearcana-places-1`: `activate` must not delete that cache, and `fetch` serves the list from it first. If it is gone, fetch it again.
- Not loaded and no internet: "The town list needs internet the first time."
- Credit on the form: "Place data: GeoNames, CC BY 4.0, trimmed", with links.
- Write the real size in ticket 16. If it is over 2 MB compressed, drop spellings before dropping towns.

**Birth form**

- Typed boxes: day, month, year, hour, minute. 24-hour clock, number keypad on phones.
- 1920 up to now. Earlier: "Charts start from 1920." Impossible and future dates are refused in one plain line.
- "I don't know the time" hides the time boxes.
- Place: type, then pick from the list. Nothing found: "Pick the nearest town". No coordinates entry.
- Time zone: one line such as "UTC+3" that can be tapped and changed. Births before 1970 also show "Old record, please check".
- A time that happened twice: "Before or after the clocks went back?" with "Not sure", which uses the earlier one and marks the chart uncertain.
- A time that never happened: say so and ask for a corrected one.

**Time zones**

- Use the browser's `Intl.DateTimeFormat`. Try the offsets in force a day before and a day after, and keep those that turn back into the typed time: two matches means it happened twice, none means it was skipped.
- Before 1970, look first in a small table made from the time zone database's `backzone` file, for merged zones only (Oslo, Stockholm, Amsterdam and others), from 1920 on.

**Chart**

- 15 points: Sun to Pluto, Chiron, Ascendant, Midheaven, North Node (mean), Lilith (mean).
- Tropical, Placidus houses. Where Placidus fails, Porphyry houses and one line saying so.
- Aspects and orbs exactly as in the ticket's table. Ascendant to Midheaven is left out.
- Unknown time: 12:00 noon, no Ascendant, Midheaven, houses or their aspects; the Moon and its aspects are marked approximate.
- No settings.

**Tab**, in order: birth details, wheel, Planets, Beyond the planets, Aspects by strength (first 6, then "All"), Smaller aspects (behind "Show"), Houses.

- Rows such as "Sun in Taurus 26 07": symbol left, number quiet on the right.
- Tapping a planet opens its house and main aspects, and draws only its main aspect lines on the wheel. No lines otherwise.
- Wheel anticlockwise, Ascendant on the left. With no birth time, Aries on the left.
- Houses read down, 1 to 6 then 7 to 12, one column on a phone, with the symbols of the planets inside beside the degrees.

In this step a chart lasts until the app is closed. The tab opens on the birth form.

**Checks**

- The 13 charts again, now with Ascendant, Midheaven and house starts within 1 minute. Paul Newman's angles are a known exception.
- The clock-change dates in the research: Istanbul 1978 to 1984 and 2016, London 1968 to 1971, Stockholm July 1945 (+1), Oslo July 1960 (+2), Istanbul 1 Nov 1984 01:30 (twice), London 31 Mar 2024 01:30 (never).
- A birth far north, such as Tromsø.
- `Istanbul`, `Diyarbakir`, `Kadikoy`, `Lodz` typed plainly.
- The user compares their own chart with astro-charts.com themselves.
- Offline, after the form has been opened once.

## Step 3: saved charts and Manage data

**Built 2026-12-28.** Charts in `js/saved-charts.js`, backups and clearing in `js/manage-data.js`, Drive in `js/drive.js`. Every check below passes on the PC, phone and computer size; Drive was tested against a pretend Google Drive only. Not done: a try on a phone, and a real save to Drive.

Decided in [How do saved charts work?](issues/08-saved-charts.md) and [Where are dreams stored and backed up?](issues/14-dream-storage-backup.md).

**Saved charts**

- The chart shows first. A small notification asks "Save chart?", then a name box with "This is my chart", already ticked for the first one. Closing it leaves a small "Save" button.
- A name already used is refused: "You already have an Ayşe".
- Opening another chart or closing the app drops an unsaved one.
- With a "My chart", Astrology opens on Birth chart. Without one it opens on Sky now, and Birth chart asks "Whose chart?" with the saved charts or a new one.
- Tapping the name under the tabs opens the menu: charts, each with Edit, "My chart" marked, then "New chart". The choice covers Birth chart and Transits until the app is reopened.
- Edit is the same form, filled in, with "Save changes". Leaving without it changes nothing.
- Delete asks "Delete Ayşe's chart?", no undo. Deleting "My chart" while others remain asks which one is yours now; "none" is allowed.

**What is kept**: in localStorage under `bearcana-charts`, through `readJSON` and `writeJSON`. Each chart: `id`, `name`, birth date and time (or time unknown), the town's name, coordinates and zone, any offset the user changed, the before/after answer, `edited`. Beside the list, the id of "My chart". Positions are never kept as part of a chart.

**Manage data**, a new `js/manage-data.js`

- A button on the main page. "Manage history" and its panel leave the history page.
- Save to device, Restore, Save to Drive, Restore from Drive, Clear. Drive stays hidden unless switched on with `?drive`.
- Every action first asks which sections. All on for saving and restoring, all off for clearing. In this step: Tarot and Astrology. Dreams joins with Dream Roarnle.
- The history page's backup line stays as the reminder, and tapping it opens Manage data.
- Clearing asks first and cannot be undone. Tarot keeps its present choices (readings, cards of the day).

**Backup rules**

- The device file gets `version: 2` and holds only the chosen sections. Version 1 files still restore. `importBackup` must accept a file with no `history` or `notes`, and refuse only a file with no section it knows.
- Drive: tarot stays in `bearcana-backup.json`, unchanged, so an older copy of the app cannot damage it. Charts, and later dreams, go in a second file, `bearcana-more.json`. A section left out of a save keeps what Drive has.
- Restoring adds what is missing. If a chart is in both, the one edited last wins. Tarot merges as it does now.
- Deleting a chart leaves a small record: id and time, no name. At the next Drive save that includes Astrology, the chart leaves Drive, and Drive keeps the record. A copy still on a second device stays there, but is not put back in Drive unless it was edited after the deletion.
- Restoring something that was deleted here removes the record and counts as an edit, so the next save keeps it.
- The last backup time is kept for each section. The reminder rule stays 5 new entries and 14 days. Charts do not count as entries.

**Checks**

- Save, clear, restore, for each section alone and both together.
- An old version 1 backup file.
- Delete a chart, save to Drive, restore: it stays gone. Delete, then restore before saving: it comes back.
- Two charts with one name after a restore: both are kept, since the id decides.
- Present readings, notes and themes are untouched after the update.

## Step 4: transits

**Built 2026-12-28.** In `js/transits.js`; its checks are in `labs/transit-check.html` (11 of 11), which should be rerun after any change to it or to `js/chart-math.js`. Phone and computer size and offline checked on the PC. Not done: the user's try on their phone.

Decided in [What counts as a transit, and when is it in effect?](issues/07-transit-rules.md).

**Calculation**, in a new `js/transits.js`

- Sun to Pluto and Chiron, five main aspects, to all 15 birth points, 1 degree.
- Find when each planet comes within 1 degree, is exact, and leaves. Steps of a day are enough for the Sun and planets; the Moon needs steps of an hour.
- Turning back without leaving the range is one transit with several exact dates. Never exact: the closest point, marked "closest".
- Passes: separate times belong together ("1 of 3") when the planet stays within 30 degrees of the exact point in between. Search outward until it goes further than that.
- Take it in small pieces so the page never freezes, whatever the phone test says.

**Tab**

- Day, week (7 days), month (30 days), with arrows and "Today". Opens on Day. The phone's time zone. No wheel.
- **In effect**: active now, or at noon on another chosen day, closest to exact first.
- **Upcoming**: not started, peaking within the view, in date order.
- **Moon today**: day view only, every Moon transit peaking that day, in time order, past ones dimmed.
- **In the sky**: sign changes (the Moon's in the day view only), retrogrades starting or ending, new and full Moons.
- A line reads "Jupiter square your Pluto" with its date, or "Ayşe's Pluto" for another person's chart. Tapping opens start, exact dates, end, how far from exact now, retrograde or not, and the pass.
- Unknown birth time: no transits to the birth Moon (one line says why), Ascendant or Midheaven. Dates to the birth Sun, Mercury, Venus and Mars are marked approximate.
- No "My chart" and none chosen: "Whose chart?"

**Checks**

- About 5 main transits at a time and about 41 new ones in 30 days, averaged over several charts: the counts found while planning.
- New and full Moons, sign changes and retrograde dates against a published table.
- A pass set of 3 for a slow planet, and one planet that turns back before exact.
- The user tries day, week and month on their phone.

## Small choices this plan made

Nobody was asked about these. Change any of them freely:

- The 1-second pass mark in the phone test and the 2 MB limit for the town list.
- File names, and charts kept in localStorage.
- Transits opens on Day.
- Restoring a deleted chart counts as an edit.
- 30 degrees as the limit that joins passes together.
