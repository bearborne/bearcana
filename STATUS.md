# Bearcana status

## Where I left off
**2027-01-02: a card's page: You, Feeling, Challenge, Advice and Action stand in one line on phones (`.ir-many` in `style.css`), and the page now ends with the question, then the note, then Your draws, across both columns on a computer (`detailsBody` in `js/card-pages.js`). Checked in phone and computer size on the PC; not on a phone. Cache tarot-v288, committed and pushed.**

**2027-01-02: home page: every 20 seconds the sleeping bear does one of four longer things, in a new order at every visit: a brow twitch, nodding off, a star on its nose that it sneezes to dust, one eye following a star (`HABITS`, `HABIT_EVERY`, `habitStar` in `js/home-three.js`; picked from `labs/bear-sleep-mockups.html`, 1, 6, 9, 10). Its ear flicks, sniffs and eye-opening are kept and rest meanwhile; touched, it wakes and leaves off. Checked in phone and computer size on the PC; not on a phone. Cache tarot-v287, committed and pushed.**

**2027-01-02: on phones the moving sky holds still while a dream is being written, in the journal and in the home page's box, so the keyboard gets the phone's time (`writingDream`, `skyTime` in `js/core.js`). It goes on from the same place once the box is left, or after 12 seconds with nothing typed. Checked at phone size on the PC; not on a phone. Cache tarot-v286, committed and pushed.**

**2027-01-02: one Back and Home capsule (chevron, star, house) on every page (`js/page-nav.js`; "Back and Home" in `style.css`). Home goes to the home page through the greater black hole from anywhere. On phones: sliding right goes back (only from the left edge on the table, the home and Tarot screens, and cards you can turn through), the phone's own back gesture goes back a page instead of leaving the app, and holding a finger down selects nothing except in text boxes. Checked on the PC with pretend touches; not on a phone. Cache tarot-v285, committed and pushed.**

**2027-01-02: home page: Astrology and Dream Roarnle have a starred button like "Open Tarot" ("Open Astrology", "Open Dream Roarnle"), and all three are bigger (`.star-btn` in `style.css`, `openSky`, `openDream` in `js/home-three.js`). On a computer "Save dream" takes the place of "Open Dream Roarnle" once there are words; on a phone it stands over it, and "All dreams" is gone. The three names at the top are gone on a computer (phones keep them, under the pictures). Checked on the PC only. Committed and pushed with tarot-v285.**

**2027-01-02: home page: the sleeping bear is see-through, only gold lines like the wheel and the cards (the dark patch under its mouth and the warm glow behind it went with it). Its dreams now come from it: each begins as a few stars in its forehead, rises out of its head, takes shape, floats over the ear and out to one side (left and right by turns) and comes apart into stars; a thread of stars ties it to the bear while it is young (`manyDreams`, `dreamPic` in `js/home-three.js`; `LIFE`, `EVERY` set the pace). The dreams no longer wander, meet or flare. Checked in pictures in phone and computer size on the PC; smoothness not measured, not on a phone. Cache tarot-v282, committed and pushed.**

**2027-01-02: all 792 dream symbol meanings are rewritten as exact Jungian entries, like an encyclopedia (`jungian` in `dream-symbols.js`; its writing rules are at the top of the file). A symbol's window shows only that meaning and your own; the Psyche and Tradition lines stay in the file, unshown. Cache tarot-v281, committed and pushed.**

**2027-01-02: home page: the bear dreams the new drawings (`js/dream-pics.js`, the ones with up to 26 stars, in a new order at every visit). Each comes up star by star, stays a while, thins out and goes, and a different one appears elsewhere (`dreamPic`, `anew` in `js/home-three.js`); the dust, the wandering and the flares are kept. A little larger on a computer. Checked in phone and computer size on the PC; not on a phone. Cache tarot-v280, committed and pushed.**

**2027-01-02: on a computer a saved dream fits the window with nothing to scroll: letters and picture take the size there's room for, a tapped symbol is told in the place of the three, and in a short window the sky stands under the night's cards instead of the calendar (`fitDream` in `js/dreams.js`, end of `wide.css`). A very long dream still scrolls in its own column; phones scroll as before. Checked on the PC only. Cache tarot-v279, committed and pushed.**

**2027-01-02: a saved dream uses the whole page on any screen wider than tall: on a phone or tablet held sideways the dream plays large on the left, with its night, symbols and sky on the right; on a computer three columns (`.dream-read` in `style.css` and `wide.css`). The picture grows with the room over the words (`place` in `js/dream-pics.js`). Upright phones are unchanged. On a computer a short dream stands in the middle of the window. Checked on the PC only. Cache tarot-v278, committed and pushed.**

