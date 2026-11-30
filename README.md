# It's Time To Get Catty!

<!-- CODELINES:START -->
## Code-lines inventory

Authored current source and maintained tools; excludes vendored code, assets, generated output and recovery snapshots. Physical lines.

| Language | Lines |
|---|---:|
| C | 54 |
| C# | 55 |
| C++ | 37 |
| HTML | 71 |
| JavaScript | 26,443 |
| PowerShell | 229 |
| Python | 4,308 |
| **Total** | **31,197** |
<!-- CODELINES:END -->

## Release recovery, 2026-10-31

The last release in this D: tree is v4.10. Muse/Wonder's v4.40 source is
present, but its four draft packages and notes were left in
`C:/Users/exede/DPS/Rosebud Cat Blaster 2025-06-27`. Code and asset hashes
match between those trees. Its last action inspected the wave-one screenshot;
the session ended with an API 429 before the video, final packages, EXE and
handoff. The recovered notes are preserved here, including their historical
limitations; they are not a claim that v4.40 was shipped.

Recovery evidence: `docs/recovery/muse-v440-context.json` contains every user
steer, checklist and tool action from session
`01a193f7-29fb-76f3-8e72-95bc2e0eb0a2`; `muse-v440-critic.md` contains the
original critic report. `claude-conversation.md` preserves the preceding
Claude conversation's text. No model reasoning or credentials were copied.

## Current work: v5.55 (2026-11-01)

Prior verified release: **v5.52**. Version arithmetic: **5.52 + 3 x 0.01 = 5.55**
(Desktop **5.55.0**). Checklist: `docs/v555_release_checklist.md`.
Scope: three gameplay innovations (matching-flavor weapon/missile tier escalation,
option sturdiness reset on 0 options with anticipatory accrual, and Apex 9th tier
accessed only via matching selector at tier 8 with W/H cap/revert); plus mid-battle
indicator lifecycle fix eliminating `Cannot read properties of null (reading 'drawImage')`
and suppression of desktop `screen.orientation.lock()` unhandled rejection. Full ship.

- [x] Innovation 1: `catty-weapons.js` increments weapon/missile tier by 1 when collecting matching flavor capsule below Tier 8.
- [x] Innovation 2: `catty-options.js` resets `optionArmorLevel = 0` when options reach 0; allows anticipatory 'D' accrual at 0 options inherited by future recruits.
- [x] Innovation 3: `catty-weapons.js` unlocks Tier 9 (Apex) via matching selector at Tier 8; `main.js` caps 'W'/'H' drops at 8 and reverts Tier 9 to Tier 8.
- [x] Mid-battle fix: `main.js` nulls stale indicators across scene restarts, verifies liveness, and guards setLevel against destroyed canvas.
- [x] Orientation fix: `main.js` patches `screen.orientation.lock` via `Object.defineProperty` and suppresses unhandled rejections on desktop.
- [x] Automated tests: `test_catty_logic.mjs` verifies all 3 innovations; `test_release.mjs` verifies release logic (PASS v5.55).
- [x] Full ship (new 162 s organic gameplay video take + 15 Y8 images + packaging + smokes + portable EXE) → SHIP PASS v5.55 mode=full (docs/RELEASE_v5.55.json).

## Prior release: v5.52 (2026-11-01)

Prior verified release: **v5.51**. Version arithmetic: **5.51 + 1 x 0.01 = 5.52**
(Desktop **5.52.0**). Checklist: `docs/v552_release_checklist.md`.
Scope: resolve post-first-game restart crash (`TypeError: undefined is not iterable` in
`catty-marches.js:2169:58` caused by calling `getChildren()` on a destroyed Phaser Group persisting
from previous run); harden restart & reboot lifecycle across all dynamic module groups, tileSprites,
graphics, and colliders (`catty-marches`, `catty-folk`, `catty-options`, `catty-bosses`, `CatTheater`,
`main.js`). Full ship.

