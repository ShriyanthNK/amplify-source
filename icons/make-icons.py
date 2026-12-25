# Draws the logo: a play triangle with a sparkle on a red tile. Run: python3 icons/make-icons.py
import math, pathlib, struct, zlib

TOP, BOTTOM, WHITE = (220, 42, 32), (220, 42, 32), (255, 255, 255)
PLAY = [(0.34, 0.31), (0.34, 0.75), (0.71, 0.53)]
PLAY_ROUNDING = 0.055

def in_tile(x, y, r=0.28):
    dx, dy = max(abs(x - 0.5) - (0.5 - r), 0), max(abs(y - 0.5) - (0.5 - r), 0)
    return dx * dx + dy * dy <= r * r

def in_play(x, y):
    inside, nearest = True, 9.0
    for (ax, ay), (bx, by) in zip(PLAY, PLAY[1:] + PLAY[:1]):
        ex, ey = bx - ax, by - ay
        t = max(0, min(1, ((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey)))
        nearest = min(nearest, math.hypot(x - ax - t * ex, y - ay - t * ey))
        if ex * (y - ay) - ey * (x - ax) > 0:
            inside = False
    return inside or nearest <= PLAY_ROUNDING

def in_sparkle(x, y, cx=0.73, cy=0.26, r=0.16):
    return math.sqrt(abs(x - cx) / r) + math.sqrt(abs(y - cy) / r) <= 1

def pixel(px, py, size, n=6):
    total, sums = 0, [0, 0, 0]
    for i in range(n):
        for j in range(n):
            x, y = (px + (i + 0.5) / n) / size, (py + (j + 0.5) / n) / size
            if not in_tile(x, y):
                continue
            # The sparkle is too small to read at 16px.
            if in_play(x, y) or (size > 16 and in_sparkle(x, y)):
                colour = WHITE
            else:
                colour = [a + (b - a) * y for a, b in zip(TOP, BOTTOM)]
            total += 1
            sums = [s + c for s, c in zip(sums, colour)]
    if not total:
        return bytes(4)
    return bytes([round(s / total) for s in sums] + [round(255 * total / (n * n))])

def chunk(kind, data):
    return struct.pack(">I", len(data)) + kind + data + struct.pack(">I", zlib.crc32(kind + data))

for size in (16, 32, 48, 128):
    rows = b"".join(b"\0" + b"".join(pixel(x, y, size) for x in range(size)) for y in range(size))
    png = (b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", size, size, 8, 6, 0, 0, 0))
           + chunk(b"IDAT", zlib.compress(rows, 9)) + chunk(b"IEND", b""))
    pathlib.Path(__file__).with_name(f"icon-{size}.png").write_bytes(png)
