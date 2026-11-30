# Cat Blaster / It's Time To Get Catty — v4.01 Y8 ad focus (2026-10-30)

**Prior:** 4.00 → **4.01**. Do not upload the v4.00 zips.

The cloud layers and the hull row from v4.00 stay. The kernel was not rebuilt. The video was not recut. The Electron exe was not rebuilt.

## What was wrong

An ad iframe blurs the game window. That blur used the same pause as a real focus loss, so the game could resume under the ad or stay on PAUSED after the break. A thrown `showAd` never resumed, so Play or Next could stick. A skipped reward left WATCH AD dead. A score of 0 made the leaderboard reject the whole end-of-run batch. An achievement that is not live yet (503) did the same.

## What this version does

Focus changes are ignored while a break holds the scene. The blur that follows the break is ignored for a short grace, unless the tab is actually hidden. `showAd` is caught when it throws, and the click continues. One Play press requests one break. A skipped reward turns the button back on. A score of 0 is kept on this machine and is not sent. Achievement 503 and 505 do not fail the cloud save.

`catblaster-v4_01-itch.zip` / `-NP-itch.zip` / `_FULL.zip` / `_ARCHIVE_FULL.zip` · `live/` = v4.01