**2027-01-02: a saved dream plays over its words: star pictures of its symbols, in the order of the dream, each turning into the next (the stars glide the short way to their new places and carry the lines along, `way` and `MELT`), with dust rising from the word it comes from (`js/dream-pics.js`; picked from `labs/dream-drawings-mockups.html`, 3, then set faster still, 1.6 seconds a picture: `EACH`). 105 drawings stand for about 300 of the 792 symbols; the rest are passed over, and a dream with none has no picture. All drawings on one page: `labs/dream-drawings-sheet.html`. Checked in phone and computer size on the PC; smoothness not measured, not on a phone. Cache tarot-v275, committed and pushed.**

**2027-01-02: a saved dream's long list of symbols is gone: three are told side by side, the rest are names, and a tapped name is told under them (`symbolsAtAGlance` in `js/symbol-pages.js`, `.symbol-three` in `style.css`; picked from `labs/symbols-list-mockups-round2.html`, 2). On a computer a saved dream now reads down one wide column. Checked in phone and computer size on the PC; not on a phone. Cache tarot-v271, committed and pushed.**

**2027-01-02: a saved dream's gold words have "Tide": sunlight rolls through them without end, one wave over the whole dream (`.dream-gold` in `style.css`, `tideWords` in `js/symbol-pages.js`; picked from `labs/dream-keywords-magic-mockups-round2.html`, 1). Phones set to reduce motion keep plain gold. Checked in phone and computer size on the PC; not on a phone. Cache tarot-v270, committed and pushed.**

**2027-01-01: Dream Roarnle finds far more in a dream: 792 symbols instead of 97, all in `dream-symbols.js`. The missing words came from counting real dreams (DreamBank's open dataset; Reddit can't be opened from here); on 2,684 others, meaningful words recognised went from 16% to 68%, and a typical dream from 5 symbols to 22. Everyday symbols (people, sitting, table) are listed after the striking ones, in a dream and in Patterns (`EVERYDAY`). The finder also catches other word endings and small typing slips (`nearWord` in `js/find-symbols.js`; real words that only look alike go in `NOT_NEAR`). Saved dreams pick it all up by themselves. Many words now have a symbol of their own (candle was Light, knife was Weapon, rain was Water). Most new ones have no Tradition line. Test pages: `labs/dream-words-check.html` and `labs/symbol-check.html`. Checked in phone size on the PC; not on a phone. Cache tarot-v269, committed and pushed.**

**2027-01-01: the card of the day lightly tints the skies inside the sections, never the home page (a strong tint everywhere was tried and judged overpowering): on the Tarot pages only the smoke above the fire, in Astrology only the lit parts of the clouds and the lightning. The Astrology wheels' lines and shaded signs take a little of it too (`inkCharts`); the home page's wheel doesn't. Strength: `DYE` in `js/galaxy-sky.js` (`tint`, `dyed`). Dream Roarnle's sky is unchanged. Checked in computer and phone size on the PC; not on a phone. Cache tarot-v265, committed and pushed.**

**2026-12-31: Astrology: the dark disc behind the birth wheel is gone (open sky, brighter lines, a thin dark edge round the symbols; picked from `labs/birth-wheel-background-mockups.html`, 1), and Sky now's chart is drawn the same way: planets outside on lines from their stars, the Moon in the middle; the runes and hexagram are gone, and tapping a planet opens its row (`buildWheel` in `js/sky.js`). Behind all three Astrology tabs is now the home page's storm, dark blue clouds with its lightning (`make("storm")` in `js/galaxy-sky.js`; the bolts are shared, `galaxySky.bolts` from `js/home-three.js`); the clouds sail by at twice the home page's pace (faster was too much), with half its lightning, and the stars stand still. The line under the birth wheel is gone: what is tapped is written in the middle of the wheel (`birthSay`), and the wheel takes the height that was left over (`wide.css`); the houses are one column under 1680 px, as they ran off the side. Checked in phone and computer size on the PC; not on a phone. Cache tarot-v262, committed and pushed.**

**2026-12-31: the home page's Tarot sky (ember smoke, rising sparks) is now behind the Tarot page, the reading table (runes unchanged), The cards, Your history and Themes, on phone and computer (`make("ember")` in `js/galaxy-sky.js`, set up in `js/home.js`); the reading summary and card pages stay plain dark. On a computer the Astrology charts stay exactly in place while the lists scroll (`wide.css`). Checked in phone and computer size on the PC; not on a phone. Also: widening the window no longer leaves a second Astrology wheel on the home page (`js/home-three.js`). Cache tarot-v256, committed and pushed.**

