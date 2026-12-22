#!/usr/bin/env python3
"""Creature and vehicle specs: the things in the street that are not people.

    python3 tools/creature-specs.py rows <name>           # whole strip as draw_map
    python3 tools/creature-specs.py frame <name> <n>      # one frame as draw_map
    python3 tools/creature-specs.py verify <png> <name>

A creature is a strip, not a sheet: 32 px tall, `frames` cells of `cellw` px laid
side by side, feet on the bottom row. The blitter reads the cell width off the
image, so a dog and a carriage are the same kind of thing to the game and only
the numbers differ.
"""
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

import check_art

P = {
    'k': '#0d0b0f',  # ink
    'b': '#171a26',  # night
    's': '#45301d',  # soil
    'e': '#6b4a2c',  # earth
    'c': '#94703f',  # clay
    'n': '#c9a56a',  # sand
    'g': '#6e4f14',  # gold dark
    'l': '#c4b9a3',  # bone
    't': '#6b7285',  # pewter
    'w': '#9aa3b3',  # pewter lit
    'd': '#454b5c',  # stone
    'm': '#5e1418',  # wool dark
    'r': '#a3262b',  # wool lit
    'f': '#b8862a',  # brass
    'y': '#f0cf6a',  # flame
    'V': '#24405f',  # glass, deep
    'U': '#5d86a8',  # glass, lit
    'J': '#241a12',  # timber
}

H = 32


def canvas(w):
    return [['.'] * w for _ in range(H)]


def rect(g, x0, y0, x1, y1, ch):
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            if 0 <= y < H and 0 <= x < len(g[0]):
                g[y][x] = ch


def px(g, x, y, ch):
    if 0 <= y < H and 0 <= x < len(g[0]):
        g[y][x] = ch


def ring(g, cx, cy, r, ch):
    for y in range(cy - r, cy + r + 1):
        for x in range(cx - r, cx + r + 1):
            d = ((x - cx) ** 2 + (y - cy) ** 2) ** 0.5
            if r - 1.2 < d <= r:
                px(g, x, y, ch)


def rows_of(g):
    return [''.join(r) for r in g]


def shift_legs(g, legs, dx):
    out = [list(r) for r in g]
    for x0, x1, y0, y1 in legs:
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                out[y][x] = '.'
    for x0, x1, y0, y1 in legs:
        for y in range(y0, y1 + 1):
            for x in range(x0 + dx, x1 + dx + 1):
                px(out, x, y, 'c')
    return out


def dog():
    """A terrier trotting, seen from the side and facing right: drop head, short
    legs, tail up, a red collar so he reads as somebody's dog and not a stray."""
    g = canvas(24)
    px(g, 4, 20, 'c')
    px(g, 3, 21, 'c')
    px(g, 4, 21, 'e')
    rect(g, 5, 21, 14, 26, 'c')
    rect(g, 6, 26, 13, 26, 'e')
    rect(g, 14, 19, 19, 25, 'c')
    rect(g, 18, 21, 20, 23, 'n')
    px(g, 20, 22, 'k')
    px(g, 17, 21, 'k')
    rect(g, 15, 18, 17, 19, 'e')
    px(g, 14, 24, 'r')
    px(g, 15, 24, 'r')
    rect(g, 6, 27, 7, 31, 'c')
    rect(g, 12, 27, 13, 31, 'c')
    px(g, 6, 31, 's')
    px(g, 12, 31, 's')
    stand = rows_of(g)
    step = rows_of(shift_legs(g, [(6, 7, 27, 31), (12, 13, 27, 31)], 2))
    return {'cellw': 24, 'frames': [stand, step]}


