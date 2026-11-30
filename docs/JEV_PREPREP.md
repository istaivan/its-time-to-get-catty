# JEV PREPREP — Rosebud Cat Blaster 2025-06-27

*2026-09-19 18:47 · 5 files, 2,293 lines under the web root · model claude-sonnet-5 · cap $5.00 a sweep · ZERO spent (this is analysis)*

A slice is one function, one bounded question, one JSON answer, one additive file with a deterministic
twin. Ranked by how decision-shaped the code is (branches, listed options, rolls). The PROMPT under each
is the form polyjev will put to Jev at sweep time; STATE and OPTIONS are filled from the running game then.

## The slices

### 1. `decide:CatTheater.pickAirTier` — score 5.55 · worst $0.0122

- **where:** `live/CatTheater.js` line 25, `pickAirTier` · 3 branches, 0 listed options, 1 rolls
- **why Jev:** the code decides for a non-player and a policy could weigh more than it does
- **the ask:** Given this state, which of the listed options should this actor take, and why in one sentence?
- **answer shape:** `{"choice": "<one of the option ids>", "confidence": 0.0, "reason": "<one sentence>"}`
- **prompt:** ~439 tokens in, 400 out max

<details><summary>the code as Jev would see it</summary>

```js

  function pickAirTier(wave) {
    // unlock mid at wave 3, elite birds at 5, heavy at 8
    const w = wave >>> 0;
    const roll = Math.random();
    if (w >= 8 && roll < 0.12) return 'heavy';
    if (w >= 5 && roll < 0.22) return 'elite';
    if (w >= 3 && roll < 0.40) return 'mid';
    return 'low';
  }
```

</details>

## Learnings for polyjev (recursive — read back before the next game)

- 1 candidate places across 5 files: decide 1
- 1 decisions are ROLLED (rng inside) — the cheapest, safest slices: Jev replaces a coin, the coin stays as the fallback. First candidates: decide:CatTheater.pickAirTier
- worst case per question at claude-sonnet-5: $0.0122–$0.0122; a $5 sweep buys 410+ questions of the dearest shape
