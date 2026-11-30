"""Ordnance-intercept numeral bitmap font and 4-tier scaling missile-explosion spritesheet.

Outputs (RGBA PNGs + Phaser BitmapFont XML in live/assets/cdn):
  * catty-ordnance.png + catty-ordnance.xml
      Chamfered military-stencil / amber-cyan nixie ordnance counter numerals (0-9, +, ,).
      Distinct from Russo One (standard kills), Faster One (naval sinks),
      catty-intaglio (bell medals), and catty-ruled (milk-run hauls).
  * catty-missile-blasts.png
      5 columns (animation frames 0..4) x 4 rows (escalating explosion tiers 0..3),
      each cell 96x96 px (total 480x384):
        Row 0: Compact flak-burst pop (split-missile intercept)
        Row 1: Standard warhead fireball + shock ring (boss / SCUD missile intercept)
        Row 2: Twin-ring MIRV carrier concussion + shrapnel spokes (pre-split carrier intercept)
        Row 3: Grand star-core Mach shockwave + radial sub-detonations (chain / heavy intercept)
"""
import math
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

OUT = Path(__file__).resolve().parents[1] / "live" / "assets" / "cdn"

# --- Part 1: Distinctive Ordnance-Intercept Bitmap Font (catty-ordnance) ---
CELL_W, CELL_H = 38, 54
ADVANCE = 34
GLYPHS = "0123456789+,"

# 7-segment + center-split chamfered military stencil definitions on a (0..28, 0..44) glyph box
# Segments: T (top), TL (top-left), TR (top-right), M (middle), BL (bot-left), BR (bot-right), B (bottom)
SEG_BOXES = {
    "T":  [(5, 1), (23, 1), (26, 4), (22, 8), (6, 8), (2, 4)],
    "B":  [(6, 36), (22, 36), (26, 40), (23, 43), (5, 43), (2, 40)],
    "M":  [(5, 19), (23, 19), (26, 22), (23, 25), (5, 25), (2, 22)],
    "TL": [(1, 6), (4, 3), (8, 7), (8, 18), (4, 20), (1, 18)],
    "TR": [(24, 3), (27, 6), (27, 18), (24, 20), (20, 18), (20, 7)],
    "BL": [(1, 26), (4, 24), (8, 26), (8, 37), (4, 41), (1, 38)],
    "BR": [(24, 24), (27, 26), (27, 38), (24, 41), (20, 37), (20, 26)],
}

DIGIT_SEGS = {
    "0": ["T", "TL", "TR", "BL", "BR", "B"],
    "1": ["TR", "BR"],
    "2": ["T", "TR", "M", "BL", "B"],
    "3": ["T", "TR", "M", "BR", "B"],
    "4": ["TL", "TR", "M", "BR"],
    "5": ["T", "TL", "M", "BR", "B"],
    "6": ["T", "TL", "M", "BL", "BR", "B"],
    "7": ["T", "TR", "BR"],
    "8": ["T", "TL", "TR", "M", "BL", "BR", "B"],
    "9": ["T", "TL", "TR", "M", "BR", "B"],
}


def draw_glyph_mask(ch):
    img = Image.new("L", (CELL_W, CELL_H), 0)
    d = ImageDraw.Draw(img)
    ox, oy = 5, 5
    if ch in DIGIT_SEGS:
        for seg in DIGIT_SEGS[ch]:
            pts = [(ox + x, oy + y) for (x, y) in SEG_BOXES[seg]]
            d.polygon(pts, fill=255)
        if ch == "1":
            # Stencil nose flag + armored base plate on '1' so its width balances cleanly
            d.polygon([(ox + 12, oy + 6), (ox + 20, oy + 2), (ox + 20, oy + 10), (ox + 12, oy + 12)], fill=255)
            d.polygon([(ox + 10, oy + 37), (ox + 27, oy + 37), (ox + 27, oy + 43), (ox + 10, oy + 43)], fill=255)
        if ch == "0":
            # Diagonal ordnance target-reticle slash inside '0'
            d.polygon([(ox + 9, oy + 31), (ox + 19, oy + 12), (ox + 21, oy + 14), (ox + 11, oy + 33)], fill=255)
        if ch == "7":
            # Short left serif spur on '7'
            d.polygon([(ox + 2, oy + 4), (ox + 8, oy + 4), (ox + 8, oy + 12), (ox + 2, oy + 10)], fill=255)
        # Signature military stencil bridge cuts (horizontal & vertical micro-gaps)
        d.rectangle([ox + 13, oy + 0, ox + 14, oy + 44], fill=0)
        d.rectangle([ox + 0, oy + 21, ox + 28, oy + 22], fill=0)
    elif ch == "+":
        d.polygon([(ox + 11, oy + 10), (ox + 17, oy + 10), (ox + 17, oy + 34), (ox + 11, oy + 34)], fill=255)
        d.polygon([(ox + 3, oy + 19), (ox + 25, oy + 19), (ox + 25, oy + 25), (ox + 3, oy + 25)], fill=255)
        d.rectangle([ox + 13, oy + 19, ox + 15, oy + 25], fill=0)
    elif ch == ",":
        d.polygon([(ox + 11, oy + 33), (ox + 19, oy + 33), (ox + 17, oy + 42), (ox + 9, oy + 46)], fill=255)
    return img


