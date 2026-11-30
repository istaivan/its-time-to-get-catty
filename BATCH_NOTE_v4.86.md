# It's Time To Get Catty! v4.86 — dual cycling arsenals, destructible ordnance, bosses and 15 achievements

2026-10-31. Prior verified release here: **4.56**. Version arithmetic:
**4.56 + 30 x 0.01 = 4.86**. Desktop: **4.86.0**.

All earlier builds, gameplay videos, screenshots, batch notes, Y8 step files
and Grok's three `256 x 256` achievement icons are preserved untouched. Final
artifact hashes and runtime probe verdicts for this build are recorded in
`docs/RELEASE_v4.86.json`.

## Thirty enumerated deliverables (4.56 + 30 x 0.01 = 4.86)

1. **Upper-left HUD vertical separation**: `1UP` score (`y = 10..23`), the
   ten-segment hull bar (`y = 34..48`) and nine-lives cat icons (`y = 57..65`)
   stack cleanly inside the `73 px` top instrument bar with zero overlap.
2. **Upper-right rotating vector tier indicators (`W0..W8`, `H0..H8`, `S0..S8`,
   `F0..F8`)**: Restored classic vector geometry (wide ellipse `W`, cross `H`,
   pentagon `S`, diamond/square `F`) at `x = 616, 666, 716, 766`, `y = 52`
   below `Wave` and `Targets Remaining`, with smooth continuous rotation on all
   four shapes, non-clipping `14 x 9` translucent label backing, crisp dark
   strokes, and active Shot/Missile style colour accents on `W` and `H`.
3. **5X Achievements expansion (`3 -> 15`) and Gallery polish**: Fifteen
   achievements spanning `Easy` through `Super hard`, persisted locally under
   `catty.achievements.v1`, bridged to Y8 when keys are supplied, announced via
   bottom-left unlock toasts, and browsable in the `[A]` title modal featuring
   both a prominent crimson `X` button (`#catty-ach-x`), `Close (Esc)` and `[A]`
   toggle-close, background attract-input isolation, and explicit author
   test-key disqualification (`disqualify()`).
4. **Dual-resolution 15-achievement icon pack**: Preserved Grok's three
   `256 x 256` PNGs in `Achievement Icons/` (`First Clear.png`,
   `Catty Mastery.png`, `Eighth Sector.png`) untouched, generated twelve new
   matching `256 x 256` portal PNGs in `Achievement Icons/`, and built all
   fifteen crisp `64 x 64` runtime icons in `live/assets/achievements/`.
5. **Regular wave boss hull and 2D choreography overhaul**: Preserved the Wave
   50 Dog-Ship finale intact while diversifying regular sector bosses across
   eight code-painted `128 x 128` hulls (`Kite`, `Manta`, `Bastion`, `Scarab`,
   `Catamaran`, `Spindle`, `Hammer`, `Crescent`) and six 2D flight curves
   (Lissajous, figure-eight, swoop arc, pendulum bob, clover loop, twin-lobe).
6. **Six real-world mouse species on regular bosses**: Regular bosses carry
   three distinct rodent pilots drawn from six zoological species
   (`Mus musculus`, `Apodemus sylvaticus`, `Micromys minutus`,
   `Peromyscus leucopus`, `Lemniscomys striatus`, `Acomys cahirinus`),
   documented in `docs/MOUSE_SPECIES_v4.86.md`.
7. **Cold-launch multi-pod opening discharge and progressive boss salvos**:
   Regular bosses arrive on station with a staggered cold-drop lateral pod
   salvo before rocket ignition, followed by wave-scaled missile volleys with
   deliberately noisy fair target locks, turn caps and active-count ceilings.
8. **Two-stage subdividing enemy missiles `(a)` and `(b)`**: Mid- and
   late-sector regular bosses deploy `(a)` Dumbfire-to-Homing (`dumbToHome`)
   and `(b)` Homing-to-Dumbfire (`homeToDumb`) carrier warheads that split in
   flight into guided or ballistic sub-munitions.
