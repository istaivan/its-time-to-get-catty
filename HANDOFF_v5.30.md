# HANDOFF — It's Time To Get Catty! v5.30 (Desktop 5.30.0)

## 1. Status
- **Prior shipped**: v5.29 / 5.29.0
- **Current**: **`v5.30`** (Desktop **`5.30.0`**), `5.29 + 1 × 0.01 = 5.30`.
- **Checklist**: `docs/v530_release_checklist.md`
- **Scope**: **Keys only** — 22 Y8 achievement unlock keys in `live/catty-y8-ids.js` + version stamp. Gameplay identical to v5.29.

## 2. What landed
- All 22 `achievementKey` values issued by Y8 Developer Studio pasted by id.
- Release test: 22 × non-empty 20-hex unique keys.
- NP fixture smoke: `awardAchievement` receives issued keys on `onRunFinished`.
- Fast-balance ship reuses v5.29 media (`mediaReusedFrom: "5.29"`).

## 3. Verify
- `node tools/test_release.mjs` → RELEASE LOGIC PASS v5.30 (includes key asserts)
- `powershell -File tools/ship_detached.ps1 -FastBalance` → `SHIP PASS v5.30` with receipt `docs/RELEASE_v5.30.json`

## 4. Portal
Upload `catblaster-v5_30-NP-itch.zip` per `Y8 SDK STEPS - It's Time To Get Catty v5.30.txt`. Media filenames are v5.30 but content is the v5.29 boss-forward take. Keys are already in the build — no inventing keys.
