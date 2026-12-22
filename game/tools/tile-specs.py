#!/usr/bin/env python3
"""Interior tile specs: the source of truth for the cottage rework.

    python3 tools/tile-specs.py verify <atlas.png> [ids...]
    python3 tools/tile-specs.py atlasrow <row>     # paste straight into Pivxel

A tile id maps to the atlas the way the game computes it:

    col = (id - 1) % 8      row = (id - 1) // 8

so id 27 is col 3 of atlas row 3. `atlasrow` prints one whole atlas row (eight
16-px tiles, 128 px) as a JSON array for Pivxel's draw_map, so a row cannot be
misaligned by hand.

One tile is one cell, so a chair cannot be laid over the floorboards: the cell
holds either floor or chair. Furniture is therefore composited here, over the
exact floor tile it stands on, and the composite is what gets drawn and
verified. `over()` keeps the background wherever the art has a space, which
makes the plank seams continue through the gaps of a stool or a table's legs.
"""
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

import check_art

# Master palette, 32 colours (design/palette.gpl).
P = {
    'k': '#0d0b0f',  # ink
    'b': '#171a26',  # night
    's': '#45301d',  # soil
    'e': '#6b4a2c',  # earth
    'c': '#94703f',  # clay (mid wood)
    'n': '#c9a56a',  # sand (light wood)
    'g': '#6e4f14',  # gold dark
    'l': '#c4b9a3',  # bone (linen)
    't': '#6b7285',  # pewter
    'w': '#9aa3b3',  # pewter lit
    'd': '#454b5c',  # stone
    'm': '#5e1418',  # wool dark
    'r': '#a3262b',  # wool lit
    'f': '#b8862a',  # brass
    'y': '#f0cf6a',  # flame
}

TILES = {}
NAMES = {}

# --------------------------------------------------------------- ground ----

# The floorboards the rooms stand on. Two 7-px boards per tile, seam on rows 7
# and 15, end joints staggered between the two boards, a little grain. Because
# the seams fall on the tile edges the boards run on across a whole room without
# the per-tile box the old floor drew around every 16 px.
FLOOR = [
    'eeeeeseeeeeeeeee',
    'eeceeseeeeeeceee',
    'eeeeeseeeeeeeeee',
    'eeeeeseeceeeeeee',
    'eeeeeseeeeeeeece',
    'ceceeseeeeeeeeee',
    'eeeeeseeeeeeceee',
    'ssssssssssssssss',
    'eeeeeeeeeeeceeee',
    'eeeeeeeeeeeceeee',
    'eeeceeeeeeeseeee',
    'eeeeeeeeeeeceeee',
    'eceeeeeeeeeceeee',
    'eeeeeeeeeeeceeee',
    'eeeeeeceeeeceeee',
    'ssssssssssssssss',
]

# The plaster band the wall props hang on: id 2's course, so a shelf or a cloak
# peg continues the wall instead of punching a patch into it.
WALL = [
    'ssssssssssssssss',
    'sssssssscsssssss',
    'ssssssssssssssss',
    'eeeeeeeeeeeeeeee',
    'ssssssssssssssss',
    'ssssssssssssssss',
    'ssssssssssssssss',
    'eeeeeeeeeeeeeeee',
    'ssssssssssssssss',
    'sssscsssssssssss',
    'ssssssssssssssss',
    'eeeeeeeeeeeeeeee',
    'ssssssssssssssss',
    'ssssssssssssssss',
    'ssssssssssssssss',
    'eeeeeeeeeeeeeeee',
]


def bg_floor(w=16, h=16):
    """The floor under a w-by-h patch, at tile phase, as art rows."""
    return [''.join(FLOOR[y % 16][x % 16] for x in range(w)) for y in range(h)]


