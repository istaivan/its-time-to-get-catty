#!/usr/bin/env python3
"""
16-Bit SNES Cat-Breed Escort Sheet & Asymmetric Option Shot/Missile/Codicil Sheet Builder (v5.22)
Powered by `polyasset v1.33.0` (`D:\\DPS Polyasset UE5 Tool\\polyasset\\shmup.py`):
  1. `live/assets/cdn/catty-option-breeds.png` (320x256 transparent RGBA: 10 cols x 8 rows of 32x32 frames):
     - Crisp 2x-integer-scaled 16x16 Super Nintendo pixel-art cat heads cycling 10 lively frames at 200 ms
       (ear twitches, eye glances, blinks, sparkles, battle meow, purr squint, head perk) matching the
       miniature escort pilot animation rhythm of *Getting Even Cattier!* (`Cat Blaster II`).
     - Row 0: Siamese, Row 1: Calico, Row 2: Russian Blue, Row 3: Orange Tabby,
       Row 4: Tuxedo, Row 5: Persian, Row 6: Bengal, Row 7: Scottish Fold.
  2. `live/assets/cdn/catty-option-shots.png` (256x384 transparent RGBA: 4 cols x 6 rows of 64x64 frames):
     - Frames 0..7:   8 breed-exclusive regular-shot projectiles (appearing nowhere else in the game)
     - Frames 8..15:  8 breed-exclusive later kitten-missile projectiles (appearing nowhere else in the game)
     - Frames 16..23: 8 hidden Option codicil & secret easter-egg sprites (shimmer prism reticle,
                      gilded reliquary bell, rose-gold origami starling, clockwork radar terrier,
                      golden amber catnip scarab, azure 10x cat-candle, crescent whisker-cleaver blade,
                      solar/lunar dual-polarity halo ring)
  3. Runs lossless `oxipng -o 4 --strip safe` when present in `D:\\toolchains\\oxipng\\oxipng.exe`.
"""
from pathlib import Path
import subprocess
import sys
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parents[1]
CDN_DIR = ROOT / "live" / "assets" / "cdn"
POLYASSET_ROOT = Path(r"D:\DPS Polyasset UE5 Tool")
OXIPNG = Path(r"D:\toolchains\oxipng\oxipng.exe")

if POLYASSET_ROOT.is_dir() and str(POLYASSET_ROOT) not in sys.path:
    sys.path.insert(0, str(POLYASSET_ROOT))

from polyasset import shmup  # noqa: E402


def _pil_from_poly(pimg: shmup.Image) -> Image.Image:
    return Image.frombytes("RGBA", (pimg.width, pimg.height), pimg.rgba)


def _add_contrast_rim_and_glow(core: Image.Image, glow_rgb: tuple[int, int, int]) -> Image.Image:
    """Wrap a 64x64 option projectile in a crisp dark contrast rim + subtle chromatic corona."""
    alpha = core.getchannel("A")
    blur = alpha.filter(ImageFilter.GaussianBlur(radius=2.4))
    glow = Image.new("RGBA", core.size, (0, 0, 0, 0))
    gp = glow.load()
    bp = blur.load()
    for y in range(core.height):
        for x in range(core.width):
            a = min(195, int(bp[x, y] * 1.05))
            if a > 8:
                gp[x, y] = (glow_rgb[0], glow_rgb[1], glow_rgb[2], a)

    dil = alpha.filter(ImageFilter.MaxFilter(3))
    rim = Image.new("RGBA", core.size, (0, 0, 0, 0))
    rp = rim.load()
    dp = dil.load()
    ap = alpha.load()
    for y in range(core.height):
        for x in range(core.width):
            if dp[x, y] > 80 and ap[x, y] < 120:
                rp[x, y] = (14, 12, 24, 235)
    return Image.alpha_composite(Image.alpha_composite(glow, rim), core)


def build_breed_sheet() -> Path:
    sheet = Image.new("RGBA", (32 * 10, 32 * 8), (0, 0, 0, 0))
    for breed_idx in range(8):
        for frame_idx in range(10):
            cell = _pil_from_poly(shmup.render_snes_breed_frame(breed_idx, frame_idx))
            sheet.paste(cell, (frame_idx * 32, breed_idx * 32))
    out = CDN_DIR / "catty-option-breeds.png"
    sheet.save(out, format="PNG", optimize=True)
    return out


def build_option_shots_sheet() -> Path:
    glows = [
        (38, 224, 206),   # 0 Siamese Jade
        (255, 138, 92),   # 1 Calico Confetti
        (46, 236, 152),   # 2 Russian Blue Emerald Prism
        (255, 154, 38),   # 3 Orange Tabby Marmalade
        (236, 72, 112),   # 4 Tuxedo Bowtie Crimson/Silver
        (206, 142, 255),  # 5 Persian Lavender Static
        (142, 244, 78),   # 6 Bengal Predator Chartreuse/Gold
        (255, 206, 88),   # 7 Scottish Fold Honey Chime
    ]
    sheet = Image.new("RGBA", (64 * 4, 64 * 6), (0, 0, 0, 0))
    for slot in range(24):
        raw = _pil_from_poly(shmup.render_option_projectile(slot))
        styled = _add_contrast_rim_and_glow(raw, glows[slot % 8])
        col = slot % 4
        row = slot // 4
        sheet.paste(styled, (col * 64, row * 64))
    out = CDN_DIR / "catty-option-shots.png"
    sheet.save(out, format="PNG", optimize=True)
    return out


def main() -> None:
    CDN_DIR.mkdir(parents=True, exist_ok=True)
    breeds_png = build_breed_sheet()
    shots_png = build_option_shots_sheet()
    if OXIPNG.is_file():
        subprocess.run([str(OXIPNG), "-o", "4", "--strip", "safe", "-q", str(breeds_png), str(shots_png)], check=True)
    print(
        f"OPTIONS-ART-OK {breeds_png.name} ({breeds_png.stat().st_size} B) "
        f"{shots_png.name} ({shots_png.stat().st_size} B)"
    )


if __name__ == "__main__":
    main()
