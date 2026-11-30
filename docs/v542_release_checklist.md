# It's Time To Get Catty! — v5.42 Release Checklist

> [!IMPORTANT]
> **Version arithmetic**: prior shipped `v5.30` + `12 × 0.01` = **`v5.42`** (Desktop **`5.42.0`**); 5.41 folded in.
> **Additive & KEEP-FOREVER**: all `v5.30` and earlier artifacts remain untouched.
> **Scope (Douglas)**: Y8 ads fully integrated in the NP build only; enemies fire faster/nastier by wave
> and within each wave (3× by the quota); flight on the same curve; shield odds from mid-wave at 2×;
> introduction density at 75%; full ship (4 zips + EXE); NP-only ads rolled into the playbooks.
> **Ship**: full mode (new 162 s take: gameplay changed).

## Stage 1 — Y8 ads (NP only)
- [x] 1.1 Read docs.y8.com (intro, advertising, placement guidelines, game requirements, local dev) and y8.min.js 2.18.0.
- [x] 1.2 `live/catty-y8-ads.js`: breaks end on `adBreakDone`; request ceiling + blocked-ad watchdog; no preroll.
- [x] 1.3 Play / NEXT SECTOR / WATCH AD flows; armed buttons; scene-agnostic `cattyBreakHooks`.
- [x] 1.4 `continueRun`: music, card cleared, hull, live-clock grace.
- [x] 1.5 `catty-y8.js` services-only; ad config only with the module present.
- [x] 1.6 Packager `exclude` + `np_index` + `assert_no_ads` / `assert_np_ads`; `package.json` exclusion; ship `verify_zip` + `assert_exe_has_no_ads`; desktop probe `ads: false`.

## Stage 2 — Heat
- [x] 2.1 `CATTY_FIELD`: `waveHeat`, `surge`, `shieldBoost`, `density`, `shotGap`, `spawnEvery`, `shotBudget`, caps.
- [x] 2.2 Air, mini-boss, ground, milk guns; flight tempo + pursuit; drops via `rollPowerUp`; introductions.
- [x] 2.3 Retune after the wave-40 measurement (heat gentle; budget).

## Stage 3 — Tests & docs
- [x] 3.1 `test_catty_logic.mjs` ALL PASS; `test_release.mjs` PASS v5.42.
- [x] 3.2 Pre-ship smokes: NP fixture PASS (start held, unarmed press ignored, capped/shown/blocked, reward continue); source wave 40 PASS.
- [x] 3.3 Stamp 5.42 / 5.42.0 (`tools/_stamp_v541.py`, `tools/_stamp_v542.py`).
- [x] 3.4 BATCH_NOTE, HANDOFF, Y8 SDK STEPS, ROADMAP, this checklist; playbooks.

## Stage 4 — Ship
- [x] 4.1 Full ship: capture, media, smokes, zips, EXE all passed; then `SHIP FAIL` at the ship's own `assert_exe_has_no_ads` (bare-name byte scan hit comments; the EXE held no ad file or API). Check now reads the asar file table, ad-API markers and the packed index.html.
- [x] 4.2 First-attempt zips set aside in `_failed_partials_v542/` (with WHY.txt); ARCHIVE_FULL now skips `_failed_partials_*` (v5.30's archive carried 1.37 GB of them).
- [x] 4.3 `ship_detached.ps1 -Resume` → **`SHIP PASS v5.42 mode=resume`** (2026-11-01 10:46:54); receipt `docs/RELEASE_v5.42.json`, 22 artifacts, `exe-no-ads` + probes `ads: false`.
