#!/usr/bin/env python3
"""Cut-scene plates: the pictures behind Doubting Castle's long pages.

    python3 tools/scene-specs.py list                 # every plate, with its size
    python3 tools/scene-specs.py rows <name>          # draw_map JSON for one plate
    python3 tools/scene-specs.py show <name>          # coarse ASCII proof of the frame
    python3 tools/scene-specs.py verify <png> <name>  # pixel-diff an export

A plate is 240x135, drawn at 2x to fill the 480x270 frame, so it shares the
castle's pixel density exactly. Nothing in a plate is new art: the figures are
the game's own cells, taken from art-specs and creature-specs and composited over
a room built here. That is the point -- a plate has to look like the level it
belongs to, and a redrawn Christian would not.

A plate may be a strip of frames (`frames`): the cell width travels with the
image, the way the creature strips already do.
"""
import importlib.util
import math
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)

sys.path.insert(0, HERE)
import check_art


def _load(name):
    path = os.path.join(HERE, name + '.py')
    spec = importlib.util.spec_from_file_location(name.replace('-', '_'), path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


ART = _load('art-specs')
CR = _load('creature-specs')

W, H = 240, 135

# The castle's own palette, so a plate's stone is the stone under the player's
# feet, plus the master colours the figures are drawn in. `Plate.rows` assigns
# the letters; nothing here has to be kept in step by hand.
BASE = [
    '#0d0b0f', '#171a26', '#242b3a', '#343c4e', '#454e60', '#5b6579', '#6f7a8e',
    '#8d97a8', '#c4b9a3', '#e3d9bd', '#6b4a2c', '#45301d', '#94703f', '#f0cf6a',
    '#b8862a', '#b99a56', '#8a7135', '#e8e6df', '#efe3c8', '#7d4f31', '#c08a5e',
    '#3a2318', '#a3262b', '#5e1418', '#6e4f14', '#24405f', '#5d86a8', '#a9c3cf',
    '#101c2e', '#ffffff', '#2f4a24', '#7d9c3f',
]

# The letters a draw_map legend can use, in the order colours are assigned.
SYMBOLS = ('k b v V d D t w l L e E c y Y n N s S f r m g G q Q u U j J i I o O p P '
           'h H z Z x X a A').split()
SYMBOLS += list('0123456789BCFKMNRTVW')

INK = '#0d0b0f'
NIGHT = '#171a26'
STONE = ('#343c4e', '#454e60', '#5b6579')
BONE = '#c4b9a3'
CURTAIN_RED = '#5e1418'


# The colours a plate may contain: the castle's own stone, iron, timber and
# lamplight, plus the master palette the figures are drawn in. Shading snaps to
# this list rather than inventing a shade, so a plate is index-identical with the
# rest of the art and never grows a thirty-third colour.
ALLOWED = list(dict.fromkeys(BASE + [
    '#242b3a', '#343c4e', '#454e60', '#5b6579', '#6f7a8e', '#8d97a8',
    '#b99a56', '#8a7135', '#e3d9bd', '#2f5d3a', '#1d3b25', '#3a2d22',
]))


def _rgb(h):
    h = h.lstrip('#')
    return int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16)


def hx(h, f=1.0):
    """A palette colour scaled toward black, snapped back to the palette.

    Shading a wall row by row used to mint a new colour every course; the frame
    is drawn through a fixed legend, so a shade is only usable if the palette
    already holds it. Nearest neighbour in plain RGB is enough at these values.
    """
    r, g, b = _rgb(h)
    r, g, b = r * f, g * f, b * f
    best = ALLOWED[0]
    bd = 1e9
    for c in ALLOWED:
        cr, cg, cb = _rgb(c)
        d = (r - cr) ** 2 + (g - cg) ** 2 + (b - cb) ** 2
        if d < bd:
            bd = d
            best = c
    return best