- [x] `catty-marches.js`: `ensure()` checks `scene.folk.children` before calling `getChildren()`, wraps in `try...catch`, and resets `scene.folk = null`. `mountClouds()` detects destroyed `cloudLayers`/`cloudShadow` and mounts fresh tileSprites.
- [x] `catty-folk.js`: `tick()` guards `scene.folk` and `scene.folkShadow` against dead instances (`!scene.folk.scene || !scene.folk.children`), safely re-creating them, and guards `scene.folk.getChildren()`.
- [x] `catty-options.js`: `boot()` clears `_optionCollidersWired` and recreates Option groups if destroyed; resets on shutdown.
- [x] `catty-bosses.js`: guards `ordnance` and `bossTrails` against destroyed instances in `boot()`.
- [x] `CatTheater.js`: resets `scene.biomeBanner = null` after destruction.
- [x] `main.js`: `GameScene.create()` and `events.once('shutdown')` explicitly reset all ad-hoc module references.
- [x] Automated tests: `test_catty_logic.mjs` verifies dead-group reboot lifecycle; `smoke_catty_electron.js` asserts `consecutiveGameReboot: true`.
- [x] Full ship (new 162 s organic gameplay video take + 15 Y8 images + packaging + smokes + portable EXE) → SHIP PASS v5.52 mode=full (docs/RELEASE_v5.52.json).

## Prior release: v5.51 (2026-11-01)

Prior verified release: **v5.42**. Version arithmetic: **5.42 + 9 x 0.01 = 5.51**
(Desktop **5.51.0**). Checklist: docs/v551_release_checklist.md.
Scope: difficulty increase across the entire game; harder enemy formations from Wave 1
(including pincer, box, spear, delta); B-25 Mitchell minibosses ramping linearly 1.0x to 2.0x
by Wave 50; accidental invulnerability eliminated (removal of 480 ms bullet-swallowing grace and
Option proximity godmode intercept); linear bullet velocity curve scaling to 4X at Wave 50;
commensurate boss escalation (+25% durability base 625, 4X bullet velocity curve, 3 damage lethality,
gun cadence surging, 8 Lissajous swoop patterns, Wave 50 Dog-Ship 2D figure-8); Y8 NP ad compliance
strictly preserved. Full ship.

- [x] Formations from Wave 1 + 4 high-threat patterns (pincer, ox, spear, delta); increased selection rates.
- [x] B-25 Mitchell minibosses linearly scaling 1.0x to 2.0x by Wave 50 with staggered quota deployments (35% & 70%).
- [x] Accidental invulnerability eliminated: 480 ms projectile grace removed in loseLife; Option proximity godmode removed in interceptPlayerHit.
- [x] 4X linear bullet velocity curve across all hostile craft, batteries, haulers, and marches (waveHeat.speed).
- [x] Boss escalation: 4X shot velocity curve, 3 dmg lethality, gun cadence surge, 8 Lissajous swoop curves, Dog-Ship 2D figure-8, +25% HP (base 625).
- [x] Logic & release tests pass; offline verified; stamps 5.51 / 5.51.0; docs & checklists created.
- [x] Full ship (new 162 s organic gameplay video take + 15 Y8 images + packaging + smokes + portable EXE) → SHIP PASS v5.51 mode=full (docs/RELEASE_v5.51.json).

## Prior release: v5.42 (2026-11-01)

Prior verified release: **v5.30**. Version arithmetic: **5.30 + 12 x 0.01 = 5.42**
(Desktop **5.42.0**; the 5.41 stamp folded in unshipped). Checklist: `docs/v542_release_checklist.md`.
Scope: Y8 ads fully integrated, **NP zip only** (itch and the EXE carry no ad code); enemy fire heat
by wave and within each sector (3x by the quota), flight on the same curve, shield odds from
mid-sector at 2x, introduction density at 75%; NP-only ads rolled into the playbooks. Full ship.