9. **Halfway-campaign milk-run hauler (`catty-bomber`) subdividing ramp**:
   `+500`-increment milk-run haulers fire zero subdividing ordnance through
   Wave 23, begin very gently at Wave 24–25 (`4.8%`, capped at 1 per flight),
   and ramp modestly toward Wave 50+ (`19%`, capped at 2 per flight from Wave
   40+).
10. **Destructible enemy ordnance and streak-chained interception
    (`s.ordnance`)**: Dedicated destructible missile group covering boss
    missiles, `(a)`/`(b)` carriers, split sub-munitions, hauler warheads and
    ground SCUD missiles (`180 ms` pod-clearance grace; `150` split, `250`
    standard/SCUD, `400` pre-split carrier plus `+50` streak chain bonus up to
    `+500`), while keeping `enemyBullets` `'arcade-hostile'` pellets pure.
11. **Exclusive `catty-ordnance` bitmap numeral font and 4-tier scaling
    `catty-missile-blasts` explosion sheet**: Chamfered split-horizon
    ice-cyan/solar-amber stencil numerals (`catty-ordnance.png` + `.xml`)
    reserved strictly for missile-intercept score popups, paired with a
    `480 x 384` (`4 x 5` `96 x 96`) quantized explosion sheet scaling from
    flak pop to Mach shockwave starburst.
12. **`'T'` cycling Shot-Weapon power-up capsule**: Synchronized eight-state
    color, outer polygon bezel and inner weapon-glyph cycling token that
    switches primary shot style (or advances `W0..W8` when matching the active
    shot style).
13. **Shot style 1 — `Crimson Fan`**: Ruby wide spread curtain of high-velocity
    twin-core vulcan lances (strong vs Regular Aerials, weak vs Bosses).
14. **Shot style 2 — `Cobalt Lance`**: Sapphire collimated twin/quad prism
    laser rails built for concentrated hull boring (strong vs Bosses, weak vs
    Regular Aerials).
15. **Shot style 3 — `Jade Ripple`**: Emerald constructive-interference phase
    crescents that widen as they climb (strong vs Mini-Bosses, weak vs Bosses).
16. **Shot style 4 — `Rose Ribbon`**: Hot-pink continuous bending plasma whip
    streams that flex smoothly toward live targets (strong vs Bosses, weak vs
    Mini-Bosses).
17. **Shot style 5 — `Orchid Fork`**: Orchid-pink stepped-leader high-voltage
    bolts that fork mid-flight into secondary threats (strong vs Regular
    Aerials, weak vs Mini-Bosses).
18. **Shot style 6 — `Fuchsia Coil`**: Neon-fuchsia counter-rotating double
    helices paired with central ball-lightning plasmoids (strong vs
    Mini-Bosses, weak vs Regular Aerials).
19. **Shot style 7 — `Amber Loom`**: Solar-gold rising warp spindles that weave
    taut horizontal cross-thread harp rungs across lanes (strong vs Regular
    Aerials, weak vs Bosses).
20. **Shot style 8 — `Violet Gyre`**: Ultraviolet epicycloid chakram loops
    sweeping wide spirograph arcs (strong vs Mini-Bosses, weak vs Regular
    Aerials).
21. **`'G'` cycling Missile-Weapon power-up capsule and multi-domain locking**:
    Synchronized eight-state color, flanged warhead bezel and inner ordnance
    glyph cycling token (`H0..H8` upgrade when matching) with full multi-domain
    acquisition across Regular Aerials, Mini-Bosses, Bosses, Boss Mice, Ground
    Works and Naval Hulls (respecting flare decoys).
22. **Missile style 1 — `Scarlet Hound`**: Vermilion agile pursuit pack with
    fast terminal turn rate (strong vs Regular Aerials, weak vs Bosses).
23. **Missile style 2 — `Sapphire Torpedo`**: Cobalt cold-drop tandem Mach
    penetrators that eject laterally before main-motor ignition (strong vs
    Bosses, weak vs Regular Aerials).
