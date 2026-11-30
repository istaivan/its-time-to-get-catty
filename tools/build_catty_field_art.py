"""Sprites for bells, milk-run haulers, cloud strays, and gem bits. RGBA PNGs, no dependencies."""
import struct
import zlib
from pathlib import Path

OUT = Path(__file__).resolve().parents[1] / "live" / "assets" / "cdn"


def write_png(path, w, h, px):
    raw = bytearray()
    for y in range(h):
        raw.append(0)
        raw.extend(px[y * w * 4:(y + 1) * w * 4])

    def chunk(tag, data):
        return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)

    png = b"\x89PNG\r\n\x1a\n"
    png += chunk(b"IHDR", struct.pack(">IIBBBBB", w, h, 8, 6, 0, 0, 0))
    png += chunk(b"IDAT", zlib.compress(bytes(raw), 9))
    png += chunk(b"IEND", b"")
    path.write_bytes(png)


def blank(w, h):
    return bytearray(w * h * 4)


def put(px, w, h, x, y, c):
    if x < 0 or y < 0 or x >= w or y >= h:
        return
    i = (y * w + x) * 4
    a = c[3] / 255
    if a <= 0:
        return
    if px[i + 3] == 0 or a >= 0.99:
        px[i:i + 4] = bytes(c)
        return
    oa = px[i + 3] / 255
    out = a + oa * (1 - a)
    for k in range(3):
        px[i + k] = int((c[k] * a + px[i + k] * oa * (1 - a)) / out)
    px[i + 3] = int(out * 255)


def disc(px, w, h, cx, cy, r, c):
    r2 = r * r
    for y in range(int(cy - r - 1), int(cy + r + 2)):
        for x in range(int(cx - r - 1), int(cx + r + 2)):
            if (x - cx) ** 2 + (y - cy) ** 2 <= r2:
                put(px, w, h, x, y, c)


def ellipse(px, w, h, cx, cy, rx, ry, c):
    for y in range(int(cy - ry - 1), int(cy + ry + 2)):
        for x in range(int(cx - rx - 1), int(cx + rx + 2)):
            if ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1:
                put(px, w, h, x, y, c)


def rect(px, w, h, x0, y0, x1, y1, c):
    for y in range(y0, y1):
        for x in range(x0, x1):
            put(px, w, h, x, y, c)


def medals():
    w, h = 32 * 8, 32
    px = blank(w, h)
    ranks = [
        (176, 112, 64), (186, 186, 196), (232, 188, 64), (120, 210, 255),
        (255, 140, 64), (186, 120, 255), (255, 96, 144), (255, 236, 160),
    ]
    for i, col in enumerate(ranks):
        ox = i * 32
        disc(px, w, h, ox + 16, 15, 13, (40, 24, 8, 255))
        disc(px, w, h, ox + 16, 15, 11, col + (255,))
        disc(px, w, h, ox + 16, 15, 7, (255, 248, 220, 255))
        disc(px, w, h, ox + 16, 14, 4, col + (255,))
        rect(px, w, h, ox + 14, 6, ox + 18, 12, (255, 236, 180, 255))
        disc(px, w, h, ox + 16, 16, 3, (80, 48, 16, 255))
        for p in range(min(i + 1, 5)):
            put(px, w, h, ox + 8 + p * 4, 26, (255, 255, 255, 255))
            put(px, w, h, ox + 8 + p * 4, 27, (255, 255, 255, 255))
    write_png(OUT / "catty-medals.png", w, h, px)


def bombers():
    w, h = 96 * 4, 56
    px = blank(w, h)
    skins = [
        ((244, 220, 170), (210, 160, 70), (120, 72, 36)),
        ((232, 140, 64), (176, 64, 32), (90, 28, 16)),
        ((176, 196, 206), (90, 110, 124), (36, 48, 60)),
        ((96, 64, 150), (48, 24, 90), (255, 120, 190)),
    ]
    for i, (body, wing, dark) in enumerate(skins):
        ox = i * 96
        ellipse(px, w, h, ox + 34, 30, 16, 8, wing + (255,))
        ellipse(px, w, h, ox + 62, 30, 16, 8, wing + (255,))
        ellipse(px, w, h, ox + 48, 28, 28, 12, body + (255,))
        ellipse(px, w, h, ox + 22, 30, 8, 6, dark + (255,))
        ellipse(px, w, h, ox + 74, 30, 8, 6, dark + (255,))
        disc(px, w, h, ox + 46, 16, 6, body + (255,))
        rect(px, w, h, ox + 42, 8, ox + 46, 16, body + (255,))
        rect(px, w, h, ox + 50, 8, ox + 54, 16, body + (255,))
        disc(px, w, h, ox + 44, 8, 3, (40, 24, 16, 255))
        disc(px, w, h, ox + 52, 8, 3, (40, 24, 16, 255))
        disc(px, w, h, ox + 40, 26, 2, (20, 16, 16, 255))
        disc(px, w, h, ox + 52, 26, 2, (20, 16, 16, 255))
        rect(px, w, h, ox + 46, 36, ox + 52, 46, (230, 230, 236, 255))
        rect(px, w, h, ox + 44, 44, ox + 54, 48, dark + (255,))
        rect(px, w, h, ox + 78, 22, ox + 90, 26, wing + (255,))
    write_png(OUT / "catty-bombers.png", w, h, px)


