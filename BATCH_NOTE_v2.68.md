# Cat Blaster / It's Time To Get Catty — v2.68 Y8 compliance (2026-10-30)

**Prior:** 2.66 → **2.68** (2 changes). Earlier layers: `BATCH_NOTE_v2.66.md`, `v2.64`, `v2.58`, `v2.55`.
Douglas: "roll the Y8 compliance items" (into the NP portal build).

1. **NP turns test controls off.** Y8: "Remove debug menus, test controls, and development content
   before submission." `catty-build.js` gains `noTestControls` (false in every normal build; the NP zip
   flips it with `noPromo`). In NP the ten test keys — W/S/H free power-ups, L/F9 wave skips, B boss
   spawn/kill, R forced repair, I invulnerability, F7 win, F10 score reset — are never registered (so the
   browser keeps its own F7/F9/F10), and both command lists (in-game `?` help and the attract scroll) come
   from one `cattyCommandList()` that drops them. Normal builds keep the Command Reference as designed.
   Verified: normal S/L/B work; NP they do nothing; attract lists `X M ESC ?` plus Arrows/Space.
2. **Every build pauses on focus loss.** Y8: "pause gameplay and mute audio when the player leaves the
   game or it loses focus … restore audio when gameplay resumes." Window blur / hidden tab pauses the game
   scene with a PAUSED notice and mutes SFX; focus / visible resumes both (the music backend already held
   itself since v2.64). Not during game over or initials entry. Verified in both flavours.

Still open for Y8: whatever SDK requirements the Developer Portal shows for this game (portal-only).

## Ship
`catblaster-v2_68-itch.zip` / `-NP-itch.zip` (portal build: noPromo + noTestControls) / `_FULL.zip` /
`_ARCHIVE_FULL.zip` · `ItsTimeToGetCatty-v2.68.0-win64.exe` · `live/` = v2.68
