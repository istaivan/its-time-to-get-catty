# HANDOFF — It's Time To Get Catty! v5.55 (Desktop 5.55.0)

## 1. Status
- **Prior shipped**: v5.52 / 5.52.0
- **Current**: **`v5.55`** (Desktop **`5.55.0`**), `5.52 + 3 × 0.01 = 5.55`.
- **Checklist**: `docs/v555_release_checklist.md`
- **Batch note**: `BATCH_NOTE_v5.55.md` (3 Innovations + Indicator Lifecycle & Orientation Hardening).

## 2. What landed
- **Innovation 1: Matching-Flavor Weapon Tier Escalation**:
  Collecting a cycling 'T' shot capsule or 'G' missile capsule matching the player's active weapon/missile flavor increments that weapon's tier by 1 (below Tier 8).
- **Innovation 2: Option Sturdiness Reset on Total Loss & Anticipatory Zero-Option Accrual**:
  When all Option escorts are destroyed down to 0, option armor level (`optionArmorLevel`, 'D' tier) resets to 0.
  Between times with 0 options, collecting 'D' capsules accrues option sturdiness (`D1..D8`), and newly recruited options spawn with the accrued hull max.
- **Innovation 3: Apex 9th Weapon & Missile Tier**:
  Collecting a matching-flavor 'T' or 'G' capsule when already at Tier 8 elevates the weapon to **Tier 9 (Apex)**.
  Normal 'W' and 'H' powerup drops cannot reach Tier 9 on their own, and collecting a 'W' or 'H' while at Tier 9 reverts the tier **back to Tier 8**.
- **Mid-Battle Lifecycle Hardening**:
  - `main.js`: Fixed `Cannot read properties of null (reading 'drawImage')` at `setLevel` by nulling stale indicator references in `create()` and on `shutdown`, validating indicator liveness before reuse, and guarding text updates with `try...catch`.
  - `main.js`: Safely patched `screen.orientation.lock` via `Object.defineProperty` and prevented unhandled rejections on desktop browsers.
- **Y8 Ad Compliance**: `live/catty-y8-ads.js` logic and break flows remain untouched and fully compliant.

## 3. Verify
- `node tools/test_catty_logic.mjs` → ALL PASS (unit tests for all 3 innovations).
- `node tools/test_release.mjs` → RELEASE LOGIC PASS v5.55.
- `python tools/vendor_offline.py --check` → OFFLINE OK.
- `node --check` across all JS files → clean syntax.
- Detached ship execution: `powershell -ExecutionPolicy Bypass -File tools/ship_detached.ps1`.

## 4. Portal
Upload `catblaster-v5_55-NP-itch.zip` per `Y8 SDK STEPS - It's Time To Get Catty v5.55.txt` to Y8 Developer Studio
as the monetized portal build.
