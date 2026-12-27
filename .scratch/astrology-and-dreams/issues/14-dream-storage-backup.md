# Where are dreams stored and backed up?

Type: grilling
Label: wayfinder:grilling
Status: resolved
Blocked by: 10
Map: ../map.md

## Question

Does localStorage have room for years of dreams (words, title, date, a copy of the card of the day, a dream card), or is a different store needed? Do dreams and birth details join the existing backup file and Google Drive backup as they are, given how private they are? What does restoring a backup do to dreams already on the phone, and does clearing the tarot history leave dreams alone?

From [Which dream symbols does the app know?](11-dream-symbol-list.md): the user's meanings (each with its dream's date), symbols they made, and symbols removed from or added to a dream must be stored and backed up too.

## Answer

Settled with the user, 2026-12-27:

- **Where dreams live**: on the device, in the browser's larger store (IndexedDB), not localStorage.
- **Manage data**: a button on the main page, for Tarot, Astrology and Dreams together. It does everything "Manage history" does today: save to device, restore, Google Drive, clear. "Manage history" leaves the tarot history page.
- **Picking sections**: every action asks which sections it covers. All are on to start with for saving and restoring, all off for clearing. A section left out of a Drive save keeps what Drive already has for it.
- **Restoring**: adds what is only in the backup. If a dream, a symbol meaning or a saved chart is in both, the one edited last wins. Readings, card notes and themes merge as they do now.
- **Deleting**: a deleted dream, meaning or chart, whether deleted singly or cleared, also leaves Drive at the next "Save to Drive" that includes its section. Until then, restoring can bring it back. Files downloaded earlier do not change.
- **Clearing**: asks first, cannot be undone. Dreams and "Symbol meanings" (with the symbols the user made) are separate picks. Clearing tarot never touches dreams, including the dream's own copy of the card of the day. Dreams are otherwise deleted one at a time.
- **Reminder**: readings and dreams count together towards the 5 new entries, with the present 14-day rule. It shows on the tarot history page and in Dream Roarnle, and tapping it opens Manage data. A save without dreams does not count as a backup for them.
- **Google Drive**: stays hidden unless switched on for the device (`?drive`), as now.

## Notes for the build

- Room: localStorage holds roughly 5 million characters, shared with the tarot data: an estimated 2,500 dreams of 300 words. It also rewrites the whole list on each save, a poor fit for keeping words as you type. Estimates, not measured.
- Dreams, meanings and charts need an id and a last-edited time. A deletion needs a small record (id and time, no words), or `unionBackup` in `js/drive.js` would add the item back.
- `unionBackup` keeps only the parts it knows. An older copy of the app on another device would drop dreams and charts from the Drive file on its next save. A separate Drive file for the new sections avoids this.
- `importBackup` in `js/history.js` refuses a file with no `history` or `notes`; that must change for backups that leave Tarot out.
- `backedUp()` stores one time for everything; the reminder needs one per section.
- Not asked: a dream deleted on one device is not removed from a second device by itself. Unless the user says otherwise, it stays there until deleted there, and is not put back in Drive unless edited after the deletion.
