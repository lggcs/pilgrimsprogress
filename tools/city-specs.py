#!/usr/bin/env python3
"""The Celestial City's own kit: the source of truth for the last frame.

    python3 tools/city-specs.py rows <atlas-row>   # draw_map rows, 128 px wide
    python3 tools/city-specs.py legend             # the letters as hex
    python3 tools/city-specs.py verify <atlas.png>

Bunyan's last frame is light: "the City shone like the sun; the streets also were
paved with gold", and the writing over the gate is "in letters of gold". So this
atlas is the one place in the game with no green in it -- a cream sky with gold
dust in it, the city's towers over a jasper wall with gold jointing, the
inscription band, a pearl leaf, and a street of gold paving. Nothing of Act I's
grass, hedge or boulder is reachable from a zone that declares tileset 'city',
which is the whole point of giving the city a kit instead of recolouring the hill.

A tile id maps to the atlas the way the game computes it:

    col = (id - 1) % 8      row = (id - 1) // 8

Every colour is one of the project's 32 (design/palette.gpl), so the city cannot
drift into a gold the rest of the book does not have.
"""
import json
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

import check_art

P = {
    'S': '#efe3c8',  # sky, cream
    'W': '#e8e6df',  # light, pale
    'X': '#ffffff',  # light itself
    'N': '#c9a56a',  # gold, sand
    'O': '#b8862a',  # gold, brass
    'P': '#f0cf6a',  # gold, flame
    'Q': '#6e4f14',  # gold, dark
    'C': '#94703f',  # gold, shadow
    'j': '#a9c3cf',  # jasper, lit
    'i': '#5d86a8',  # jasper, mid
    'u': '#24405f',  # jasper, shade
    'V': '#c4b9a3',  # pearl, shade
}

TILES = {}
NAMES = {}


def pick(x, y, seed):
    h = ((x * 73856093) ^ (y * 19349663) ^ (seed * 83492791)) & 0xffffffff
    h = (h * 2654435761) & 0xffffffff
    return ((h >> 9) & 0x3fff) / 16383.0


def blank(ch):
    return [[ch] * 16 for _ in range(16)]


def rows_of(g):
    return [''.join(r) for r in g]


# --------------------------------------------------------------- the sky ----

def sky(seed):
    """Cream, with the gold dust the city throws off in it. A flat field of one
    colour reads as paper; two specks a tile read as light."""
    g = blank('S')
    for y in range(16):
        for x in range(16):
            k = pick(x, y, seed)
            if k > 0.94:
                g[y][x] = 'W'
            elif k < 0.05:
                g[y][x] = 'N'
    return rows_of(g)


def sky_band(seed):
    """The band that sits on the skyline, where the light is. Drawn wide and
    soft so a row of it over the towers reads as a glow and not as a stripe."""
    g = blank('S')
    for y in range(16):
        for x in range(16):
            k = pick(x, y, seed)
            if 2 <= y <= 6:
                if k < 0.5:
                    g[y][x] = 'W'
                elif k < 0.56:
                    g[y][x] = 'X'
            elif k > 0.9:
                g[y][x] = 'W'
            elif k < 0.06:
                g[y][x] = 'N'
    return rows_of(g)


def glory(seed):
    """Rolls of light over the wall, so the city is seen through something and
    not past nothing."""
    g = blank('S')
    for x in range(16):
        top = 6 + int(2.4 * math.sin((x + seed) * 0.55)) + int(1.2 * math.sin((x + seed) * 1.9))
        top = max(2, min(13, top))
        for y in range(top, 16):
            g[y][x] = 'W'
        g[top][x] = 'X'
        if top > 0:
            g[top - 1][x] = 'W'
    return rows_of(g)


# ------------------------------------------------------------- the city -----

def tower(kind, seed):
    """What stands over the wall: a spire, a dome, or the wall of the city
    carried away in haze. Gold on cream, so the skyline reads as distance."""
    g = blank('S')
    if kind == 'spire':
        for y in range(16):
            half = 0 if y < 3 else (1 if y < 6 else (2 if y < 10 else 3))
            for x in range(8 - half - 1, 8 + half):
                g[y][x] = 'O'
            if half:
                g[y][7 - half] = 'P'
                g[y][6 + half] = 'Q'
            else:
                g[y][7] = 'P'
        for y in range(0, 2):
            g[y][7] = 'P'
            g[y][8] = 'Q'
        g[1][8] = 'P'
    elif kind == 'dome':
        cx, cy, r = 7.5, 15.0, 7.4
        for y in range(16):
            for x in range(16):
                d = math.hypot(x - cx, (y - cy) * 1.06)
                if d <= r - 1.6:
                    g[y][x] = 'P' if (x < cx and y < cy) else 'N'
                elif d <= r:
                    g[y][x] = 'O'
                elif d <= r + 1.0:
                    g[y][x] = 'C'
        for y in range(2, 6):
            g[y][7] = 'O'
        g[2][7] = 'P'
        g[4][6] = 'P'
        g[4][8] = 'P'
    else:  # wall
        for y in range(16):
            for x in range(16):
                if y < 4:
                    if pick(x, y, seed) > 0.9:
                        g[y][x] = 'W'
                    continue
                if y == 4:
                    g[y][x] = 'P'
                elif y <= 6:
                    g[y][x] = 'N'
                else:
                    course = 0 if y < 10 else 1
                    if (x + course * 4) % 8 == 0:
                        g[y][x] = 'O'
                    else:
                        g[y][x] = 'C' if course else 'N'
    return rows_of(g)


