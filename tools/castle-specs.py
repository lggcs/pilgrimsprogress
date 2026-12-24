#!/usr/bin/env python3
"""Doubting Castle's own atlas: cold ashlar, iron, and one grey bar of light.

    python3 tools/castle-specs.py build          # write assets/tiles_castle.png
    python3 tools/castle-specs.py verify <png>   # diff every tile against the spec
    python3 tools/castle-specs.py row <n>        # one atlas row as draw_map JSON
    python3 tools/castle-specs.py show <id>      # one tile as ASCII

The castle is not the town's interior kit and not the fair's canvas. Bunyan's
castle is a place of coursed stone, iron and bones: a cell with one barred slot,
an undercroft with a stair, a yard with the bones of earlier pilgrims, and the
King's highway beyond an iron gate that goes damnable hard. So it gets its own
sheet: stone in five weatherings, timber for the cell door, iron for the gate,
bone for the yard, and lamplight for the two places the dark is broken.

Ids follow the atlas addressing the game uses (col = (id-1) % 8, row =
(id-1) // 8), so the sheet is 128 x 112 and ids run 1..49.
"""
import json
import os
import struct
import sys
import zlib

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)

# --------------------------------------------------------------- palette ----

# Stone under moonlight, timber and iron, bone, and the two lights: the grey bar
# through the slot and the lamp in the undercroft. Nothing here is warm stone --
# a dungeon has no sun in it.
P = {
    'k': '#0d0b0f',  # ink
    'b': '#171a26',  # night, and the dark inside a doorway
    'v': '#242b3a',  # stone, deepest
    'V': '#343c4e',  # stone, dark
    'd': '#454e60',  # stone
    'D': '#5b6579',  # stone, mid
    't': '#6f7a8e',  # stone, lit
    'w': '#8d97a8',  # stone, edge
    'l': '#c4b9a3',  # bone
    'L': '#e3d9bd',  # bone, lit
    'e': '#6b4a2c',  # timber
    'E': '#45301d',  # timber, dark
    'c': '#94703f',  # timber, lit
    'y': '#f0cf6a',  # lamplight
    'Y': '#b8862a',  # brass
    'n': '#b99a56',  # straw
    'N': '#8a7135',  # straw, trodden
    'g': '#2f5d3a',  # grass
    'G': '#1d3b25',  # grass, deep
    'm': '#3a2d22',  # earth
}

W = 16
TILES = {}
NAMES = {}


def pick(x, y, seed):
    h = ((x * 73856093) ^ (y * 19349663) ^ (seed * 83492791)) & 0xffffffff
    h = (h * 2654435761) & 0xffffffff
    return ((h >> 9) & 0x3fff) / 16383.0


def blank(ch):
    return [[ch] * W for _ in range(W)]


def rows_of(g):
    return [''.join(r) for r in g]


def box(g, y0, y1, x0, x1, ch):
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            g[y][x] = ch


def ring(g, cx, cy, r, ch):
    for y in range(W):
        for x in range(W):
            d = ((x - cx) ** 2 + (y - cy) ** 2) ** 0.5
            if abs(d - r) < 0.62:
                g[y][x] = ch


# ----------------------------------------------------------------- ground ---