def over(base, art, what=''):
    """Keep the background wherever the art has a space."""
    assert len(art) == len(base), '%s: %d art rows over %d base rows' % (
        what, len(art), len(base))
    rows = []
    for y, a in enumerate(art):
        assert len(a) == len(base[y]), '%s: row %d is %d wide, background is %d' % (
            what, y, len(a), len(base[y]))
        rows.append(''.join(base[y][x] if a[x] == ' ' else a[x] for x in range(len(a))))
    return rows


def cut(art, cx, cy=0, size=16):
    """Cut one 16-px tile out of a wide (or tall) sheet of art."""
    return [art[cy * size + y][cx * size:(cx + 1) * size] for y in range(size)]


# ----------------------------------------------------------------- door ----
# The door is 16 x 32, so it is authored once and cut into a top and a bottom.
# Frame, three planks, two iron straps, a brass ring. No ink outlines: the whole
# kit separates shapes by value, the way the wall and the rug already do.

DOOR_PLANK = 's' + 'cccc' + 'e' + 'cccc' + 'e' + 'cccc' + 's'
DOOR_GRAIN = 's' + 'cccc' + 'e' + 'ccnc' + 'e' + 'cccc' + 's'
DOOR_RAIL = 's' + 'e' * 14 + 's'
DOOR_BEVEL = 's' + 'n' * 14 + 's'
DOOR_STRAP = 's' + 'd' * 14 + 's'
DOOR_LIT = 's' + 't' * 14 + 's'
DOOR_RING = 's' + 'eeeeeee' + 'ff' + 'eeeee' + 's'
DOOR_EDGE = 's' * 16

DOOR = [
    DOOR_EDGE,
    DOOR_BEVEL,
    DOOR_PLANK,
    DOOR_PLANK,
    DOOR_GRAIN,
    DOOR_PLANK,
    DOOR_STRAP,
    DOOR_PLANK,
    DOOR_PLANK,
    DOOR_GRAIN,
    DOOR_PLANK,
    DOOR_PLANK,
    DOOR_LIT,
    DOOR_PLANK,
    DOOR_PLANK,
    DOOR_GRAIN,
    DOOR_RAIL,
    DOOR_PLANK,
    DOOR_PLANK,
    DOOR_GRAIN,
    DOOR_PLANK,
    DOOR_PLANK,
    DOOR_RING,
    DOOR_PLANK,
    DOOR_GRAIN,
    DOOR_PLANK,
    DOOR_PLANK,
    DOOR_RAIL,
    DOOR_EDGE,
    DOOR_EDGE,
    DOOR_EDGE,
    DOOR_EDGE,
]

# -------------------------------------------------------------- chimney ----
# Coursed stone, repeating in both directions: four courses to a tile, the
# vertical joints alternating so a stack reads as masonry and not as a grid.

MORTAR = 's' * 16
COURSE_A = 'd' * 4 + 's' + 'd' * 11
COURSE_B = 'd' * 12 + 's' + 'd' * 3
COURSE_A_LIT = 'd' * 4 + 's' + 'd' * 3 + 't' + 'd' * 7
COURSE_B_LIT = 'd' * 6 + 't' + 'd' * 5 + 's' + 'd' * 3

CHIMNEY = [
    COURSE_A, COURSE_A_LIT, COURSE_A, MORTAR,
    COURSE_B, COURSE_B_LIT, COURSE_B, MORTAR,
    COURSE_A, COURSE_A, COURSE_A_LIT, MORTAR,
    COURSE_B, COURSE_B, COURSE_B_LIT, MORTAR,
]

# The chimney's last course carries the mantel beam, two tiles wide.
MANTEL = (
    [COURSE_A, COURSE_A_LIT, COURSE_A, MORTAR,
     COURSE_B, COURSE_B_LIT, COURSE_B, MORTAR,
     COURSE_A, COURSE_A_LIT, COURSE_A, MORTAR, COURSE_A]
    + ['n' * 16, 'c' * 16, 's' * 16]
)

# --------------------------------------------------------------- hearth ----
# The fire, 32 px wide under the mantel: jambs each side, a sooty opening, a
# stack of logs and the flames. Authored whole so the flames can sit across the
# seam between the two tiles.

