# It's Time To Get Catty! v5.51 — harder enemy formations; B-25 minibosses doubled by wave 50; accidental player invulnerability eliminated; bullet velocity scaled 4X; enhanced boss difficulty

2026-11-01. Prior verified release here: **5.42**. Version arithmetic:
**5.42 + 9 × 0.01 = 5.51**. Desktop: **5.51.0**.

All earlier builds, gameplay videos, screenshots, batch notes, Y8 step files and achievement icons
remain untouched (KEEP-FOREVER). Final artifact hashes and runtime probe verdicts are recorded in
`docs/RELEASE_v5.51.json` once `tools/ship_release.py` reports `SHIP PASS v5.51`.

Checklist: `docs/v551_release_checklist.md`.

## Scope (Douglas)

- Slight difficulty increase of the game yet again.
- More difficult enemy formations overall across the whole game (starting from Wave 1).
- Roughly twice as much of the B-25 Mitchell inspired minibosses (scaling from the same amount at game start and ramping to 2.0x by the end of wave 50 linearly).
- Check for bugs where it feels like the hull points of the player are just not decreasing when bullets hit them; find any invulnerability-by-accident bug like that in the whole game and get rid of it.
- Ensure bullet VELOCITY scales linearly through the whole game until it reaches 4X the start of the game.
- Increase boss difficulty a commensurate amount: complex movement patterns, more hull durability, shot lethality, and shot velocity following the same increasing velocity curve as enemies in general.
- Keep NP advertising compliance intact without disturbing verified Y8 ad flows.
- Read codebase, playbooks, handoffs, roadmap; address concerns and ship full release.

## Enumerated deliverables (5.42 + 9 × 0.01 = 5.51)

### Enemy Formations & Miniboss Escalation

1. **Harder enemy formations overall, active from Wave 1.**
   What was wrong before: Formations were completely disabled on Wave 1 (`if (w < 2) return null`),
   and subsequent sectors frequently rolled `null` (falling back to lone, disconnected craft). Formations
   were limited to classic passive geometries.
   Now: Formations are active right from sector 1 (with `pair`, `line`, `column`, `vee`). Four new
   difficult, high-threat formations are introduced: `pincer` (wide flanking pincer with heavy anchor),
   `box` (perimeter cage with mid-tier core), `spear` (armored vanguard wedge with heavy point), and
   `delta` (tiered double chevron). Formation frequency is heightened across all sectors (70–85% chance),
   giving the player challenging squadron tactics to read and break from the opening stage onward.

2. **B-25 Mitchell inspired minibosses ramp linearly from 1.0x to 2.0x by Wave 50.**
   What was wrong before: `_catTheaterMiniBossSpawned` was a one-shot boolean flag; Wave 1 had zero
   minibosses (`wave >= 2`), and all later waves only ever spawned at most one single miniboss at the 55%
   quota threshold.
   Now: Miniboss frequency scales smoothly and linearly from 1.0x at game start (Wave 1 has a miniboss)
   to 2.0x by Wave 50. In later sectors, two minibosses arrive at staggered quota thresholds (first at
   35% quota, second at 70% quota), ensuring sustained mid-sector boss pressure.

### Accidental Invulnerability Elimination

3. **Elimination of the 480 ms bullet-swallowing grace window.**
   What was wrong before: `loseLife` unconditionally set `this.hullGraceUntil = this.time.now + 480`
   on every hit. When volleys or fast streams of enemy bullets struck the player, the first bullet
   inflicted damage, but any subsequent bullet within that 480 ms window was destroyed by `e.destroy()`
   while `if (this.time.now < this.hullGraceUntil) return;` swallowed the hit without deducting hull,
   triggering damage effects, or playing hit audio. The player watched bullets hit their ship and vanish
   with no hull loss.
   Now: `hullGraceUntil` only protects against continuous multi-frame body ramming (colliding with an
   enemy ship hull or boss body). Individual enemy shots and ordnance are exempt; every bullet that hits
   the player cleanly inflicts damage to shield or hull.

