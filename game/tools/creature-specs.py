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
import math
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


def canvas(w, h=H):
    return [['.'] * w for _ in range(h)]


def rect(g, x0, y0, x1, y1, ch):
    for y in range(max(0, y0), min(len(g), y1 + 1)):
        for x in range(max(0, x0), min(len(g[0]), x1 + 1)):
            g[y][x] = ch


def px(g, x, y, ch):
    if 0 <= y < len(g) and 0 <= x < len(g[0]):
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
    """A horse-drawn gig, 80 px long and 48 tall: the horse's ears stand level
    with the cab's roof and half again the height of the dreamer, because a horse
    and cart are bigger than a person, and the old 48-px gig read as a dog with a
    box tied to it. Frame two walks the legs and turns the spokes."""
    w, h = 80, 48
    g = canvas(w, h)

    # --- the cab ---
    # A black-lacquered gig: a hooded roof, a window in the side, a panelled
    # skirt, and the driver up on the box with the reins in his hand.
    rect(g, 1, 11, 23, 11, 'k')
    rect(g, 2, 12, 22, 14, 'J')
    rect(g, 1, 15, 23, 15, 'k')
    rect(g, 2, 16, 23, 31, 'm')
    rect(g, 4, 18, 19, 27, 'J')
    rect(g, 5, 19, 18, 26, 'V')
    px(g, 7, 20, 'U')
    px(g, 8, 21, 'U')
    px(g, 9, 22, 'U')
    px(g, 6, 25, 'U')
    px(g, 17, 20, 'U')
    rect(g, 2, 28, 23, 28, 'J')
    rect(g, 2, 32, 23, 33, 'b')
    # the lamp on the front pillar, and the step behind for the footman
    rect(g, 20, 17, 22, 21, 'f')
    rect(g, 21, 18, 21, 20, 'y')
    rect(g, 0, 33, 2, 34, 'J')
    px(g, 0, 35, 'k')
    # the driver: hat, face, coat, and the hand that holds the reins
    rect(g, 24, 27, 32, 28, 'J')
    rect(g, 25, 12, 30, 14, 'k')
    rect(g, 26, 15, 30, 18, 'n')
    px(g, 30, 16, 'k')
    px(g, 26, 15, 'k')
    rect(g, 25, 19, 31, 26, 'k')
    rect(g, 26, 19, 30, 20, 'm')
    rect(g, 31, 21, 33, 22, 'k')
    px(g, 34, 23, 'n')
    rect(g, 32, 27, 35, 28, 'J')
    # the wheels: a tall rear one and a small front one
    wheels(g, 12, 39, 8, 0)
    wheels(g, 34, 41, 6, 0)

    # --- the horse, facing right ---
    # Barrel, rump, chest: a working cob, deep in the chest and short in the back.
    rect(g, 41, 18, 62, 29, 'e')
    rect(g, 42, 30, 61, 30, 'c')
    rect(g, 38, 16, 46, 27, 'e')
    rect(g, 38, 26, 45, 29, 'c')
    rect(g, 60, 17, 66, 31, 'e')
    rect(g, 61, 29, 66, 31, 'c')
    # neck rising from the chest, then the head held forward: poll, face, jaw,
    # and the muzzle reaching a hand's width past the front of the box
    rect(g, 63, 13, 70, 18, 'e')
    rect(g, 65, 9, 70, 14, 'e')
    rect(g, 67, 6, 72, 10, 'e')
    rect(g, 69, 4, 73, 7, 'e')
    rect(g, 71, 7, 76, 11, 'e')
    rect(g, 74, 10, 78, 13, 'e')
    rect(g, 74, 10, 78, 10, 'c')
    rect(g, 70, 11, 74, 14, 'e')
    rect(g, 69, 14, 72, 15, 'c')
    px(g, 72, 8, 'k')
    px(g, 77, 12, 'k')
    px(g, 76, 13, 'k')
    rect(g, 69, 2, 70, 4, 'e')
    rect(g, 72, 2, 73, 4, 'e')
    px(g, 69, 1, 'k')
    px(g, 72, 1, 'k')
    # the mane down the crest of the neck, and the tail off the rump
    for y in range(6, 19):
        px(g, round(67 - (y - 6) * 0.57), y, 'k')
        if y < 10:
            px(g, round(68 - (y - 6) * 0.57), y, 'k')
    rect(g, 36, 15, 39, 25, 'k')
    rect(g, 38, 16, 39, 23, 'e')
    # harness: collar, pad, and the traces running back to the shafts
    rect(g, 59, 18, 61, 30, 's')
    px(g, 58, 29, 's')
    px(g, 57, 30, 's')
    rect(g, 43, 30, 58, 31, 's')
    rect(g, 45, 17, 56, 18, 's')
    # the shafts out to the box
    rect(g, 33, 30, 44, 31, 'e')
    px(g, 44, 32, 'e')
    # legs, drawn by the pose so the second frame can walk them
    legs(g, 0, 0)
    stand = rows_of(g)

    turned = [list(r) for r in g]
    rect(turned, 35, 31, 70, 47, '.')
    legs(turned, 2, -2)
    # the traces and the shafts cross the leg band, so they go back on after it
    rect(turned, 43, 30, 58, 31, 's')
    rect(turned, 33, 30, 44, 31, 'e')
    px(turned, 44, 32, 'e')
    wheels(turned, 12, 39, 8, 1)
    wheels(turned, 34, 41, 6, 1)
    step = rows_of(turned)
    return {'cellw': w, 'h': h, 'frames': [stand, step]}