**2026-12-31: Tarot, Astrology and Dream Roarnle have computer layouts using the whole window (new `wide.css`, only from 1100 wide; the pieces are grouped for it in `js/birth-chart.js`, `js/transits.js`, `js/symbol-pages.js`, `js/dreams.js`, `index.html`): card of the day beside the spreads, search and tabs down the left of The cards, history and symbols, two months of daily cards side by side, a big wheel beside its lists, and a calendar always under the night's cards. Checked in four computer sizes and at phone size on the PC; not on a phone. Went in with cache tarot-v256, committed and pushed.**

**2026-12-31: home page: after the reveal the keyword cards float softly up and down beside the card, facing you, for 7 seconds once the last word is lit, then ease into their flight (`READ`, `still`, `loose` in `js/home-three.js`). "Open Tarot" is back at the bottom on a computer, so Tarot opens without revealing; on the phone "Tarot" under the fan has a bigger press area. Checked in phone and computer size on the PC; not on a phone. Cache tarot-v254, committed and pushed.**

**2026-12-31: computer's home page: the two stars at the bottom (under Card and Dream) are gone; "Save dream" still comes there once there are words, and Tarot opens from its name. Phone unchanged. Checked on the PC. Cache tarot-v251, committed and pushed.**

**2026-12-31: home page: the wheel, the fan and the bear share one gold and two lines: strong round the outside, fine inside, no glow round the wheel (`homeLine` and `HOME_GOLD` in `js/bear-fan.js`, used by `js/home-three.js`; picked from `labs/home-lines-mockups.html`, 5). Checked in computer and phone size on the PC, and through a reveal; not on a phone. Cache tarot-v250, committed and pushed.**

**2026-12-31: home page: the words under the three figures look alike: Chart, Card and Dream, today's answer in italics under each (`.part-word` and `.part-say` in `style.css`, `showCotdLabel` in `js/home.js`; picked from `labs/home-words-mockups.html`, 5). The dates and the card's saying are gone from there; a dream begun on an earlier night still shows its date. The three names on top (`.way-name`) are a size larger, and they and Chart, Card and Dream are in Cinzel capitals (picked from `labs/home-names-mockups.html`, 2, and `labs/home-fonts-mockups.html`, 3); the title keeps its own letters. Checked in phone and computer size on the PC; not on a phone. Cache tarot-v249, committed and pushed.**

**2026-12-31: computer's home page: the wheel, the fan (or its card) and the bear are equally tall on one middle line, the words under them start on one line, and the stars are level (`placeWide` in `js/home-three.js`; `--sink` moves the revealed card onto the line). Checked in six window sizes on the PC. Phone layout unchanged. Cache tarot-v248, committed and pushed.**

**2026-12-31: computer's home page: the four lines under the dream are now one thin gold line under the words, sinking a step with each new row (`sinkLine` in `js/home-three.js`; picked from `labs/dream-writing-mockups.html`, 2). Phone layout unchanged. Checked in four window sizes on the PC. Cache tarot-v248, committed and pushed.**

**2026-12-31: the card of the day's fan is five see-through cards, one thin gold line each, with the seven stars of the Great Bear joined across them (`js/bear-fan.js`; picked from `labs/card-back-clear-mockups.html`, 4). At the reveal the thread lets go and the cards go to gold dust. On the phone the unrevealed Tarot button is a small see-through card with a star. Checked in phone and computer size on the PC; not on a phone. Cache tarot-v249, committed and pushed.**

**2026-12-30: two phone fixes on the home page after the reveal: the rest of the fan always goes, even if the card back's picture is slow to load (`dustToWords` in `js/home.js`); a reversed card of the day's small picture stands on the Tarot button instead of below it (`.mini.reversed` in `style.css`). Checked in phone size on the PC; not on a phone. Cache tarot-v247, committed and pushed.**

**2026-12-30: computer's home page: the bear and the dream writing are one figure, its gold dust falling into thin lines you write on (`den` and `placeWide` in `js/home-three.js`; picked from `labs/dream-together-mockups.html`, 3); the star under them turns into "Save dream" once there are words. The three names stand on one line across the top, and the Tarot and dream stars are level. Phone layout unchanged. Checked in five window sizes on the PC; not on a phone. Cache tarot-v246, committed and pushed.**

