# It's Time To Get Catty! v5.26 — Wingcat Options, 8× BGM, 22 Easy/Medium/Hard achievements

2026-10-31. Prior verified release here: **4.86**. Version arithmetic:
**4.86 + 40 × 0.01 = 5.26**. Desktop: **5.26.0**.

All earlier builds, gameplay videos, screenshots, batch notes, Y8 step files
and every prior `256×256` achievement icon remain untouched (KEEP-FOREVER).
Final artifact hashes and runtime probe verdicts for this build are recorded in
`docs/RELEASE_v5.26.json` once `tools/ship_release.py` reports `SHIP PASS v5.26`.

## Forty enumerated deliverables (4.86 + 40 × 0.01 = 5.26)

1. Extracted exact Option lineage from *Getting Even Cattier!* (Cat Blaster II):
   concentric `'O'` pickup, `0..8` escorts, orbit slots, protective intercept, HUD `O`.
2. Adapted parallel Option/codicil mechanics from Raizing/Eighting, Treasure, Cave,
   and Warashi review materials into original Catty behaviours (no commercial titles on glass).
3. Upgraded sibling `polyasset` `v1.32.0 → v1.33.0` with `wingcats` kit + DSP cues.
4. Built `tools/build_catty_options_art.py` → `catty-option-breeds.png` (8×10 SNES heads)
   and `catty-option-shots.png` (24 unique frames).
5. Built `tools/build_catty_options_sfx.py` → 11 mastered 48 kHz `.ogg` + `.opus` Option cues.
6. Expanded achievements additively `15 → 22` with dual-resolution icons; preserved all 15 prior.
7. Contact-sheet verified breed frames, Option shots/codicils, and new achievement icons.
8. Curated **+35** BGM masters (`bgm6..bgm40`) from `320 for COBY` + OST-JAM (includes `#0875A`
   *She's Got A Great Face For Philosophy (Gap Removal Fix Alpha)*).
9. Populated 4/4 streaming URLs on all BGM + Boss tracks for promo (non-NP) Copy-URL buttons.
10. Encoded every new track with `polyitch -opus` (`.opus` for EXE; `.ogg` for itch/NP zips).
11. Authored `live/catty-options.js`: breeds, formations, pedigree leveling, RPS, 16 codicils.
12. Wired Options into `index.html`, preload, `CATTY_ARCADE.boot/tick`, pickups, colliders.
13. Rotating upper-right HUD now reads **`W, H, O, S, F`** at `x = 584..760`, `y = 52`.
14. `'O'` power-up drops + concentric double-ring pickup drawing.
15. Protective escort interception before shields/hull (`interceptPlayerHit`).
16. `[C]` Option Array formation cycle; test `[O]` recruits with `disqualify()`.
17. Eight breed-exclusive regular shots with asymmetric RPS vs aerial/miniboss/boss/ground/navy/milkrun/ordnance.
18. Eight later breed kitten-missiles with distinct RPS ramifications.
19. Eight `[C]` formations (Carousel, Valkyrie, Shadow Snake, Reverse Thrust, Searchlight,
    Canopy Loom, Familiar Prowl, Pinwheel Anchor) with Shift focus behaviours.
20. Sixteen hidden Option Codicils (invisible nodes + lineage-parallel secrets).
21. Reformed 22-achievement catalogue with explicit **Easy / Medium / Hard** (7 / 9 / 6).
22. Gallery modal difficulty badges + toast difficulty line for Y8 portal entry.
23. Music backend stamped `5.26` with 40 BGM + 5 Boss + 1 Dog-Ship = 46 tracks.
24. `CattyMusic.selfCheck()` verifies track counts and streaming URL presence.
25. Module version stamps across theater/marches/terrain/folk/field/kernel/y8/bosses/weapons/arcade → `5.26`.
26. Desktop `package.json` → `5.26.0`.
27. `tools/test_catty_logic.mjs` updated for Options + 22 achievements + 40 BGM.
28. `tools/test_release.mjs` updated for Options + music + SDK guest path.
29. `tools/smoke_catty_electron.js` asserts 5 HUD glyphs, 22-card gallery, Wingcat recruit.
30. `tools/ship_release.py` / `package_catblaster_zips.py` / `record_y8_take.mjs` target `v5.26`.
31. Offline vendor audit remains green (`python tools/vendor_offline.py --check`).
32. Fresh continuous 162-second NP gameplay video (`Catty_Gameplay v5.26`).
33. Fifteen fresh Y8 screenshots/promos (`Catty_v5.26_*`).
34. Four checked additive ZIPs (`catblaster-v5_26*`).
35. Offline-probed `ItsTimeToGetCatty-v5.26.0-win64.exe`.
36. `BATCH_NOTE_v5.26.md` (this file).
37. `Y8 SDK STEPS - It's Time To Get Catty v5.26.txt`.
38. `HANDOFF_v5.26.md`.
39. `ROADMAP.md` refreshed for current work `v5.26`.
40. `docs/RELEASE_v5.26.json` receipt after sequential ship owner completes.

## 22 achievements — Easy / Medium / Hard (for Y8 portal)

| # | Id | Title | Difficulty |
|---|----|-------|------------|
| 1 | firstClear | First Clear | Hard |
| 2 | mastery | Catty Mastery | Medium |
| 3 | wave8 | Eighth Sector | Medium |
| 4 | firstSortie | First Sortie | Easy |
| 5 | groundCrew | Ground Crew | Easy |
| 6 | bellRinger | Bell Ringer | Easy |
| 7 | fieldMedic | Field Medic | Easy |
| 8 | strayFriend | Cloud Companion | Easy |
| 9 | sevenBells | Golden Chime | Medium |
| 10 | milkConvoy | Milk Convoy | Medium |
| 11 | tierEight | Overclocked | Medium |
| 12 | fullArsenal | Four of a Kind | Medium |
| 13 | bossRush | Three-Minute Menace | Hard |
| 14 | untouchable | Pristine Passage | Hard |
| 15 | nineLives | Nine Lives Intact | Hard |
| 16 | firstOption | Wingcat Escort | Easy |
| 17 | breedFive | Mixed Litter | Medium |
| 18 | optionEight | Full Litter | Hard |
| 19 | secretCodicil | Secret Codicil | Medium |
| 20 | arsenalShift | Arsenal Connoisseur | Easy |
| 21 | missileScreen | Missile Screen | Medium |
| 22 | fiveOfAKind | Five of a Kind | Hard |

Counts: **7 Easy**, **9 Medium**, **6 Hard**. Achievement keys stay empty in
`live/catty-y8-ids.js` until the portal issues them.

## How to verify locally (before / during ship)

```text
node tools/test_catty_logic.mjs
node tools/test_release.mjs
python tools/vendor_offline.py --check
npx --no-install electron tools/smoke_catty_electron.js live tools/_smoke_v526 1
python -u tools/ship_release.py
```

A PID is not completion: only `SHIP PASS v5.26` plus `docs/RELEASE_v5.26.json`
establishes the release.
