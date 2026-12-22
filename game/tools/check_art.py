#!/usr/bin/env python3
"""Inspect an exported PNG without PIL: size, palette discipline, ASCII proof.

    python3 tools/check-art.py assets/sprites/christian_burden.png [...]
"""
import struct
import sys
import zlib

PALETTE = {
    '#0d0b0f', '#171a26', '#2a2f42', '#454b5c', '#6b7285', '#9aa3b3', '#e8e6df',
    '#c4b9a3', '#241a12', '#45301d', '#6b4a2c', '#94703f', '#c9a56a', '#6e4f14',
    '#b8862a', '#f0cf6a', '#1b2a17', '#2f4a24', '#4a6f2e', '#7d9c3f', '#b7c46a',
    '#3a2318', '#7d4f31', '#c08a5e', '#101c2e', '#24405f', '#5d86a8', '#a9c3cf',
    '#5e1418', '#a3262b', '#efe3c8', '#ffffff',
}


def read_png(path):
    data = open(path, 'rb').read()
    assert data[:8] == b'\x89PNG\r\n\x1a\n', 'not a PNG'
    pos = 8
    idat = b''
    w = h = depth = ctype = None
    while pos < len(data):
        ln = struct.unpack('>I', data[pos:pos + 4])[0]
        tag = data[pos + 4:pos + 8]
        body = data[pos + 8:pos + 8 + ln]
        pos += 12 + ln
        if tag == b'IHDR':
            w, h, depth, ctype = struct.unpack('>IIBB', body[:10])
        elif tag == b'IDAT':
            idat += body
        elif tag == b'IEND':
            break
    assert depth == 8 and ctype == 6, 'expected 8-bit RGBA, got depth %s type %s' % (depth, ctype)
    raw = zlib.decompress(idat)
    stride = w * 4
    out = []
    prev = bytearray(stride)
    i = 0
    for _ in range(h):
        f = raw[i]
        i += 1
        line = bytearray(raw[i:i + stride])
        i += stride
        if f == 1:
            for x in range(4, stride):
                line[x] = (line[x] + line[x - 4]) & 0xff
        elif f == 2:
            for x in range(stride):
                line[x] = (line[x] + prev[x]) & 0xff
        elif f == 3:
            for x in range(stride):
                a = line[x - 4] if x >= 4 else 0
                line[x] = (line[x] + ((a + prev[x]) >> 1)) & 0xff
        elif f == 4:
            for x in range(stride):
                a = line[x - 4] if x >= 4 else 0
                b = prev[x]
                c = prev[x - 4] if x >= 4 else 0
                p = a + b - c
                pa, pb, pc = abs(p - a), abs(p - b), abs(p - c)
                pr = a if (pa <= pb and pa <= pc) else (b if pb <= pc else c)
                line[x] = (line[x] + pr) & 0xff
        out.append(bytes(line))
        prev = line
    return w, h, out


def report(path, show=True):
    w, h, rows = read_png(path)
    colors = {}
    outside = set()
    opaque = 0
    for y, row in enumerate(rows):
        for x in range(w):
            r, g, b, a = row[x * 4:x * 4 + 4]
            if a == 0:
                continue
            opaque += 1
            if a != 255:
                outside.add('#alpha=%d' % a)
            hexc = '#%02x%02x%02x' % (r, g, b)
            if hexc not in PALETTE:
                outside.add(hexc)
            colors[hexc] = colors.get(hexc, 0) + 1

    print('%s  %dx%d  opaque=%d (%.0f%%)  colors=%d'
          % (path, w, h, opaque, 100.0 * opaque / (w * h), len(colors)))
    if outside:
        print('  OUTSIDE PALETTE / partial alpha:', sorted(outside)[:8])
    else:
        print('  palette clean, alpha binary')
    top = sorted(colors.items(), key=lambda kv: -kv[1])[:6]
    print('  top:', ', '.join('%s x%d' % (c, n) for c, n in top))
    if show and w <= 96 and h <= 96:
        ramp = ' .:-=+*#%@'
        for row in rows:
            line = ''
            for x in range(w):
                r, g, b, a = row[x * 4:x * 4 + 4]
                if a == 0:
                    line += ' '
                    continue
                lum = (r * 3 + g * 6 + b) // 10
                line += ramp[min(len(ramp) - 1, lum * len(ramp) // 256)]
            print('  |' + line + '|')
    return not outside


if __name__ == '__main__':
    ok = True
    for p in sys.argv[1:]:
        ok = report(p) and ok
    sys.exit(0 if ok else 1)
