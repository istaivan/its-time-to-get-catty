# It's Time To Get Catty! v5.55 — Three Arsenal & Option Innovations + Indicator Lifecycle Hardening

2026-11-01. Prior verified release here: **5.52**. Version arithmetic:
**5.52 + 3 × 0.01 = 5.55**. Desktop: **5.55.0**.

All earlier builds, gameplay videos, screenshots, batch notes, Y8 step files and achievement icons
remain untouched (KEEP-FOREVER). Final artifact hashes and runtime probe verdicts are recorded in
`docs/RELEASE_v5.55.json` once `tools/ship_release.py` reports `SHIP PASS v5.55`.

Checklist: `docs/v555_release_checklist.md`.

## Scope

1. **Innovation 1: Matching-Flavor Weapon Tier Escalation**:
   Collecting a weapon-flavor capsule ('T' shot capsule or 'G' missile capsule) rotated to the player's active flavor
   increments that weapon's tier by 1 (down its tiers) if not already at the 8th tier.
2. **Innovation 2: Option Sturdiness Reset on Total Loss & Anticipatory Zero-Option Accrual**:
   When all Option escorts are lost down to 0, option hull sturdiness (`optionArmorLevel`, 'D' tier) resets back to 0.
   Between times when the player has 0 options, they can pick up 'D' Defense plating drops to accrue option sturdiness
   in anticipation of future escorts; newly recruited options spawn with the accrued hull durability.
3. **Innovation 3: Apex 9th Weapon & Missile Tier**:
   A 9th pinnacle tier reachable *only* via a single matching-flavor tier selector ('T' or 'G') pickup when already at Tier 8.
   Standard weapon 'W' (and 'H') drops cannot reach Tier 9 on their own, and collecting a 'W' (or 'H') while at Tier 9 sets that
   weapon tier *back to Tier 8*.
4. **Mid-Battle Lifecycle Hardening**:
   - Fixed `TypeError: Cannot read properties of null (reading 'drawImage')` at `Phaser.GameObjects.Text.updateUVs` / `main.js:setLevel`:
     caused by stale indicator references (`weaponIndicator`, `homingMissileIndicator`, `fireRateIndicator`) surviving scene restart.
     Indicators are now nulled on `create()` and on `shutdown`, verified for liveness before reuse, and guarded with `try...catch`.
   - Fixed `NotSupportedError: screen.orientation.lock() is not available on this device` on desktop browsers by patching `screen.orientation.lock`
     via `Object.defineProperty` and listening to `unhandledrejection`.

---

## Enumerated deliverables (5.52 + 3 × 0.01 = 5.55)

### 1. Matching-Flavor Weapon Tier Escalation
- In `live/catty-weapons.js`: `collectCapsule(scene, pu)` checks whether the capsule's cycling index `idx` matches the player's current flavor (`scene[prop] === idx`).
- If matching and current tier is below Tier 8, increments `scene[lvlProp]` by 1 (`wideShotLevel` or `homingMissileLevel`), updates the HUD indicator, plays the signature weapon cue, and displays floating notification text (e.g. `Crimson Fan T4 +1!`).

### 2. Option Sturdiness Reset on Total Loss & Anticipatory Zero-Option Accrual
- In `live/catty-options.js`:
  - `destroyOption(s, opt)` evaluates remaining active options. When `s.optionLevel === 0`, it resets `s.optionArmorLevel = 0`, calls `refreshSquadronHull(s)`, and announces `OPTION DEFENSE RESET`.
  - `collectArmor(s)` allows collecting 'D' capsules even when `(s.optionLevel | 0) === 0`, incrementing `s.optionArmorLevel` from 0 up to 8 (`HARDENING_MAX`) and displaying `D1 OPTION DEFENSE ACCRUED`.
  - When an 'O' capsule is collected, `addOptionEscort(s)` initializes option health to `optionHullMax(s)`, immediately applying the accrued hull sturdiness.

### 3. Apex 9th Weapon & Missile Tier
- In `live/catty-weapons.js`:
  - When collecting a matching-flavor 'T' or 'G' capsule at Tier 8, the weapon ascends to **Tier 9 (Apex)**. Displays golden banner `APEX TIER IX: [Style]!` and golden HUD text (`W9`, `H9`).
  - Switching flavors while at Tier 9 reverts the tier to 8 (Tier 9 is unlocked exclusively per-flavor).
  - Collecting matching capsules while already at Tier 9 awards a major score bonus (`2500 + (wave-1)*150`).
  - `fireShot` and `fireMissile` expand discharge patterns for all 8 shot styles and 8 missile styles at Tier 9 (10-way spreads, 9-missile salvos, heightened damage multipliers, and apex core plasmoids).
- In `live/main.js`:
  - `collectPowerUp(p, pu)` for `'W'` and `'H'`: caps collection at Tier 8.
  - If a player collects a normal `'W'` or `'H'` drop while at Tier 9, it drops the tier **back to Tier 8**, floating `TIER VIII CAP` and awarding bonus score.

---

## Verification
- `tools/test_catty_logic.mjs`: verified matching capsule escalation, option sturdiness reset on 0 options, anticipatory accrual, and Tier 9 apex ascension (ALL PASS).
- `tools/test_release.mjs`: verified Y8 SDK compliance, ad breaks, and module invariants (PASS v5.55).
- `tools/vendor_offline.py --check`: verified 100% offline self-containment (OFFLINE OK).
- `live/catty-y8-ads.js`: strictly undisturbed and compliant with Y8 portal ad requirements.
