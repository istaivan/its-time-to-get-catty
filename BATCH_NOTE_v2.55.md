# Cat Blaster / It's Time To Get Catty — v2.55 hybrid (2026-10-29)

**Prior:** 2.30 → **2.55** (version = 2.30 + 0.01 × 25 changes)
**Bedrock:** It's Time To Get Catty! 2.05 (title attract mode, high scores, lightning repairs, dog ship, music links), with the 2.30 Catty Theater line merged on top.

## From 2.30 (carried forward)
1. 2.05 core restored as the base: Preload → title attract mode → game (2.30 booted mid-level with no title)
2. Air tiers low / mid / elite birds / heavy, on single-sprite art (2.30 flew whole 1024px sprite sheets)
3. Formations fly one shared flight plan (pair, line, vee, diamond, circle, new snake chain)
4. Mid-wave mini-boss, with a boss-style explosion on kill
5. Biome sector banners + per-biome road / river / density
6. **CATTY MASTERY ★–★★★** on game over and on victory; best-ever rating shown on the title
7. Kernel wave score bonus on air kills (`catty_kernel` dual path)

## New in 2.55
8. WWII-arcade flight paths mixed in selectively: loop-the-loop, U-turn climb-out, side cross, from-behind (holds fire until past you), snake chain; classic 2.05 dive stays the backbone
9. Speed growth flattens after wave 14; dive retreat is a banking peel-off; sway / erratic jitter capped (high-level air targets connect again)
10. Dog ship faces down (art is bow-down; the 270° turn pointed it sideways)
11. Dog ship hitbox fitted to the hull (was the 128px boss box, off to the upper-left) and its sway kept on screen
12. Dog ship uses bundled transparent `assets/dogship.webp` (hosted PNG has an opaque white backdrop; kept as fallback)
13. Boss hit-flash tint no longer carries into the next boss (dog ship was arriving solid red)
14. Real transparency for all opaque art (border flood-fill keyer at load); MULTIPLY darkening removed, everything at full brightness; in-game cat head keyed (title-screen cats keep their white squares)
15. Garrison mice and pilots drawn on top of their fortresses / planes
16. Biome tints lifted 40% toward white (hue kept, map no longer ~30% brightness)
17. Ghost look-alike targets (decor sprites with no body) are now real targets
18. Ground targets sit on the roads and scroll in (2.05 spawned them in road-local coords: most culled, rest popped in off-road); density rebalanced; stale ones cleared on a new wave
19. Lightning repairs actually run (tier was set as a property but read as data): auto-repair, R key and banner work; 5–9 s cadence; on-screen targets only; homing missiles target on-screen only
20. Crash fix: the repair banner's endless pulse tween restyled a destroyed text
21. Boss bullets: tint tween + trail emitter cleaned up; culled at every edge (were only culled leaving left)
22. Phones & tablets: drag anywhere to steer (letterbox included), hold to fire, second finger = homing missiles, tap to play, touch initials (tap letter, ^ / v, OK), mobile viewport with no scroll / zoom / pull-to-refresh
23. Copy-URL buttons render in Russo One (were Times New Roman) and copy on phones (`pointerup`)
24. Instructions line wraps instead of running off both edges
25. Copyright (c) 2025, 2026

## Ship
`catblaster-v2_55-itch.zip` / `_FULL.zip` · `live/` = v2.55 (2.30 preserved in `catblaster-v2_30-*.zip`)
