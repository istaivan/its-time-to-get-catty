# HANDOFF — It's Time To Get Catty! v5.42 (Desktop 5.42.0)

## 1. Status
- **Prior shipped**: v5.30 / 5.30.0
- **Current**: **`v5.42`** (Desktop **`5.42.0`**), `5.30 + 12 × 0.01 = 5.42` (5.41 folded in, never shipped).
- **Checklist**: `docs/v542_release_checklist.md`
- **Batch note**: `BATCH_NOTE_v5.42.md` (12 changes, each with "what was wrong before").

## 2. What landed
- **Y8 ads (NP only)**: breaks end on `adBreakDone` (SDK 2.18.0 resolves `showAd()` on request);
  Play/NEXT SECTOR wait for the break; NEXT SECTOR and WATCH AD arm before accepting input;
  rewarded continue holds its countdown, revives only on `adViewed`, restores music, clears the
  card, uses a live-clock hull grace. Ads live in `live/catty-y8-ads.js`, which the packager adds
  to the NP zip only. Itch and the EXE carry no ad code, and the packager, ship, smoke and desktop
  probe all enforce that.
- **Heat**: `CATTY_FIELD` owns every curve. The wave heat rises gently to wave 51. The sector
  surge goes 1× to 3× by the quota (targets-remaining count), holds through the boss, and resets.
  Flight tempo and pursuit use the same surge. Shield odds rise from mid-sector at 2× the slope.
  Introduction density grows at 75% of nastiness. A bullet budget keeps the screen readable.
- **Playbooks**: NP-only advertising contrast rolled into Y8 / Platform Presentation / Migration
  Batching / Electron Desktop playbooks (canonical `D:\DPS Phaser Projects\` + `_playbooks\`).

## 3. Verify
- `node tools/test_catty_logic.mjs` → ALL PASS (CATTY_FIELD curve asserts)
- `node tools/test_release.mjs` → RELEASE LOGIC PASS v5.42 (SDK timing contract)
- **Shipped**: full run (new 162 s take) → SHIP FAIL at the ship's own EXE ad check (a false hit on comments;
  the EXE held no ad file or API) → check fixed → `ship_detached.ps1 -Resume` → **`SHIP PASS v5.42 mode=resume`**,
  receipt `docs/RELEASE_v5.42.json`. First-attempt zips are in `_failed_partials_v542/` (see WHY.txt); the
  archive no longer sweeps `_failed_partials_*` (848 MB instead of v5.30's 2.2 GB).

## 4. Portal
Upload `catblaster-v5_42-NP-itch.zip` per `Y8 SDK STEPS - It's Time To Get Catty v5.42.txt`, and
submit it for review as the monetized build.

## 5. Judgment calls to revisit
- The main boss's own gun keeps its v5.30 cadence; escorts and ground guns run at the full surge.
- Flight speed capped at 900 px/s per axis; bullet budget 40 + 2 × wave (cap 120); gun floor 380 ms.
- Not hand-played this session. All the dials are constants at the top of the heat block in
  `live/catty-field.js` (`SURGE_MAX`, `waveHeat`, `DENSITY_SHARE`, `shotBudget`).