- [x] Y8 docs + SDK 2.18.0 read; breaks end on `adBreakDone`; `catty-y8-ads.js` NP-only, enforced end to end.
- [x] `CATTY_FIELD` heat curves wired into every gun, flight, drop and introduction; retuned after a wave-40 measurement.
- [x] Logic + release tests; NP fixture and wave-40 smokes; stamps; docs; playbooks.
- [x] Full ship (new 162 s take), then `-Resume` after fixing the ship's EXE ad check → `SHIP PASS v5.42 mode=resume` (`docs/RELEASE_v5.42.json`).

## Prior release: v5.30 (2026-11-01)

Prior verified release: **v5.29**. Version arithmetic: **5.29 + 1 x 0.01 = 5.30**
(Desktop **5.30.0**). Checklist: `docs/v530_release_checklist.md`. Scope: **keys only** —
22 Y8 achievement unlock keys in `live/catty-y8-ids.js` + version stamp. Gameplay
identical to v5.29. Ship: **`-FastBalance`** (first production use); media reused from v5.29.

- [x] Paste 22 portal keys; release test 20-hex unique; np-sdk-fixture sends keys.
- [x] Stamp 5.30 / 5.30.0; `BATCH_NOTE_v5.30.md` + HANDOFF + Y8 STEPS + ROADMAP.
- [x] `ship_detached.ps1 -FastBalance` → `SHIP PASS v5.30` (`mediaReusedFrom: "5.29"`; `docs/RELEASE_v5.30.json`).

## Prior release: v5.29 (2026-11-01)

Prior verified release: **v5.28**. Version arithmetic: **5.28 + 1 x 0.01 = 5.29**
(Desktop **5.29.0**). Checklist: `docs/v529_release_checklist.md`. Scope: dual
desktop+mobile — additive touch chrome + safe-area; full capture then showcase recapture.

- [x] Mobile audit; additive touch bar; safe-area; gesture harden; stamps; logic/offline.
- [x] Full ship + boss-forward media recapture; `SHIP PASS v5.29` (`docs/RELEASE_v5.29.json`).

## Prior release: v5.28 (2026-10-31)

Prior verified release: **v5.27**. Version arithmetic: **5.27 + 1 x 0.01 = 5.28**
(Desktop **5.28.0**). Checklist: `docs/v528_release_checklist.md`. Scope: enemies harder
only — boss/miniboss `(base×10)×1.1^N` (N=wave 1-based); enemy-count gate ×10; air/ground/
navy/milk base HP ×4; shot lethality ×2 main-ship only; option hull table ×2; capture
invuln; tests; one folded `ship_release`.

- [x] Boss/miniboss HP formulas + airTargetsToDefeat 200/+50; airBudget/ground/navy/milk ×4.
- [x] Main-ship shot dmg ×2; option hull `[32…104]`; smoke 32→38 after collectArmor.
- [x] Pass `test_catty_logic.mjs`, `test_release.mjs`, `vendor_offline.py --check`.
- [x] Sequential ship: 162s gameplay video, 15 images, four checked ZIPs, probed portable EXE, `SHIP PASS v5.28` (`docs/RELEASE_v5.28.json`).

## Prior release: v5.27

Prior verified release: **v5.26**. Version arithmetic: **5.26 + 1 x 0.01 = 5.27**
(Desktop **5.27.0**). Checklist: `docs/v527_release_checklist.md`. Scope: growing-gap
score extends + 2 starting extras; raised Option base hull; option hull + Defense `D`
hardening tiers 1–8 with distinct HUD glyph; tests; docs; one folded `ship_release`.

- [x] Lives curve `30k → 80k → 150k → 240k → 350k…`; stock lives 3 (2 extras).
- [x] Option base HP 10 → 16; Defense `D0..D8` hull/resist tables; HUD `W/H/O/D/S/F`.
- [x] Pass `test_catty_logic.mjs`, `test_release.mjs`, `vendor_offline.py --check`.
- [x] Sequential ship: 162s gameplay video, 15 images, four checked ZIPs, probed portable EXE, `SHIP PASS v5.27` (`docs/RELEASE_v5.27.json`).

## Prior release: v5.26