def cat():
    """A grey cat sitting on the kerb with her tail round her feet. One frame:
    a cat that does not move is a cat."""
    g = canvas(24)
    rect(g, 9, 23, 15, 29, 'd')
    rect(g, 14, 21, 18, 26, 'd')
    px(g, 14, 20, 'd')
    px(g, 15, 20, 'd')
    px(g, 17, 20, 'd')
    px(g, 18, 20, 'd')
    px(g, 16, 22, 'y')
    px(g, 18, 23, 'l')
    rect(g, 5, 26, 8, 29, 'd')
    px(g, 5, 25, 'd')
    px(g, 6, 24, 'd')
    rect(g, 9, 30, 10, 31, 'd')
    rect(g, 14, 30, 15, 31, 'd')
    return {'cellw': 24, 'frames': [rows_of(g)]}


def chicken():
    """A hen with her head down, then up: the two frames are the whole of a hen's
    behaviour and they carry the street's noise."""
    g = canvas(24)
    rect(g, 9, 26, 14, 30, 'l')
    rect(g, 8, 25, 9, 27, 'n')
    px(g, 15, 27, 'l')
    px(g, 11, 31, 'f')
    px(g, 13, 31, 'f')
    down = [list(r) for r in g]
    rect(down, 14, 27, 17, 29, 'l')
    px(down, 17, 28, 'f')
    px(down, 15, 28, 'k')
    px(down, 16, 26, 'r')
    up = [list(r) for r in g]
    rect(up, 14, 21, 17, 23, 'l')
    px(up, 17, 22, 'f')
    px(up, 15, 22, 'k')
    rect(up, 15, 24, 16, 26, 'l')
    px(up, 1, 0, '.')
    rect(up, 15, 19, 16, 20, 'r')
    px(up, 17, 20, 'r')
    return {'cellw': 24, 'frames': [rows_of(down), rows_of(up)]}


def carriage():
    """A two-wheeled gig with a horse: 48 px wide, so the horse is a horse and not
    a dog with a cart tied to it. Frame two steps the horse's legs and turns the
    spokes, which is the difference between a carriage and a boulder."""
    w = 48
    g = canvas(w)
    # the horse, facing right
    rect(g, 27, 14, 40, 22, 'e')
    rect(g, 28, 21, 39, 22, 'c')
    rect(g, 38, 10, 42, 16, 'e')
    rect(g, 40, 10, 44, 14, 'e')
    rect(g, 43, 12, 45, 14, 'c')
    px(g, 45, 13, 'k')
    px(g, 42, 11, 'k')
    rect(g, 41, 8, 43, 9, 'e')
    rect(g, 37, 9, 38, 13, 'k')
    rect(g, 25, 15, 27, 18, 'k')
    rect(g, 26, 19, 27, 21, 'k')
    rect(g, 26, 23, 42, 24, 's')
    px(g, 27, 23, 's')
    px(g, 42, 23, 's')
    for x0 in (29, 36):
        rect(g, x0, 23, x0 + 1, 30, 'e')
        px(g, x0, 31, 'k')
        px(g, x0 + 1, 31, 'k')
    # the cab, on its two big wheels
    rect(g, 2, 9, 22, 20, 'm')
    rect(g, 1, 8, 23, 9, 'k')
    rect(g, 3, 11, 8, 16, 'V')
    px(g, 4, 12, 'U')
    px(g, 5, 13, 'U')
    rect(g, 11, 11, 16, 16, 'V')
    px(g, 12, 12, 'U')
    rect(g, 3, 20, 21, 21, 'f')
    px(g, 18, 20, 'y')
    rect(g, 21, 14, 24, 14, 'e')
    px(g, 24, 15, 'e')
    ring(g, 8, 25, 5, 'J')
    ring(g, 8, 25, 3, 'J')
    px(g, 8, 25, 'y')
    ring(g, 19, 26, 4, 'J')
    ring(g, 19, 26, 2, 'J')
    px(g, 19, 26, 'y')
    stand = rows_of(g)
    turned = [list(r) for r in g]
    for x0 in (29, 36):
        rect(turned, x0, 23, x0 + 1, 30, 'e')
        px(turned, x0, 31, 'k')
    for x0 in (27, 34):
        rect(turned, x0 + 1, 25, x0 + 2, 30, 'e')
        px(turned, x0 + 1, 31, 'k')
    for cx, cy, r in ((8, 25, 3), (19, 26, 2)):
        for ang in (0, 1, 2, 3):
            dx = [r, 0, -r, 0][ang]
            dy = [0, r, 0, -r][ang]
            px(turned, cx + dx, cy + dy, 'J')
    step = rows_of(turned)
    return {'cellw': w, 'frames': [stand, step]}


