# HANDOFF — It's Time To Get Catty! v4.86 (Desktop 4.86.0)

## 1. Release Summary & Arithmetic
- **Prior Verified Release**: `v4.56` (`4.56.0`)
- **Current Verified Release**: **`v4.86`** (Desktop **`4.86.0`**), following house arithmetic `4.56 + 30 × 0.01 = 4.86` across the 30 enumerated deliverables in `BATCH_NOTE_v4.86.md`.
- **Sibling Tool Recursively Diversified**: `D:\DPS Polyasset UE5 Tool` upgraded **`v1.31.0 -> v1.32.0`** (`polyasset/shmup.py`, 28 new procedural STG visual / CAD DXF / 48 kHz DSP audio kinds + 4 kits `shmup`, `pinkstorm`, `ordnance`, `rpsarsenal`, Catty `live/main.js` version detection in `cli.py`, synced across 73 playbooks, and frozen to `prior versions/polyasset v1.32.0 2026-10-31 shmup-danmaku-ordnance-arsenal-catty-4.86.zip`).
- **Additive / KEEP-FOREVER**: Every prior `.zip`, `.exe`, `.mp4`, `.jpg`, `BATCH_NOTE_v*.md`, `Y8 SDK STEPS *.txt`, and Grok's 3 `256×256` `Achievement Icons/*.png` remain untouched.

## 2. Module & Asset Architecture Added / Updated in `v4.86`

### A. Dual 8-Style Cycling Arsenals & RPS Matchups (`live/catty-weapons.js`)
- **Shot-Weapon (`Space`, `'T'` Cycling Capsule, `s.shotStyle = 0..7`)**:
  0. `Crimson Fan` (Ruby wide vulcan curtain — Strong: `aerial`, Weak: `boss`)
  1. `Cobalt Lance` (Sapphire collimated prism rails — Strong: `boss`, Weak: `aerial`)
  2. `Jade Ripple` (Emerald expanding phase crescents — Strong: `miniboss`, Weak: `boss`)
  3. `Rose Ribbon` (Hot-Pink continuous bending plasma whip — Strong: `boss`, Weak: `miniboss`)
  4. `Orchid Fork` (Orchid-Pink stepped-leader forking lightning — Strong: `aerial`, Weak: `miniboss`)
  5. `Fuchsia Coil` (Neon-Fuchsia braided helices + ball plasmoids — Strong: `miniboss`, Weak: `aerial`)
  6. `Amber Loom` (Solar-Gold warp spindles + cross-thread harp rungs — Strong: `aerial`, Weak: `boss`)
  7. `Violet Gyre` (Ultraviolet epicycloid spirograph chakrams — Strong: `miniboss`, Weak: `aerial`)
- **Missile-Weapon (`X`, `'G'` Cycling Capsule, `s.missileStyle = 0..7`, multi-domain air/miniboss/boss/mouse/ground/navy targeting)**:
  0. `Scarlet Hound` (Vermilion agile pursuit pack — Strong: `aerial`, Weak: `boss`)
  1. `Sapphire Torpedo` (Cobalt cold-drop Mach penetrators — Strong: `boss`, Weak: `aerial`)
  2. `Verdant Mortar` (Emerald sonar-pod shock-ripple detonators — Strong: `miniboss`, Weak: `boss`)
  3. `Rose Lash Seeker` (Hot-Pink whip-tailed S-curve plasma seekers — Strong: `boss`, Weak: `miniboss`)
  4. `Orchid Arc MIRV` (Orchid-Pink subdividing stepped-arc MIRVs — Strong: `aerial`, Weak: `miniboss`)
  5. `Fuchsia Swarm` (Neon-Fuchsia binary ball-lightning orbiters — Strong: `miniboss`, Weak: `aerial`)
  6. `Topaz Net` (Solar-Gold hovering laser-net constellation drones — Strong: `aerial`, Weak: `boss`)
  7. `Indigo Pendulum` (Ultraviolet figure-eight flanking boomerang gyres — Strong: `miniboss`, Weak: `aerial`)
- **Synchronized Capsule Cycling (`1.35 s` period)**: Cycles color palette, outer geometric bezel (8 shot polygons; 8 flanged warhead bezels), and custom vector inner weapon glyph simultaneously. Picking up `'T'` or `'G'` switches to the currently displayed style (ensuring at least Tier 1) or increments `W`/`H` up to Tier 8 when matching the active style.
- **RPS Feedback**: `damageAgainst(s, proj, targetClass, targetSprite)` applies `~1.85x..1.92x` super-effective damage (`sfx_rps_crit` + golden-white spark ring) or `~0.50x..0.54x` resisted damage (`sfx_rps_plink` + cool-blue deflection ring + throttled dry comic float callouts).