Prior verified release: **v4.86**. Version arithmetic: **4.86 + 40 x 0.01 = 5.26**
(Desktop **5.26.0**), matching the forty enumerated deliverables in
`BATCH_NOTE_v5.26.md`. Receipt: `docs/RELEASE_v5.26.json`.

- [x] Wire Wingcat Options (`live/catty-options.js`) into scene lifecycle: script load, preload art/SFX, boot/tick, `'O'` drops, `[C]` formations, escort intercept before `loseLife`, `W/H/O/S/F` HUD.
- [x] Expand BGM 8x (`5 -> 40`) with 4/4 streaming URLs (promo) and `.ogg`/`.opus` twins.
- [x] Expand achievements `15 -> 22` with explicit Easy/Medium/Hard (7/9/6) for Y8.
- [x] Pass `test_catty_logic.mjs`, `test_release.mjs`, `vendor_offline.py --check`, muted Electron smoke.
- [x] Sequential ship: 162s gameplay video, 15 images, four checked ZIPs, probed portable EXE, `SHIP PASS v5.26` (`docs/RELEASE_v5.26.json`).

## Prior release: v4.86

Prior verified release: **v4.56**. Version arithmetic: **4.56 + 30 x 0.01 = 4.86**
(Desktop **4.86.0**), matching the thirty enumerated deliverables in
`BATCH_NOTE_v4.86.md`. Final hashes and runtime probe verdicts are recorded in
`docs/RELEASE_v4.86.json`.

