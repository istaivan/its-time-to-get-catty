# It's Time To Get Catty! v5.30 — Y8 achievement unlock keys only

2026-11-01. Prior verified release here: **5.29**. Version arithmetic:
**5.29 + 1 × 0.01 = 5.30**. Desktop: **5.30.0**.

All earlier builds, gameplay videos, screenshots, batch notes, Y8 step files
and every prior achievement icon remain untouched (KEEP-FOREVER). Final artifact
hashes and runtime probe verdicts for this build are recorded in
`docs/RELEASE_v5.30.json` once `tools/ship_release.py` reports `SHIP PASS v5.30`.

Checklist: `docs/v530_release_checklist.md` (Project store copy:
`docs/catty-release-checklist.md`).

## Scope (Douglas) — keys only

**The only change in v5.30 is the 22 Y8-issued achievement unlock keys pasted into
`live/catty-y8-ids.js`, plus the version stamp to 5.30 / 5.30.0.**

Everything else in the game stays **exactly as v5.29**: gameplay, balance, mobile
touch chrome, art, audio, HUD, desktop EXE behaviour, and capture harness logic
are unchanged. No new features.

## Enumerated deliverables (5.29 + 1 × 0.01 = 5.30)

1. Paste all 22 portal-issued `achievementKey` values into `live/catty-y8-ids.js`
   (map by achievement id). Portal title typo "Arsenal Conoisseur" → our id
   `arsenalShift` / title "Arsenal Connoisseur".
2. Release test asserts all 22 keys are non-empty 20-character lowercase hex and unique.
3. NP SDK path (`CATTY_Y8.onRunFinished` → `sdk.awardAchievement`) sends the issued
   keys; `np-sdk-fixture` smoke asserts fill + send.
4. Module / package / ship tooling stamps → **5.30** / **5.30.0**.
5. Docs: this BATCH_NOTE, HANDOFF, Y8 SDK STEPS, ROADMAP, short checklist.
6. Ship via `ship_detached.ps1 -FastBalance` — **first production use** of the mode.
   Media (2 MP4 + 15 JPG) **reused from v5.29** (boss-forward showcase take).
   Receipt must show `mode: fast-balance` and `mediaReusedFrom: "5.29"`.

## Media

No new capture. Fast-balance copies/renames the complete v5.29 Y8 media set to
v5.30 filenames when destinations are missing. The v5.29 boss-forward continuous
162 s take remains the gameplay video content for this release.
