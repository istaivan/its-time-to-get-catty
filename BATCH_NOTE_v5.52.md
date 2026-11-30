# It's Time To Get Catty! v5.52 — reboot & consecutive-game lifecycle hardening (prevent destroyed-Group Symbol.iterator crash)

2026-11-01. Prior verified release here: **5.51**. Version arithmetic:
**5.51 + 1 × 0.01 = 5.52**. Desktop: **5.52.0**.

All earlier builds, gameplay videos, screenshots, batch notes, Y8 step files and achievement icons
remain untouched (KEEP-FOREVER). Final artifact hashes and runtime probe verdicts are recorded in
`docs/RELEASE_v5.52.json` once `tools/ship_release.py` reports `SHIP PASS v5.52`.

Checklist: `docs/v552_release_checklist.md`.

## Scope

- Resolve the crash occurring slightly after one full game was played:
  `Uncaught TypeError: undefined is not iterable (cannot read property Symbol(Symbol.iterator))`
  `at initialize.getChildren (phaser.min.js:1)`
  `at Object.ensure (catty-marches.js:2169:58)`
  `at Object.applyBiomeVisuals (CatTheater.js:1217:68)`
  `at GameScene.drawInitialTerrain (main.js:5805:72)`
  `at GameScene.create (main.js:1185:14)`
- Audit all subsystem groups, graphics, and tileSprites across `live/*.js` to ensure zero stale or destroyed objects survive scene transitions.
- Maintain NP advertising compliance boundary intact without disturbing verified Y8 ad flows.
- Run complete test suite, dry-run, and detached full release.

## Enumerated deliverables (5.51 + 1 × 0.01 = 5.52)

1. **Reboot & Consecutive-Game Lifecycle Hardening (elimination of destroyed-Group `getChildren()` crash).**
   What was wrong before:
   When a player completed one full game (game over card -> `SplashScreen` -> start `GameScene` again, or
   an in-game `scene.restart()`), Phaser 4 shuts down the scene and destroys all internal DisplayObjects and
   Groups, setting `group.scene = undefined` and `group.children = undefined`. However, dynamic properties
   attached directly to the `GameScene` instance (`scene.folk`, `scene.cloudLayers`, `scene.cloudShadow`,
   `scene.optionSprites`, and `_optionCollidersWired`) remained on the reused scene object.
   During the second game's `GameScene.create()`, `drawInitialTerrain()` ran at line 1185 and called
   `CatTheater.applyBiomeVisuals()`, which invoked `catty-marches.ensure()`. Line 2169 evaluated
   `if (scene.folk && scene.folk.getChildren)` to true on the dead Group from the previous run. Calling
   `scene.folk.getChildren()` executed Phaser's `Array.from(this.children)`, which threw
   `Uncaught TypeError: undefined is not iterable (cannot read property Symbol(Symbol.iterator))`
   because `this.children` was undefined, crashing the engine before the second run could begin.
   Furthermore, `scene.cloudLayers` retained destroyed tileSprites, and `catty-options.js` skipped rewiring
   colliders with the new physics world because `_optionCollidersWired` remained true from the first run.

   Now:
   - `live/catty-marches.js`: `ensure()` checks `scene.folk.children` before attempting `getChildren()`,
     wraps cleanup in `try...catch`, and resets `scene.folk = null`. `mountClouds()` checks for dead/destroyed
     `cloudLayers` (`layersDead`) and `cloudShadow` and re-mounts fresh tileSprites.
   - `live/catty-folk.js`: `tick()` guards `scene.folk` and `scene.folkShadow` against dead instances
     (`!scene.folk.scene || !scene.folk.children`), safely re-creating them, and verifies `scene.folk.children`
     before iterating over members.
   - `live/catty-options.js`: `boot()` resets `_optionCollidersWired = false` and recreates all Option groups
     and graphics if destroyed (`!s.optionSprites || !s.optionSprites.scene || !s.optionSprites.children`),
     ensuring options, colliders, and HUD glyphs function cleanly on every restart. On shutdown, all option
     references are reset.
   - `live/catty-bosses.js`: guards `ordnance` and `bossTrails` against destroyed instances.
   - `live/CatTheater.js`: sets `scene.biomeBanner = null` after destroying lingering banners.
   - `live/main.js`: `GameScene.create()` and `events.once('shutdown')` explicitly reset all ad-hoc module
     references (`folk`, `folkShadow`, `cloudLayers`, `cloudShadow`, `marchHaze`, `_marchSector`,
     `_terrainSpec`, `_catTheaterMiniBossCount`, `_catTheaterMiniBossSpawned`, `_optionCollidersWired`).
   - `tools/test_catty_logic.mjs`: includes an automated simulated dead-group restart lifecycle test.
   - `tools/smoke_catty_electron.js`: includes an automated `consecutiveGameReboot` verification asserting
     a clean restart with active scene, wave 1 reset, and valid folk group.

## Tests

- `test_catty_logic.mjs`: ALL PASS. Asserts version `5.52`, clean `selfCheck()` returns across all subsystems,
  and dead-group restart survival test without Symbol.iterator errors.
- `test_release.mjs`: RELEASE LOGIC PASS v5.52.
- `vendor_offline.py --check`: OFFLINE OK.
- `smoke_catty_electron.js`: Verified `consecutiveGameReboot: true`.
- `node --check`: clean syntax verification across all 20 `live/*.js` scripts and desktop/tool files.
