# Cat Blaster / It's Time To Get Catty — v3.20 Y8 ad pause (2026-10-30)

**Prior:** 3.19 → **3.20** (one change: ad breaks pause the music bed and the game-over clock). Do not upload the v3.19 zips.

The march plates, hulls, and budgets from v3.19 stay. This cut only changes what an ad break does to the running game.

## What was wrong

Play, Next Sector, and Watch Ad already asked for the break from the button, and they paused inside the ad callback. The music bed is an audio element, so pausing the scene and assigning Phaser's sound.mute left the track playing under the ad. That mute assignment also schedules the shot gain at audio time 0, which is already past once the context is running, so the shots stayed audible too. scene.pause only queues, so a break that ends in the same turn can leave the attract frozen. On game over the extra-life button sat on a two-and-a-half-second clock. A rewarded ad runs longer than that, so the clock could leave the game-over screen while the ad was still up.

## What this version does

Inside beforeAd the game pauses the scene immediately, sets the WebAudio mute gain at the context's current time, and pauses the music element. afterAd puts all three back, and so does the catch when the break is skipped or blocked. A blur that arrives during the ad keeps the bed quiet until the window is focused again. The extra-life clock is taken down when that button is pressed, and it is started again only if the life was not granted. Closing the ad early still grants nothing.

The kernel was not rebuilt. The video was not recut. The Electron exe was not rebuilt.

`catblaster-v3_20-itch.zip` / `-NP-itch.zip` / `_FULL.zip` / `_ARCHIVE_FULL.zip` · `live/` = v3.20