def paving(seed, sheen=0.0, worn=0.0, pool=False, beam=False):
    """One flagstone of gold, with the joint on the tile's own edges so a street
    of them runs on without a seam to stumble over. `sheen` brightens a tile for
    the middle of the road, `worn` roughens one, `pool` sets a light down in it
    and `beam` lays the light out of the gate across the threshold."""
    g = blank('N')
    for y in range(16):
        for x in range(16):
            k = pick(x, y, seed)
            if k < 0.06:
                g[y][x] = 'O'
            elif k > 0.95 - sheen:
                g[y][x] = 'P'
            elif k < 0.09 + worn:
                g[y][x] = 'C'
    if pool:
        for y in range(16):
            for x in range(16):
                d = math.hypot(x - 7.5, y - 7.5)
                if d < 3.0:
                    g[y][x] = 'X'
                elif d < 5.0:
                    g[y][x] = 'P'
                elif d < 6.6:
                    g[y][x] = 'O'
    if beam:
        for y in range(16):
            for x in range(16):
                d = abs(x - 7.5)
                if d < 1.6:
                    g[y][x] = 'X'
                elif d < 3.4:
                    g[y][x] = 'P'
                elif d < 4.6:
                    g[y][x] = 'O'
    for x in range(16):
        g[0][x] = 'O'
        g[15][x] = 'C'
    for y in range(16):
        g[y][0] = 'O'
        g[y][15] = 'C'
    return rows_of(g)


def kerb(seed):
    """The parapet over the drop: a lit coping, its shadow under it, and the
    dark of the terrace below. Solid, and the frame's lower edge."""
    g = blank('Q')
    for x in range(16):
        g[0][x] = 'P'
        g[1][x] = 'N'
        g[2][x] = 'O'
        g[3][x] = 'C'
    for y in range(4, 16):
        for x in range(16):
            if x % 8 == 0:
                g[y][x] = 'O' if y < 9 else 'Q'
            elif y < 9:
                g[y][x] = 'C'
    return rows_of(g)


def jasper(seed):
    """The wall: courses of jasper, clear as the stone the city is called after,
    with the joint between them gold. Two courses a tile, the lower one offset,
    so a wall of these reads as ashlar and not as tiles."""
    g = blank('j')
    for y in range(16):
        course = 0 if y < 8 else 1
        shift = 0 if course == 0 else 4
        jy = y % 8
        for x in range(16):
            jx = (x + shift) % 8
            if jy == 0:
                g[y][x] = 'O'
            elif jy == 7:
                g[y][x] = 'i'
            elif jx == 0:
                g[y][x] = 'O'
            elif jx == 7:
                g[y][x] = 'i'
            else:
                k = pick(x + shift, y, seed)
                if k > 0.92:
                    g[y][x] = 'u'
                elif k < 0.07:
                    g[y][x] = 'W'
    return rows_of(g)


