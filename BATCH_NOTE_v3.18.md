# Cat Blaster / It's Time To Get Catty — v3.18 marches (2026-10-30)

**Prior:** 3.15 → **3.18** (three changes: scrolling sectors, enemy sprites, subordinate march rules). Do not upload the v3.15 zips.

The count comes from the live sequel tree `Rosebud Cat Blaster II 2025-11-02` at v4.32 (`live/CattierFronts.js` and the encore modules). This game did not copy those files, those names, or those paintings.

## Measure matched

- **106** scrolling sectors. The first 12 keep this game's names (Dust Prairie through Storm Shelf). Sectors 13–106 are new names in this game's fiction.
- Hazard code **0** on sectors 1–32. Then bands of three: 33–50 codes 1–3, 51–64 codes 4–6, 65–78 codes 7–9, 79–92 codes 10–12, 93–106 codes 13–15. Sector 106 is code 14, the same slot the source formula gives.
- Density from sector 13 on is `0.85 + (index % 5) * 0.08`. Sectors 1–12 keep their existing density so the opening roads do not change.
- **32** air hulls, eight in each of low / mid / elite / heavy.
- **16** mid-wave hulls, one per wave, on the mini-boss this game already spawns.
- Later bands, only from sector 51: **12 + 10 + 10 + 10** air, **6 + 5 + 5 + 5** larger hulls, **9 + 6 + 6 + 6** ground works. Sectors 33–50 add ground paintings and hazards, and no extra craft, matching that band in the source.

## What stays in charge

Hull, bells, milk-run pay, the geometric gun, and both numeral faces are unchanged. New hulls use this game's hit points and scores. The mini-boss keeps this game's health (`6 + wave * 2`) and its five-way shot. Elite flights still sometimes use the bird sprites. Ground jobs and their shots stay; from sector 51 a ground work is a new picture on the same job about three times in four. A heavy craft from wave 12 on sometimes flies a spiral. Hazards start at sector 33, one small volley every two seconds, and they are ordinary shots.

Painted tiles are 256 pixels. A slower haze sits over the scroll. The sector banner reads `SECTOR n` plus the name, and the hazard's own name when one is active. The attract cycles all 106 grounds.

Not brought over: the other game's sector names, craft names, wasm gravity, extra languages, achievement list, store pages, or pause essay. The kernel was not rebuilt. The video was not recut. The Electron exe was not rebuilt.

`catblaster-v3_18-itch.zip` / `-NP-itch.zip` / `_FULL.zip` / `_ARCHIVE_FULL.zip` · `live/` = v3.18