def build_ordnance_font():
    sheet_w = CELL_W * len(GLYPHS)
    sheet_h = CELL_H
    sheet = Image.new("RGBA", (sheet_w, sheet_h), (0, 0, 0, 0))

    for idx, ch in enumerate(GLYPHS):
        mask = draw_glyph_mask(ch)
        cell = Image.new("RGBA", (CELL_W, CELL_H), (0, 0, 0, 0))
        px_m = mask.load()

        # 1. Outer gunmetal-crimson armor outline + 2px drop shadow
        outline = mask.filter(ImageFilter.MaxFilter(5))
        shadow = Image.new("RGBA", (CELL_W, CELL_H), (0, 0, 0, 0))
        sh_px = shadow.load()
        out_px = outline.load()
        for y in range(CELL_H):
            for x in range(CELL_W):
                if x >= 2 and y >= 2 and out_px[x - 2, y - 2] > 0:
                    sh_px[x, y] = (14, 18, 28, 225)
        cell = Image.alpha_composite(cell, shadow)

        rim = Image.new("RGBA", (CELL_W, CELL_H), (0, 0, 0, 0))
        rim_px = rim.load()
        for y in range(CELL_H):
            for x in range(CELL_W):
                if out_px[x, y] > 0:
                    rim_px[x, y] = (32, 22, 42, 250)
        cell = Image.alpha_composite(cell, rim)

        # 2. Inner face: vibrant split-horizon phosphor gradient (electric ice-cyan top -> solar amber-gold bottom)
        #    with crisp scanline micro-striping and white-hot inner bevel!
        inner = mask.filter(ImageFilter.MinFilter(3))
        in_px = inner.load()
        face = Image.new("RGBA", (CELL_W, CELL_H), (0, 0, 0, 0))
        f_px = face.load()
        for y in range(CELL_H):
            t = max(0.0, min(1.0, (y - 6) / 38.0))
            if t < 0.46:
                k = t / 0.46
                r = int(130 + 125 * k)
                g = int(248 + 7 * k)
                b = int(255 - 75 * k)
            else:
                k = (t - 0.46) / 0.54
                r = 255
                g = int(242 - 96 * k)
                b = int(140 - 112 * k)
            # Crisp 3px arcade raster bar accent
            if y % 3 == 0:
                r = min(255, r + 18)
                g = min(255, g + 18)
                b = min(255, b + 18)
            for x in range(CELL_W):
                if px_m[x, y] > 0:
                    if in_px[x, y] == 0 and y < 27:
                        # Specular top-edge highlight
                        f_px[x, y] = (255, 255, 245, 255)
                    else:
                        f_px[x, y] = (r, g, b, 255)
        cell = Image.alpha_composite(cell, face)
        sheet.paste(cell, (idx * CELL_W, 0))

    png_path = OUT / "catty-ordnance.png"
    xml_path = OUT / "catty-ordnance.xml"
    sheet.save(png_path, format="PNG", optimize=True)

    chars_xml = []
    for i, ch in enumerate(GLYPHS):
        adv = 20 if ch == "," else (28 if ch == "+" else ADVANCE)
        chars_xml.append(
            f'<char id="{ord(ch)}" x="{i * CELL_W}" y="0" width="{CELL_W}" height="{CELL_H}" '
            f'xoffset="0" yoffset="0" xadvance="{adv}" page="0" chnl="15"/>'
        )
    xml_text = (
        '<?xml version="1.0"?>\n<font>\n'
        f'<info face="CattyOrdnance" size="{CELL_H}" bold="1" italic="0" charset="" unicode="1" '
        'stretchH="100" smooth="0" aa="0" padding="0,0,0,0" spacing="0,0" outline="0"/>\n'
        f'<common lineHeight="{CELL_H}" base="{CELL_H - 5}" scaleW="{sheet_w}" scaleH="{CELL_H}" pages="1" packed="0"/>\n'
        '<pages><page id="0" file="catty-ordnance.png"/></pages>\n'
        f'<chars count="{len(GLYPHS)}">\n' + "\n".join(chars_xml) + "\n</chars>\n</font>\n"
    )
    xml_path.write_text(xml_text, encoding="utf-8")
    return png_path, xml_path


