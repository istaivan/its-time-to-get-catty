# HANDOFF — It's Time To Get Catty! v5.51 (Desktop 5.51.0)

## 1. Status
- **Prior shipped**: v5.42 / 5.42.0
- **Current**: **`v5.51`** (Desktop **`5.51.0`**), `5.42 + 9 × 0.01 = 5.51`.
- **Checklist**: `docs/v551_release_checklist.md`
- **Batch note**: `BATCH_NOTE_v5.51.md` (9 enumerated deliverables, each with "what was wrong before").

## 2. What landed
- **Enemy Formations**: Active immediately from sector 1 (`pair`, `line`, `column`, `vee`). Four new high-threat
  squadron formations added (`pincer`, `box`, `spear`, `delta`), with higher overall formation spawn rates
  (70%–85%).
- **B-25 Mitchell Minibosses**: Scaled smoothly from 1.0x on Wave 1 linearly to 2.0x on Wave 50. Late waves feature
  staggered deployments at 35% and 70% quota thresholds for sustained mid-sector pressure.
- **Accidental Invulnerability Eliminated**:
  - The unconditional 480 ms bullet-swallowing grace window in `loseLife` was removed for projectiles. Only continuous
    physical body-to-body collisions (ramming craft or boss hulls) retain collision grace. Every bullet hitting the
    player now promptly deducts shield or hull.
  - Proximity godmode in `catty-options.js` was removed: options within 42 px no longer magically intercept bullets
    striking the player ship. Options block bullets via their own physical sprite hitboxes.
- **4X Linear Bullet Velocity Curve**: `waveHeat(wave).speed` climbs linearly from 1.00 at Wave 1 to 4.00 at Wave 50.
  All air, ground AA/bunkers, milk haulers, hazard marches, and minibosses fire on this curve.
- **Boss Escalation**:
  - Boss bullets scale on the same 4X linear speed curve (~260 px/s up to ~1040 px/s at Wave 50).
  - Boss bullets inflict heightened lethality (3 damage vs shields/hull). Boss gun cadence surges dynamically with sector heat.
  - Boss movement expanded to 8 Lissajous swoop curves with wave tempo scaling; Wave 50 Dog-Ship upgraded to a 2D figure-8 sweep.
  - Boss base HP raised by 25% from 500 to 625 (`Math.floor(625 * 1.1^wave)`).
- **Y8 Ad Compliance**: `live/catty-y8-ads.js` and ad break integrations remain untouched and fully compliant with
  Y8 policies (breaks on `adBreakDone`, no preroll, ad code present only in the NP build).

## 3. Verify
- `node tools/test_catty_logic.mjs` → ALL PASS (12 module selfCheck calls clean, 4X curve, base 625 HP, formations).
- `node tools/test_release.mjs` → RELEASE LOGIC PASS v5.51 (Y8 SDK timing contracts, NP ad module isolation, guest play).
- `python tools/vendor_offline.py --check` → OFFLINE OK.
- `node --check` across all JS files → clean syntax.
- Detached ship execution: `powershell -ExecutionPolicy Bypass -File tools/ship_detached.ps1`.

## 4. Portal
Upload `catblaster-v5_51-NP-itch.zip` per `Y8 SDK STEPS - It's Time To Get Catty v5.51.txt` to Y8 Developer Studio
as the monetized portal build.

## 5. Judgment calls & Constants
- Boss HP increase was calibrated to exactly +25% (base 625 vs prior 500) so that boss encounters are substantially
  tougher against cycling arsenals while guaranteeing the automated 162 s organic gameplay video capture harness
  defeats early bosses reliably without stalling.
- `hullGraceUntil` remains strictly for body ramming to prevent 60 FPS instantaneous multi-tick hull wipeout when
  colliding with enemy craft bodies.
