# It's Time To Get Catty! v5.29 — Dual desktop + mobile (additive touch chrome)

2026-11-01. Prior verified release here: **5.28**. Version arithmetic:
**5.28 + 1 × 0.01 = 5.29**. Desktop: **5.29.0**.

All earlier builds, gameplay videos, screenshots, batch notes, Y8 step files
and every prior achievement icon remain untouched (KEEP-FOREVER). Final artifact
hashes and runtime probe verdicts for this build are recorded in
`docs/RELEASE_v5.29.json` once `tools/ship_release.py` reports `SHIP PASS v5.29`.

Checklist: `docs/v529_release_checklist.md` (Project store copies:
`docs/catty-release-checklist.md` + `docs/v529_release_checklist.md`). Verbose
Gemini staged format; re-synced to the store at every milestone.

## Scope (Douglas)

Make the build fully compatible with **both desktop and mobile** — not a
mobile-only build.

- **Desktop**: keyboard/mouse, Electron EXE, itch HTML5, NP/Y8 — controls, HUD,
  layout, and behaviour stay **exactly as v5.28** (non-regression).
- **Mobile (Android + iOS)**: **additive** touch UI only when
  `CATTY_TOUCH.device` (touch / coarse pointer). No desktop HUD reflow.
- No gameplay / balance / art changes beyond what mobile support requires.
- Ship: **full** 162 s capture (UX change — **not** `--fast-balance`). Portable
  EXE still ships.

## Enumerated deliverables (5.28 + 1 × 0.01 = 5.29)

1. Deep mobile audit of `live/` (combat touch already OK; keyboard-only gaps listed).
2. Additive touch action bar in `live/catty-touch.js` `mountChrome`: II / AUD /
   BGM / FORM / FOC / ACH / ? / END — wired from `catty-arcade.js` `boot` to
   existing pause/mute/music/formation/gallery/help/endGame handlers.
3. FOC hold → `CATTY_TOUCH.focusHeld`; consumed by `main.js` movement and
   `catty-options.js` `shiftHeld` (Precision Flight).
4. Safe-area: `viewport-fit=cover` + `#renderDiv` `env(safe-area-inset-*)`
   padding in `live/index.html` (0 insets → no desktop layout shift).
5. Gesture harden: non-passive `touchstart` / `gesture*` preventDefault.
6. In-game Achievements via chrome ACH (title chip + A key unchanged).
7. Touch-only polish: song name `H-48` on device; player y-max `548` when chrome
   mounted (desktop stays `H-30` / `570`).
8. Options touch fire/missile aligned with `pollGun` (`down` / `fingers`).
9. `tools/smoke_catty_mobile.js` — touch-forced chrome present; desktop-forced
   chrome absent; viewport-fit / touch CSS / HUD indicators untouched.
10. Module VERSION stamps → **5.29**; desktop `package.json` → **5.29.0**.
11. Logic / release / offline green for 5.29.
12. Ship tooling targets `catblaster-v5_29*`, `_capture_v529_final`, EXE `5.29.0`.
13. Fresh 162s NP video + 15 Y8 images + four ZIPs + portable EXE + receipt.

## Device test plan (Douglas)

Android Chrome + iOS Safari (itch + NP): cold start → tap start → drag/hold/2nd
finger → II / AUD / BGM / FORM / FOC / ACH / ? / END → background/resume →
achievements persist. Desktop EXE: keyboard/HUD identical to v5.28; no touch bar.
