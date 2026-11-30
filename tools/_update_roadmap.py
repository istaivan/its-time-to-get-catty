from pathlib import Path

p = Path('ROADMAP.md')
t = p.read_text(encoding='utf-8')

target = '## Current work: v5.51 (2026-11-01)'

repl = '''## Current work: v5.52 (2026-11-01)

Prior verified release: **v5.51**. Version arithmetic: **5.51 + 1 x 0.01 = 5.52**
(Desktop **5.52.0**). Checklist: `docs/v552_release_checklist.md`.
Scope: resolve post-first-game restart crash (`TypeError: undefined is not iterable` in
`catty-marches.js:2169:58` caused by calling `getChildren()` on a destroyed Phaser Group persisting
from previous run); harden restart & reboot lifecycle across all dynamic module groups, tileSprites,
graphics, and colliders (`catty-marches`, `catty-folk`, `catty-options`, `catty-bosses`, `CatTheater`,
`main.js`). Full ship.

- [x] `catty-marches.js`: `ensure()` checks `scene.folk.children` before calling `getChildren()`, wraps in `try...catch`, and resets `scene.folk = null`. `mountClouds()` detects destroyed `cloudLayers`/`cloudShadow` and mounts fresh tileSprites.
- [x] `catty-folk.js`: `tick()` guards `scene.folk` and `scene.folkShadow` against dead instances (`!scene.folk.scene || !scene.folk.children`), safely re-creating them, and guards `scene.folk.getChildren()`.
- [x] `catty-options.js`: `boot()` clears `_optionCollidersWired` and recreates Option groups if destroyed; resets on shutdown.
- [x] `catty-bosses.js`: guards `ordnance` and `bossTrails` against destroyed instances in `boot()`.
- [x] `CatTheater.js`: resets `scene.biomeBanner = null` after destruction.
- [x] `main.js`: `GameScene.create()` and `events.once('shutdown')` explicitly reset all ad-hoc module references.
- [x] Automated tests: `test_catty_logic.mjs` verifies dead-group reboot lifecycle; `smoke_catty_electron.js` asserts `consecutiveGameReboot: true`.
- [ ] Full ship (new 162 s organic gameplay video take + 15 Y8 images + packaging + smokes + portable EXE).

## Prior release: v5.51 (2026-11-01)'''

assert target in t, 'target found in ROADMAP.md'
t = t.replace(target, repl, 1)
p.write_text(t, encoding='utf-8')
print('ROADMAP.md updated for v5.52')