4. **Elimination of the Wingcat Option proximity godmode intercept on the player ship.**
   What was wrong before: `interceptPlayerHit` in `catty-options.js` checked whether any option was within
   42 px of the player ship. Because options regularly orbit, trail, or focus within 42 px (e.g. Carousel
   Orbit, Shadow Snake, Shift Focus), bullets striking the player ship directly were intercepted by
   options, consuming option health (which has a 32–104 HP pool) while leaving the player hull untouched.
   Now: Options protect the player physically through their own sprite hitboxes via Arcade Physics
   `overlap`, blocking projectiles that physically strike the options. Bullets striking the player ship
   directly now inflict real damage on the player's shield and hull.

### Velocity & Boss Escalation

5. **Linear bullet velocity scaling to 4X by Wave 50.**
   What was wrong before: `waveHeat(wave).speed` in `catty-field.js` climbed by only 0.8% per sector,
   reaching an unchallenging 1.40x at Wave 51. Hostile bullets in late waves remained slow.
   Now: `waveHeat.speed` scales linearly from 1.0x at Wave 1 (`steps = 0`) to 4.0x at Wave 50
   (`steps = 49`, `1 + steps * (3 / 49)`). All air craft, ground AA/fortresses, milk haulers, hazard
   marches, and minibosses fire bullets on this 4X curve.

6. **Boss shot velocity scaled on the same 4X linear curve.**
   What was wrong before: Main boss bullets in `createBossBullet` had a static speed calculation
   `110 + shotEase * 150` (~260 px/s max) and never referenced `waveHeat.speed`, so boss shot velocity
   stagnated while normal enemies accelerated.
   Now: `createBossBullet` multiplies bullet velocity by `window.CATTY_FIELD.waveHeat(this.wave).speed`,
   accelerating boss bullets from ~260 px/s at Wave 1 up to ~1040 px/s at Wave 50 in lockstep with the
   rest of the game.

7. **Boss shot lethality & gun cadence surging.**
   What was wrong before: The main boss gun timer in `main.js` remained fixed at a flat 1000 ms delay
   throughout the encounter, and boss bullets dealt standard damage.
   Now: The boss gun timer surges with sector heat (`FD.shotGap(850, this)`), tightening shot cadence as
   the battle intensifies. Boss bullets and heavy ordnance deal increased lethality (3 damage vs shields
   and hull, compared to 2 for basic enemy bullets). `catty-arcade.js` `bossFire` patterns feature tighter
   aimed lanes and denser fans.

8. **Boss movement complexity & Dog-Ship 2D motion.**
   What was wrong before: Boss 2D motion was restricted to 6 slow, simple trigonometric curves with no
   speed scaling; Wave 50 Dog-Ship moved only along a single static horizontal line.
   Now: Boss motion expanded to 8 multi-harmonic Lissajous curves with tempo scaling (`1 + (w - 1) * 0.008`)
   and forward swoop pressure. Wave 50 Dog-Ship now executes a menacing 2D figure-8 Lissajous sweep across
   both X and Y axes (`x: 3600 ms, y: 1800 ms`).

9. **Boss hull durability scaling (+25%).**
   What was wrong before: Boss durability scaled from a base of 500 (`500 * 1.1^wave`), which melted rapidly
   against high-tier cycling arsenals and Wingcat Options.
   Now: Boss base HP is raised by 25% to 625 (`Math.floor(625 * 1.1^wave)` in `catty-kernel.js`), ensuring
   formidable, enduring boss encounters commensurate with the new difficulty dials while keeping organic
   video capture within verification deadlines.

## Tests

- `test_catty_logic.mjs`: ALL PASS. Asserts all module versions, clean `selfCheck()` returns across all
  subsystems, 4X linear bullet velocity curve at Wave 50 (`h50.speed === 4.0`), boss HP scaling (`boss_hp(1) === 687`),
  new formations, and core gameplay contracts.
- `test_release.mjs`: RELEASE LOGIC PASS v5.51. Verifies timing contracts, achievements, NP ad isolation,
  offline readiness, and guest play initialization.
- `vendor_offline.py --check`: OFFLINE OK.
- `node --check`: clean syntax verification across all 20 `live/*.js` scripts and desktop/tool files.

## Measured

- Bullet velocity at Wave 1: 1.00x; Wave 25: 2.47x; Wave 50: 4.00x.
- Player hull damage: Rapid streams and volleys of bullets now reliably tick hull bars on every hit;
  continuous ship body ramming retains 480 ms grace against instantaneous multi-tick depletion.
- Miniboss counts: Exactly 1 miniboss on Wave 1; 2 minibosses on Wave 50.
