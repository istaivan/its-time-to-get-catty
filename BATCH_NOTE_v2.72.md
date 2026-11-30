# Cat Blaster / It's Time To Get Catty — v2.72 the Command Reference works (2026-10-30)

**Prior:** 2.68 → **2.72** (4 changes). Earlier layers: `BATCH_NOTE_v2.68.md` (Y8 compliance), `v2.66`,
`v2.64`, `v2.58`, `v2.55`. Found while shooting the store screenshots.

1. **The help key never worked.** What was wrong before: 2.05 registered `?` as `addKey('/')`, but
   Phaser only takes key *names*, so `'/'` resolved to nothing and the in-game Command Reference could
   never open. Now registered by keycode (`FORWARD_SLASH`).
2. **ESC closes the Command Reference.** What was wrong before: "Press ESC to return to game" — but the
   ESC check sat below `update()`'s early return while the reference is open, so ESC did nothing there;
   with the reference closed ESC means "End game", which is what a player pressing it twice got.
3. **Music no longer crashes the Command Reference.** What was wrong before (a v2.64 regression): the
   screen pauses/resumes music with Phaser-sound `pause()`/`resume()`, which the lite music handle lacked;
   with music playing, opening it killed the frame loop. The handle now has both.
4. **The Command Reference is legible and fits.** What was wrong before: its 80 % black backing was added
   to the container after the text, so it drew over every line; the right column started at x 550 in
   18 px type and ran off the 800 px screen. Now the backing goes first and the list is one 14 px column
   (16 rows; 6 in the NP portal build, which lists player controls only). Y8: "interfaces must display
   correctly … without overlapping or cut-off elements."

## Ship
`catblaster-v2_72-itch.zip` / `-NP-itch.zip` / `_FULL.zip` / `_ARCHIVE_FULL.zip` ·
`ItsTimeToGetCatty-v2.72.0-win64.exe` · `live/` = v2.72