FIRE_LOGS = 'eeee' * 6
FIRE_LOGS_LIT = 'ecce' * 6
FIRE_TONGUE = [
    'ss' + 'rr' + 'ffff' + 'yyyyyyyy' + 'ffff' + 'rr' + 'ss',
    's' + 'rrr' + 'ffff' + 'yyyyyyyy' + 'ffff' + 'rrr' + 's',
    'rr' + 'fffffff' + 'yyyyyy' + 'fffffff' + 'rr',
    'rrrr' + 'ffff' + 'yyyyyyyy' + 'ffff' + 'rrrr',
    'rrrrrr' + 'ffffffffffff' + 'rrrrrr',
]
FIRE_SOOT = 's' * 24

FIRE = ['tttt' + FIRE_SOOT + 'tttt', 'dddd' + FIRE_SOOT + 'dddd']
FIRE += ['dddd' + FIRE_SOOT + 'dddd'] * 4
FIRE += ['dddd' + FIRE_LOGS + 'dddd', 'dddd' + FIRE_LOGS_LIT + 'dddd']
FIRE += ['dddd' + t + 'dddd' for t in FIRE_TONGUE]
FIRE += ['dddd' + FIRE_SOOT + 'dddd'] * 3

# The hearth stone, in front of the fire, set into the floorboards.
HEARTH = over(bg_floor(), [
    ' ' * 16,
    ' ' * 16,
    '   ' + 't' * 10 + '   ',
    '   t' + 'd' * 8 + 't   ',
    '   d' + 'd' * 8 + 'd   ',
    '   d' + 'd' * 8 + 'd   ',
    '   d' + 'd' * 8 + 'd   ',
    '   d' + 'd' * 8 + 'd   ',
    '   d' + 'd' * 8 + 'd   ',
    '   d' + 'd' * 8 + 'd   ',
    '   t' + 'd' * 8 + 't   ',
    '   ' + 's' * 10 + '   ',
    ' ' * 16,
    ' ' * 16,
    ' ' * 16,
    ' ' * 16,
], 'hearth')

# ------------------------------------------------------------------ bed ----
# A bed with a headboard, a bolster and a blanket, 32 x 32.

def bed_side(mid):
    assert len(mid) == 28, 'bed row is %d wide, want 28' % len(mid)
    return 'se' + mid + 'es'


PILLOW = 's' + 'l' * 26 + 's'
BLANKET = 'm' * 8 + 'r' + 'm' * 8 + 'r' + 'm' * 10

BED = ['s' * 32]
BED += [bed_side('e' * 28)] * 2
BED += [bed_side('s' * 28)]
BED += [bed_side(PILLOW)] * 3
BED += [bed_side('s' * 28)]
BED += [bed_side('l' * 28)] * 2
BED += [bed_side('s' * 28)]
BED += [bed_side(BLANKET)] * 15
BED += [bed_side('s' * 28)]
BED += [bed_side('n' * 28)]
BED += [bed_side('e' * 28)] * 2
BED += [bed_side('s' * 28)]
BED += ['s' * 32]

# ---------------------------------------------------------------- table ----
# The table, 32 x 32, with the book open on it and the legs standing on the
# boards, the floor showing through everywhere the table is not.

BOOK_TOP = 's' * 9
BOOK_MID = 's' + 'lll' + 's' + 'lll' + 's'


def table_row(mid):
    assert len(mid) == 30, 'table row is %d wide, want 30' % len(mid)
    return 's' + mid + 's'


TABLE_LEG = ' ' * 3 + 'es' + ' ' * 22 + 'es' + ' ' * 3

