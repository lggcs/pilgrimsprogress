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

# Field tiles live in their own atlas and their own namespace: id 33 is a
# cottage roof outdoors and a bed head indoors, so one dict cannot hold both.
FTILES = {}
FNAMES = {}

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

# ------------------------------------------------------- the draper's shop ----
# Row 6 (ids 49..56): the one house in the Street a man can walk into, and so
# the only trade in Act I that needs its own kit. Cloth on a shelf, a dress
# form, two counters, and the candle the parlour is timed by, drawn in its three
# burn states and snuffed. Same rules as the cottage: no ink outlines, shapes
# separated by value, and anything standing on the floor is composited over the
# boards it stands on.

def cloth_bolts():
    """Three bolts of cloth stood on a shelf: red wool, blue, and linen."""
    art = [[' '] * 16 for _ in range(16)]

    def bolt(x, top, body, hi, sh):
        for y in range(top, 13):
            for i in range(4):
                art[y][x + i] = body
            art[y][x] = hi
            art[y][x + 3] = sh
        art[top - 1][x + 1] = body
        art[top - 1][x + 2] = body

    bolt(1, 5, 'r', 'n', 'm')
    bolt(6, 4, 'V', 'U', 'b')
    bolt(11, 6, 'l', 'w', 'c')
    for x in range(16):
        art[13][x] = 'n'
        art[14][x] = 'e' if x % 2 else 'c'
    art[15][0] = 's'
    art[15][15] = 's'
    return over(WALL, [''.join(r) for r in art], 'cloth bolts')


def dress_form():
    """The tailor's dummy: a padded torso on a cross foot."""
    art = [[' '] * 16 for _ in range(16)]
    for y, x0, x1 in [(3, 7, 8), (4, 5, 10), (5, 4, 11), (6, 3, 12),
                      (7, 3, 12), (8, 3, 12), (9, 4, 11), (10, 4, 11),
                      (11, 3, 12), (12, 3, 12)]:
        for x in range(x0, x1 + 1):
            art[y][x] = 'l'
        art[y][x0] = 'w'
        art[y][x1] = 'c'
    for y in range(4, 13):
        art[y][8] = 'l'
    art[10][8] = 'c'
    art[13][7] = 'e'
    art[13][8] = 'c'
    for x in range(4, 12):
        art[14][x] = 'c'
    art[15][4] = 's'
    art[15][11] = 's'
    return over(bg_floor(), [''.join(r) for r in art], 'dress form')


def shop_counter(ledger):
    """A shop counter, with either a folded length of wool or the day-book on
    it. One tile, so the pair can stand side by side across the shop floor."""
    art = [[' '] * 16 for _ in range(16)]
    for x in range(16):
        art[5][x] = 'n'
        art[6][x] = 'c'
        art[7][x] = 'e'
        art[12][x] = 's'
    for y in range(8, 12):
        for x in range(1, 15):
            art[y][x] = 'c'
        art[y][1] = 'e'
        art[y][14] = 'e'
        art[y][2] = 's'
        art[y][13] = 's'
    if ledger:
        for x in range(3, 13):
            art[2][x] = 'l'
            art[3][x] = 'w'
            art[4][x] = 'c'
        art[2][8] = 's'
        art[3][8] = 's'
        for x in range(4, 7):
            art[2][x] = 's'
        for x in range(9, 12):
            art[3][x] = 's'
        art[2][13] = 'f'
        art[3][12] = 'f'
        art[3][13] = 'g'
    else:
        for y in (2, 3):
            for x in range(2, 9):
                art[y][x] = 'r'
        for x in range(2, 9):
            art[4][x] = 'm'
        art[2][2] = 'n'
        art[9][9] = 'l'
        art[9][10] = 'l'
    return over(bg_floor(), [''.join(r) for r in art], 'counter')


def candle_tile(state):
    """The parlour candle in a brass saucer: 3 lit, 2 half burnt, 1 guttering,
    0 snuffed. The three lit states are the clock the room watches."""
    art = [[' '] * 16 for _ in range(16)]
    for x in range(4, 12):
        art[14][x] = 'f'
    art[14][4] = 'g'
    art[14][11] = 'g'
    for x in range(5, 11):
        art[15][x] = 'g'
    art[15][5] = 's'
    art[15][10] = 's'
    top = {3: 5, 2: 8, 1: 11, 0: 12}[state]
    for y in range(top, 14):
        art[y][7] = 'l'
        art[y][8] = 'l'
    for x in range(6, 10):
        art[top - 1][x] = 'l'
    if state == 3:
        art[top - 2][7] = 'f'
        art[top - 2][8] = 'y'
        art[top - 3][7] = 'y'
        art[top - 4][7] = 'y'
        art[top + 2][6] = 'l'
        art[top + 3][6] = 'l'
        art[top + 5][9] = 'l'
    elif state == 2:
        art[top - 2][7] = 'f'
        art[top - 2][8] = 'y'
        art[top - 3][8] = 'y'
        art[top + 2][9] = 'l'
    elif state == 1:
        art[top - 2][7] = 'y'
        art[top - 2][8] = 'y'
        art[top - 3][8] = 't'
        art[top - 4][7] = 't'
        art[top + 1][9] = 'l'
    else:
        art[top - 2][7] = 'k'
        art[top - 3][8] = 't'
        art[top - 4][7] = 't'
    return over(bg_floor(), [''.join(r) for r in art], 'candle')


# ------------------------------------------------------------------ kit ----
# ids follow the atlas addressing above: row 3 is 25..32, row 4 is 33..40,
# row 5 is 41..48, row 6 is 49..56, and row 7 is 57..64 -- of which only 57, the
# mangle, is spoken for.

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

NAMES[49] = 'shop, cloth bolts'
TILES[49] = cloth_bolts()
NAMES[50] = 'shop, dress form'
TILES[50] = dress_form()
NAMES[51] = 'counter, folded cloth'
TILES[51] = shop_counter(False)
NAMES[52] = 'counter, day-book'
TILES[52] = shop_counter(True)
NAMES[53] = 'candle, lit'
TILES[53] = candle_tile(3)
NAMES[54] = 'candle, half burnt'
TILES[54] = candle_tile(2)
NAMES[55] = 'candle, guttering'
TILES[55] = candle_tile(1)
NAMES[56] = 'candle, snuffed'
TILES[56] = candle_tile(0)

# The washhouse mangle. Two rollers in an open frame, the shirt pinched in the
# bite between them and hanging out below, and a crank on the right-hand post --
# the handle the washer puts the dreamer's own hand on. It is the only tile past
# 56, and it opens row 7 because every cell above it was spoken for by a zone.
MANGLE = over(bg_floor(), [
    ' ' * 16,
    '  ' + 's' * 10 + '    ',
    '  s' + 'e' * 8 + 's' + '    ',
    '  s' + ' ' * 8 + 's' + '    ',
    '  s' + ' tttttt ' + 's' + '    ',
    '  s' + ' wwwwww ' + 's' + '  n ',
    '  s' + ' tttttt ' + 's' + 'cn  ',
    '  s' + ' llllll ' + 's' + ' n  ',
    '  s' + ' llllll ' + 's' + '    ',
    '  s' + ' tttttt ' + 's' + '    ',
    '  s' + ' wwwwww ' + 's' + '    ',
    '  s' + ' tttttt ' + 's' + '    ',
    '  s' + '  llll  ' + 's' + '    ',
    '  ' + 's' * 10 + '    ',
    '  e' + ' ' * 8 + 'e' + '    ',
    '  s' + ' ' * 8 + 's' + '    ',
], 'mangle')

NAMES[57] = 'mangle'
TILES[57] = MANGLE

# The armoury's stands. Bunyan hangs the room with the furniture of the Lord, so
# the stands are not shop mannequins but forms dressed out in proof armour, a
# sword hung at the side of each, and the one he takes his harness off leaves a
# bare wooden form with the straps still hanging from the shoulders.
SUIT_ON_FORM = over(bg_floor(), [
    ' ' * 16,
    '      wwww      ',
    '     wttttw     ',
    '     wtbbtw  ff ',
    '     wttttw  ee ',
    '   wwt tt twwee ',
    '    wttttttbffff',
    '    wttrrttb wt ',
    '    wtrrrrtb wt ',
    '    wttrrttb wt ',
    '    bttttttb wt ',
    '    bttttttb wt ',
    '     bttttb  wt ',
    '       ee       ',
    '    cccccccc    ',
    '    s      s    ',
], 'suit of proof, on a form')

BARE_FORM = over(bg_floor(), [
    ' ' * 16,
    ' ' * 16,
    ' ' * 16,
    ' ' * 16,
    '    nnnnnnnn    ',
    '    cccccccc    ',
    '     s ce s     ',
    '     s ce s     ',
    '       ce       ',
    '       ce       ',
    '       ce       ',
    '       ce       ',
    '       ce       ',
    '       ce       ',
    '    cccccccc    ',
    '    s      s    ',
], 'dress form, bare')

NAMES[58] = 'suit of proof, on a form'
TILES[58] = SUIT_ON_FORM
NAMES[59] = 'dress form, bare'
TILES[59] = BARE_FORM

# A stand is two tiles wide and two tall, because a harness on a form is a
# man's height and half a shop mannequin's was the wrong thing to stand in a
# room with four women in it. One 32 x 32 piece, cut into four cells: the top
# two carry the helm and the breastplate, the bottom two the tassets, the
# form's post and its plinth, and the sword hangs down the right-hand side of
# the whole piece so it reads as one object across the seam.
ARMOURED_STAND = over(bg_floor(32, 32), [
    '                                ',
    '              wwww              ',
    '             wttttw             ',
    '             wkkkkw             ',
    '             wttttw             ',
    '            bwttttwb            ',
    '        wwt  bttttb  tww        ',
    '        wttbttttttttbttw        ',
    '        wtbwtttrrtttwbtw        ',
    '        wtbwttrrrrttwbtw        ',
    '        wtbwtttrrtttwbtw        ',
    '        wtbwtttrrtttwbtwgff     ',
    '        wtbbtttrrtttbbtwgee     ',
    '        wtbbtttrrtttbbtwgee     ',
    '        wtbbttttttttbbtwffff    ',
    '        wtbeeeeffeeeebtw tb     ',
    '        wtbbtbttttbtbbtw tb     ',
    '        wtbbtbttttbtbbtw tb     ',
    '        wtbbtbttttbtbbtw tb     ',
    '        wtbbtbttttbtbbtw tb     ',
    '        wtwbtbttttbtbwtw tb     ',
    '           btbttttbtb    tb     ',
    '            bttttttb     tb     ',
    '               cn        tb     ',
    '               cn        tb     ',
    '               cn        tb     ',
    '               cn         b     ',
    '               cn               ',
    '          cnnnnnnnnnnc          ',
    '         cnnnnnnnnnnnnc         ',
    '         ecccccccccccce         ',
    '          ssssssssssss          ',
], 'suit of proof, on a form')

BARE_STAND = over(bg_floor(32, 32), [
    '                                ',
    '                                ',
    '                                ',
    '                                ',
    '                                ',
    '                                ',
    '           cnnnnnnnnc           ',
    '           cnnnnnnnnc           ',
    '            s  cn  s            ',
    '            s  cn  s            ',
    '            s  cn  s            ',
    '            s  cn  s            ',
    '            s  cn  s            ',
    '               cn               ',
    '               cn               ',
    '               cn               ',
    '               cn               ',
    '               cn               ',
    '               cn               ',
    '               cn               ',
    '               cn               ',
    '               cn               ',
    '               cn               ',
    '               cn               ',
    '               cn               ',
    '               cn               ',
    '               cn               ',
    '               cn               ',
    '          cnnnnnnnnnnc          ',
    '         cnnnnnnnnnnnnc         ',
    '         ecccccccccccce         ',
    '          ssssssssssss          ',
], 'dress form, bare')

NAMES[58] = 'suit of proof, on a form'
TILES[58] = SUIT_ON_FORM
NAMES[59] = 'dress form, bare'
TILES[59] = BARE_FORM

