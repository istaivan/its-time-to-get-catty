# Cat Blaster / It's Time To Get Catty — v2.74 the Dog Ship stays visible (2026-10-30)

**Prior:** 2.72 → **2.74** (2 changes). Douglas: "come up with a visual compromise rather than whiting out
the dogship think of something innovative that mitigates visibility (partly)".

1. **Boss bullets bloom from the hull.** What was wrong before: boss bullets grow with the wave (3× scale at
   wave 50), are additive-blended, and all spawn at the boss's centre — dozens overlapped on the hull and
   saturated it to pure white. Now each bullet is born at 45 % size and 20 % alpha and blooms to full size and
   brightness over its first ~180 px of flight (its hitbox scales with it). The hull stays readable; every
   bullet is at full strength by the time it nears the player, so danger visibility is unchanged where it
   matters. Also: the bullets' hue-cycle divisor (`2000 − wave×100`) went negative after wave 20; clamped.
2. **Hit sparks are pooled and budgeted.** What was wrong before: every bullet hit on a boss built a new
   particle system that was never destroyed (a slow leak over a long fight), and a wide-shot volley on a
   shield stacked enough additive sparks to wash the ship out. Now one emitter per spark kind, at most 90
   live sparks (counted by hand — Phaser 3.55's `maxParticles` also counts dead pooled particles and would
   stop emitting forever after the first 90). Verified at wave 50 under continuous fire: 160+ hits, shields
   43 → 17, sparks live ≤ 90, particle-manager count flat.

## Ship
`catblaster-v2_74-itch.zip` / `-NP-itch.zip` / `_FULL.zip` / `_ARCHIVE_FULL.zip` ·
`ItsTimeToGetCatty-v2.74.0-win64.exe` · `live/` = v2.74
