# It's Time To Get Catty! — v5.27 Live Release March Checklist

> [!IMPORTANT]
> **Version Arithmetic**: Prior shipped baseline `v5.26` + `1 × 0.01` = **`v5.27`** (Desktop: **`5.27.0`**).
> **Additive & KEEP-FOREVER**: All `v5.26` and earlier `.zip`, `.exe`, `.mp4`, `.jpg`, batch notes, and achievement icons remain untouched. Zero commercial video game titles appear on the glass.
> **Scope (Douglas)**: Growing-gap score extends + 2 starting extra lives; raised Wingcat Option base durability; distinct **option hull** HP pool; **option-hardening** powerup tiers 1–8 with its own HUD letter + distinct rotating icon; tests; docs; one folded `ship_release`. Flat +20k spacing reading is cancelled.
> **HUD letter**: **`D` (Defense)** — `A` is already the achievements-gallery key; `R` is repair/test. Glyph is a flat-top hexagon + triple mid bars + vertical spine (not a recolor of W/H/O/S/F/R/P).

---

## Stage 1 — Lives Curve & Stock Extra Lives (`COMPLETE`)
- [x] **1.1** Confirm stock lives = **3** (active ship + **2** extra lives) via `CATTY_KERNEL.start_lives()` and `main.js` boot (`lives = CATTY_KERNEL?.start_lives?.() ?? 3`). C twin `tools/wasm/catty_kernel.c` already returns `3u`.
- [x] **1.2** Implement growing-gap score-extend thresholds **`T = 30000 → 80000 → 150000 → 240000 → 350000 → …`**:
  - `T(1) = 30000`; `gap(n) = 50000 + 20000*(n-2)` for `n ≥ 2`; `T(n) = T(n-1) + gap(n)`.
  - Equivalently `T(n) = 10000n² + 20000n` (verified n=1..4).
  - Runtime: `scoreExtendsAwarded` + `nextLifeScore += 50000 + 20000*(n-1)` after each award; kernel `score_extend_gap(n)` + `selfCheck` expect list `[30k,80k,150k,240k,350k]`.
- [x] **1.3** Stamp lives/extend surface to **`5.27`** in `live/main.js` (`CATTY_VERSION`), `live/catty-kernel.js`, and remaining live module twins.

---

## Stage 2 — Option Hull, Base Durability & Hardening Tiers (`COMPLETE`)
- [x] **2.1** Raise base option durability: former flat **`OPTION_MAX_HP = 10`** → **`OPTION_BASE_HP = 16`** (tier-0 hull). Keep `OPTION_MAX_HP` as legacy alias of tier-0.
- [x] **2.2** Formalize **option hull** as each escort's own HP pool (`opt.health` / `maxHealth` / `optionHull` flag), distinct from player shields/hull; `syncOptionHull` / `refreshSquadronHull` grow or refill escorts when Defense tier rises.
- [x] **2.3** Add **option-hardening** ladder tiers **1–8** (`optionArmorLevel` 0..8, resets on boot like W/H/S/F):
  | Tier | Max hull HP | Resist soak chance |
  |------|-------------|--------------------|
  | 0    | 16          | 0%                 |
  | 1    | 19          | 8%                 |
  | 2    | 22          | 14%                |
  | 3    | 26          | 20%                |
  | 4    | 30          | 26%                |
  | 5    | 35          | 32%                |
  | 6    | 40          | 38%                |
  | 7    | 46          | 44%                |
  | 8    | 52          | 50%                |
  - `damageOption` spends hull (or soaks via resist); polarity absorb still heals within current `maxHealth`; `interceptPlayerHit` / O collect / C formation / test-key `disqualify` paths remain wired through existing Option APIs.
- [x] **2.4** HUD/capsule letter **`D` (Defense)** — free of achievements gallery `A`, of `CATTY_TEST_KEYS` collisions with unrelated systems, and of field capsules `R`/`P`/`T`/`G`. Distinct rotating geometry: **flat-top hexagon + triple mid bars + vertical spine** (`drawArmorPickup` / `drawArmorHudGlyph`).
- [x] **2.5** Wire `'D'` end-to-end: drop table, `collectPowerUp` → `CATTY_OPTIONS.collectArmor`, world + compact HUD rotate paths, arcade indicator row **`W/H/O/D/S/F`**, author test key `D` + `disqualify()`, command-reference line, and achievement `tierEight` max includes `optionArmorLevel`.

---

## Stage 3 — Logic Gates, Release Tests & Offline Audit (`COMPLETE` — smoke rides with ship)
- [x] **3.1** Update `tools/test_catty_logic.mjs` + `tools/test_release.mjs` for **`5.27`**: kernel extend sequence, `start_lives === 3`, `OPTION_BASE_HP` / hull+resist tables, `HARDENING_LETTER === 'D'`, `CATTY_OPTIONS.selfCheck()`, `CATTY_ARCADE` six-letter HUD row `WHODSF`.
- [x] **3.2** Pass `node tools/test_catty_logic.mjs` (ALL PASS), `node tools/test_release.mjs` (RELEASE LOGIC PASS v5.27), `python tools/vendor_offline.py --check` (OFFLINE OK). Muted Electron smoke runs inside Stage 4 `ship_release`.

---

## Stage 4 — Docs & Ship Tooling (`5.27` / `5.27.0`) (`COMPLETE`)
- [x] **4.1** Finish ship-tool stamps: `tools/ship_release.py`, `tools/package_catblaster_zips.py` (`catblaster-v5_27*`), `tools/record_y8_take.mjs` + capture dir, `tools/ship_detached.ps1` (`package.json` / live modules already on `5.27`).
- [x] **4.2** Write `BATCH_NOTE_v5.27.md`, `Y8 SDK STEPS - It's Time To Get Catty v5.27.txt`, `HANDOFF_v5.27.md`, refresh `ROADMAP.md`; Project-store checklist kept current.
- [x] **4.3** `SHIP PASS v5.27` (2026-10-31 22:29:32) — 162s videos, 15 Y8 JPGs, four `catblaster-v5_27*` ZIPs, `ItsTimeToGetCatty-v5.27.0-win64.exe`, receipt `docs/RELEASE_v5.27.json` (`state: verified`, 22 artifacts). Smoke was updated for 6 HUD glyphs + Defense `D`; package duplicate `docs/v527_release_checklist.md` fixed.

---

## Old → New (quick reference)
| Surface | Was (v5.26) | Now (v5.27) |
|---------|-------------|-------------|
| Starting lives | 3 (kernel) | **3** = 2 extras (kernel authority) |
| Extend gaps | flat `+30000` | **50k, 70k, 90k, …** after T1=30k |
| Option max HP | flat **10** | tier-0 **16**, up to **52** at D8 |
| Option resist | none | **0% → 50%** soak by Defense tier |
| HUD row | `W H O S F` | **`W H O D S F`** (`D` = Defense) |
| Hardening pickup | — | **`D`** hex-plate glyph |

---

## Blockers
- None. **SHIP PASS v5.27** complete.