# The four cells of each piece, left to right and top to bottom, laid out so a
# room can name them 'A'..'D' across its two rows and be read as one stand.
NAMES[60] = 'suit of proof, top left'
TILES[60] = cut(ARMOURED_STAND, 0, 0)
NAMES[61] = 'suit of proof, top right'
TILES[61] = cut(ARMOURED_STAND, 1, 0)
NAMES[62] = 'dress form, top left'
TILES[62] = cut(BARE_STAND, 0, 0)
NAMES[63] = 'dress form, top right'
TILES[63] = cut(BARE_STAND, 1, 0)
NAMES[68] = 'suit of proof, bottom left'
TILES[68] = cut(ARMOURED_STAND, 0, 1)
NAMES[69] = 'suit of proof, bottom right'
TILES[69] = cut(ARMOURED_STAND, 1, 1)
NAMES[70] = 'dress form, bottom left'
TILES[70] = cut(BARE_STAND, 0, 1)
NAMES[71] = 'dress form, bottom right'
TILES[71] = cut(BARE_STAND, 1, 1)


# ------------------------------------------------------------------ field --
# The outdoor atlas never had a spec: ids 1..28 were painted straight into the
# PNG, so nothing could diff them and the field could only ever be replaced
# whole. That is why it has read as ground noise since the first pass. The
# ground is authored here now, and every set piece is composited over the exact
# ground it stands on, the way the cottage furniture is -- so a hedge runs on
# through the gap in a fence instead of stopping at a square patch of grass.

P.update({
    'Z': '#2f4a24',  # grass, base
    'G': '#4a6f2e',  # grass, blade
    'D': '#1b2a17',  # grass and bog, deep shade
    'F': '#b7c46a',  # bloom
    'V': '#24405f',  # water and window glass, deep
    'U': '#5d86a8',  # water and window glass, lit
    'J': '#241a12',  # timber, near-black
})


def pick(x, y, seed):
    """A stable 0..1 for one cell: a tile is authored once, and every render of
    it is the same picture."""
    h = ((x * 73856093) ^ (y * 19349663) ^ (seed * 83492791)) & 0xffffffff
    h = (h * 2654435761) & 0xffffffff
    return ((h >> 9) & 0x3fff) / 16383.0


def blank(ch):
    return [[ch] * 16 for _ in range(16)]


def rows_of(g):
    return [''.join(r) for r in g]


def box(g, y0, y1, x0, x1, ch):
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            g[y][x] = ch


def bg(tile, w=16):
    return [''.join(tile[y % 16][x % 16] for x in range(w)) for y in range(16)]


def grass(seed):
    """Calm grass. The old ground was dense speckle, so a set piece standing in
    it could not be told from the field around it."""
    g = blank('Z')
    for y in range(16):
        for x in range(16):
            if pick(x, y, seed) > 0.955:
                g[y][x] = 'G'
                if x < 15:
                    g[y][x + 1] = 'D'
    return rows_of(g)


GRASS_A = grass(11)
GRASS_B = grass(29)


def clump():
    """The tuft the hash scatters, so the grass has one deliberate accent."""
    g = [list(r) for r in GRASS_A]
    for x, top in ((6, 6), (7, 4), (8, 5), (9, 7)):
        for y in range(top, 12):
            g[y][x] = 'G'
    for dy, dx in ((4, 7), (3, 8), (5, 9), (6, 8)):
        g[dy][dx] = 'F'
    box(g, 12, 12, 5, 10, 'D')
    return rows_of(g)


def road(seed, ruts=False):
    g = blank('e')
    for y in range(16):
        for x in range(16):
            h = pick(x, y, seed)
            if h < 0.035:
                g[y][x] = 'c'
            elif h > 0.975:
                g[y][x] = 'n'
    if ruts:
        for y in (4, 5, 10, 11):
            for x in range(16):
                if pick(x, y, seed + 5) < 0.7:
                    g[y][x] = 's'
    return rows_of(g)


