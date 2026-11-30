# Cat Blaster / It's Time To Get Catty — v3.02 boss crash (2026-10-30)

**Prior:** 3.01 → **3.02** (1 change). Do not upload the v3.01 zips.

1. **The boss no longer dies before it arrives.** What was wrong before: the boss was created above the screen with its body still on. Arcade physics snaps an enabled body that sits above the world back to the top edge, so an invisible hull waited there. Ram it and `loseLife` destroyed the boss. When the air quota was later met, `spawnBoss` called `setTexture` on that dead image. Phaser reads `scene.sys` inside `setTexture`, the scene was already gone, and play stopped. The body now stays off until the warning finishes, and a ram does not destroy the boss or the player. If the image is already gone, the spawn builds a new one.

The desktop `screen.orientation.lock()` rejection is caught. Chrome's `powerPreference` notice, and the portal's `monetization`, `xr`, and `allowfullscreen` lines, come from the browser and the embed. They are not this game.

## Video
Not recut. The organic take is still `Catty_Gameplay v2.99 - Y8 1280 x 720.mp4` and `Catty_Gameplay v2.99 - Y8 960 x 720.mp4`. The v2.84 files stay.

## Ship
Superseded by v3.12. Do not upload these zips.
`catblaster-v3_02-itch.zip` / `-NP-itch.zip` / `_FULL.zip` / `_ARCHIVE_FULL.zip` · `live/` = v3.02
Ids unchanged in `live/catty-y8-ids.js`.
