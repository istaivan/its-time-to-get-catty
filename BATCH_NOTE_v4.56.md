# It's Time To Get Catty! v4.56 — countryside and arcade clarity

2026-10-31. Last packaged release here: **4.10**. Muse/Wonder's unfinished
**4.40** is folded into this release. Version arithmetic:
**4.10 + 30 x 0.01 + 16 x 0.01 = 4.56**. Desktop: **4.56.0**.

The earlier v4.40 note is preserved as a historical draft. Its verification
and unfinished-work paragraphs describe that session, not this release.
The actual final receipts and artifact hashes are in `docs/RELEASE_v4.56.json`.

## What was wrong, and what changed

1. Every third early sector replaced its photograph with mirrored pixel bands.
   Early land now keeps the aerial plate. All four old terrain sheets remain;
   the later alien sectors may mix them in quietly as a detail layer.
2. Rivers were dozens of overlapping round-ended line segments. Continuous
   variable-width bank ribbons remove the beads; river width also joins at the wrap.
3. Bright blue water, yellow sand blobs and coloured ground patches competed
   with the targets. Natural sectors now use subdued water, smaller sandbars,
   quieter land-cover colour and finer road markings. Lava remains distinct.
4. The photographs lacked consistent scale beside the generated road. Small
   original farm buildings sit at road turnouts, with roofs and shadows; sites
   beside the mapped rivers are rejected.
5. A copied photo strip still left a jump when the atlas repeated. Both edge
   neighbourhoods now meet at the same colour after all ground painting. The
   runtime gate compares the actual top and bottom pixels. The atlas still
   repeats after roughly 34 seconds; it is not an infinite terrain stream.
6. A passing weather bank looked like three flat oval stamps. Smaller, softer
   lobes now form the bank, with the three overhead parallax layers and ground
   shadows retained. Clouds stay above aircraft, with hostile shots above them.
7. The large visible player hull was also a large collision target, and diagonal
   movement was faster. A ten-pixel collision core and normalized movement now
   accompany **Shift precision flight**, which shows that core. The cat and
   damageable hull remain visible at a compact size.
8. Small additive projectiles disappeared against land and clouds. New original
   outlined pink hostile pellets and cyan player lances establish a consistent
   colour vocabulary, with the damage core inside each visible pellet.
9. High score, sector information, hull, lives and weapon indicators competed
   for space. A compact dark instrument strip separates score, hull/lives,
   sector objective and the existing W/H/S/F loadout.
10. Bosses had no continuous hull gauge and used random overlapping shots.
    The gauge now shows shield count or hull; three health phases alternate
    aimed fans, a curtain with an open centre and turning spreads. Lane count
    is capped so late waves remain readable.
11. Ordinary gun-bearing enemies could fire from below or right beside the
    player. They now hold fire behind the player and inside a short safety
    distance. Existing terrain hazards remain environmental threats.
12. Per-frame spawn rolls could produce dead air or overlapping flights.
    Flights now arrive on a bounded cadence, accelerating with sector number,
    with a live-enemy ceiling and more space during boss fights.
13. Hits lacked a short, consistent impact cue and boss victory left live
    bullets on screen. Bounded warm impact flashes now mark hits and kills;
    defeating a boss clears its encounter's hostile bullets.
14. Off-edge shots, destroyed ground works' timers and atlas eviction needed
    stronger ownership. Shots retire at every boundary, firing timers retire
    with their works, and texture cleanup protects any active scene's ground.
    The recorder now starts through real Enter input, stopping the attract scene.
15. There was no player pause or unified music/effect mute despite the old
    submission text claiming them. **P** pauses/resumes, **V** mutes/unmutes,
    and **M** retains Change Music. Player pause survives focus changes; a new
    track respects a focus/ad hold instead of starting over it.
16. A cached Y8 SDK could signal readiness before the bridge was published;
    a provider missing its final ad callback could strand play. Initialization
    is ordered, failures leave guest play, and settled ads release their hold.
    NP's between-sector button waits at a safe break and accepts one request.

## Preserved from Muse's work

The 800 x 2048 sector atlas; branching meandering rivers, roads and crossings;
21 licensed PD/CC0 aerial plates with provenance; 26 air approaches; 14
formations; 34 ground/sea jobs; additional hulls and liveries; carriers,
leaders, snipers, convoys, boats and diggers; civilians with destinations;
late alien terrain; the 106-entry sector catalogue. All original game art
and music remain. No assets from commercial shooters were imported.

This is a polish release toward the arcade standard Douglas requested. It is
not a claim of production equivalence to a commercial arcade team's work.
The original Arcade dog-ship ending and the 3:00 Boss Attack mode remain.
The legacy 106-entry catalogue exceeds the normal Arcade ending; this release
does not silently redesign campaign progression to expose every entry.

## Deliverables and controls

Normal web: `catblaster-v4_56-itch.zip`. Y8: **`catblaster-v4_56-NP-itch.zip`**.
Source: `catblaster-v4_56_FULL.zip`. Archive: `catblaster-v4_56_ARCHIVE_FULL.zip`.
Portable Windows: `ItsTimeToGetCatty-v4.56.0-win64.exe`.

Arrows move; Space fires; X fires homing missiles; Shift slows movement;
P pauses; V mutes; M changes music; ? opens help and Esc closes it or ends
the run. Touch: drag to steer, hold to fire, second finger for missiles.
The NP build hides and disables all four streaming URL buttons and disables
the existing test keys. Normal builds retain those author controls.

The new continuous gameplay videos carry **v4.56** in their filenames. The
v2.99 and earlier videos remain. The new recorder retains normal damage,
pickups, quotas and natural boss transitions; it does not hand-spawn bosses
or replace collision callbacks. Capture and all tests are muted locally;
the delivered videos contain the logged music and sound effects.

## Validation and limits

Logic: `node tools/test_catty_logic.mjs` and `node tools/test_release.mjs`.
Runtime: `tools/smoke_catty_electron.js` plays with real key input and checks
terrain, motion, actual kills, pause/resume, mute, focus, core size, rendered
wrap pixels, projectile presentation and NP flags. The release pipeline
extracts and runs the exact normal and NP ZIPs, then probes the packaged EXE.

On this execution host Electron needs the probe-only software fallback
(`CATTY_SOFTWARE=1`); the application keeps its normal sandbox configuration.
Probe processes start from an ASCII-named temporary working directory so
Windows cryptography diagnostics cannot create garbled folders in the project.
Three earlier diagnostic directories were renamed without deleting contents.

Y8 online login, actual ad fill, portal-issued achievement keys and final
editorial acceptance require a check on Y8 after upload. The SDK blocked and
callback-failure paths are tested locally. This release is prepared locally;
it does not upload or alter the portal account. Follow the matching Y8 steps
file. The historical native UE5 subsystem and its old receipt are retained;
they are not represented as a new native game build.
