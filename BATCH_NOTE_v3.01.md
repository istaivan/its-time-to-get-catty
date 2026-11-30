# Cat Blaster / It's Time To Get Catty — v3.01 Phaser 4 (2026-10-30)

**Prior:** 2.99 → **3.01** (2 changes). Rapid Fire's F key is in 2.99. No zip was cut at 2.99.

1. **Phaser 4.2.1.** What was wrong before: the page ran the Rosebud copy of Phaser 3.55.2 from May 2021. The current release is 4.2.1. `live/vendor/rosebud/phaser.min.js` is that build. Emitters are created with `this.add.particles(x, y, key, config)` because the 3.55 particle manager is gone. `Geom.Point` is `Math.Vector2`. `roundPixels` stays on, which 3.55 did by default and 4 does not. WebFont Loader stays at 1.6.26. That project ended at 1.6.28 and the faces are already the local `.woff2` files.
2. **Keyboard and touch together.** What was wrong before: the page called preventDefault on the arrows and the space bar before Phaser recorded the key, so those keys never arrived. Enter was not in that list, so Enter started the game and nothing else on the keyboard did. A drag still moved the ship. The page no longer swallows those keys. Phaser captures them itself, after it has read them. A touch screen is told about the arrows as well as the drag, and a keyboard is told about the arrows. Neither turns the other off.

## Video
Not recut. The organic take is still `Catty_Gameplay v2.99 - Y8 1280 x 720.mp4` and `Catty_Gameplay v2.99 - Y8 960 x 720.mp4`. The v2.84 files stay.

## Ship
Superseded by v3.02. Do not upload these zips. The boss crash is fixed there.
`catblaster-v3_01-itch.zip` / `-NP-itch.zip` / `_FULL.zip` / `_ARCHIVE_FULL.zip` · `live/` was v3.01
Ids unchanged in `live/catty-y8-ids.js`.