def legs(g, back, fore):
    """The four legs and the hooves on the bottom row. `back` and `fore` are how
    far the near pair is stepping; the walk alternates them."""
    for x0 in (42, 46):
        rect(g, x0 + back, 31, x0 + 1 + back, 45, 'e')
        px(g, x0 + back, 46, 'k')
        px(g, x0 + 1 + back, 46, 'k')
        px(g, x0 + back, 47, 'k')
        px(g, x0 + 1 + back, 47, 'k')
    for x0 in (60, 64):
        rect(g, x0 + fore, 32, x0 + 1 + fore, 45, 'e')
        px(g, x0 + fore, 46, 'k')
        px(g, x0 + 1 + fore, 46, 'k')
        px(g, x0 + fore, 47, 'k')
        px(g, x0 + 1 + fore, 47, 'k')


def wheels(g, cx, cy, r, turn):
    """A spoked wheel, its tyre on the ground and its spokes turned half a step
    in the second frame, so a moving gig is not a boulder on castors."""
    ring(g, cx, cy, r, 'J')
    for a in range(0, 360, 45):
        rad = math.radians(a + turn * 22.5)
        for d in range(1, r):
            px(g, cx + int(round(math.cos(rad) * d)), cy + int(round(math.sin(rad) * d)), 'J')
    px(g, cx, cy, 'f')


def candle():
    """The parlour candle on its brass saucer, four burn states: lit, half burnt,
    guttering, snuffed. The book lays the strip out tallest first, because the
    burn state is the clock and a taller candle has to read as more time."""
    def base():
        g = canvas(16, 24)
        rect(g, 3, 20, 12, 20, 'f')
        rect(g, 4, 21, 11, 21, 'g')
        rect(g, 5, 22, 10, 22, 'g')
        px(g, 3, 21, 'g')
        px(g, 12, 21, 'g')
        return g

    def shaft(g, top, drips):
        for y in range(top, 20):
            px(g, 7, y, 'l')
            px(g, 8, y, 'w')
            px(g, 9, y, 'c')
        for x in range(6, 10):
            px(g, x, top - 1, 'l')
        px(g, 8, top - 2, 'k')
        for x, y in drips:
            px(g, x, y, 'l')

    lit = base()
    shaft(lit, 4, [(6, 7), (6, 8), (10, 9)])
    px(lit, 7, 2, 'f')
    px(lit, 8, 2, 'y')
    px(lit, 8, 1, 'y')
    px(lit, 8, 0, 'y')

    half = base()
    shaft(half, 9, [(10, 12)])
    px(half, 7, 7, 'f')
    px(half, 8, 7, 'y')
    px(half, 8, 6, 'y')
    px(half, 8, 5, 'y')

    guttering = base()
    shaft(guttering, 14, [])
    px(guttering, 7, 12, 'f')
    px(guttering, 8, 12, 'y')
    px(guttering, 8, 11, 't')
    px(guttering, 7, 10, 't')

    out = base()
    shaft(out, 15, [])
    px(out, 7, 12, 't')
    px(out, 8, 11, 't')
    px(out, 7, 10, 't')

    return {'cellw': 16, 'h': 24,
            'frames': [rows_of(lit), rows_of(half), rows_of(guttering), rows_of(out)]}


CREATURES = {
    'dog': dog(),
    'cat': cat(),
    'chicken': chicken(),
    'carriage': carriage(),
    'candle': candle(),
}


def check():
    bad = 0
    for name, spec in CREATURES.items():
        cw = spec['cellw']
        ch = spec.get('h', H)
        for i, rows in enumerate(spec['frames']):
            if len(rows) != ch:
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
    out = [''.join(f[y] for f in spec['frames']) for y in range(spec.get('h', H))]
    print('LEGEND ' + json.dumps(legend(), sort_keys=True))
    print('ROWS ' + json.dumps(out))


def verify(png, name):
    spec = CREATURES[name]
    want_h = spec.get('h', H)
    w, h, img = check_art.read_png(png)
    want_w = spec['cellw'] * len(spec['frames'])
    assert (w, h) == (want_w, want_h), 'expected %dx%d, got %dx%d' % (want_w, want_h, w, h)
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
