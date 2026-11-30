"""Achievement icon generator for It's Time To Get Catty!

Rules honoured:
  * KEEP-FOREVER: Existing 256x256 PNGs in 'Achievement Icons/' (Grok's First Clear.png,
    Catty Mastery.png, Eighth Sector.png with the double-diamond '8') are NEVER overwritten.
  * Generates crisp 64x64 runtime twins of those 3 in live/assets/achievements/
    (firstClear.png, mastery.png, wave8.png).
  * Generates matching 256x256 Y8 portal PNGs ('Achievement Icons/<Title>.png') and
    64x64 in-game PNGs ('live/assets/achievements/<id>.png') for the 12 new achievements
    in the exact same cohesive house aesthetic: dark radial vignette background, warm/themed
    inner glow, and crisp nearest-neighbor upscaled pixel-art emblems composed from the game's
    own pixel sheets and original pixel art.
"""
import math
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
PORTAL_DIR = ROOT / "Achievement Icons"
RUNTIME_DIR = ROOT / "live" / "assets" / "achievements"
CDN_DIR = ROOT / "live" / "assets" / "cdn"

CATALOGUE = [
    ("firstClear",  "First Clear",          "crown",  (255, 200, 72)),
    ("mastery",     "Catty Mastery",        "stars",  (255, 214, 92)),
    ("wave8",       "Eighth Sector",        "eight",  (110, 224, 255)),
    ("firstSortie", "First Sortie",         "plane",  (102, 216, 255)),
    ("groundCrew",  "Ground Crew",          "target", (255, 132, 82)),
    ("bellRinger",  "Bell Ringer",          "bell",   (242, 196, 72)),
    ("fieldMedic",  "Field Medic",          "milk",   (152, 246, 178)),
    ("strayFriend", "Cloud Companion",      "cat",    (216, 176, 255)),
    ("sevenBells",  "Golden Chime",         "chime",  (255, 232, 122)),
    ("milkConvoy",  "Milk Convoy",          "convoy", (255, 168, 88)),
    ("tierEight",   "Overclocked",          "gear",   (122, 238, 255)),
    ("fullArsenal", "Four of a Kind",       "four",   (255, 110, 208)),
    ("bossRush",      "Three-Minute Menace",  "clock",     (255, 96, 108)),
    ("untouchable",   "Pristine Passage",     "shield",    (126, 255, 208)),
    ("nineLives",     "Nine Lives Intact",    "nine",      (255, 214, 128)),
    # v5.22 Purely Additive Expansion (15 -> 22): Options, Breeds, Secret Codicils, T/G Capsules, Missile Screen & 5-Tier Crown
    ("firstOption",   "Wingcat Escort",       "wingcat",   (112, 236, 255)),
    ("breedFive",     "Mixed Litter",         "litter5",   (255, 178, 104)),
    ("optionEight",   "Full Litter",          "orbit8",    (168, 255, 152)),
    ("secretCodicil", "Secret Codicil",       "codicil",   (255, 132, 224)),
    ("arsenalShift",  "Arsenal Connoisseur",  "capsules",  (236, 118, 255)),
    ("missileScreen", "Missile Screen",       "intercept", (255, 146, 76)),
    ("fiveOfAKind",   "Five of a Kind",       "five",      (255, 226, 112)),
]