class Plate:
    def __init__(self, w=W, h=H, bg=None):
        self.w = w
        self.h = h
        self.g = [[bg] * w for _ in range(h)]
        # Where a body or a prop was stamped, kept apart from the paint: the
        # machine that draws these has no eyes, and "did the giant land inside
        # the frame, at the right size" is a question an occupancy map answers
        # and a luminance proof does not.
        self.stage = [[0] * w for _ in range(h)]

    # ------------------------------------------------------------ drawing ----

    def put(self, x, y, c):
        x = int(x); y = int(y)
        if c and 0 <= x < self.w and 0 <= y < self.h:
            self.g[y][x] = c

    def get(self, x, y):
        if 0 <= int(x) < self.w and 0 <= int(y) < self.h:
            return self.g[int(y)][int(x)]
        return None

    def rect(self, x0, y0, x1, y1, c):
        for y in range(int(y0), int(y1) + 1):
            for x in range(int(x0), int(x1) + 1):
                self.put(x, y, c)

    def body(self, x0, y0, x1, y1, c):
        """A painted span that counts as a body rather than as scenery.

        The figures come out of the sheets through `fig` and `creature`, which
        mark the occupancy map; a figure drawn here -- the giant's wife is on
        plates only -- has to mark it too, or the proof cannot say where she
        landed and the lints cannot ask what was painted over her.
        """
        for y in range(int(y0), int(y1) + 1):
            for x in range(int(x0), int(x1) + 1):
                self.put(x, y, c)
                if 0 <= x < self.w and 0 <= y < self.h:
                    self.stage[y][x] += 1

    def blob(self, cx, cy, rx, ry, c):
        for y in range(int(cy - ry), int(cy + ry) + 1):
            for x in range(int(cx - rx), int(cx + rx) + 1):
                if ((x - cx) / float(rx)) ** 2 + ((y - cy) / float(ry)) ** 2 <= 1:
                    self.put(x, y, c)

    def ring(self, cx, cy, r, c, thick=1.0):
        for y in range(int(cy - r - 1), int(cy + r) + 2):
            for x in range(int(cx - r - 1), int(cx + r) + 2):
                d = math.hypot(x - cx, y - cy)
                if r - thick < d <= r:
                    self.put(x, y, c)

    def line(self, x0, y0, x1, y1, c):
        n = int(max(abs(x1 - x0), abs(y1 - y0))) + 1
        for i in range(n + 1):
            t = i / float(max(1, n))
            self.put(round(x0 + (x1 - x0) * t), round(y0 + (y1 - y0) * t), c)

    def dither(self, x0, y0, x1, y1, c, step=2, phase=0):
        for y in range(int(y0), int(y1) + 1):
            for x in range(int(x0), int(x1) + 1):
                if (x + y + phase) % step == 0:
                    self.put(x, y, c)

    @staticmethod
    def _hash(x, y, seed):
        h = (x * 73856093) ^ (y * 19349663) ^ (seed * 83492791)
        h &= 0xffffffff
        h = (h * 2654435761) & 0xffffffff
        return ((h >> 9) & 0x3fff) / 16383.0

    def grain(self, x0, y0, x1, y1, shades, seed=1, heavy=0.30):
        """Speckle a field with a few shades by hashed noise, so stone has
        weathering in it and a wall is not a flat fill."""
        for y in range(int(y0), int(y1) + 1):
            for x in range(int(x0), int(x1) + 1):
                p = self._hash(x, y, seed)
                if p < heavy * 0.55:
                    self.put(x, y, shades[0])
                elif p > 1.0 - heavy:
                    self.put(x, y, shades[-1])

    def stone(self, x0, y0, x1, y1, bh=6, bw=10, seed=3, shades=STONE):
        """Coursed ashlar: staggered joints, an ink seam, weathered faces. Every
        wall in the castle is this, so a plate's cell is the level's cell."""
        self.rect(x0, y0, x1, y1, shades[1] if len(shades) > 1 else shades[0])
        for row, y in enumerate(range(int(y0), int(y1) + 1, bh)):
            off = (bw // 2) if row % 2 else 0
            base = shades[1] if len(shades) > 1 else shades[0]
            self.rect(x0, y, x1, y + bh - 1, base)
            for x in range(int(x0) - off, int(x1) + 1, bw):
                for yy in range(y, min(y + bh, int(y1) + 1)):
                    self.put(x, yy, INK)
                if y + bh <= int(y1):
                    for xx in range(x, min(x + bw, int(x1) + 1)):
                        self.put(xx, y + bh - 1, INK if (xx + y) % 3 else shades[0])
        self.grain(x0, y0, x1, y1, shades, seed, 0.22)

    def flags(self, y0, y1, x0=0, x1=None, seed=7, bw=16, bh=6):
        """The floor: flags laid in courses, darker toward the camera."""
        x1 = self.w - 1 if x1 is None else x1
        rows = max(1, int((y1 - y0) // bh) + 1)
        for i, y in enumerate(range(int(y0), int(y1) + 1, bh)):
            f = 0.62 + 0.38 * (i + 1) / rows
            base = hx('#343c4e', f)
            lo = hx('#242b3a', f)
            self.rect(x0, y, x1, min(y + bh - 1, int(y1)), base)
            off = (bw // 2) if i % 2 else 0
            for x in range(int(x0) - off, int(x1) + 1, bw):
                for yy in range(y, min(y + bh, int(y1) + 1)):
                    self.put(x, yy, lo)
            self.grain(x0, y, x1, min(y + bh - 1, int(y1)), (lo, base, hx(base, 1.12)), seed + i, 0.18)

    def glow(self, cx, cy, r, color, core=None, rings=4):
        """Dithered lamplight: flat steps, never a gradient, so it reads as pixels."""
        for i in range(rings, 0, -1):
            rr = r * i / float(rings)
            c = core if (i == 1 and core) else color
            step = 2 + i
            for y in range(int(cy - rr), int(cy + rr) + 1):
                for x in range(int(cx - rr), int(cx + rr) + 1):
                    if math.hypot(x - cx, y - cy) <= rr and (x + y + i) % step == 0:
                        self.put(x, y, c)

    # ------------------------------------------------------------- bodies ----

    def fig(self, name, cell, x, y, scale=1, flip=False, cut=None, tint=1.0,
            silhouette=None, rot=0):
        """One cell of a figure sheet, put on the plate.

        `cut` hides the part of the body below a line, which is how a man kneels
        behind a pallet or a body lies behind the floor's edge without a new cell
        being drawn for it: the floor is painted over his legs.
        """
        fig = ART.FIGURES[name]
        rows = fig['cells'][cell]
        legend = fig['legend']
        h = len(rows)
        w = len(rows[0])
        for sy in range(h):
            for sx in range(w):
                ch = rows[sy][sx]
                if ch == '.':
                    continue
                c = legend.get(ch)
                if not c:
                    continue
                if silhouette:
                    c = silhouette
                elif tint != 1.0:
                    c = hx(c, tint)
                gx = sx if not flip else w - 1 - sx
                for dy in range(scale):
                    for dx in range(scale):
                        if rot == 90:
                            # Lying down: the body's long axis runs across the floor.
                            px = x + (h - 1 - sy) * scale + dx
                            py = y + gx * scale + dy
                        else:
                            px = x + gx * scale + dx
                            py = y + sy * scale + dy
                        if cut is not None and py >= cut:
                            continue
                        self.put(px, py, c)
                        if 0 <= px < self.w and 0 <= py < self.h:
                            self.stage[py][px] += 1

    def creature(self, name, frame, x, y, scale=1, flip=False, tint=1.0, cut=None,
                 silhouette=None):
        """One frame of a creature strip: the giant, a cudgel, the knife."""
        spec = CR.CREATURES[name]
        cells = spec['frames']
        f = cells[frame % len(cells)]
        legend = CR.P
        cw = spec['cellw']
        for sy in range(len(f)):
            for sx in range(cw):
                ch = f[sy][sx]
                if ch == '.':
                    continue
                c = legend.get(ch)
                if not c:
                    continue
                if silhouette:
                    c = silhouette
                elif tint != 1.0:
                    c = hx(c, tint)
                for dy in range(scale):
                    for dx in range(scale):
                        px = x + (sx if not flip else cw - 1 - sx) * scale + dx
                        py = y + sy * scale + dy
                        if cut is not None and py >= cut:
                            continue
                        self.put(px, py, c)
                        if 0 <= px < self.w and 0 <= py < self.h:
                            self.stage[py][px] += 1

    # ------------------------------------------------------------- export ----

    def rows(self):
        used = {}
        order = list(BASE)
        for y in range(self.h):
            for x in range(self.w):
                c = self.g[y][x]
                if c and c not in used and c not in order:
                    order.append(c)
        for c in order:
            if c not in used:
                used[c] = SYMBOLS[len(used)]
        out = []
        for y in range(self.h):
            out.append(''.join(used[c] if c else '.' for c in self.g[y]))
        legend = {v: k for k, v in used.items()}
        return legend, out


# ---------------------------------------------------------------- staging ----

def slot(p, x, y, w=14, h=10, light='#8d97a8'):
    """The barred slot: the cell's only clock. Three bars and one grey bar of sky."""
    p.rect(x - 2, y - 2, x + w + 1, y + h + 1, '#0d0b0f')
    p.rect(x, y, x + w - 1, y + h - 1, light)
    p.grain(x, y, x + w - 1, y + h - 1, ('#6f7a8e', light, '#e8e6df'), 11, 0.30)
    for bx in range(x + 3, x + w - 2, 4):
        p.rect(bx, y, bx, y + h - 1, INK)


def pallet(p, x, y, w=44):
    """The straw pallet: a dark shelf of straw with an ink edge, and the pot."""
    p.rect(x, y, x + w, y + 7, '#8a7135')
    p.rect(x, y, x + w, y + 1, '#b99a56')
    p.grain(x, y + 1, x + w, y + 7, ('#8a7135', '#b99a56', '#6b4a2c'), 5, 0.35)
    p.rect(x, y + 8, x + w, y + 8, '#45301d')


def pot(p, x, y):
    p.blob(x + 4, y + 4, 4, 4, '#5b6579')
    p.rect(x + 1, y, x + 7, y + 1, '#343c4e')
    p.rect(x + 2, y + 2, x + 3, y + 3, '#8d97a8')
    p.rect(x, y + 8, x + 9, y + 8, '#0d0b0f')


def bars(p, x0, y0, x1, y1, step=8):
    """A barred grate in the foreground: the silhouette everything is seen through."""
    for x in range(x0, x1 + 1, step):
        p.rect(x, y0, x + 2, y1, INK)
    p.rect(x0 - 2, y0 - 3, x1 + 4, y0 - 1, INK)
    p.rect(x0 - 2, y1 + 1, x1 + 4, y1 + 3, INK)


def lamp(p, x, y):
    """The undercroft lantern on its hook."""
    p.rect(x, y - 6, x, y - 1, '#5b6579')
    p.rect(x - 4, y, x + 4, y + 7, '#45301d')
    p.rect(x - 3, y + 1, x + 3, y + 6, '#f0cf6a')
    p.rect(x - 2, y + 2, x + 2, y + 5, '#e8e6df')
    p.glow(x, y + 4, 26, '#b8862a', '#f0cf6a', 3)


def stairs(p, x, y, steps=6, w=40, rise=5):
    for i in range(steps):
        p.rect(x + i * 2, y - i * rise, x + w + i * 2, y - i * rise + rise - 1, hx('#454e60', 0.8 + 0.05 * i))
        p.rect(x + i * 2, y - i * rise + rise - 1, x + w + i * 2, y - i * rise + rise - 1, INK)


def bone_heap(p, x, y, w=48, h=22):
    """The yard's stack of pilgrims: rib-cages, long bones, three skulls."""
    p.blob(x + w // 2, y + h // 2, w // 2, h // 2, '#8a7135')
    for i in range(w // 4):
        bx = x + int(Plate._hash(i, 3, 9) * w)
        by = y + int(Plate._hash(i, 7, 4) * h)
        p.line(bx, by, bx + 6, by - 2, BONE)
        p.put(bx + 7, by - 2, '#e3d9bd')
    for i, sx in enumerate((x + 6, x + w // 2, x + w - 12)):
        cy = y + h - 6 - (i % 2) * 3
        p.blob(sx + 3, cy, 4, 3, BONE)
        p.rect(sx + 1, cy + 1, sx + 2, cy + 2, INK)
        p.rect(sx + 5, cy + 1, sx + 6, cy + 2, INK)
        p.rect(sx + 2, cy - 2, sx + 5, cy - 1, '#e3d9bd')


def bed(p, x, y, w=92, h=34):
    """The keep's bed, the back of it only: the two posts from the canopy down,
    the canopy cloth, the curtains at the head, and the dark headboard.

    What lies on the bed is drawn afterwards -- `diffidence` and the giant go in
    front of this, and `cover` goes in front of them -- because a bed rail painted
    over a woman's chest is a rail she is behind, and nobody sleeps behind a
    headboard.
    """
    top = y - 22
    p.rect(x - 2, top, x + 2, y + h, '#3a2318')
    p.rect(x + w - 2, top, x + w + 2, y + h, '#3a2318')
    p.rect(x, top, x + w, top + 4, '#241a12')
    p.rect(x + 2, top + 5, x + w - 2, top + 5, '#45301d')
    # The inside of the hood, filled. Curtain folds drawn straight onto the
    # masonry left a sleeper's shift -- which is stone grey too -- with no
    # backdrop at all, so the head sat on nothing.
    p.rect(x + 2, top + 6, x + w - 2, y + h - 1, '#241a12')
    for i in range(6):
        cx = x + 8 + i * (w - 16) // 5
        p.rect(cx, top + 6, cx, y - 1, CURTAIN_RED)
        p.put(cx + 1, y - 1, '#3a2318')
    # the headboard, and the pillow stood against it
    p.rect(x, y, x + w, y + 12, '#45301d')
    p.rect(x, y, x + w, y + 1, '#6b4a2c')
    p.rect(x + 4, y + 5, x + w - 4, y + 6, '#3a2318')
    p.blob(x + 20, y + 7, 14, 6, '#e8e6df')
    p.blob(x + 20, y + 8, 11, 4, '#e3d9bd')


def cover(p, x, y, w, h=12):
    """The sheet and the blanket, drawn in front of whoever is under them."""
    p.rect(x, y, x + w, y + 2, '#e3d9bd')
    p.rect(x, y + 3, x + w, y + h, '#c4b9a3')
    p.grain(x, y + 3, x + w, y + h, ('#c4b9a3', '#e3d9bd', '#8d97a8'), 4, 0.25)
    p.rect(x, y + h, x + w, y + h, '#8d97a8')
    p.rect(x, y + h + 1, x + w, y + h + 1, '#45301d')


def diffidence(p, cx, y0):
    """Mistress Diffidence, sitting up in the keep's bed, the crown of her
    nightcap at `y0`.

    She is on plates only, so she has no sheet -- but she is her own body all the
    same, and the giant's kind: sand and clay skin, a brow laid over the eyes like
    a ledge, a jaw that comes forward under a mouth she keeps shut, hands as broad
    as a townsman's head, and a coarse shift over a chest that is a wife's. Forty
    two rows from the cap to the two hands on the blanket, which is where the
    caller's sheet begins.
    """
    skin, shade, deep = '#c9a56a', '#94703f', '#6e4f14'
    hair, hair_l = '#6b7285', '#9aa3b3'
    linen, linen_l, linen_d = '#e8e6df', '#ffffff', '#9aa3b3'
    shift, shift_l, shift_d = '#454e60', '#5b6579', '#242b3a'

    # ---- the nightcap: a linen cone, the crown catching the candle, the tip
    # flopped over to her far side, and a frill along the brim ----
    for k, hw in enumerate((5, 6, 7, 7, 7, 6, 6)):
        p.body(cx - hw, y0 + k, cx + hw, y0 + k, linen)
    p.body(cx - 3, y0, cx + 1, y0, linen_l)
    p.body(cx + 4, y0 + 1, cx + 9, y0 + 3, linen)
    p.body(cx + 7, y0 + 3, cx + 10, y0 + 6, linen)
    p.body(cx + 9, y0 + 3, cx + 10, y0 + 6, linen_d)
    p.body(cx - 8, y0 + 7, cx + 8, y0 + 7, linen)
    for x in range(cx - 8, cx + 9, 2):
        p.body(x, y0 + 8, x, y0 + 8, linen)
    p.body(cx - 8, y0 + 7, cx - 8, y0 + 8, linen_d)

    # ---- the skull: broad, lit down the left, the far cheek turned to clay ----
    for k, hw in ((9, 7), (10, 8), (11, 8), (12, 8), (13, 8), (14, 8),
                  (15, 7), (16, 7), (17, 6), (18, 5), (19, 4), (20, 3)):
        p.body(cx - hw, y0 + k, cx + hw, y0 + k, skin)
        p.body(cx + hw - 1, y0 + k, cx + hw, y0 + k, shade)

    # the hair, standing off the temples and hanging past the jaw
    for k in range(9, 23):
        p.body(cx - 9, y0 + k, cx - 8, y0 + k, hair)
        p.body(cx + 8, y0 + k, cx + 9, y0 + k, hair)
    p.body(cx - 9, y0 + 10, cx - 9, y0 + 13, hair_l)
    p.body(cx + 9, y0 + 10, cx + 9, y0 + 13, hair_l)

    # the brow ridge, and the two sockets shut in under it
    p.body(cx - 6, y0 + 11, cx + 5, y0 + 11, shade)
    p.body(cx - 6, y0 + 12, cx - 2, y0 + 13, deep)
    p.body(cx + 2, y0 + 12, cx + 5, y0 + 13, deep)
    p.put(cx - 4, y0 + 13, INK)
    p.put(cx + 3, y0 + 13, INK)

    # the nose: broad, lit down the left, two nostrils under it
    p.body(cx - 1, y0 + 14, cx + 1, y0 + 16, skin)
    p.body(cx - 2, y0 + 15, cx + 2, y0 + 16, skin)
    p.body(cx + 1, y0 + 14, cx + 2, y0 + 16, shade)
    p.put(cx - 2, y0 + 16, INK)
    p.put(cx + 2, y0 + 16, INK)

    # the mouth: a hard line, and one blunt tooth showing at the corner of it
    p.body(cx - 4, y0 + 17, cx + 3, y0 + 17, INK)
    p.body(cx + 2, y0 + 17, cx + 3, y0 + 17, '#e3d9bd')
    p.body(cx - 3, y0 + 18, cx + 2, y0 + 18, shade)

    # the jaw: heavy, and its shadow filling out to the hair on either side
    for k, hw in ((17, 6), (18, 5), (19, 4), (20, 3)):
        p.body(cx - 8, y0 + k, cx - hw - 1, y0 + k, shade)
        p.body(cx + hw + 1, y0 + k, cx + 7, y0 + k, shade)
    p.body(cx - 2, y0 + 19, cx + 1, y0 + 19, skin)     # the chin, still catching it

    # ---- the throat, under the shadow of that jaw ----
    p.body(cx - 3, y0 + 21, cx + 2, y0 + 21, shade)
    p.body(cx - 3, y0 + 22, cx + 2, y0 + 22, skin)
    p.body(cx + 1, y0 + 22, cx + 2, y0 + 22, shade)

    # ---- the shoulders and the coarse shift over them ----
    for k, hw in ((23, 7), (24, 8), (25, 9), (26, 10)):
        p.body(cx - hw, y0 + k, cx + hw, y0 + k, shift)
    p.body(cx - 10, y0 + 27, cx + 10, y0 + 38, shift)
    p.body(cx - 10, y0 + 23, cx - 10, y0 + 38, shift_l)
    p.body(cx + 9, y0 + 24, cx + 10, y0 + 38, shift_d)
    p.body(cx - 4, y0 + 23, cx + 3, y0 + 23, shift_l)      # the collar
    # the shape of her under it: two heavy masses, each with its upper curve
    # catching the light and a shadow under it, and the crease between
    p.body(cx - 9, y0 + 26, cx - 9, y0 + 34, shift_l)
    for dx0, dx1 in ((-8, -2), (2, 8)):
        p.body(cx + dx0, y0 + 29, cx + dx1, y0 + 29, shift_l)
        p.body(cx + dx0 + 1, y0 + 30, cx + dx1 - 1, y0 + 30, shift_l)
        p.body(cx + dx0 + 2, y0 + 31, cx + dx1 - 2, y0 + 31, shift_l)
        p.body(cx + dx0 + 2, y0 + 33, cx + dx1 - 2, y0 + 33, shift_d)
    p.body(cx - 1, y0 + 29, cx + 1, y0 + 33, shift_d)
    p.body(cx - 8, y0 + 35, cx + 8, y0 + 35, shift_d)
    p.body(cx - 6, y0 + 36, cx + 6, y0 + 36, shift)

    # ---- the arms, bare, outside the shift, and the two hands on the blanket ----
    for k in range(25, 38):
        p.body(cx - 12, y0 + k, cx - 10, y0 + k, skin)
        p.body(cx + 10, y0 + k, cx + 12, y0 + k, skin)
        p.body(cx - 12, y0 + k, cx - 12, y0 + k, shade)
        p.body(cx + 12, y0 + k, cx + 12, y0 + k, shade)
    p.body(cx - 14, y0 + 37, cx - 9, y0 + 41, skin)
    p.body(cx + 9, y0 + 37, cx + 14, y0 + 41, skin)
    p.body(cx - 14, y0 + 37, cx - 14, y0 + 41, shade)
    p.body(cx + 14, y0 + 37, cx + 14, y0 + 41, shade)
    p.body(cx - 14, y0 + 41, cx - 9, y0 + 41, shade)
    p.body(cx + 9, y0 + 41, cx + 14, y0 + 41, shade)
    for i in range(3):
        p.put(cx - 13 + i * 2, y0 + 39, shade)
        p.put(cx + 11 + i * 2, y0 + 39, shade)


# ------------------------------------------------------------- the plates ---
# Each function returns (Plate, frames) so a plate may be a strip. The beats
# follow Bunyan's order, not the level's: wife, cudgel, floor, counsel, knife,
# Hopeful, rage, swoon, bones, back, bed, prayer, dawn, key, lock, stair, gate,
# pillar.

def meadow_caught():
    p = Plate(bg='#101c2e')
    # Night over the meadow: a ridge, the castle's silhouette on it.
    p.rect(0, 0, W - 1, 96, '#101c2e')
    p.grain(0, 0, W - 1, 96, ('#101c2e', '#24405f', '#171a26'), 13, 0.22)
    for i in range(24):
        sx, sy = int(Plate._hash(i, 1, 5) * W), int(Plate._hash(i, 2, 8) * 70)
        p.put(sx, sy, '#a9c3cf')
    p.rect(0, 96, W - 1, H - 1, '#1b2a17')
    p.grain(0, 100, W - 1, H - 1, ('#1b2a17', '#2f4a24', '#0d0b0f'), 6, 0.30)
    # The castle, dark, on the far ridge.
    p.creature('doubting_castle', 0, 62, 28, 1, tint=0.55)
    # The giant standing over them, cloak and cudgel down.
    p.creature('despair', 0, 34, 42, 1, cut=112)
    p.creature('cudgel', 0, 82, 66, 1)
    # The two asleep: lying, turned across the grass.
    p.fig('christian_armoured', 'side-stand', 96, 106, 1, rot=90)
    p.fig('hopeful', 'side-stand', 132, 112, 1, rot=90)
    p.rect(90, 128, 170, 133, '#1b2a17')
    p.grain(88, 124, 176, 133, ('#1b2a17', '#2f4a24'), 2, 0.5)
    return p, 1


def dungeon_door():
    p = Plate(bg=INK)
    p.stone(0, 0, W - 1, H - 1, 6, 12, 4)
    # The doorway: timber, iron bands, and the bolt going home.
    p.rect(84, 22, 156, H - 1, '#45301d')
    p.rect(87, 25, 153, H - 1, '#6b4a2c')
    for i, y in enumerate(range(34, H - 4, 22)):
        p.rect(87, y, 153, y + 3, '#343c4e')
        for bx in range(92, 152, 12):
            p.put(bx, y + 1, '#8d97a8')
    p.rect(118, 60, 122, 62, '#0d0b0f')
    p.rect(112, 66, 128, 70, '#5b6579')
    # The bolt, shot through into the jamb on the right.
    p.rect(128, 68, 168, 72, '#6f7a8e')
    p.rect(128, 70, 168, 71, '#8d97a8')
    p.rect(160, 64, 172, 76, '#343c4e')
    # The last bar of light under it, and two pairs of feet leaving the frame.
    p.rect(84, 128, 156, 131, '#8d97a8')
    p.fig('christian_armoured', 'front-stand', 96, 96, 1, cut=128)
    p.fig('hopeful', 'front-stand', 124, 100, 1, cut=128)
    p.glow(120, 130, 40, '#5b6579', '#8d97a8', 3)
    return p, 1


def cell():
    p = Plate(bg=INK)
    p.stone(0, 0, W - 1, 104, 6, 12, 2)
    p.flags(104, H - 1)
    # The slot high in the wall, out of reach.
    slot(p, 54, 30, 16, 11, '#8d97a8')
    p.glow(62, 36, 34, '#5b6579', '#8d97a8', 3)
    # Pallet, pot, the door barred on the far side.
    pallet(p, 24, 96, 52)
    pot(p, 92, 96)
    p.rect(176, 18, 206, H - 1, '#45301d')
    p.rect(179, 21, 203, H - 1, '#6b4a2c')
    p.rect(179, 52, 203, 57, '#343c4e')
    p.rect(179, 90, 203, 95, '#343c4e')
    p.rect(170, 72, 176, 76, '#6f7a8e')
    # A tally scratched in the plaster, four days of it.
    for i in range(4):
        p.rect(214, 44 + i * 2, 220, 44 + i * 2, '#8d97a8')
    p.rect(226, 44, 226, 50, '#8d97a8')
    return p, 1


def wife_bed():
    p = Plate(bg=INK)
    p.stone(0, 0, W - 1, 100, 6, 12, 9)
    p.flags(100, H - 1)
    bed(p, 24, 60, 120, 36)
    # Diffidence sits up at the head of it, and the giant beside her, both under
    # the same blanket, the club he sleeps beside propped against the headboard.
    diffidence(p, 58, 42)
    p.creature('despair', 0, 92, 32, 1, cut=86)
    cover(p, 26, 84, 116, 12)
    # One candle on the chest beside the bed: the only warm thing in the room.
    p.rect(176, 98, 212, 110, '#45301d')
    p.rect(176, 98, 212, 99, '#6b4a2c')
    p.rect(190, 86, 198, 98, '#e8e6df')
    p.rect(193, 84, 195, 86, '#f0cf6a')
    p.glow(194, 88, 34, '#b8862a', '#f0cf6a', 3)
    return p, 1


def cudgel():
    p = Plate(bg=INK)
    p.stone(0, 0, W - 1, 100, 6, 12, 5)
    p.flags(100, H - 1)
    # The giant in the doorway: too big for the frame, cudgel up.
    p.rect(20, 4, 96, H - 1, '#171a26')
    p.creature('despair', 1, 30, 20, 1, cut=126)
    p.creature('cudgel', 1, 84, 26, 1)
    # The two against the far wall, one already down on a knee.
    p.fig('christian_armoured', 'front-stand', 148, 92, 1, cut=124)
    p.fig('hopeful', 'front-stand', 176, 98, 1, cut=124)
    p.rect(144, 100, 202, 104, hx('#0d0b0f', 1.0))
    # The cell door, swung in, on the right.
    p.rect(206, 10, 232, H - 1, '#45301d')
    p.rect(209, 13, 229, H - 1, '#6b4a2c')
    return p, 1


def beaten_floor():
    p = Plate(bg=INK)
    p.stone(0, 0, W - 1, 92, 6, 12, 6)
    p.flags(92, H - 1)
    slot(p, 30, 26, 14, 10, '#5b6579')
    # Both men down on the flags, the cudgel leaning in the corner.
    p.fig('christian_armoured', 'side-stand', 62, 98, 1, rot=90)
    p.fig('hopeful', 'side-stand', 104, 106, 1, rot=90)
    p.creature('cudgel', 2, 196, 68, 1)
    p.rect(190, 86, 214, 90, '#45301d')
    # The dark of the door they came through.
    p.rect(0, 20, 22, H - 1, '#171a26')
    return p, 1


def counsel_giant():
    p = Plate(bg=INK)
    p.stone(0, 0, W - 1, 96, 6, 12, 8)
    p.flags(96, H - 1)
    p.creature('despair', 0, 24, 26, 1, cut=124)
    # What he has left them: knife, halter, vial, in a row on the flags -- the
    # same three strips the cell stands on, so the plate and the room match.
    p.creature('knife', 0, 112, 110, 1)
    p.creature('halter', 0, 140, 110, 1)
    p.creature('vial', 0, 168, 110, 1)
    p.glow(148, 118, 30, '#5b6579', '#8d97a8', 3)
    # The two of them backed against the wall, in the giant's shadow.
    p.fig('christian_armoured', 'front-stand', 200, 92, 1, tint=0.7, cut=124)
    p.fig('hopeful', 'front-stand', 224, 96, 1, tint=0.7, cut=124)
    return p, 1


def knife_light():
    p = Plate(bg=INK)
    p.stone(0, 0, W - 1, 104, 6, 12, 10)
    p.flags(104, H - 1)
    slot(p, 96, 18, 18, 12, '#8d97a8')
    # One bar of grey falling on the knife.
    for y in range(30, 112):
        p.rect(100, y, 112, y, hx('#343c4e', 1.25))
    p.creature('knife', 0, 108, 108, 1)
    p.glow(110, 118, 30, '#5b6579', '#8d97a8', 3)
    # Christian's hand, stopped short of it.
    p.fig('christian_armoured', 'side-stand', 46, 76, 1, cut=118)
    p.rect(72, 96, 84, 100, '#7d4f31')
    p.rect(84, 98, 96, 102, '#c08a5e')
    # Hopeful behind, watching him, not the knife.
    p.fig('hopeful', 'front-face', 186, 80, 1, cut=120)
    return p, 1


def hopeful_dark():
    p = Plate(bg=INK)
    p.stone(0, 0, W - 1, H - 1, 6, 12, 12)
    # A close shot: his face, the wall, the grey bar behind him.
    p.fig('hopeful', 'front-face', 88, 22, 2)
    p.rect(0, 118, W - 1, H - 1, '#0d0b0f')
    slot(p, 176, 26, 12, 9, '#5b6579')
    p.glow(182, 30, 24, '#343c4e', '#5b6579', 3)
    p.glow(120, 90, 60, '#242b3a', '#343c4e', 3)
    return p, 1


def giant_rage():
    p = Plate(bg=INK)
    p.stone(0, 0, W - 1, H - 1, 6, 12, 14)
    # Seen through the barred slot of the cell door: the giant at the grille.
    p.creature('despair', 0, 66, 10, 1, cut=126)
    bars(p, 0, 0, W - 1, H - 1, 26)
    p.rect(0, 0, W - 1, 10, INK)
    p.rect(0, H - 12, W - 1, H - 1, INK)
    p.glow(120, 60, 46, '#343c4e', '#5b6579', 2)
    return p, 1


def swoon():
    p = Plate(bg=INK)
    p.stone(0, 0, W - 1, 92, 6, 12, 15)
    p.flags(92, H - 1)
    slot(p, 40, 22, 14, 10, '#5b6579')
    # Christian gone down against the wall, Hopeful with an arm round him.
    p.fig('christian_armoured', 'side-stand', 128, 104, 1, rot=90, tint=0.85)
    p.fig('hopeful', 'front-stand', 96, 84, 1, cut=122)
    p.glow(140, 116, 44, '#242b3a', '#343c4e', 2)
    return p, 1


def bones_yard():
    p = Plate(bg='#101c2e')
    p.stone(0, 0, W - 1, 60, 7, 14, 16)
    p.flags(60, H - 1, bw=20, bh=8)
    # Moonlight on the yard, and the heap the giant has walked them out to see.
    bone_heap(p, 126, 74, 84, 30)
    p.creature('despair', 1, 10, 22, 1, cut=130)
    p.rect(52, 78, 108, 84, '#343c4e')
    p.fig('christian_armoured', 'front-stand', 30, 96, 1, cut=128)
    p.fig('hopeful', 'front-stand', 60, 100, 1, cut=128)
    p.glow(168, 40, 60, '#24405f', '#5d86a8', 3)
    return p, 1


def beaten_back():
    p = Plate(bg=INK)
    p.stone(0, 0, W - 1, 40, 6, 12, 17)
    p.flags(40, H - 1, bh=8)
    stairs(p, 150, 118, 7, 44, 8)
    # Up the steps and back to the cell: he beats them the whole way.
    p.fig('christian_armoured', 'side-step', 60, 72, 1, cut=120)
    p.fig('hopeful', 'side-step', 84, 78, 1, cut=120)
    p.creature('despair', 0, 4, 34, 1, cut=126)
    p.creature('cudgel', 2, 56, 52, 1)
    p.rect(120, 96, 190, 100, hx('#454e60', 0.7))
    return p, 1


def bed_talk():
    p = Plate(bg=INK)
    p.stone(0, 0, W - 1, 96, 6, 12, 18)
    p.flags(96, H - 1)
    bed(p, 24, 58, 120, 38)
    # Night, the two of them in the keep, the prisoners on the flags below.
    diffidence(p, 58, 40)
    p.creature('despair', 0, 92, 30, 1, cut=84)
    cover(p, 26, 82, 116, 12)
    # The candle is out; the only light in the room is what comes under the door.
    p.rect(186, 40, 226, 96, '#45301d')
    p.rect(189, 43, 223, 96, '#6b4a2c')
    p.rect(192, 92, 220, 98, '#343c4e')
    p.glow(206, 96, 34, '#242b3a', '#343c4e', 3)
    return p, 1


def prayer():
    p = Plate(bg=INK)
    p.stone(0, 0, W - 1, 100, 6, 12, 19)
    p.flags(100, H - 1)
    slot(p, 46, 24, 16, 11, '#5b6579')
    p.glow(54, 30, 40, '#343c4e', '#5b6579', 3)
    # Two men on their knees in the middle of it, from the door.
    p.fig('christian_armoured', 'front-stand', 96, 82, 1, cut=126)
    p.fig('hopeful', 'front-stand', 128, 86, 1, cut=126)
    p.rect(90, 104, 118, 110, '#454e60')
    p.rect(122, 108, 150, 114, '#454e60')
    return p, 1


def dawn_slot():
    p = Plate(bg=INK)
    p.stone(0, 0, W - 1, 104, 6, 12, 20)
    p.flags(104, H - 1)
    # Break of day on the sill: the grey has a warm edge at last.
    slot(p, 84, 22, 30, 16, '#a9c3cf')
    p.rect(86, 34, 110, 37, '#f0cf6a')
    p.glow(100, 32, 62, '#b8862a', '#f0cf6a', 4)
    p.fig('christian_armoured', 'front-stand', 70, 78, 1, cut=124)
    p.fig('hopeful', 'front-stand', 100, 82, 1, cut=124)
    return p, 1


KEY_BRASS, KEY_GOLD = '#b8862a', '#f0cf6a'


def _key(p, cx, cy, turn=0.0, hot=False, halo=False):
    """The key called Promise, drawn as the iron gate's own minigame draws it: a
    ring bow, a shaft with its top edge lit, and two wards stepped down at the
    bit. Half the minigame's measurements, because a plate is drawn at twice its
    own size -- so the key on a plate comes up the same size, in the same brass
    and gold, as the key in his hand at the lock.

    `turn` swings it about the bow; `hot` is the frame it catches the light.
    `halo` inks a contact line round the shape first, for the plate where the
    key hangs inside its own gold lamplight -- brass on brass would otherwise
    lose its edges.
    """
    body = KEY_GOLD if hot else KEY_BRASS
    lit = '#e8e6df' if hot else KEY_GOLD
    cells = {}
    for y in range(-6, 7):
        for x in range(-6, 7):
            d = math.hypot(x, y)
            if 3.2 <= d <= 5.8:
                cells[(x, y)] = lit if d > 4.9 else body
    for x in range(2, 33):
        cells[(x, -1)] = lit
        cells[(x, 0)] = body
        cells[(x, 1)] = body
    for x in range(26, 29):
        for y in range(2, 7):
            cells[(x, y)] = lit if x == 26 else body
    for x in range(30, 33):
        for y in range(2, 8):
            cells[(x, y)] = lit if x == 30 else body
    ca, sa = math.cos(turn), math.sin(turn)
    screen = {}
    for (x, y), c in cells.items():
        screen[(int(round(cx + x * ca - y * sa)),
                int(round(cy + x * sa + y * ca)))] = c
    if halo:
        for px, py in screen:
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                if (px + dx, py + dy) not in screen:
                    p.put(px + dx, py + dy, INK)
    for (px, py), c in screen.items():
        p.body(px, py, px, py, c)


def key_bosom():
    frames = []
    for hot in (False, True):
        p = Plate(bg=INK)
        p.fig('christian_armoured', 'front-face', 60, 6, 2, cut=118)
        # A little lamplight of the key's own, tight enough that the key is the
        # bright thing on the plate and not just a shape inside a gold smear.
        p.glow(150, 98, 18 if hot else 14, KEY_BRASS, KEY_GOLD, 3)
        # Held up by the bow, the wards at the top, the way a man holds out a key
        # he has just found in his bosom.
        _key(p, 150, 108, turn=-math.pi / 2, hot=hot, halo=True)
        p.rect(0, 118, W - 1, H - 1, INK)
        frames.append(p)
    return frames


def key_lock():
    frames = []
    for turned in (False, True):
        p = Plate(bg=INK)
        p.stone(0, 0, W - 1, H - 1, 6, 12, 21)
        # The dungeon lock at eye level: iron plate, four rivets, the key in it.
        p.rect(74, 34, 166, 106, '#343c4e')
        p.rect(78, 38, 162, 102, '#454e60')
        for rx, ry in ((84, 44), (150, 44), (84, 94), (150, 94)):
            p.ring(rx + 2, ry + 2, 3, '#8d97a8', 2)
        p.rect(112, 62, 128, 66, '#0d0b0f')
        p.rect(116, 66, 124, 96, '#0d0b0f')
        # No lamplight round this one: the minigame draws the key as brass on
        # bare iron, and the iron is here for the same reason.
        _key(p, 80, 64, turn=0.10 if not turned else 0.52, hot=turned)
        if turned:
            # Turned and holding: the bolt back, and a line of grey in the jamb
            # where the door has given.
            p.rect(116, 66, 124, 78, '#0d0b0f')
            p.rect(166, 40, 170, 100, '#8d97a8')
        frames.append(p)
    return frames


def outward_door():
    p = Plate(bg=INK)
    p.stone(0, 0, W - 1, H - 1, 6, 12, 31)
    # The second door, standing open. The first one -- the dungeon door -- is
    # the key in the lock; this one is not another keyhole but the way out, so
    # the plate looks through the doorway at the yard and the leaf is swung in
    # towards us and out of the way of the view.
    #
    # The night goes down first, and the masonry closes round it afterwards, or
    # the sky's own dither speckles the lintel and the jambs.
    p.rect(72, 12, 168, 129, '#101c2e')
    p.glow(112, 30, 40, '#24405f', '#5d86a8', 3)

    # The keep over the far wall, and the one lit window the yard plate names.
    p.rect(132, 12, 168, 72, '#171a26')
    p.rect(132, 12, 168, 13, '#2a2f42')
    p.rect(142, 24, 156, 36, '#0d0b0f')
    p.rect(144, 26, 154, 34, '#f0cf6a')
    p.glow(149, 30, 13, '#b8862a', '#f0cf6a', 2)

    # The wall round the yard, crenellated, and the flags below it.
    for x in range(74, 170, 14):
        p.rect(x, 62, x + 7, 70, '#343c4e')
    p.rect(72, 70, 168, 100, '#343c4e')
    p.rect(72, 70, 168, 71, '#5b6579')
    p.rect(72, 96, 168, 100, '#2a2f42')
    p.flags(100, 129, x0=72, x1=168, bh=8)

    # The lintel over the door and the jamb seams, cut as one course of stone.
    p.rect(64, 0, 176, 11, '#343c4e')
    p.rect(64, 11, 176, 11, '#5b6579')
    p.rect(68, 0, 74, 11, '#454e60')
    p.rect(166, 0, 172, 11, '#454e60')
    p.rect(70, 12, 71, H - 1, '#242b3a')
    p.rect(169, 12, 169, H - 1, '#242b3a')

    # The leaf, swung in towards us on the right hand: the sky's grey on its
    # free edge, two iron bands riveted down its face, and its hinge stile.
    p.rect(150, 14, 174, 130, '#3a2318')
    p.rect(150, 14, 151, 130, '#5b6579')
    for y in (36, 96):
        p.rect(150, y, 174, y + 4, '#343c4e')
        for bx in range(156, 172, 8):
            p.put(bx, y + 2, '#8d97a8')
    p.ring(160, 66, 4, '#8a7135', 2)
    p.rect(170, 14, 174, 130, '#45301d')
    p.rect(170, 14, 174, 15, '#6b4a2c')

    # The sill, and the yard's light lying along the top of it.
    p.rect(64, 129, 176, H - 1, '#343c4e')
    p.rect(64, 129, 176, 130, '#8d97a8')
    p.glow(112, 127, 40, '#454e60', '#8d97a8', 3)
    return p, 1


def undercroft():
    p = Plate(bg=INK)
    p.stone(0, 0, W - 1, 96, 6, 12, 22)
    p.flags(96, H - 1, bh=7)
    # The stair up into the dark, and the lantern on its hook.
    p.rect(150, 0, 210, 96, '#171a26')
    stairs(p, 156, 118, 8, 46, 9)
    lamp(p, 96, 34)
    # The outward door at the far end, ajar on the yard.
    p.rect(18, 30, 56, H - 1, '#45301d')
    p.rect(21, 33, 53, H - 1, '#6b4a2c')
    p.rect(46, 66, 58, 132, '#343c4e')
    p.rect(48, 68, 58, 130, '#5d86a8')
    # The two of them crossing it.
    p.fig('christian_armoured', 'side-step', 66, 88, 1, cut=126)
    p.fig('hopeful', 'side-step', 90, 92, 1, cut=126)
    return p, 1


def gate_creak():
    frames = []
    for woke in (False, True):
        p = Plate(bg='#101c2e')
        p.stone(0, 0, W - 1, 26, 7, 14, 23)
        # The yard at night, the iron gate swinging on its hinge.
        p.flags(90, H - 1, bw=22, bh=9)
        p.rect(0, 26, 40, H - 1, '#343c4e')
        p.rect(150, 26, 176, H - 1, '#343c4e')
        for i in range(6):
            p.rect(10 + i * 10, 26, 12 + i * 10, 96, '#171a26')
        # The gate itself, thrown open into the frame.
        for i in range(5):
            p.rect(44 + i * 20, 30, 46 + i * 20, 132, '#0d0b0f')
        p.rect(42, 30, 150, 34, '#0d0b0f')
        p.rect(42, 100, 150, 104, '#0d0b0f')
        # The keep window: lit while he sleeps, dark the moment his fit takes him.
        p.rect(196, 34, 228, 76, '#343c4e')
        if woke:
            p.rect(200, 38, 224, 72, '#171a26')
            p.creature('despair', 0, 198, 40, 1, silhouette='#242b3a', cut=76)
        else:
            p.rect(200, 38, 224, 72, '#f0cf6a')
            p.creature('despair', 0, 200, 30, 1, silhouette='#45301d')
            p.glow(212, 54, 44, '#b8862a', '#f0cf6a', 3)
        p.fig('christian_armoured', 'side-step', 156, 86, 1, cut=126)
        p.fig('hopeful', 'side-step', 180, 90, 1, cut=126)
        frames.append(p)
    return frames


def pillar():
    p = Plate(bg='#101c2e')
    p.rect(0, 0, W - 1, 92, '#101c2e')
    p.rect(0, 92, W - 1, H - 1, '#1b2a17')
    p.grain(0, 96, W - 1, H - 1, ('#1b2a17', '#2f4a24', '#0d0b0f'), 9, 0.3)
    # The highway running white to the east, and the stone where the stile was.
    p.rect(150, 104, W - 1, 118, '#c4b9a3')
    p.grain(150, 104, W - 1, 118, ('#c4b9a3', '#e3d9bd', '#8d97a8'), 3, 0.2)
    p.rect(52, 40, 108, 124, '#5b6579')
    p.rect(56, 44, 104, 120, '#6f7a8e')
    p.rect(50, 30, 110, 42, '#454e60')
    p.stone(56, 44, 104, 120, 6, 12, 24, ('#5b6579', '#6f7a8e', '#8d97a8'))
    # The sentence cut into the face of it.
    for i in range(5):
        p.rect(64, 56 + i * 10, 96, 56 + i * 10, '#343c4e')
        for x in range(66, 96, 4):
            p.put(x, 56 + i * 10, '#8d97a8')
    p.fig('christian_armoured', 'side-stand', 112, 88, 1, cut=126)
    p.fig('hopeful', 'front-stand', 136, 92, 1, cut=126)
    p.creature('stone', 0, 100, 84, 1)
    return p, 1


PLATES = {
    'castle_meadow_caught': meadow_caught,
    'castle_dungeon_door': dungeon_door,
    'castle_cell': cell,
    'castle_wife_bed': wife_bed,
    'castle_cudgel': cudgel,
    'castle_beaten_floor': beaten_floor,
    'castle_counsel_giant': counsel_giant,
    'castle_knife_light': knife_light,
    'castle_hopeful_dark': hopeful_dark,
    'castle_giant_rage': giant_rage,
    'castle_swoon': swoon,
    'castle_bones_yard': bones_yard,
    'castle_beaten_back': beaten_back,
    'castle_bed_talk': bed_talk,
    'castle_prayer': prayer,
    'castle_dawn_slot': dawn_slot,
    'castle_key_bosom': key_bosom,
    'castle_key_lock': key_lock,
    'castle_outward_door': outward_door,
    'castle_undercroft': undercroft,
    'castle_gate_creak': gate_creak,
    'castle_pillar': pillar,
}


def build(name):
    """A plate is one frame, or a strip of them; both come back as a list."""
    out = PLATES[name]()
    if isinstance(out, tuple):
        return [out[0]]
    return list(out)


def dims(name):
    fr = build(name)
    return fr[0].w * len(fr), fr[0].h


def strip(name):
    """Every frame of the plate side by side, as one grid and one legend."""
    fr = build(name)
    if len(fr) == 1:
        return fr[0].rows()
    w, h = fr[0].w, fr[0].h
    composed = Plate(w * len(fr), h)
    for i, f in enumerate(fr):
        for y in range(h):
            for x in range(w):
                composed.g[y][i * w + x] = f.g[y][x]
    return composed.rows()


def verify(png, name):
    w, h, img = check_art.read_png(png)
    ew, eh = dims(name)
    assert (w, h) == (ew, eh), 'expected %dx%d, got %dx%d' % (ew, eh, w, h)
    legend, rows = strip(name)
    bad = 0
    for y, row in enumerate(rows):
        for x, ch in enumerate(row):
            r, g, b, a = img[y][x * 4:x * 4 + 4]
            want = legend.get(ch)
            if want is None:
                ok = a == 0
            else:
                wr, wg, wb = int(want[1:3], 16), int(want[3:5], 16), int(want[5:7], 16)
                ok = a == 255 and (r, g, b) == (wr, wg, wb)
            if not ok:
                bad += 1
    print('%s: %s (%d mismatched pixels)' % (png, 'EXACT' if bad == 0 else 'DIFFERS', bad))
    return bad == 0


def show(name, cols=96):
    """A staging proof of the frame, for a machine with no eyes.

    `#` is a body or a prop, `+` a bright pixel (bone, gold, sky), `~` mid stone,
    `.` dark stone, ` ` nothing. It says where the figures landed and what they
    are standing in, which is the part of a plate that can be wrong without
    anyone noticing until it is on a screen.
    """
    p = build(name)[0]
    ramp = {' ': ' ', None: ' '}
    sy = max(1, int(round(p.w / float(cols))))
    for y in range(0, p.h, sy * 2):
        line = ''
        for x in range(0, p.w, sy):
            fig = bright = mid = dark = 0
            for yy in range(y, min(y + sy * 2, p.h)):
                for xx in range(x, min(x + sy, p.w)):
                    if p.stage[yy][xx]:
                        fig += 1
                        continue
                    c = p.g[yy][xx]
                    if not c:
                        continue
                    c = c.lstrip('#')
                    lum = (int(c[0:2], 16) * 3 + int(c[2:4], 16) * 6 + int(c[4:6], 16)) // 10
                    if lum > 150:
                        bright += 1
                    elif lum > 60:
                        mid += 1
                    else:
                        dark += 1
            n = fig + bright + mid + dark
            if not n:
                line += ' '
            elif fig * 3 >= n:
                line += '#'
            elif bright * 4 >= n:
                line += '+'
            elif mid * 3 >= n:
                line += '~'
            else:
                line += '.'
        print('|' + line + '|')


BEATINGS = ('castle_cudgel', 'castle_beaten_floor', 'castle_swoon', 'castle_prayer')


def lint():
    """The three things this pass settled, kept as assertions.

    A later redraw of a plate has to keep them or change them on purpose:

    - Diffidence is a body on both bed plates, not scenery. She marks the stage
      across the rows she sits in, so nothing can paint a bed rail through her
      without a lint noticing.
    - No curtain red lies over a figure on the beating plates. The beating reads
      from the giants' bulk and the men on the flags, not from lines of red
      drawn across the characters.
    - The plate key is the minigame's key at half size: brass on iron, a 31-pixel
      shaft with its top edge lit, and two wards of five and six rows stepped off
      it, inside a ring bow.
    """
    bad = []
    for name, y0 in (('castle_wife_bed', 42), ('castle_bed_talk', 40)):
        p = build(name)[0]
        cells = sum(1 for y in range(y0, y0 + 42)
                    for x in range(44, 73) if p.stage[y][x])
        if cells < 200:
            bad.append('%s: Diffidence covers only %d cells of her own rows' % (name, cells))

    for name in BEATINGS:
        p = build(name)[0]
        over = sum(1 for y in range(p.h) for x in range(p.w)
                   if p.g[y][x] == CURTAIN_RED and p.stage[y][x])
        # A figure carries a pixel or two of its own red through `tint`; a band
        # or a dither of it laid over the men is the thing that was wrong.
        if over > 24:
            bad.append('%s: %d pixels of curtain red on a body' % (name, over))

    probe = Plate(bg=INK)
    _key(probe, 60, 60)
    shaft = [x for x in range(61, 94) if probe.stage[60][x]]
    lit = [x for x in range(61, 94) if probe.get(x, 59) == KEY_GOLD]
    ward1 = [y for y in range(62, 72) if probe.stage[y][88]]
    ward2 = [y for y in range(62, 72) if probe.stage[y][92]]
    if KEY_BRASS != '#b8862a':
        bad.append('the key is not the minigame\'s brass')
    if shaft != list(range(62, 93)):
        bad.append('the key\'s shaft is not 31 long from its bow')
    if lit != list(range(62, 93)):
        bad.append('the key\'s lit edge is not the shaft\'s whole top row')
    if len(ward1) != 5 or len(ward2) != 6:
        bad.append('the key\'s wards are %d and %d rows, not 5 and 6'
                   % (len(ward1), len(ward2)))
    if probe.stage[63][89]:
        bad.append('the key\'s two wards are not stepped apart')
    if probe.stage[60][60] or not probe.stage[60][56] or not probe.stage[60][64]:
        bad.append('the key has no ring bow')

    for line in bad:
        print('  ' + line)
    print('%d lints failed' % len(bad))
    return 0 if not bad else 1


def main(argv):
    cmd = argv[0] if argv else 'list'
    if cmd == 'list':
        for n in PLATES:
            w, h = dims(n)
            print('  %-24s %dx%d' % (n, w, h))
        return 0
    if cmd == 'rows':
        legend, rows = strip(argv[1])
        import json
        print('LEGEND ' + json.dumps({k: v for k, v in legend.items()}, sort_keys=True))
        print('ROWS ' + json.dumps(rows))
        return 0
    if cmd == 'show':
        show(argv[1])
        return 0
    if cmd == 'lint':
        return lint()
    if cmd == 'verify':
        return 0 if verify(argv[1], argv[2]) else 1
    print('unknown command ' + cmd)
    return 2


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
