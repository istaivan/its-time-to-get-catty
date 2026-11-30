# Cat Blaster / It's Time To Get Catty — v2.97 convoy drift and the Y8 gameplay video (2026-10-30)

**Prior:** 2.96 → **2.97** (1 change).

1. **Road convoys drift.** What was wrong before: the ground-target update named its sprite `t`, which hid the tick's clock, so `Math.sin(t / 380)` was `NaN` and a convoy never moved sideways. The clock is used now.

No zip and no gameplay video were cut at 2.97. Later changes followed before any upload. The upload is v2.99.
