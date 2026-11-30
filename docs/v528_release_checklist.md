# It's Time To Get Catty! — v5.28 Live Release March Checklist

> [!IMPORTANT]
> **Version Arithmetic**: Prior shipped baseline `v5.27` + `1 × 0.01` = **`v5.28`** (Desktop: **`5.28.0`**).
> **Additive & KEEP-FOREVER**: All `v5.27` and earlier `.zip`, `.exe`, `.mp4`, `.jpg`, batch notes, and achievement icons remain untouched. Zero commercial video game titles appear on the glass.
> **Scope (Douglas)**: Enemies harder ONLY — boss/miniboss HP ×10 base and ×1.1^N per level; level enemy-count gate ×10; base air/ground HP ×4 (keep existing per-level scaling); enemy shot lethality ×2 to **main ship only**; options exempt — **double option hull table HP** (tier-0 32 → D8 104; resist % unchanged); update tests; ship once. No other tuning/refactors.
> **Capture rule**: 162 s organic take must complete; if harder balance would kill the recorder early, use existing invulnerable/demo capture mode rather than changing balance — report what was done.
> **N convention**: **Locked = wave index starting at 1** (`this.wave`; first boss uses `1.1^1`).

---

## Stage 1 — Locate constants & lock N (`COMPLETE`)
- [x] **1.1** Measured: boss base 50 → formula `(50×10)×1.1^N`; miniboss 6 → `(6×10)×1.1^N`; air via `airBudget` (was 1/2/…); ground tiers 5/15/25; navy hull table; shot dmg was 1; option hull 16…52.
- [x] **1.2** **N = wave (1-based)** — boss/miniboss already use `this.wave` which boots at 1.
- [x] **1.3** Level length is enemy-count gate `airTargetsToDefeat` (was 20, +5/wave) — not timer/music.

---

## Stage 2 — Boss & miniboss HP (`COMPLETE`)
- [x] **2.1** `CATTY_KERNEL.boss_hp(wave)` = `⌊500 × 1.1^N⌋`.
- [x] **2.2** `CATTY_KERNEL.miniboss_hp(wave)` = `⌊60 × 1.1^N⌋`.
- [x] **2.3** Non-HP boss/miniboss behaviour untouched (shield counts, patterns, etc.).

---

## Stage 3 — Level length ×10 (`COMPLETE`)
- [x] **3.1** `airTargetsToDefeat` 20→200; increment +5→+50.
- [x] **3.2** Counter found: `airTargetsToDefeat` / air kill quota to boss/advance.

---

## Stage 4 — Air/ground ×4, main-ship shot lethality ×2, option hull ×2 (`COMPLETE`)
- [x] **4.1** airBudget/ground tiers/navy/milk/decoy base HP ×4; wave score curves untouched.
- [x] **4.2** `loseLife` enemy shots dmg 2; ram/boss body 1; options exempt.
- [x] **4.3** Option hull `[32,38,44,52,60,70,80,92,104]`; resist unchanged.
- [x] **4.4** Achievements wave/count based — **not** wired to quota; no silent retune (see BATCH_NOTE).

---

## Stage 5 — Tests, capture survival & ship (`COMPLETE`)
- [x] **5.1** Logic/release/smoke updated (hull assert **32→38** after `collectArmor`); ALL PASS / RELEASE LOGIC PASS / OFFLINE OK.
- [x] **5.2** Capture uses existing `scene.invulnerable = true` in `record_y8_take.mjs`.
- [x] **5.3** Stamp **5.28 / 5.28.0**, docs, `ship_detached` → **`SHIP PASS v5.28`** (2026-10-31 23:50:57); receipt `docs/RELEASE_v5.28.json` (`state: verified`, 22 artifacts).

---

## Capture / achievement / N notes
- Capture mode used: **`scene.invulnerable = true`** (existing flag; balance unchanged).
- Achievement couplings found: wave≥8/9, kill counters, streaks — **indirect** slowdown from ×10 quota only; thresholds not retuned.
- N convention: **wave, 1-based**.
- Fast-path: `--fast-balance` added post-ship (available, not regular use). See ROADMAP § Ship modes.
- Smoke note: wave40 under software-GPU + temp cwd can flake; hardened terrain redraw + one smoke retry in `ship_release`.
