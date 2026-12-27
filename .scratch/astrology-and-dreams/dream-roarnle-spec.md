# Build plan 2: Dream Roarnle

Built after [Astrology](astrology-spec.md), which supplies "My chart", transits and Manage data. Words in this plan follow [GLOSSARY.md](../../GLOSSARY.md). The decisions behind it are listed in the [map](map.md); where this plan is silent, the linked ticket decides.

## What gets built

A dream journal. The name is spelled exactly "Dream Roarnle".

| Step | What the user can try after it |
|---|---|
| 1. Write and keep dreams | Write, find, edit and back up dreams, with their cards and Moon |
| 2. Symbols | Gold words, meanings, own symbols, the symbol browser |
| 3. The sky and Patterns | A dream's transits, and what comes back |

Later steps also work on dreams already written.

Rules for every step:

- One step at a time. Each goes live when its checks pass and the user has said yes to pushing. Buttons for later steps stay hidden.
- Dreams are read only on the device: no AI, nothing sent for analysis. They leave it only when the user saves a backup.
- Look: built on the reading summary, reusing its classes, as in [labs/dream-prototype.html](../../labs/dream-prototype.html) (rewrite its code). No glows, no tilted cards, no symbol drawings, no dense ruled lists.
- New scripts go in `index.html` and in `APP_FILES` in `sw.js`. Raise the cache number on every release.
- One screen on a phone, smooth on a phone.

## Step 1: write and keep dreams

Decided in [What does a dream keep?](issues/10-dream-contents.md), [What does Dream Roarnle look like?](issues/13-dream-roarnle-prototype.md) and [Where are dreams stored and backed up?](issues/14-dream-storage-backup.md).

**Home**: a fourth button, "Dream Roarnle".

**Writing page**, open and ready to type

