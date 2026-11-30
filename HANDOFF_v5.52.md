# HANDOFF — It's Time To Get Catty! v5.52 (Desktop 5.52.0)

## 1. Status
- **Prior shipped**: v5.51 / 5.51.0
- **Current**: **`v5.52`** (Desktop **`5.52.0`**), `5.51 + 1 × 0.01 = 5.52`.
- **Checklist**: `docs/v552_release_checklist.md`
- **Batch note**: `BATCH_NOTE_v5.52.md` (1 deliverable: Reboot & Consecutive-Game Lifecycle Hardening).

## 2. What landed
- **Root Cause & Fix for Crash After One Full Game**:
  When a player finished one game and started a second game (or called `this.scene.restart()`), Phaser 4 destroyed
  all game objects and groups belonging to the shutting-down scene instance, resetting `group.children = undefined`.
  Because properties like `scene.folk`, `scene.cloudLayers`, `scene.cloudShadow`, `scene.optionSprites`, and
  `_optionCollidersWired` were attached dynamically to the `GameScene` instance, they survived across restarts.
  In `GameScene.create()`, `drawInitialTerrain()` invoked `CatTheater.applyBiomeVisuals()` -> `catty-marches.ensure()`.
  Line 2169 evaluated `scene.folk && scene.folk.getChildren` as true on the dead Group from the first game, and
  called `scene.folk.getChildren()`. Phaser's `Group.prototype.getChildren` calls `Array.from(this.children)`,
  throwing `Uncaught TypeError: undefined is not iterable (cannot read property Symbol(Symbol.iterator))` and
  halting the engine.
- **Subsystem Lifecycle Hardening**:
  - `catty-marches.js`: `ensure()` validates `scene.folk.children` before invoking `getChildren()`, wraps destruction
    in `try...catch`, and resets `scene.folk = null`. `mountClouds()` detects destroyed `cloudLayers` or `cloudShadow`
    and mounts fresh tileSprites.
  - `catty-folk.js`: `tick()` guards `scene.folk` and `scene.folkShadow` against dead instances (`!scene.folk.scene || !scene.folk.children`),
    re-creating them fresh, and validates `scene.folk.children` before iterating.
  - `catty-options.js`: `boot()` clears `_optionCollidersWired` and recreates Option groups if destroyed; resets
    references on shutdown.
  - `catty-bosses.js`: guards `ordnance` and `bossTrails` against destroyed instances.
  - `CatTheater.js`: resets `scene.biomeBanner = null` after destruction.
  - `main.js`: `GameScene.create()` and `events.once('shutdown')` explicitly reset all ad-hoc module references.
- **Y8 Ad Compliance**: `live/catty-y8-ads.js` logic and break flows remain untouched and fully compliant.

## 3. Verify
- `node tools/test_catty_logic.mjs` → ALL PASS (includes automated dead-group restart lifecycle test).
- `node tools/test_release.mjs` → RELEASE LOGIC PASS v5.52.
- `python tools/vendor_offline.py --check` → OFFLINE OK.
- `node --check` across all JS files → clean syntax.
- Detached ship execution: `powershell -ExecutionPolicy Bypass -File tools/ship_detached.ps1`.

## 4. Portal
Upload `catblaster-v5_52-NP-itch.zip` per `Y8 SDK STEPS - It's Time To Get Catty v5.52.txt` to Y8 Developer Studio
as the monetized portal build.