def make_vignette(size, glow_rgb):
    """Dark midnight radial-vignette background matching Grok's 3 existing 256x256 icons."""
    img = Image.new("RGBA", (size, size), (10, 15, 26, 255))
    px = img.load()
    cx = cy = (size - 1) / 2.0
    max_r = size * 0.707
    gr, gg, gb = glow_rgb
    for y in range(size):
        for x in range(size):
            d = math.hypot(x - cx, y - cy) / max_r
            # Soft warm/themed center aura fading to deep slate-navy corners
            glow = max(0.0, 1.0 - d * 1.32) ** 2.1
            edge = min(1.0, d * 1.05) ** 1.6
            r = int(12 * (1 - edge * 0.45) + gr * glow * 0.40)
            g = int(19 * (1 - edge * 0.45) + gg * glow * 0.36)
            b = int(32 * (1 - edge * 0.40) + gb * glow * 0.40)
            px[x, y] = (min(255, r), min(255, g), min(255, b), 255)
    # Subtle pixel-style inner framing corner brackets
    d = ImageDraw.Draw(img)
    pad = max(3, size // 22)
    arm = max(6, size // 9)
    w = max(1, size // 85)
    col = (min(255, gr // 2 + 95), min(255, gg // 2 + 95), min(255, gb // 2 + 95), 185)
    for sx in (0, 1):
        for sy in (0, 1):
            x0 = pad if sx == 0 else size - 1 - pad
            y0 = pad if sy == 0 else size - 1 - pad
            dx = arm if sx == 0 else -arm
            dy = arm if sy == 0 else -arm
            d.line([(x0, y0), (x0 + dx, y0)], fill=col, width=w)
            d.line([(x0, y0), (x0, y0 + dy)], fill=col, width=w)
    return img


def outline_pixel_grid(grid):
    """Add crisp 1px dark outline around opaque pixels on a 32x32 pixel emblem."""
    w, h = grid.size
    src = grid.load()
    out = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    dst = out.load()
    for y in range(h):
        for x in range(w):
            if src[x, y][3] > 40:
                dst[x, y] = src[x, y]
            else:
                for dx, dy in ((-1, 0), (1, 0), (0, -1), (0, 1)):
                    nx, ny = x + dx, y + dy
                    if 0 <= nx < w and 0 <= ny < h and src[nx, ny][3] > 100:
                        dst[x, y] = (18, 16, 28, 255)
                        break
    return out


def draw_pixel_emblem(symbol):
    """Draw a crisp 32x32 pixel-art emblem for each of the 12 new achievements."""
    g = Image.new("RGBA", (32, 32), (0, 0, 0, 0))
    d = ImageDraw.Draw(g)

    if symbol == "plane":
        # First Sortie: Cyan-gold catfighter jet banking through a golden burst star
        d.polygon([(16, 3), (19, 12), (28, 18), (28, 21), (19, 19), (18, 25), (22, 28), (10, 28), (14, 25), (13, 19), (4, 21), (4, 18), (13, 12)], fill=(96, 216, 255, 255))
        d.rectangle([15, 7, 17, 14], fill=(255, 244, 190, 255))
        d.rectangle([15, 15, 17, 24], fill=(42, 130, 198, 255))
        # Twin golden laser bolts ahead + spark
        d.rectangle([11, 2, 12, 7], fill=(255, 218, 92, 255))
        d.rectangle([20, 2, 21, 7], fill=(255, 218, 92, 255))

    elif symbol == "target":
        # Ground Crew: Armored turret bunker inside a fiery tactical crosshair reticle
        d.rectangle([9, 13, 23, 24], fill=(166, 132, 98, 255))
        d.rectangle([11, 10, 21, 15], fill=(214, 178, 126, 255))
        d.rectangle([13, 16, 19, 19], fill=(38, 28, 28, 255))
        d.ellipse([4, 4, 27, 27], outline=(255, 112, 68, 255), width=2)
        d.rectangle([15, 1, 16, 7], fill=(255, 218, 102, 255))
        d.rectangle([15, 24, 16, 30], fill=(255, 218, 102, 255))
        d.rectangle([1, 15, 7, 16], fill=(255, 218, 102, 255))
        d.rectangle([24, 15, 30, 16], fill=(255, 218, 102, 255))

    elif symbol == "bell":
        # Bell Ringer: Extract bronze/gold bell from catty-medals.png + clapper & sound waves!
        medals_path = CDN_DIR / "catty-medals.png"
        if medals_path.exists():
            m = Image.open(medals_path).convert("RGBA").crop((64, 0, 96, 32))
            g.alpha_composite(m, (0, 0))
        # Golden bell silhouette + sound chimes on left/right
        d.polygon([(16, 5), (22, 9), (24, 21), (8, 21), (10, 9)], fill=(246, 196, 68, 255))
        d.rectangle([7, 20, 25, 23], fill=(255, 232, 138, 255))
        d.ellipse([14, 22, 18, 26], fill=(208, 126, 42, 255))
        d.arc([2, 8, 10, 20], 110, 250, fill=(255, 244, 180, 255), width=2)
        d.arc([22, 8, 30, 20], 290, 70, fill=(255, 244, 180, 255), width=2)

    elif symbol == "milk":
        # Field Medic: Classic cream-and-mint milk tin with bold emerald repair cross
        d.rectangle([9, 7, 23, 27], fill=(242, 244, 236, 255))
        d.rectangle([8, 5, 24, 8], fill=(182, 198, 210, 255))
        d.rectangle([8, 25, 24, 28], fill=(182, 198, 210, 255))
        d.rectangle([9, 11, 23, 23], fill=(56, 188, 122, 255))
        # Crisp white medic cross
        d.rectangle([15, 13, 17, 21], fill=(255, 255, 255, 255))
        d.rectangle([12, 16, 20, 18], fill=(255, 255, 255, 255))

    elif symbol == "cat":
        # Cloud Companion: Soft billowy cloud cradle with a peeking golden-eyed stray kitten
        for cx, cy, r in ((9, 22, 5), (16, 21, 6), (23, 22, 5), (13, 24, 5), (19, 24, 5)):
            d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(232, 240, 252, 255))
        # Stray cat head & pointy ears above cloud
        d.polygon([(9, 15), (9, 6), (14, 11)], fill=(214, 150, 88, 255))
        d.polygon([(23, 15), (23, 6), (18, 11)], fill=(214, 150, 88, 255))
        d.ellipse([9, 9, 23, 21], fill=(230, 168, 102, 255))
        d.rectangle([12, 13, 14, 15], fill=(118, 255, 164, 255))
        d.rectangle([18, 13, 20, 15], fill=(118, 255, 164, 255))
        d.rectangle([15, 16, 17, 17], fill=(255, 162, 182, 255))

    elif symbol == "chime":
        # Golden Chime: Radiant triple-tier rank-7 golden carillon chime with crown star
        for bx, by, sc in ((8, 15, 4), (24, 15, 4), (16, 11, 6)):
            d.polygon([(bx, by - sc), (bx + sc, by), (bx + sc + 1, by + sc + 2), (bx - sc - 1, by + sc + 2), (bx - sc, by)], fill=(255, 212, 74, 255))
            d.rectangle([bx - sc - 1, by + sc + 1, bx + sc + 1, by + sc + 3], fill=(255, 246, 176, 255))
        # Top 4-point sparkle
        d.polygon([(16, 1), (18, 4), (21, 5), (18, 6), (16, 9), (14, 6), (11, 5), (14, 4)], fill=(255, 255, 225, 255))
        # Rank 7 numeral bar dots at bottom
        for k in range(7):
            d.rectangle([5 + k * 3 + (1 if k >= 3 else 0), 27, 6 + k * 3 + (1 if k >= 3 else 0), 29], fill=(255, 232, 132, 255))

    elif symbol == "convoy":
        # Milk Convoy: Echelon formation of twin-engine B-25 milk haulers from catty-bombers.png!
        bomber_path = CDN_DIR / "catty-bombers.png"
        if bomber_path.exists():
            b0 = Image.open(bomber_path).convert("RGBA").crop((0, 0, 96, 56)).resize((22, 13), Image.Resampling.NEAREST)
            b1 = Image.open(bomber_path).convert("RGBA").crop((96, 0, 192, 56)).resize((22, 13), Image.Resampling.NEAREST)
            g.alpha_composite(b1, (1, 4))
            g.alpha_composite(b0, (9, 15))
        else:
            d.ellipse([4, 6, 22, 14], fill=(232, 140, 64, 255))
            d.ellipse([10, 17, 28, 25], fill=(244, 220, 170, 255))
        # Streak x5 pips
        for k in range(5):
            d.rectangle([4 + k * 5, 28, 7 + k * 5, 30], fill=(255, 226, 112, 255))

    elif symbol == "gear":
        # Overclocked: Electric cyan-and-crimson precision gear enclosing blazing red '8'
        for k in range(8):
            ang = k * math.pi / 4
            tx = int(round(16 + math.cos(ang) * 11.5))
            ty = int(round(16 + math.sin(ang) * 11.5))
            d.rectangle([tx - 2, ty - 2, tx + 2, ty + 2], fill=(110, 232, 255, 255))
        d.ellipse([6, 6, 26, 26], fill=(64, 178, 228, 255))
        d.ellipse([9, 9, 23, 23], fill=(18, 28, 46, 255))
        # Bold pixel '8' in overdrive crimson-gold
        d.rectangle([13, 10, 19, 22], fill=(255, 76, 88, 255))
        d.rectangle([15, 12, 17, 14], fill=(18, 28, 46, 255))
        d.rectangle([15, 18, 17, 20], fill=(18, 28, 46, 255))

    elif symbol == "four":
        # Four of a Kind: All 4 classic vector emblems in 4 quadrants!
        # Top-Left: Cyan Wide Ellipse (W8), Top-Right: Gold Cross (H8),
        # Bot-Left: Mint Pentagon (S8), Bot-Right: Coral Diamond (F8)
        d.ellipse([2, 5, 14, 12], outline=(121, 229, 245, 255), width=2)
        d.rectangle([21, 3, 25, 14], fill=(255, 213, 117, 255))
        d.rectangle([18, 7, 28, 10], fill=(255, 213, 117, 255))
        d.polygon([(8, 18), (14, 22), (12, 29), (4, 29), (2, 22)], outline=(146, 232, 166, 255), width=2)
        d.polygon([(23, 18), (29, 24), (23, 30), (17, 24)], outline=(255, 130, 196, 255), width=2)
        # Center star nexus
        d.rectangle([15, 15, 17, 17], fill=(255, 255, 240, 255))

    elif symbol == "clock":
        # Three-Minute Menace: Arcade caravan stopwatch + crimson boss skull/horns crest
        d.rectangle([13, 2, 19, 5], fill=(255, 212, 108, 255))
        d.ellipse([5, 6, 27, 28], fill=(224, 68, 84, 255))
        d.ellipse([8, 9, 24, 25], fill=(24, 22, 38, 255))
        # Clock hands reading 3:00 + 5 defeated boss pips
        d.rectangle([15, 11, 17, 18], fill=(255, 236, 150, 255))
        d.rectangle([15, 16, 22, 18], fill=(255, 112, 112, 255))
        for k in range(5):
            ang = -math.pi / 2 + k * (2 * math.pi / 5)
            px_x = int(round(16 + math.cos(ang) * 6))
            px_y = int(round(17 + math.sin(ang) * 6))
            d.rectangle([px_x, px_y, px_x + 1, px_y + 1], fill=(126, 248, 255, 255))

    elif symbol == "shield":
        # Pristine Passage: Faceted emerald-cyan pentagonal force-aegis with gleaming crown facet
        d.polygon([(16, 3), (28, 9), (25, 23), (16, 29), (7, 23), (4, 9)], fill=(58, 214, 178, 255))
        d.polygon([(16, 6), (25, 11), (22, 21), (16, 26), (10, 21), (7, 11)], fill=(138, 255, 224, 255))
        d.polygon([(16, 9), (21, 13), (16, 22), (11, 13)], fill=(236, 255, 250, 255))

    elif symbol == "nine":
        # Nine Lives Intact: Golden cat crest crowned with a bold pixel '9' and halo
        d.ellipse([8, 2, 24, 6], outline=(255, 238, 152, 255), width=2)
        d.polygon([(6, 16), (7, 7), (13, 12)], fill=(238, 176, 84, 255))
        d.polygon([(26, 16), (25, 7), (19, 12)], fill=(238, 176, 84, 255))
        d.ellipse([6, 11, 26, 28], fill=(250, 198, 102, 255))
        # Crisp royal '9' blazoned on chest/forehead medallion
        d.rectangle([13, 14, 19, 25], fill=(42, 26, 48, 255))
        d.rectangle([14, 15, 18, 19], fill=(255, 248, 214, 255))
        d.rectangle([15, 16, 17, 18], fill=(42, 26, 48, 255))
        d.rectangle([17, 19, 18, 24], fill=(255, 248, 214, 255))
        d.rectangle([14, 23, 18, 24], fill=(255, 248, 214, 255))

    elif symbol == "wingcat":
        # Wingcat Escort: Concentric double-circle 'O' Option halo + miniature escort ship & Siamese kitten head
        d.ellipse([3, 3, 28, 28], outline=(102, 236, 255, 255), width=2)
        d.ellipse([8, 8, 23, 23], outline=(255, 216, 104, 255), width=1)
        # Mini escort wings at bottom + 16-bit kitten head at y - 8
        d.polygon([(16, 15), (25, 24), (19, 24), (16, 27), (13, 24), (7, 24)], fill=(72, 196, 246, 255))
        d.polygon([(11, 13), (11, 7), (14, 10)], fill=(92, 56, 44, 255))
        d.polygon([(21, 13), (21, 7), (18, 10)], fill=(92, 56, 44, 255))
        d.ellipse([11, 9, 21, 18], fill=(244, 228, 202, 255))
        d.rectangle([13, 12, 19, 16], fill=(92, 56, 44, 255))
        d.rectangle([13, 12, 14, 13], fill=(56, 224, 255, 255))
        d.rectangle([18, 12, 19, 13], fill=(56, 224, 255, 255))

    elif symbol == "litter5":
        # Mixed Litter: 5 distinct 16-bit cat-breed heads in a pentagonal squadron wreath
        breeds_5 = [
            (16, 6,  (242, 226, 198), (84, 48, 38),   (48, 216, 248)),   # Siamese
            (25, 13, (248, 242, 232), (236, 128, 38), (118, 218, 72)),   # Calico
            (22, 24, (240, 144, 40),  (156, 62, 16),  (248, 224, 62)),   # Orange Tabby
            (10, 24, (46, 50, 68),    (248, 248, 255),(192, 242, 64)),   # Tuxedo
            (7,  13, (124, 142, 178), (178, 196, 226),(38, 232, 138)),   # Russian Blue
        ]
        d.ellipse([7, 7, 25, 25], outline=(255, 212, 118, 200), width=1)
        for cx, cy, coat, ear_c, eye_c in breeds_5:
            d.polygon([(cx - 4, cy), (cx - 4, cy - 5), (cx - 1, cy - 2)], fill=(*ear_c, 255))
            d.polygon([(cx + 4, cy), (cx + 4, cy - 5), (cx + 1, cy - 2)], fill=(*ear_c, 255))
            d.rectangle([cx - 4, cy - 2, cx + 4, cy + 4], fill=(*coat, 255))
            d.rectangle([cx - 1, cy + 1, cx + 1, cy + 3], fill=(*ear_c, 255))
            d.point((cx - 2, cy), fill=(*eye_c, 255))
            d.point((cx + 2, cy), fill=(*eye_c, 255))

    elif symbol == "orbit8":
        # Full Litter: Central hero wing surrounded by all 8 orbiting kitten-option escorts
        d.ellipse([4, 4, 28, 28], outline=(110, 238, 178, 220), width=1)
        d.polygon([(16, 11), (20, 19), (16, 17), (12, 19)], fill=(255, 244, 196, 255))
        ring_cols = [
            (64, 226, 214), (255, 144, 88), (64, 236, 152), (255, 168, 42),
            (236, 78, 112), (212, 148, 255), (146, 246, 82), (255, 222, 108),
        ]
        for k in range(8):
            ang = -math.pi / 2 + k * (math.pi / 4)
            ox = int(round(16 + math.cos(ang) * 11.2))
            oy = int(round(16 + math.sin(ang) * 11.2))
            rc = ring_cols[k]
            d.rectangle([ox - 2, oy - 2, ox + 2, oy + 2], fill=(*rc, 255))
            d.point((ox - 2, oy - 3), fill=(*rc, 255))
            d.point((ox + 2, oy - 3), fill=(*rc, 255))
            d.point((ox, oy), fill=(255, 255, 255, 255))

    elif symbol == "codicil":
        # Secret Codicil: Hidden prism target reticle cracking open to unleash a Rose-Gold Origami Starling
        d.polygon([(16, 2), (29, 15), (16, 28), (3, 15)], outline=(124, 244, 255, 255), width=1)
        d.rectangle([15, 1, 17, 6], fill=(124, 244, 255, 255))
        d.rectangle([15, 25, 17, 30], fill=(124, 244, 255, 255))
        d.rectangle([1, 14, 6, 16], fill=(124, 244, 255, 255))
        d.rectangle([25, 14, 30, 16], fill=(124, 244, 255, 255))
        # Rose-gold starling soaring out of center prism
        d.polygon([(16, 7), (19, 13), (27, 10), (20, 17), (18, 24), (16, 20), (14, 24), (12, 17), (5, 10), (13, 13)], fill=(255, 118, 188, 255))
        d.polygon([(16, 8), (18, 14), (23, 12), (17, 17), (15, 17), (9, 12), (14, 14)], fill=(255, 224, 112, 255))
        d.rectangle([15, 9, 17, 12], fill=(255, 255, 255, 255))

    elif symbol == "capsules":
        # Arsenal Connoisseur: Twin interlocking 'T' octagonal Shot & 'G' diamond Missile cycling capsules
        d.polygon([(6, 5), (13, 5), (16, 8), (16, 15), (13, 18), (6, 18), (3, 15), (3, 8)], fill=(236, 54, 164, 255))
        d.rectangle([6, 8, 13, 10], fill=(255, 255, 255, 255))
        d.rectangle([9, 8, 10, 15], fill=(255, 255, 255, 255))
        d.polygon([(22, 11), (29, 19), (22, 28), (15, 19)], fill=(48, 168, 255, 255))
        d.polygon([(22, 14), (25, 20), (22, 25), (19, 20)], fill=(255, 232, 116, 255))
        d.rectangle([21, 16, 23, 23], fill=(255, 255, 255, 255))

    elif symbol == "intercept":
        # Missile Screen: Enemy warhead cleaved in half by an intercepting flak starburst
        d.polygon([(7, 24), (13, 18), (15, 21), (10, 27)], fill=(184, 126, 68, 255))
        d.polygon([(20, 11), (26, 5), (27, 11), (23, 14)], fill=(76, 212, 255, 255))
        # Bright golden-crimson flak starburst at intercept midpoint
        d.polygon([(16, 4), (19, 12), (28, 12), (21, 17), (24, 26), (16, 20), (8, 26), (11, 17), (4, 12), (13, 12)], fill=(255, 136, 52, 255))
        d.polygon([(16, 8), (18, 13), (24, 14), (19, 17), (20, 22), (16, 18), (12, 22), (13, 17), (8, 14), (14, 13)], fill=(255, 238, 132, 255))
        d.rectangle([15, 14, 17, 16], fill=(255, 255, 255, 255))

    elif symbol == "five":
        # Five of a Kind: All 5 HUD vector tier emblems in a royal pentagon crown (W8, H8, O8, S8, F8)
        # Top center: 'O8' Concentric double-circle (Rainbow-Gold/Cyan)
        d.ellipse([11, 2, 21, 12], outline=(255, 226, 112, 255), width=2)
        d.ellipse([14, 5, 18, 9], outline=(116, 244, 255, 255), width=1)
        # Upper-left: 'W8' Cyan Wide Ellipse
        d.ellipse([1, 10, 11, 16], outline=(121, 229, 245, 255), width=2)
        # Upper-right: 'H8' Gold Cross
        d.rectangle([24, 9, 27, 18], fill=(255, 213, 117, 255))
        d.rectangle([21, 12, 30, 15], fill=(255, 213, 117, 255))
        # Lower-left: 'S8' Mint Pentagon
        d.polygon([(7, 20), (12, 23), (10, 29), (4, 29), (2, 23)], outline=(146, 232, 166, 255), width=2)
        # Lower-right: 'F8' Coral Diamond
        d.polygon([(24, 20), (29, 25), (24, 30), (19, 25)], outline=(255, 130, 196, 255), width=2)
        # Center star nexus
        d.rectangle([15, 16, 17, 18], fill=(255, 255, 255, 255))

    return outline_pixel_grid(g)


def compose_portal_icon(symbol, glow_rgb):
    bg = make_vignette(256, glow_rgb)
    emblem32 = draw_pixel_emblem(symbol)
    # Crisp 6x nearest-neighbor upscale (192x192) centered on the 256x256 vignette
    big = emblem32.resize((192, 192), resample=Image.Resampling.NEAREST)
    # Soft dark drop-shadow behind pixel emblem
    shadow = Image.new("RGBA", (192, 192), (0, 0, 0, 0))
    sp = shadow.load()
    bp = big.load()
    for y in range(192):
        for x in range(192):
            if bp[x, y][3] > 0:
                sp[x, y] = (6, 8, 16, 150)
    bg.alpha_composite(shadow, (32, 38))
    bg.alpha_composite(big, (32, 32))
    return bg


def downsample_runtime_icon(portal_img):
    """Produce a sharp 64x64 runtime icon from the 256x256 portal icon."""
    return portal_img.resize((64, 64), resample=Image.Resampling.NEAREST)


def main():
    PORTAL_DIR.mkdir(parents=True, exist_ok=True)
    RUNTIME_DIR.mkdir(parents=True, exist_ok=True)

    preserved = 0
    created_portal = 0
    created_runtime = 0

    for ach_id, title, symbol, glow_rgb in CATALOGUE:
        portal_path = PORTAL_DIR / f"{title}.png"
        runtime_path = RUNTIME_DIR / f"{ach_id}.png"

        if portal_path.exists():
            # KEEP-FOREVER: Never overwrite Grok's 3 existing 256x256 icons!
            portal_img = Image.open(portal_path).convert("RGBA")
            assert portal_img.size == (256, 256), f"Unexpected size on {portal_path}: {portal_img.size}"
            preserved += 1
        else:
            portal_img = compose_portal_icon(symbol, glow_rgb)
            portal_img.save(portal_path, format="PNG", optimize=True)
            created_portal += 1

        runtime_img = downsample_runtime_icon(portal_img)
        runtime_img.save(runtime_path, format="PNG", optimize=True)
        created_runtime += 1

    print(f"ACHIEVEMENTS-ART-OK preserved_portal={preserved} new_portal={created_portal} runtime_64={created_runtime}")


if __name__ == "__main__":
    main()
