# HANDOFF — It's Time To Get Catty! v5.28 (Desktop 5.28.0)

## 1. Release Summary & Arithmetic
- **Prior Verified Release**: `v5.27` (`5.27.0`)
- **Current Release Target**: **`v5.28`** (Desktop **`5.28.0`**), house arithmetic `5.27 + 1 × 0.01 = 5.28`.
- **Checklist**: `docs/v528_release_checklist.md` (store: `docs/catty-release-checklist.md`).
- **Additive / KEEP-FOREVER**: Every prior `.zip`, `.exe`, `.mp4`, `.jpg`, `BATCH_NOTE_v*.md`, `Y8 SDK STEPS *.txt`, and achievement icons remain untouched.

## 2. What landed in `v5.28`

### A. Enemy hardness
- Boss/miniboss: `(base×10)×1.1^N` with **N = wave (1-based)**.
- Level length: `airTargetsToDefeat` ×10 (200 / +50).
- Base air/ground/navy/milk HP ×4; per-wave score curves untouched.
- Enemy shots ×2 damage to **main ship only**; options exempt.

### B. Option hull ×2
- Table **32→104** (D0…D8); resist % unchanged.
- Tests/smoke expect **32→38** after one Defense pickup.

### C. Capture survival
- `record_y8_take.mjs` enables existing `scene.invulnerable = true` for the 162s take.

## 3. Verification already measured locally
- `node tools/test_catty_logic.mjs` → ALL PASS
- `node tools/test_release.mjs` → RELEASE LOGIC PASS v5.28
- `python tools/vendor_offline.py --check` → OFFLINE OK
- Sequential `tools/ship_release.py` → `docs/RELEASE_v5.28.json` (`SHIP PASS v5.28`) when complete

## 4. Remaining external step (Post-Local Ship)
Upload `catblaster-v5_28-NP-itch.zip`, `Catty_Gameplay v5.28 - Y8 1280 x 720.mp4`, the 15 `Catty_v5.28_*` screenshots/promos to Y8 Developer Studio following `Y8 SDK STEPS - It's Time To Get Catty v5.28.txt`. Do not invent portal `achievementKey` strings.

## 5. How to ship / resume / fast-balance
```text
powershell -File tools/ship_detached.ps1
# resume packaged media if already built:
powershell -File tools/ship_detached.ps1 -Resume
# scalar-only balance (available, not yet regular use) — dry-run first:
powershell -File tools/ship_detached.ps1 -FastBalance -DryRun
powershell -File tools/ship_detached.ps1 -FastBalance
```

`--fast-balance` skips the 162 s capture and reuses the newest prior complete
media set (2 MP4 + 15 JPG), then still runs every validation step. Receipt
records `mode: fast-balance` and `mediaReusedFrom`. Use only for scalar-only
balance patches; never when visuals/audio/HUD changed. See ROADMAP § Ship modes.