TABLE = [' ' * 32, ' ' * 32, 's' * 32]
TABLE += [table_row('n' * 30)] * 2
TABLE += [table_row('n' * 17 + BOOK_TOP + 'n' * 4)]
TABLE += [table_row('n' * 17 + BOOK_MID + 'n' * 4)] * 2
TABLE += [table_row('n' * 17 + BOOK_TOP + 'n' * 4)]
TABLE += [table_row('n' * 30)]
TABLE += [table_row('c' * 30)]
TABLE += ['s' * 32]
TABLE += [TABLE_LEG] * 14
TABLE += [' ' * 32] * 6
TABLE = over(bg_floor(32, 32), TABLE, 'table')

# --------------------------------------------------------------- seating ----

STOOL = over(bg_floor(), [
    ' ' * 16,
    ' ' * 16,
    ' ' * 16,
    ' ' * 16,
    ' ' * 16,
    '   ' + 's' * 10 + '   ',
    '   s' + 'n' * 8 + 's   ',
    '   s' + 'c' * 8 + 's   ',
    '   ' + 's' * 10 + '   ',
    '    s' + ' ' * 6 + 's    ',
    '    s' + ' ' * 6 + 's    ',
    '    s' + ' ' * 6 + 's    ',
    '    s' + ' ' * 6 + 's    ',
    '    e' + ' ' * 6 + 'e    ',
    '    s' + ' ' * 6 + 's    ',
    ' ' * 16,
], 'stool')

# A ladder-back chair, so the table is not surrounded by stools alone.
CHAIR = over(bg_floor(), [
    ' ' * 16,
    ' ' * 16,
    ' ' * 16,
    '     ' + 's' * 6 + '     ',
    '     s' + 'cccc' + 's     ',
    '     sc' + '  ' + 'cs     ',
    '     sc' + '  ' + 'cs     ',
    '     s' + 'cccc' + 's     ',
    '   ' + 's' * 10 + '   ',
    '   s' + 'n' * 8 + 's   ',
    '   ' + 's' * 10 + '   ',
    '    s' + ' ' * 6 + 's    ',
    '    e' + ' ' * 6 + 'e    ',
    '    s' + ' ' * 6 + 's    ',
    '    s' + ' ' * 6 + 's    ',
    ' ' * 16,
], 'chair')

# --------------------------------------------------------------- storage ----

CHEST_BAND = 's' + 'cc' + 'd' + 'cccc' + 'd' + 'cc' + 's'
CHEST_LOCK = 's' + 'cc' + 'd' + 'c' + 'ff' + 'c' + 'd' + 'cc' + 's'

CHEST = over(bg_floor(), [
    ' ' * 16,
    ' ' * 16,
    ' ' * 16,
    '  ' + 's' * 12 + '  ',
    '  s' + 'n' * 10 + 's  ',
    '  s' + 'c' * 10 + 's  ',
    '  ' + 's' * 12 + '  ',
    '  ' + CHEST_BAND + '  ',
    '  ' + CHEST_LOCK + '  ',
    '  ' + CHEST_BAND + '  ',
    '  ' + CHEST_BAND + '  ',
    '  ' + 's' * 12 + '  ',
    ' ' * 16,
    ' ' * 16,
    ' ' * 16,
    ' ' * 16,
], 'chest')

BARREL = over(bg_floor(), [
    ' ' * 16,
    ' ' * 16,
    ' ' * 16,
    ' ' * 16,
    '    ' + 's' * 8 + '    ',
    '   s' + 'n' * 8 + 's   ',
    '  s' + 'd' * 10 + 's  ',
    '  s' + 'c' * 10 + 's  ',
    '  s' + 'd' + 'c' * 8 + 'd' + 's  ',
    '  s' + 'd' * 10 + 's  ',
    '  s' + 'c' * 10 + 's  ',
    '  s' + 'd' * 10 + 's  ',
    '   s' + 'c' * 8 + 's   ',
    '    ' + 's' * 8 + '    ',
    ' ' * 16,
    ' ' * 16,
], 'barrel')

