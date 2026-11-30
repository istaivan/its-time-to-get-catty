# HANDOFF — It's Time To Get Catty! v5.27 (Desktop 5.27.0)

## 1. Release Summary & Arithmetic
- **Prior Verified Release**: `v5.26` (`5.26.0`)
- **Current Release Target**: **`v5.27`** (Desktop **`5.27.0`**), house arithmetic `5.26 + 1 × 0.01 = 5.27`.
- **Checklist**: `docs/v527_release_checklist.md` (store: `docs/catty-release-checklist.md`).
- **Additive / KEEP-FOREVER**: Every prior `.zip`, `.exe`, `.mp4`, `.jpg`, `BATCH_NOTE_v*.md`, `Y8 SDK STEPS *.txt`, and achievement icons remain untouched.

## 2. What landed in `v5.27`

### A. Lives curve + 2 starting extras
- Stock lives **3** = active ship + **2** reserves (`CATTY_KERNEL.start_lives`).
- Score extends: **`30k → 80k → 150k → 240k → 350k → …`** (gaps 50k, 70k, 90k, …).
- Flat +20k / flat +30k readings cancelled.

### B. Option hull + Defense hardening (`D`)
- Base option HP **10 → 16**; per-option hull pool distinct from player shields/hull.
- Hardening tiers **1–8** (`optionArmorLevel`); HUD/capsule letter **`D`** (not `A`—gallery key; not `R`—repair).
- Distinct hex-plate rotating glyph; arcade row **`W/H/O/D/S/F`**.
- Tier table: hull 16→52, resist soak 0%→50%.
- Wired through `interceptPlayerHit`, O drops, C formation, test-key `disqualify`, achievements (`tierEight` counts D8), selfChecks.

## 3. Verification already measured locally
- `node tools/test_catty_logic.mjs` → ALL PASS
- `node tools/test_release.mjs` → RELEASE LOGIC PASS v5.27
- `python tools/vendor_offline.py --check` → OFFLINE OK
- Sequential `tools/ship_release.py` → `docs/RELEASE_v5.27.json` (`SHIP PASS v5.27`) when complete

## 4. Remaining external step (Post-Local Ship)
Upload `catblaster-v5_27-NP-itch.zip`, `Catty_Gameplay v5.27 - Y8 1280 x 720.mp4`, the 15 `Catty_v5.27_*` screenshots/promos to Y8 Developer Studio following `Y8 SDK STEPS - It's Time To Get Catty v5.27.txt`. Do not invent portal `achievementKey` strings.

## 5. How to ship / resume
```text
python -u tools/ship_release.py
# or resume packaged media if already built:
python -u tools/ship_release.py --resume
```
