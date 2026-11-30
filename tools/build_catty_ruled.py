"""Haul-pay numerals. Original bitmap extrapolated from the top-front
corner figures of a Series 1928 $10,000 note: a black contour, a face of
horizontal lines, a narrow dark counter, and a shadow down and to the right.
The 1 and the 0 follow that silhouette. The other digits, and the comma,
are drawn in the same hand. Not a crop of the note.
"""
import struct
import zlib
from pathlib import Path

OUT = Path(__file__).resolve().parents[1] / "live" / "assets" / "cdn"
GW, GH = 24, 34
SX, SY = 2, 2
CELL_W, CELL_H = 30, 40
OX, OY = 2, 2
GLYPHS = "0123456789,"
PAPER = (248, 242, 228, 255)
RULE = (58, 50, 42, 255)
INK = (16, 12, 10, 255)
SHADOW = (40, 32, 26, 210)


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


def disc(m, cx, cy, r, v=1):
    r2 = r * r
    for y in range(int(cy - r - 1), int(cy + r + 2)):
        for x in range(int(cx - r - 1), int(cx + r + 2)):
            if (x - cx) ** 2 + (y - cy) ** 2 <= r2:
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


def g0():
    # Rounded rectangle, thick ruled walls, a narrow vertical counter.
    o, h = mask(), mask()
    round_rect(o, 0, 0, GW, GH, 7, 1)
    round_rect(h, 9, 6, GW - 9, GH - 6, 2, 1)
    return o, h


def g1():
    # Short upper-left flag, straight stem, foot flaring left. Narrower than the 0.
    o, h = mask(), mask()
    stem_l, stem_r = 11, 20
    rect(o, stem_l, 0, stem_r, GH, 1)
    rect(o, 2, 0, stem_r, 4, 1)
    for y in range(4, 11):
        left = 2 + ((y - 4) * (stem_l - 2)) // 6
        rect(o, left, y, stem_r, y + 1, 1)
    rect(o, 2, GH - 7, stem_r, GH, 1)
    round_rect(o, 1, GH - 8, 8, GH, 2, 1)
    return o, h


def g2():
    o, h = mask(), mask()
    round_rect(o, 0, 0, GW, 18, 6, 1)
    round_rect(h, 8, 5, GW - 8, 12, 2, 1)
    capsule(o, GW - 7, 15, 5, GH - 8, 4.2, 1)
    rect(o, 0, GH - 8, GW, GH, 1)
    round_rect(o, 0, GH - 9, GW, GH, 3, 1)
    return o, h


def g3():
    # Top, middle, and bottom bars on a right stem. Open on the left.
    o, h = mask(), mask()
    round_rect(o, 2, 0, GW, 9, 3, 1)
    rect(o, 2, 3, GW, 9, 1)
    round_rect(o, 6, 13, GW, 21, 3, 1)
    rect(o, 6, 15, GW, 19, 1)
    round_rect(o, 2, GH - 9, GW, GH, 3, 1)
    rect(o, 2, GH - 9, GW, GH - 3, 1)
    rect(o, GW - 8, 1, GW, GH - 1, 1)
    return o, h


def g4():
    o, h = mask(), mask()
    rect(o, 1, 0, 9, 22, 1)
    rect(o, GW - 9, 0, GW, GH, 1)
    rect(o, 1, 15, GW, 23, 1)
    round_rect(o, 0, 0, 10, 8, 2, 1)
    return o, h


def g5():
    # Full top flag, short left neck, empty right shoulder, closed lower counter.
    o, h = mask(), mask()
    rect(o, 0, 0, GW, 7, 1)
    round_rect(o, 0, 0, GW, 8, 3, 1)
    rect(o, 0, 7, 9, 15, 1)
    round_rect(o, 0, 13, GW, GH, 6, 1)
    round_rect(h, 9, 19, GW - 8, GH - 6, 2, 1)
    return o, h


def g6():
    o, h = mask(), mask()
    round_rect(o, 0, 0, GW, GH, 7, 1)
    round_rect(h, 8, 14, GW - 8, GH - 6, 3, 1)
    rect(o, 14, 0, GW, 9, 0)
    rect(h, 14, 0, GW, 12, 0)
    return o, h


def g7():
    o, h = mask(), mask()
    rect(o, 0, 0, GW, 8, 1)
    round_rect(o, 0, 0, GW, 9, 3, 1)
    capsule(o, GW - 6, 7, 4, GH - 2, 4.4, 1)
    rect(o, 2, 15, 14, 20, 1)
    return o, h