def flags(seed=11, base='D', crack=False, wet=False, moss=False):
    """Big flags, two to the tile, joints staggered: a castle floor is laid in
    slabs a man could not lift, not in setts."""
    g = blank(base)
    for y in range(W):
        for x in range(W):
            i = (x // 8) + (y // 8) * 2
            tone = pick(i, 3, seed)
            if tone > 0.66:
                g[y][x] = 'd' if base == 'D' else base
            elif tone < 0.2:
                g[y][x] = 't' if base == 'D' else 'D'
    for y in range(W):
        for x in range(W):
            if y % 8 == 7 or x % 8 == 7:
                g[y][x] = 'v'
            elif y % 8 == 0 or x % 8 == 0:
                if g[y][x] in ('D', 'd'):
                    g[y][x] = 't'
    for y in range(W):
        for x in range(W):
            if pick(x, y, seed + 2) > 0.94:
                g[y][x] = 'd'
    if crack:
        x = 3
        for y in range(2, 15):
            g[y][x] = 'v'
            if pick(x, y, seed + 5) > 0.55:
                x += 1 if pick(x, y, seed + 6) > 0.5 else -1
            x = max(1, min(14, x))
        g[9][x] = 'k'
    if wet:
        for cx, cy, rr in ((4, 5, 2.4), (11, 10, 3.1), (6, 13, 1.7)):
            for y in range(W):
                for x in range(W):
                    if ((x - cx) ** 2 + (y - cy) ** 2) ** 0.5 < rr:
                        g[y][x] = 'V'
        for x in range(9, 14):
            g[8][x] = 't'
            g[12][x] = 'D'
    if moss:
        for y in range(W):
            for x in range(W):
                if (x % 8 == 7 or y % 8 == 7) and pick(x, y, seed + 7) > 0.45:
                    g[y][x] = 'G' if pick(x, y, seed + 8) > 0.5 else 'g'
    return rows_of(g)


def wall(seed=13, base='d', lit='D', top='t', mortar='v'):
    """Coursed ashlar, four courses to the tile, blocks eight wide and staggered.
    The light sits on the top edge of every course, which is what makes a wall
    read as courses and not as a texture."""
    g = blank(base)
    for y in range(W):
        course = y // 4
        off = 0 if course % 2 == 0 else 4
        for x in range(W):
            if y % 4 == 3:
                g[y][x] = mortar
            elif (x + off) % 8 == 7:
                g[y][x] = mortar
            elif y % 4 == 0:
                g[y][x] = top
            elif y % 4 == 2:
                g[y][x] = lit if pick(x, y, seed) > 0.25 else base
            if pick(x, y, seed + 1) > 0.965:
                g[y][x] = 'v'
    for y in range(W):
        for x in range(W):
            if (x * 3 + y * 5) % 37 == 0:
                g[y][x] = lit
    return rows_of(g)


def rough(seed=17):
    """Rubble in the undercroft: stones of no course at all, set in dark mortar."""
    g = blank('V')
    stones = [(2, 2, 4, 3), (8, 1, 5, 3), (13, 3, 3, 4), (1, 7, 5, 4),
              (7, 6, 4, 4), (12, 8, 4, 3), (3, 12, 4, 4), (9, 12, 5, 3)]
    for cx, cy, w2, h2 in stones:
        for y in range(cy, min(W, cy + h2)):
            for x in range(cx, min(W, cx + w2)):
                g[y][x] = 'd'
        for x in range(cx, min(W, cx + w2)):
            g[cy][x] = 't'
        for y in range(cy, min(W, cy + h2)):
            g[y][min(W - 1, cx + w2 - 1)] = 'v'
    for y in range(W):
        for x in range(W):
            if pick(x, y, seed) > 0.96:
                g[y][x] = 'v'
    return rows_of(g)


def vault():
    """The dark above the cell: no ceiling is drawn, only the last of it, so the
    room has height without a lid."""
    g = blank('k')
    for y in range(3, W):
        for x in range(W):
            if y < 5 and pick(x, y, 19) > 0.55:
                g[y][x] = 'b'
    for x in range(W):
        y = 3 + int(round(1.6 * (1 - abs(x - 7.5) / 7.5)))
        g[y][x] = 'v'
        if y + 1 < W:
            g[y + 1][x] = 'V' if pick(x, y, 21) > 0.4 else 'v'
    return rows_of(g)


def base_course(seed=23):
    """The plinth between wall and floor: one lit chamfer and a long shadow."""
    g = blank('V')
    box(g, 0, 0, 0, 15, 'w')
    box(g, 1, 1, 0, 15, 't')
    box(g, 2, 3, 0, 15, 'D')
    box(g, 4, 4, 0, 15, 'v')
    for y in range(5, W):
        for x in range(W):
            g[y][x] = 'v' if (y % 4 == 3) else 'V'
    box(g, 5, 5, 0, 15, 'k')
    return rows_of(g)


# ----------------------------------------------------------------- the cell ---

def pallet(seed=29):
    """A straw pallet in the corner: what the castle gives a prisoner to lie on."""
    g = [list(r) for r in flags(seed)]
    for x in range(W):
        top = 13 - int(2.6 * (1 - abs(x - 7.5) / 8.0))
        for y in range(top, W):
            g[y][x] = 'n' if pick(x, y, seed + 1) > 0.3 else 'N'
    for x in range(2, 14):
        g[15][x] = 'N'
    for x in (3, 6, 9, 12):
        g[12][x] = 'N'
    return rows_of(g)


def bolt(seed=31):
    """The ring bolt the chain hangs from, set into the wall."""
    g = [list(r) for r in wall(seed)]
    box(g, 4, 9, 4, 11, 'V')
    box(g, 4, 4, 4, 11, 'd')
    box(g, 9, 9, 4, 11, 'v')
    box(g, 5, 5, 5, 10, 't')
    ring(g, 8, 12, 2.6, 'd')
    ring(g, 8, 12, 2.6, 't')
    ring(g, 8, 12, 1.4, 'k')
    for x in (5, 10):
        g[6][x] = 't'
    return rows_of(g)


def slot(seed=37):
    """The one bar of light: a slot high in the wall, barred, with the grey of the
    sky on its sill. Everything the cell knows about the hour comes through it."""
    g = [list(r) for r in wall(seed)]
    box(g, 2, 9, 4, 11, 'b')
    box(g, 2, 2, 4, 11, 'v')
    box(g, 2, 9, 4, 4, 'v')
    box(g, 2, 9, 11, 11, 'v')
    for x in range(5, 11):
        g[8][x] = 'D' if pick(x, 8, seed + 2) > 0.35 else 'w'
        g[9][x] = 'w'
    for x in (6, 9):
        box(g, 2, 9, x, x, 'k')
    box(g, 3, 10, 4, 4, 'd')
    return rows_of(g)


def tally(seed=41):
    """Hopeful counting the days on the plaster: four, and a stroke across."""
    g = [list(r) for r in wall(seed, base='V', lit='d', top='D', mortar='v')]
    for row, y in enumerate((4, 8, 12)):
        for x in range(3, 13, 2):
            g[y][x] = 'l'
            g[y + 1][x] = 'l'
            g[y + 2][x] = 'w'
        if row < 2:
            g[y][2] = 'w'
            g[y + 1][2] = 'w'
    for i in range(5):
        g[7 + i][10 + i] = 'l'
    return rows_of(g)


def pot(seed=43):
    """The pot in the corner, which is the whole furniture of the cell."""
    g = [list(r) for r in flags(seed)]
    box(g, 9, 15, 5, 10, 'V')
    box(g, 9, 9, 5, 10, 't')
    box(g, 10, 14, 6, 9, 'd')
    box(g, 10, 10, 6, 9, 'D')
    box(g, 12, 13, 7, 8, 'v')
    box(g, 15, 15, 5, 10, 'k')
    return rows_of(g)


def chain(seed=47):
    """A chain hanging from a ring, ending in a hook: the castle's other furniture."""
    g = [list(r) for r in wall(seed, base='V', lit='d', top='D')]
    box(g, 0, 2, 7, 8, 'd')
    for y in range(3, 15, 3):
        ring(g, 7, y + 1, 1.7, 'd')
        ring(g, 7, y + 1, 1.7, 't')
        ring(g, 7, y + 1, 0.5, 'k')
    box(g, 14, 15, 6, 7, 't')
    return rows_of(g)


def cudgel(seed=53):
    """The crab-tree cudgel, left leaning where he dropped it."""
    g = [list(r) for r in flags(seed)]
    for i in range(15):
        x = 3 + int(i * 0.58)
        y = 15 - i
        for dx in (0, 1, 2):
            if 0 <= x + dx < W:
                g[y][x + dx] = 'e'
        g[y][x] = 'c'
        g[y][min(W - 1, x + 2)] = 'E'
    box(g, 10, 11, 6, 8, 'E')
    box(g, 11, 11, 7, 8, 'e')
    box(g, 5, 6, 11, 12, 'E')
    box(g, 6, 6, 12, 12, 'e')
    box(g, 15, 15, 1, 6, 'V')
    return rows_of(g)


def lantern(seed=59):
    """The lantern on its hook: the only warm thing in the undercroft, and the
    reason the stair can be seen at all."""
    g = [list(r) for r in wall(seed, base='V', lit='d', top='D')]
    for y in range(0, 5):
        g[y][7] = 'd'
        g[y][8] = 'v'
    box(g, 2, 2, 8, 11, 'd')
    box(g, 4, 10, 5, 10, 'E')
    box(g, 5, 9, 6, 9, 'y')
    box(g, 5, 5, 6, 9, 'Y')
    box(g, 7, 7, 6, 9, 'E')
    box(g, 9, 9, 6, 9, 'Y')
    box(g, 11, 11, 6, 9, 'E')
    for y in range(W):
        for x in range(W):
            d = ((x - 7.5) ** 2 + (y - 7) ** 2) ** 0.5
            if 3.2 < d < 5.4 and pick(x, y, seed + 3) > 0.72:
                g[y][x] = 'Y'
    return rows_of(g)


# ------------------------------------------------------------------ doors ---

def arch(g):
    """A round-headed arch in three courses of voussoirs, drawn so the door under
    it can be of either timber or iron."""
    box(g, 0, 0, 2, 13, 'k')
    for x in range(2, 14):
        g[1][x] = 'd'
        g[2][x] = 't'
        g[3][x] = 'd'
    box(g, 0, 0, 1, 1, 'V')
    box(g, 0, 0, 14, 14, 'V')
    for x in (3, 7, 11):
        g[1][x] = 't'
        g[3][x] = 'v'
    return g


def timber(part, open_door=False):
    """The cell and the outward door are one door: vertical boards, two iron
    straps, and a ring. Shut it is timber; open it is the dark of the next room
    with the leaf swung back against the jamb."""
    g = blank('e')
    arch(g)
    if part == 'head':
        if not open_door:
            box(g, 3, 15, 1, 14, 'e')
            box(g, 4, 6, 1, 14, 'c')
            box(g, 6, 6, 1, 14, 'E')
            for x in (1, 5, 9, 13):
                box(g, 3, 15, x, x, 'E')
            for x in (2, 6, 10, 14):
                g[7][x] = 'd'
            box(g, 3, 3, 1, 14, 'E')
        else:
            box(g, 3, 15, 2, 13, 'b')
            box(g, 3, 15, 1, 1, 'e')
            box(g, 3, 3, 2, 13, 'v')
        return rows_of(g)
    if part == 'leaf':
        if not open_door:
            box(g, 0, 15, 1, 14, 'e')
            for x in (1, 5, 9, 13):
                box(g, 0, 15, x, x, 'E')
            box(g, 3, 5, 1, 14, 'c')
            box(g, 5, 5, 1, 14, 'E')
            for x in (3, 8, 11):
                g[4][x] = 'd'
            ring(g, 10, 11, 2.2, 'd')
            ring(g, 10, 11, 1.1, 'k')
            box(g, 0, 0, 1, 14, 'v')
        else:
            box(g, 0, 15, 2, 13, 'b')
            box(g, 0, 15, 1, 1, 'e')
            box(g, 0, 15, 2, 2, 'E')
            box(g, 0, 0, 2, 13, 'v')
        return rows_of(g)
    if not open_door:
        box(g, 0, 12, 1, 14, 'e')
        for x in (1, 5, 9, 13):
            box(g, 0, 12, x, x, 'E')
        box(g, 10, 12, 1, 14, 'c')
        box(g, 12, 12, 1, 14, 'E')
        box(g, 13, 15, 1, 14, 'E')
        box(g, 15, 15, 1, 14, 'k')
        box(g, 0, 0, 1, 14, 'v')
    else:
        box(g, 0, 14, 2, 13, 'b')
        box(g, 0, 14, 1, 1, 'e')
        box(g, 15, 15, 1, 14, 'v')
        for x in range(4, 12):
            g[15][x] = 'D' if pick(x, 15, 61) > 0.4 else 't'
    return rows_of(g)


def iron(part, open_door=False):
    """The castle's outward gate: five bars, two rails, spikes, and a lock that
    goes damnable hard."""
    g = blank('b')
    arch(g)
    if part == 'head':
        if not open_door:
            for x in (2, 5, 8, 11, 14):
                box(g, 3, 15, x, x, 'd')
                g[3][x] = 't'
                g[4][x] = 'w'
            box(g, 3, 4, 1, 15, 'V')
            box(g, 3, 3, 1, 15, 'd')
        else:
            box(g, 3, 8, 1, 15, 'd')
            box(g, 3, 3, 1, 15, 't')
            for x in (2, 5, 8, 11, 14):
                box(g, 4, 9, x, x, 'V')
                g[9][x] = 't'
            box(g, 10, 15, 2, 13, 'b')
        return rows_of(g)
    if part == 'bars':
        if not open_door:
            for x in (2, 5, 8, 11, 14):
                box(g, 0, 15, x, x, 'd')
                g[8][x] = 'w'
                g[15][x] = 't'
            box(g, 3, 4, 1, 15, 'V')
            box(g, 10, 11, 1, 15, 'V')
            for x in (3, 7, 12):
                g[3][x] = 'w'
                g[10][x] = 'w'
        else:
            box(g, 0, 15, 2, 13, 'b')
            for x in (2, 13):
                box(g, 0, 15, x, x, 'V')
        return rows_of(g)
    if not open_door:
        for x in (2, 5, 8, 11, 14):
            box(g, 0, 11, x, x, 'd')
        box(g, 11, 12, 1, 15, 'V')
        box(g, 11, 11, 1, 15, 'd')
        box(g, 13, 15, 1, 15, 'v')
        box(g, 4, 8, 5, 10, 'd')
        box(g, 4, 4, 5, 10, 't')
        box(g, 5, 7, 6, 9, 'V')
        box(g, 6, 7, 7, 8, 'Y')
        g[5][6] = 'w'
    else:
        box(g, 0, 14, 2, 13, 'b')
        for x in range(3, 13):
            g[15][x] = 'D' if pick(x, 15, 67) > 0.4 else 't'
        box(g, 15, 15, 0, 15, 'v')
    return rows_of(g)


# ------------------------------------------------------- stair and the yard ---

def stair(seed=71):
    """Three treads climbing to the right, each with its nosing lit."""
    g = blank('V')
    for y in range(W):
        g[y][0] = 'v'
    steps = [(12, 4), (8, 9), (4, 15)]
    for top, right in steps:
        for y in range(top, W):
            for x in range(0, right + 1):
                g[y][x] = 'd' if y > top else 't'
        for x in range(0, right + 1):
            g[top][x] = 't'
        for y in range(top, W):
            g[y][right] = 'v'
        for x in range(0, right + 1):
            if (x + top) % 5 == 0:
                g[top + 2][x] = 'D'
    return rows_of(g)


def landing(seed=73):
    g = [list(r) for r in stair(seed)]
    box(g, 3, 5, 8, 15, 'd')
    box(g, 3, 3, 8, 15, 't')
    box(g, 5, 5, 8, 15, 'v')
    return rows_of(g)


def keep_wall(seed=79):
    """The outside of the keep: the same ashlar, larger blocks, moon on it."""
    g = blank('d')
    for y in range(W):
        course = y // 8
        off = 0 if course % 2 == 0 else 4
        for x in range(W):
            if y % 8 == 7 or (x + off) % 8 == 7:
                g[y][x] = 'V'
            elif y % 8 == 0:
                g[y][x] = 't'
            else:
                g[y][x] = 'D' if pick(x, y, seed) > 0.4 else 'd'
    for y in range(W):
        for x in range(W):
            if pick(x, y, seed + 1) > 0.97:
                g[y][x] = 'v'
    return rows_of(g)


def battlements(seed=83):
    """A merlon against the night: the top of the wall, and sky in the crenel."""
    g = blank('b')
    for y in range(W):
        for x in range(W):
            if pick(x, y, seed) > 0.95:
                g[y][x] = 'v'
    box(g, 4, 15, 0, 7, 'd')
    box(g, 4, 4, 0, 7, 't')
    box(g, 4, 15, 0, 0, 'V')
    box(g, 5, 15, 7, 7, 'V')
    for y in (8, 12):
        box(g, y, y, 0, 7, 'V')
    return rows_of(g)


def keep_window(seed=89, lit=False):
    """The keep's one window: the giant's room. Lit, it is the only warm square in
    the yard, and it is the whole of his presence until the gate creaks."""
    g = [list(r) for r in keep_wall(seed)]
    box(g, 4, 11, 4, 11, 'V')
    box(g, 5, 10, 5, 10, 'b')
    if lit:
        box(g, 6, 9, 6, 9, 'y')
        box(g, 6, 6, 6, 9, 'Y')
        box(g, 6, 9, 6, 6, 'Y')
        box(g, 10, 10, 5, 10, 'Y')
        for y in range(W):
            for x in range(W):
                d = ((x - 8) ** 2 + (y - 8) ** 2) ** 0.5
                if 3.6 < d < 5.2 and pick(x, y, seed + 2) > 0.68:
                    g[y][x] = 'Y'
    else:
        for y in range(6, 10):
            for x in range(6, 10):
                g[y][x] = 'v' if pick(x, y, seed + 3) > 0.5 else 'V'
    return rows_of(g)


def curtain(seed=97):
    """The curtain wall of the yard, with its string course."""
    g = blank('d')
    for y in range(W):
        for x in range(W):
            if y < 2:
                g[y][x] = 't' if y == 0 else 'D'
            elif y % 6 == 5:
                g[y][x] = 'V'
            elif (x + (0 if (y // 6) % 2 == 0 else 5)) % 10 == 9:
                g[y][x] = 'V'
            else:
                g[y][x] = 'd' if pick(x, y, seed) > 0.45 else 'D'
    return rows_of(g)


def gate_post(seed=101):
    """The post the gate hinges on, with a cap."""
    g = [list(r) for r in curtain(seed)]
    box(g, 2, 3, 2, 13, 't')
    box(g, 2, 2, 2, 13, 'w')
    box(g, 4, 15, 3, 12, 'd')
    box(g, 4, 15, 3, 3, 't')
    box(g, 4, 15, 12, 12, 'V')
    for y in (8, 12):
        box(g, y, y, 3, 12, 'V')
    return rows_of(g)


def sky(seed=103, stars=False):
    g = blank('b')
    for y in range(W):
        for x in range(W):
            if pick(x, y, seed) > 0.955:
                g[y][x] = 'v'
    if stars:
        for x, y in ((2, 3), (6, 8), (11, 2), (14, 9), (8, 13), (3, 12)):
            g[y][x] = 'l'
            if x + 1 < W:
                g[y][x + 1] = 'v'
    return rows_of(g)


def flag_path(seed=107, weeds=False):
    """The yard's flags, older than the cell's: joints full of moss."""
    g = [list(r) for r in flags(seed, base='D', moss=True)]
    if weeds:
        for y in range(W):
            for x in range(W):
                if pick(x, y, seed + 4) > 0.9:
                    g[y][x] = 'g'
                    if y > 0:
                        g[y - 1][x] = 'G'
    return rows_of(g)


def grass(seed=109):
    g = blank('G')
    for y in range(W):
        for x in range(W):
            h = pick(x, y, seed)
            if h > 0.74:
                g[y][x] = 'g'
            elif h > 0.62:
                g[y][x] = 'm'
    for x in range(0, W, 3):
        y = 12 - int(pick(x, 3, seed + 1) * 7)
        g[y][x] = 'g'
        if y > 0:
            g[y - 1][x] = 'g'
    return rows_of(g)


def road(seed=113):
    """The King's highway at night: pale stone, packed hard, white in the dark."""
    g = blank('D')
    for y in range(W):
        for x in range(W):
            h = pick(x, y, seed)
            if h > 0.86:
                g[y][x] = 't'
            elif h > 0.62:
                g[y][x] = 'w'
            elif h < 0.09:
                g[y][x] = 'V'
    for x in range(3, 13):
        g[7][x] = 'V' if pick(x, 7, seed + 2) > 0.5 else 'd'
        g[11][x] = 'v'
    return rows_of(g)


def hedge(seed=127):
    """The hedge at the stile: black against the road, and the road's edge."""
    g = blank('G')
    for y in range(W):
        for x in range(W):
            if pick(x, y, seed) > 0.55:
                g[y][x] = 'g'
    box(g, 0, 1, 0, 15, 'B' if 'B' in P else 'b')
    for x in range(W):
        g[2][x] = 'b' if pick(x, 2, seed + 1) > 0.4 else 'G'
    for y in range(W):
        g[y][0] = 'b'
        g[y][15] = 'b'
    return rows_of(g)


def stile(seed=131):
    """The stile over the hedge: three stone steps, which is where the pillar is
    raised and where the sentence is cut."""
    g = [list(r) for r in hedge(seed)]
    for i, (top, x0, x1) in enumerate(((9, 4, 12), (6, 6, 14), (3, 8, 15))):
        box(g, top, top, x0, x1, 't')
        box(g, top + 1, top + 2, x0, x1, 'd')
        box(g, top + 3, top + 3, x0, x1, 'V')
    return rows_of(g)


def bones(seed=137):
    """Bones in the yard: the long bones of pilgrims, stacked where they fell."""
    g = [list(r) for r in flag_path(seed)]
    for x0, y0, dx, dy, ln in ((2, 12, 1, 0, 6), (3, 10, 1, -1, 5),
                               (9, 13, -1, 0, 4), (8, 8, 1, 1, 4)):
        for i in range(ln):
            x = x0 + dx * i
            y = y0 + dy * i
            if 0 <= x < W and 0 <= y < W:
                g[y][x] = 'l'
                if y + 1 < W:
                    g[y + 1][x] = 'd'
    for x, y in ((4, 13), (12, 11), (7, 10)):
        box(g, y, y, x, x + 1, 'L')
        g[y][x + 1] = 'l'
    return rows_of(g)


def skull(seed=139):
    g = [list(r) for r in flag_path(seed)]
    box(g, 8, 12, 6, 10, 'l')
    box(g, 8, 8, 7, 9, 'L')
    box(g, 13, 13, 7, 9, 'l')
    box(g, 9, 10, 7, 7, 'k')
    box(g, 9, 10, 9, 9, 'k')
    box(g, 13, 13, 6, 10, 'd')
    return rows_of(g)


def pillar_cap(seed=149):
    """The pillar's capital: a moulded cap over a coursed shaft."""
    g = blank('d')
    box(g, 0, 0, 2, 13, 'w')
    box(g, 1, 1, 1, 14, 't')
    box(g, 2, 3, 1, 14, 'D')
    box(g, 3, 3, 1, 14, 'v')
    box(g, 4, 15, 3, 12, 'd')
    box(g, 4, 15, 3, 3, 't')
    box(g, 4, 15, 12, 12, 'V')
    box(g, 8, 8, 3, 12, 'V')
    return rows_of(g)


def pillar_shaft(seed=151, cut=False):
    g = blank('d')
    box(g, 0, 15, 3, 12, 'd')
    box(g, 0, 15, 3, 3, 't')
    box(g, 0, 15, 12, 12, 'V')
    box(g, 0, 0, 3, 12, 'v')
    box(g, 15, 15, 3, 12, 'v')
    for y in (4, 9):
        box(g, y, y, 3, 12, 'V')
    if cut:
        box(g, 3, 4, 4, 11, 'v')
        for y in range(5, 13, 2):
            for x in range(5, 11, 2):
                g[y][x] = 'w'
                g[y][x + 1] = 'l' if pick(x, y, seed) > 0.6 else 'w'
        box(g, 13, 13, 4, 11, 'v')
    return rows_of(g)


# ------------------------------------------------------------------ knife ----

def knife(seed=157):
    g = [list(r) for r in flags(seed)]
    for i in range(6):
        g[12][5 + i] = 'w'
        g[13][5 + i] = 'd'
    box(g, 12, 13, 3, 5, 'c')
    box(g, 13, 13, 3, 5, 'E')
    box(g, 12, 12, 11, 11, 'l')
    return rows_of(g)


# --------------------------------------------------------------- assemble ---

def add(tid, name, rows):
    assert len(rows) == 16 and all(len(r) == 16 for r in rows), (tid, name)
    for r in rows:
        for ch in r:
            assert ch in P, 'tile %d uses unknown colour %r' % (tid, ch)
    TILES[tid] = rows
    NAMES[tid] = name


add(1, 'flags', flags())
add(2, 'flags, cracked', flags(crack=True))
add(3, 'flags, wet', flags(wet=True))
add(4, 'wall, coursed', wall())
add(5, 'wall, dark', wall(base='V', lit='d', top='D'))
add(6, 'wall, rubble', rough())
add(7, 'vault', vault())
add(8, 'base course', base_course())

add(9, 'straw pallet', pallet())
add(10, 'ring bolt', bolt())
add(11, 'barred slot', slot())
add(12, 'tally marks', tally())
add(13, 'pot', pot())
add(14, 'chain', chain())
add(15, 'cudgel', cudgel())
add(16, 'lantern', lantern())

add(17, 'timber door, head', timber('head'))
add(18, 'timber door, leaf', timber('leaf'))
add(19, 'timber door, foot', timber('foot'))
add(20, 'timber door, head, open', timber('head', True))
add(21, 'timber door, leaf, open', timber('leaf', True))
add(22, 'timber door, foot, open', timber('foot', True))
add(23, 'iron gate, head', iron('head'))
add(24, 'iron gate, bars', iron('bars'))

add(25, 'iron gate, foot', iron('foot'))
add(26, 'iron gate, head, open', iron('head', True))
add(27, 'iron gate, bars, open', iron('bars', True))
add(28, 'iron gate, foot, open', iron('foot', True))
add(29, 'stair', stair())
add(30, 'landing', landing())
add(31, 'keep wall', keep_wall())
add(32, 'battlements', battlements())

add(33, 'keep window, dark', keep_window())
add(34, 'keep window, lit', keep_window(lit=True))
add(35, 'curtain wall', curtain())
add(36, 'gate post', gate_post())
add(37, 'sky', sky())
add(38, 'sky, stars', sky(stars=True))
add(39, 'flag path', flag_path())
add(40, 'flag path, weeds', flag_path(weeds=True))

add(41, 'grass', grass())
add(42, 'road', road())
add(43, 'hedge', hedge())
add(44, 'stile', stile())
add(45, 'bones', bones())
add(46, 'skull', skull())
add(47, 'pillar cap', pillar_cap())
add(48, 'pillar shaft', pillar_shaft())

add(49, 'pillar shaft, cut', pillar_shaft(cut=True))
add(50, 'knife', knife())


# ------------------------------------------------------------- verification ---

def read_png(path):
    data = open(path, 'rb').read()
    assert data[:8] == b'\x89PNG\r\n\x1a\n', 'not a PNG'
    pos, idat = 8, b''
    w = h = None
    while pos < len(data):
        ln = struct.unpack('>I', data[pos:pos + 4])[0]
        tag = data[pos + 4:pos + 8]
        body = data[pos + 8:pos + 8 + ln]
        pos += 12 + ln
        if tag == b'IHDR':
            w, h = struct.unpack('>II', body[:8])
        elif tag == b'IDAT':
            idat += body
        elif tag == b'IEND':
            break
    raw = zlib.decompress(idat)
    stride = w * 4
    rows = []
    prev = bytearray(stride)
    pos = 0
    for _ in range(h):
        f = raw[pos]
        pos += 1
        line = bytearray(raw[pos:pos + stride])
        pos += stride
        if f == 1:
            for i in range(4, stride):
                line[i] = (line[i] + line[i - 4]) & 255
        elif f == 2:
            for i in range(stride):
                line[i] = (line[i] + prev[i]) & 255
        elif f == 3:
            for i in range(stride):
                a = line[i - 4] if i >= 4 else 0
                line[i] = (line[i] + ((a + prev[i]) >> 1)) & 255
        elif f == 4:
            for i in range(stride):
                a = line[i - 4] if i >= 4 else 0
                b = prev[i]
                c = prev[i - 4] if i >= 4 else 0
                p = a + b - c
                pa, pb, pc = abs(p - a), abs(p - b), abs(p - c)
                line[i] = (line[i] + (a if (pa <= pb and pa <= pc) else (b if pb <= pc else c))) & 255
        rows.append(line)
        prev = line
    return w, h, rows


def diff(path, ids=None):
    w, h, img = read_png(path)
    if w != 128 or h != 112:
        print('atlas is %dx%d, expected 128x112' % (w, h))
        return False
    bad = 0
    for tid in (ids or sorted(TILES)):
        cx = ((tid - 1) % 8) * W
        cy = ((tid - 1) // 8) * W
        miss = 0
        for y, row in enumerate(TILES[tid]):
            line = img[cy + y]
            for x, ch in enumerate(row):
                r, g, b, a = line[(cx + x) * 4:(cx + x) * 4 + 4]
                want = P[ch]
                if a != 255 or (r, g, b) != (int(want[1:3], 16), int(want[3:5], 16), int(want[5:7], 16)):
                    miss += 1
                    if miss <= 2:
                        print('  tile %d (%d,%d) want %s got #%02x%02x%02x a=%d'
                              % (tid, x, y, want, r, g, b, a))
        print('tile %2d %-26s (%3d,%3d): %s'
              % (tid, NAMES[tid], cx, cy, 'EXACT' if miss == 0 else 'DIFFERS %d px' % miss))
        bad += miss
    return bad == 0


def atlas_row(n):
    legend = {k: v for k, v in P.items()}
    print('LEGEND ' + json.dumps(legend, sort_keys=True))
    out = []
    for y in range(W):
        line = ''
        for col in range(8):
            tid = n * 8 + col + 1
            line += TILES[tid][y] if tid in TILES else ' ' * W
        out.append(line)
    print('ROWS ' + json.dumps(out))


def show(tid):
    for row in TILES[tid]:
        print(row)


def build():
    """Draw the sheet through Pivxel's own MCP server, then diff it against the
    spec. Nothing is written unless every tile comes out exact."""
    import importlib.util
    spec = importlib.util.spec_from_file_location('build_sheets',
                                                  os.path.join(HERE, 'build-sheets.py'))
    build_sheets = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(build_sheets)
    binary = os.path.join(os.path.dirname(os.path.dirname(ROOT)), 'target', 'release', 'pivxel')
    if not os.path.exists(binary):
        print('no pivxel at ' + binary)
        return 2
    client = build_sheets.Client(binary)
    client.hello()
    out = os.path.join(ROOT, 'assets', 'tiles_castle.png')
    try:
        client.call('create_canvas', {'width': 128, 'height': 112, 'bg_color': 'transparent'})
        for n in range(7):
            print('LEGEND ' + json.dumps(P, sort_keys=True))
            rows = []
            for y in range(W):
                line = ''
                for col in range(8):
                    tid = n * 8 + col + 1
                    line += TILES[tid][y] if tid in TILES else ' ' * W
                rows.append(line)
            client.call('draw_map', {'rows': rows, 'legend': P, 'x': 0, 'y': n * W})
        client.call('export_png', {'path': out, 'scale': 1})
    finally:
        client.close()
    ok = diff(out)
    print('ATLAS %s' % ('EXACT' if ok else 'DIFFERS'))
    return 0 if ok else 1


if __name__ == '__main__':
    cmd = sys.argv[1] if len(sys.argv) > 1 else 'verify'
    if cmd == 'build':
        sys.exit(build())
    elif cmd == 'verify':
        ok = diff(sys.argv[2])
        print('ATLAS %s' % ('EXACT' if ok else 'DIFFERS'))
        sys.exit(0 if ok else 1)
    elif cmd == 'row':
        atlas_row(int(sys.argv[2]))
    elif cmd == 'show':
        show(int(sys.argv[2]))
    else:
        print(__doc__)
        sys.exit(2)
