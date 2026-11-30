# Cat Blaster / It's Time To Get Catty — v2.66 NP flavour and real fonts (2026-10-30)

**Prior:** 2.64 → **2.66** (2 changes). Earlier layers: `BATCH_NOTE_v2.64.md`, `v2.58`, `v2.55`.

1. **NP ("no promo") flavour.** Douglas: "can you make an 'NP' version for us … which hides the URL
   buttons". `live/catty-build.js` ships `noPromo: false` in every normal build; the packager writes
   `catblaster-v2_66-NP-itch.zip` with it flipped to `true`. NP hides the four Copy-URL streaming
   buttons (still created, hidden and non-interactive, so the music HUD that positions and re-binds them
   is untouched). The in-fiction song title and dancing notes stay. For portals that refuse external
   links and promotion inside games (Y8). Verified: normal = buttons shown + input; NP = hidden.
2. **All four fonts actually load.** What was wrong before: Google Fonts silently dropped two of the
   four families the game asked for since 2025 — UnifrakturCook exists only at weight 700, and the music
   font is published as "Noto Music", not "Noto Sans Music". So "Extend!" rendered in a fallback serif,
   the sixteenth notes leaned on the device's symbol font, and the WebFont loader sat out its timeout
   (~3 s) before the in-game HUD appeared. Now `vendor_offline.py` requests `UnifrakturCook:wght@700`
   and `Noto Music` (aliased to the game's name) and refuses to finish if a family comes back empty;
   the loader waits for `UnifrakturCook:n7` and tests the music font with the note glyph itself. HUD
   now appears ~90 ms after Enter.

## Ship
`catblaster-v2_66-itch.zip` / **`-NP-itch.zip` (new)** / `_FULL.zip` / `_ARCHIVE_FULL.zip` ·
`ItsTimeToGetCatty-v2.66.0-win64.exe` · `live/` = v2.66 (2.64, 2.58, 2.55, 2.30 kept)
