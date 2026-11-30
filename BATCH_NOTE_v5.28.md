# It's Time To Get Catty! v5.28 — Harder enemies; option hull ×2

2026-10-31. Prior verified release here: **5.27**. Version arithmetic:
**5.27 + 1 × 0.01 = 5.28**. Desktop: **5.28.0**.

All earlier builds, gameplay videos, screenshots, batch notes, Y8 step files
and every prior achievement icon remain untouched (KEEP-FOREVER). Final artifact
hashes and runtime probe verdicts for this build are recorded in
`docs/RELEASE_v5.28.json` once `tools/ship_release.py` reports `SHIP PASS v5.28`.

Checklist: `docs/v528_release_checklist.md` (Project store copy:
`docs/catty-release-checklist.md`).

## Enumerated deliverables (5.27 + 1 × 0.01 = 5.28)

1. **N convention locked**: wave index **1-based** (`this.wave` boots at 1).
   Boss/miniboss already keyed off `this.wave`. First boss uses `1.1^1`.
2. Boss HP: `⌊(50×10) × 1.1^N⌋` via `CATTY_KERNEL.boss_hp(wave)` (was flat 50 with
   late-wave `/3` quirk replaced by mandated formula).
3. Miniboss HP: `⌊(6×10) × 1.1^N⌋` via `CATTY_KERNEL.miniboss_hp(wave)`.
4. Level enemy-count gate ×10: `airTargetsToDefeat` **20→200**, per-wave bump **+5→+50**.
5. Base air HP ×4 in `CATTY_FIELD.airBudget` (low 1→4, mid 2→8, elite/heavy ×4 on
   prior base; `quarterMini` wave curve untouched for score path).
6. Base ground tier HP ×4 in `main.js` groundTargetTiers (20/20/60/100); decoy 2→8.
7. Navy hull HP ×4 in `CATTY_MARCHES` navy table; milk HP ×4 (`milkHp = quarterMini.hp × 4`).
8. Enemy shot lethality ×2 to **main ship only** (`loseLife` `isEnemyShot ? 2 : 1`);
   ram/boss body stay ×1. Options exempt.
9. Option hull table ×2: **`[32,38,44,52,60,70,80,92,104]`** (was 16…52);
   resist % unchanged. Smoke assert hull **32→38** after one `collectArmor`.
10. Achievements: **no silent retune**. Couplings are wave/count based
    (`wave8`, `untouchable` wave≥9, `groundCrew` ≥10, `milkConvoy` streak≥5) —
    not wired to `airTargetsToDefeat`. Harder quotas slow wave progress →
    wave-gated achievements take longer organically; left as-is.
11. Capture: `record_y8_take.mjs` sets `scene.invulnerable = true` so the 162s
    organic take completes under harder balance (existing flag; balance untouched).
12. Module VERSION stamps → **5.28**; desktop `package.json` → **5.28.0**.
13. Tests/smoke/offline green for 5.28 hulls, boss_hp, airBudget×4.
14. Ship tooling targets `catblaster-v5_28*`, `_capture_v528_final`, EXE `5.28.0`.
15. Fresh 162s NP video + 15 Y8 images + four ZIPs + portable EXE + receipt.

## Fast-path assessment (post-ship tooling)

v5.28 itself shipped as a **full** capture. After SHIP PASS, `--fast-balance`
was added to `tools/ship_release.py` / `tools/ship_detached.ps1` for future
scalar-only balance patches: reuse prior media, skip 162 s capture, still run
all validation; receipt records `mode` + `mediaReusedFrom`. Available but
**intentionally not yet in regular use** — prefer full capture unless Douglas
approves a fast-balance ship. Dry-run: `… -FastBalance -DryRun`.

## Achievement ↔ enemy-count report

| Achievement | Gate | Coupled to airTargetsToDefeat? |
|---|---|---|
| wave8 / untouchable | `s.wave >= 8/9` | Indirect only (quota slows waves) |
| firstSortie / groundCrew | kill counters | No |
| milkConvoy | streak ≥5 | No |
| bossRush | bosses ≥5 in Boss Attack | No (boss HP ↑ only) |

No achievement thresholds were retuned.