def stray(px, w, ox, kind, col):
    c = col + (255,)
    dark = (30, 18, 16, 255)
    if kind == 0:
        ellipse(px, w, 32, ox + 16, 18, 8, 6, c)
        disc(px, w, 32, ox + 10, 10, 3, c)
        disc(px, w, 32, ox + 22, 10, 3, c)
    elif kind == 1:
        ellipse(px, w, 32, ox + 16, 18, 7, 5, c)
        disc(px, w, 32, ox + 22, 16, 4, c)
        rect(px, w, 32, ox + 24, 8, ox + 26, 16, dark)
    elif kind == 2:
        disc(px, w, 32, ox + 16, 16, 7, c)
        rect(px, w, 32, ox + 15, 6, ox + 17, 14, (255, 255, 255, 255))
    elif kind == 3:
        ellipse(px, w, 32, ox + 16, 18, 10, 5, c)
        disc(px, w, 32, ox + 24, 16, 2, dark)
    elif kind == 4:
        ellipse(px, w, 32, ox + 16, 20, 8, 5, c)
        disc(px, w, 32, ox + 16, 10, 3, (240, 200, 60, 255))
    elif kind == 5:
        rect(px, w, 32, ox + 8, 14, ox + 24, 18, c)
        rect(px, w, 32, ox + 14, 8, ox + 18, 24, c)
    elif kind == 6:
        ellipse(px, w, 32, ox + 16, 18, 6, 9, c)
        disc(px, w, 32, ox + 12, 12, 3, c)
    elif kind == 7:
        ellipse(px, w, 32, ox + 16, 20, 8, 6, c)
        rect(px, w, 32, ox + 12, 10, ox + 20, 16, c)
    elif kind == 8:
        disc(px, w, 32, ox + 16, 16, 6, (255, 200, 80, 255))
        rect(px, w, 32, ox + 14, 8, ox + 18, 14, dark)
    elif kind == 9:
        disc(px, w, 32, ox + 16, 16, 8, c)
        disc(px, w, 32, ox + 12, 15, 2, dark)
        disc(px, w, 32, ox + 20, 15, 2, dark)
    elif kind == 10:
        ellipse(px, w, 32, ox + 16, 18, 7, 6, c)
        disc(px, w, 32, ox + 16, 22, 3, (80, 40, 20, 255))
    elif kind == 11:
        ellipse(px, w, 32, ox + 12, 16, 6, 3, c)
        ellipse(px, w, 32, ox + 20, 16, 6, 3, (200, 230, 255, 180))
    elif kind == 12:
        ellipse(px, w, 32, ox + 16, 20, 9, 5, c)
        disc(px, w, 32, ox + 10, 16, 2, dark)
    elif kind == 13:
        ellipse(px, w, 32, ox + 14, 18, 8, 5, c)
        rect(px, w, 32, ox + 20, 16, ox + 28, 19, c)
    elif kind == 14:
        ellipse(px, w, 32, ox + 16, 18, 8, 4, c)
        disc(px, w, 32, ox + 22, 16, 3, (180, 220, 255, 255))
    else:
        ellipse(px, w, 32, ox + 16, 18, 7, 5, c)
        rect(px, w, 32, ox + 12, 6, ox + 20, 10, (240, 200, 60, 255))
        disc(px, w, 32, ox + 16, 8, 2, (255, 80, 80, 255))


def secrets():
    w, h = 32 * 16, 32
    px = blank(w, h)
    cols = [
        (200, 140, 70), (160, 160, 170), (220, 170, 210), (90, 160, 190),
        (90, 170, 80), (230, 210, 180), (180, 80, 90), (120, 170, 160),
        (230, 170, 60), (140, 110, 80), (190, 90, 40), (170, 200, 220),
        (110, 70, 120), (190, 120, 60), (80, 140, 90), (230, 190, 80),
    ]
    for i, col in enumerate(cols):
        stray(px, w, i * 32, i, col)
    write_png(OUT / "catty-secrets.png", w, h, px)


def gems():
    w, h = 16 * 4, 16
    px = blank(w, h)
    cols = [(255, 96, 128), (96, 220, 255), (255, 210, 80), (180, 255, 140)]
    for i, col in enumerate(cols):
        disc(px, w, h, i * 16 + 8, 8, 5, col + (255,))
        disc(px, w, h, i * 16 + 6, 6, 2, (255, 255, 255, 230))
    write_png(OUT / "catty-gems.png", w, h, px)


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    medals()
    bombers()
    secrets()
    gems()
    print("ART-OK", OUT)