### B. Regular Boss Overhaul, `(a)`/`(b)` Subdividing Ordnance, Hauler Ramp & Destructible Interception (`live/catty-bosses.js`, `live/catty-field.js`)
- **Wave 50 Dog-Ship**: Preserved untouched.
- **Regular Bosses**: 8 procedural `128×128` hulls (`boss-hull-0..7`), 6 2D motion curves (`motion(wave, seconds)`), 6 zoological mouse species (`boss-mouse-*`, `docs/MOUSE_SPECIES_v4.86.md`), cold-launch `openingDischarge(s)`, and wave-scaled `fire(s, beat)`.
- **Subdividing Missiles `(a)` & `(b)`**: `dumbToHome` (frame 16 carrier → frame 17 homing children) and `homeToDumb` (frame 18 homing carrier → frame 19 ballistic spread children).
- **Halfway-Campaign Hauler Ramp**: `bomberRate(wave)` is `0` for Waves `1..23`, starts at `0.048` on Wave 24, and ramps linearly to `0.19` at Wave 50 (`1` per flight cap, `2` at Wave 40+), invoked from `CATTY_FIELD.fireMilk`.
- **Destructible Ordnance (`s.ordnance`)**: Keeps `s.enemyBullets` 100% `'arcade-hostile'` compliant while allowing player shots/missiles to intercept boss missiles, `(a)`/`(b)` carriers (`400` base), split children (`150` base), hauler ordnance, and ground SCUDs (`250` base) after `180 ms` pod-clearance grace, awarding `+50` chain streak bonuses (up to `+500`), `catty-ordnance` bitmap numeral plaques, and 4-tier `catty-missile-blasts` explosions + `sfx_blast_t0..t3`.

### C. HUD Separation, Non-Clipping Rotating Vector Indicators & 15 Achievements (`live/catty-arcade.js`, `live/catty-achievements.js`, `live/main.js`)
- **Upper-Left HUD**: `scoreText` at `(16, 10)`, `hullBars` at `(6, -76)` (`y = 34..48`), `livesIcons` at `(20 + i*15, 61)` (`y = 57..65`), zero vertical overlap inside the `73 px` top bar.
- **Upper-Right Indicators**: `W`, `H`, `S`, `F` at `x = 616 + i*50`, `y = 52`, `r = 14.2 + level*0.44`, `14×9` `alpha:0.52` soft pill + `3 px` dark stroke so rotating shapes never clip.
- **Achievements (`3 -> 15`)**: Dual-resolution icons (`256×256` in `Achievement Icons/`, `64×64` in `live/assets/achievements/`), `#catty-ach-x` red `✕` + `#catty-ach-close` `Close (Esc)` + `[A]` toggle, `SplashScreen` modal input guard, and `disqualify()` on test keys.

### D. New Build Generators (`tools/`)
- `tools/build_catty_ordnance.py` -> `live/assets/cdn/catty-ordnance.png` + `.xml`, `live/assets/cdn/catty-missile-blasts.png`
- `tools/build_catty_achievements.py` -> 12 new `Achievement Icons/*.png` (`256×256`) + 15 `live/assets/achievements/*.png` (`64×64`)
- `tools/build_catty_arsenal_art.py` -> `live/assets/cdn/catty-arsenal-shots.png` (`320×256`, 20 `64×64` frames)
- `tools/build_catty_arsenal_sfx.py` -> 20 `.ogg` + 20 `.opus` 48 kHz mastered cues in `live/assets/sfx/` + `polyitch-audio.json`

## 3. Remaining External Step (Post-Local Ship)
- Upload `catblaster-v4_86-NP-itch.zip`, `Catty_Gameplay v4.86 - Y8 1280 x 720.mp4`, the 15 `Catty_v4.86_*` screenshots/promos, and the 15 `256×256` `Achievement Icons/*.png` to Y8 Developer Studio following `Y8 SDK STEPS - It's Time To Get Catty v4.86.txt`. Once Y8 issues portal `achievementKey` strings for the 15 achievements, paste them into `live/catty-y8-ids.js` in a future version bump.