# --- Part 2: 4-Tier x 5-Frame Scaling Missile Explosion Spritesheet (catty-missile-blasts.png) ---
BLAST_CELL = 96
BLAST_COLS = 5
BLAST_ROWS = 4


def quantize_pixel_art(cell_img, pixel_grid):
    """Downsample onto a crisp pixel-art grid then nearest-neighbor upscale to 96x96 with dark pixel rim."""
    small = cell_img.resize((pixel_grid, pixel_grid), resample=Image.Resampling.BILINEAR)
    sp = small.load()
    # Clean alpha threshold + crisp pixel-art dark smoke outline on outer silhouette
    outlined = Image.new("RGBA", (pixel_grid, pixel_grid), (0, 0, 0, 0))
    op = outlined.load()
    for y in range(pixel_grid):
        for x in range(pixel_grid):
            r, g, b, a = sp[x, y]
            if a >= 46:
                # Quantize color channels slightly for authentic 16-bit arcade palette crunch
                qr = min(255, (r // 16) * 16 + 8)
                qg = min(255, (g // 16) * 16 + 8)
                qb = min(255, (b // 16) * 16 + 8)
                qa = 255 if a > 96 else 185
                op[x, y] = (qr, qg, qb, qa)
            else:
                # 4-neighbor silhouette check for crisp 1px dark charcoal rim
                near = False
                for dx, dy in ((-1, 0), (1, 0), (0, -1), (0, 1)):
                    nx, ny = x + dx, y + dy
                    if 0 <= nx < pixel_grid and 0 <= ny < pixel_grid and sp[nx, ny][3] >= 80:
                        near = True
                        break
                if near:
                    op[x, y] = (24, 16, 28, 210)
    return outlined.resize((BLAST_CELL, BLAST_CELL), resample=Image.Resampling.NEAREST)


def draw_star(draw, cx, cy, r_outer, r_inner, points, angle0, fill):
    pts = []
    for i in range(points * 2):
        ang = angle0 + i * math.pi / points
        rad = r_outer if i % 2 == 0 else r_inner
        pts.append((cx + math.cos(ang) * rad, cy + math.sin(ang) * rad))
    draw.polygon(pts, fill=fill)


def build_missile_blasts():
    sheet = Image.new("RGBA", (BLAST_CELL * BLAST_COLS, BLAST_CELL * BLAST_ROWS), (0, 0, 0, 0))
    cx = cy = BLAST_CELL / 2.0

    # Tier configs: (base_radius, spokes, shock_rings, sub_puffs, palette_theme)
    tiers = [
        # Row 0: Tier 0 - Compact Flak Pop (split-missile)
        {"rad": 16, "spokes": 6, "rings": 1, "puffs": 4, "grid": 32,
         "hot": (255, 255, 235, 255), "mid": (120, 238, 255, 255), "outer": (255, 168, 72, 240), "smoke": (84, 72, 98, 220)},
        # Row 1: Tier 1 - Standard Warhead Fireball (standard boss / SCUD missile)
        {"rad": 24, "spokes": 8, "rings": 1, "puffs": 7, "grid": 36,
         "hot": (255, 255, 224, 255), "mid": (255, 206, 78, 255), "outer": (244, 86, 52, 245), "smoke": (76, 54, 68, 225)},
        # Row 2: Tier 2 - MIRV Carrier Twin-Ring Concussion (pre-split carrier missile)
        {"rad": 33, "spokes": 10, "rings": 2, "puffs": 10, "grid": 42,
         "hot": (255, 255, 245, 255), "mid": (255, 224, 102, 255), "outer": (255, 72, 118, 250), "smoke": (68, 46, 82, 230)},
        # Row 3: Tier 3 - Grand Star-Core Mach Shockwave (high-chain / heavy cluster intercept)
        {"rad": 42, "spokes": 12, "rings": 3, "puffs": 14, "grid": 48,
         "hot": (255, 255, 255, 255), "mid": (150, 248, 255, 255), "outer": (255, 64, 176, 252), "smoke": (62, 42, 92, 235)},
    ]

    for row, cfg in enumerate(tiers):
        R = cfg["rad"]
        for col in range(BLAST_COLS):
            # Animation progress p in [0..1] across 5 frames
            p = col / (BLAST_COLS - 1)
            cell = Image.new("RGBA", (BLAST_CELL, BLAST_CELL), (0, 0, 0, 0))
            d = ImageDraw.Draw(cell)

            # Expanding shockwave rings
            for r_idx in range(cfg["rings"]):
                ring_p = max(0.0, min(1.0, p * 1.18 - r_idx * 0.16))
                if ring_p <= 0.02:
                    continue
                rr = R * (0.42 + 0.66 * ring_p) - r_idx * 4
                width = max(2, int((4 - r_idx) * (1.1 - ring_p * 0.65)))
                ring_col = cfg["mid"] if r_idx == 0 else cfg["outer"]
                alpha = int(245 * (1.0 - ring_p * 0.72))
                rc = (ring_col[0], ring_col[1], ring_col[2], max(0, alpha))
                if rr > 3 and alpha > 35:
                    d.ellipse([cx - rr, cy - rr, cx + rr, cy + rr], outline=rc, width=width)

            # Dark smoke billows (grow in frames 1..4)
            if col >= 1:
                for k in range(cfg["puffs"]):
                    ang = (k / cfg["puffs"]) * math.tau + row * 0.37
                    dist = R * (0.28 + 0.58 * p) * (0.82 + 0.24 * ((k * 7) % 3) / 2.0)
                    pr = R * (0.26 + 0.12 * ((k + col) % 3)) * (1.08 - 0.38 * p)
                    px_x = cx + math.cos(ang) * dist
                    px_y = cy + math.sin(ang) * dist
                    sm_a = int(cfg["smoke"][3] * (1.0 - max(0.0, p - 0.55) * 1.45))
                    if pr > 1.5 and sm_a > 30:
                        sc = (cfg["smoke"][0], cfg["smoke"][1], cfg["smoke"][2], sm_a)
                        d.ellipse([px_x - pr, px_y - pr, px_x + pr, px_y + pr], fill=sc)

            # Shrapnel / plasma star spokes (peak at frames 0..2, break into flying sparks at 3..4)
            if col <= 3:
                star_r = R * (0.78 + 0.32 * math.sin(p * math.pi))
                inner_r = star_r * (0.34 if col <= 1 else 0.22)
                draw_star(d, cx, cy, star_r, inner_r, cfg["spokes"], row * 0.2 + col * 0.14, cfg["outer"])
            if col >= 2:
                # Radial shrapnel embers flying outward
                for k in range(cfg["spokes"]):
                    ang = (k / cfg["spokes"]) * math.tau + 0.19
                    dist = R * (0.48 + 0.56 * p)
                    er = max(1.6, (2.2 + row * 0.55) * (1.15 - p * 0.6))
                    ex = cx + math.cos(ang) * dist
                    ey = cy + math.sin(ang) * dist
                    ea = int(250 * (1.05 - p * 0.78))
                    if ea > 40:
                        d.ellipse([ex - er, ey - er, ex + er, ey + er], fill=(255, 224, 118, ea))

            # Scalloped mid-fireball lobes (frames 0..3)
            if col <= 3:
                mid_scale = [0.68, 0.92, 0.74, 0.44][col]
                mr = R * 0.66 * mid_scale
                d.ellipse([cx - mr, cy - mr, cx + mr, cy + mr], fill=cfg["mid"])
                lobes = 5 + row * 2
                for k in range(lobes):
                    ang = (k / lobes) * math.tau + col * 0.3
                    lx = cx + math.cos(ang) * mr * 0.62
                    ly = cy + math.sin(ang) * mr * 0.62
                    lr = mr * 0.52
                    d.ellipse([lx - lr, ly - lr, lx + lr, ly + lr], fill=cfg["mid"])

            # Brilliant white-hot Mach core + cross-flare on Tier 2 & 3 (frames 0..2)
            if col <= 2:
                core_r = R * [0.46, 0.54, 0.30][col]
                d.ellipse([cx - core_r, cy - core_r, cx + core_r, cy + core_r], fill=cfg["hot"])
                if row >= 2 and col <= 1:
                    flare = R * (1.06 if row == 3 else 0.88)
                    thick = 3 if row == 3 else 2
                    d.polygon([(cx - flare, cy), (cx, cy - thick), (cx + flare, cy), (cx, cy + thick)], fill=cfg["hot"])
                    d.polygon([(cx, cy - flare), (cx + thick, cy), (cx, cy + flare), (cx - thick, cy)], fill=cfg["hot"])

            crisp = quantize_pixel_art(cell, cfg["grid"])
            sheet.paste(crisp, (col * BLAST_CELL, row * BLAST_CELL))

    out_path = OUT / "catty-missile-blasts.png"
    sheet.save(out_path, format="PNG", optimize=True)
    return out_path


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    f_png, f_xml = build_ordnance_font()
    b_png = build_missile_blasts()
    print(f"ORDNANCE-OK font={f_png.name} ({f_png.stat().st_size} B) xml={f_xml.name} ({f_xml.stat().st_size} B) blasts={b_png.name} ({b_png.stat().st_size} B)")


if __name__ == "__main__":
    main()
