# It's Time To Get Catty! — v5.30 Live Release March Checklist

> [!IMPORTANT]
> **Version Arithmetic**: Prior shipped baseline `v5.29` + `1 × 0.01` = **`v5.30`** (Desktop: **`5.30.0`**).
> **Additive & KEEP-FOREVER**: All `v5.29` and earlier artifacts remain untouched.
> **Scope (Douglas)**: **Keys only** — paste 22 Y8 achievement unlock keys into `live/catty-y8-ids.js` + version stamp. Gameplay stays exactly as v5.29.
> **Ship**: `ship_detached.ps1 -FastBalance` — reuse v5.29 media (first real use). Receipt shows `mode: fast-balance` + `mediaReusedFrom: "5.29"`.

---

## Stage 1 — Paste keys (`COMPLETE`)

- [x] **1.1** All 22 keys in `live/catty-y8-ids.js` by id (arsenalShift ← portal "Arsenal Conoisseur").
- [x] **1.2** Release test: 22 × `/^[0-9a-f]{20}$/` + unique.
- [x] **1.3** NP path sends keys via `awardAchievement` (`catty-y8.js` `onRunFinished`).
- [x] **1.4** `np-sdk-fixture` smoke: `y8AchievementKeys` + `y8AwardSendsKeys` PASS.

## Stage 2 — Stamp & docs (`COMPLETE`)

- [x] **2.1** Stamp **5.30 / 5.30.0**.
- [x] **2.2** `BATCH_NOTE_v5.30.md` (keys-only + fast-balance media from v5.29).
- [x] **2.3** `HANDOFF_v5.30.md`, Y8 SDK STEPS v5.30, ROADMAP, checklist + store sync.

## Stage 3 — Fast-balance ship (`COMPLETE` — 2026-11-01)

- [x] **3.1** Dry-run confirmed prior media = **5.29** (17 copy actions).
- [x] **3.2** `SHIP PASS v5.30 mode=fast-balance` (05:45:49).
- [x] **3.3** Receipt `docs/RELEASE_v5.30.json`: `state: verified`, `mode: fast-balance`, `mediaReusedFrom: "5.29"`, 22 artifacts.
- [x] **3.4** Store `catty-achievements.json` updated with keys; phase timings in `tools/_perf/ship_v530_phase_timings.txt`.

---

## Milestone log
- **2026-11-01** — Keys pasted; tests/smoke extended; stamp 5.30; BATCH_NOTE written; fast-balance dry-run OK; **SHIP PASS v5.30 mode=fast-balance**.
