# It's Time To Get Catty! — v5.29 Live Release March Checklist

> [!IMPORTANT]
> **Version Arithmetic**: Prior shipped baseline `v5.28` + `1 × 0.01` = **`v5.29`** (Desktop: **`5.29.0`**).
> **Additive & KEEP-FOREVER**: All `v5.28` and earlier `.zip`, `.exe`, `.mp4`, `.jpg`, batch notes, and achievement icons remain untouched. Zero commercial video game titles appear on the glass.
> **Scope (Douglas)**: Make the build fully compatible with **both desktop and mobile** — not a mobile-only build.
> - **Desktop (must not regress)**: keyboard/mouse, Electron EXE, itch HTML5, NP/Y8 portal — controls, HUD, layout, and behaviour stay **exactly as v5.28**.
> - **Mobile (Android + iOS)**: support is **additive** — touch UI shows only on touch / coarse-pointer devices (or stays unobtrusive on desktop). No change to desktop layout, HUD geometry, or keyboard map.
> - No gameplay / balance / art changes beyond what mobile support requires (on-screen buttons for keyboard-only actions are in scope).
> **Ship**: Full 162 s capture (UX change — **not** `--fast-balance`). Desktop portable EXE still ships in the same release.
> **Checklist discipline** (Douglas 2026-11-01): Verbose Gemini staged format; **per-item detail** (Already OK vs Changing, file/function, how verified); kept current on **every** milestone; Project-store copy re-synced each stage; posted to parent as soon as written.

---

## Stage 0 — Dual-platform non-regression gates (`PENDING` — enforced through ship)

- [ ] **0.1 Desktop controls unchanged**  
  **Already OK / baseline**: `live/main.js` `cattyCommandList()` + `CATTY_TEST_KEYS`; `live/catty-arcade.js` P/V/Shift; `live/catty-options.js` C formation; `live/catty-achievements.js` A gallery.  
  **Change**: none to bindings. Touch chrome must not steal keyboard focus or remap keys.  
  **Status**: Keyboard paths untouched; chrome only mounts when `CATTY_TOUCH.device`. Mobile smoke desktop profile: chrome absent.  
  **Verify**: Electron smokes inside `ship_release` (Stage 4).

- [ ] **0.2 Desktop HUD / layout unchanged**  
  **Already OK**: arcade indicators at x=`548..738` (`catty-arcade.js` `boot`); hull/lives/score positions in `main.js` `addText`.  
  **Change**: touch bar additive at canvas bottom; song Y / player yMax nudge **only when** device/chrome. Desktop songY stays `H-30` (smoke `songDesktop`).  
  **Verify**: smoke `hudSeparation` / `indicatorsRotate` in ship; mobile smoke `hudIndicatorsUntouched`.

- [ ] **0.3 Electron smokes non-regression**  
  **Already OK**: `tools/smoke_catty_electron.js` + `ship_release.py` stages.  
  **Change**: none required to pass criteria; mobile smoke is **additional**.  
  **Verify**: all five still PASS inside `ship_release` for v5.29.

- [ ] **0.4 Desktop portable EXE still ships**  
  **Already OK**: `electron-builder` pattern from v5.28.  
  **Change**: stamp → `ItsTimeToGetCatty-v5.29.0-win64.exe`.  
  **Verify**: receipt lists portable EXE; probes PASS.

---

## Stage 1 — Deep mobile audit (`COMPLETE` — 2026-11-01)

### 1.A Already OK — do not rewrite

| Area | Evidence | Verdict |
|------|----------|---------|
| Viewport / no zoom | `live/index.html` meta (+ now `viewport-fit=cover`) | OK |
| Touch CSS | `touch-action:none`; overscroll none; no user-select; `#renderDiv` `100dvh` | OK |
| Canvas scale | Phaser `Scale.FIT` + `CENTER_BOTH`, 800×600 | OK |
| Orientation | soft lock wrapped | OK |
| Core touch combat | drag / hold / 2nd finger / tap Enter; mouse ignored for enable | OK |
| Attract / audio / BGM Safari / SFX / backgrounding / achievements / Y8 | unchanged from v5.28 paths | OK |

### 1.B Gaps → closed in Stage 2

| Action | Desktop key | Touch path now |
|--------|-------------|----------------|
| Pause / Mute / Music / Form / Help / End / Ach / Focus | P / V / M / C / ? / Esc / A / Shift | Chrome II / AUD / BGM / FORM / ? / END / ACH / FOC |

### 1.C Polish
- [x] **1.C.1** Audit recorded.  
- [x] **1.C.2** Safe-area (`viewport-fit=cover` + inset padding).  
- [x] **1.C.3** `touchstart` preventDefault.  
- [x] **1.C.4** Portrait letterbox OK; no forced landscape lock.

---

## Stage 2 — Implement additive mobile chrome (`COMPLETE` — 2026-11-01)

