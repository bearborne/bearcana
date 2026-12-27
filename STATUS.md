# Bearcana status

## Where I left off
**2026-12-27: planning Astrology (birth charts, transits) and Dream Roarnle (dream journal). Chart source chosen (improve our own `astronomy.js`) and birth details entry, birth chart contents, transit rules, saved charts the page layout (three tabs, mock-up in `labs/astrology-prototype.html`) what a dream keeps, how dream symbols work and dream patterns settled; what Dream Roarnle looks like too (mock-up in `labs/dream-prototype.html`); dream storage and backup settled too (one "Manage data" button for tarot, astrology and dreams); all 97 dream symbols worded (`.scratch/astrology-and-dreams/dream-symbol-wording.md`; user read the first 15); 1 question left: build order, then the two build plans get written. Map is in `.scratch/astrology-and-dreams/map.md`; no app code yet, nothing committed.**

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
- Astrology and dreams plan: type `/wayfinder .scratch/astrology-and-dreams/map.md` to answer the last question (build order), then the two build plans get written
- Try the new smoothness and the "Read the card" button on the real phone (tarot-v191)
- Push the portal entrance, then watch it on the real phone
- Check the new constellation pen drawing is smooth on the real phone
- Check the smoother home deck float and bear draw-in on the real phone
- Check the card back magic is smooth on the real phone
- Try pinching on the real phone once no-zoom is live
- Keep `feature/icon-editor` off main (editor is a tool, not part of the app)
- Try the icon editor on each app's icon

## Notes
