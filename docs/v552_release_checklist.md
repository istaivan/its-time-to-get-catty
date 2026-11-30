# It's Time To Get Catty! — v5.52 Release Checklist

> [!IMPORTANT]
> **Version arithmetic**: prior shipped `v5.51` + `1 × 0.01` = **`v5.52`** (Desktop **`5.52.0`**).
> **Additive & KEEP-FOREVER**: all `v5.51` and earlier artifacts remain untouched.
> **Scope**: Fix crash occurring slightly after one full game was played: `TypeError: undefined is not iterable`
> at `initialize.getChildren (phaser.min.js:1)` / `catty-marches.js:2169:58` caused by calling `getChildren()`
> on a destroyed Phaser Group (`scene.folk`) persisting from the prior run. Harden restart and reboot lifecycle
> across all dynamic module groups, tileSprites, graphics, and colliders.
> **Ship**: full mode (new continuous organic gameplay video take, media packaging, smokes, zips, portable EXE).

## Stage 1 — Lifecycle Hardening & Fixes
- [x] 1.1 `catty-marches.js`: `ensure()` checks `scene.folk.children` before calling `getChildren()`, wraps in `try...catch`, and resets `scene.folk = null`.
- [x] 1.2 `catty-marches.js`: `mountClouds()` detects dead/destroyed `cloudLayers` and `cloudShadow` and mounts fresh tileSprites.
- [x] 1.3 `catty-folk.js`: `tick()` guards `scene.folk` and `scene.folkShadow` against dead instances (`!scene.folk.scene || !scene.folk.children`), safely re-creating them, and guards `scene.folk.getChildren()`.
- [x] 1.4 `catty-options.js`: `boot()` resets `_optionCollidersWired = false` and recreates all Option groups and graphics if destroyed. On scene shutdown, resets option references.
- [x] 1.5 `catty-bosses.js`: guards `ordnance` and `bossTrails` against destroyed instances in `boot()`.
- [x] 1.6 `CatTheater.js`: sets `scene.biomeBanner = null` after destroying lingering banner text.
- [x] 1.7 `main.js`: `GameScene.create()` and `events.once('shutdown')` explicitly reset all ad-hoc module references (`folk`, `folkShadow`, `cloudLayers`, `cloudShadow`, `marchHaze`, `_marchSector`, `_terrainSpec`, `_catTheaterMiniBossCount`, `_catTheaterMiniBossSpawned`, `_optionCollidersWired`).

## Stage 2 — Automated Tests & Stamps
- [x] 2.1 `node tools/test_catty_logic.mjs` → ALL PASS (includes automated dead-group restart lifecycle test).
- [x] 2.2 `node tools/test_release.mjs` → RELEASE LOGIC PASS v5.52.
- [x] 2.3 `python tools/vendor_offline.py --check` → OFFLINE OK.
- [x] 2.4 `tools/smoke_catty_electron.js`: verified `consecutiveGameReboot: true`.
- [x] 2.5 `node --check` across all JS files clean.
- [x] 2.6 Version stamp 5.52 / 5.52.0 applied across all live scripts, desktop, package.json, and ship scripts.

## Stage 3 — Docs & Packaging Configuration
- [x] 3.1 `BATCH_NOTE_v5.52.md` written with detailed root cause and fix analysis.
- [x] 3.2 `HANDOFF_v5.52.md` created.
- [x] 3.3 `Y8 SDK STEPS - It's Time To Get Catty v5.52.txt` created.
- [x] 3.4 `ROADMAP.md` updated with v5.52 scope and deliverables.
- [x] 3.5 `tools/package_catblaster_zips.py` configured to append v5.52 artifacts while preserving all historical notes.

## Stage 4 — Ship Execution
- [x] 4.1 Pre-ship dry run verification (`ship_detached.ps1 -DryRun`).
- [x] 4.2 Launch detached ship process (`ship_detached.ps1`).
- [x] 4.3 Full ship execution: organic 162 s video take, 15 Y8 images, source smokes, zip packaging, unpacked & portable Electron builds, desktop probes, ad compliance assertions.
- [x] 4.4 Ship completion verification: `tools/_perf/SHIP_STATUS.txt` reports `SHIP PASS v5.52 mode=full`, receipt `docs/RELEASE_v5.52.json` generated with state `verified`.