PAIL = over(bg_floor(), [
    ' ' * 16,
    ' ' * 16,
    '       ss       ',
    '      s  s      ',
    '     s    s     ',
    '    s      s    ',
    '    ' + 's' * 8 + '    ',
    '    s' + 'tttttt' + 's    ',
    '    s' + 'cccccc' + 's    ',
    '    s' + 'd' * 6 + 's    ',
    '    s' + 'cccccc' + 's    ',
    '    s' + 'd' * 6 + 's    ',
    '    ' + 's' * 8 + '    ',
    ' ' * 16,
    ' ' * 16,
    ' ' * 16,
], 'pail')

# A shelf on the wall with two pewter pots standing on it.
SHELF = over(WALL, [
    ' ' * 16,
    '   t        t   ',
    '  ttt      ttt  ',
    '  twt      twt  ',
    '  ttt      ttt  ',
    'n' * 16,
    'c' * 16,
    's' * 16,
    ' ' * 16,
    ' ' * 16,
    ' ' * 16,
    ' ' * 16,
    ' ' * 16,
    ' ' * 16,
    ' ' * 16,
    ' ' * 16,
], 'shelf')

# A peg by the door with a cloak hanging from it.
PEG = over(WALL, [
    ' ' * 16,
    ' ' * 16,
    '      cc        ',
    '      cc        ',
    '     sccs       ',
    '   s' + 'm' * 7 + 's    ',
    '   s' + 'm' + 'rrrrr' + 'm' + 's    ',
    '   s' + 'm' + 'rrrrr' + 'm' + 's    ',
    '   s' + 'm' * 7 + 's    ',
    '   s' + 'm' * 7 + 's    ',
    '    s' + 'mmmm' + 's      ',
    '    s' + 'mmm' + 's       ',
    '     s' + 'm' + 's        ',
    ' ' * 16,
    ' ' * 16,
    ' ' * 16,
], 'peg')

# The cradle, because the child is on stage.
CRADLE = over(bg_floor(), [
    ' ' * 16,
    ' ' * 16,
    ' ' * 16,
    ' ' * 16,
    ' ' * 16,
    '   ' + 's' * 10 + '   ',
    '   s' + 'l' * 8 + 's   ',
    '   s' + 'l' * 8 + 's   ',
    '   s' + 'l' * 8 + 's   ',
    '   s' + 'c' * 8 + 's   ',
    '   ' + 's' * 10 + '   ',
    '   s' + ' ' * 8 + 's   ',
    '   s' + ' ' * 8 + 's   ',
    '   s' + ' ' * 8 + 's   ',
    '  s' + ' ' * 10 + 's  ',
    ' ss' + ' ' * 10 + 'ss ',
], 'cradle')

# The pot, on a low fire by the hearth.
CAULDRON = over(bg_floor(), [
    ' ' * 16,
    ' ' * 16,
    ' ' * 16,
    ' ' * 16,
    ' ' * 16,
    '    ' + 's' * 8 + '    ',
    '    s' + 'd' * 6 + 's    ',
    '    sd' + 'tttt' + 'ds    ',
    '    sd' + 'tttt' + 'ds    ',
    '    s' + 'd' * 6 + 's    ',
    '     s' + 'dddd' + 's     ',
    '     s' + 'ssss' + 's     ',
    '   ' + 'r' * 10 + '   ',
    '    ' + 'rr' + 'yyyy' + 'rr' + '    ',
    '    ' + 'r' * 8 + '    ',
    ' ' * 16,
], 'cauldron')

# ------------------------------------------------------------------ kit ----
# ids follow the atlas addressing above: row 3 is 25..32, row 4 is 33..40,
# row 5 is 41..48.

NAMES[19] = 'floor plank'
TILES[19] = FLOOR

NAMES[25] = 'door top'
TILES[25] = cut(DOOR, 0, 0)
NAMES[26] = 'door bottom'
TILES[26] = cut(DOOR, 0, 1)