**2026-12-30: home page: Tarot is one figure in the middle of its part (card of the day, its words, the star, "Tarot"), and each keyword of the card flies round it on a small card with a star, one endless swirl over, down, behind and up again with loops, flips and a thin gold dust trail (`flyKeys`, `dustTrails`), faster while the mouse is on the card ("The keyword cards" in `js/home-three.js`; picked from `labs/tarot-together-mockups.html`, 6). They are hidden until the reveal, whose gold dust now gathers into them (`window.keywordCards`, `js/home.js`). Replaces the bare flying cards (`cardFlight()`). Checked in computer and phone sizes on the PC; not on a phone. cache tarot-v245, committed and pushed.**

**2026-12-30: the small flying Tarot cards redrawn. Round 2 had four looks (night sky, drawn in light, your own deck, stardust), turning in 3D and shedding gold dust: `labs/tarot-flying-cards-mockups-round2.html` and `.png`. Round 1 (flat cards) was judged to lack magic and elegance.  Round 2 was rejected too ("bloated and overly polished, we need minimal"). Round 3 is bare hairlines, three cards, no glow or dust: `labs/tarot-flying-cards-mockups-round3.html`; "One star" picked and built into the home page (`cardFlight()` in `js/home-three.js`, now five cards at the user's request, cache tarot-v242, committed, not pushed).**

**2026-12-30: home page: Astrology is one figure: the wheel of signs with a sun at its heart drawn in the same thin gold line (a ring with a point of light, open blades and wavy rays) (no black hole, and the sky no longer bends or swirls) and the six planets' names round it (`wheel`, `turnPlanets` and `wheelScene` in `js/home-three.js`; picked from `labs/astrology-one-figure-mockups.png`, 2; that mockup's live page no longer runs, as it was drawn over the old code). On the phone the names stand still, close against the wheel, until Astrology is opened. Checked in phone and computer size on the PC; not on a phone. cache tarot-v240, committed, not pushed.**

**2026-12-29: new home page title, "Tide": thin pale bone letters (Julius Sans One) with golden sunlight swelling up inside them like a slow sea, right on the three skies (`PAPER` and `letters` in `js/home-three.js`, picked from `labs/home-title-mockups-round13.html`, 3). It replaces the black Unbounded letters. Checked in phone and computer size on the PC; not on a phone, and not during the reveal's bright sky. Slowed to a quarter speed on 2026-12-30 (one swell about every half minute). cache tarot-v234, committed, not pushed.**

**2026-12-29: home page: the title has no background of its own: the three skies reach the top of the page (`skyBoxes`) and the chosen title (Unbounded, black ink turning gold as light passes) stands on them, with a thin ivory line so black reads on the dark. Astrology's sky is cold dark blue storm clouds with lightning inside (`storm` and `strikes` in `js/home-three.js`), and its black hole is a plain black circle that bends the clouds and stars round it (`BEND`). Checked in phone and computer size on the PC; not on a phone. cache tarot-v232, committed, not pushed.**

**2026-12-29: on the phone's home page the small flying cards stay behind the fan until the card of the day is revealed, then fly round it (`flown` in `js/home-three.js`). One tap on the fan or "Reveal card of the day" opens Tarot and then turns the card; a tap on "Tarot" only opens it (`asksReveal`). Checked at phone size on the PC; not on a phone. Cache tarot-v226, committed, not pushed.**

**2026-12-29: new home page title: big black "Bearcana" (Unbounded typeface) on ivory paper with a slowly turning engraved sun; the ink turns to gold as each ring of light passes (`PAPER` and `printTitle` in `js/home-three.js`, picked from `labs/home-title-mockups-round9.html`, 2). The constellation over the name is gone. Also fixed: the home skies and title come back if a phone takes the graphics chip away. Checked in phone, tablet and computer size on the PC; not on a phone. Cache tarot-v224, committed, not pushed.**

**2026-12-29: on the phone's home page the card of the day's name now comes right under its card, with "Tarot" below it (`--under` in `js/home-three.js`, `.way-0 .way-name` in `style.css`). Six title backgrounds to pick from: `labs/home-title-mockups.html` (none is in the app yet). Checked at phone size on the live site; not on a phone. Cache tarot-v223, committed and pushed.**

**2026-12-29: the home page bear moves in its sleep again: ears flick, nose sniffs, eyes open, blink and shut, and its breath shows over the dust. They were lost in v210; now they run on their own clock (`IDLE` in `js/home-three.js`). Checked frame by frame at phone size on the PC; not on a phone. Cache tarot-v221, committed and pushed.**

