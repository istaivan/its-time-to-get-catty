# It's Time To Get Catty! — v5.51 Release Checklist

> [!IMPORTANT]
> **Version arithmetic**: prior shipped `v5.42` + `9 × 0.01` = **`v5.51`** (Desktop **`5.51.0`**).
> **Additive & KEEP-FOREVER**: all `v5.42` and earlier artifacts remain untouched.
> **Scope (Douglas)**: Difficulty increase across the game: harder enemy formations active from Wave 1
> (including pincer, box, spear, delta); B-25 Mitchell inspired minibosses ramping linearly 1.0x to 2.0x
> by Wave 50; accidental invulnerability eliminated (removal of 480 ms bullet-swallowing grace and Option
> proximity godmode intercept); hostile bullet velocity scaling linearly to 4X at Wave 50; commensurate boss
> escalation (+25% durability base 625, 4X bullet velocity curve, 3 damage lethality, gun cadence surging,
> 8 Lissajous swoop patterns, Wave 50 Dog-Ship 2D figure-8); Y8 NP ad compliance strictly preserved.
> **Ship**: full mode (new 162 s continuous organic gameplay video take: gameplay and difficulty changed).

## Stage 1 — Formations & Miniboss Escalation
- [x] 1.1 Formations enabled starting on Wave 1 (`pair`, `line`, `column`, `vee`).
- [x] 1.2 Added 4 high-threat formations: `pincer`, `box`, `spear`, `delta`.
- [x] 1.3 Formation selection rate increased across all waves (70% - 85% selection probability).
- [x] 1.4 B-25 Mitchell minibosses scale linearly from 1.0x on Wave 1 to 2.0x on Wave 50 at staggered quota thresholds (35% and 70% quota).

## Stage 2 — Invulnerability Bug Fixes
- [x] 2.1 Removed 480 ms bullet-swallowing grace window from `loseLife` for projectile hits; every bullet hitting player inflicts damage.
- [x] 2.2 Preserved `hullGraceUntil` strictly for continuous physical body-to-body collisions (ramming enemy hulls or boss bodies).
- [x] 2.3 Removed Option proximity godmode intercept on player ship from `catty-options.js` (`interceptPlayerHit`); options block via physical sprite overlap, craft striking player inflicts direct damage.
- [x] 2.4 Harness invulnerability invariant (`this.invulnerable`) preserved for automated test captures.

## Stage 3 — Velocity Curve & Boss Escalation
- [x] 3.1 `waveHeat(wave).speed` rewritten to scale linearly from 1.00 at Wave 1 to 4.00 at Wave 50 (`1 + speedSteps * (3 / 49)`).
- [x] 3.2 Air craft, ground batteries, milk haulers, hazard marches, and minibosses all fire on the linear 4X velocity curve.
- [x] 3.3 Boss bullet velocity multiplied by `waveHeat(wave).speed`, scaling from ~260 px/s to ~1040 px/s at Wave 50.
- [x] 3.4 Boss shot lethality heightened: 3 damage per hit vs player shield and hull; boss gun cadence surges with sector heat (`FD.shotGap(850, this)`).
- [x] 3.5 Boss movement expanded to 8 Lissajous swoop curves with wave tempo scaling (`1 + (w - 1) * 0.008`); Wave 50 Dog-Ship upgraded to 2D figure-8 sweep.
- [x] 3.6 Boss base HP raised by 25% from 500 to 625 (`Math.floor(625 * 1.1^wave)` in `catty-kernel.js`).

## Stage 4 — Tests, Docs & Packaging Setup
- [x] 4.1 `node tools/test_catty_logic.mjs` → ALL PASS (asserts all 12 modules, 4X curve, base 625 HP, formations).
- [x] 4.2 `node tools/test_release.mjs` → RELEASE LOGIC PASS v5.51 (Y8 timing contract, NP ad module isolation, guest play).
- [x] 4.3 `python tools/vendor_offline.py --check` → OFFLINE OK.
- [x] 4.4 Syntax check `node --check` clean across all 20 `live/*.js` scripts, desktop, and tools.
- [x] 4.5 Stamp 5.51 / 5.51.0 applied across live scripts, index.html, desktop, package.json, tests, and ship scripts.
- [x] 4.6 Supporting release docs created: `BATCH_NOTE_v5.51.md`, `HANDOFF_v5.51.md`, `Y8 SDK STEPS - It's Time To Get Catty v5.51.txt`, `ROADMAP.md`, this checklist.
- [x] 4.7 Packager configured to append v5.51 artifacts while preserving all historical notes and KEEP-FOREVER invariants.

## Stage 5 — Ship Execution
- [x] 5.1 Pre-ship dry run verification (`ship_detached.ps1 -DryRun`).
- [x] 5.2 Launch detached ship process (`ship_detached.ps1`).
- [x] 5.3 Full ship execution: organic 162 s video take, 15 Y8 images, source smokes, zip packaging, unpacked & portable Electron builds, desktop probes, ad compliance assertions.
- [x] 5.4 Ship completion verification: `tools/_perf/SHIP_STATUS.txt` reports `SHIP PASS v5.51 mode=full`, receipt `docs/RELEASE_v5.51.json` generated with state `verified`.
