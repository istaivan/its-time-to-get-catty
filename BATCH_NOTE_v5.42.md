# It's Time To Get Catty! v5.42 — Y8 ads fixed and NP-only; enemies heat up wave by wave and within each sector

2026-11-01. Prior verified release here: **5.30**. Version arithmetic:
**5.30 + 12 × 0.01 = 5.42**. Desktop: **5.42.0**. (The working stamp 5.41 never shipped; the
twelfth change, introduction density, landed before anything was packaged and folded in.)

All earlier builds, gameplay videos, screenshots, batch notes, Y8 step files and achievement icons
remain untouched (KEEP-FOREVER). Final artifact hashes and runtime probe verdicts are recorded in
`docs/RELEASE_v5.42.json` once `tools/ship_release.py` reports `SHIP PASS v5.42`.

Checklist: `docs/v542_release_checklist.md`.

## Scope (Douglas)

- Review the game against Y8's SDK documentation and make sure ads are fully integrated so the
  **NP build** qualifies for monetization.
- Enemies fire gradually faster and nastier as the wave number rises ("a little too easy").
- Within each wave, fire reaches **triple** the opening rate by the end, then calms at the next wave,
  driven by the existing enemies-remaining count.
- Enemy movement gets faster and more aggressive during the wave on **the same curve**.
- From halfway through each wave, the **shield** drop chance rises at **twice** the fire curve's rate,
  holds through the boss, then drops back.
- Enemy introduction density follows the fire nastiness at **75%** of its rate, during the wave too.
- Ship all four zips and the EXE as normal. **Y8 advertising goes in the NP zip only**: the ordinary
  itch zip and the Windows EXE carry no ads. Roll that contrast into the general playbooks.

## Enumerated deliverables (5.30 + 12 × 0.01 = 5.42)

### Y8 advertising (NP zip only)

1. **Ad breaks end on `adBreakDone`, not on `showAd()`'s promise.**
   What was wrong before: Y8's SDK (y8.min.js 2.18.0, read 2026-11-01) resolves `showAd()` as soon
   as a break is *requested*; the ad shows later. The v4.86–v5.30 bridge treated the resolved promise
   as "break over". Now `CATTY_ADS.runBreak` resolves on `adBreakDone(info.breakStatus)`, pauses only
   inside `beforeAd`, resumes on `afterAd`/`adBreakDone`/failure, keeps a 12 s ceiling on a stalled
   request, and a 5 s watchdog releases the game when an ad blocker stops every callback.
2. **Play break: the run starts after the ad.**
   What was wrong before: Play started GameScene on the request, so the ad covered live play, and its
   pause hook paused the title scene, which had already left. One scene-agnostic `cattyBreakHooks`
   pauses whatever is in front when the ad really begins (a live run through `holdForFocus`).
3. **NEXT SECTOR waits for the break and is armed against stray input.**
   What was wrong before: the wave advanced before the ad appeared. The button also appeared
   mid-screen under a steering finger (touch steers by dragging anywhere) and fired on `pointerup`,
   so lifting that finger requested an ad. Now it ignores input for 650 ms and only accepts a press
   that began on it after arming (Y8: "ads must not appear where players are clicking or tapping").
4. **Rewarded +1 LIFE: countdown held, honest feedback, not offered on TIME UP.**
   What was wrong before: the card's 1.2 s auto-advance was scheduled when the request resolved, so a
   slow-loading rewarded ad could finish after the card had moved on, and an empty request gave no
   word. Now the countdown waits for the whole break. The life is given only after `adViewed`, and
   only once the break ends. With no ad it says **NO AD RIGHT NOW**. A late reward is never started.
   It isn't offered when the Boss Attack clock ran out, because a life can't restore it.
5. **The continue plays like a continue.**
   What was wrong before: after a rewarded revive the music stayed stopped, the game-over run line
   stayed on the glass, and the hull grace was computed from the scene clock frozen during the ad
   (it jumped forward on the next frame, so the grace was already spent). Now: music restarts,
   the card is cleared, hull refilled, ground shells cleared, 1.5 s of grace from the live clock.
6. **Ads are an NP-only module.**
   What was wrong before: ad code lived in `catty-y8.js`, shipped in every build, and was gated only by
   the `noPromo` flag. Now ads live in `live/catty-y8-ads.js`. The packager adds it, with its script
   tag ahead of `catty-y8.js`, to the NP zip only. `catty-y8.js` keeps sign-in, leaderboards, saves,
   achievements, protection and locale, and requests ad config at init only when the module is
   present. Enforced by: the packager (`assert_no_ads` / `assert_np_ads`), `ship_release.verify_zip`,
   `assert_exe_has_no_ads` on `app.asar`, `package.json` `build.files` exclusion, the desktop probe's
   `ads: false`, and the smoke's `adPlacement` check on every flavour.