**2026-12-29: the home page's three skies are back: the gap fix (v219) had stretched the title band over them (`.sky` in `style.css`). Checked in phone and computer size on the PC. Cache tarot-v220, committed and pushed. The bottom gap is gone on the home page on the real iPhone.**

**2026-12-29: the empty strip at the bottom of the iPhone app: the phone reports a height 48 short, so `js/core.js` measures it (`--short`, `fullHeight()`) and every full-screen layer reaches down over it. Checked on the PC with a pretend short phone; not on a phone. Cache tarot-v219, committed and pushed.**

**2026-12-29: new home page in three equal parts, each with its own sky: Astrology (six planets with today's degrees circling a black hole), Tarot (card of the day) and Dream Roarnle (dream box and bear). On a phone a tap brings one part up full screen; on a computer they stand side by side (`js/home-three.js`, replacing `js/home-galaxy.js`; picked from `labs/home-three-parts-mockups-round17.html`). Checked in phone and computer size on the PC; not on a phone. Cache tarot-v218, committed and pushed.**

**2026-12-29: new app icon, "Deep night": a purple tarot card with the app's sleeping bear under a star (picked from `labs/app-icon-amethyst.html`, 9). The old one is `icon-versions/icon@2026-12-29_before-deep-night.svg`. Checked on the PC; not on a phone. The browser tab shows the card alone, no background. Cache tarot-v217, committed and pushed.**

**2026-12-29: the home page swirl is toned to the sky above it: dusty lavender and indigo, softer heart, for every card's colours (the galaxy shader in `js/home-galaxy.js`). Checked on the PC at computer size; not on a phone. Cache tarot-v216, committed and pushed.**

**2026-12-29: new skies in the galaxy's colours (`js/galaxy-sky.js`, picked from `labs/home-sky-mockups.html`): rising stardust on the home page, coloured mist behind Tarot, Astrology and Dream Roarnle. The Tarot page shows the card of the day in place of the flying cards. The two stars between the home buttons are gone, and card borders are smooth lines (`.cback::before`). Checked on the PC; not on a phone. Cache tarot-v215, committed, not pushed.**

**2026-12-29: the home page bear's dream never stops: its star picture hangs just above the head and keeps turning into the next one, thoughts always rising, gold dust as before (picked from `labs/dream-steady-mockups-round2.html`, idea 1; `dreamer` in `js/home-galaxy.js`). Checked in phone and computer size on the PC; not on a phone. Cache tarot-v210, committed, not pushed.**

**2026-12-29: Dream Roarnle's Moon is gone: the bear now melts into gold stardust below its chin (picked from `labs/dream-no-moon-mockups.html`, idea 3), and the home buttons run Tarot, Astrology, Dream Roarnle, left to right (`js/home-galaxy.js`). Checked in phone and computer size on the PC; not on a phone. Cache tarot-v209, committed, not pushed.**

**2026-12-29: the Tarot button (and the big one on the Tarot page) lost its circle: the six cards now fly every which way round the star, tumbling (`cardFlight` in `js/home-galaxy.js`). Checked at phone size on the PC; not on a phone. Cache tarot-v208, committed, not pushed.**

**2026-12-29: the Astrology button on the home page is simpler: a thin ring, plain signs, and a globe of three circles turning round a small eclipse; planets keep their trails and joining lines and speed up on hover (picked from `labs/astrology-button-blends.html`, C; drawn in `skyScene` in `js/home-galaxy.js`). Checked in phone and computer size on the PC; not on a phone. Cache tarot-v208, committed, not pushed.**

**2026-12-28: the home page's three buttons now come in together with the cards; the galaxy fades in behind them when it's ready, and the whole scene sits lower, about a third of the swirl off the screen; its edge line no longer comes and goes (`js/home-galaxy.js`). Checked in phone and computer size on the PC; not on a phone. Cache tarot-v206, committed, not pushed.**

**2026-12-28: birth chart wheel made clearer: bigger symbols, slightly brighter lines between signs and houses (taking those lines out was tried and rejected), every other house tinted gold with each sign in its houses' own tone (`labs/birth-wheel-tint-fix.html`), and tapping a planet names it under the wheel. Checked in phone and computer size on the PC; not on a phone. Cache tarot-v206, committed, not pushed.**

**2026-12-28: birth chart wheel cleaned up: planets sit outside, each tied by a constellation line to a small star at its true spot; signs and house numbers are quiet inside (picked from `labs/birth-wheel-mockups.html`, idea 2). Checked in phone and computer size on the PC; not on a phone. Cache tarot-v205, committed, not pushed.**

**2026-12-28: on the birth chart, smaller aspects are now one "Show smaller aspects" button; tapping it puts the title and list in its place. Checked on the PC at computer size; not on a phone. Cache tarot-v204, committed, not pushed.**

**2026-12-28: each way in has its own star passage: Tarot has suit cards turning past and opens card-shaped, Astrology flies you through bright zodiac wheels with all twelve signs in order and opens like an eclipse, Dream Roarnle is slower with the bear's dream pictures and opens as a waxing moon (`js/star-passage.js`, `flyers` in `js/home-galaxy.js`). Checked in phone and computer size on the PC; not on a phone. Tarot is now the middle button; the three share one size, one line of text and one beat, joined by a gold thread. Cache tarot-v203, pushed.**

**2026-12-28: only Astrology is a wheel now. Tarot is six small cards circling a bright star, over and under it, Dream Roarnle is the bear asleep in a slim crescent Moon, its dreams rising as stars, joining into pictures and raining away, its eyes opening as stars; names share one line, and the wheel glows with no dark disc behind it (`js/home-galaxy.js`; the Tarot page shows it large). Checked in phone and computer size on the PC; not on a phone. On hover the bear wakes. Cache tarot-v202, pushed.**

**2026-12-28: opening Tarot, Astrology or Dream Roarnle now plays the star passage (`js/star-passage.js`): the tapped circle breaks into gold stars, you fall through the galaxy, and the page opens out of the light. Checked in phone and computer size on the PC; not on a phone. Cache tarot-v202, pushed.**

**2026-12-28: the galaxy home page is built in: Tarot, Astrology and Dream Roarnle circles round a 3D galaxy that the card of the day reshapes, spreads on their own Tarot page, and a gear for Manage data (`js/home-galaxy.js`). The mockup ran smoothly on the iPhone; the built app is checked on the PC and offline only. Cache tarot-v201, pushed.**

**2026-12-28: Dream Roarnle step 3 built, the last one: each finished dream shows its sky, and a Patterns page counts what comes back. Checked in phone and computer size on the PC and offline; not on a phone. Cache tarot-v200, pushed.**

**2026-12-28: Dream Roarnle step 2 built: gold symbol words in a dream, your own meanings and symbols, press and hold, and the symbol browser. Checked in phone and computer size on the PC and offline; press and hold not tried on the iPhone, and Google Drive only with a pretend one. Cache tarot-v199, pushed.**

**2026-12-28: Dream Roarnle step 1 built: write, find, edit, move and delete dreams, each with its card of the day, Moon and own card; dreams are in Manage data and backups. Checked in phone and computer size on the PC and offline; not on a phone, and Google Drive only with a pretend one. Cache tarot-v198, pushed.**

**2026-12-28: Astrology step 4 built, the last one: a Transits tab with day, week and month. 2027 matches a published calendar (`labs/transit-check.html`, 11 of 11). Checked in phone and computer size on the PC and offline; not on a phone. Cache tarot-v197, pushed.**

**2026-12-28: Astrology step 3 built: birth charts can be saved, named, switched, edited and deleted, and the new Manage data button on the home page saves, restores and clears Tarot and Astrology separately. Checked in phone and computer size on the PC and offline; not on a phone, and Google Drive only with a pretend one. Cache tarot-v196, pushed.**

**2026-12-28: birth chart wheel shows which sign each house belongs to: every number sits where its house starts, and tapping it draws one line round the house and its sign (picked from `labs/house-sign-mockups.html`, idea 6). Checked in phone and computer size on the PC; not on a phone. Cache tarot-v195, pushed.**

**2026-12-27: three card fixes: reversed cards show the Challenge tile again (4 cards got their own reversed line), no empty gap between Key ideas and Gaze, and the fan's star no longer keeps running after a pick made while the fan is still opening. Checked in the PC browser at computer and phone size. Pushed with tarot-v195.**

**2026-12-27: Astrology step 2 built: a Birth chart tab with a birth form (70,280 towns, old clock changes corrected) and the chart: wheel, planets, aspects, houses, with house numbers in the outer ring. Houses match the test charts within a minute. Checked in phone and computer size on the PC and offline; not on a phone. Pushed with tarot-v195.**

**2026-12-27: Astrology step 1 built: the home button says "Astrology", planets match astro-charts.com to the minute on 13 test charts (`js/chart-math.js`, checked by `labs/chart-check.html`), the wheel runs anticlockwise, the Moon one-liners are gone. Checked in phone and computer size on the PC and offline; not on a phone. Cache tarot-v192, pushed.**

**2026-12-27: Astrology and Dream Roarnle planning finished: all 16 questions settled and both build plans written (`.scratch/astrology-and-dreams/astrology-spec.md` and `dream-roarnle-spec.md`). Phone test page `labs/phone-test.html` tried on the iPhone: speed and old clocks pass, press and hold gets checked again when dream symbols are built. Round 2 of the test page is made but not tried. No app code yet.**

**2026-12-27: card-back drawing (bear and constellations) now plays on one card at a time: it ends, then the next begins; a card turned over mid-drawing passes the turn on. Checked on the home deck and a five-card spread in the PC browser. Cache tarot-v191, not committed. Not tried on a real phone.**

**2026-12-27: "Read the card" button fixed (it died after reloading home with today's card revealed: `lineFor` loaded too late) and the stutter fixed at its measured causes (about 660 endless sparkle animations → one small canvas per card back; baked card-back pictures; first card page laid out ahead). Checked in Chrome on PC and in a slowed phone mode. Cache tarot-v190, pushed. Not tried on a real phone.**

**2026-12-20: end-of-reading buttons (Reading summary / New reading / Quick reading) about 10% bigger on computer screens; phone unchanged. Cache tarot-v189, pushed.**

**2026-12-20: home cards start appearing at ~0.6s instead of ~2.5s: the card-back picture is made with toDataURL (WebP) instead of toBlob (which took a second), and the deck no longer waits for a quiet moment. Cache tarot-v188, pushed (with the title, fade-in and card-reveal work). Not tried on a phone.**

**2026-12-20: Bearcana title fade-in made smooth: it is drawn ahead on its own layer (opacity .002 + will-change), so the fade runs on the graphics card while the page is still loading. Cache tarot-v187, committed not pushed. Not tried on a phone.**

**2026-12-20: home portal and dust build scrapped: the home cards now just fade in one by one, left to right (opacity only, no slow frames). Cache tarot-v186, committed not pushed. Not tried on a phone.**

**2026-12-20: card reveals smoother: a turning card's back sparkle freezes, then hides once it faces away; deck sparkle holds still during the card-of-the-day dawn. Went in with commit 75cd463 (not pushed). Frame timing not measured. Open bug: reloading home after today's card is revealed throws "lineFor is not defined" (home.js loads before card-pages.js).**

**2026-12-20: home page opens cleanly: cards burst out of a gold portal once the card backs are ready (no empty cards, no float reset, no blink); Bearcana title waits for its font. Committed, not pushed, cache tarot-v181. Not tried on a phone.**

**2026-12-20: card-back constellations now draw star to star like a pen (arch from the left, V from the right, stars flare as the pen arrives, they run out the way they came). Pushed, cache tarot-v180. Smoothness not measured; not tried on a phone.**

**2026-12-20: home deck float made smooth (slid by the graphics card, cards stay sharp) and bear draw-in polished (gold follows the pen, stars fade in drawing order). Pushed, cache tarot-v179. Not tried on a phone.**

**2026-12-19: tab and home-screen icon PNGs got the new outlined nose (only the nose changed). Icon links got ?v=2 so Chrome drops its old saved icon. Pushed, cache tarot-v178.**

**2026-12-19: pick flights smoother on PC (23 → 3 slow frames): no glints on the flying card, fan glints off from the first pick, laid cards' glints wait until every place is filled. Pushed, cache tarot-v176. Not yet tried by the user.**

**2026-12-19: PC stutter in spread cast → fan → pick fixed: card-back glints were the cause. Deck pile glints only on top card, fan glints off while it sweeps or a card flies, home card-of-the-day glints off while casting. Code went out inside commit 3ae955c; cache bumped to tarot-v175 and pushed.**

**2026-12-19: reading name (e.g. "Shining Spark") got a dark backing + black shadow so it reads easily. Pushed to main, cache tarot-v174.**

**2026-12-19: `feature/icon-editor` merged into `main` and pushed (cache tarot-v173). Card back magic, new icons, home tweaks, no-zoom and the icon editor lab are all live.** Conflicts (icons, card-back-art.svg, sw.js) took the branch's newer versions.

Card back stars sparkle (`js/glimmer.js`): fine white + gold glints on random beats, echo from a nearby star, card wakes on hover/touch. Preview: `labs/glimmer-lab.html`. Phone smoothness not checked. Pushed to `feature/icon-editor` with the new app icon edit (not on main yet).

New `labs/icon-editor.html` (branch `feature/icon-editor`): click any piece of an icon.svg to move, resize, turn, recolor, hide or delete it; Save makes a dated copy in `icon-versions/`; "Use as icon" in the Saved copies list makes one the real icon (+ PNGs). Also opens card backs (card-back*.svg). Has brush, eraser and a "Click picks pieces" switch (committed). New (not committed yet): Ctrl/Shift+click in the pieces list picks several; Copy pieces (Ctrl+C) / Paste (Ctrl+V) works across editor tabs, bringing gradients along and fitting to the other icon's size. Start it with `labs/Open Icon Editor.bat` (port 8797): it lists every app's icon and saves straight back into that app's folder.

Pushed (`feature/icon-editor`): multi-pick + copy/paste in the editor, and the new app icon with thin gold 4-point stars over the bear.

Live on `main` (site): the card page + summary overhaul (`feature/keyword-themes`, merged 2026-12-11), the star icon + card back, and the 3 old local commits. (`feature/icon-editor` deleted 2026-12-19 after merging; no new work goes there.)

Browser tab icon is now `icon-tab.png` = the new bear picture the user gave (pushed to `feature/icon-editor` and GitHub `main`).

No zoom anywhere in the app (pinch, double-tap, Ctrl zoom): committed on `feature/icon-editor` (b2c8a31), not pushed. Checked in phone mode, not on a real phone.

Home screen: bigger Bearcana title, "Choose a spread" removed, Sky now button without the ✦ (e826764 on `feature/icon-editor`, not pushed).

Card back magic (da9ecac on `feature/icon-editor`, not pushed) + uncommitted: card backs now start as empty sky (`card-back-sky.svg`); the bear and each constellation come and go on their own beats; dust falls downward, half as much. All in `js/glimmer.js` + `.glim*` in style.css. Not tried on a phone.

Bear constellation (pushed in 3601c87; since then, not committed: top and bottom constellations now show only once the bear is fully in and fade out with it, cache tarot-v160): the bear now goes out like a constellation — stars light up on its lines, the lines go out piece by piece (head first), stars fade, then stars return and the lines are traced back in. `.glimv/.glimk/.glimz` in style.css, built in `js/glimmer.js`. Nose glow removed; nose made slimmer (about 22% narrower, 14% shorter). Cache bumped to tarot-v159. Not tried on a phone.

Spread page + card backs (not committed, cache tarot-v164): the gold star over the fan stops once the last card is picked. The deck and pick fan stay empty sky with glints only. Elsewhere the bear appears in style C from `labs/bear-draw-mockups.html`: its stars twinkle in, threads of light are drawn star to star (head outline first), each star flares as its thread reaches it, the gold settles in behind, then the band of light and side constellations (all inline SVG in `.glimd`, `js/glimmer.js` + style.css; old `.glimz` star pictures removed). Not tried on a phone. Browser zoom: Ctrl+0/− blocked by the no-zoom change, user not yet answered whether to allow it on PC.

Short wide windows (not committed, cache tarot-v167): the spread table's fixed gaps and deck shrink with window height, so card slots get the room (79 → 191 px tall at 1919×604). Home link and "Add a theme" button made smaller. Home link is now a small line-drawn house icon (gold on hover).

All of the above committed and pushed on `feature/icon-editor` (cache tarot-v172), plus: end-of-reading buttons (Reading summary / New reading / Quick reading) smaller on computer screens only.

## Next
- Open Dream Roarnle in the iPhone app: is the bottom strip gone?
- Try the new three-part home page on the real iPhone: is it smooth, reveal a card, open all three parts, type a dream with the keyboard up
- Do the total test on the real iPhone: `.scratch/astrology-and-dreams/final-phone-test.md` (covers the phone lines below)
- Tap the house numbers on the birth chart wheel on the real phone: easy to hit, and does the line draw smoothly?
- Save a chart and a backup on the real phone
- Try Transits (day, week, month) on the real phone, and compare your own birth chart with astro-charts.com
- Write a dream on the real phone, close the app, open it again: are the words there?
- Phone testing waits: one total test of everything on the real iPhone after Dream Roarnle step 3 (decided 2026-12-28)
- Press and hold a word in a dream on the real iPhone: does the phone highlight text or show its own menu?
- Try the new smoothness and the "Read the card" button on the real phone (tarot-v191)
- Push the portal entrance, then watch it on the real phone
- Check the new constellation pen drawing is smooth on the real phone
- Check the smoother home deck float and bear draw-in on the real phone
- Check the card back magic is smooth on the real phone
- Try pinching on the real phone once no-zoom is live
- Keep `feature/icon-editor` off main (editor is a tool, not part of the app)
- Try the icon editor on each app's icon

## Notes