CREATURES = {
    'dog': dog(),
    'cat': cat(),
    'chicken': chicken(),
    'carriage': carriage(),
}


def check():
    bad = 0
    for name, spec in CREATURES.items():
        cw = spec['cellw']
        for i, rows in enumerate(spec['frames']):
            if len(rows) != H:
                print('  %s frame %d has %d rows' % (name, i, len(rows)))
                bad += 1
            for y, row in enumerate(rows):
                if len(row) != cw:
                    print('  %s frame %d row %d is %d wide' % (name, i, y, len(row)))
                    bad += 1
                    break
                bad_ch = set(row) - set(P) - {'.'}
                if bad_ch:
                    print('  %s frame %d row %d uses %s' % (name, i, y, ''.join(sorted(bad_ch))))
                    bad += 1
                    break
        if spec['frames'][0] == spec['frames'][-1] and len(spec['frames']) > 1:
            print('  %s frames are identical' % name)
            bad += 1
    print('%d creatures, %d problems' % (len(CREATURES), bad))
    return bad == 0


def legend():
    return {k: v for k, v in P.items()}


def frame(name, n):
    spec = CREATURES[name]
    rows = spec['frames'][n]
    print('LEGEND ' + json.dumps(legend(), sort_keys=True))
    print('ROWS ' + json.dumps(rows))


def rows(name):
    """The whole strip: every frame side by side, which is what the PNG holds."""
    spec = CREATURES[name]
    out = [''.join(f[y] for f in spec['frames']) for y in range(H)]
    print('LEGEND ' + json.dumps(legend(), sort_keys=True))
    print('ROWS ' + json.dumps(out))


def verify(png, name):
    spec = CREATURES[name]
    w, h, img = check_art.read_png(png)
    want_w = spec['cellw'] * len(spec['frames'])
    assert (w, h) == (want_w, H), 'expected %dx%d, got %dx%d' % (want_w, H, w, h)
    bad = 0
    for i, rows_ in enumerate(spec['frames']):
        for y, row in enumerate(rows_):
            for x, ch in enumerate(row):
                r, g, b, a = img[y][(i * spec['cellw'] + x) * 4:(i * spec['cellw'] + x) * 4 + 4]
                want = P.get(ch)
                if want is None:
                    ok = a == 0
                    got = 'transparent' if a == 0 else '#%02x%02x%02x' % (r, g, b)
                else:
                    wr, wg, wb = int(want[1:3], 16), int(want[3:5], 16), int(want[5:7], 16)
                    ok = a == 255 and (r, g, b) == (wr, wg, wb)
                    got = '#%02x%02x%02x a=%d' % (r, g, b, a)
                if not ok:
                    bad += 1
                    if bad <= 6:
                        print('  mismatch frame %d (%d,%d) want %s got %s' % (i, x, y, want or 'blank', got))
    print('%s: %s (%d mismatched pixels)' % (png, 'EXACT' if bad == 0 else 'DIFFERS', bad))
    return bad == 0


if __name__ == '__main__':
    cmd = sys.argv[1] if len(sys.argv) > 1 else 'check'
    if cmd == 'check':
        sys.exit(0 if check() else 1)
    elif cmd == 'rows':
        rows(sys.argv[2])
    elif cmd == 'frame':
        frame(sys.argv[2], int(sys.argv[3]))
    elif cmd == 'verify':
        sys.exit(0 if verify(sys.argv[2], sys.argv[3]) else 1)
    else:
        print(__doc__)
        sys.exit(2)
