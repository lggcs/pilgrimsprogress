#!/usr/bin/env python3
"""Generate the launcher icons referenced by manifest.webmanifest.

    python3 tools/make_icons.py

The design is a 16x16 pixel gate on the road, scaled by an integer factor so
the icons stay crisp: 12x -> 192, 32x -> 512. Pure stdlib (zlib + struct).
"""

import os
import struct
import zlib

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', 'assets', 'icons')

PALETTE = {
    '.': (13, 11, 15, 255),      # ink
    'G': (184, 134, 42, 255),    # gold
    'g': (110, 79, 20, 255),     # gold dark
    'd': (23, 26, 38, 255),      # night (inside the gate)
    'S': (201, 165, 106, 255),   # sand road
    'L': (240, 207, 106, 255),   # lamp glow
    'C': (125, 156, 63, 255),    # leaf, the far field
}

DESIGN = [
    '................',
    '.....CCCCCC.....',
    '....CGGGGGGC....',
    '...GGggggggGG...',
    '...GddddddddG...',
    '...GddddddddG...',
    '...GddddddddG...',
    '...GddddddddG...',
    '...GddddddddG...',
    '...GddddLdddG...',
    '...GdddLLLddG...',
    '...GddSSSSddG...',
    '...GdSSSSSSdG...',
    '...GSSSSSSSSG...',
    '...SSSSSSSSSS...',
    '................',
]


def build():
    pixels = []
    for line in DESIGN:
        if len(line) != 16:
            raise SystemExit('bad row width: %r' % line)
        pixels.append([PALETTE[ch] for ch in line])
    return pixels


def scale(pixels, factor):
    out = []
    for row in pixels:
        wide = []
        for px in row:
            wide.extend([px] * factor)
        out.extend([wide] * factor)
    return out


def write_png(path, width, height, rows):
    raw = b''.join(b'\x00' + bytes(v for px in row for v in px) for row in rows)

    def chunk(tag, data):
        body = tag + data
        return struct.pack('>I', len(data)) + body + struct.pack('>I', zlib.crc32(body) & 0xffffffff)

    png = (b'\x89PNG\r\n\x1a\n'
           + chunk(b'IHDR', struct.pack('>IIBBBBB', width, height, 8, 6, 0, 0, 0))
           + chunk(b'IDAT', zlib.compress(raw, 9))
           + chunk(b'IEND', b''))
    with open(path, 'wb') as f:
        f.write(png)
    return len(png)


def preview(pixels):
    for row in pixels:
        print(''.join(next(k for k, v in PALETTE.items() if v == px) for px in row))


def main():
    os.makedirs(OUT, exist_ok=True)
    pixels = build()
    preview(pixels)
    for size, factor in ((192, 12), (512, 32)):
        rows = scale(pixels, factor)
        path = os.path.join(OUT, 'icon-%d.png' % size)
        n = write_png(path, size, size, rows)
        print('%s  %dx%d  %d bytes' % (os.path.relpath(path, os.path.join(HERE, '..')), size, size, n))


if __name__ == '__main__':
    main()
