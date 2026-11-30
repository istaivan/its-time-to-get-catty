# HANDOFF — It's Time To Get Catty! v5.29 (Desktop 5.29.0)

## 1. Status
- **Prior shipped**: v5.28 / 5.28.0
- **Current Release Target**: **`v5.29`** (Desktop **`5.29.0`**), house arithmetic `5.28 + 1 × 0.01 = 5.29`.
- **Checklist**: `docs/v529_release_checklist.md` (store: `docs/catty-release-checklist.md` + `docs/v529_release_checklist.md`). Verbose Gemini; kept current each milestone.
- **Scope**: Dual desktop + mobile. Desktop non-regression. Mobile additive touch chrome + safe-area only.

## 2. What landed in `v5.29`
- Touch action bar (II/AUD/BGM/FORM/FOC/ACH/?/END) on `CATTY_TOUCH.device` only.
- Safe-area viewport-fit + inset padding; `touchstart` gesture harden.
- In-game Ach via chrome; FOC → `focusHeld` for Precision Flight.
- Touch-only song/player clearance; options fire/missile uses `down`/`fingers`.
- `tools/smoke_catty_mobile.js` PASS (touch chrome on / desktop chrome off).
- Stamps 5.29 / 5.29.0 across live modules, package.json, ship tools.

## 3. Verify locally
- `node tools/test_catty_logic.mjs` → ALL PASS
- `node tools/test_release.mjs` → RELEASE LOGIC PASS v5.29
- `python tools/vendor_offline.py --check` → OFFLINE OK
- `npx electron tools/smoke_catty_mobile.js` → MOBILE SMOKE PASS
- Sequential `tools/ship_release.py` (full, not fast-balance) → `docs/RELEASE_v5.29.json` (`SHIP PASS v5.29`) when complete

## 4. Douglas device test plan
Android Chrome + iOS Safari on itch and NP URLs:
1. Cold start; no unwanted zoom/scroll; notch/home clearance.
2. Tap to start; drag steer; hold shoot; second finger missiles.
3. Touch bar: Pause, Mute, Music, Form, Focus (hold), Ach, Help, End.
4. Background the tab / return; BGM holds sensibly; achievements persist.
5. Desktop EXE / mouse: no touch bar; WHODSF HUD and keyboard map unchanged from v5.28.

## 5. Portal upload (after SHIP PASS)
Upload `catblaster-v5_29-NP-itch.zip`, `Catty_Gameplay v5.29 - Y8 1280 x 720.mp4`, the 15 `Catty_v5.29_*` screenshots/promos to Y8 Developer Studio following `Y8 SDK STEPS - It's Time To Get Catty v5.29.txt`. Do not invent portal `achievementKey` strings.
