# Cat Blaster / It's Time To Get Catty — v3.21 ground lift (2026-10-30)

**Prior:** 3.20 → **3.21** (one change: the painted ground keeps the v2.55 lighting, and craft stay at full brightness). Do not upload the v3.20 zips.

The ad-break pause from v3.20 stays. This cut only puts the lighting and the transparency back on the march ground and the craft.

## What was wrong

v2.55 lifted every biome 40% toward white and keyed the opaque art so sprites draw at full brightness. The sequel still multiplies its craft and tints the map with the raw dark biome colors. The march painter stamped the new photographs, washed them with that raw tint, and then cleared the display tint, so the 40% lift never reached the screen. Two of the plates sit near 30% brightness. A missing plate was filled even darker.

## What this version does

After the plate, the wash, and the marks are painted, the finished ground is lifted 40% toward white. The photograph stays visible. A missing plate fills with the biome color and then takes the same lift. Air, ground, the mini-boss, and the boss draw with normal blending, on the keyed art. Title-screen cats still keep their white squares. The in-game cat head stays keyed.

A Chrome probe measured Night Moor at luminance 141 and the darker repeat plate at 159, the keyed air border fully clear, the title cat still opaque, and every spawned craft on normal blending.

The kernel was not rebuilt. The video was not recut. The Electron exe was not rebuilt.

`catblaster-v3_21-itch.zip` / `-NP-itch.zip` / `_FULL.zip` / `_ARCHIVE_FULL.zip` · `live/` = v3.21
