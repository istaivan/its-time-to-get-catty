# Cat Blaster / It's Time To Get Catty — v2.84 targets that hold still, one game at every frame rate (2026-10-30)

**Prior:** 2.80 (never shipped on its own) → **2.84** (4 changes). Found while recording the organic Y8 video: the
honest pilot made 3 kills from 68 hits, and live bullets climbed past 500.

1. **Targets are immovable: air craft, buildings, the boss.** What was wrong before: since 2.05 every target was a
   pushable physics body hit by a `collider`, so each shot handed it the bullet's momentum.
   - An air craft took a hit and was shoved back up the screen (~270 px/s), so damaged craft escaped and spread
     hits rarely became kills. This is the old "retreated too fast to fight them" / "hi level air targets not
     connecting" trouble.
   - A homing missile shoved a fortress or castle sideways off its road and off the screen. It never scrolled
     away, because cleanup only looked at the bottom edge. It kept firing from the margins, kept counting as a
     boss repairer, and drew missiles after it forever.

   Now the craft, the buildings and the boss hold still when hit; the shot is spent, the target loses health.
   Ground targets that leave by any edge are cleaned up.
   Measured with the same pilot: 14 air kills in 90 s instead of 3–7, and a wave-2 boss in ~12 s at W8/F6 with
   repairers still working.
2. **Shots and missiles are retired at every edge.** What was wrong before: only the top and bottom edges culled
   a shot, so a missile whose target died flew sideways off-screen for the rest of the game (548 live "bullets"
   after four minutes in one test; 1–5 now).
3. **Game logic runs at a fixed 60 Hz.** What was wrong before: 2.05 counts frames. The ground scrolls 1 px a
   frame, the cat moves 5 px a frame, and air targets spawn on a per-frame roll. So a 144 Hz monitor spawned
   enemies 2.4× as often and scrolled the ground 2.4× as fast as the 60 Hz game it was tuned on, and a 30 fps
   phone played at half speed. Now `update` runs the 2.05 logic in fixed 1/60 s ticks (catching up or waiting as
   needed); physics, tweens and timers were already time-based.
   Measured in Chrome: 60 ticks/s at 60 fps and 58 at a throttled ~34 fps, where the cat now moves 270 px/s
   (it managed ~150 before).
4. **Power-up tokens blink out after 12 s.** What was wrong before: tokens bounced around the screen forever.
   While shoved craft escaped this hardly showed, but once kills landed (change 1), a powered-up player left
   dozens of W/H/S/F tokens bouncing over the play. Now each token lasts 12 s, blinking through its last 3 s.

## Ship
`catblaster-v2_84-itch.zip` / `-NP-itch.zip` / `_FULL.zip` / `_ARCHIVE_FULL.zip` ·
`ItsTimeToGetCatty-v2.84.0-win64.exe` · `live/` = v2.84 · `Catty_Gameplay - Y8 1280 x 720.mp4` (organic Arcade take)
— includes the unshipped v2.80 changes (`BATCH_NOTE_v2.80.md`).
