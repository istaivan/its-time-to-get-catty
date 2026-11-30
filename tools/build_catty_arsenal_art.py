"""High-contrast 2000s arcade (Raizing/Eighting & Cave idiom) projectile & ordnance spritesheet.

Generates live/assets/cdn/catty-arsenal-shots.png (5 cols x 4 rows of 64x64 frames = 320x256):
  Every sprite follows authentic early/late-2000s Japanese shmup bullet/ordnance legibility:
  dark contrast silhouette rim -> saturated chromatic aura -> faceted mid-body -> pure-white hot core.
  All directional projectiles point UP (0, -1) in texture space so Phaser angle = deg + 90 aligns them.

Frame index map:
  0: Crimson Fan (Ruby-gold vulcan dart)
  1: Cobalt Lance (Sapphire prism rail spear)
  2: Jade Ripple (Emerald phase-wave crescent)
  3: Rose Ribbon Node (Hot-pink plasma whip node)
  4: Orchid Fork Bolt (Electric orchid zig-zag arc head)
  5: Fuchsia Coil Plasmoid (Neon-fuchsia ball-lightning orb)
  6: Amber Loom Spindle (Solar-gold harp-weaver spindle)
  7: Violet Gyre Chakram (Ultraviolet-cyan 6-blade chakram ring)
  8: Scarlet Hound Missile (Vermilion-white agile seeker)
  9: Sapphire Torpedo (Heavy armored cobalt Mach penetrator)
 10: Verdant Mortar (Emerald-gold sonar ripple shell)
 11: Rose Lash Seeker (Hot-pink winged plasma warhead)
 12: Orchid Arc MIRV (Orchid-violet triple-prong lightning bus)
 13: Fuchsia Swarm Sphere (Fuchsia 8-point corona ball-lightning)
 14: Topaz Net Drone (Golden astrolabe star-beacon)
 15: Indigo Pendulum Gyre (Ultraviolet crescent boomerang warhead)
 16: Enemy (a) Carrier [dumbToHome] (Steel-cyan 2-stage MIRV booster, points UP in sheet)
 17: Enemy (a) Split [splitHome] (Cyan-magenta seeker dart)
 18: Enemy (b) Carrier [homeToDumb] (Brass-orange hazard cluster bus)
 19: Enemy (b) Split [splitDumb] (Copper-crimson ballistic sub-rocket)
"""
import math
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

OUT = Path(__file__).resolve().parents[1] / "live" / "assets" / "cdn"
CELL = 64
COLS, ROWS = 5, 4


def add_aura_and_rim(core_img, aura_rgb, rim_rgb=(16, 12, 26)):
    """Wrap a drawn 64x64 sprite in a crisp dark contrast rim + soft neon outer glow."""
    alpha = core_img.getchannel("A")
    # Soft outer glow
    glow_mask = alpha.filter(ImageFilter.GaussianBlur(radius=3.2))
    glow = Image.new("RGBA", (CELL, CELL), (0, 0, 0, 0))
    gp = glow.load()
    gm = glow_mask.load()
    for y in range(CELL):
        for x in range(CELL):
            a = min(220, int(gm[x, y] * 1.15))
            if a > 8:
                gp[x, y] = (aura_rgb[0], aura_rgb[1], aura_rgb[2], a)

    # Crisp dark silhouette rim right around opaque body so shots pop over bright terrain/clouds
    dil = alpha.filter(ImageFilter.MaxFilter(3))
    rim = Image.new("RGBA", (CELL, CELL), (0, 0, 0, 0))
    rp = rim.load()
    dp = dil.load()
    ap = alpha.load()
    for y in range(CELL):
        for x in range(CELL):
            if dp[x, y] > 90 and ap[x, y] < 140:
                rp[x, y] = (rim_rgb[0], rim_rgb[1], rim_rgb[2], 235)

    out = Image.alpha_composite(glow, rim)
    return Image.alpha_composite(out, core_img)


def star_poly(cx, cy, r_out, r_in, n, rot=-math.pi / 2):
    pts = []
    for i in range(n * 2):
        a = rot + i * math.pi / n
        r = r_out if i % 2 == 0 else r_in
        pts.append((cx + math.cos(a) * r, cy + math.sin(a) * r))
    return pts