def crest(seed):
    """The top of the wall, where the city is seen over it: a gold coping, its
    shadow, and the courses coming up to it."""
    g = blank('j')
    for x in range(16):
        g[0][x] = 'P'
        g[1][x] = 'N'
        g[2][x] = 'O'
        g[3][x] = 'Q'
        g[4][x] = 'i'
    for y in range(5, 16):
        for x in range(16):
            if x % 8 == 0:
                g[y][x] = 'O'
            elif y % 5 == 0:
                g[y][x] = 'i'
            else:
                g[y][x] = 'j' if (x // 2 + y) % 3 else 'i'
    return rows_of(g)


def inscription(seed, part):
    """The writing over the gate, "in letters of gold". Two tiles tall, so the
    band over the arch is two rows of the gatehouse: the marks are the rhythm of
    lettering and not a legible sentence, because a sentence at 16 px a tile is
    a smudge -- the words themselves are the scene's."""
    g = blank('W')
    for x in range(16):
        g[0][x] = 'V'
        g[15][x] = 'V'
    for y in range(1, 15):
        g[y][0] = 'V'
        g[y][15] = 'V'
    top, bot = (4, 11) if part == 'upper' else (2, 9)
    for x in range(2, 15, 4):
        for y in range(top, bot + 1):
            g[y][x] = 'Q'
        g[top][x] = 'P'
        if x > 1:
            g[top][x - 1] = 'P'
        if x < 14:
            g[bot][x + 1] = 'Q'
    return rows_of(g)


def leaf(seed):
    """The gate leaf: pearl plank under a gold rail, studded. It stands in the
    vault and is solid until the King's command, so it has to read as wood and
    iron from the road and not as a hole in the wall."""
    g = blank('W')
    for x in range(16):
        g[0][x] = 'O'
        g[1][x] = 'N'
        g[14][x] = 'C'
        g[15][x] = 'O'
    for y in range(2, 14):
        for x in range(16):
            if x % 5 == 0:
                g[y][x] = 'V'
    for x, y in ((2, 5), (7, 5), (12, 5), (2, 10), (7, 10), (12, 10)):
        g[y][x] = 'P'
        g[y - 1][x] = 'O'
    return rows_of(g)


def radiance(seed):
    """Light itself, for the sky the host comes out of: rays from above the
    frame, so a band of these reads as glory and not as weather."""
    g = blank('S')
    for y in range(16):
        for x in range(16):
            a = math.atan2(y + 2, x - 7.5)
            band = (a * 11.0) % 2.0
            if band < 0.55:
                g[y][x] = 'X' if y < 6 else 'W'
            elif band < 1.05:
                g[y][x] = 'P'
            elif band < 1.35:
                g[y][x] = 'N'
    return rows_of(g)


# The ids and the chars the zone's legend points at. Ids run 1..24 across three
# atlas rows of eight; the last four cells are left empty for the next thing the
# city needs.
def build():
    def put(tid, name, tile_rows):
        TILES[tid] = tile_rows
        NAMES[tid] = name

    put(1, 'sky', sky(11))
    put(2, 'sky, lit horizon', sky_band(13))
    put(3, 'glory', glory(17))
    put(4, 'far spire', tower('spire', 19))
    put(5, 'far dome', tower('dome', 23))
    put(6, 'far wall', tower('wall', 29))
    put(7, 'street, lit', paving(31, sheen=0.06))
    put(8, 'street', paving(37, sheen=0.02))
    put(9, 'paving', paving(41))
    put(10, 'paving, scattered', paving(43, sheen=0.03))
    put(11, 'paving, light pool', paving(47, pool=True))
    put(12, 'threshold, light from the gate', paving(53, beam=True))
    put(13, 'kerb', kerb(59))
    put(14, 'jasper', jasper(61))
    put(15, 'crest', crest(67))
    put(16, 'inscription, upper', inscription(71, 'upper'))
    put(17, 'inscription, lower', inscription(73, 'lower'))
    put(18, 'gate leaf', leaf(79))
    put(19, 'paving, worn', paving(83, worn=0.05))
    put(20, 'radiance', radiance(89))


build()


def shape(tid):
    rws = TILES[tid]
    assert len(rws) == 16, 'tile %d (%s) has %d rows' % (tid, NAMES[tid], len(rws))
    for i, r in enumerate(rws):
        assert len(r) == 16, 'tile %d (%s) row %d is %d chars' % (tid, NAMES[tid], i, len(r))
        for ch in r:
            assert ch in P, 'tile %d (%s) uses unmapped char %r' % (tid, NAMES[tid], ch)


def verify(path):
    w, h, img = check_art.read_png(path)
    print('atlas %dx%d (want 128x48)' % (w, h))
    bad = 0
    for tid in sorted(TILES):
        shape(tid)
        cx = ((tid - 1) % 8) * 16
        cy = ((tid - 1) // 8) * 16
        if cx + 16 > w or cy + 16 > h:
            print('tile %2d %-30s no cell at %d,%d' % (tid, NAMES[tid], cx, cy))
            bad += 1
            continue
        miss = 0
        for y, row in enumerate(TILES[tid]):
            rb = img[cy + y]
            for x, ch in enumerate(row):
                r, g, b, a = rb[(cx + x) * 4:(cx + x) * 4 + 4]
                want = P[ch]
                wr, wg, wb = int(want[1:3], 16), int(want[3:5], 16), int(want[5:7], 16)
                if a != 255 or (r, g, b) != (wr, wg, wb):
                    miss += 1
                    if miss <= 3:
                        print('  tile %d (%d,%d) want %s got #%02x%02x%02x a=%d'
                              % (tid, x, y, want, r, g, b, a))
        print('tile %2d %-30s at (%3d,%3d): %s'
              % (tid, NAMES[tid], cx, cy, 'EXACT' if miss == 0 else 'DIFFERS %d px' % miss))
        bad += miss
    return bad == 0


def atlas_row(row):
    out = []
    for y in range(16):
        line = ''
        for col in range(8):
            tid = row * 8 + col + 1
            if tid in TILES:
                shape(tid)
                line += TILES[tid][y]
            else:
                line += ' ' * 16
        out.append(line)
    return out


if __name__ == '__main__':
    cmd = sys.argv[1]
    if cmd == 'rows':
        atlas_row(int(sys.argv[2]))
    elif cmd == 'legend':
        print(json.dumps({k: v for k, v in P.items()}, sort_keys=True))
    elif cmd == 'verify':
        ok = verify(sys.argv[2])
        print('ATLAS %s' % ('EXACT' if ok else 'DIFFERS'))
        sys.exit(0 if ok else 1)
    else:
        print('usage: city-specs.py rows <atlas-row> | legend | verify <atlas.png>')
        sys.exit(2)