- [x] Fix upper-left HUD vertical separation and restore smooth non-clipping rotation on all four upper-right `W/H/S/F` vector indicators.
- [x] Expand achievements 5X (`3 -> 15`) with dual-resolution icons (`256x256` in `Achievement Icons/`, preserving Grok's three untouched, plus `64x64` runtime PNGs), `[A]` modal polish (`#catty-ach-x` red `X` + `Close (Esc)` + `[A]` toggle), and test-key `disqualify()`.
- [x] Overhaul regular wave bosses (keeping Wave 50 Dog-Ship intact) across 8 hulls, 6 2D motion curves, 6 real-world mouse species (`docs/MOUSE_SPECIES_v4.86.md`), cold-launch opening discharges, `(a)`/`(b)` subdividing missiles, Wave 24+ milk-hauler subdividing ramp, and destructible `s.ordnance` interception with `catty-ordnance` popups and 4-tier `catty-missile-blasts` explosions.
- [x] Build dual 8-style cycling Shot (`'T'`) and Missile (`'G'`) capsules (`live/catty-weapons.js`) with distinct synchronized color/bezel/glyph states, multi-domain missile targeting, rock-paper-scissors target-class matchups, 20 mastered `.ogg` + `.opus` 48 kHz arcade SFX cues, and sibling `polyasset v1.32.0` (`polyasset/shmup.py`).
- [x] Record fresh continuous 162-second NP gameplay videos (`Catty_Gameplay v4.86`), 15 fresh Y8 screenshots/promos, 4 checked additive ZIPs (`catblaster-v4_86*`), and offline-probed `ItsTimeToGetCatty-v4.86.0-win64.exe`.

## Prior release: v4.56

Douglas's latest steering keeps natural terrestrial land as the priority and
asks for a stricter Y8 NP release, with late-1990s arcade-shooter quality as
the target. v4.56 folds in the unreleased v4.40 and adds sixteen distinct
improvements, enumerated in its batch note: 4.40 + 16 x 0.01 = 4.56
(4.10 + 46 x 0.01 overall). Do not infer equivalent commercial-studio quality
from this version number; judge the actual footage and runtime receipts.

- [x] Recover exact predecessor state and critic findings; preserve drafts.
- [x] Read project code, documentation, release tools and playbook corpus.
- [x] Improve natural land, water, crossings and the visible wrap.
- [x] Improve combat legibility, precision controls, pacing and boss feedback.
- [x] Verify NP controls, focus/audio and SDK failure behavior; live portal checks remain below.
- [x] Record new continuous 162-second gameplay and fresh screenshots.
- [x] Ship four checked ZIPs and a probed Windows portable EXE.
- [x] Inspect final media and receipts; close release with actual evidence.

## Continuing constraints

Keep all earlier shipped versions and the old videos. Keep the music system,
106-sector roster, ground/sea jobs, original assets, hull/bells/milk-run rules,
Arcade and Boss Attack. Normal builds retain streaming links; NP hides them
and disables test controls. Ads originate only in player-selected breaks.
The issued Y8 IDs remain in `live/catty-y8-ids.js`; achievement keys require
the real portal-issued values. A blocked SDK must never prevent guest play.

## Remaining vision

Continue judging coherent terrain, fair readable threats and authored stage
rhythm by playing, not by roster counts. Online Y8 login, real ad inventory,
achievement keys, portal approval and iframe behavior require verification on
Y8 after upload. This session prepares the release locally. The UE5 payload
is an existing rules subsystem, not a native version of the entire game.

## Release job checkpoint

Detached owner: tools/ship_release.py, launched by tools/ship_detached.ps1.
Status: tools/_perf/SHIP_STATUS.txt; verdict: docs/RELEASE_v*.json for the
version being shipped. The pipeline runs video (or a documented media reuse),
exact ZIP checks, Electron smokes and both packaged EXE probes in sequence,
with child deadlines and a five-second heartbeat. A PID is not completion:
only SHIP PASS plus the verified receipt establishes this release. All job
and capture directories use ASCII names.

### Ship modes (`tools/ship_release.py` / `tools/ship_detached.ps1`)

| Mode | Command | When |
|---|---|---|
| **full** (default) | `powershell -File tools/ship_detached.ps1` | Normal ship — fresh 162 s capture + 15 Y8 images. |
| **resume** | `… -Resume` | Continue after a partial ship; reuse TAKE-OK / existing packages / EXE. |
| **fast-balance** | `… -FastBalance` | **Scalar-only balance patches** (HP, quotas, shot dmg, option hull tables). Skips capture; copy/renames the newest prior complete media set (2 MP4 + 15 JPG) to the current stamp (KEEP-FOREVER: never overwrites existing targets). Still runs tests, smokes, package, zip smokes, EXE, probes, receipt. Receipt records `mode: fast-balance` and `mediaReusedFrom`. Refuses if no prior media set exists. |
| **dry-run** | `… -DryRun` (optionally with `-FastBalance` / `-Resume`) | Print the resolved plan; write **no** artifacts or receipt. |

**Use fast-balance when:** only numeric balance scalars changed and glass/audio/HUD/art are identical to the prior release.

**Do NOT use fast-balance when:** any visual, audio, HUD glyph, splash/credits, atlas, or capture-visible behaviour changed — take a fresh 162 s organic video instead.

**Status:** available as of post-v5.28 tooling, **intentionally not yet in regular use**. Prefer full capture ships until Douglas says otherwise. Verify with:

```text
powershell -File tools/ship_detached.ps1 -FastBalance -DryRun
python -u tools/ship_release.py --fast-balance --dry-run
```

Completed 2026-10-31: `SHIP PASS v4.56`; four checked ZIPs, two fully decoded
162-second videos, fifteen fresh images and the portable EXE are hashed in
the verified receipt. The exact NP ZIP passed both blocked-SDK guest play
and mocked skipped/shown ads through its actual scene and input handlers.
Both packaged Windows forms booted offline with decoded audio and fonts.
The first portable probe's exception came from this managed host's C: TEMP
ACL; the unchanged executable passed with isolated workspace extraction.
See `docs/recovery/v456-portable-exception.md` for evidence and the harness
correction. No build, capture or release watcher remains running.

Known inherited native debt: the frozen UE5 C kernel still has the older
8-biome modulus while the current client kernel uses 12; this web/desktop
polish does not rebuild or claim parity for that historical migration payload.


Related extra: · `POLYASSET_PLAYBOOK` (polyasset — extra file formats in the itch HTML zip)