def paint_frame(idx):
    c = Image.new("RGBA", (CELL, CELL), (0, 0, 0, 0))
    d = ImageDraw.Draw(c)
    cx = cy = 32

    if idx == 0:  # Crimson Fan vulcan dart
        d.polygon([(32, 6), (44, 28), (38, 30), (42, 54), (32, 46), (22, 54), (26, 30), (20, 28)], fill=(255, 58, 48, 255))
        d.polygon([(32, 9), (39, 28), (35, 48), (32, 43), (29, 48), (25, 28)], fill=(255, 192, 76, 255))
        d.polygon([(32, 12), (35, 28), (32, 41), (29, 28)], fill=(255, 255, 255, 255))
        return add_aura_and_rim(c, (255, 72, 48))

    if idx == 1:  # Cobalt Lance prism spear
        d.polygon([(32, 3), (40, 16), (38, 56), (32, 60), (26, 56), (24, 16)], fill=(28, 152, 255, 255))
        d.polygon([(32, 18), (44, 26), (32, 34), (20, 26)], fill=(110, 228, 255, 255))
        d.rectangle([29, 8, 35, 55], fill=(186, 246, 255, 255))
        d.rectangle([31, 6, 33, 53], fill=(255, 255, 255, 255))
        return add_aura_and_rim(c, (42, 180, 255))

    if idx == 2:  # Jade Ripple crescent wave
        d.pieslice([6, 12, 58, 60], 200, 340, fill=(36, 226, 120, 255))
        d.pieslice([10, 20, 54, 66], 200, 340, fill=(0, 0, 0, 0))
        # Redraw clean layered crescent via polygons
        c = Image.new("RGBA", (CELL, CELL), (0, 0, 0, 0))
        d = ImageDraw.Draw(c)
        outer = [(cx + math.cos(a) * 26, 38 + math.sin(a) * 22) for a in [math.radians(t) for t in range(-162, -17, 8)]]
        inner = [(cx + math.cos(a) * 18, 43 + math.sin(a) * 13) for a in [math.radians(t) for t in range(-18, -163, -8)]]
        d.polygon(outer + inner, fill=(38, 232, 122, 255))
        outer2 = [(cx + math.cos(a) * 22, 37 + math.sin(a) * 18) for a in [math.radians(t) for t in range(-150, -29, 8)]]
        inner2 = [(cx + math.cos(a) * 17, 41 + math.sin(a) * 12) for a in [math.radians(t) for t in range(-30, -151, -8)]]
        d.polygon(outer2 + inner2, fill=(198, 255, 162, 255))
        d.ellipse([27, 15, 37, 23], fill=(255, 255, 255, 255))
        return add_aura_and_rim(c, (46, 240, 132))

    if idx == 3:  # Rose Ribbon plasma bead
        d.ellipse([14, 10, 50, 54], fill=(255, 42, 174, 255))
        d.ellipse([19, 15, 45, 49], fill=(255, 142, 228, 255))
        d.ellipse([24, 20, 40, 44], fill=(255, 255, 255, 255))
        return add_aura_and_rim(c, (255, 56, 188))

    if idx == 4:  # Orchid Fork stepped lightning head
        d.polygon([(32, 4), (44, 19), (36, 22), (46, 38), (35, 39), (40, 58), (24, 37), (33, 35), (21, 21), (30, 19)], fill=(232, 82, 255, 255))
        d.polygon([(32, 8), (39, 19), (33, 22), (40, 36), (31, 37), (35, 51), (28, 36), (34, 34), (26, 21)], fill=(255, 245, 255, 255))
        return add_aura_and_rim(c, (255, 98, 236))

    if idx == 5:  # Fuchsia Coil plasmoid
        d.polygon(star_poly(32, 32, 22, 11, 6), fill=(225, 40, 255, 255))
        d.ellipse([18, 18, 46, 46], fill=(255, 118, 196, 255))
        d.ellipse([24, 24, 40, 40], fill=(255, 255, 255, 255))
        return add_aura_and_rim(c, (230, 48, 255))

    if idx == 6:  # Amber Loom spindle
        d.polygon([(32, 5), (45, 32), (32, 59), (19, 32)], fill=(255, 166, 24, 255))
        d.polygon([(32, 11), (40, 32), (32, 53), (24, 32)], fill=(255, 228, 122, 255))
        d.ellipse([27, 27, 37, 37], fill=(255, 255, 255, 255))
        return add_aura_and_rim(c, (255, 184, 36))

    if idx == 7:  # Violet Gyre chakram
        for k in range(6):
            a0 = k * math.tau / 6
            a1 = a0 + 0.55
            p0 = (cx + math.cos(a0) * 14, cy + math.sin(a0) * 14)
            p1 = (cx + math.cos(a0 + 0.25) * 26, cy + math.sin(a0 + 0.25) * 26)
            p2 = (cx + math.cos(a1) * 17, cy + math.sin(a1) * 17)
            d.polygon([p0, p1, p2], fill=(138, 92, 255, 255))
        d.ellipse([14, 14, 50, 50], outline=(168, 238, 255, 255), width=5)
        d.ellipse([17, 17, 47, 47], outline=(255, 255, 255, 255), width=2)
        return add_aura_and_rim(c, (142, 96, 255))

    if idx == 8:  # Scarlet Hound missile
        d.polygon([(32, 5), (39, 17), (39, 44), (47, 54), (37, 50), (32, 58), (27, 50), (17, 54), (25, 44), (25, 17)], fill=(242, 72, 46, 255))
        d.polygon([(32, 6), (37, 16), (27, 16)], fill=(255, 236, 178, 255))
        d.rectangle([29, 17, 35, 45], fill=(246, 242, 236, 255))
        d.rectangle([31, 18, 33, 44], fill=(255, 255, 255, 255))
        d.ellipse([28, 49, 36, 59], fill=(255, 220, 96, 255))
        return add_aura_and_rim(c, (255, 88, 52))

    if idx == 9:  # Sapphire Torpedo
        d.polygon([(32, 3), (41, 16), (41, 47), (49, 56), (39, 54), (25, 54), (15, 56), (23, 47), (23, 16)], fill=(34, 128, 236, 255))
        d.rectangle([23, 21, 41, 26], fill=(255, 212, 92, 255))
        d.polygon([(32, 5), (38, 16), (26, 16)], fill=(214, 250, 255, 255))
        d.rectangle([29, 16, 35, 48], fill=(168, 236, 255, 255))
        d.rectangle([31, 10, 33, 47], fill=(255, 255, 255, 255))
        d.ellipse([27, 50, 37, 61], fill=(140, 245, 255, 255))
        return add_aura_and_rim(c, (38, 164, 255))

    if idx == 10:  # Verdant Mortar sonar shell
        d.ellipse([18, 8, 46, 50], fill=(32, 206, 118, 255))
        d.rectangle([16, 25, 48, 31], fill=(216, 255, 168, 255))
        d.polygon([(20, 44), (14, 56), (26, 52)], fill=(26, 156, 92, 255))
        d.polygon([(44, 44), (50, 56), (38, 52)], fill=(26, 156, 92, 255))
        d.ellipse([25, 14, 39, 38], fill=(238, 255, 242, 255))
        return add_aura_and_rim(c, (42, 232, 130))

    if idx == 11:  # Rose Lash Seeker
        d.polygon([(32, 5), (48, 27), (38, 34), (42, 54), (32, 46), (22, 54), (26, 34), (16, 27)], fill=(255, 46, 174, 255))
        d.polygon([(32, 10), (41, 26), (32, 42), (23, 26)], fill=(255, 168, 236, 255))
        d.ellipse([28, 17, 36, 29], fill=(255, 255, 255, 255))
        return add_aura_and_rim(c, (255, 62, 186))

    if idx == 12:  # Orchid Arc MIRV
        d.polygon([(32, 4), (36, 16), (45, 9), (42, 26), (46, 50), (32, 45), (18, 50), (22, 26), (19, 9), (28, 16)], fill=(216, 78, 255, 255))
        d.rectangle([28, 18, 36, 44], fill=(255, 182, 252, 255))
        d.rectangle([30, 14, 34, 42], fill=(255, 255, 255, 255))
        return add_aura_and_rim(c, (242, 96, 255))

    if idx == 13:  # Fuchsia Swarm Sphere
        d.polygon(star_poly(32, 32, 24, 12, 8), fill=(232, 42, 255, 255))
        d.ellipse([17, 17, 47, 47], fill=(255, 122, 198, 255))
        d.ellipse([23, 23, 41, 41], fill=(255, 255, 255, 255))
        return add_aura_and_rim(c, (242, 56, 255))

    if idx == 14:  # Topaz Net Drone
        d.polygon(star_poly(32, 32, 25, 13, 4, rot=-math.pi / 2), fill=(255, 172, 28, 255))
        d.polygon(star_poly(32, 32, 19, 10, 4, rot=-math.pi / 4), fill=(255, 224, 110, 255))
        d.ellipse([25, 25, 39, 39], fill=(255, 255, 255, 255))
        return add_aura_and_rim(c, (255, 192, 42))

    if idx == 15:  # Indigo Pendulum Gyre
        d.polygon([(32, 8), (54, 36), (45, 52), (32, 36), (19, 52), (10, 36)], fill=(128, 84, 255, 255))
        d.polygon([(32, 13), (47, 35), (42, 44), (32, 31), (22, 44), (17, 35)], fill=(182, 242, 255, 255))
        d.ellipse([28, 16, 36, 26], fill=(255, 255, 255, 255))
        return add_aura_and_rim(c, (138, 92, 255))

    if idx == 16:  # Enemy (a) Carrier [dumbToHome] - steel-cyan 2-stage MIRV booster with twin shoulder pods
        d.polygon([(32, 4), (40, 16), (41, 48), (48, 56), (24, 56), (16, 56), (23, 48), (24, 16)], fill=(68, 126, 176, 255))
        # Twin shoulder seeker darts ready to separate
        for sx in (17, 41):
            d.rectangle([sx, 22, sx + 6, 42], fill=(72, 228, 255, 255))
            d.polygon([(sx + 3, 16), (sx + 6, 22), (sx, 22)], fill=(255, 255, 255, 255))
        d.polygon([(32, 5), (38, 16), (26, 16)], fill=(162, 248, 255, 255))
        d.rectangle([28, 26, 36, 31], fill=(255, 92, 186, 255))
        d.rectangle([30, 16, 34, 48], fill=(232, 252, 255, 255))
        return add_aura_and_rim(c, (72, 224, 255))

    if idx == 17:  # Enemy (a) Split [splitHome] - agile cyan-magenta seeker dart
        d.polygon([(32, 10), (41, 26), (38, 48), (44, 54), (32, 49), (20, 54), (26, 48), (23, 26)], fill=(54, 216, 255, 255))
        d.polygon([(32, 12), (38, 24), (26, 24)], fill=(255, 96, 204, 255))
        d.rectangle([30, 24, 34, 46], fill=(255, 255, 255, 255))
        return add_aura_and_rim(c, (88, 232, 255))

    if idx == 18:  # Enemy (b) Carrier [homeToDumb] - brass-orange hazard cluster bus
        d.polygon([(32, 4), (43, 17), (43, 48), (50, 57), (14, 57), (21, 48), (21, 17)], fill=(198, 128, 52, 255))
        d.rectangle([22, 22, 42, 27], fill=(32, 28, 24, 255))
        d.rectangle([22, 32, 42, 37], fill=(255, 198, 68, 255))
        d.ellipse([26, 9, 38, 21], fill=(156, 255, 112, 255))
        d.ellipse([29, 12, 35, 18], fill=(255, 255, 255, 255))
        return add_aura_and_rim(c, (255, 156, 56))

    # idx == 19: Enemy (b) Split [splitDumb] - copper-crimson ballistic sub-rocket
    d.polygon([(32, 10), (39, 22), (39, 47), (45, 55), (32, 50), (19, 55), (25, 47), (25, 22)], fill=(236, 152, 74, 255))
    d.polygon([(32, 11), (38, 22), (26, 22)], fill=(255, 74, 68, 255))
    d.rectangle([30, 23, 34, 46], fill=(255, 246, 202, 255))
    return add_aura_and_rim(c, (255, 112, 64))


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    sheet = Image.new("RGBA", (CELL * COLS, CELL * ROWS), (0, 0, 0, 0))
    for i in range(COLS * ROWS):
        cell = paint_frame(i)
        sheet.paste(cell, ((i % COLS) * CELL, (i // COLS) * CELL))
    out_path = OUT / "catty-arsenal-shots.png"
    sheet.save(out_path, format="PNG", optimize=True)
    print(f"ARSENAL-ART-OK {out_path.name} ({out_path.stat().st_size} B)")


if __name__ == "__main__":
    main()
