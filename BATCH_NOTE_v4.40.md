# BATCH_NOTE_v4.40 — It's Time To Get Catty! (true countryside pass)

Done in this batch, 2026-10-31:

What —
1. The ground is one tall countryside per sector now, 800 x 2048 (about 34 seconds of scroll), in `live/catty-terrain.js`. The 256 x 256 wallpaper tile is retired from play and is only the fallback if the module is missing.
2. The river is a fractal spline: it meanders, narrows and widens, has sandbars inside its bends, and meets itself exactly at top and bottom so the scroll never cuts.
3. Two or three tributaries join it at an angle the way water does, some sectors end in a delta fork, and tight bends keep an oxbow lake beside them.
4. The main road bends on its own fractal, branch roads and a twin-rut dirt track leave it, and hill sectors get a switchback stretch with hairpins.
5. Wherever a road meets the river there is a plank bridge on the road's own heading, with rails and a shadow.
6. Palette discipline: the fixed white wash is gone. Each ground is lifted only as much as its own measured light needs, early sectors keep natural aerial colours, and the alien skins now wait until the Earth ramp is half spent.
7. Deep sectors (earth under 0.5) may still go abstract on purpose: alien wash, straight canals and rings over the land on the way to the space sectors. The v2.05 terrestrial idea leads; everything built after it stays, subordinate to it.
8. Plates 10 to 21, still public domain or CC0 only, licenses checked from Wikimedia Commons at fetch time: Mississippi and Yukon deltas, Namibia dunes, Grand Canyon, a forest from above, Elephant Island, Karymsky volcano, Svalbard fjords, the Barotse floodplain, the Pontic coast, Lake Balkhash. A grocery storefront and a labelled globe that the search offered were looked at and refused.
9. `terraintarget2-4.jpg` are back in `live/` beside the first sheet. Every third sector's atlas is painted over one of the game's own pixel countrysides.
10. The twelve classic sectors each got the plate whose land matches their name (canyon plate under Rust Canyons, the volcano under Volcanic Rim, fjords under Storm Shelf, and so on).
11. Photo bands are serpentine: alternate bands flip, so every join meets its own edge pixels and no cut line crosses the field.
12. Clouds sit above the craft at depths 38/48/58, the way weather passes over the planes in Time Pilot with the ground far below. All three layers scroll faster than the ground, nearer faster, so the sky has parallax instead of smudge.
13. Their shadows ride on the ground at depth -12, offset and dark, so altitude reads at a glance.
14. The cloud bank that hatches strays moved up into the weather (depth 52) and now overtakes the field at the cloud layers' pace.
15. Air movement patterns doubled: 26 in all. New velocity work (weave, dart, pendulum, stagger, mirror, bounce, escort) and new scripted paths (orbit, figure eight, divebomb, comet, sweep, retreat), gated by wave so the opening stays classic.
16. Formations doubled to fourteen: wall with a gate, cross, arrow, column, fork, ring, and a shield with two heavies in front of the light craft behind.
17. Air roles ride on top of patterns: burst gunners fire twice, snipers shoot slower, straighter and faster.
18. Rammers carry no gun and steer for the cat; jinkers sidestep on a timer.
19. Carriers spill two light craft when they go down. A formation's leader is worth triple, and its flight scatters when the leader falls.
20. Six new ground types, 26 land and sea jobs in all: pantry tankette, kettle mortar, mine sapper, slit bunker, burrow digger, flare post.
21. Three new ground shots: the mortar's three-lob arc, the bunker's five-way fan (only while its slit is open), and the sapper's pulsing mines that ride the scroll.
22. Ground and sea movement is the genre's full gamut, driven in atlas space so the scroll carries everything and each works adds its own motion: fixed emplacements locked to the ground in the Xevious way; convoys and crawlers driving the actual painted road, both directions, turning with its bends.
23. Convoys now arrive in platoons of up to three on the same stretch of road.
24. Boats sail the actual painted river: through traffic, back-and-forth patrols, tenders and monitors that ride at anchor and fire, and the hull ram that works its way to the player's reach of river, all in the 1942 and Slap Fight manner.
25. The tankette drives cross-country and pauses to fire; the digger travels burrowed and untouchable, then surfaces to shoot.
26. A flare post does not shoot. It burns, and homing heads prefer it to anything behind it.
27. Air skins doubled: every march hull and band craft has a B silhouette and livery (64 march skins, 32 mid-wave skins), drawn from eight new craft shapes. Ground works got six new shapes and B skins; every navy hull got a sister-ship livery. All painted in code, all original.
28. Civilians walk itineraries of real places — road, shore, field, lake — rest there (the wave happens standing still now), then set off again. They face their direction, bob as they step, and cast a small shadow. Ducks do not paddle on lava.
29. One places list to rule the sector: the atlas polylines place the ground stops, the boats, the folk and the navy, so what you see is where things drive and sail. The old right-angled graphics roads under the opaque tile (unseen since v2.05, as it turns out) no longer spawn anything on atlas sectors.
30. Title screen rides the same atlas ground as play, sector parade and all, so the first thing a reviewer sees is countryside, not wallpaper.

Verification —
Run:
```
node tools/test_catty_logic.mjs
```
Result: ALL PASS (26 air patterns, 14 formations, 26 jobs all with labels, shapes and motion kinds; river wraps top-to-bottom, meanders at least three bends, draws smooth with no right-angled steps; 21 plates; clouds above the player and below the HUD, near faster than far, all faster than the ground; folk itineraries visit distinct places). The same test failed 8 ways on the v4.10 tree before this pass. It now ships in `tools/` and is packed in FULL like the other house tests are not (it is the first; the in-game `selfCheck()` set stays the coarser net).

Run:
```
npx electron tools/smoke_catty_electron.js live tools/_smoke_out 1
npx electron tools/smoke_catty_electron.js live tools/_smoke_w6 6
npx electron tools/smoke_catty_electron.js live tools/_smoke_w40 40
python tools/vendor_offline.py --check
python tools/package_catblaster_zips.py
```
Results: `SMOKE PASS` on all three waves, audio muted, played with real key events from the title through six flight legs with the gun held down: boot OK, no console or selfCheck errors, background texture 800 x 2048, cloud depths [38, 48, 58] against the player's 1, movers on screen (a convoy crawling the road at arc distances counting down as it drove north, boats working the river), folk mid-itinerary toward set destinations. Screenshots were opened and looked at: plank bridge over the river with the road bending through real fields; wave 6's lava river under the volcano plate's coast; wave 40 properly lavender and strange. `OFFLINE OK`.

Versions not rebuilt: the Electron exe, the wasm twin, UE5.

Not done yet: the Y8 gameplay video. The old v2.99 takes show the old ground and must not go up for v4.40. `tools/record_y8_take.mjs` now writes v4.40 filenames; run it (SMOKE=1 first) before the Y8 upload. Y8 screenshots should also be retaken from the NP build; the old ones still show the 256px tile.

How to play is unchanged. The itch and desktop builds keep their links; the NP build still hides them.
Batch files hygiene (v2.99): the packager globs `live/` and skips nothing by extension now that the game is all local; sync from the tree, not a sibling.

Repro — `live/`, no build step:
```
npx electron tools/smoke_catty_electron.js live tools/_smoke_out 1
python tools/vendor_offline.py --check
python tools/package_catblaster_zips.py
```
The packager re-spells the one `catty-build.js` inside the NP zip and bakes the SDK tag into its index.