24. **Missile style 3 — `Verdant Mortar`**: Emerald sonar-pod warheads that
    detonate into multi-pulse expanding shock ripples (strong vs Mini-Bosses,
    weak vs Bosses).
25. **Missile style 4 — `Rose Lash Seeker`**: Hot-pink whip-tailed plasma
    seekers carving sinuous S-curves into targets (strong vs Bosses, weak vs
    Mini-Bosses).
26. **Missile style 5 — `Orchid Arc MIRV`**: Orchid-pink bus missiles that
    subdivide mid-flight into stepped chain-lightning seekers (strong vs
    Regular Aerials, weak vs Mini-Bosses).
27. **Missile style 6 — `Fuchsia Swarm`**: Neon-fuchsia binary ball-lightning
    orbiter pairs spiralling down a shared lock vector (strong vs Mini-Bosses,
    weak vs Regular Aerials).
28. **Missile style 7 — `Topaz Net`**: Solar-gold hovering beacon drones that
    hold station and pulse triangulated laser crossbars (strong vs Regular
    Aerials, weak vs Bosses).
29. **Missile style 8 — `Indigo Pendulum`**: Ultraviolet wide figure-eight
    boomerang gyres sweeping from the flanks (strong vs Mini-Bosses, weak vs
    Regular Aerials).
30. **Rock-Paper-Scissors target-class feedback, 20-cue 48 kHz arcade DSP SFX
    suite and `polyasset v1.32.0` diversification**: Amusing RPS multipliers
    across `Regular Aerials`, `Mini-Bosses` and `Bosses` (`~1.85x..1.92x`
    armor-shredding crunch + spark ring + `sfx_rps_crit` vs `~0.50x..0.54x`
    armor deflection ring + `sfx_rps_plink` + throttled dry comic callouts),
    twenty mastered `.ogg` + `.opus` weapon/missile/blast/RPS cues in
    `live/assets/sfx/`, and sibling `polyasset v1.32.0` (`polyasset/shmup.py`,
    28 new STG visual/CAD/DSP kinds and 4 kits).

## Deliverables and controls

Normal web: `catblaster-v4_86-itch.zip`. Y8: **`catblaster-v4_86-NP-itch.zip`**.
Source: `catblaster-v4_86_FULL.zip`. Archive: `catblaster-v4_86_ARCHIVE_FULL.zip`.
Portable Windows: `ItsTimeToGetCatty-v4.86.0-win64.exe`.

Arrows move; Space fires the active primary Shot weapon; X fires the active
secondary Missile weapon across air, boss, ground and sea targets; Shift gives
precision movement and shows the 10-pixel collision core; P pauses; V mutes;
M changes music; A opens or closes Achievements on the title screen; ? opens
help and Esc closes modals or ends the run. Touch: drag to steer, hold to fire,
second finger for missiles. Collect `W`, `H`, `S`, `F` tier tokens, cycling
`T` (Shot style) and `G` (Missile style) capsules, bells and milk tins.

## Validation and limits

Logic: `node tools/test_catty_logic.mjs` and `node tools/test_release.mjs`.
Offline audit: `python tools/vendor_offline.py --check`.
Runtime: `tools/smoke_catty_electron.js` verifies HUD non-overlap, live
rotation of all four `W/H/S/F` vector shapes, the 15-achievement modal and
close controls, all 8 Shot styles, all 8 Missile styles, `(a)` and `(b)`
subdividing missiles, Wave 24+ hauler missile discharge, destructible ordnance
interception with `catty-ordnance` popups and `catty-missile-blasts`
animations, regular boss hulls and mouse species, and NP/SDK fixture gates.
The release pipeline extracts and smokes both web ZIPs, records a fresh
continuous 162-second gameplay take with all new SFX logged into the soundtrack
mix, and probes both `win-unpacked` and `ItsTimeToGetCatty-v4.86.0-win64.exe`
offline and muted.