- [x] **2.1 Touch action bar**  
  **Already OK**: combat touch from v5.28.  
  **Changed**: `live/catty-touch.js` `mountChrome` (8 buttons); `live/catty-arcade.js` `boot` wires handlers; `main.js` / `catty-options.js` consume `focusHeld`.  
  **Verified**: `smoke_catty_mobile.js` → `chromeMounted` (touch) + `chromeAbsentDesktop`.

- [x] **2.2 Safe-area + viewport-fit**  
  **Changed**: `live/index.html` meta + `#renderDiv` padding.  
  **Verified**: smoke `viewportFit` + `safeAreaPad`.

- [x] **2.3 Touch gesture harden**  
  **Changed**: non-passive `touchstart` / `gesturechange` in `catty-touch.js`.  
  **Verified**: smoke `touchCss` + `touchPointerEnable`.

- [x] **2.4 In-game Achievements**  
  **Changed**: chrome ACH → `CATTY_ACHIEVEMENTS.showGallery(scene)`.  
  **Verified**: smoke `achInGame` / `achClosed`.

- [x] **2.5 Version stamps**  
  **Changed**: `CATTY_VERSION` + live module `VERSION`s + `package.json` 5.29.0 + ship tools (`tools/_stamp_v529.py`). Arcade/touch/index already 5.29.  
  **Verified**: `test_catty_logic.mjs` ALL PASS; `test_release.mjs` RELEASE LOGIC PASS v5.29; `vendor_offline.py --check` OFFLINE OK.

- [x] **2.6 Touch-only layout polish**  
  **Changed**: GameScene song Y `H-48` when `CATTY_TOUCH.device`; player yMax `548` when chrome mounted; options fire uses `down`/`fingers`.  
  **Verified**: smoke `songAboveBar` + `songDesktop` (570).

---

## Stage 3 — Verify (`IN PROGRESS`)

- [x] **3.1 Logic / offline** — ALL PASS / RELEASE LOGIC PASS v5.29 / OFFLINE OK (2026-11-01).

- [x] **3.2 Mobile-emulation smoke** — `tools/smoke_catty_mobile.js` → **MOBILE SMOKE PASS** (touch + desktop profiles; 0 errors).

- [ ] **3.3 Desktop non-regression** — full `ship_release` Electron smokes + desktop probes with version **5.29**.

- [x] **3.4 Douglas device test plan** — written in `HANDOFF_v5.29.md` §4 and `BATCH_NOTE_v5.29.md`.

---

## Stage 4 — Docs & full ship (`IN PROGRESS`)

- [x] **4.1** Docs: `BATCH_NOTE_v5.29.md`, `HANDOFF_v5.29.md`, `Y8 SDK STEPS - It's Time To Get Catty v5.29.txt`, `ROADMAP.md` current work; store checklist + current-state re-synced this milestone.
- [x] **4.2** Full ship **`SHIP PASS v5.29`**, then showcase media recapture + **`SHIP PASS v5.29 mode=resume`**; receipt `docs/RELEASE_v5.29.json` (`state: verified`, completed 2026-11-01T05:18:30-0800).

---

## Old → New (quick reference)

| Surface | Was (v5.28) | Now (v5.29) |
|---------|-------------|-------------|
| Platforms | Desktop-first; partial touch combat | **Desktop unchanged** + **full mobile** additive chrome |
| Pause/Mute/Music/Form/Help/End/Ach/Focus on phone | Keyboard only | On-screen touch bar (touch devices only) |
| Safe-area | None | `viewport-fit=cover` + inset padding |
| Desktop EXE | 5.28.0 | **5.29.0** (still ships) |
| Ship mode | Full | **Full** (not fast-balance) — launching |

---

## Blockers / open questions
- None. Real-device matrix is Douglas's (plan written). Local mp3 twin for Safari offline left unmeasured — CDN path unchanged unless device fails.

---

## Milestone log
- **2026-11-01 (Stage 1)** — Deep mobile audit; verbose Gemini checklist first posted; store sync.
- **2026-11-01 (Stage 2 code)** — Touch chrome + safe-area + gesture harden + Ach; checklist + store re-sync; parent notified.
- **2026-11-01 (Douglas)** — Reiterated: verbose Gemini per-item Already-OK/Changing/file/verify; re-sync store + post parent every milestone.
- **2026-11-01 (Stage 2 complete + 3.1/3.2)** — Layout polish; `smoke_catty_mobile.js` PASS; stamps 5.29; logic/release/offline green; docs written; checklist re-synced; full ship launching.
- **2026-11-01 (SHIP PASS full)** — First full ship completed (organic early-wave take). Desktop EXE + zips verified.
- **2026-11-01 (media recapture)** — Let first ship finish (capture already done). Replaced both MP4s with continuous 162 s late-wave showcase (start wave **22**, boss ~10.5–85 s, post-boss wave 23 ~equal time). Capture-harness only (HP cap for timing; no gameplay/balance edits). Regenerated 15 JPGs; `--resume` → **SHIP PASS v5.29 mode=resume**. Zips unchanged (MP4s not bundled). Achievement catalogue JSON exported to store.
