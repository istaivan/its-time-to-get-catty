# It's Time To Get Catty! — v5.55 Release Checklist

> [!IMPORTANT]
> **Version arithmetic**: prior shipped `v5.52` + `3 × 0.01` = **`v5.55`** (Desktop **`5.55.0`**).
> **Additive & KEEP-FOREVER**: all `v5.52` and earlier artifacts remain untouched.
> **Scope**: 
> 1. Matching-flavor tier selector escalation (below Tier 8 -> tier +1).
> 2. Option sturdiness reset on total option loss (0 options -> D tier resets to 0); anticipatory accrual while at 0 options applied to future recruits.
> 3. Apex 9th tier accessed ONLY via matching-flavor selector at Tier 8; normal 'W' and 'H' drops cap at 8 and revert Tier 9 back to 8.
> 4. Mid-battle lifecycle fix: null stale indicators across scene restart and guard `setLevel` to eliminate `Cannot read properties of null (reading 'drawImage')`.
> 5. Suppress `screen.orientation.lock()` unhandled rejection on desktop browsers.
> **Ship**: full mode (new continuous organic gameplay video take, media packaging, smokes, zips, portable EXE).

## Stage 1 — Innovations & Fixes
- [x] 1.1 `catty-weapons.js`: `collectCapsule()` increments tier by 1 when collecting matching flavor below Tier 8.
- [x] 1.2 `catty-weapons.js`: `collectCapsule()` ascends weapon to Tier 9 (Apex) when collecting matching flavor at Tier 8.
- [x] 1.3 `catty-weapons.js`: `fireShot()` & `fireMissile()` scale discharge patterns for Tier 9 (10-way spreads, 9-missile barrages, apex damage).
- [x] 1.4 `catty-options.js`: `destroyOption()` resets `optionArmorLevel = 0` when options reach 0.
- [x] 1.5 `catty-options.js`: `collectArmor()` allows accruing `optionArmorLevel` at 0 options, which newly recruited options inherit via `optionHullMax()`.
- [x] 1.6 `main.js`: `collectPowerUp()` for 'W' and 'H' drops reverts Tier 9 back to Tier 8 with `TIER VIII CAP` float banner.
- [x] 1.7 `main.js`: Indicators (`weaponIndicator`, `homingMissileIndicator`, `fireRateIndicator`, `shieldIndicator`) nulled in `create()` and on `shutdown`; liveness checked before reuse.
- [x] 1.8 `main.js`: `screen.orientation.lock()` safely patched via `Object.defineProperty` and unhandled rejection listener.

## Stage 2 — Automated Tests & Stamps
- [x] 2.1 `node tools/test_catty_logic.mjs` → ALL PASS (includes unit tests for all 3 innovations + dead-group reboot lifecycle).
- [x] 2.2 `node tools/test_release.mjs` → RELEASE LOGIC PASS v5.55.
- [x] 2.3 `python tools/vendor_offline.py --check` → OFFLINE OK.
- [x] 2.4 `node --check` across all JS files clean.
- [x] 2.5 Version stamp 5.55 / 5.55.0 applied across all live scripts, desktop, package.json, and ship scripts.

## Stage 3 — Docs & Packaging Configuration
- [x] 3.1 `BATCH_NOTE_v5.55.md` written with detailed innovation specifications and bug fixes.
- [x] 3.2 `HANDOFF_v5.55.md` created.
- [x] 3.3 `Y8 SDK STEPS - It's Time To Get Catty v5.55.txt` created.
- [x] 3.4 `ROADMAP.md` updated with v5.55 scope and deliverables.
- [x] 3.5 `tools/package_catblaster_zips.py` configured to append v5.55 artifacts while preserving all historical notes.

## Stage 4 — Ship Execution
- [x] 4.1 Pre-ship dry run verification (`ship_detached.ps1 -DryRun`).
- [x] 4.2 Launch detached ship process (`ship_detached.ps1`).
- [x] 4.3 Full ship execution: organic 162 s video take, 15 Y8 images, source smokes, zip packaging, unpacked & portable Electron builds, desktop probes, ad compliance assertions.
- [x] 4.4 Ship completion verification: `tools/_perf/SHIP_STATUS.txt` reports `SHIP PASS v5.55 mode=full`, receipt `docs/RELEASE_v5.55.json` generated with state `verified`.