7. **Playbooks.** The NP-only advertising contrast is in `Y8_COMPLIANCE_PLAYBOOK`,
   `PLATFORM_PRESENTATION_PLAYBOOK`, `MIGRATION_BATCHING_PLAYBOOK` and `ELECTRON_DESKTOP_PLAYBOOK`
   (canonical copies in `D:\DPS Phaser Projects\` and this game's `_playbooks\`).

### Enemy heat (`CATTY_FIELD`, one source for every curve)

8. **Wave heat: fire keeps getting nastier past wave 15.**
   What was wrong before: `pressure()` levels off at wave 15, so later sectors fired no harder, and
   wave-1 craft fired about every 3 s with slow, wide shots. `waveHeat(wave)` is gentle on purpose,
   because the surge and density multiply on top: fire rate ×1.00 → ×1.50 (wave 51), bullet speed
   ×1.00 → ×1.40, aim spread ×1.00 → ×0.50, +1 pellet per volley from wave 21, +2 from wave 41.
   Applies to air craft, mini-boss, ground guns and milk runs. **Bullet budget:** a gun holds its
   shot while the screen already carries 40 + 2 × wave hostile shots (cap 120), so the busiest
   moments stay readable. (A first, steeper heat put ~11× v5.30's shots on screen at wave 40's start;
   retuned before shipping to ~1.5–2× — measured below.)
9. **Sector surge: fire triples by the quota, then calms.** `surge = 1 + 2 × progress`, where
   progress = air kills ÷ air quota (the targets-remaining counter). 1× when a sector opens, 3× at
   the quota, held through the boss, 1× again when the next sector opens. Shot timers re-read their
   gap every shot, so craft already in the air feel it. Floor: no gun faster than 380 ms.
10. **Flight surge on the same curve.** A craft launches with the current surge as its tempo. Scripted
    paths run on a faster clock, velocity patterns scale their speeds and swings, and craft still above
    the cat slide toward its lane at up to 40 px/s per point of surge. The mini-boss enters and sways
    faster, and milk runs cross faster. Legibility cap: 900 px/s per axis.
11. **Shield odds from mid-sector.** `shieldBoost` is flat for the first half, then rises at twice the
    surge's slope (1× → 3× from 50% to 100%), holds through the boss, resets with the sector. Only
    the S token's odds change; every other token keeps its exact v5.30 chance.
12. **Introduction density at 75% of the nastiness rate.** `density = 1 + 0.75 × (waveHeat.rate ×
    surge − 1)`: 2.5× at wave 1's quota, more in later sectors. Applies to air flight gaps (floor
    260 ms, 18-craft cap unchanged), ground spawn odds (capped) and milk-run intervals.

Judgment call, stated: the **main boss's own gun** keeps its v5.30 cadence (it already escalates by
wave and by damage phase). Its escorts and the ground guns run at the full surge during the fight.

## Tests

- `test_catty_logic.mjs`: `CATTY_FIELD.selfCheck` asserts every curve (ends, linearity, the shield's
  2× slope, density's 75% share in and across sectors, floors, caps).
- `test_release.mjs`: a fake SDK that keeps the real timing contract. It covers breaks ending on
  `adBreakDone` (shown, capped, thrown, rejected, missing `afterAd`), Play starting after the ad,
  the blocked-ad watchdog, rewards only on `adViewed`, no late rewards, no preroll, and no ad config
  without the module.
- `smoke_catty_electron.js`: `adPlacement` on every flavour. The NP fixture (same timing contract)
  checks: the run doesn't start under the Play ad; NEXT SECTOR ignores an unarmed press; capped,
  shown and blocked breaks; the rewarded continue (countdown held, paused and muted, revived and
  unmuted).

## Measured (Electron smoke, wave 40, 2026-11-01)

The harness pilot steers at targets and never dodges. On v5.30 it took about one hit a second at wave
40, losing two of three lives in 12 s and surviving on a score extend. On v5.42 (sector start,
surge 1×) it carried 50–107 hostile shots against v5.30's 45–60 and died at 15 s. The smoke's flight
legs now fly invulnerable, as the video harness always has. They check movement, kills and terrain,
not survival, and vulnerability returns before the probes that need hits.

## Media

Full ship: gameplay changed, so a new continuous 162 s take is recorded (`PORTAL_VIDEO` doctrine:
one organic take).