NAMES[27] = 'chimney course'
TILES[27] = CHIMNEY
NAMES[28] = 'chimney, mantel'
TILES[28] = MANTEL
NAMES[29] = 'firebox left'
TILES[29] = cut(FIRE, 0)
NAMES[30] = 'firebox right'
TILES[30] = cut(FIRE, 1)
NAMES[31] = 'hearth stone'
TILES[31] = HEARTH

NAMES[32] = 'bed head left'
TILES[32] = cut(BED, 0, 0)
NAMES[33] = 'bed head right'
TILES[33] = cut(BED, 1, 0)
NAMES[34] = 'bed foot left'
TILES[34] = cut(BED, 0, 1)
NAMES[35] = 'bed foot right'
TILES[35] = cut(BED, 1, 1)

NAMES[36] = 'table left'
TILES[36] = cut(TABLE, 0, 0)
NAMES[37] = 'table right, book'
TILES[37] = cut(TABLE, 1, 0)
NAMES[38] = 'table legs left'
TILES[38] = cut(TABLE, 0, 1)
NAMES[39] = 'table legs right'
TILES[39] = cut(TABLE, 1, 1)

NAMES[40] = 'stool'
TILES[40] = STOOL
NAMES[41] = 'coffer'
TILES[41] = CHEST
NAMES[42] = 'barrel'
TILES[42] = BARREL
NAMES[43] = 'shelf, pewter'
TILES[43] = SHELF
NAMES[44] = 'peg, cloak'
TILES[44] = PEG
NAMES[45] = 'cradle'
TILES[45] = CRADLE
NAMES[46] = 'cauldron'
TILES[46] = CAULDRON
NAMES[47] = 'chair'
TILES[47] = CHAIR
NAMES[48] = 'pail'
TILES[48] = PAIL


def check_shape(tid):
    rows = TILES[tid]
    assert len(rows) == 16, 'tile %d (%s) has %d rows' % (tid, NAMES[tid], len(rows))
    for i, r in enumerate(rows):
        assert len(r) == 16, 'tile %d (%s) row %d is %d chars: %r' % (
            tid, NAMES[tid], i, len(r), r)
        for ch in r:
            assert ch in P, 'tile %d (%s) row %d uses unmapped char %r' % (
                tid, NAMES[tid], i, ch)


def verify(path, ids=None):
    w, h, img = check_art.read_png(path)
    ids = ids or sorted(TILES)
    bad = 0
    for tid in ids:
        check_shape(tid)
        cx = ((tid - 1) % 8) * 16
        cy = ((tid - 1) // 8) * 16
        if cx + 16 > w or cy + 16 > h:
            print('tile %2d %-18s no cell at %d,%d (atlas %dx%d)'
                  % (tid, NAMES[tid], cx, cy, w, h))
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
        print('tile %2d %-18s at (%3d,%3d): %s'
              % (tid, NAMES[tid], cx, cy, 'EXACT' if miss == 0 else 'DIFFERS %d px' % miss))
        bad += miss
    return bad == 0


def atlas_row(row):
    """Print one atlas row (8 tiles, 128 px wide) as draw_map rows.

    A cell with no spec is a space, which draw_map leaves untouched, so a row
    can be redrawn without disturbing a tile it does not own."""
    out = []
    for y in range(16):
        line = ''
        for col in range(8):
            tid = row * 8 + col + 1
            if tid in TILES:
                check_shape(tid)
                line += TILES[tid][y]
            else:
                line += ' ' * 16
        out.append(line)
    print(json.dumps(out, separators=(',', ':')))


if __name__ == '__main__':
    cmd = sys.argv[1]
    if cmd == 'rows':
        check_shape(int(sys.argv[2]))
        print(json.dumps(TILES[int(sys.argv[2])]))
    elif cmd == 'atlasrow':
        atlas_row(int(sys.argv[2]))
    else:
        ids = [int(a) for a in sys.argv[3:]] or None
        ok = verify(sys.argv[2], ids)
        print('ATLAS %s' % ('EXACT' if ok else 'DIFFERS'))
        sys.exit(0 if ok else 1)
