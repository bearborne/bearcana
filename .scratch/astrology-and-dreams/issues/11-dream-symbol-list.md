# Which dream symbols does the app know, and what does it say about them?

Type: grilling
Label: wayfinder:grilling
Status: resolved
Blocked by: 03
Map: ../map.md

## Question

Which symbols are in the first list, who writes the meanings and in what voice (the user's self-first wording?), and how far is symbols.js reused? Can the user add their own symbols, change a meaning, or remove a wrong match?

## Answer

Settled with the user, 2026-12-27:

**In a dream**

1. You write the dream for that day and save it.
2. The app highlights the dream symbols in the words. The dream carries them as tags.
3. Tapping a highlighted symbol opens a box: your own meanings from every dream first, then the built-in ones, and a typing box for what it meant in this dream.
4. What you type stays on the symbol for good, with the dream it came from. Meanings add up across dreams; none is overwritten.
5. Pressing and holding any other word opens the same box. If you type something, that word becomes a dream symbol; if not, nothing changes.

- **No overall meaning**: a dream has only its symbols and your meanings. No summary and no reflection question.
- **Wrong matches**: a found symbol can be removed from a dream, and a missed one added from the list. That fix stays with the dream, even if its words are edited later.
- **Deleting**: your meaning can be edited or deleted by hand. Deleting a dream does not delete the meanings it gave; they keep that dream's date. (Read from the user's "forever"; told to the user, not asked separately.)

**The built-in list**

- Starts with the 97 symbols from the research and will grow a lot later, so adding one must be easy. New symbols, built-in or the user's own, are also found in older dreams.
- Its own list. `symbols.js` (the card pictures) is unchanged and its meanings are not used.
- Up to three built-in meanings, one sentence each, kept apart and not editable:
  - **Jungian**: parts of yourself, such as the shadow or persona.
  - **Psychodynamic**: wishes, fears, inner conflict, self-protection, early bonds. No fixed sexual codes from Freud; desire appears where it fits.
  - **Traditional**: only the beneficial side of the folklore, in symbolic terms. Left out where there is no real tradition.
- Voice: about you first. Psychology words are explained in the same sentence. Never predicts the future or claims anything about the past. Death and violence are change or conflict in you, never a warning.
- A symbol the user made has only the user's meanings.

**Symbol browser**

- Inside Dream Roarnle, modelled on the tarot card browser (`js/browse.js`): search, group buttons, a page for each symbol.
- Shows every symbol, dreamt of or not. A page has your meanings, the built-in ones, and the dreams it appeared in.
- The user can add their own symbols here too.

Left to others: the wording is for [What does each dream symbol say?](15-dream-symbol-wording.md); looks are for [What does Dream Roarnle look like?](13-dream-roarnle-prototype.md); keeping meanings safe is for [Where are dreams stored and backed up?](14-dream-storage-backup.md).
