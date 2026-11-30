"""Medal-pay numerals. Original bitmap extrapolated from the bottom-corner
5 and 0 of a Series 1928 $5,000 note: tall condensed slabs, thick walls,
a narrow rounded slot. Tighter tracking, in the spirit of the small
reverse-corner figures. Not a crop of the note.
"""
import struct
import zlib
from pathlib import Path

OUT = Path(__file__).resolve().parents[1] / "live" / "assets" / "cdn"
GW, GH = 28, 52
CELL_W, CELL_H = 36, 60
OX, OY = 4, 4
GLYPHS = "0123456789"
ADVANCE = 32
PAPER = (246, 242, 230, 255)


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


def mask():
    return [bytearray(GW) for _ in range(GH)]


def putm(m, x, y, v):
    if 0 <= x < GW and 0 <= y < GH:
        m[y][x] = 1 if v else 0


def rect(m, x0, y0, x1, y1, v=1):
    for y in range(int(y0), int(y1)):
        for x in range(int(x0), int(x1)):
            putm(m, x, y, v)


def round_rect(m, x0, y0, x1, y1, r, v=1):
    r = int(r)
    for y in range(int(y0), int(y1)):
        for x in range(int(x0), int(x1)):
            dx = 0
            if x < x0 + r:
                dx = (x0 + r) - x
            elif x >= x1 - r:
                dx = x - (x1 - r - 1)
            dy = 0
            if y < y0 + r:
                dy = (y0 + r) - y
            elif y >= y1 - r:
                dy = y - (y1 - r - 1)
            if dx * dx + dy * dy <= r * r:
                putm(m, x, y, v)


def capsule(m, x0, y0, x1, y1, r, v=1):
    r2 = r * r
    vx, vy = x1 - x0, y1 - y0
    L2 = vx * vx + vy * vy or 1.0
    minx = int(min(x0, x1) - r - 1)
    maxx = int(max(x0, x1) + r + 2)
    miny = int(min(y0, y1) - r - 1)
    maxy = int(max(y0, y1) + r + 2)
    for y in range(miny, maxy):
        for x in range(minx, maxx):
            t = ((x - x0) * vx + (y - y0) * vy) / L2
            if t < 0:
                t = 0.0
            elif t > 1:
                t = 1.0
            px, py = x0 + t * vx, y0 + t * vy
            if (x - px) ** 2 + (y - py) ** 2 <= r2:
                putm(m, x, y, v)


def g0(m):
    # Tall condensed counter. Walls about two-fifths of the width, slot narrow.
    round_rect(m, 0, 0, GW, GH, 5, 1)
    round_rect(m, 11, 6, GW - 11, GH - 6, 3, 0)


def g1(m):
    rect(m, GW - 12, 0, GW, GH, 1)
    rect(m, GW - 22, 0, GW, 9, 1)
    rect(m, 1, GH - 9, GW, GH, 1)


def g2(m):
    rect(m, 0, 0, GW, 9, 1)
    rect(m, GW - 11, 0, GW, 28, 1)
    rect(m, 0, 8, 11, 16, 1)
    capsule(m, GW - 6, 24, 5, GH - 8, 5.4, 1)
    rect(m, 0, GH - 9, GW, GH, 1)


def g3(m):
    rect(m, 0, 0, GW, 9, 1)
    rect(m, 0, GH - 9, GW, GH, 1)
    rect(m, GW - 11, 0, GW, GH, 1)
    rect(m, 7, 21, GW, 30, 1)
    rect(m, 0, 9, 9, 16, 1)
    rect(m, 0, GH - 16, 9, GH - 9, 1)


def g4(m):
    rect(m, 0, 0, 11, 33, 1)
    rect(m, GW - 11, 0, GW, GH, 1)
    rect(m, 0, 24, GW, 33, 1)


def g5(m):
    # Measured off the bottom counter: full top flag, short left neck,
    # lower half a closed slot the same family as the 0.
    flag_h, neck_h, neck_w = 9, 4, 10
    round_rect(m, 0, 0, GW, flag_h, 3, 1)
    rect(m, 0, 3, GW, flag_h, 1)
    rect(m, 0, flag_h, neck_w, flag_h + neck_h, 1)
    bowl = flag_h + neck_h
    round_rect(m, 0, bowl, GW, GH, 4, 1)
    round_rect(m, 11, bowl + 5, GW - 11, GH - 6, 3, 0)


def g6(m):
    g0(m)
    rect(m, 14, 0, GW, 18, 0)
    rect(m, 0, 0, 16, 10, 1)


def g7(m):
    rect(m, 0, 0, GW, 10, 1)
    capsule(m, GW - 6, 8, 5, GH - 3, 5.6, 1)
    rect(m, 0, 22, 16, 28, 1)


def g8(m):
    round_rect(m, 0, 0, GW, GH, 5, 1)
    round_rect(m, 11, 6, GW - 11, 23, 3, 0)
    round_rect(m, 11, 29, GW - 11, GH - 6, 3, 0)


def g9_from_6():
    # A 9 is the 6 turned half a turn: bowl above, tail down the right.
    src = mask()
    g6(src)
    m = mask()
    for y in range(GH):
        for x in range(GW):
            m[y][x] = src[GH - 1 - y][GW - 1 - x]
    return m


BUILDERS = {
    "0": g0, "1": g1, "2": g2, "3": g3, "4": g4,
    "5": g5, "6": g6, "7": g7, "8": g8,
}


def build_masks():
    masks = {}
    for ch, fn in BUILDERS.items():
        m = mask()
        fn(m)
        masks[ch] = m
    masks["9"] = g9_from_6()
    return masks


def sheet(masks):
    w, h = CELL_W * len(GLYPHS), CELL_H
    px = bytearray(w * h * 4)
    for i, ch in enumerate(GLYPHS):
        m = masks[ch]
        ox = i * CELL_W + OX
        for y in range(GH):
            for x in range(GW):
                if not m[y][x]:
                    continue
                dx, dy = ox + x, OY + y
                j = (dy * w + dx) * 4
                px[j:j + 4] = bytes(PAPER)
    return w, h, px


def xml_for():
    chars = []
    for i, ch in enumerate(GLYPHS):
        chars.append(
            '<char id="%d" x="%d" y="0" width="%d" height="%d" xoffset="0" yoffset="0" xadvance="%d" page="0" chnl="15"/>'
            % (ord(ch), i * CELL_W, CELL_W, CELL_H, ADVANCE)
        )
    return (
        '<?xml version="1.0"?>\n<font>\n'
        '<info face="CattyIntaglio" size="%d" bold="0" italic="0" charset="" unicode="1" stretchH="100" smooth="0" aa="0" padding="0,0,0,0" spacing="0,0" outline="0"/>\n'
        '<common lineHeight="%d" base="%d" scaleW="%d" scaleH="%d" pages="1" packed="0"/>\n'
        '<pages><page id="0" file="catty-intaglio.png"/></pages>\n'
        '<chars count="%d">\n%s\n</chars>\n</font>\n'
        % (CELL_H, CELL_H, CELL_H - 4, CELL_W * len(GLYPHS), CELL_H, len(GLYPHS), "\n".join(chars))
    )


def main():
    masks = build_masks()
    w, h, px = sheet(masks)
    png = OUT / "catty-intaglio.png"
    fnt = OUT / "catty-intaglio.xml"
    write_png(png, w, h, px)
    fnt.write_text(xml_for(), encoding="utf-8")
    print("wrote", png, png.stat().st_size, fnt, fnt.stat().st_size)


if __name__ == "__main__":
    main()
