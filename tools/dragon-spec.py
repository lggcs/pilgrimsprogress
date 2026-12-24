#!/usr/bin/env python3
"""Draw Apollyon as a dragon: a two-frame 96x48 strip, landed through Pivxel.

    python3 tools/dragon-spec.py            # build assets/sprites/dragon.png
    python3 tools/dragon-spec.py --check    # build to /tmp, diff, write nothing

The duel used to stretch one 24x32 cell of the old devil figure to 96x128, which
is four times the pixels in each direction and looks like it. A dragon needs a
body longer than a man is tall, wings that pass behind the road, and a head that
is a head and not a helmet: 48x48 is the smallest cell that carries all three.

The two frames are the wing beat -- up and down -- and the feet shift with them.
Every pixel is authored here as text, and Pivxel is what draws and exports it, so
the file on disk is exactly the sheet this script composes.
"""
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
OUT = os.path.join(ROOT, 'assets', 'sprites', 'dragon.png')

W, H = 48, 48
FRAMES = 2

LEGEND = {
    'k': '#0d0b0f',  # ink outline
    'b': '#171a26',  # night, wing membrane deep
    'd': '#2a2f42',  # scale shadow
    't': '#454b5c',  # scale mid
    'w': '#6b7285',  # scale lit
    'm': '#5e1418',  # hide dark
    'r': '#8a1f24',  # hide lit
    'f': '#b8862a',  # brass horn
    'y': '#f0cf6a',  # flame
    'x': '#fbeaa8',  # flame core
    'l': '#c4b9a3',  # bone, teeth and claws
    'e': '#94703f',  # eye rim
    'p': '#a3262b',  # tongue
}


def grid():
    return [['.'] * W for _ in range(H)]


def put(g, x, y, ch):
    if 0 <= x < W and 0 <= y < H:
        g[y][x] = ch


def span(g, x0, x1, y, ch):
    for x in range(int(x0), int(x1) + 1):
        put(g, x, y, ch)


def disc(g, cx, cy, rx, ry, ch):
    for y in range(int(cy - ry), int(cy + ry) + 1):
        for x in range(int(cx - rx), int(cx + rx) + 1):
            dx = (x - cx) / max(0.001, rx)
            dy = (y - cy) / max(0.001, ry)
            if dx * dx + dy * dy <= 1.0:
                put(g, x, y, ch)


def ring(g, cx, cy, rx, ry, ch):
    for y in range(int(cy - ry), int(cy + ry) + 1):
        for x in range(int(cx - rx), int(cx + rx) + 1):
            dx = (x - cx) / max(0.001, rx)
            dy = (y - cy) / max(0.001, ry)
            d = dx * dx + dy * dy
            if 0.72 <= d <= 1.0:
                put(g, x, y, ch)


def line(g, x0, y0, x1, y1, ch, thick=1):
    n = int(max(abs(x1 - x0), abs(y1 - y0))) + 1
    for i in range(n + 1):
        k = i / n
        x = x0 + (x1 - x0) * k
        y = y0 + (y1 - y0) * k
        for t in range(thick):
            put(g, int(round(x)) + t, int(round(y)), ch)


