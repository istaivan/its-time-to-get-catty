# It's Time To Get Catty! v5.27 — Growing-gap extends, 2 extras, Option Defense

2026-10-31. Prior verified release here: **5.26**. Version arithmetic:
**5.26 + 1 × 0.01 = 5.27**. Desktop: **5.27.0**.

All earlier builds, gameplay videos, screenshots, batch notes, Y8 step files
and every prior achievement icon remain untouched (KEEP-FOREVER). Final artifact
hashes and runtime probe verdicts for this build are recorded in
`docs/RELEASE_v5.27.json` once `tools/ship_release.py` reports `SHIP PASS v5.27`.

Checklist: `docs/v527_release_checklist.md` (Project store copy:
`docs/catty-release-checklist.md`).

## Enumerated deliverables (5.26 + 1 × 0.01 = 5.27)

1. Stock lives locked at **3** (active ship + **2** extra lives) via
   `CATTY_KERNEL.start_lives()`; `main.js` reads the kernel (no flat 9).
2. Growing-gap score extends: thresholds
   **`30000 → 80000 → 150000 → 240000 → 350000 → …`**
   (gaps 50k, 70k, 90k, …). Runtime uses `scoreExtendsAwarded` and
   `nextLifeScore += 50000 + 20000*(n-1)`. Kernel exposes `score_extend_gap(n)`
   with `selfCheck` on the first five T values. Flat +20k / flat +30k readings cancelled.
3. Raised Wingcat Option base durability: former flat **10 HP** → **`OPTION_BASE_HP = 16`**.
4. Formalized **option hull** as each escort's own HP pool (`health` / `maxHealth` /
   `optionHull`), distinct from player shields/hull; grows with Defense tier.
5. Added **option-hardening** ladder `optionArmorLevel` **0..8** (resets on boot like W/H/S/F).
6. Defense tier table (max hull HP / resist soak):
   `0:16/0%`, `1:19/8%`, `2:22/14%`, `3:26/20%`, `4:30/26%`,
   `5:35/32%`, `6:40/38%`, `7:46/44%`, `8:52/50%`.
7. New capsule / HUD letter **`D` (Defense)** — `A` remains achievements gallery;
   `R` remains repair/test. Distinct rotating glyph: flat-top hexagon + triple mid bars + spine.
8. Wired `'D'` into drop table, `collectPowerUp` → `collectArmor`, world pickup draw,
   compact HUD, arcade row **`W/H/O/D/S/F`**, test key `D` + `disqualify()`, command list.
9. `damageOption` / `interceptPlayerHit` spend option hull or soak via resist; polarity
   absorb still heals within current max hull; O / C / achievements paths unchanged in role.
10. `tierEight` (Overclocked) also counts Defense tier 8; catalogue copy updated.
11. Module VERSION stamps across live twins + `index.html` title → **5.27**;
    desktop `package.json` → **5.27.0**.
12. `tools/test_catty_logic.mjs` + `tools/test_release.mjs` assert lives curve, hull/resist
    tables, letter `D`, HUD `WHODSF`, and `5.27` versions.
13. `tools/ship_release.py` / `package_catblaster_zips.py` / `record_y8_take.mjs` /
    `ship_detached.ps1` target **v5.27** / `catblaster-v5_27*`.
14. Offline vendor audit remains green.
15. Fresh continuous 162-second NP gameplay video (`Catty_Gameplay v5.27`).
16. Fifteen fresh Y8 screenshots/promos (`Catty_v5.27_*`).
17. Four KEEP-FOREVER packages: `-itch.zip`, `-NP-itch.zip`, `_FULL.zip`, `_ARCHIVE_FULL.zip`.
18. Desktop portable EXE `ItsTimeToGetCatty-v5.27.0-win64.exe` + probed unpacked/portable receipts.
19. Hashed receipt `docs/RELEASE_v5.27.json` (`SHIP PASS v5.27`).
20. Handoff + Y8 steps + ROADMAP refreshed for v5.27; prior v5.26 docs kept forever.

## Old → new

| Surface | v5.26 | v5.27 |
|---------|-------|-------|
| Extends | flat +30k | growing gaps after 30k |
| Option HP | flat 10 | 16..52 by D tier |
| Option resist | none | 0%..50% |
| HUD | W H O S F | W H O **D** S F |

## Verification gates

```text
node tools/test_catty_logic.mjs
node tools/test_release.mjs
python tools/vendor_offline.py --check
python -u tools/ship_release.py
```