- Title: the night ("Last night"). Three cards: **The day** (card of the day), **The night** (the Moon's phase and sign), **The dream** (dream card, or "Draw"). With no card of the day, The day is left out.
- "What did you dream?", Save dream, then Earlier dreams on the hairline: date left, name and first words right.
- Words are kept as they are typed, from the first word. A dream with no words is never kept. Save dream finishes it.
- Reopening the app with an unfinished dream shows it again, ready to continue.

**Date**: the day the dreamer woke up. Today to start with; any past date.

**Calendar**: opened by tapping the date. A plain month, a gold dot under nights with a dream, a thin circle on the chosen night, no future nights.

- Nothing typed: picking a night opens its dream, or an empty page. If that night has several, it lists them.
- Words typed, or editing: picking a night moves the dream there.

**A finished dream**: name (tap to rename), date, the three cards, the words, "Another dream this night", Delete. Edit is at the top right. With no title, the first few words stand in.

**Cards**

- Card of the day: the dream keeps its own copy for its date, taken from the tarot history or from today's card. If the card is revealed after the dream was written, it is added then. Clearing the tarot history does not remove it.
- Dream card: one, optional. Drawn (follows the Court cards and Reversed cards switches) or chosen from the whole deck, either way up. Reuse `js/choose-card.js`. Replacing asks "Replace the Tower?"; removing is allowed.
- Dream cards never enter Your history, its counts or the tarot patterns.
- Moving a dream's date changes the card of the day and the Moon. The dream card stays.

**The Moon**: four names, New, Waxing, Full and Waning. New and Full cover the day itself and one day either side. Phase and sign are taken at the midnight that starts the waking day.

**Delete** asks first, no undo.

**What is kept**: in the browser's larger store, IndexedDB, a database called `bearcana`, in a new `js/dream-store.js`.

| Store | Each item |
|---|---|
| `dreams` | `id`, `date`, `title`, `words`, `finished`, `dayCard`, `dreamCard`, `symbolsAdded`, `symbolsRemoved`, `created`, `edited` |
| `meanings` | `id`, `symbol`, `dream` (or none), `dreamDate`, `text`, `created`, `edited` |
| `symbols` | the user's own: `id`, `name`, `forms`, `created`, `edited` |
| `gone` | `id` and time of each deletion, no words |

- Make all four stores now, so later steps need no change to the database.
- Save the typing after a short pause, and at once when the page is hidden or closed.
- If the store cannot be opened, say so in one plain line before the user types. Never lose words silently.

**Manage data**: a third section, Dreams. It covers dreams, meanings and own symbols.

- Clearing has two separate picks: "Dreams" and "Symbol meanings" (with the user's own symbols). Clearing tarot never touches dreams.
- Backup, merging and deletion follow the rules in the Astrology plan, with dreams in `bearcana-more.json`.
- Reminder: readings and dreams count together towards the 5 new entries, with the 14-day rule. Each counts from its own section's last backup, so a save without dreams does not cover them. It shows on the history page and in Dream Roarnle, and tapping it opens Manage data.

**Checks**

- Type, close the tab without saving, reopen: the words are there.
- Two dreams in one night. Move a dream to another date. Clear tarot: the dream keeps its card.
- Save, clear and restore dreams alone, and with the other sections. Delete, save to Drive, restore: it stays gone.
- A dream edited on two devices: the later edit wins.
- 500 made-up dreams: the page still opens and types smoothly.
- The user writes a real dream on their phone.

**Built 2026-12-28.** The page in `js/dreams.js`, the store and merging in `js/dream-store.js`; choosing a card reuses `js/choose-card.js`. The checks pass on the PC in phone and computer size, and offline; Drive was tested against a pretend Google Drive only. Not done: the user's try on their phone.

## Step 2: symbols

Decided in [Which dream symbols does the app know?](issues/11-dream-symbol-list.md) and [What does each dream symbol say?](issues/15-dream-symbol-wording.md). Matching tests: `git show research/dream-symbols:docs/research/dream-symbols.md`.

**The list** (`dream-symbols.js`): all 97 from [dream-symbol-wording.md](dream-symbol-wording.md), copied word for word. Each has `id`, `name`, `group`, `keynote`, `jungian`, `psyche`, `tradition` (41 have none), `words`, `phrases`, `notWhen`. Adding a symbol means adding one entry. `symbols.js`, for the card pictures, is untouched.

The word lists are written during the build. Groups follow the wording file, joined into eight: Happenings, People, Creatures, Places, Water, earth and sky, Travel, Things, Events.

**Finding symbols**

- Whole words, with every form listed (tooth, teeth). No library and no spelling correction.
- Longest phrase first, allowing one or two small words inside ("teeth were falling out"). Words used by a phrase do not count again for another symbol.
- `notWhen` phrases cancel a match ("couldn't bear", "fell asleep").
- Skip a symbol when no, not, without, wasn't, isn't, weren't or never comes within two words before it in the same clause. "Couldn't find the door" still counts.
- The user's own symbols match by their words, by the same rules.
- Found again from the words each time, so new symbols appear in older dreams. `symbolsAdded` and `symbolsRemoved` are applied last, so the user's fixes survive edits.

**In a finished dream**

- Symbols appear as gold words, and as names on the hairline with the latest of your meanings, or the Jungian one.
- Tapping one opens its box: name, keynote, "What did it mean in this dream?", your meanings from every dream with their dates, then Jungian, Psyche and Tradition. It also says how many dreams it is in, over all time. "Not a symbol" removes it from this dream.
- Pressing and holding any other word opens the same box, with "+ the" style buttons that add neighbouring words. Typing a meaning makes it a symbol; leaving it empty changes nothing.
- In the phone test, press and hold worked on the user's iPhone, but the phone also highlighted text and showed its menu. Build it as in round 2 of `labs/phone-test.html`: no selectable text on the dream page or in its box, except where the user types. The user skipped trying round 2, so try this on their iPhone before this step goes live. If the highlight or menu still appears, use an "Add a symbol" button instead: tap it, then tap the word.
- "Add" beside the symbols adds a missed one from the list.
- Your meanings can be edited or deleted one by one. They add up and never overwrite each other. Deleting a dream keeps the meanings it gave, with its date.
- No summary, no overall meaning, no reflection question.

**Symbol browser**, the Symbols button: search, group buttons, tiles with name and keynote, then "Add your own". Modelled on `js/browse.js`. A symbol's page has your meanings, the built-in ones, and the dreams it appeared in. The user's own symbols form a group, "Yours", and say "your own symbol" where a keynote would be.

**Checks**

- The research's 18 sentences: at least 30 of 35 symbols found, at most 1 false.
- All 97 entries compared with the wording file by script.
- A removed symbol stays removed after the words are edited. A new own symbol shows up in an older dream.
- Meanings survive deleting their dream, and a backup and restore.
- Press and hold on the user's phone, on a real dream.
- Before calling it finished, the user tries it on dreams of their own. Those stay on their device and never go in the repo.

**Built 2026-12-28.** The list in `dream-symbols.js`, finding in `js/find-symbols.js`, the pages and windows in `js/symbol-pages.js`. `labs/symbol-check.html` runs the 18 sentences (33 of 35 found, none wrong; the word lists were written knowing them, so real dreams will score lower) and compares all 97 entries. The other checks pass on the PC in phone and computer size, and offline; Drive against a pretend one only. Not done: press and hold on the user's iPhone, and the user's try on their own dreams.

## Step 3: the sky and Patterns

Decided in [Which dream patterns are shown?](issues/12-dream-patterns.md) and [What does a dream keep?](issues/10-dream-contents.md).

**The sky**, on a finished dream

- Transits in effect at any time on the waking day, midnight to midnight, closest to exact first; that day's Moon transits; its "In the sky" events. No upcoming list.
- First four, then "All". Tapping one opens its details, as in Astrology.
- Worked out from the current "My chart" each time, never from the chart switched to. No "My chart": no transits, only the "In the sky" events.

**Patterns**, its own page, apart from the tarot patterns

- At the top: the number of dreams in the span. Then 30 days (opens first), This year, All time.
- Repeated cards as a row (dream cards and cards of the day separately), then symbols, pairs, the Moon and transits on the hairline, count on the left.
- Something shows once it is in two or more different dreams, and counts once per dream. Five most repeated in each group; ties go to the most recent. An empty group is hidden. Nothing at all: "Nothing has come back yet."
- Pairs are two symbols in the same dream.
- Transits: Sun, Moon, Mercury, Venus and Mars only. The same planet, aspect and birth point count as the same transit. None without a "My chart".
- A card counts the same upright or reversed.
- Plain counts. No claim that anything caused anything.
- Tapping a pattern lists its dreams, newest first, within the span; tapping a dream opens it. A symbol's list links to its page in the symbol browser, a card's list to the card's page.
- Counts show at once; the transits group fills in when ready. The phone test was fast enough (300 dreams in 0.57 seconds), so nothing needs keeping.

**Checks**

- Made-up dreams with known repeats: every count is right, and a removed symbol is not counted.
- Changing "My chart" changes the transits, and nothing else.
- 300 dreams on the user's phone.
- Your history and the tarot patterns show nothing from dreams.

**Built 2026-12-28.** The sky in `js/dream-sky.js`, Patterns in `js/dream-patterns.js`. The checks pass on the PC in phone and computer size, and offline. On the PC, Patterns takes about 0.4 seconds for 300 dreams and 0.8 for 500, never stopping the page for more than about 0.05. Not done: 300 dreams on the user's phone; everything left for the phone is in [final-phone-test.md](final-phone-test.md).

## Small choices this plan made

Nobody was asked about these. Change any of them freely:

- The Moon is taken at the midnight that starts the waking day.
- A night with several dreams lists them when picked in the calendar.
- "In the sky" events still show on a dream with no "My chart", since they are the same for everyone.
- The user's own symbols sit in a group called "Yours".
- A card counts the same upright or reversed, and ties go to the most recent.
- Words used by a phrase do not count for a second symbol.
- How far a dream's transits are from exact is taken at noon of the waking day. "30 days" is today and the 29 days before it.
- A Moon transit counts for a dream when it is exact on the waking day, the same ones the dream shows.