def g8():
    o, h = mask(), mask()
    round_rect(o, 0, 0, GW, GH, 7, 1)
    round_rect(h, 8, 5, GW - 8, 15, 2, 1)
    round_rect(h, 8, 20, GW - 8, GH - 6, 2, 1)
    return o, h


def rot180(m):
    n = mask()
    for y in range(GH):
        for x in range(GW):
            n[y][x] = m[GH - 1 - y][GW - 1 - x]
    return n


def gcomma():
    o, h = mask(), mask()
    disc(o, 9, 20, 5, 1)
    capsule(o, 8, 24, 2, GH - 1, 2.6, 1)
    return o, h


def shapes():
    out = {
        "0": g0(), "1": g1(), "2": g2(), "3": g3(), "4": g4(),
        "5": g5(), "6": g6(), "7": g7(), "8": g8(),
        ",": gcomma(),
    }
    o6, h6 = out["6"]
    out["9"] = (rot180(o6), rot180(h6))
    return out


def on_outer(outer, x, y):
    return 0 <= x < GW and 0 <= y < GH and outer[y][x]


def paint(outer, hole, edge_r=2):
    """RGBA of one cell. Shadow first, then ruled face, then contour and counter."""
    w, h = CELL_W, CELL_H
    px = bytearray(w * h * 4)

    def put(x, y, col):
        if 0 <= x < w and 0 <= y < h:
            j = (y * w + x) * 4
            px[j:j + 4] = bytes(col)

    for y in range(GH):
        for x in range(GW):
            if outer[y][x]:
                put(OX + x + SX, OY + y + SY, SHADOW)
    span = range(-edge_r, edge_r + 1)
    for y in range(GH):
        for x in range(GW):
            if not outer[y][x] or hole[y][x]:
                continue
            edge = False
            for dy in span:
                for dx in span:
                    nx, ny = x + dx, y + dy
                    if not on_outer(outer, nx, ny) or (0 <= nx < GW and 0 <= ny < GH and hole[ny][nx]):
                        edge = True
            if edge:
                put(OX + x, OY + y, INK)
            else:
                put(OX + x, OY + y, RULE if (y % 3) == 1 else PAPER)
    for y in range(GH):
        for x in range(GW):
            if hole[y][x] and outer[y][x]:
                put(OX + x, OY + y, INK)
    return px


def ink_right(cell):
    last = 0
    for y in range(CELL_H):
        for x in range(CELL_W):
            if cell[(y * CELL_W + x) * 4 + 3] > 20:
                last = max(last, x)
    return last


def build():
    drawn = {}
    adv = {}
    for ch, (outer, hole) in shapes().items():
        cell = paint(outer, hole, 1 if ch == "," else 2)
        drawn[ch] = cell
        # A little air after the shadow. The 1 and the comma are narrower.
        adv[ch] = min(CELL_W, ink_right(cell) + 3)
    return drawn, adv


def sheet(drawn):
    w, h = CELL_W * len(GLYPHS), CELL_H
    px = bytearray(w * h * 4)
    for i, ch in enumerate(GLYPHS):
        cell = drawn[ch]
        ox = i * CELL_W
        for y in range(CELL_H):
            for x in range(CELL_W):
                s = (y * CELL_W + x) * 4
                if cell[s + 3] == 0:
                    continue
                j = (y * w + ox + x) * 4
                px[j:j + 4] = cell[s:s + 4]
    return w, h, px


def xml_for(adv):
    chars = []
    for i, ch in enumerate(GLYPHS):
        chars.append(
            '<char id="%d" x="%d" y="0" width="%d" height="%d" xoffset="0" yoffset="0" xadvance="%d" page="0" chnl="15"/>'
            % (ord(ch), i * CELL_W, CELL_W, CELL_H, adv[ch])
        )
    return (
        '<?xml version="1.0"?>\n<font>\n'
        '<info face="CattyRuled" size="%d" bold="0" italic="0" charset="" unicode="1" stretchH="100" smooth="0" aa="0" padding="0,0,0,0" spacing="0,0" outline="0"/>\n'
        '<common lineHeight="%d" base="%d" scaleW="%d" scaleH="%d" pages="1" packed="0"/>\n'
        '<pages><page id="0" file="catty-ruled.png"/></pages>\n'
        '<chars count="%d">\n%s\n</chars>\n</font>\n'
        % (CELL_H, CELL_H, CELL_H - 4, CELL_W * len(GLYPHS), CELL_H, len(GLYPHS), "\n".join(chars))
    )


