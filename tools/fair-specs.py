#!/usr/bin/env python3
"""Vanity Fair's own atlas: the fair is cloth and timber, not brick and slate.

    python3 tools/fair-specs.py build          # write assets/tiles_fair.png
    python3 tools/fair-specs.py verify <png>   # diff every tile against the spec
    python3 tools/fair-specs.py row <n>        # one atlas row as draw_map JSON
    python3 tools/fair-specs.py show <id>      # one tile as ASCII

The field atlas is a green country and the town kit on it is a Victorian terrace:
brick, slate, sash. Bunyan's fair is the opposite thing -- "a fair kept all the
year long", put up out of poles and canvas by men selling titles and souls. So
it gets its own sheet and its own namespace, and nothing in it can be mistaken
for the city the dreamer came out of: no masonry above the plinth, no roof, no
window; awnings on poles, boards over the rows, bunting, straw underfoot.

Ids follow the atlas addressing the game uses (col = (id-1) % 8, row =
(id-1) // 8), so the sheet is 128 x 80 and ids run 1..40.
"""
import json
import os
import struct
import sys
import zlib

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)

# --------------------------------------------------------------- palette ----

# The fair's colours. Canvas and paint against the city's brick and slate: cream,
# oxblood, ochre and baize, with timber and straw for what holds it up and what
# is trampled into the ground.
P = {
    'k': '#0d0b0f',  # ink
    'b': '#171a26',  # night, and the dark under a counter
    'v': '#6b6f7a',  # sky smoke
    'V': '#4a4e58',  # sky smoke, low
    'x': '#e3d9bd',  # canvas
    'X': '#bdb18f',  # canvas, in shade
    'r': '#a3262b',  # oxblood
    'R': '#5e1418',  # oxblood, deep
    'f': '#b8862a',  # brass, ochre paint
    'y': '#f0cf6a',  # lamplight
    'g': '#2f5d3a',  # baize
    'G': '#1d3b25',  # baize, deep
    'e': '#6b4a2c',  # timber
    'E': '#45301d',  # timber, dark
    'c': '#94703f',  # timber, lit
    'n': '#b99a56',  # straw
    'N': '#8a7135',  # straw, trodden
    'm': '#3a2d22',  # mud
    'M': '#241c14',  # mud, wet
    'd': '#454b5c',  # stone
    't': '#6b7285',  # pewter
    'w': '#9aa3b3',  # pewter, lit
    'l': '#c4b9a3',  # bone linen
    'o': '#4a4d55',  # sett
    'O': '#62666f',  # sett, lit
    'p': '#34373d',  # sett, joint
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


# ----------------------------------------------------------------- ground ---

def cobbles(seed=71, straw=False):
    """Loose setts, four courses to the tile, joints staggered: the fair is laid
    on a market square, and a market square is not a made road."""
    g = blank('o')
    for y in range(W):
        course = y // 4
        joint = (y % 4) == 3
        for x in range(W):
            stagger = 0 if course % 2 == 0 else 2
            if joint or (x + stagger) % 4 == 0:
                g[y][x] = 'p'
            elif y % 4 == 0:
                g[y][x] = 'O'
    for y in range(W):
        for x in range(W):
            if pick(x, y, seed) > 0.985:
                g[y][x] = 'p'
    if straw:
        for y in range(W):
            for x in range(W):
                if pick(x, y, seed + 5) > 0.9:
                    nxt = 'n' if pick(x, y, seed + 9) > 0.35 else 'N'
                    g[y][x] = nxt
                    if x < W - 1 and pick(x, y, seed + 11) > 0.55:
                        g[y][x + 1] = nxt
    return rows_of(g)


def mud(seed=73, wet=False):
    g = blank('m')
    for y in range(W):
        for x in range(W):
            h = pick(x, y, seed)
            if h > 0.93:
                g[y][x] = 'M'
            elif h > 0.87:
                g[y][x] = 'E'
    # cart ruts, two of them, wandering the way a rut does
    for x in range(W):
        for band in (4, 11):
            y = band + (1 if pick(x, 0, seed + 3) > 0.7 else 0)
            g[y][x] = 'M'
            if y + 1 < W:
                g[y + 1][x] = 'M' if pick(x, 1, seed + 4) > 0.6 else 'm'
    if wet:
        box(g, 2, 6, 4, 10, 'b')
        for y in range(3, 6):
            for x in range(5, 10):
                if pick(x, y, seed + 2) > 0.5:
                    g[y][x] = 'V'
    return rows_of(g)


def straw(seed=79):
    """Loose straw trodden into muck, which is what the ground under a stall
    looks like by the afternoon."""
    g = blank('m')
    for y in range(W):
        for x in range(W):
            h = pick(x, y, seed)
            if h > 0.62:
                g[y][x] = 'n'
            elif h > 0.5:
                g[y][x] = 'N'
            elif h > 0.22:
                g[y][x] = 'M'
    for y in range(W):
        for x in range(W):
            if g[y][x] == 'n' and x < W - 1 and pick(x, y, seed + 6) > 0.5:
                g[y][x + 1] = 'n'
    return rows_of(g)


def verge(seed=83):
    """Dry grass at the edge of the square, worn through to mud where the crowd
    has stood."""
    g = blank('G')
    for y in range(W):
        for x in range(W):
            h = pick(x, y, seed)
            if h > 0.8:
                g[y][x] = 'g'
            elif h > 0.62:
                g[y][x] = 'n'
            elif h > 0.5:
                g[y][x] = 'm'
            elif h > 0.3:
                g[y][x] = 'E'
    return rows_of(g)


# ------------------------------------------------------------- the canvas ---

# One stripe layout for every awning: four-pixel panels of the cloth colour on
# cream. Only the cloth colour changes, so five rows of booths do not read as
# five different fairs -- they read as one fair with different bolts of cloth,
# which is what a fair is.
def awning(cotton='r', shade='R'):
    g = blank('x')
    for y in range(W):
        for x in range(W):
            if x % 8 < 4:
                g[y][x] = cotton
            elif x % 8 == 4:
                g[y][x] = shade
        if y == 0:
            for x in range(W):
                g[y][x] = shade if x % 8 < 4 else 'X'
    return rows_of(g)


def valance(cotton='r', shade='R'):
    """The scalloped hem of an awning, with the dark of the booth showing through
    the cut-outs. A straight hem read as a wall; the scallop is what says cloth."""
    g = blank('x')
    for y in range(W):
        for x in range(W):
            if x % 8 < 4:
                g[y][x] = cotton
            elif x % 8 == 4:
                g[y][x] = shade
    for x in range(W):
        d = 15 - (x % 8)
        cut = 5 if d in (0, 7) else (3 if d in (1, 6) else (1 if d in (2, 5) else 0))
        for y in range(W - cut, W):
            g[y][x] = 'b'
        if cut:
            g[W - cut - 1][x] = shade
    return rows_of(g)


def pole(lantern=False):
    """A post through the canvas: four pixels of timber where the booths meet."""
    g = [list(r) for r in awning()]
    for y in range(W):
        g[y][6] = 'E'
        g[y][7] = 'e'
        g[y][8] = 'c'
        g[y][9] = 'E'
    if lantern:
        box(g, 5, 6, 5, 10, 'k')
        box(g, 7, 9, 5, 10, 'f')
        box(g, 8, 8, 6, 9, 'y')
        box(g, 10, 10, 6, 9, 'k')
        box(g, 4, 4, 7, 8, 'E')
    return rows_of(g)


# --------------------------------------------------------------- booths ----

def counter(cloth=None):
    """The front of a booth: planks, a top rail, and a dark well under it. A cloth
    over the front is how the draper and the vintner differ."""
    g = blank('e')
    for y in range(W):
        for x in range(W):
            if y == 0:
                g[y][x] = 'c'
            elif y in (1, 5, 9, 13):
                g[y][x] = 'E'
            elif y == 14:
                g[y][x] = 'b'
            elif pick(x, y, 91) > 0.9:
                g[y][x] = 'c'
    if cloth:
        box(g, 2, 12, 0, W - 1, cloth)
        for x in range(W):
            if x % 5 == 0:
                box(g, 2, 12, x, x, 'R' if cloth == 'r' else 'G' if cloth == 'g' else 'f')
    for x in range(W):
        if pick(x, 3, 93) > 0.8:
            g[1][x] = 'c'
    return rows_of(g)


def board(painted=False):
    """A painted board over a row of booths. Painted lettering is suggested, not
    spelled: two rows of marks read as writing at 2x and cannot be misread as
    words at 1x."""
    g = blank('b')
    box(g, 1, 2, 1, 14, 'E')
    box(g, 3, 13, 1, 14, 'x')
    box(g, 13, 13, 1, 14, 'X')
    for y in range(1, 14):
        g[y][0] = 'E'
        g[y][15] = 'E'
    box(g, 14, 14, 0, 15, 'E')
    g[2][3] = 'f'
    g[2][12] = 'f'
    if painted:
        for x in range(3, 13):
            if x % 2 == 0:
                g[6][x] = 'k'
                g[9][x] = 'k' if x % 4 == 0 else 'E'
        box(g, 7, 7, 3, 12, 'X')
    else:
        box(g, 6, 6, 3, 12, 'X')
        box(g, 9, 9, 3, 12, 'X')
    return rows_of(g)


def bunting():
    """A line of pennants across the sky between two booths. No other tile in the
    game can do this, which is most of why the fair looks like a fair."""
    g = blank('v')
    for y in range(W):
        for x in range(W):
            if pick(x, y, 95) > 0.9:
                g[y][x] = 'V'
    for x in range(W):
        sag = (x % 8) * (8 - (x % 8)) // 6
        y = 3 + sag
        if 0 <= y < W:
            g[y][x] = 'E'
    for x in range(1, W, 3):
        sag = (x % 8) * (8 - (x % 8)) // 6
        y = 4 + sag
        ch = 'r' if (x // 3) % 3 == 0 else ('f' if (x // 3) % 3 == 1 else 'g')
        for i in range(3):
            if y + i < W:
                g[y + i][x] = ch
                if x + 1 < W:
                    g[y + i][x + 1] = ch
    return rows_of(g)


def wares():
    """Bolts and pots hung on a rail: the near side of the fair, which is where the
    player's eye rests. A rail of coloured goods is the fair's own wallpaper."""
    g = blank('E')
    for y in range(W):
        for x in range(W):
            if pick(x, y, 97) > 0.92:
                g[y][x] = 'e'
    box(g, 2, 2, 0, 15, 'c')
    box(g, 3, 3, 0, 15, 'E')
    for i, ch in enumerate('rfgyl'):
        x0 = 1 + i * 3
        box(g, 4, 11 if i % 2 == 0 else 9, x0, x0 + 2, ch)
        box(g, 12 if i % 2 == 0 else 10, 12 if i % 2 == 0 else 10, x0, x0 + 2, 'E')
    return rows_of(g)


def crate():
    g = [list(r) for r in cobbles(99, straw=True)]
    box(g, 5, 14, 2, 13, 'e')
    box(g, 5, 5, 2, 13, 'c')
    for y in (8, 11, 14):
        box(g, y, y, 2, 13, 'E')
    box(g, 5, 14, 2, 2, 'E')
    box(g, 5, 14, 13, 13, 'E')
    box(g, 9, 10, 7, 8, 'c')
    return rows_of(g)


def barrel():
    g = [list(r) for r in cobbles(101, straw=True)]
    for y in range(3, 15):
        half = 5 if y in (3, 14) else 6
        box(g, y, y, 8 - half, 7 + half, 'e')
        g[y][8 - half] = 'E'
        g[y][7 + half] = 'E'
    for y in (5, 8, 11):
        box(g, y, y, 2, 13, 'E')
    box(g, 3, 3, 5, 10, 'c')
    for x in range(6, 10):
        g[9][x] = 'c'
    return rows_of(g)


# ------------------------------------------------- the great one's scaffold ---

def beam():
    g = blank('b')
    box(g, 4, 10, 0, 15, 'e')
    box(g, 4, 4, 0, 15, 'c')
    box(g, 10, 10, 0, 15, 'E')
    for x in (2, 13):
        box(g, 5, 9, x, x, 'E')
        g[7][x] = 'c'
    return rows_of(g)


def scaffold_post():
    g = blank('b')
    box(g, 0, 15, 6, 9, 'e')
    box(g, 0, 15, 6, 6, 'E')
    box(g, 0, 15, 9, 9, 'c')
    for y in (3, 11):
        box(g, y, y, 6, 9, 'E')
    return rows_of(g)


def hall_wall(window=False):
    """The great one's booth is the one permanent-looking thing in the fair: a
    gallery of painted boards. Still timber, still a booth -- it is painted baize,
    not ashlar."""
    g = blank('g')
    for y in range(W):
        for x in range(W):
            if x % 6 == 5:
                g[y][x] = 'G'
            elif y % 8 == 7:
                g[y][x] = 'G'
            elif pick(x, y, 103) > 0.94:
                g[y][x] = 'G'
    if window:
        box(g, 3, 12, 3, 12, 'k')
        box(g, 4, 11, 4, 11, 'y')
        box(g, 4, 11, 7, 8, 'f')
        box(g, 7, 8, 4, 11, 'f')
    else:
        box(g, 6, 6, 2, 13, 'f')
    return rows_of(g)


def cornice():
    g = blank('g')
    box(g, 0, 1, 0, 15, 'b')
    box(g, 2, 3, 0, 15, 'f')
    box(g, 4, 5, 0, 15, 'y')
    box(g, 6, 7, 0, 15, 'f')
    box(g, 8, 8, 0, 15, 'G')
    for x in range(0, W, 4):
        box(g, 9, 12, x, x + 1, 'E')
    box(g, 13, 15, 0, 15, 'g')
    return rows_of(g)


def plinth():
    """A course of setts under the scaffold, so the booth stands on something."""
    g = blank('d')
    for y in range(W):
        for x in range(W):
            if y % 5 == 4:
                g[y][x] = 'p'
            elif (x + (0 if (y // 5) % 2 == 0 else 3)) % 6 == 5:
                g[y][x] = 't'
            elif y % 5 == 0:
                g[y][x] = 'w'
    return rows_of(g)


def rail():
    """A hurdle pen: the fair keeps animals, and Bunyan names apes among the
    sights. Two rails and a stake, over the square."""
    g = [list(r) for r in cobbles(107, straw=True)]
    box(g, 6, 7, 0, 15, 'e')
    box(g, 6, 6, 0, 15, 'c')
    box(g, 11, 12, 0, 15, 'e')
    box(g, 11, 11, 0, 15, 'c')
    for x in (2, 13):
        box(g, 4, 15, x, x + 1, 'E')
        g[4][x] = 'c'
    return rows_of(g)


def straw_pile():
    g = [list(r) for r in cobbles(109, straw=True)]
    for y in range(W):
        for x in range(W):
            up = 15 - y
            if up < 11 and abs(x - 7.5) < (11 - up) * 0.8 + 1:
                g[y][x] = 'n' if pick(x, y, 111) > 0.35 else 'N'
    box(g, 15, 15, 0, 15, 'M')
    return rows_of(g)


# ------------------------------------------------------------------ sky -----

def sky(seed=113):
    g = blank('v')
    for y in range(W):
        for x in range(W):
            h = pick(x, y, seed)
            if h > 0.965:
                g[y][x] = 'V'
            elif y < 2:
                g[y][x] = 'V'
    return rows_of(g)


def far_tents(peak=True, cotton='x'):
    """The far side of the fair, seen over the near awnings: a ridge of canvas
    against the smoke. The ridge is what makes the square read as a square."""
    g = blank('v')
    for y in range(W):
        for x in range(W):
            if pick(x, y, 115) > 0.96:
                g[y][x] = 'V'
    top = 2 if peak else 7
    for y in range(top, W):
        for x in range(W):
            g[y][x] = cotton if (x // 5) % 2 == 0 else ('X' if cotton == 'x' else cotton)
    for x in range(W):
        if peak:
            edge = top + abs(x - 7) // 3
        else:
            edge = top
        for y in range(top - 1, min(edge, W)):
            g[y][x] = 'X'
        if edge < W:
            g[edge][x] = 'R' if cotton == 'x' else 'x'
    return rows_of(g)


def booth_inside():
    """The dark under an awning: the booth's back wall with a shelf of goods on it.
    A flat black rectangle under a striped awning reads as a hole in the screen,
    so the goods stay just legible."""
    g = blank('b')
    for y in range(W):
        for x in range(W):
            if pick(x, y, 117) > 0.9:
                g[y][x] = 'V'
    box(g, 9, 9, 1, 14, 'E')
    for x in range(2, 14, 3):
        box(g, 6, 8, x, x + 1, 'R' if x % 2 else 'G')
        g[5][x] = 'f'
    box(g, 15, 15, 0, 15, 'M')
    return rows_of(g)


def canvas_night():
    """The backs of the near stalls: canvas in shadow, rope and a fold. This is
    what the frame ends on at the bottom of the screen, and it must not be slate."""
    g = blank('X')
    for y in range(W):
        for x in range(W):
            fold = (x * 5 + (y // 4) * 3) % 11
            if fold == 0:
                g[y][x] = 'v'
            elif fold == 1:
                g[y][x] = 'V'
            elif pick(x, y, 119) > 0.965:
                g[y][x] = 'V'
    box(g, 2, 3, 0, 15, 'E')
    box(g, 3, 3, 0, 15, 'v')
    return rows_of(g)


# --------------------------------------------------------------- assemble ---

def add(tid, name, rows):
    assert len(rows) == 16 and all(len(r) == 16 for r in rows), (tid, name)
    for r in rows:
        for ch in r:
            assert ch in P, 'tile %d uses unknown colour %r' % (tid, ch)
    TILES[tid] = rows
    NAMES[tid] = name


add(1, 'mud', mud())
add(2, 'mud, standing water', mud(wet=True))
add(3, 'setts', cobbles())
add(4, 'setts, straw', cobbles(straw=True))
add(5, 'straw and muck', straw())
add(6, 'worn verge', verge())

add(9, 'awning, oxblood', awning('r', 'R'))
add(10, 'awning, ochre', awning('f', 'E'))
add(11, 'awning, baize', awning('g', 'G'))
add(12, 'valance, oxblood', valance('r', 'R'))
add(13, 'valance, ochre', valance('f', 'E'))
add(14, 'valance, baize', valance('g', 'G'))
add(15, 'pole', pole())
add(16, 'pole and lantern', pole(lantern=True))

add(17, 'counter', counter())
add(18, 'counter, cloth', counter('r'))
add(19, 'board', board())
add(20, 'board, painted', board(painted=True))
add(21, 'bunting', bunting())
add(22, 'wares on a rail', wares())
add(23, 'crate', crate())
add(24, 'barrel', barrel())

add(25, 'scaffold beam', beam())
add(26, 'scaffold post', scaffold_post())
add(27, 'hall boards', hall_wall())
add(28, 'hall, lit', hall_wall(window=True))
add(29, 'hall cornice', cornice())
add(30, 'plinth', plinth())
add(31, 'hurdle pen', rail())
add(32, 'straw heap', straw_pile())

add(33, 'sky', sky())
add(34, 'far tents', far_tents(True))
add(35, 'far tents, low', far_tents(False))
add(36, 'far tents, oxblood', far_tents(True, 'r'))
add(37, 'booth, inside', booth_inside())
add(38, 'canvas, night', canvas_night())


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
    if w != 128 or h != 80:
        print('atlas is %dx%d, expected 128x80' % (w, h))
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
        print('tile %2d %-20s (%3d,%3d): %s'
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
    # build-sheets.py is hyphenated, so it loads by path rather than by import.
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
    out = os.path.join(ROOT, 'assets', 'tiles_fair.png')
    try:
        client.call('create_canvas', {'width': 128, 'height': 80, 'bg_color': 'transparent'})
        for n in range(5):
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