def mire(seed, pool=False):
    g = blank('D' if pool else 's')
    for y in range(16):
        for x in range(16):
            if pool:
                if pick(x // 2, y // 2, seed) < 0.32:
                    g[y][x] = 'k'
            elif pick(x // 3, y, seed) > 0.70:
                g[y][x] = 'D'
            if pick(x, y, seed + 3) > 0.985:
                g[y][x] = 'n'
    return rows_of(g)


def water(seed):
    g = blank('V')
    for y in range(16):
        for x in range(16):
            if pick(x // 2, y, seed) > 0.93:
                g[y][x] = 'U'
    return rows_of(g)


# The river of death is a river. The slough's mire is brown because the Slough
# of Despond is brown; the last water in the book runs down out of the hills and
# past the city wall, so it gets the atlas's blue. One blue tile still reads as
# a painted pond, so the channel is three frames of it: `WATER_CRESTS` gives
# each frame two lit runs at a different depth, and the engine steps the frame
# by the row a cell stands on (tilemap.js), which is what makes the light travel
# downstream instead of blinking in place.
#
# (row, first column, run length) -- two crests a frame, each with its glint at
# the head and a broken wake a row below, so no run is ever a straight line.
WATER_CRESTS = (
    ((4, 2, 5), (11, 9, 4)),
    ((7, 3, 6), (13, 8, 4)),
    ((9, 1, 5), (14, 10, 4))
)


def water_frame(seed, phase):
    """One frame of a running channel.

    The dapple is the same picture in every frame -- only the crest moves, or
    the surface boils. The dapple is the seed the plain blue tile already uses,
    so a frame is that tile with its crest laid over."""
    g = blank('V')
    for y in range(16):
        for x in range(16):
            if pick(x // 2, y, seed) > 0.93:
                g[y][x] = 'U'
    for y0, x0, n in WATER_CRESTS[phase]:
        for i in range(n):
            g[y0][x0 + i] = 'U'
        g[y0][x0] = 'w'
        for i in range(0, n - 1, 2):
            g[y0 + 1][x0 + i + 1] = 'U'
    return rows_of(g)


def bank(seed, side):
    """A bank: the field's own grass, a wet lip, and two pixels of shallow water.

    `side` is 'w' for the west bank (land on the left, the channel on the right)
    and 'e' for the east. The land is `grass(seed)` unchanged, so the bank can
    never be a different green from the field it is cut through, and the lip is
    soil darkening to shade where the water reaches it. The shallows keep a
    still margin -- the channel's own frames start one cell in -- so the bank
    reads as the edge of moving water and not as a seam."""
    g = [list(r) for r in grass(seed)]
    lip = 13 if side == 'w' else 2
    step = 1 if side == 'w' else -1
    for y in range(16):
        g[y][lip] = 's' if pick(y, lip, seed) > 0.3 else 'D'
        if pick(y, lip - step, seed + 2) > 0.7:
            g[y][lip - step] = 'G'
        shallow = lip + step
        g[y][shallow] = 'w' if pick(y, shallow, seed + 4) > 0.85 else (
            'U' if pick(y, shallow, seed + 1) > 0.45 else 'V')
        edge = shallow + step
        g[y][edge] = 'U' if pick(y, edge, seed) > 0.93 else 'V'
    return rows_of(g)


MIRE = mire(19)


def cobbles(shift, seed):
    g = blank('d')
    for y in range(16):
        band = (y // 4) % 2
        for x in range(16):
            cx = (x + shift + band * 2) % 4
            if y % 4 == 3 or cx == 3:
                g[y][x] = 's'
            elif y % 4 == 0:
                g[y][x] = 't'
    for y in range(16):
        for x in range(16):
            if pick(x, y, seed) > 0.97:
                g[y][x] = 'k'
    return rows_of(g)


def flags(seed):
    g = blank('d')
    for y in range(16):
        for x in range(16):
            if y % 8 == 0 or x % 8 == 0:
                g[y][x] = 's'
            elif y % 8 == 1 or x % 8 == 1:
                g[y][x] = 't'
            elif pick(x, y, seed) > 0.965:
                g[y][x] = 's'
    return rows_of(g)


def hedge(seed=41):
    """The boundary at the top of the field, with an irregular skirt so it does
    not end on the tile edge."""
    g = blank('D')
    for x in range(16):
        for y in range(0, 16):
            h = pick(x, y, seed)
            g[y][x] = 'G' if h < 0.45 else ('Z' if h < 0.78 else 'D')
            if h > 0.965:
                g[y][x] = 'F'
    for x in range(16):
        skirt = 12 + (x * 7 + 3) % 4
        for y in range(skirt, 16):
            g[y][x] = 'Z' if (x + y) % 3 else 'D'
    return rows_of(g)


def drystone(seed=43, ground=None):
    g = blank('d')
    for y in range(16):
        band = (y // 5) % 2
        for x in range(16):
            cx = (x + band * 5) % 10
            if y % 5 == 4 or cx == 9:
                g[y][x] = 'J'
            elif y % 5 == 0:
                g[y][x] = 't'
    if ground is None:
        for x in range(16):
            skirt = 13 + (x * 5 + 1) % 3
            for y in range(skirt, 16):
                g[y][x] = 'Z' if (x + y) % 3 else 'D'
    else:
        # A wall stands in a place, and its foot is that place's ground. The field
        # wall's foot is grass; the valley's is what the fire left.
        for y in range(13, 16):
            for x in range(16):
                g[y][x] = ground[y][x]
    return rows_of(g)


def roof(side):
    """Half a thatched gable: the slope falls away from the ridge, which sits on
    the boundary between the two tiles. Above the thatch is the shadow of the
    next roof, so a row of houses reads as a street rather than a wall."""
    g = blank('l')
    for x in range(16):
        d = (15 - x) if side == 'l' else x
        top = d // 3
        if top:
            box(g, 0, top - 1, x, x, 'J')
        box(g, top, top, x, x, 'k')
        for y in range(top + 1, top + 6):
            g[y][x] = 'n' if (y + x) % 3 else 'c'
        box(g, top + 6, top + 6, x, x, 's')
        box(g, top + 7, top + 7, x, x, 'J')
    return rows_of(g)


def cottage(inner):
    """Plaster and a timber sill under the roof, with the window or door cut in."""
    g = blank('l')
    box(g, 0, 0, 0, 15, 'J')
    box(g, 1, 1, 0, 15, 's')
    for y in range(2, 15):
        for x in range(16):
            if pick(x, y, 51) > 0.985:
                g[y][x] = 's'
    for y, row in enumerate(inner, start=3):
        for x, ch in enumerate(row):
            if ch != ' ':
                g[y][x] = ch
    box(g, 15, 15, 0, 15, 'J')
    return rows_of(g)


WINDOW_IN = [
    '  cccccccc   ',
    '  cUUUUcUUc  ',
    '  cUUUUcUUc  ',
    '  cUUUUcUUc  ',
    '  cUUUUcUUc  ',
    '  cUUUUcUUc  ',
    '  cccccccc   ',
    '  llll llll  ',
    '             ',
    '             ',
]

DOOR_IN = [
    '   cccccc    ',
    '   ceeeeck   ',
    '   ceeeeck   ',
    '   ceeeeck   ',
    '   cefeeck   ',
    '   ceeeeck   ',
    '   ceeeeck   ',
    '   cccccck   ',
    '             ',
    '             ',
]


def well():
    g = [[' '] * 32 for _ in range(16)]
    box(g, 0, 1, 4, 27, 'J')
    box(g, 2, 3, 3, 28, 's')
    for y in range(4, 11):
        box(g, y, y, 3, 4, 'c')
        box(g, y, y, 27, 28, 'c')
    box(g, 4, 8, 15, 16, 'c')
    box(g, 9, 11, 13, 18, 'e')
    box(g, 9, 9, 13, 18, 'J')
    box(g, 12, 15, 6, 25, 'd')
    box(g, 12, 12, 6, 25, 't')
    box(g, 13, 13, 8, 23, 'J')
    return rows_of(g)


def fence_rail():
    g = [list(r) for r in GRASS_A]
    box(g, 6, 7, 0, 15, 'c')
    box(g, 6, 6, 0, 15, 'n')
    box(g, 8, 8, 0, 15, 's')
    box(g, 10, 11, 0, 15, 'c')
    box(g, 10, 10, 0, 15, 'n')
    box(g, 12, 12, 0, 15, 's')
    return rows_of(g)


def fence_post():
    g = [list(r) for r in GRASS_A]
    box(g, 5, 15, 6, 9, 'c')
    box(g, 5, 15, 6, 6, 'n')
    box(g, 15, 15, 6, 9, 's')
    for x in (6, 7, 9):
        g[5][x] = 'c'
    return rows_of(g)


def signpost(part):
    g = [list(r) for r in GRASS_A]
    box(g, 0, 15, 7, 9, 'c')
    box(g, 0, 15, 7, 7, 'n')
    box(g, 0, 15, 9, 9, 's')
    if part == 'arms':
        box(g, 4, 6, 1, 8, 'c')
        box(g, 4, 4, 1, 8, 'n')
        box(g, 6, 6, 1, 8, 's')
        box(g, 8, 10, 8, 15, 'c')
        box(g, 8, 8, 8, 15, 'n')
        box(g, 10, 10, 8, 15, 's')
        for x in (2, 4, 6):
            g[5][x] = 'J'
        for x in (11, 13):
            g[9][x] = 'J'
    else:
        box(g, 15, 15, 6, 10, 's')
    return rows_of(g)


def milestone():
    g = [list(r) for r in GRASS_A]
    box(g, 5, 15, 4, 11, 'd')
    box(g, 5, 6, 4, 11, 't')
    box(g, 7, 7, 5, 10, 'k')
    box(g, 8, 11, 7, 8, 'k')
    box(g, 15, 15, 4, 11, 's')
    return rows_of(g)


def tree(part):
    g = [list(r) for r in GRASS_A]
    if part == 'canopy':
        box(g, 0, 14, 0, 15, 'D')
        for y in range(16):
            for x in range(16):
                h = pick(x, y, 61)
                if (x - 8) ** 2 + (y - 8) ** 2 > 110:
                    g[y][x] = 'Z'
                elif h < 0.45:
                    g[y][x] = 'G'
                elif h > 0.955:
                    g[y][x] = 'F'
    else:
        box(g, 0, 11, 6, 9, 'e')
        box(g, 0, 11, 6, 6, 'c')
        box(g, 0, 11, 9, 9, 's')
        box(g, 12, 12, 5, 10, 'e')
        box(g, 13, 13, 4, 11, 's')
    return rows_of(g)


def bush():
    g = [list(r) for r in GRASS_A]
    for y in range(16):
        for x in range(16):
            if (x - 8) ** 2 / 30.0 + (y - 13) ** 2 / 12.0 < 1.0:
                h = pick(x, y, 71)
                g[y][x] = 'G' if h < 0.5 else ('Z' if h < 0.8 else 'D')
    return rows_of(g)


def blooms():
    g = [list(r) for r in GRASS_A]
    for x, y in ((3, 4), (4, 5), (10, 3), (11, 4), (6, 10), (12, 11), (2, 12)):
        g[y][x] = 'F'
        g[y + 1][x] = 'G'
    return rows_of(g)


# The hill's own green. It was dressed out of the signpost tiles, which stood on
# a bank as posts with arms and read as little gallows every few paces. A plant
# is leaves first, so both of these are a head of leaves over a stem, and no
# straight edge anywhere on them.
WEED = [
    '                ',
    '       F        ',
    '      FGF       ',
    '       G        ',
    '   F   G   F    ',
    '  FGF  G  FGF   ',
    '   G   G   G    ',
    '   G  GGG  G    ',
    '    G  G  G     ',
    '    GG G GG     ',
    '     GGGGG      ',
    '     DDGDD      ',
    '       D        ',
    '                ',
    '                ',
    '                ',
]

SAPLING = [
    '                ',
    '      GGGG      ',
    '    GGGGGGGG    ',
    '   GGGFFGGGGG   ',
    '   GGGGGGGGGG   ',
    '    GGGGGGGG    ',
    '     DDDDDD     ',
    '      ssee      ',
    '      ssee      ',
    '    GG ee GG    ',
    '    GG ee GG    ',
    '      ssee      ',
    '      ssee      ',
    '     DDeeDD     ',
    '      DDDD      ',
    '                ',
]


def weed():
    """A wildflower of the verges: one stem, leaves either side of it, and a head
    of three blooms. It stands in the grass it is drawn over, so a scatter of them
    has no seam under it."""
    return over(GRASS_A, WEED)


def sapling():
    """A young tree on the bank: a stem in the kit's trunk browns under a crown of
    leaves. The crown is what tells it from the posts the hill used to carry -- a
    stake has no head on it."""
    return over(GRASS_A, SAPLING)


def reeds():
    g = [list(r) for r in MIRE]
    for x, top in ((3, 3), (5, 6), (8, 2), (10, 5), (12, 4), (14, 7)):
        for y in range(top, 13):
            g[y][x] = 'G'
        g[top][x] = 'F'
    return rows_of(g)


def stepping_stone():
    g = [list(r) for r in MIRE]
    box(g, 8, 11, 4, 11, 'd')
    box(g, 8, 8, 4, 11, 't')
    box(g, 12, 12, 4, 11, 'k')
    return rows_of(g)


def cliff(part):
    g = blank('d')
    if part == 'face':
        for y in (3, 8, 13):
            box(g, y, y, 0, 15, 't')
        for x, top in ((4, 2), (9, 5), (13, 1)):
            for y in range(top, min(16, top + 6)):
                g[y][x] = 'J'
    else:
        for y in range(16):
            for x in range(16):
                h = pick(x, y, 81)
                if y < 3 + (x * 5 + 2) % 3:
                    g[y][x] = 'G' if h < 0.5 else 'Z'
                elif y < 6:
                    g[y][x] = 'D' if h < 0.5 else 'd'
                elif y % 4 == 0:
                    g[y][x] = 't'
    return rows_of(g)


def gate_post(side):
    g = [list(r) for r in GRASS_A]
    if side == 'l':
        box(g, 0, 15, 1, 6, 'd')
        box(g, 0, 2, 1, 6, 't')
        box(g, 3, 3, 1, 6, 'J')
        box(g, 4, 5, 4, 10, 'd')
        box(g, 4, 4, 4, 10, 't')
        g[6][5] = 'f'
        g[7][5] = 'y'
        g[8][5] = 'f'
    else:
        box(g, 0, 15, 9, 14, 'd')
        box(g, 0, 2, 9, 14, 't')
        box(g, 3, 3, 9, 14, 'J')
        box(g, 4, 5, 5, 11, 'd')
        box(g, 4, 4, 5, 11, 't')
    return rows_of(g)


def wicket():
    g = [list(r) for r in GRASS_A]
    box(g, 2, 15, 0, 15, 'J')
    box(g, 2, 3, 0, 15, 's')
    for x in (2, 6, 10, 14):
        box(g, 4, 14, x, x, 'c')
    box(g, 8, 9, 0, 15, 'c')
    box(g, 14, 14, 0, 15, 's')
    return rows_of(g)


def cross(part):
    g = [list(r) for r in GRASS_A]
    if part == 'arms':
        # The post runs up past the bar and on to the foot of the tile. A cross
        # that stopped at the bar read as a T on the skyline -- the thing you post
        # a notice on -- and stacking it over the shaft left a gap in the timber.
        box(g, 1, 5, 6, 9, 'e')
        box(g, 1, 5, 6, 6, 'c')
        box(g, 1, 5, 9, 9, 's')
        box(g, 6, 8, 1, 14, 'e')
        box(g, 6, 6, 1, 14, 'c')
        box(g, 8, 8, 1, 14, 's')
        box(g, 9, 9, 1, 5, 'J')
        box(g, 9, 9, 10, 14, 'J')
        box(g, 9, 15, 6, 8, 'e')
        box(g, 9, 15, 6, 6, 'c')
        box(g, 9, 15, 9, 9, 's')
    else:
        box(g, 0, 15, 6, 9, 'e')
        box(g, 0, 15, 6, 6, 'c')
        box(g, 0, 15, 9, 9, 's')
    return rows_of(g)


def mud_bank():
    g = [list(r) for r in MIRE]
    for y in range(16):
        for x in range(16):
            edge = 6 + (x * 5 + 1) % 4
            if y >= edge:
                h = pick(x, y, 91)
                g[y][x] = 'G' if h < 0.5 else ('Z' if h < 0.8 else 'D')
    return rows_of(g)


def stump():
    """A dead tree standing in the mire. The slough needed something a player can
    read as a landmark while the screen holds them in place: flat mud from edge
    to edge gave no sense of where they were."""
    g = [list(r) for r in MIRE]
    box(g, 4, 13, 5, 10, 'e')
    box(g, 4, 13, 5, 5, 'c')
    box(g, 4, 13, 10, 10, 's')
    box(g, 3, 3, 6, 9, 'e')
    box(g, 2, 2, 7, 8, 'e')
    box(g, 2, 2, 7, 8, 'G')
    box(g, 3, 3, 6, 7, 'G')
    for x, y in ((2, 13), (3, 14), (4, 12), (11, 12), (12, 14), (13, 13)):
        g[y][x] = 'e'
    for x, y in ((3, 15), (4, 15), (11, 15), (12, 15)):
        g[y][x] = 'D'
    return rows_of(g)


def thorn(seed=101):
    """A bramble. The field's bush is a friendly round shape; this is the thing
    that grows where nothing else will, and it is what the way out of the slough
    is scratched through."""
    g = [list(r) for r in GRASS_A]
    for y in range(3, 15):
        for x in range(1, 15):
            if ((x - 8) ** 2) / 36.0 + ((y - 10) ** 2) / 22.0 < 1.0:
                h = pick(x, y, seed)
                g[y][x] = 'D' if h < 0.55 else ('Z' if h < 0.8 else 'J')
    for x, y in ((2, 9), (5, 3), (9, 2), (13, 6), (14, 11), (12, 14), (4, 13), (7, 12)):
        g[y][x] = 'w'
    return rows_of(g)


def sedge():
    """Marsh grass: a fan of blades out of the water with a seed head on the tall
    ones, so the mire has an edge that is not a lawn."""
    g = [list(r) for r in MIRE]
    for x, top, lean in ((3, 6, -1), (5, 3, 0), (7, 4, 0), (9, 2, 0), (11, 5, 1), (13, 8, 1)):
        for y in range(top, 14):
            xx = max(0, min(15, x + (lean if y < top + 4 else 0)))
            g[y][xx] = 'G'
        g[top][x] = 'n'
    return rows_of(g)


def sunken_beam():
    """A half-buried timber: something stood here before the mud did. It reads as
    a fallen beam, not a bridge, because the middle of it is under the slough."""
    g = [list(r) for r in MIRE]
    box(g, 6, 10, 1, 14, 'e')
    box(g, 6, 6, 1, 14, 'c')
    box(g, 10, 10, 1, 14, 's')
    box(g, 7, 9, 1, 2, 'n')
    for x in (4, 9, 12):
        g[7][x] = 'J'
    for x in range(5, 11):
        g[9][x] = 's'
        g[10][x] = 's'
    for x in (3, 12, 13):
        g[11][x] = 'D'
    return rows_of(g)


def bog_pool():
    """Deep standing water in the bog, with bubbles coming up. Without pools the
    slough is a brown field; the pools are what make it a slough."""
    g = blank('k')
    for y in range(16):
        for x in range(16):
            h = pick(x // 2, y // 2, 111)
            g[y][x] = 'V' if h > 0.52 else ('k' if h > 0.2 else 'D')
    for x, y in ((6, 5), (9, 8), (4, 10), (11, 12)):
        g[y][x] = 'n'
        if y:
            g[y - 1][x] = 'U'
    return rows_of(g)


def churned(seed=113):
    """Boot-trodden mud. These are the marks the slough leaves on anyone who
    crosses it, and the marks of a player the mire has held."""
    g = [list(r) for r in MIRE]
    for cx, cy in ((4, 5), (10, 9), (6, 12)):
        box(g, cy, cy + 1, cx, cx + 1, 'k')
        box(g, cy - 1, cy - 1, cx, cx + 1, 'D')
    for x, y in ((7, 7), (12, 4), (3, 9)):
        g[y][x] = 'n'
    return rows_of(g)


def boulder(seed=121):
    g = [list(r) for r in GRASS_A]
    for y in range(16):
        for x in range(16):
            dx, dy = (x - 8) / 6.5, (y - 11) / 5.0
            if dx * dx + dy * dy < 1.0:
                h = pick(x, y, seed)
                g[y][x] = 't' if dy < -0.45 else ('d' if h < 0.8 else 's')
    return rows_of(g)


def boulder_big():
    g = [[' '] * 32 for _ in range(16)]
    for y in range(16):
        for x in range(32):
            dx, dy = (x - 15.5) / 13.0, (y - 10.5) / 6.5
            if dx * dx + dy * dy < 1.0:
                h = pick(x, y, 123)
                g[y][x] = 't' if dy < -0.45 else ('d' if h < 0.72 else 's')
    return rows_of(g)


def dead_tree():
    """Bare branches. The plain gets the tree that has lost its crown, and the
    foot of Sinai is the same trunk, which is how the book shows that place --
    burning, and nothing on it alive."""
    g = [list(r) for r in GRASS_A]
    box(g, 2, 15, 7, 9, 'e')
    box(g, 2, 15, 7, 7, 'c')
    box(g, 2, 15, 9, 9, 's')
    for x0, y0, x1, y1 in ((7, 5, 3, 2), (9, 7, 13, 3), (8, 10, 4, 8), (9, 11, 12, 9)):
        steps = max(abs(x1 - x0), abs(y1 - y0))
        for i in range(steps + 1):
            g[y0 + (y1 - y0) * i // steps][x0 + (x1 - x0) * i // steps] = 'e'
    box(g, 15, 15, 6, 10, 's')
    return rows_of(g)


def crag(seed=131):
    """A rock outcrop with grass on its shoulder, so a cliff line can step out and
    back instead of running dead straight across the screen."""
    g = blank('d')
    for y in range(16):
        for x in range(16):
            h = pick(x, y, seed)
            edge = 2 + (x * 3 + 1) % 5
            if y < edge:
                g[y][x] = 'G' if h < 0.5 else 'Z'
            elif y < edge + 3:
                g[y][x] = 't' if h < 0.6 else 'd'
            elif y % 5 == 0:
                g[y][x] = 't'
            elif h > 0.93:
                g[y][x] = 'J'
    return rows_of(g)


def wall(seed=141):
    """Coursed stone for the gate's wall: squared blocks with mortar, so it reads
    as built, unlike the drystone the field hedges along."""
    g = blank('d')
    for y in range(16):
        band = (y // 4) % 2
        for x in range(16):
            cx = (x + band * 3) % 8
            if y % 4 == 3 or cx == 7:
                g[y][x] = 's'
            elif y % 4 == 0:
                g[y][x] = 't'
            elif pick(x, y, seed) > 0.97:
                g[y][x] = 't'
    return rows_of(g)


def coping():
    """The cap course, so a wall can be one tile tall or six and still finish on a
    line instead of on broken stone."""
    g = [list(r) for r in wall()]
    box(g, 0, 1, 0, 15, 't')
    box(g, 2, 2, 0, 15, 'J')
    for x in (3, 7, 11):
        g[0][x] = 'd'
        g[1][x] = 'd'
    return rows_of(g)


def cross_base():
    g = [list(r) for r in GRASS_A]
    # The last courses of the shaft, carried through this tile, so the cross
    # stacked over it is one piece of timber and not a post hovering over a stone.
    box(g, 0, 8, 6, 9, 'e')
    box(g, 0, 8, 6, 6, 'c')
    box(g, 0, 8, 9, 9, 's')
    # A hewn stone at the foot, with the mortise the shaft is wedged into.
    box(g, 9, 13, 3, 12, 'd')
    box(g, 9, 9, 3, 12, 't')
    box(g, 13, 13, 3, 12, 's')
    box(g, 9, 10, 6, 9, 's')
    box(g, 10, 11, 7, 8, 'J')
    return rows_of(g)


def rock_face(seed=161):
    """The hill's bone: tooled stone in five-row courses. A lit course along the
    top of each band, its shadow joint under it, and a vertical split in every
    course set three columns on from the one above, so a wall of the stuff never
    grows the same seam in a column twice. This is what the hill above the cross
    is made of, and the tomb is cut into it -- which is why the tomb's own stone
    is this stone and not another."""
    g = blank('d')
    for y in range(16):
        c = y // 5
        for x in range(16):
            h = pick(x, y, seed + c)
            if y % 5 == 4:
                g[y][x] = 'J'
            elif y % 5 == 0:
                g[y][x] = 't' if h > 0.22 else 'd'
            elif (x + c * 3) % 6 == 5:
                g[y][x] = 'J'
            elif h > 0.94:
                g[y][x] = 't'
            elif h < 0.05:
                g[y][x] = 'J'
    return rows_of(g)


def tomb(part):
    """The Sepulchre, cut in the rock beside the cross: a round-headed doorway
    with a dressed ring of voussoirs, one tile of head and one of mouth, because a
    mouth in a single 16-px tile is a keyhole in a hillside and this is the door
    the whole book turns on. The dark is ink with a rim of night, so the mouth has
    a depth to fall into and is not a black rectangle."""
    g = [list(r) for r in rock_face()]
    if part == 'head':
        ring = {2: 1, 3: 2, 4: 3, 5: 4}
        for y in range(2, 16):
            half = ring.get(y, 5)
            box(g, y, y, 8 - half, 7 + half, 'k')
            g[y][8 - half] = 'b'
            g[y][7 + half] = 'b'
            g[y][7 - half] = 'w' if y == 2 else 't'
            g[y][8 + half] = 't'
    else:
        box(g, 0, 11, 3, 12, 'k')
        for y in range(12):
            g[y][3] = 'b'
            g[y][12] = 'b'
        box(g, 12, 12, 3, 12, 'J')
        box(g, 13, 13, 2, 13, 't')
        box(g, 14, 14, 2, 13, 'd')
        g[14][2] = 't'
        g[14][13] = 't'
        for x in range(16):
            h = pick(x, 15, 163)
            g[15][x] = 'G' if h > 0.74 else ('Z' if h > 0.3 else 'D')
    return rows_of(g)


def fallen_log(seed=151, ground=GRASS_A, poke='G', shade='D'):
    g = [list(r) for r in ground]
    box(g, 5, 11, 0, 15, 'e')
    box(g, 5, 5, 0, 15, 'c')
    box(g, 11, 11, 0, 15, 's')
    box(g, 6, 10, 0, 1, 'n')
    for x in range(16):
        if pick(x, 0, seed) > 0.6:
            g[6][x] = poke
    for x in (3, 8, 12):
        g[8][x] = 'J'
    box(g, 12, 12, 1, 14, shade)
    return rows_of(g)


TOWN_COBBLES = cobbles(0, 17)
TOWN_FLAGS = flags(18)


def brick(seed=171):
    """London stock brick: 8x4 courses, lime mortar, a scatter of darker headers
    and the odd red brick, so a terrace wall is built rather than filled. The
    mortar joints are the only lines, which is what keeps a 16-px tile legible
    once the camera doubles it."""
    g = blank('c')
    for y in range(16):
        band = (y // 4) % 2
        for x in range(16):
            if y % 4 == 3 or (x + band * 4) % 8 == 7:
                g[y][x] = 'l'
    for y in range(16):
        band = (y // 4) % 2
        for x in range(16):
            if y % 4 == 3 or (x + band * 4) % 8 == 7:
                continue
            h = pick((x + band * 4) // 8, y // 4, seed)
            if h > 0.93:
                g[y][x] = 'r'
            elif h > 0.70:
                g[y][x] = 'e'
            elif h < 0.14:
                g[y][x] = 'n'
    return rows_of(g)


def sash_window(seed=173):
    """A first-floor sash: stone lintel and sill, four lights, white bars, and a
    band of sky in the upper panes so the glass is not a black hole."""
    g = [list(r) for r in brick(seed)]
    box(g, 1, 1, 1, 14, 'l')
    box(g, 2, 13, 2, 13, 'J')
    box(g, 3, 12, 3, 12, 'V')
    box(g, 4, 4, 3, 12, 'U')
    g[5][4] = 'U'
    g[5][5] = 'U'
    g[5][10] = 'U'
    box(g, 3, 12, 7, 8, 'l')
    box(g, 7, 8, 3, 12, 'l')
    box(g, 3, 3, 3, 12, 'l')
    box(g, 12, 12, 3, 12, 'l')
    box(g, 14, 14, 1, 14, 'l')
    box(g, 15, 15, 2, 13, 't')
    return rows_of(g)


def town_door(seed=175):
    """A six-panel door in a painted doorcase, a brass fanlight over it and a
    stone step under it. One tile: the sill row sits on the pavement."""
    g = [list(r) for r in brick(seed)]
    box(g, 1, 1, 2, 13, 'l')
    box(g, 2, 12, 2, 2, 'l')
    box(g, 2, 12, 13, 13, 'l')
    box(g, 2, 2, 3, 12, 'f')
    box(g, 3, 3, 3, 12, 'y')
    box(g, 4, 4, 2, 13, 'l')
    box(g, 5, 12, 3, 12, 'm')
    for px in (4, 9):
        box(g, 6, 8, px, px + 2, 'e')
        box(g, 10, 11, px, px + 2, 'e')
    g[9][11] = 'y'
    box(g, 13, 13, 1, 14, 'l')
    box(g, 14, 15, 1, 14, 't')
    return rows_of(g)


def plinth(seed=177):
    """The bottom of a terrace wall: brick, a stone string course, then the dado
    painted black the way a Victorian pavement wall was."""
    g = [list(r) for r in brick(seed)]
    box(g, 10, 10, 0, 15, 'l')
    box(g, 11, 15, 0, 15, 'J')
    for x in range(16):
        if pick(x, 11, seed + 3) > 0.85:
            g[12][x] = 'd'
    box(g, 15, 15, 0, 15, 'd')
    return rows_of(g)


def slate(shift=0):
    """The front slope of a slate roof seen from the street: the ridge along the
    top of the tile, courses three rows deep, the shadow under each course, and
    the eaves board at the bottom. Two shifts break up a long terrace."""
    g = blank('d')
    for y in range(16):
        for x in range(16):
            xs = (x + shift) % 16
            c = y // 3
            if y < 2:
                g[y][x] = 'w' if y == 0 else 't'
            elif y % 3 == 2:
                g[y][x] = 'b'
            elif (xs + c * 5) % 7 == 6:
                g[y][x] = 't'
            else:
                g[y][x] = 'd'
    box(g, 14, 14, 0, 15, 'w')
    box(g, 15, 15, 0, 15, 'J')
    return rows_of(g)


def slate_field(shift=0):
    """The front slope of a slate roof, tiling in both directions: four courses
    of four rows, the lap shadow under each course, joints staggered course to
    course. There is no eaves board in it. That is its own tile, used once, on
    the row where the roof meets the wall, so a three-course roof does not grow
    three gutters."""
    g = blank('d')
    for y in range(16):
        c = y // 4
        for x in range(16):
            xs = (x + shift + (c % 2) * 3) % 6
            h = pick(xs, y, 41 + c)
            if y % 4 == 3:
                g[y][x] = 'b'
            elif xs == 5:
                g[y][x] = 't'
            elif h > 0.82:
                g[y][x] = 'w'
    return rows_of(g)


def slate_eave(shift=0, tone='cool'):
    """The bottom of a slate roof: painted eaves board, its shadow, the gutter,
    and the shade the whole thing throws on the wall below. One row of tile, one
    gutter -- a street of houses each ends its own roof."""
    g = [list(r) for r in slate_field(shift)]
    box(g, 12, 12, 0, 15, 'l')
    box(g, 13, 13, 0, 15, 'd')
    box(g, 14, 14, 0, 15, 't')
    box(g, 15, 15, 0, 15, 'b')
    return toned(rows_of(g), tone)


# Slate is not one colour. A street's roofs came from different quarries and
# weathered differently, so a house re-roofed in the 1860s sits next to one still
# wearing its 1830s slates. Three tones, all built from the same four letters, so
# the tiles stay in the 32-colour palette: the cool blue-grey of the drawn tile,
# a sun-bleached pale, and the near-black of soot and Welsh slate.
SLATE_TONES = {
    'cool': {},
    'pale': {'d': 't', 'b': 'd', 't': 'w', 'w': 'l'},
    'dark': {'d': 'b', 'b': 'k', 't': 'd', 'w': 't'}
}


def toned(rows, tone):
    """Reletter a drawn tile. One pass, so 'd' -> 't' and 't' -> 'w' do not chain
    and a tone cannot drift as the letters change."""
    m = SLATE_TONES[tone]
    if not m:
        return rows
    return [''.join(m.get(ch, ch) for ch in r) for r in rows]


def slate_field(shift=0, tone='cool'):
    g = blank('d')
    for y in range(16):
        c = y // 4
        for x in range(16):
            xs = (x + shift + (c % 2) * 3) % 6
            h = pick(xs, y, 41 + c)
            if y % 4 == 3:
                g[y][x] = 'b'
            elif xs == 5:
                g[y][x] = 't'
            elif h > 0.82:
                g[y][x] = 'w'
    return toned(rows_of(g), tone)


def pantile_field(shift=0):
    """A clay pantile roof, tiling in both directions: courses four rows deep,
    the crown of every tile catching the light, the lap below it in shadow, the
    joints staggered. Warm where the slate is cold, so the older cottages read as
    other buildings rather than as more of the same one."""
    g = blank('c')
    for y in range(16):
        c = y // 4
        for x in range(16):
            xs = (x + shift + (c % 2) * 4) % 8
            if y % 4 == 3:
                g[y][x] = 's'
            elif xs in (0, 7):
                g[y][x] = 'e'
            elif xs in (3, 4):
                g[y][x] = 'n'
    return rows_of(g)


def pantile_eave(shift=0):
    """The bottom course of a pantile roof, its edge overhanging the wall with
    the underside in shadow: no gutter here, the way a cottage roof finishes."""
    g = [list(r) for r in pantile_field(shift)]
    box(g, 12, 13, 0, 15, 'n')
    box(g, 14, 14, 0, 15, 's')
    box(g, 15, 15, 0, 15, 'b')
    return rows_of(g)


def red_brick(seed=181):
    """Red brick beside the stock brick: the same courses and lime joints, a
    warmer body, and a burnt header here and there, so two houses side by side
    are two buildings and not one wall with a seam in it."""
    g = blank('r')
    for y in range(16):
        band = (y // 4) % 2
        for x in range(16):
            if y % 4 == 3 or (x + band * 4) % 8 == 7:
                g[y][x] = 'l'
    for y in range(16):
        if y % 4 == 3:
            continue
        band = (y // 4) % 2
        for x in range(16):
            if (x + band * 4) % 8 == 7:
                continue
            h = pick((x + band * 4) // 8, y // 4, seed)
            if h > 0.93:
                g[y][x] = 'n'
            elif h > 0.70:
                g[y][x] = 'm'
            elif h < 0.14:
                g[y][x] = 'c'
    return rows_of(g)


def render(seed=183):
    """Lime render over brick: a smooth cream face, a scored joint every four
    courses, and sand showing where the render has weathered thin. The scoring is
    what keeps it from reading as paper."""
    g = blank('l')
    for y in range(16):
        for x in range(16):
            h = pick(x, y, seed)
            if y % 8 == 7:
                g[y][x] = 'n'
            elif h > 0.95:
                g[y][x] = 'n'
            elif h < 0.04:
                g[y][x] = 'w'
    return rows_of(g)


def weatherboard(seed=185):
    """Painted boards, four to a tile: each board lit along its top edge, in
    shadow along its lap, a knot showing through the paint now and then. Dark
    green, because boards have to sit beside brick and render without looking
    like either."""
    g = blank('Z')
    for y in range(16):
        for x in range(16):
            if y % 4 == 0:
                g[y][x] = 'G'
            elif y % 4 == 3:
                g[y][x] = 'D'
            elif pick(x, y, seed) > 0.965:
                g[y][x] = 'D'
    return rows_of(g)


def casement():
    """A two-light cottage casement: smaller than a sash, one glazing bar, a
    stone lintel and sill. It carries its own stone surround to the edge of the
    tile, so it sets into brick, render or boards without dragging the colour of
    a wall it is not standing in."""
    g = blank('t')
    box(g, 0, 0, 0, 15, 'l')
    box(g, 1, 1, 0, 15, 't')
    box(g, 2, 12, 1, 14, 'J')
    box(g, 3, 11, 2, 13, 'V')
    box(g, 3, 4, 2, 13, 'U')
    box(g, 3, 11, 7, 8, 'l')
    box(g, 3, 3, 2, 13, 'l')
    box(g, 11, 11, 2, 13, 'l')
    box(g, 13, 13, 0, 15, 'l')
    box(g, 14, 15, 0, 15, 'd')
    return rows_of(g)


def dressed_sash():
    """A first-floor sash in a stone surround, the surround running to the tile's
    edges so the window can stand in any of the walls. Stone dressings round the
    windows are what a Victorian terrace had anyway; here they also mean one sash
    serves every material."""
    g = blank('t')
    box(g, 0, 0, 0, 15, 'l')
    box(g, 1, 1, 0, 15, 't')
    box(g, 2, 13, 2, 13, 'J')
    box(g, 3, 12, 3, 12, 'V')
    box(g, 3, 4, 3, 12, 'U')
    box(g, 3, 12, 7, 8, 'l')
    box(g, 7, 8, 3, 12, 'l')
    box(g, 3, 3, 3, 12, 'l')
    box(g, 12, 12, 3, 12, 'l')
    box(g, 14, 14, 0, 15, 'l')
    box(g, 15, 15, 0, 15, 'd')
    return rows_of(g)


def dressed_door():
    """The lower half of a front door: two tiers of raised panels in a painted
    doorcase, stone jambs to the tile's edges so it fits any wall, and the stone
    step it opens onto. A door drawn inside one tile is half the height of the
    person walking through it, which is why this is the bottom of a pair and
    door_head() is the top."""
    g = blank('l')
    for y in range(12):
        g[y][1] = 't'
        g[y][14] = 't'
        for x in range(3, 13):
            g[y][x] = 'm'
    for y0 in (1, 6):
        for x0 in (4, 9):
            box(g, y0, y0 + 2, x0, x0 + 2, 'e')
    box(g, 12, 12, 0, 15, 'l')
    box(g, 13, 15, 0, 15, 'd')
    return rows_of(g)


def door_head():
    """The top of the front door: stone lintel, the glazed fanlight over the
    transom, and the door's top rail, in the door's own stone surround, so the
    two tiles read as one opening two tiles tall."""
    g = blank('l')
    box(g, 0, 0, 0, 15, 't')
    box(g, 2, 2, 0, 15, 'd')
    box(g, 3, 7, 3, 12, 'V')
    for y in (3, 4, 5, 6, 7):
        g[y][6] = 'l'
        g[y][9] = 'l'
    for y in (4, 5):
        g[y][4] = 'U'
        g[y][11] = 'U'
    box(g, 8, 8, 3, 12, 'J')
    box(g, 9, 15, 3, 12, 'm')
    for y in range(3, 16):
        g[y][1] = 't'
        g[y][14] = 't'
    return rows_of(g)


def chimney(tone='cool'):
    """A stack rising through the slate, two pots on the cap and lead flashing
    where it meets the roof. The slate it breaks through is the roof's, so the
    stack is drawn in the roof's tone or it would wear a cool patch on a warm
    roof."""
    g = [list(r) for r in slate_field(0, tone)]
    box(g, 2, 15, 4, 11, 'c')
    for y in range(2, 16):
        for x in range(4, 12):
            if y % 3 == 1 or (x + (y // 3) * 2) % 4 == 3:
                g[y][x] = 'l'
    box(g, 1, 2, 3, 12, 't')
    box(g, 1, 1, 4, 5, 'e')
    box(g, 1, 1, 9, 10, 'e')
    box(g, 0, 0, 4, 5, 'J')
    box(g, 0, 0, 9, 10, 'J')
    box(g, 2, 2, 5, 10, 's')
    return rows_of(g)


def gas_lamp():
    """A cast-iron lamp standard: lantern, fluted post, the whole thing standing
    on the cobbles it lights."""
    g = [list(r) for r in TOWN_COBBLES]
    box(g, 14, 15, 6, 9, 'J')
    box(g, 13, 13, 6, 9, 'd')
    box(g, 12, 12, 7, 8, 't')
    box(g, 6, 11, 7, 8, 'b')
    box(g, 6, 11, 7, 7, 'd')
    box(g, 1, 5, 4, 11, 'J')
    box(g, 2, 4, 5, 10, 'y')
    box(g, 3, 3, 5, 10, 'f')
    box(g, 0, 0, 5, 10, 'b')
    g[2][5] = 'b'
    g[2][10] = 'b'
    g[4][5] = 'b'
    g[4][10] = 'b'
    return rows_of(g)


def railing():
    """Area railings on a flag pavement: finials, a top rail, the bars and their
    stone plinth."""
    g = [list(r) for r in TOWN_FLAGS]
    for x in range(1, 16, 3):
        g[3][x] = 'w'
        box(g, 4, 12, x, x, 'b')
        g[4][x] = 'd'
    box(g, 5, 5, 0, 15, 'd')
    box(g, 6, 6, 0, 15, 'J')
    box(g, 13, 13, 0, 15, 'd')
    box(g, 14, 15, 0, 15, 't')
    return rows_of(g)


def trough():
    """A stone horse trough with water in it and the wet stone under the lip."""
    g = [list(r) for r in TOWN_COBBLES]
    box(g, 6, 12, 1, 14, 'd')
    box(g, 6, 6, 1, 14, 'w')
    box(g, 7, 7, 2, 13, 'V')
    box(g, 7, 7, 3, 6, 'U')
    box(g, 8, 8, 2, 13, 'J')
    box(g, 9, 12, 2, 13, 'd')
    box(g, 12, 12, 1, 14, 's')
    box(g, 13, 13, 3, 12, 'J')
    return rows_of(g)


def shop_window(seed=179):
    """A shopfront: a painted fascia with gilt lettering, a big glazed light with
    mullions, and jars of something on the shelf behind the glass. The surround is
    stone to the tile's edges, so a shop can stand in brick, render or boards."""
    g = blank('l')
    box(g, 1, 2, 0, 15, 'm')
    box(g, 2, 2, 0, 15, 's')
    for x in (3, 5, 7, 9, 12):
        g[1][x] = 'f'
    box(g, 3, 12, 1, 14, 'J')
    box(g, 4, 11, 2, 13, 'V')
    box(g, 4, 4, 2, 13, 'U')
    for x in range(2, 14, 4):
        box(g, 4, 11, x, x + 1, 'l')
    box(g, 4, 4, 1, 14, 'l')
    box(g, 12, 12, 1, 14, 'l')
    for x, h in ((3, 'f'), (7, 'n'), (11, 'r')):
        box(g, 9, 10, x, x + 1, h)
    box(g, 13, 13, 1, 14, 'l')
    box(g, 14, 15, 1, 14, 't')
    return rows_of(g)


FIELD_GRASS_W = bg(GRASS_A, 32)
BIG_BOULDER = cut(over(FIELD_GRASS_W, boulder_big()), 0)

FNAMES[1] = 'grass'
FTILES[1] = GRASS_A
FNAMES[2] = 'grass, second scatter'
FTILES[2] = GRASS_B
FNAMES[3] = 'grass clump'
FTILES[3] = clump()

FNAMES[9] = 'road'
FTILES[9] = road(12)
FNAMES[10] = 'road, ruts'
FTILES[10] = road(13, ruts=True)


def path_dark(seed=29):
    """The rut in the dark: the road with the light taken out of it. It keeps the
    road's one rut through the middle, so the way is the same way a man has been
    walking, but it is drawn a value down and without the pale grit: in the valley
    it has to be found by looking for it, which is the whole of Bunyan's road."""
    g = blank('J')
    for y in range(16):
        for x in range(16):
            h = pick(x, y, seed)
            if h < 0.12:
                g[y][x] = 'k'
            elif h > 0.88:
                g[y][x] = 's'
    for y in (7, 8):
        for x in range(16):
            if pick(x, y, seed + 5) < 0.6:
                g[y][x] = 's'
    return rows_of(g)


FNAMES[11] = 'path, in shadow'
FTILES[11] = path_dark()

FNAMES[17] = 'mire'
FTILES[17] = MIRE
FNAMES[18] = 'mire, scum'
FTILES[18] = mire(14)
FNAMES[19] = 'bog pool'
FTILES[19] = mire(15, pool=True)
FNAMES[20] = 'water'
FTILES[20] = water(16)

# The river's four cells sit next to the blue tile they are made of: three
# frames of running water, and the west bank. The east bank is id 29, the first
# empty cell in row 3, because row 2 is full.
FNAMES[21] = 'water, running'
FTILES[21] = water_frame(16, 0)
FNAMES[22] = 'water, running, low'
FTILES[22] = water_frame(16, 1)
FNAMES[23] = 'water, running, lower'
FTILES[23] = water_frame(16, 2)
FNAMES[24] = 'bank, west'
FTILES[24] = bank(11, 'w')

FNAMES[25] = 'cobbles'
FTILES[25] = cobbles(0, 17)
FNAMES[26] = 'flagstone'
FTILES[26] = flags(18)

FNAMES[29] = 'bank, east'
FTILES[29] = bank(11, 'e')

FNAMES[33] = 'roof, left'
FTILES[33] = roof('l')
FNAMES[34] = 'roof, right'
FTILES[34] = roof('r')
FNAMES[35] = 'cottage wall, window'
FTILES[35] = cottage(WINDOW_IN)
FNAMES[36] = 'cottage wall, door'
FTILES[36] = cottage(DOOR_IN)

FNAMES[37] = 'well, left'
FTILES[37] = cut(over(FIELD_GRASS_W, well()), 0)
FNAMES[38] = 'well, right'
FTILES[38] = cut(over(FIELD_GRASS_W, well()), 1)

FNAMES[39] = 'fence rail'
FTILES[39] = fence_rail()
FNAMES[40] = 'fence post'
FTILES[40] = fence_post()

FNAMES[41] = 'hedge'
FTILES[41] = hedge()
FNAMES[42] = 'drystone wall'
FTILES[42] = drystone()

FNAMES[43] = 'signpost, arms'
FTILES[43] = signpost('arms')
FNAMES[44] = 'signpost, post'
FTILES[44] = signpost('post')

FNAMES[45] = 'milestone'
FTILES[45] = milestone()
FNAMES[46] = 'tree, canopy'
FTILES[46] = tree('canopy')
FNAMES[47] = 'tree, trunk'
FTILES[47] = tree('trunk')
FNAMES[48] = 'bush'
FTILES[48] = bush()

FNAMES[49] = 'blooms'
FTILES[49] = blooms()
FNAMES[50] = 'reeds'
FTILES[50] = reeds()
FNAMES[51] = 'stepping stone'
FTILES[51] = stepping_stone()
FNAMES[52] = 'cliff face'
FTILES[52] = cliff('face')
FNAMES[53] = 'cliff top'
FTILES[53] = cliff('top')
FNAMES[54] = 'gate post, left'
FTILES[54] = gate_post('l')
FNAMES[55] = 'gate post, right'
FTILES[55] = gate_post('r')
FNAMES[56] = 'wicket'
FTILES[56] = wicket()

FNAMES[57] = 'cross, arms'
FTILES[57] = cross('arms')
FNAMES[58] = 'cross, upright'
FTILES[58] = cross('upright')
FNAMES[59] = 'mud bank'
FTILES[59] = mud_bank()

# The slough kit. Mud alone read as a brown field, so the bog gets the things a
# bog is made of: dead wood standing in it, brambles at its rim, marsh grass,
# standing water, and the marks of everyone who went in and came out.
FNAMES[60] = 'swamp stump'
FTILES[60] = stump()
FNAMES[61] = 'thorn bush'
FTILES[61] = thorn()
FNAMES[62] = 'sedge'
FTILES[62] = sedge()
FNAMES[63] = 'sunken beam'
FTILES[63] = sunken_beam()
FNAMES[64] = 'bog pool'
FTILES[64] = bog_pool()
FNAMES[65] = 'churned mud'
FTILES[65] = churned()

# The mountain, the gate wall, the cross's footing and the wayside log.
FNAMES[66] = 'boulder'
FTILES[66] = boulder()
FNAMES[67] = 'boulder, large left'
FTILES[67] = cut(over(FIELD_GRASS_W, boulder_big()), 0)
FNAMES[68] = 'boulder, large right'
FTILES[68] = cut(over(FIELD_GRASS_W, boulder_big()), 1)
FNAMES[69] = 'dead tree'
FTILES[69] = dead_tree()
FNAMES[70] = 'crag'
FTILES[70] = crag()
FNAMES[71] = 'gate wall'
FTILES[71] = wall()
FNAMES[72] = 'wall coping'
FTILES[72] = coping()
FNAMES[73] = 'cross base'
FTILES[73] = cross_base()
FNAMES[74] = 'cottage wall, plain'
FTILES[74] = cottage([])
FNAMES[75] = 'fallen log'
FTILES[75] = fallen_log()

# The town kit. Brick and slate, because a street of thatched plaster cottages
# is a village and the Street in the book is a town: sash windows, painted
# doors, area railings, a lamp standard, a trough, a shop.
FNAMES[76] = 'brick wall'
FTILES[76] = brick()
FNAMES[77] = 'sash window'
FTILES[77] = sash_window()
FNAMES[78] = 'town door'
FTILES[78] = town_door()
FNAMES[79] = 'slate roof'
FTILES[79] = slate(0)
FNAMES[80] = 'slate roof, shifted'
FTILES[80] = slate(5)
FNAMES[81] = 'chimney stack'
FTILES[81] = chimney()
FNAMES[82] = 'gas lamp'
FTILES[82] = gas_lamp()
FNAMES[83] = 'area railings'
FTILES[83] = railing()
FNAMES[84] = 'horse trough'
FTILES[84] = trough()
FNAMES[85] = 'shop window'
FTILES[85] = shop_window()
FNAMES[86] = 'brick plinth'
FTILES[86] = plinth()

# The hill's green, 87 and 88: a wildflower and a young tree. The field kit had
# no wayside plant but the bush, so the hill had been dressed out of the signpost
# cells and every bank came up in posts. These are the plants it asks for.
FNAMES[87] = 'weed, wildflower'
FTILES[87] = weed()
FNAMES[88] = 'sapling'
FTILES[88] = sapling()

# The village kit. A street of one brick and one sash is one building; a village
# is several, so the walls and roofs come in more than one material and the roof
# is split into a field that tiles in both directions and an eave that is laid
# once, where the roof meets the wall.
FNAMES[89] = 'slate roof'
FTILES[89] = slate_field(0)
FNAMES[90] = 'slate eave'
FTILES[90] = slate_eave(0)
FNAMES[91] = 'pantile roof'
FTILES[91] = pantile_field(0)
FNAMES[92] = 'pantile eave'
FTILES[92] = pantile_eave(0)
FNAMES[93] = 'red brick wall'
FTILES[93] = red_brick()
FNAMES[94] = 'rendered wall'
FTILES[94] = render()
FNAMES[95] = 'weatherboard wall'
FTILES[95] = weatherboard()
FNAMES[96] = 'casement window'
FTILES[96] = casement()
FNAMES[97] = 'sash window, stone dressed'
FTILES[97] = dressed_sash()
FNAMES[98] = 'town door, stone dressed'
FTILES[98] = dressed_door()

# The same roofs in the other two tones. Ids 99-104 fill the last row of the
# page, so the street can wear a pale roof beside a cool one without either
# having to be a different material.
FNAMES[99] = 'slate roof, pale'
FTILES[99] = slate_field(0, 'pale')
FNAMES[100] = 'slate eave, pale'
FTILES[100] = slate_eave(0, 'pale')
FNAMES[101] = 'slate roof, dark'
FTILES[101] = slate_field(0, 'dark')
FNAMES[102] = 'slate eave, dark'
FTILES[102] = slate_eave(0, 'dark')
FNAMES[103] = 'chimney stack, pale'
FTILES[103] = chimney('pale')
FNAMES[104] = 'chimney stack, dark'
FTILES[104] = chimney('dark')

# A doorway is two tiles tall: the head over the door, because a door in one
# 16-px tile is half the height of the dreamer who walks through it.
FNAMES[105] = 'town door, upper'
FTILES[105] = door_head()

# The hill and the cross. Past the gate the road climbs, and the hill is rock:
# tooled courses for the mass of it, and the Sepulchre cut into that same rock
# beside the three crosses, its mouth two tiles tall so a burden can go in at it.
FNAMES[107] = 'tomb mouth'
FTILES[107] = tomb('mouth')
FNAMES[108] = 'tomb mouth, upper'
FTILES[108] = tomb('head')
FNAMES[109] = 'rock face'
FTILES[109] = rock_face()

# The pasture's furniture, ids 110-112. The Delectable Mountains are a sheep
# walk, not the cliff at Sinai: the shepherds' land is grass with a rail along
# it, and the stones in it are headstones and a low chest, not the Sepulchre's
# doorway. A rail and a post already exist (39, 40) -- what was missing is the
# stone a churchyard is made of and something for the rail to hang on.
def headstone(seed=181):
    """An upright slab with a round head, tooled flat, on a footing with the
    grass grown up round it. Nothing carved: the pasture's dead are read by
    their stones, not by an inscription nobody in the scene ever reads."""
    g = [list(r) for r in GRASS_A]
    box(g, 12, 12, 4, 11, 't')
    box(g, 13, 13, 3, 12, 'd')
    box(g, 3, 11, 5, 10, 'd')
    box(g, 2, 2, 6, 9, 't')
    box(g, 3, 3, 5, 10, 't')
    box(g, 4, 11, 5, 5, 't')
    box(g, 3, 11, 10, 10, 'J')
    box(g, 6, 6, 6, 9, 'J')
    box(g, 8, 8, 6, 9, 'J')
    box(g, 14, 14, 3, 12, 'D')
    g[12][4] = 'G'
    g[12][11] = 'G'
    return rows_of(g)


def tomb_chest():
    """A low box tomb: a lid wider than the body, two courses of side, a plinth.
    Small enough to be a stone in a pasture and not a building on it."""
    g = [list(r) for r in GRASS_A]
    box(g, 4, 5, 3, 12, 't')
    box(g, 6, 6, 4, 11, 'd')
    box(g, 7, 11, 4, 11, 'd')
    box(g, 7, 11, 4, 4, 't')
    box(g, 7, 11, 11, 11, 'J')
    box(g, 9, 9, 5, 10, 'J')
    box(g, 12, 12, 3, 12, 't')
    box(g, 13, 13, 3, 12, 'd')
    box(g, 14, 14, 2, 13, 'D')
    g[4][3] = 'D'
    g[4][12] = 'D'
    return rows_of(g)


def field_gate():
    """A five-bar gate hung between its posts, on the same grass as the rail, so
    a gap in the fence is a gate and not a hole in it."""
    g = [list(r) for r in GRASS_A]
    box(g, 4, 14, 2, 3, 'c')
    box(g, 4, 14, 2, 2, 'n')
    box(g, 14, 14, 2, 3, 's')
    box(g, 4, 14, 11, 12, 'c')
    box(g, 4, 14, 11, 11, 'n')
    box(g, 14, 14, 11, 12, 's')
    for y in (5, 7, 9, 11, 13):
        box(g, y, y, 4, 10, 'c')
        g[y][4] = 'n'
        g[y][10] = 's'
    for i in range(9):
        g[12 - i][4 + i] = 'c'
    box(g, 15, 15, 2, 12, 'D')
    return rows_of(g)


FNAMES[110] = 'headstone'
FTILES[110] = headstone()
FNAMES[111] = 'tomb chest'
FTILES[111] = tomb_chest()
FNAMES[112] = 'field gate'
FTILES[112] = field_gate()

# The mouth of hell is a pit of fire, and a pit has to be ground: fire the man can
# walk into, three frames of it so the pool breathes, a cooled lip at the roadside
# to stand on, and the burnt bank above. The fire is the ground and the crust is
# what floats on it, not the other way round, or the pit reads as wet stone.
def lava(phase):
    """One frame of a molten pool: red fire with darker plates of cooled crust
    floating in it, and bright bands of heat that travel with the frame. The fire
    is most of the tile and the crust is the minority, or the pit reads as wet
    stone beside the river it replaces."""
    g = blank('r')
    for y in range(16):
        for x in range(16):
            if pick(x, y, 41) > 0.46:
                g[y][x] = 'f'
    # the plates that have not broken up yet, floating on the fire
    for y in range(16):
        for x in range(16):
            if pick(x // 3, y // 3, 59) > 0.56:
                g[y][x] = 'J' if pick(x, y, 61) > 0.52 else 'm'
                if pick(x, y, 63) < 0.14:
                    g[y][x] = 'k'
    for y in range(16):
        for x in range(16):
            if g[y][x] in 'Jkm':
                continue
            # heat crossing the pool on the diagonal, so the fire flows
            if (x * 3 + y * 5 + phase * 4) % 16 < 3:
                g[y][x] = 'y'
    return rows_of(g)


def lava_crust(seed):
    """The lip of the pit: crust cooled over the fire to char, a thread of heat
    still showing in the cracks. Ground a man can stand on, which is what makes
    the pit something he steps into and not a picture on the bank."""
    g = blank('J')
    for y in range(16):
        for x in range(16):
            p = pick(x, y, seed)
            if p < 0.30:
                g[y][x] = 'k'
            if p > 0.84:
                g[y][x] = 'd'
    # one crack across the tile, sagging in the middle, with embers in it
    for x in range(16):
        y = 6 + int(round(2 * (2 * x / 15.0 - 1) ** 2))
        if y < 16:
            g[y][x] = 'k'
        if y + 1 < 16 and (x * 5 + seed) % 3 == 0:
            g[y + 1][x] = 'm'
        if y + 1 < 16 and (x * 5 + seed) % 7 == 0:
            g[y + 1][x] = 'r'
        if y > 0 and (x * 7 + seed) % 5 == 0:
            g[y - 1][x] = 'd'
    return rows_of(g)


def scorched(seed):
    """The bank above the pit: the field's own soil burnt through to char. It has
    to meet the grass and the road without a seam of a different colour, so it is
    earth with the green burned out of it and not a new country."""
    g = blank('e')
    for y in range(16):
        for x in range(16):
            p = pick(x, y, seed)
            if p > 0.58:
                g[y][x] = 's'
            if p < 0.34:
                g[y][x] = 'k'
            if p > 0.94:
                g[y][x] = 'J'
    return rows_of(g)


def burnt_ground(seed):
    """The valley's floor away from the flames: the field's own soil with the
    green burnt out of it. `scorched` is the bank going down into the pit, earth
    burnt through to char; this is the same burning a field off, so the border,
    the bank and the far end are one material with the fire and the fire stays
    the darkest thing in it. The char is a quarter of it and no more: at half the
    cells in ink the ground is darker than the bank it meets, and the rut -- which
    is the road with the light taken out of it -- comes up lighter than the field
    he is meant to lose it in."""
    g = blank('s')
    for y in range(16):
        for x in range(16):
            p = pick(x, y, seed)
            if p > 0.72:
                g[y][x] = 'k'
            elif p < 0.20:
                g[y][x] = 'e'
            if pick(x, y, seed + 9) > 0.965:
                g[y][x] = 'd'
    return rows_of(g)


def ash_drift(seed):
    """What a fire leaves where it has passed: grey ash over the charred earth,
    in the same 16-px repeat. It is the ground's other variance, so the valley is
    char and ash by turns rather than one flat black -- but it is the *same value*
    as the char ground, a shade cooler, because two grounds that differ in tone
    quilt the level into 16-px squares wherever the scatter alternates them."""
    g = blank('s')
    for y in range(16):
        for x in range(16):
            p = pick(x, y, seed)
            if p > 0.65:
                g[y][x] = 'd'
            elif p < 0.18:
                g[y][x] = 'k'
            if pick(x, y, seed + 5) > 0.985:
                g[y][x] = 'w'
    return rows_of(g)


BURNT = burnt_ground(41)
ASH = ash_drift(53)


def dead_weed(seed):
    """The wildflower the field scatters, with nothing left in it: three grey
    stalks and their seed heads over burnt ground. No bloom and no colour -- the
    shape of a weed is what a bank has standing on it after the burning."""
    g = [list(r) for r in BURNT]
    for x0, top in ((4, 9), (7, 6), (11, 10)):
        for y in range(top, 15):
            g[y][x0] = 't' if (y + x0 + seed) % 3 else 'd'
        g[top][x0] = 'w'
        g[top - 1][x0] = 'd'
        lean = 1 if (x0 + seed) % 2 else -1
        g[top + 1][x0 + lean] = 'd'
        g[top + 2][x0] = 'd'
    return rows_of(g)


def dead_sapling(seed):
    """The sapling, dead: a bare stem, four stripped branches and a snapped
    crown. A small tree and nothing else, which is what a bank keeps of its
    young trees once the fire has gone over them."""
    g = [list(r) for r in BURNT]
    for y in range(3, 15):
        g[y][8] = 'J' if (y + seed) % 4 else 'k'
        if y > 6 and pick(y, 8, seed) > 0.7:
            g[y][9] = 'k'
    for y, dx in ((5, -1), (7, 1), (9, -1), (11, 1)):
        for i in range(1, 4):
            g[y - (i // 2)][8 + dx * i] = 'd' if i < 3 else 't'
    g[2][8] = 'd'
    g[3][7] = 'k'
    return rows_of(g)


def dead_thorn(seed):
    """The bush burnt down to its thorns: a low mound of black branches with a
    few bone-pale spikes still on it, rooted in the char. It keeps the bulk the
    living bush gave the bank, and it is solid, because a thorn is a thing a man
    cannot walk through."""
    g = [list(r) for r in BURNT]
    for y in range(7, 14):
        half = 5 - (y - 7) // 2
        for x in range(8 - half, 8 + half + 1):
            if pick(x, y, seed) > 0.28:
                g[y][x] = 'J'
    for x, y in ((3, 9), (5, 6), (8, 4), (11, 6), (13, 9), (6, 8), (10, 8)):
        g[y][x] = 'd'
        g[y + 1][x] = 'J'
    for x in range(2, 14):
        if pick(x, 13, seed + 4) > 0.4:
            g[13][x] = 'k'
    return rows_of(g)


def dead_reeds(seed):
    """The mire's reeds with the sap out of them: grey stalks with broken heads,
    standing in the black water. They keep the clumps the living reeds had, so
    the quag still reads as reeds standing in water and not as a painted band."""
    g = [list(r) for r in MIRE]
    for x0, top in ((3, 5), (5, 3), (9, 6), (12, 4)):
        for y in range(top, 16):
            g[y][x0] = 't' if (y + x0) % 4 else 'd'
        g[top - 1][x0] = 't'
        g[top + 1][x0 + 1] = 'd'
        g[top + 3][x0 + 1] = 'd'
    return rows_of(g)


def dead_sedge(seed):
    """The sedge scorched to its roots: a low grey tuft with the water showing
    between the blades, so the bed keeps the texture of a marsh that has been
    burnt over instead of becoming a bare strip of black."""
    g = [list(r) for r in MIRE]
    for x0 in (2, 5, 7, 10, 13):
        h = 2 + int(pick(x0, 0, seed) * 3)
        for y in range(16 - h, 16):
            g[y][x0] = 'd' if (y + x0) % 2 else 't'
            if x0 + 1 < 16 and pick(x0, y, seed + 2) > 0.5:
                g[y][x0 + 1] = 'd'
    return rows_of(g)


FNAMES[4] = 'lava, molten'
FTILES[4] = lava(0)
FNAMES[5] = 'lava, molten 2'
FTILES[5] = lava(1)
FNAMES[6] = 'lava, molten 3'
FTILES[6] = lava(2)
FNAMES[7] = 'lava, crust'
FTILES[7] = lava_crust(23)
FNAMES[8] = 'burnt bank'
FTILES[8] = scorched(37)

# The burnt valley. The hill's own ground is grass, flowers, sapling, weed and
# bush, and the valley shadows all five in its legend, so nothing green stands
# in it. Ids 12-16 are the first empty cells of the second atlas row and 27/28
# the third row's, beside the water frames their plants grew out of.
FNAMES[12] = 'burnt ground'
FTILES[12] = BURNT
FNAMES[13] = 'ash'
FTILES[13] = ASH
FNAMES[14] = 'dead weed'
FTILES[14] = dead_weed(67)
FNAMES[15] = 'dead sapling'
FTILES[15] = dead_sapling(71)
FNAMES[16] = 'burnt thorn'
FTILES[16] = dead_thorn(79)
FNAMES[27] = 'dead reeds'
FTILES[27] = dead_reeds(89)
FNAMES[28] = 'dead sedge'
FTILES[28] = dead_sedge(97)
# The two props the hill stands on its banks. Both used to carry a field of grass
# inside the tile -- the log's pokes and the wall's skirt -- which is green the
# moment the ground under them is not a field, so each takes its ground as an
# argument and the valley hands it its own.
FNAMES[30] = 'fallen log, burnt'
FTILES[30] = fallen_log(ground=BURNT, poke='t', shade='k')
FNAMES[31] = 'drystone wall, burnt'
FTILES[31] = drystone(ground=BURNT)


# ---------------------------------------------------------------------------
# The wilderness -- row fifteen
#
# Between the valley and the fair Bunyan gives a wilderness and no crop: "now
# they went through a wilderness", wide enough that "there was room enough for
# them all to walk". It is a third ground, neither the field's grass nor the
# valley's burning: pale dry earth under a high sun, thinner than either, with
# the road beaten across it. Rows one to fourteen of the field page are full, so
# the wilderness takes the fifteenth.

def wild_ground(seed, stones=False):
    """Dry wilderness earth: clay with the sand showing through, and the soil
    dark where it is trodden. Deliberately the same value as its stony variant --
    two grounds of different tone quilt the level into sixteen-pixel squares
    wherever the generator changes its mind, so a pebble is a shape here and not
    a different earth."""
    g = blank('c')
    for y in range(16):
        for x in range(16):
            p = pick(x, y, seed)
            if p < 0.24:
                g[y][x] = 'e'
            elif p > 0.66:
                g[y][x] = 'n'
            if pick(x, y, seed + 3) > 0.978:
                g[y][x] = 's'
    if stones:
        for x, y in ((2, 4), (11, 6), (6, 11)):
            g[y][x] = 'w'
            g[y][x + 1] = 't'
            g[y + 1][x] = 't'
            g[y + 1][x + 1] = 'd'
    return rows_of(g)


WILD_A = wild_ground(101)
# The same seed, not another one: two grounds that differ in their speckle quilt
# the level into sixteen-pixel squares just as surely as two grounds of different
# tone, so the stony cell is the dry cell with a few pebbles laid on it.
WILD_B = wild_ground(101, stones=True)


def dry_tuft(seed):
    """The wilderness's one plant: three dry stalks with the seed still standing
    on them. Nothing in it is green -- a tuft that kept its colour would be the
    field's grass growing out of a place the book calls a wilderness -- and it is
    walkable, because pushing through a stalk does not stop a man."""
    g = [list(r) for r in WILD_A]
    for x0, top in ((5, 8), (8, 5), (10, 9)):
        g[top][x0] = 'n'
        for y in range(top + 1, 14):
            g[y][x0] = 'g' if (y + x0 + seed) % 4 else 'e'
        lean = 1 if (x0 + seed) % 2 else -1
        g[top + 1][x0 + lean] = 'g'
        g[top + 2][x0 + lean * 2] = 'g'
    return rows_of(g)


def thorn_scrub(seed):
    """A thorn gone over: a low mound of dead branches with the spines still on
    them, rooted in the dust. Solid -- the wilderness has to have something in it
    that a man walks round, or it is only the road with a different colour on
    it."""
    g = [list(r) for r in WILD_A]
    for y in range(8, 14):
        half = 5 - (y - 8) // 2
        for x in range(8 - half, 8 + half + 1):
            if pick(x, y, seed) > 0.26:
                g[y][x] = 'J' if pick(x, y, seed + 1) > 0.45 else 's'
    for x, y in ((3, 10), (4, 9), (6, 7), (8, 6), (10, 7), (12, 9), (13, 10)):
        g[y][x] = 'g'
        g[y + 1][x] = 'J'
    for x in range(3, 13):
        if pick(x, 13, seed + 5) > 0.45:
            g[13][x] = 's'
    return rows_of(g)


def cave_mouth():
    """The cave at the valley's end, where Pope and Pagan dwelt: a shoulder of
    rock with a black arch cut under it, authored 32 px wide and cut across two
    cells. Bunyan's giants only sit in the mouth and grin, being too old and too
    stiff to come out, so the cave has to carry the whole place on its own. The
    sky above the rock is the wilderness's own ground, not a hole: a tile is
    opaque and a rock that floated on nothing would be a rock in the air."""
    g = [list(r) for r in bg(WILD_A, 32)]
    for y in range(16):
        for x in range(32):
            top = 1 + int(abs(x - 15.5) * 0.62)
            if y >= top:
                g[y][x] = ('t' if y < top + 1
                           else ('w' if pick(x, y, 137) > 0.88 else 'd'))
    for y in range(6, 16):
        half = 3 + (y - 6) // 3
        for x in range(16 - half, 16 + half):
            g[y][x] = 'k'
    return rows_of(g)


CAVE = cave_mouth()


def valley_bones(seed):
    """What the valley leaves at its end: the dried blood of pilgrims in the dust
    and their bones, which is Bunyan's blood and bones and ashes. Walkable -- his
    man goes over it -- and it is the last of the dark behind him before the road
    opens out."""
    g = [list(r) for r in WILD_A]
    # The stain and not the ground: a patch of it under the bones, so the cell
    # still reads as the wilderness with something spilled on it.
    for y in range(8, 13):
        for x in range(2, 13):
            if pick(x, y, seed) > 0.70:
                g[y][x] = 'm'
    for y in range(2, 5):
        for x in range(6, 9):
            g[y][x] = 'l'
    g[3][6] = 'k'
    g[3][8] = 'k'
    for x, y, n in ((1, 9, 3), (10, 6, 4), (8, 12, 3)):
        for i in range(n):
            g[y][x + i] = 'l'
    return rows_of(g)


def ascent_bank(seed):
    """The little ascent, "cast up on purpose that pilgrims might see before
    them": a heap of the wilderness's own earth with stones in it, one tile of
    bank, high in the middle and running out to both edges so it meets the ground
    instead of floating. Solid, because a bank a man can walk through is not a
    bank."""
    g = [list(r) for r in WILD_A]
    tops = {}
    for x in range(16):
        top = 4 + int(abs(x - 7.5))
        tops[x] = top
        for y in range(top, 16):
            g[y][x] = 'e' if pick(x, y, seed) < 0.55 else 'c'
        g[top][x] = 'n'
    for x, y in ((4, 9), (5, 9), (10, 11), (9, 12)):
        if tops[x] <= y:
            g[y][x] = 'd'
    return rows_of(g)


FNAMES[113] = 'wilderness, dry ground'
FTILES[113] = WILD_A
FNAMES[114] = 'wilderness, stony'
FTILES[114] = WILD_B
FNAMES[115] = 'dry tuft'
FTILES[115] = dry_tuft(151)
FNAMES[116] = 'thorn scrub'
FTILES[116] = thorn_scrub(163)
FNAMES[117] = 'cave mouth, left'
FTILES[117] = cut(CAVE, 0)
FNAMES[118] = 'cave mouth, right'
FTILES[118] = cut(CAVE, 1)
FNAMES[119] = 'bones and ashes'
FTILES[119] = valley_bones(173)
FNAMES[120] = 'little ascent'
FTILES[120] = ascent_bank(181)

# The mouth of the by-path pit: not a pool but a hole. Bunyan's Vain-confidence
# falls into a deep pit, and the by-path had been painting it with `w`, the
# animated blue water tile, so it read as a puddle. This is authored as one
# 96x32 sheet -- six cells across, two down -- so the ragged lip runs on round
# the whole mouth instead of repeating a 16-px seam at every tile, and the middle
# falls from night at the edge to ink at the bottom. The grass rim is the field's
# own grass, so the meadow meets the hole without a square of another country.
def pit_art():
    W, H = 96, 32
    g = [list(r) for r in bg(GRASS_A, W)] + [list(r) for r in bg(GRASS_A, W)]
    lx = [2 + int(pick(y, 0, 307) * 3) for y in range(H)]
    rx = [W - 3 - int(pick(y, 1, 311) * 3) for y in range(H)]
    ty = [2 + int(pick(x, 2, 313) * 3) for x in range(W)]
    by = [H - 3 - int(pick(x, 3, 317) * 3) for x in range(W)]
    hole = [[lx[y] < x < rx[y] and ty[x] < y < by[x]
             for x in range(W)] for y in range(H)]

    def near(x, y, r):
        for dy in range(-r, r + 1):
            yy = y + dy
            if yy < 0 or yy >= H:
                continue
            for dx in range(-r, r + 1):
                xx = x + dx
                if 0 <= xx < W and hole[yy][xx]:
                    return True
        return False

    for y in range(H):
        for x in range(W):
            if hole[y][x]:
                # The wall of the hole shows as night-blue for a pixel or two and
                # then goes to ink: deep, and definitely not water.
                if near(x, y, 0) and not all(0 <= x + dx < W and 0 <= y + dy < H and hole[y + dy][x + dx]
                                             for dx, dy in ((-2, 0), (2, 0), (0, -2), (0, 2))):
                    g[y][x] = 'b'
                elif near(x, y, 0) and not all(0 <= x + dx < W and 0 <= y + dy < H and hole[y + dy][x + dx]
                                               for dx, dy in ((-3, 0), (3, 0), (0, -3), (0, 3))):
                    g[y][x] = 'b'
                elif near(x, y, 0) and not all(0 <= x + dx < W and 0 <= y + dy < H and hole[y + dy][x + dx]
                                               for dx, dy in ((-4, 0), (4, 0), (0, -4), (0, 4))):
                    g[y][x] = 'b' if pick(x, y, 331) > 0.4 else 'k'
                else:
                    g[y][x] = 'k' if pick(x, y, 331) > 0.12 else 'b'
                continue
            d1 = near(x, y, 1)
            d2 = near(x, y, 2)
            d3 = near(x, y, 3)
            if d1:
                p = pick(x, y, 337)
                g[y][x] = 's' if p < 0.62 else ('e' if p < 0.86 else ('d' if p < 0.94 else 'c'))
            elif d2:
                p = pick(x, y, 341)
                if p > 0.88:
                    g[y][x] = 'd' if p > 0.95 else 'e'
                elif p > 0.58:
                    g[y][x] = 's'
            elif d3 and pick(x, y, 343) > 0.74:
                g[y][x] = 'e' if pick(x, y, 347) > 0.5 else 's'
    return rows_of(g)


PIT = pit_art()
for _i in range(6):
    FNAMES[121 + _i] = 'pit, far lip %d' % (_i + 1)
    FTILES[121 + _i] = cut(PIT, _i, 0)
    FNAMES[127 + _i] = 'pit, near lip %d' % (_i + 1)
    FTILES[127 + _i] = cut(PIT, _i, 1)


def shape(tiles, names, tid):
    rows = tiles[tid]
    assert len(rows) == 16, 'tile %d (%s) has %d rows' % (tid, names[tid], len(rows))
    for i, r in enumerate(rows):
        assert len(r) == 16, 'tile %d (%s) row %d is %d chars: %r' % (
            tid, names[tid], i, len(r), r)
        for ch in r:
            assert ch in P, 'tile %d (%s) row %d uses unmapped char %r' % (
                tid, names[tid], i, ch)


def check_shape(tid):
    shape(TILES, NAMES, tid)


def check_field(tid):
    shape(FTILES, FNAMES, tid)


def diff(path, tiles, names, ids):
    w, h, img = check_art.read_png(path)
    bad = 0
    for tid in ids:
        shape(tiles, names, tid)
        cx = ((tid - 1) % 8) * 16
        cy = ((tid - 1) // 8) * 16
        if cx + 16 > w or cy + 16 > h:
            print('tile %2d %-18s no cell at %d,%d (atlas %dx%d)'
                  % (tid, names[tid], cx, cy, w, h))
            bad += 1
            continue
        miss = 0
        for y, row in enumerate(tiles[tid]):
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
              % (tid, names[tid], cx, cy, 'EXACT' if miss == 0 else 'DIFFERS %d px' % miss))
        bad += miss
    return bad == 0


def verify(path, ids=None):
    return diff(path, TILES, NAMES, ids or sorted(TILES))


FIELD_IDS = (list(range(1, 29)) + [30, 31]
             + list(range(33, 89))
             + list(range(89, 106)) + [107, 108, 109, 110, 111, 112]
             + list(range(113, 121)) + list(range(121, 133)))


def verify_field(path, ids=None):
    return diff(path, FTILES, FNAMES, ids or FIELD_IDS)


def atlas_row(row, tiles=FTILES, names=FNAMES):
    """Print one atlas row (8 tiles, 128 px wide) as draw_map rows.

    A cell with no spec is a space, which draw_map leaves untouched, so a row
    can be redrawn without disturbing a tile it does not own."""
    out = []
    for y in range(16):
        line = ''
        for col in range(8):
            tid = row * 8 + col + 1
            if tid in tiles:
                shape(tiles, names, tid)
                line += tiles[tid][y]
            else:
                line += ' ' * 16
        out.append(line)
    print(json.dumps(out, separators=(',', ':')))


def page(first, last, c0=0, c1=None):
    """Print atlas rows first..last as one draw_map: the legend, then every row
    in order. A cell with no spec is a space, which draw_map leaves alone.

    c0..c1 narrows the print to a slice of columns, so a wide atlas row can be
    painted in blocks whose text is short enough to retype without dropping a
    line."""
    if c1 is None:
        c1 = 7
    legend = {k: v for k, v in P.items() if k != '.'}
    print('LEGEND ' + json.dumps(legend, sort_keys=True))
    out = []
    for row in range(first, last + 1):
        for y in range(16):
            line = ''
            for col in range(c0, c1 + 1):
                tid = row * 8 + col + 1
                if tid in FTILES:
                    check_field(tid)
                    line += FTILES[tid][y]
                else:
                    line += ' ' * 16
            out.append(line)
    print('ROWS ' + json.dumps(out))


if __name__ == '__main__':
    cmd = sys.argv[1]
    if cmd == 'rows':
        check_shape(int(sys.argv[2]))
        print(json.dumps(TILES[int(sys.argv[2])]))
    elif cmd == 'frows':
        check_field(int(sys.argv[2]))
        print(json.dumps(FTILES[int(sys.argv[2])]))
    elif cmd == 'atlasrow':
        atlas_row(int(sys.argv[2]))
    elif cmd == 'irow':
        # The interior atlas at 128 px a row, for painting a new row through
        # Pivxel without touching the rows already committed.
        atlas_row(int(sys.argv[2]), TILES, NAMES)
    elif cmd == 'page':
        page(int(sys.argv[2]), int(sys.argv[3]),
             int(sys.argv[4]) if len(sys.argv) > 4 else 0,
             int(sys.argv[5]) if len(sys.argv) > 5 else None)
    elif cmd == 'field':
        ok = verify_field(sys.argv[2])
        print('ATLAS %s' % ('EXACT' if ok else 'DIFFERS'))
        sys.exit(0 if ok else 1)
    else:
        ids = [int(a) for a in sys.argv[3:]] or None
        ok = verify(sys.argv[2], ids)
        print('ATLAS %s' % ('EXACT' if ok else 'DIFFERS'))
        sys.exit(0 if ok else 1)
