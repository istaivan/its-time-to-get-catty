# Cat Blaster / It's Time To Get Catty — v2.58 embed hardening (2026-10-29)

**Prior:** 2.55 → **2.58** (3 changes). Full 2.55 layer: `BATCH_NOTE_v2.55.md`.
**Found by:** owner play-test of 2.55 — console showed a clipboard permissions-policy violation (main.js 2173) and a `QuotaExceededError` (main.js 2376), and the champions table showed only 4 rows.

1. **Initials screen could freeze.** What was wrong before: `saveHighScores` wrote `localStorage` directly; itch.io serves every HTML5 game from one shared origin, so the quota fills with other games' saves and the write throws. The initials confirm handler (from 2.05) removes its key listeners *before* saving, so the throw left the screen with no working input. Now `CattyStore` namespaces keys under `catty.`, never throws, keeps the session's table in memory when storage refuses writes, and migrates the old bare `highScores` key with validation (that key is shared with other games on the same origin).
2. **Copy-URL buttons in embeds.** What was wrong before: `navigator.clipboard.writeText` inside an iframe without `clipboard-write` logs a permissions-policy violation. Now `cattyCopy` checks the frame's permissions policy and falls back to the classic copy command (verified "Copied!" in an itch-style iframe).
3. **Champions table is always the full scrolling 20.** What was wrong before: defaults were used only when storage was empty, so after an F10 reset the title showed just the few real entries. Now real entries are kept and the empty slots take the AAA ladder.

Also: the transparency keyer's canvases are marked `willReadFrequently` (silences ~90 console warnings). The 4 that remain come from Phaser 3.55's own font measuring, as in 2.05.

## Ship
`catblaster-v2_58-itch.zip` / `_FULL.zip` · `live/` = v2.58 (2.55 and 2.30 zips kept)