def wing(g, lift):
    # The wing springs from the shoulder and folds over the back: a leading arm of
    # bone with a membrane hung behind it, and the membrane is where the light is
    # not. `lift` raises the wrist and drops the trailing edge.
    rootx, rooty = 27, 27
    wrist = (42, 10 - lift)
    elbow = (37, 20 - lift // 2)
    line(g, rootx, rooty, elbow[0], elbow[1], 'f', 2)
    line(g, elbow[0], elbow[1], wrist[0], wrist[1], 'f', 2)
    tip = (45, 30 + lift)
    line(g, wrist[0], wrist[1], tip[0], tip[1], 'f', 2)
    # membrane: three ribs, then the webbing between root, elbow, wrist and tip
    line(g, rootx, rooty, wrist[0], wrist[1], 'b', 1)
    line(g, rootx, rooty, tip[0], tip[1], 'b', 1)
    line(g, elbow[0], elbow[1], tip[0], tip[1], 'b', 1)
    # scanline fill of the quad root-elbow-wrist-tip
    quad = [(rootx, rooty), (elbow[0], elbow[1]), (wrist[0], wrist[1]), (tip[0], tip[1])]
    for y in range(min(p[1] for p in quad), max(p[1] for p in quad) + 1):
        xs = []
        for i in range(len(quad)):
            a = quad[i]
            b = quad[(i + 1) % len(quad)]
            if (a[1] <= y < b[1]) or (b[1] <= y < a[1]):
                k = (y - a[1]) / float(b[1] - a[1])
                xs.append(a[0] + (b[0] - a[0]) * k)
        if len(xs) >= 2:
            span(g, min(xs), max(xs), y, 'b')
    line(g, rootx, rooty, elbow[0], elbow[1], 'f', 1)
    line(g, elbow[0], elbow[1], wrist[0], wrist[1], 'f', 1)
    line(g, wrist[0], wrist[1], tip[0], tip[1], 'f', 1)
    for i in range(3):
        k = 0.3 + i * 0.24
        line(g, rootx + (elbow[0] - rootx) * k, rooty + (elbow[1] - rooty) * k,
             elbow[0] + (tip[0] - elbow[0]) * k, elbow[1] + (tip[1] - elbow[1]) * k, 'd', 1)


def tail(g, swish):
    # The tail leaves the hips and runs off the frame: a coil and a spade at the
    # end, so the silhouette says dragon even where the wings are folded.
    pts = [(35, 34), (40, 37), (45, 37 + swish), (47, 32 + swish), (44, 29 + swish)]
    for i in range(len(pts) - 1):
        line(g, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 'm', 3)
        line(g, pts[i][0], pts[i][1] - 1, pts[i + 1][0], pts[i + 1][1] - 1, 'r', 1)
    x, y = pts[-1]
    disc(g, x, y, 3, 2, 'm')
    put(g, x + 2, y - 1, 'f')
    put(g, x + 3, y - 2, 'f')


def leg(g, x, y, step, back=False):
    # A bear's leg: heavy haunch, then the foot forward and the claws down.
    disc(g, x, y - 4, 4, 5, 'm')
    ring(g, x, y - 4, 4, 5, 'k')
    span(g, x - 1, x + 2, y, 'm')
    span(g, x - 2 + step, x + 2 + step, y + 1, 'm')
    for i in range(3):
        put(g, x - 2 + step + i * 2, y + 2, 'l')
    if back:
        put(g, x + 4, y - 6, 'w')


def head(g, jaw):
    # Long skull, horn swept back, one eye with a flame in it, and a jaw that opens
    # a row further on the wing-down frame so the head is never a still picture.
    disc(g, 10, 15, 6, 4, 'm')
    ring(g, 10, 15, 6, 4, 'k')
    span(g, 2, 10, 16, 'm')
    span(g, 2, 9, 17, 'm')
    span(g, 1, 3, 16, 'd')
    put(g, 1, 16, 'k')
    # horns
    line(g, 13, 12, 17, 6, 'f', 2)
    line(g, 11, 11, 13, 6, 'f', 1)
    put(g, 17, 5, 'y')
    # brow and eye
    span(g, 7, 10, 13, 'd')
    put(g, 8, 14, 'y')
    put(g, 9, 14, 'e')
    put(g, 7, 14, 'x')
    # nostril
    put(g, 3, 15, 'k')
    # jaw and teeth
    if jaw:
        span(g, 3, 11, 19, 'm')
        span(g, 3, 10, 20, 'p')
        for x in (4, 6, 8, 10):
            put(g, x, 18, 'l')
    else:
        span(g, 3, 11, 18, 'd')
        for x in (5, 7, 9):
            put(g, x, 18, 'l')


def body(g):
    disc(g, 25, 29, 12, 9, 'm')
    ring(g, 25, 29, 12, 9, 'k')
    # scale rows: the back is lighter, the flank darker, the belly lit
    for y in range(21, 38):
        for x in range(14, 38):
            if g[y][x] == 'm':
                if (x + y) % 5 == 0:
                    put(g, x, y, 'r')
                elif (x * 2 + y) % 7 == 0:
                    put(g, x, y, 'd')
    # spine ridge
    for i in range(5):
        x = 20 + i * 4
        put(g, x, 21 - (i % 2), 'f')
        put(g, x + 1, 21 - (i % 2), 'd')
    # the furnace seam: out of his belly came fire and smoke
    for x in range(16, 33):
        k = 1 - abs(x - 24) / 9.0
        if k > 0.15:
            put(g, x, 35, 'y' if (x % 3) else 'x')
            put(g, x, 36, 'y' if (x % 2) else 'r')
    span(g, 18, 30, 37, 'd')


def frame(lift, jaw, swish, step):
    g = grid()
    tail(g, swish)
    wing(g, lift)
    body(g)
    leg(g, 31, 42, step)
    leg(g, 16, 41, -step)
    # neck from the shoulder to the skull
    line(g, 18, 25, 12, 18, 'm', 4)
    line(g, 18, 24, 12, 17, 'r', 1)
    head(g, jaw)
    # a breath of fire at the mouth on the wing-down frame
    if jaw:
        for i in range(4):
            put(g, 0 - i + 3, 19 + i // 2, 'y' if i % 2 else 'x')
    return [''.join(row) for row in g]


ROWS = [a + b for a, b in zip(frame(0, False, 0, 0), frame(6, True, 3, 1))]


def sheet_rows():
    return ROWS


def build(out_path):
    sys.path.insert(0, HERE)
    import importlib.util
    spec = importlib.util.spec_from_file_location('build_sheets', os.path.join(HERE, 'build-sheets.py'))
    bs = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(bs)
    legend = {k: v for k, v in LEGEND.items()}
    client = bs.Client(bs.PIVXEL)
    client.hello()
    client.call('create_canvas', {'width': W * FRAMES, 'height': H})
    client.call('draw_map', {'rows': ROWS, 'legend': legend, 'x': 0, 'y': 0})
    client.call('export_png', {'path': out_path, 'scale': 1})
    client.close()


def verify(png):
    sys.path.insert(0, HERE)
    import importlib.util
    spec = importlib.util.spec_from_file_location('check_art', os.path.join(HERE, 'check_art.py'))
    ca = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(ca)
    w, h, img = ca.read_png(png)
    assert (w, h) == (W * FRAMES, H), 'expected %dx%d, got %dx%d' % (W * FRAMES, H, w, h)
    bad = 0
    for f in range(FRAMES):
        for y in range(H):
            for x in range(W):
                r, g, b, a = img[y][((f * W) + x) * 4:((f * W) + x) * 4 + 4]
                ch = ROWS[y][f * W + x]
                want = LEGEND.get(ch)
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
                        print('  mismatch frame %d (%d,%d) want %s got %s' % (f, x, y, want or 'blank', got))
    print('%s: %s (%d mismatched pixels)' % (png, 'EXACT' if bad == 0 else 'DIFFERS', bad))
    return bad == 0


if __name__ == '__main__':
    if '--check' in sys.argv:
        tmp = '/tmp/dragon.png'
        build(tmp)
        ok = verify(tmp)
        os.unlink(tmp)
        sys.exit(0 if ok else 1)
    build(OUT)
    if not verify(OUT):
        sys.exit(1)
    print('wrote %s (%dx%d, %d frames)' % (OUT, W * FRAMES, H, FRAMES))