def at(cell, x, y):
    if not (0 <= x < CELL_W and 0 <= y < CELL_H):
        return (0, 0, 0, 0)
    j = (y * CELL_W + x) * 4
    return tuple(cell[j:j + 4])


def checks(drawn):
    err = []
    z = drawn["0"]
    # Corner of the round is empty. The counter is dark. The wall carries both rule colors.
    if at(z, OX, OY)[3] != 0:
        err.append("0 corner")
    cx, cy = OX + GW // 2, OY + GH // 2
    if at(z, cx, cy)[:3] != INK[:3]:
        err.append("0 counter")
    wall = [at(z, OX + 4, OY + y) for y in range(4, GH - 4)]
    if not any(p[:3] == PAPER[:3] for p in wall) or not any(p[:3] == RULE[:3] for p in wall):
        err.append("0 rules")
    # Shadow sits down-right of the outer edge and is not the contour color.
    shadow = at(z, OX + GW - 1 + SX, OY + GH // 2)
    if shadow[3] < 40 or shadow[:3] == INK[:3]:
        err.append("0 shadow")
    one = drawn["1"]
    if at(one, OX + 2, OY + 1)[3] == 0:
        err.append("1 flag")
    if at(one, OX + 4, OY + GH // 2)[3] != 0:
        err.append("1 stem gap")
    if at(one, OX + 2, OY + GH - 3)[3] == 0:
        err.append("1 foot")
    five = drawn["5"]
    if at(five, OX + GW // 2, OY + 2)[3] == 0:
        err.append("5 flag")
    if at(five, OX + GW - 4, OY + 10)[3] != 0:
        err.append("5 shoulder")
    if at(five, OX + GW // 2, OY + GH - 8)[:3] != INK[:3]:
        err.append("5 bowl")
    if drawn["6"] == drawn["9"]:
        err.append("9 spin")
    return err


def preview(drawn, adv):
    # 4x, on the same warm plate the popup uses, plus the three haul strings.
    strings = ["0123456789,", "500", "1,500", "10,000"]
    scale = 4
    gap = 8
    line_h = CELL_H * scale + 18
    width = 0
    for s in strings:
        width = max(width, sum(adv[c] for c in s) * scale + 24)
    height = line_h * len(strings) + 8
    px = bytearray(width * height * 4)
    plate = (230, 220, 200, 255)
    for i in range(0, len(px), 4):
        px[i:i + 4] = bytes(plate)

    def blit(cell, dx, dy):
        for y in range(CELL_H):
            for x in range(CELL_W):
                s = (y * CELL_W + x) * 4
                a = cell[s + 3]
                if a == 0:
                    continue
                for sy in range(scale):
                    for sx in range(scale):
                        X = dx + x * scale + sx
                        Y = dy + y * scale + sy
                        if 0 <= X < width and 0 <= Y < height:
                            j = (Y * width + X) * 4
                            # Source pixels are already the final color, including shadow alpha.
                            src = cell[s:s + 4]
                            if src[3] == 255:
                                px[j:j + 4] = src
                            else:
                                t = src[3] / 255
                                for k in range(3):
                                    px[j + k] = int(src[k] * t + px[j + k] * (1 - t))
                                px[j + 3] = 255

    y = 8
    for s in strings:
        x = 8
        for ch in s:
            blit(drawn[ch], x, y)
            x += adv[ch] * scale
        y += line_h
    path = Path(r"C:\Users\exede\AppData\Local\Temp\catty_ruled_preview.png")
    write_png(path, width, height, px)
    return path


def main():
    drawn, adv = build()
    err = checks(drawn)
    if err:
        raise SystemExit("ruled face failed: " + ", ".join(err))
    w, h, px = sheet(drawn)
    png = OUT / "catty-ruled.png"
    fnt = OUT / "catty-ruled.xml"
    write_png(png, w, h, px)
    fnt.write_text(xml_for(adv), encoding="utf-8")
    prev = preview(drawn, adv)
    print("wrote", png, png.stat().st_size, fnt, fnt.stat().st_size)
    print("adv", " ".join("%s:%d" % (c, adv[c]) for c in GLYPHS))
    print("preview", prev)


if __name__ == "__main__":
    main()
