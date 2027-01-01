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
    'q': '#242b3a',  # castle stone, deepest
    'Q': '#343c4e',  # castle stone, dark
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


def blob(g, cx, cy, rx, ry, ch):
    for y in range(max(0, int(cy - ry)), min(len(g), int(cy + ry) + 1)):
        for x in range(max(0, int(cx - rx)), min(len(g[0]), int(cx + rx) + 1)):
            if ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1:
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


def sheep():
    """A ewe on the mountain, seen from the side and facing right: a heavy fleece
    with the wool scalloped along the back, short dark legs, and the head dipped to
    graze in the first frame and lifted to look up the road in the second. Her cell
    is 16 px wide, so the flock reads smaller than the men who keep it."""
    def build(lift):
        g = canvas(16)
        # The fleece: a low, heavy mass, lit along the back and shadowed under the
        # belly, with the locks drawn as separate scallops so it is wool, not a loaf.
        rect(g, 1, 21, 9, 26, 'l')
        rect(g, 2, 20, 8, 20, 'l')
        for x in (2, 4, 6, 8):
            px(g, x, 19, 'l')
            px(g, x + 1, 19, 'l')
        rect(g, 1, 25, 9, 26, 'n')
        rect(g, 0, 22, 0, 24, 'l')
        px(g, 0, 25, 'n')
        # Four legs, dark and short, the fore pair set under the shoulder.
        rect(g, 2, 27, 3, 30, 's')
        rect(g, 7, 27, 8, 30, 's')
        px(g, 2, 31, 'k')
        px(g, 3, 31, 'k')
        px(g, 7, 31, 'k')
        px(g, 8, 31, 'k')
        if lift:
            rect(g, 9, 18, 10, 22, 'l')       # neck
            rect(g, 10, 15, 14, 19, 'l')     # head
            px(g, 11, 14, 'l')
            px(g, 12, 14, 'l')               # ears
            px(g, 14, 16, 'n')               # muzzle
            px(g, 13, 16, 'k')               # eye
        else:
            rect(g, 9, 22, 10, 26, 'l')       # neck
            rect(g, 10, 25, 14, 29, 'l')     # head down to graze
            px(g, 11, 24, 'l')
            px(g, 12, 24, 'l')
            px(g, 14, 27, 'n')
            px(g, 13, 26, 'k')
        return rows_of(g)

    return {'cellw': 16, 'frames': [build(False), build(True)]}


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


def burden():
    """The pack of rags and linen that has been on the pilgrim's back since the
    cottage, in the four frames of it coming off him at the cross: slipping from
    the shoulder still whole, tipping onto a corner, tumbling with the straps
    flying, and small and far as it goes out of sight. It carries no ground
    shadow, so the mass has to read against the grass on its own lit rim: the
    linen is the lightest thing in the cell and the underside is left in clay
    and earth. Each frame sits on the bottom row, where the weight is."""
    def lump(g, spans, body='n', lit='l', shade='c', deep='e'):
        """A sack-shaped mass from per-row spans, shaded from the top left: the
        lit rim along the top, the far side turning away, and the weight along
        the bottom edge, which is all the shadow this thing is allowed."""
        solid = set()
        for y, x0, x1 in spans:
            for x in range(x0, x1 + 1):
                solid.add((x, y))
                px(g, x, y, body)
        for x, y in solid:
            if (x, y + 1) not in solid:
                px(g, x, y, deep)
            elif (x + 1, y) not in solid:
                px(g, x, y, shade)
            elif (x, y - 1) not in solid:
                px(g, x, y, lit)
        return g

    def strap(g, pts):
        """A dark strap laid over the cloth with its own edge showing below, so
        it reads as leather over linen and not as a hole in it."""
        for x, y in pts:
            px(g, x, y, 'k')
            px(g, x, y + 1, 's')

    # (a) still whole, and sliding off the right shoulder: a fat tilted sack,
    # heavy to the lower left, one corner just touching the road
    slipping = canvas(24, 24)
    lump(slipping, [
        (7, 12, 16), (8, 10, 18), (9, 9, 19), (10, 8, 19), (11, 7, 20),
        (12, 6, 20), (13, 6, 20), (14, 5, 19), (15, 5, 19), (16, 5, 18),
        (17, 6, 18), (18, 6, 17), (19, 7, 17), (20, 8, 16), (21, 8, 16),
        (22, 9, 15), (23, 9, 15)])
    # the tied mouth of it, whipped over the top as the weight goes
    rect(slipping, 13, 5, 16, 6, 'n')
    px(slipping, 14, 4, 'l')
    px(slipping, 15, 4, 'n')
    px(slipping, 16, 5, 'c')
    px(slipping, 12, 6, 'c')
    # the patches: a red wool square, a paler linen one, and a stitch or two
    rect(slipping, 9, 18, 12, 20, 'm')
    px(slipping, 10, 17, 'r')
    px(slipping, 12, 19, 'r')
    px(slipping, 11, 20, 'r')
    rect(slipping, 15, 14, 17, 15, 'l')
    px(slipping, 16, 16, 'c')
    # the strap that held it on him, across the face of the cloth
    strap(slipping, [(7, 16), (8, 15), (9, 15), (10, 14), (11, 14), (12, 13),
                     (13, 13), (14, 12), (15, 12), (16, 11), (17, 11), (18, 10)])

    # (b) tipping over, a corner down: the sack has turned on its axis and the
    # mouth is thrown out to the left
    tipping = canvas(24, 24)
    lump(tipping, [
        (9, 9, 12), (10, 7, 14), (11, 6, 16), (12, 5, 17), (13, 5, 18),
        (14, 6, 19), (15, 7, 19), (16, 8, 19), (17, 9, 19), (18, 10, 18),
        (19, 11, 18), (20, 12, 17), (21, 13, 16), (22, 13, 15), (23, 13, 15)])
    # the mouth, thrown out to the left and hanging on to the cloth
    rect(tipping, 9, 7, 11, 8, 'n')
    px(tipping, 9, 6, 'l')
    px(tipping, 12, 7, 'c')
    px(tipping, 8, 8, 'c')
    rect(tipping, 12, 18, 14, 19, 'm')
    px(tipping, 13, 17, 'r')
    px(tipping, 15, 20, 'c')
    strap(tipping, [(9, 13), (10, 14), (11, 14), (12, 15), (13, 15), (14, 16),
                    (15, 16), (16, 17), (17, 17), (18, 18)])
    px(tipping, 8, 12, 'k')
    px(tipping, 7, 13, 's')

    # (c) tumbling away, rounder now, the straps off and flying
    tumbling = canvas(24, 24)
    lump(tumbling, [
        (11, 13, 17), (12, 11, 19), (13, 10, 20), (14, 9, 21), (15, 9, 21),
        (16, 9, 21), (17, 9, 20), (18, 10, 20), (19, 10, 19), (20, 11, 18),
        (21, 12, 17), (22, 13, 16), (23, 13, 15)])
    # the strap ends, whipping out of the cloth and up: every step is a whole
    # pixel sideways or down so the line stays joined and reads as a strap
    for x, y in [(11, 15), (10, 15), (9, 14), (8, 14), (8, 13), (7, 13), (7, 12)]:
        px(tumbling, x, y, 'k')
    for x, y in [(19, 13), (20, 13), (21, 12), (22, 12)]:
        px(tumbling, x, y, 'k')
    # the neck of the sack, whirled round to trail up and to the right
    rect(tumbling, 17, 10, 19, 11, 'n')
    px(tumbling, 20, 10, 'c')
    px(tumbling, 18, 9, 'l')
    px(tumbling, 16, 12, 'c')
    rect(tumbling, 12, 17, 14, 18, 'm')
    px(tumbling, 13, 16, 'r')

    # (d) small and far, the last of it going out of sight: eight pixels of sack
    # with one strap trailing behind, and no more than that
    far = canvas(24, 24)
    lump(far, [(18, 17, 19), (19, 16, 20), (20, 16, 21), (21, 16, 21),
               (22, 17, 20), (23, 18, 19)])
    px(far, 19, 21, 'm')
    px(far, 15, 20, 'k')
    px(far, 15, 21, 'k')
    px(far, 14, 21, 'k')
    px(far, 14, 22, 'k')

    return {'cellw': 24, 'h': 24,
            'frames': [rows_of(slipping), rows_of(tipping), rows_of(tumbling), rows_of(far)]}


def handcart():
    """A two-wheeled hand barrow of the kind that stands in a street: a plank
    bed on two spoked wheels, the two handles out the back at a man's hand
    height, and a load of two tied sacks with a folded cloth against the front
    board. It is built low and open on purpose -- the gig is what a horse draws,
    this is what a man pushes -- and the whole thing stays inside 48 px so it
    keeps the street's spacing. Frame two turns the spokes half a step, which is
    the whole difference between standing and being pushed."""
    def build(turn):
        g = canvas(48, 32)

        # the bed: three planks end to end on edge, with the light along the top
        rect(g, 5, 16, 43, 19, 'J')
        rect(g, 5, 16, 43, 16, 'e')
        for x in (11, 17, 23, 29, 35, 41):
            px(g, x, 17, 's')
        # the front board, low enough to see the load over it and no taller
        rect(g, 42, 14, 44, 19, 'J')
        rect(g, 42, 14, 44, 14, 'e')
        px(g, 44, 15, 's')

        # the handles, out the back at hip height: the near rail in the light,
        # the far one a little lower and darker with a short riser up to the
        # bed, which in a side view is all you get of a second handle
        rect(g, 1, 19, 7, 20, 'e')
        rect(g, 1, 19, 2, 20, 'c')
        rect(g, 2, 22, 7, 23, 's')
        px(g, 7, 21, 's')

        # the first sack: round-bellied, leaning back on the bed, tied at the neck
        rect(g, 9, 8, 21, 15, 'n')
        rect(g, 10, 7, 20, 7, 'n')
        rect(g, 13, 4, 17, 6, 'n')
        rect(g, 9, 15, 21, 15, 'c')
        rect(g, 9, 9, 9, 14, 'c')
        rect(g, 21, 8, 21, 14, 'c')
        rect(g, 10, 8, 12, 9, 'l')
        px(g, 20, 8, 'l')
        rect(g, 12, 7, 18, 7, 'k')
        px(g, 13, 4, 'l')
        px(g, 17, 5, 'n')
        px(g, 14, 8, 'k')
        px(g, 15, 9, 's')

        # the second sack, smaller, shoved in against the first so they press
        # into one another and no daylight shows between them
        rect(g, 22, 11, 29, 15, 'n')
        rect(g, 23, 10, 28, 10, 'n')
        rect(g, 24, 8, 26, 9, 'n')
        rect(g, 22, 15, 29, 15, 'c')
        rect(g, 22, 12, 22, 14, 'c')
        rect(g, 29, 11, 29, 14, 'c')
        rect(g, 23, 11, 24, 12, 'l')
        px(g, 26, 8, 'l')
        rect(g, 23, 10, 28, 10, 'k')

        # the folded cloth against the front board, a wool stripe through it
        rect(g, 30, 12, 39, 15, 'l')
        rect(g, 30, 14, 39, 15, 'n')
        rect(g, 30, 15, 39, 15, 'c')
        rect(g, 33, 12, 34, 15, 'm')
        rect(g, 39, 12, 39, 13, 'c')
        px(g, 37, 13, 'c')

        # the wheels: an axle set forward of the middle, the way a barrow puts
        # the weight on the wheel and leaves a long pair of handles behind it;
        # the far one shows only as its rim past the near one, so the spokes of
        # the two never tangle into noise
        rim = canvas(48, 32)
        ring(rim, 35, 25, 6, 'k')
        for y in range(20, 32):
            for x in range(29, 43):
                if rim[y][x] != '.' and (x - 30) ** 2 + (y - 25) ** 2 > 36:
                    px(g, x, y, 'k')
        wheels(g, 30, 25, 6, turn)
        return rows_of(g)

    return {'cellw': 48, 'h': 32, 'frames': [build(0), build(1)]}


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


def stall():
    """A market stall, 48x32: a trestle counter under a striped awning, the
    morning's goods out on it and a crate of apples at its foot. One frame -- a
    stall does not walk -- drawn in side view so it stands along the pavement the
    way the cart does, and low enough that the crowd behind it is still a crowd."""
    g = canvas(48, 32)

    # the poles, and the canvas they hold over the goods
    rect(g, 4, 9, 5, 31, 'e')
    rect(g, 42, 9, 43, 31, 'e')
    px(g, 4, 9, 'c')
    px(g, 42, 9, 'c')

    # wool red and linen, a pale ridge along the top, a scalloped hem: a plain bar
    # over a counter is a shop sign, not a market
    rect(g, 3, 3, 44, 8, 'm')
    for x0 in (9, 21, 33):
        rect(g, x0, 3, x0 + 7, 8, 'l')
    rect(g, 3, 3, 44, 3, 'c')
    for x in range(4, 44, 4):
        px(g, x, 9, 'm')
        px(g, x + 1, 9, 'l')
        px(g, x + 2, 9, 'm')
        px(g, x, 10, 'l')
        px(g, x + 2, 10, 'l')

    # the counter: a plank with the light along its top edge, on two legs and a
    # brace, standing on the pavement
    rect(g, 7, 19, 41, 21, 'e')
    rect(g, 7, 19, 41, 19, 'c')
    rect(g, 8, 22, 10, 31, 's')
    rect(g, 38, 22, 40, 31, 's')
    rect(g, 11, 26, 37, 26, 's')

    # the goods: a basket of apples, a cheese with a wedge out of it, a heap of
    # onions and a loaf, because a stall with one thing on it is a shop window
    rect(g, 12, 15, 20, 18, 'c')
    rect(g, 13, 14, 19, 14, 's')
    px(g, 13, 12, 'r'); px(g, 15, 12, 'r'); px(g, 17, 12, 'r'); px(g, 19, 13, 'r')
    px(g, 14, 11, 'r'); px(g, 16, 11, 'r'); px(g, 18, 12, 'r')
    px(g, 12, 16, 'l')
    px(g, 20, 17, 's')

    rect(g, 24, 15, 30, 18, 'l')
    rect(g, 24, 18, 30, 18, 'n')
    rect(g, 24, 15, 24, 18, 'n')
    px(g, 27, 15, 'k')
    px(g, 28, 15, 'k')

    rect(g, 32, 16, 37, 18, 'n')
    px(g, 33, 15, 'n'); px(g, 35, 15, 'n'); px(g, 36, 14, 'c')
    px(g, 32, 17, 'c'); px(g, 37, 17, 'c')

    px(g, 21, 17, 'n')
    px(g, 22, 17, 'n')
    px(g, 21, 18, 'c')

    # the crate at the foot of the counter, apples showing between the slats
    rect(g, 14, 23, 22, 30, 'e')
    rect(g, 14, 23, 22, 23, 'c')
    px(g, 16, 24, 'r'); px(g, 18, 24, 'r'); px(g, 20, 24, 'r')
    rect(g, 14, 26, 22, 26, 's')
    rect(g, 14, 29, 22, 29, 's')

    return {'cellw': 48, 'h': 32, 'frames': [rows_of(g)]}


def hoop():
    """A boy's iron hoop, 16x16: a thin ring with one bright knot of iron so the
    eye can see which way it is going. Frame two has carried the knot a quarter of
    the way round, and that is the whole of the animation -- the wheel is round."""
    def build(kx, ky):
        g = canvas(16, 16)
        ring(g, 8, 8, 7, 'e')
        for y in range(16):
            for x in range(16):
                d = ((x - 8) ** 2 + (y - 8) ** 2) ** 0.5
                if 5.8 < d <= 7 and (x - 8) + (y - 8) > 3:
                    px(g, x, y, 's')     # the far side of the ring, in shade
        px(g, kx, ky, 'l')
        px(g, kx, ky + 1, 'l')
        return rows_of(g)
    return {'cellw': 16, 'h': 16,
            'frames': [build(8, 1), build(14, 8)]}


def bucket():
    """A well pail, 16x16: staved oak with two iron hoops and the rope going up out
    of the frame. Frame one comes up brimming, frame two hangs empty -- which is
    how a well reads as being worked rather than as a circle of stones."""
    def build(full):
        g = canvas(16, 16)
        px(g, 8, 0, 'l'); px(g, 8, 1, 'l'); px(g, 8, 2, 'l'); px(g, 8, 3, 'l')
        px(g, 8, 4, 'n')
        rect(g, 4, 6, 11, 13, 'e')
        rect(g, 4, 6, 11, 6, 'c')
        rect(g, 4, 8, 11, 8, 't')
        rect(g, 4, 11, 11, 11, 't')
        rect(g, 4, 13, 11, 13, 's')
        px(g, 3, 7, 'c'); px(g, 12, 7, 'c')
        px(g, 3, 12, 'c'); px(g, 12, 12, 'c')
        if full:
            rect(g, 5, 7, 10, 7, 'U')
            px(g, 6, 8, 'V'); px(g, 9, 8, 'V')
        else:
            rect(g, 5, 7, 10, 7, 'k')
        return rows_of(g)
    return {'cellw': 16, 'h': 16, 'frames': [build(True), build(False)]}


def cage():
    """An iron cage on a low timber sled, 48x48: the pen a fair puts a prisoner in
    and charges a penny to look at. The face is barred -- two pixels of pewter with
    three of dark between -- and three rails cross the bars, so the eye reads a box
    built to hold somebody and not a row of palings. Two bays of the face are the
    door, hinged on the left and hasped on the right under a brass padlock. It
    rides on a plank sled, because a cage has to be dragged to the next fair."""
    g = canvas(48, 48)

    # the inside of the box: night dark, so the bars stand against something and
    # the cage reads as a box with depth in it and not as a flat pattern
    rect(g, 6, 2, 42, 38, 'b')
    rect(g, 6, 3, 42, 3, 'k')
    rect(g, 6, 37, 42, 38, 'k')

    # the verticals: eight bars, two pixels wide with three of dark between, the
    # two outer ones the corner posts of the frame
    for x in (6, 11, 16, 21, 26, 31, 36, 41):
        rect(g, x, 2, x, 38, 'w')
        rect(g, x + 1, 2, x + 1, 38, 't')

    # and the rails across them, three to the face: without these the bars are a
    # fence, and a fence is a thing you can walk round
    for y in (12, 21, 30):
        rect(g, 6, y, 42, y, 'w')
        rect(g, 6, y + 1, 42, y + 1, 't')

    # the four corner gussets, over the bars: every rail is braced down into its
    # post, and the gusset is the one thing in the cage that is not a bar
    for i in range(5):
        rect(g, 8, 3 + i, 8 + i, 3 + i, 'd')
        rect(g, 40 - i, 3 + i, 40, 3 + i, 'd')
        rect(g, 8, 37 - i, 8 + i, 37 - i, 'd')
        rect(g, 40 - i, 37 - i, 40, 37 - i, 'd')

    # the top and bottom rails, standing proud of the posts
    rect(g, 4, 0, 43, 0, 'w')
    rect(g, 4, 1, 43, 2, 't')
    rect(g, 4, 39, 43, 39, 'w')
    rect(g, 4, 40, 43, 40, 't')
    rect(g, 4, 41, 43, 41, 's')

    # the door: two bays of the face given a frame of its own, bright on the top
    # and the left, dark on the bottom and the right, so it reads as a panel hung
    # in the face and not as more cage
    rect(g, 21, 8, 37, 8, 'w')
    rect(g, 21, 9, 37, 9, 't')
    rect(g, 21, 32, 37, 32, 't')
    rect(g, 21, 33, 37, 33, 'd')
    rect(g, 21, 10, 21, 31, 'w')
    rect(g, 22, 10, 22, 31, 't')

    # the bars and rails of the door itself, a shade darker than the face: the
    # door hangs inside the frame, half a step further off from the light
    for x in (26, 31, 36):
        rect(g, x, 10, x, 31, 't')
        rect(g, x + 1, 10, x + 1, 31, 'd')
    for y in (12, 21, 30):
        rect(g, 23, y, 35, y, 't')
        rect(g, 23, y + 1, 35, y + 1, 'd')

    # the hinge: two iron plates bolted to the door's left stile, the pin through
    # their knuckles standing proud of the frame
    for y in (14, 27):
        rect(g, 21, y, 27, y, 'w')
        rect(g, 21, y + 1, 27, y + 1, 't')
        px(g, 20, y, 'w')
        px(g, 20, y + 1, 't')
        px(g, 27, y, 'd')
        px(g, 27, y + 1, 'd')

    # the hasp: a brass strap off the door's free edge, thrown over the staple on
    # the frame, with the padlock hanging under it -- brass, so the eye picks the
    # lock out of the iron at once
    rect(g, 34, 23, 42, 23, 'f')
    rect(g, 34, 24, 42, 24, 'g')
    px(g, 40, 25, 't')
    rect(g, 38, 26, 41, 30, 'f')
    rect(g, 41, 26, 41, 30, 'g')
    rect(g, 38, 30, 41, 30, 'g')
    px(g, 39, 26, 'y')
    px(g, 40, 27, 'g')
    px(g, 39, 28, 'k')
    px(g, 39, 29, 'k')

    # the sled: a deck of planks, two shoes under it, and the runners on the
    # ground with the front of each turned up so the whole thing can be dragged
    rect(g, 5, 42, 43, 42, 'c')
    rect(g, 5, 43, 43, 43, 'e')
    px(g, 4, 43, 'e')
    rect(g, 9, 44, 12, 44, 'J')
    rect(g, 35, 44, 38, 44, 'J')
    rect(g, 3, 45, 44, 45, 'e')
    rect(g, 3, 46, 44, 46, 'J')
    rect(g, 3, 47, 44, 47, 's')
    px(g, 2, 45, 'e')
    px(g, 2, 46, 'J')
    px(g, 2, 47, 's')
    px(g, 1, 45, 'J')

    return {'cellw': 48, 'h': 48, 'frames': [rows_of(g)]}


def stocks():
    """The fair's stocks, 64x16 in two frames: the lid standing open, and the lid
    shut down on the lower board. The frame is a state and not an animation -- the
    scene shuts it over two pairs of legs and the men stay shut in it for the rest
    of the zone, so the picture has to survive standing still.

    Two boards, hinged at the left and hasped at the right, on four posts. The
    lower board is where the legs go, its two notches cut face up so a man can be
    walked into it; the lid carries the same two notches face down. Shut, the
    notches meet into four holes and the padlock goes through both staples. Open,
    the lid stands clear of the lower board with the gap showing between the jaws
    and the padlock swinging off the lid's own eye, because there is nothing yet
    to lock it through.

    They are cut wide enough for the two of them at once, because Bunyan puts both
    prisoners in them -- "they put them in, and made their feet fast in the
    stocks" -- and a plank built for one man can only ever show one. Knee high and
    standing on the ground, because the men in them are sitting on the ground."""
    def build(is_open):
        g = canvas(64, 16)

        # the posts under it, standing on the ground: both ends and one in the
        # middle, because a plank this long sags between two
        for x0 in (3, 31, 58):
            rect(g, x0, 12, x0 + 2, 15, 'J')
            rect(g, x0, 12, x0, 15, 'e')

        if is_open:
            # the lid, lifted: the same board stood up off the lower one on its
            # hinge, leaving between the jaws the gap a pair of shins goes down
            # through, its notches turned to face down into it
            rect(g, 2, 0, 61, 3, 'e')
            rect(g, 2, 0, 61, 0, 'c')
            rect(g, 2, 3, 61, 3, 's')
            for x0 in (10, 50):
                rect(g, x0, 2, x0 + 3, 3, 'k')
                rect(g, x0 + 1, 1, x0 + 2, 1, 'k')

            # the lower board, notches face up and open to the gap, so an ankle
            # stands down in a notch instead of behind a plank
            rect(g, 2, 8, 61, 11, 'e')
            rect(g, 2, 11, 61, 11, 's')
            for x0 in (10, 50):
                rect(g, x0, 8, x0 + 3, 9, 'k')
                rect(g, x0 + 1, 10, x0 + 2, 10, 'k')

            # the hinge at the left end, holding the lid up: the strap over the
            # lid's own end, and its arm standing down the gap to the lower board
            rect(g, 0, 0, 4, 0, 'w')
            rect(g, 0, 1, 4, 2, 't')
            px(g, 1, 1, 'w')
            px(g, 1, 2, 'w')
            rect(g, 4, 3, 4, 7, 't')
            px(g, 4, 4, 'w')

            # the hasp, hanging open: the staple on the lid's end with its eye
            # empty, its fellow on the lower board waiting underneath, and the
            # brass padlock swinging off the lid because the two are apart
            rect(g, 59, 0, 60, 3, 't')
            rect(g, 59, 0, 59, 3, 'w')
            px(g, 60, 3, 'k')
            rect(g, 59, 8, 60, 8, 't')
            rect(g, 58, 4, 61, 7, 'f')
            rect(g, 61, 4, 61, 7, 'g')
            rect(g, 58, 7, 61, 7, 'g')
            px(g, 59, 4, 'y')
            px(g, 60, 6, 'k')
        else:
            # the two boards shut on one another with one dark joint between them:
            # the light along the top edge, the shade along the underside, and no
            # bright line in the middle, because when they are shut there is no
            # top edge to see
            rect(g, 2, 3, 61, 6, 'e')
            rect(g, 2, 3, 61, 3, 'c')
            rect(g, 2, 6, 61, 6, 's')
            rect(g, 2, 8, 61, 11, 'e')
            rect(g, 2, 11, 61, 11, 's')
            rect(g, 2, 7, 61, 7, 'k')

            # the leg holes: cut through both boards and rounded at the top and
            # the bottom of the notch, which is what makes them holes and not saw
            # cuts -- a pair for each man, twenty pixels either side of the middle,
            # so two bodies stand in them without standing in one another
            for x0 in (10, 50):
                rect(g, x0, 6, x0 + 3, 8, 'k')
                rect(g, x0 + 1, 5, x0 + 2, 5, 'k')
                rect(g, x0 + 1, 9, x0 + 2, 9, 'k')

            # the hinge at the left end: a strap across the joint, its knuckle out
            # past the end of the boards
            rect(g, 0, 5, 4, 5, 'w')
            rect(g, 0, 6, 4, 7, 't')
            rect(g, 0, 8, 4, 8, 'd')
            px(g, 1, 6, 'w')
            px(g, 1, 7, 'w')

            # the hasp at the far end: a staple over the seam, and the brass
            # padlock hanging from its eye, because a pair of stocks with no lock
            # is a pair of stocks a man walks out of
            rect(g, 59, 4, 60, 8, 't')
            rect(g, 59, 4, 59, 8, 'w')
            px(g, 60, 8, 'k')
            rect(g, 59, 9, 60, 9, 't')
            rect(g, 58, 10, 61, 13, 'f')
            rect(g, 61, 10, 61, 13, 'g')
            rect(g, 58, 13, 61, 13, 'g')
            px(g, 59, 10, 'y')
            px(g, 60, 12, 'k')

        return rows_of(g)

    return {'cellw': 64, 'h': 16, 'frames': [build(True), build(False)]}


def chain():
    """One link of the fair's iron, 4x4 in two views: the ring seen face-on with
    the street showing through the hole, and the same ring turned a quarter so it
    is a bar with the light on its upper edge. The game lays them alternately
    between two men's hands, so the iron reads as links at a stride's spacing and
    not as a drawn line -- a rope between prisoners would be a rope, and Bunyan's
    men are led on a chain. Pewter with its shadow underneath, so a chain crossing
    a lit street still reads at phone scale."""
    def flat():
        g = canvas(4, 4)
        rect(g, 1, 0, 2, 0, 'w')
        px(g, 0, 1, 'w')
        px(g, 3, 1, 't')
        px(g, 0, 2, 't')
        px(g, 3, 2, 'd')
        rect(g, 1, 3, 2, 3, 't')
        return rows_of(g)

    def edge():
        g = canvas(4, 4)
        rect(g, 1, 0, 2, 0, 'w')
        px(g, 1, 1, 'w')
        px(g, 1, 2, 't')
        px(g, 2, 1, 't')
        px(g, 2, 2, 'd')
        rect(g, 1, 3, 2, 3, 'd')
        return rows_of(g)

    return {'cellw': 4, 'h': 4, 'frames': [flat(), edge()]}


def stake():
    """A martyr's stake, 48x56: a charred post standing out of a heap of faggots
    bound with withies, with the fire low at the foot of it. There is no body in it
    and there is not meant to be -- the fire is the object -- so the post is drawn
    clean from the top down, above the smoke, and the flame only licks the base and
    climbs the near side of the heap. The bundles are stacked wide and low, so at
    2x the heap reads as brushwood and not as a rock with a stick in it."""
    def faggot(g, x0, y0, x1, y1):
        """One bundle of brushwood: the sticks lying the length of it, a lit top
        edge and a shaded underside, bound round with two withies."""
        rect(g, x0, y0, x1, y1, 'e')
        rect(g, x0, y0, x1, y0, 'c')
        rect(g, x0, y1, x1, y1, 's')
        for y in range(y0 + 2, y1, 2):
            rect(g, x0 + 1, y, x1 - 1, y, 's')
        for x in (x0 + 3, x1 - 4):
            rect(g, x, y0, x, y1, 'n')
            px(g, x + 1, y1, 'c')
        # the cut ends of two sticks showing at the near end
        px(g, x0, y0 + 2, 'n')
        px(g, x0, y0 + 4, 'n')

    def tongue(g, cx, y_top, y_base, halfw, lean=0):
        """A flame: gold at the rim, pale flame in the body, its root wandering a
        little as it goes up so it licks at the wood instead of standing up off it."""
        for y in range(y_top, y_base + 1):
            t = (y - y_top) / float(max(1, y_base - y_top))
            hw = int(round(t * halfw))
            ox = int(round((1 - t) * lean))
            xs = range(cx - hw + ox, cx + hw + ox + 1)
            if hw == 0:
                px(g, xs[0], y, 'y')
            else:
                for x in xs:
                    px(g, x, y, 'f')
                for x in xs[1:-1]:
                    px(g, x, y, 'y')

    g = canvas(48, 56)

    # the post first, so the heap can be built up round its foot: charred oak,
    # the light still on the west edge, the burn carried down the middle in two
    # black lines of grain and the east side gone to shadow
    rect(g, 21, 2, 26, 41, 's')
    rect(g, 21, 2, 21, 41, 'e')
    rect(g, 26, 2, 26, 41, 'J')
    rect(g, 23, 3, 24, 41, 'k')
    rect(g, 21, 1, 26, 1, 'c')
    px(g, 22, 0, 'c')
    px(g, 21, 19, 'g')
    px(g, 21, 28, 'k')
    # an iron band, so the post is something the town built and not a tree
    rect(g, 20, 13, 27, 13, 'w')
    rect(g, 20, 14, 27, 14, 't')
    px(g, 22, 13, 'k')
    px(g, 25, 13, 'k')

    # the faggots: two standing at the back of the heap, one across the middle,
    # three along the ground, each laid over the last so the heap has a front
    faggot(g, 4, 30, 20, 41)
    faggot(g, 27, 29, 44, 40)
    faggot(g, 12, 38, 34, 48)
    faggot(g, 1, 44, 19, 55)
    faggot(g, 14, 45, 34, 55)
    faggot(g, 29, 45, 46, 55)

    # the fire: two tongues at the foot of the heap and a pair of smaller ones
    # either side of them, each one separate, so the flame has prongs and a shape
    # instead of being a yellow wedge -- the post stands well above it, and the
    # fire is the thing
    tongue(g, 20, 41, 55, 3)
    tongue(g, 26, 45, 55, 2, -1)
    tongue(g, 9, 46, 55, 2)
    tongue(g, 13, 49, 55, 1)
    tongue(g, 36, 47, 55, 2)
    tongue(g, 4, 51, 55, 1)
    tongue(g, 44, 49, 55, 1)

    return {'cellw': 48, 'h': 56, 'frames': [rows_of(g)]}


def despair():
    """Giant Despair, 48x64: the owner of Doubting Castle, twice the height of the
    townsfolk and hunched under his own shoulders, a crab-tree cudgel hanging from
    his right hand. The cloak is the whole mass of him -- coarse dark wool, belted
    at the waist, ragged at the hem -- and the grey head, the grey beard, the hands
    and the boots are the only things in him that catch the light, so his size
    reads at a glance beside a 32-px street. Frame one is the stride: the near leg
    carried forward, the boots apart, the cudgel swung a little ahead of him and
    clear of the road. He is a jailer and not a monster -- no horns, no fangs, only
    a man grown too big for the house he keeps -- so the face is heavy-browed and
    shut, the eyes lost in the shadow of the brow and the mouth a hard line."""
    def limb(g, x0, x1, y0, y1, dx, ch, lit):
        """A leg or a sleeve as a run that slides sideways as it falls: dx is how
        far the foot is carried out from the hip, so a stride is only a lean."""
        for y in range(y0, y1 + 1):
            t = (y - y0) / float(max(1, y1 - y0))
            d = int(round(dx * t))
            rect(g, x0 + d, y, x1 + d, y, ch)
            px(g, x0 + d, y, lit)
            px(g, x1 + d, y, 'k')

    def boot(g, x0, x1, toe):
        """One huge boot: the ankle as wide as the leg it comes out of, the foot
        splayed two pixels past it on the toe side, and the sole flat along the
        bottom row, which is where the blitter puts him down."""
        rect(g, x0, 56, x1, 58, 'e')
        rect(g, x0, 56, x1, 56, 'c')
        a, b = (x0 - 2, x1) if toe < 0 else (x0, x1 + 2)
        rect(g, a, 59, b, 61, 'e')
        rect(g, a, 59, b, 59, 'c')
        rect(g, a, 62, b, 62, 's')
        rect(g, a, 63, b, 63, 'k')
        px(g, a, 61, 's')
        px(g, b, 61, 's')

    def build(stride):
        g = canvas(48, 64)

        # the legs first, so the ragged hem can hang down over them and the coat
        # is the thing in front and the legs only what shows under it
        limb(g, 15, 22, 44, 56, -6 if stride else 0, 'J', 's')
        limb(g, 25, 32, 44, 56, 2 if stride else 0, 'J', 's')
        boot(g, 9 if stride else 15, 16 if stride else 22, -1)
        boot(g, 27 if stride else 25, 34 if stride else 32, 1)

        # the coat: one dark wool mass, a little wider at the hem than the chest,
        # cut off ragged and never twice at the same depth
        rag = [46, 48, 47, 49, 46, 48, 49, 47, 46, 49, 48, 47, 49, 46, 48, 47]
        for x in range(12, 36):
            rect(g, x, 26, x, rag[(x - 12) % len(rag)], 'b')
        for x in range(12, 36):
            px(g, x, rag[(x - 12) % len(rag)], 'd')

        # the arms hanging outside the body, so the shoulders are as wide as the
        # coat plus two arms and he is broad before he is tall
        rect(g, 5, 22, 11, 42, 'b')
        rect(g, 36, 22, 42, 42, 'b')

        # the shoulder cap: the collar comes up beside the jaw and the line of the
        # shoulders falls away to the arms -- the hunch is the whole of his shape
        shoulder = [(16, 14, 18), (16, 29, 33),
                    (17, 11, 18), (17, 29, 36),
                    (18, 9, 18), (18, 29, 38),
                    (19, 7, 18), (19, 29, 40),
                    (20, 6, 41),
                    (21, 5, 42),
                    (22, 5, 42),
                    (23, 6, 41),
                    (24, 7, 40),
                    (25, 9, 38)]
        for y, x0, x1 in shoulder:
            rect(g, x0, y, x1, y, 'b')
        top = {}
        for y, x0, x1 in shoulder:
            for x in range(x0, x1 + 1):
                top.setdefault(x, y)
        for x, y in top.items():
            px(g, x, y, 'd')

        # the seam of each arm against the body, and the outside edge of the
        # sleeve, which is the nearest thing to the light on his left
        rect(g, 11, 26, 11, 42, 'k')
        rect(g, 36, 26, 36, 42, 'k')
        rect(g, 5, 26, 5, 42, 'd')
        rect(g, 42, 26, 42, 42, 'd')

        # the creases of the wool, bent a pixel halfway down so the cloth hangs and
        # the body under it is not a barrel
        for x in (17, 30):
            for y in range(28, 34):
                px(g, x - 1, y, 'd')
                px(g, x, y, 'k')
        for x in (16, 31):
            for y in range(40, 46):
                px(g, x - 1, y, 'd')
                px(g, x, y, 'k')

        # the belt, pulled in above the hips, with a brass buckle at the middle of
        # him: a cloak without a belt is a tent
        rect(g, 12, 35, 35, 35, 'c')
        rect(g, 12, 36, 35, 37, 'e')
        rect(g, 12, 38, 35, 38, 's')
        rect(g, 21, 34, 26, 39, 'f')
        rect(g, 23, 35, 24, 38, 'k')
        rect(g, 26, 34, 26, 39, 'g')
        rect(g, 21, 39, 26, 39, 'g')

        # the head: a bald pate on a chamfered oval, the crown catching the light
        # and the far side of the skull turning away into clay, sunk so that the
        # collar comes up to the jaw and there is no neck to speak of
        dome = [(3, 20, 27), (4, 18, 29), (5, 17, 30), (6, 16, 31),
                (7, 16, 31), (8, 16, 31), (9, 16, 31), (10, 16, 31),
                (11, 16, 31), (12, 17, 30), (13, 18, 29), (14, 19, 28),
                (15, 20, 27)]
        for y, x0, x1 in dome:
            rect(g, x0, y, x1, y, 'n')
        rect(g, 21, 3, 22, 3, 'l')
        rect(g, 19, 4, 21, 4, 'l')
        for y in range(4, 14):
            px(g, 29, y, 'c')

        # the hair: grey and unkempt, a band round the sides that stands off the
        # temples in tufts and hangs past the jaw, because a bald man is not a
        # shaved one and this one has stopped caring
        rect(g, 16, 6, 17, 15, 't')
        rect(g, 30, 6, 31, 15, 't')
        for y in (13, 14, 15):
            px(g, 18, y, 't')
            px(g, 29, y, 't')
        px(g, 19, 15, 't'); px(g, 28, 15, 't')
        px(g, 15, 8, 't'); px(g, 15, 9, 't'); px(g, 15, 11, 't')
        px(g, 32, 8, 't'); px(g, 32, 9, 't'); px(g, 32, 11, 't')
        px(g, 16, 7, 'w'); px(g, 17, 6, 'w')
        px(g, 30, 6, 'w'); px(g, 31, 7, 'w')
        for y in (12, 13, 14):
            px(g, 17, y, 'd')
            px(g, 30, y, 'd')

        # the face: the brow laid over the eyes, the sockets in its shadow, the nose
        # broad and lit from the left, and the mouth shut hard -- nothing in it that
        # is not a man
        px(g, 20, 8, 'c'); px(g, 27, 8, 'c')
        rect(g, 19, 9, 21, 9, 'c')
        rect(g, 26, 9, 28, 9, 'c')
        rect(g, 19, 10, 21, 10, 'c')
        rect(g, 26, 10, 28, 10, 'c')
        px(g, 20, 10, 'k')
        px(g, 27, 10, 'k')
        rect(g, 23, 11, 24, 11, 'n')
        rect(g, 23, 12, 24, 12, 'n')
        px(g, 25, 11, 'c'); px(g, 25, 12, 'c')
        rect(g, 23, 13, 24, 13, 'c')
        rect(g, 21, 14, 26, 14, 'c')
        rect(g, 22, 14, 25, 14, 'k')

        # the beard: matted grey from the jaw down over the chest, ragged at its
        # end, the one part of him allowed to be light
        beard = [(16, 19, 28), (17, 18, 29), (18, 18, 29), (19, 19, 28),
                 (20, 19, 28), (21, 20, 27), (22, 20, 27), (23, 21, 26),
                 (24, 21, 26), (25, 22, 25), (26, 22, 25)]
        for y, x0, x1 in beard:
            rect(g, x0, y, x1, y, 't')
        for x, y in [(20, 17), (23, 18), (26, 19), (21, 21), (25, 22), (23, 24)]:
            px(g, x, y, 'w')
        for x, y in [(19, 18), (28, 18), (20, 23), (27, 21), (22, 25), (25, 26)]:
            px(g, x, y, 'd')
        px(g, 24, 17, 'l')
        px(g, 22, 22, 'l')

        # the cudgel: a crab-tree club, knotted, thickening to the heavy end, held
        # in the near fist. In frame one the whole club has swung forward off the
        # road and hangs a little ahead of him, which is the only thing in the
        # strip that says he is walking and not standing
        def cudgel(lean, lift):
            hx, hy = 41, 44
            end = 63 - lift
            span = float(end - hy)
            for y in range(hy, end + 1):
                t = (y - hy) / span
                cx = hx + int(round(lean * t * t))
                hw = 1 if t < 0.55 else (2 if t < 0.8 else 3)
                rect(g, cx - hw, y, cx + hw, y, 's')
                px(g, cx - hw, y, 'e')
                px(g, cx + hw, y, 'J')
            for ky in (hy + 4, hy + 8, hy + 12, end - 2):
                t = (ky - hy) / span
                cx = hx + int(round(lean * t * t))
                hw = 1 if t < 0.55 else (2 if t < 0.8 else 3)
                px(g, cx - hw - 1, ky, 'c')
                px(g, cx + hw + 1, ky, 'k')
        cudgel(2 if stride else 0, 2 if stride else 0)

        # the right hand: a fist closed round the shaft, the knuckles out and the
        # thumb over the wood, drawn after the club so it is the hand that wins
        rect(g, 36, 41, 42, 46, 'n')
        rect(g, 35, 42, 42, 46, 'n')
        rect(g, 36, 41, 42, 41, 'c')
        rect(g, 35, 42, 35, 46, 'c')
        rect(g, 36, 44, 41, 44, 'c')
        rect(g, 36, 46, 41, 46, 'c')
        px(g, 42, 43, 'c')
        px(g, 43, 43, 'n')

        # the left hand, open and hanging, the fingers apart: a hand the size of a
        # townsman's head, which is what makes the size of him tell
        rect(g, 4, 43, 11, 46, 'n')
        rect(g, 4, 43, 11, 43, 'c')
        px(g, 4, 46, 'c'); px(g, 11, 46, 'c')
        for x0 in (4, 7, 10):
            rect(g, x0, 47, x0 + 1, 48, 'n')
            px(g, x0 + 1, 48, 'c')

        return rows_of(g)

    return {'cellw': 48, 'h': 64,
            'frames': [build(0), build(1)]}


# ------------------------------------------------------------- the mob -----

# The objects the town brings out to the stake. Each is a one-row strip like the
# rest of the creature sheets, drawn around a hand pivot: the blitter puts the
# pivot at the watcher's hand for the facing, so a lash reaches forward, a knife
# rises straight up at the man below the post, and a lifted club sits above the
# shoulder instead of in the middle of his chest.

def _grid(lines):
    return rows_of([list(r) for r in lines])


def scourge():
    """A scourge, 20x16, three frames: coiled in the hand, lifted to lash, and
    laid out across the man at the post. The lash is pale plaited leather on a
    short dark handle, and the pivot is the hand at (4, 13)."""
    handle = [
        ".....J..............",
        ".....c..............",
        "....ee..............",
        "...Jc...............",
        "..Je................",
    ]
    f0 = [
        "....................",
        "....................",
        "....................",
        "....................",
        "....................",
        "....................",
        "....................",
        "....................",
        "....................",
        "....................",
        ".....J.lnn..........",
        ".....cn...l.........",
        "....ee.n...n........",
        "...Jc...n..n........",
        "..Je.....ln.........",
        "....................",
    ]
    f1 = [
        "....................",
        ".....nnl............",
        "....n...n...........",
        "...n.....n..........",
        "...n.....n..........",
        "..n.......n.........",
        "..n.......l.........",
        "..n.................",
        "...n................",
        "....n...............",
    ] + handle + ["...................."]
    f2 = [
        "....................",
        "....................",
        "....................",
        "....................",
        "....................",
        "..........nn........",
        ".........n..n.......",
        "........n....n......",
        ".......n......n.....",
        "......n........n....",
        ".....J..........nnll",
    ] + handle[1:] + ["...................."]
    return {'cellw': 20, 'h': 16, 'frames': [_grid(f0), _grid(f1), _grid(f2)]}


def cudgel():
    """A crab-tree cudgel, 16x18, three frames: held up at the side, raised over
    the shoulder, and swung forward and down. Knots are lit clay and the shadow
    is timber dark, so it reads oak and not a second staff."""
    f0 = [
        "................",
        ".......cc.......",
        "......ccce......",
        ".....ccceeJ.....",
        ".....cceeeJ.....",
        ".....cceeeJ.....",
        "......ceeeJ.....",
        ".......eeJ......",
        ".......eJ.......",
        "......ceJ.......",
        "......eJ........",
        ".....ceJ........",
        "....ceJ.........",
        "....eJ..........",
        "................",
        "................",
        "................",
        "................",
    ]
    f1 = [
        "...cc...........",
        "..ccce..........",
        ".ccceeJ.........",
        ".cceeeJ.........",
        ".ceeeeJ.........",
        "..eeeJ..........",
        "..ceJ...........",
        "..eJ............",
        "..cJ............",
        "..eJ............",
        "...eJ...........",
        "...ceJ..........",
        "....ceJ.........",
        "....eJ..........",
        "................",
        "................",
        "................",
        "................",
    ]
    f2 = [
        "................",
        "................",
        "................",
        "................",
        "................",
        "................",
        "................",
        "................",
        "................",
        "................",
        "................",
        "............cce.",
        "....ceJ.........",
        ".....ceJ..cceeeJ",
        "....eJ..ceeeeeeJ",
        "...........eeeeJ",
        "............eeJ.",
        "................",
    ]
    return {'cellw': 16, 'h': 18, 'frames': [_grid(f0), _grid(f1), _grid(f2)]}


def knife():
    """A knife, 10x18, three frames drawn upright because the man who uses it
    stands below the post facing up: held, drawn back, and driven up into him.
    The pivot is the grip at (5, 15)."""
    def build(tip):
        g = canvas(10, 18)
        for y in range(tip, 11):
            px(g, 4, y, 'w')
            if y > tip:
                px(g, 5, y, 't')
        rect(g, 3, 11, 6, 11, 'f')
        px(g, 4, 11, 'y')
        for y in range(12, 16):
            px(g, 4, y, 'e')
            px(g, 5, y, 'J' if y % 2 == 0 else 'e')
        rect(g, 4, 16, 5, 16, 'f')
        return rows_of(g)
    return {'cellw': 10, 'h': 18, 'frames': [build(4), build(6), build(0)]}


def halter():
    """The rope the giant leaves with them: 16x16, one frame, drawn the way the
    knife is drawn -- upright, because the game stands these things on a tile and
    the object has to read as itself.

    A noose: the standing part, the knot, and the loop open below it, because the
    whole of the offer is the size of that loop. Straw rather than iron, so it is
    the lightest thing in a stone vault and the eye finds it in the dark; two
    pixels of rope with the near edge shaded, so it still reads as rope and not as
    a ring at phone scale."""
    def loop(g, cx, cy, rx, ry):
        for y in range(16):
            for x in range(16):
                v = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2
                if 0.3 < v <= 1.0:
                    # Light from the upper left, which is where the lamp is in
                    # every plate this rope is drawn into.
                    if (x - cx) + (y - cy) * 1.7 < -0.6:
                        px(g, x, y, 'n')
                    elif (y - cy) > ry * 0.35:
                        px(g, x, y, 'e')
                    else:
                        px(g, x, y, 'c')

    g = canvas(16, 16)
    for y in range(0, 5):        # the standing part, held up out of frame
        px(g, 7, y, 'n')
        px(g, 8, y, 'c')
    rect(g, 5, 5, 9, 7, 'c')     # the knot, clumped where the rope turns back
    rect(g, 5, 5, 7, 5, 'n')
    px(g, 7, 6, 'e')
    px(g, 5, 7, 'e')
    px(g, 9, 7, 'e')
    loop(g, 7, 11, 4.2, 3.2)     # and the noose, open
    return {'cellw': 16, 'h': 16, 'frames': [rows_of(g)]}


def vial():
    """The phial that came with the knife: 16x16, one frame, standing on the
    floor. Deep red under glass, corked, as wide as a thumb.

    Glass is the one transparent thing in the vault, so the body is drawn as its
    outline with the draught inside it: a lit wall down the left, a deep wall down
    the right and under the base, and one line of red catching the light where the
    level sits. The cork is straw and clay like everything else the giant owns."""
    g = canvas(16, 16)
    spans = {3: (7, 8), 4: (7, 8), 5: (7, 8),
             6: (6, 9), 7: (5, 10),
             13: (5, 10), 14: (6, 9)}
    for y in range(8, 13):
        spans[y] = (4, 11)                   # the belly
    for y, (x0, x1) in spans.items():
        for x in range(x0, x1 + 1):
            g[y][x] = 'm'
    for y, (x0, x1) in spans.items():
        px(g, x0, y, 'U' if y < 11 else 'V')  # lit wall left, deep wall under
        px(g, x1, y, 'V')
    for y in range(8, 11):
        px(g, 5, y, 'r')                     # the level, catching the light
    px(g, 6, 9, 'r')
    px(g, 7, 9, 'r')
    px(g, 8, 9, 'r')
    px(g, 9, 9, 'r')
    # The cork, seated in the neck with its rim standing proud of it.
    rect(g, 6, 1, 9, 2, 'c')
    rect(g, 6, 1, 9, 1, 'n')
    px(g, 6, 2, 'e')
    px(g, 9, 2, 'e')
    px(g, 7, 0, 'n')
    px(g, 8, 0, 'c')
    return {'cellw': 16, 'h': 16, 'frames': [rows_of(g)]}


def sword():
    """A townsman's arming sword, 18x20, three frames: at rest by his side, lifted
    high, and thrust out level to the right. Steel is pewter two-tone with brass
    guard and pommel; the pivot is the grip at (4, 16)."""
    def upright(top):
        g = canvas(18, 20)
        for y in range(top, top + 9):
            px(g, 4, y, 'w')
            px(g, 5, y, 't')
        rect(g, 2, top + 9, 7, top + 9, 'f')
        px(g, 2, top + 9, 'y')
        px(g, 7, top + 9, 'y')
        for y in range(top + 10, top + 14):
            px(g, 4, y, 'e')
            px(g, 5, y, 'J' if (y - top) % 2 == 0 else 'e')
        rect(g, 4, top + 14, 5, top + 14, 'f')
        return rows_of(g)

    def thrust():
        g = canvas(18, 20)
        rect(g, 2, 15, 3, 16, 'f')
        rect(g, 4, 15, 5, 16, 'e')
        px(g, 4, 16, 'J')
        rect(g, 6, 13, 7, 18, 'f')
        px(g, 6, 13, 'y')
        px(g, 6, 18, 'y')
        for x in range(8, 17):
            px(g, x, 15, 'w')
            px(g, x, 16, 't')
        px(g, 17, 15, 'l')
        return rows_of(g)

    return {'cellw': 18, 'h': 20, 'frames': [upright(4), upright(0), thrust()]}


def stone():
    """A stone in the air, 6x6, four tumble frames: a dark-rimmed cobble with the
    lit face turning through the throw so it catches the eye against the crowd."""
    frames = [
        [
            "..kk..",
            ".kwtk.",
            "kwwttk",
            "kwttdk",
            ".ktdk.",
            "..kk..",
        ],
        [
            "..kk..",
            ".ktwk.",
            "kttwwk",
            "kttwdk",
            ".ktdk.",
            "..kk..",
        ],
        [
            "..kk..",
            ".ktdk.",
            "kttwdk",
            "ktwwtk",
            ".kwtk.",
            "..kk..",
        ],
        [
            "..kk..",
            ".kwtk.",
            "kwwtdk",
            "ktwtdk",
            ".ktdk.",
            "..kk..",
        ],
    ]
    return {'cellw': 6, 'h': 6, 'frames': [_grid(f) for f in frames]}


def stone_hit():
    """Where a stone lands, 10x8, three frames: a puff of pale dust and chips
    opening out and thinning, drawn at the point of impact."""
    frames = [
        [
            "..........",
            "...l..w...",
            "..lwttl...",
            "..wtllw...",
            "...lttl...",
            "....l.....",
            "...w..l...",
            "..........",
        ],
        [
            "..l..w..l.",
            ".w.l.tt.l.",
            "..lw.tt.lw",
            ".w.tl..l.w",
            "..l.ltt.l.",
            ".w.l.tt.w.",
            "..l..w..l.",
            "..........",
        ],
        [
            ".l...w...l",
            "...l..t...",
            ".w..l..l..",
            "...t...w..",
            ".l..w..l..",
            "...l..t...",
            ".w...l...w",
            "..........",
        ],
    ]
    return {'cellw': 10, 'h': 8, 'frames': [_grid(f) for f in frames]}


def imp():
    """A small imp of the mouth of hell, 24x24, two frames: crouched with its knees
    up, a pair of bone horns sweeping back off the brow, two lit eyes and claws on
    the forward hand. Bunyan never numbers these -- the men coming out of the valley
    counted only hobgoblins, satyrs and dragons and left the rest of the noise
    uncounted -- so they are drawn small enough to crowd a bank. Facing right; the
    world flips them, and the second frame bobs at the knees and opens the claws."""
    def build(step):
        g = canvas(24, 24)
        # the tail curling behind, with a lit tip
        for x, y in ((5, 15), (4, 14), (3, 13), (3, 12)):
            px(g, x, y, 'J')
        px(g, 2, 11, 'r')
        # the far leg, drawn first
        blob(g, 9 - step, 19, 2, 3, 'J')
        rect(g, 8 - step, 21, 9 - step, 23, 'J')
        px(g, 7 - step, 23, 'l')
        # haunch, back and shoulders, hunched forward over the knees
        blob(g, 11, 16, 5, 5, 'J')
        blob(g, 11, 16, 4, 4, 'e')
        blob(g, 9, 13, 4, 3, 'J')
        blob(g, 9, 14, 3, 2, 'e')
        # the near leg stepping
        rect(g, 13 + step, 19, 14 + step, 23, 'J')
        px(g, 12 + step, 23, 'l')
        px(g, 15 + step, 23, 'l')
        # the head, low and thrust forward
        blob(g, 15, 10, 4, 3, 'J')
        blob(g, 15, 10, 3, 2, 'e')
        # horns: two sweeps of bone up and back off the brow
        for x, y in ((13, 7), (12, 6), (11, 5), (10, 4), (9, 3)):
            px(g, x, y, 'l')
        for x, y in ((15, 6), (14, 5), (13, 4), (12, 3)):
            px(g, x, y, 'n')
        # pointed ear, and one lit eye under the horn
        px(g, 12, 9, 'J')
        px(g, 16, 10, 'y')
        px(g, 17, 10, 'r')
        # jaw and its two teeth
        rect(g, 16, 12, 19, 12, 'J')
        px(g, 17, 12, 'l')
        px(g, 19, 12, 'l')
        # the near arm reaching for him, claws out
        ax = 17 + step
        blob(g, ax, 14, 2, 3, 'J')
        px(g, ax + 2, 16, 'l')
        px(g, ax + 2, 18, 'l')
        px(g, ax + 1, 19, 'l')
        return rows_of(g)
    return {'cellw': 24, 'h': 24, 'frames': [build(0), build(1)]}


def hobgoblin():
    """One of the valley's hobgoblins, 32x32, two frames: a hunched, long-armed
    thing with pointed ears and two coal-red eyes. Facing right; the world flips
    him when he walks west."""
    def build(step):
        g = canvas(32, 32)
        # the arm and leg on the far side, drawn first
        blob(g, 10 - step, 20, 3, 6, 'J')
        blob(g, 9 - step, 26, 3, 2, 'J')
        px(g, 7 - step, 28, 'l')
        px(g, 9 - step, 28, 'l')
        lx = 11 - step * 2
        rect(g, lx, 24, lx + 3, 29, 'e')
        rect(g, lx - 1, 29, lx + 4, 31, 'J')
        px(g, lx - 1, 31, 'l')
        px(g, lx + 4, 31, 'l')
        rx = 19 + step * 2
        rect(g, rx, 24, rx + 3, 29, 'e')
        rect(g, rx - 1, 29, rx + 4, 31, 'J')
        px(g, rx - 1, 31, 'l')
        px(g, rx + 4, 31, 'l')
        # the hunched trunk and the hump behind the shoulders
        blob(g, 16, 20, 8, 7, 'J')
        blob(g, 16, 20, 7, 6, 'e')
        blob(g, 18, 20, 4, 5, 'c')
        blob(g, 10, 17, 4, 5, 'J')
        blob(g, 10, 17, 3, 4, 'e')
        for sx, sy in [(6, 14), (6, 16), (7, 12), (8, 15), (8, 18), (5, 18)]:
            px(g, sx, sy, 'J')
        # head, and a pair of bone horns off the brow curling up and back over the
        # skull. The horns are what tells a hobgoblin from a hunchback at a glance:
        # the ears alone read as a man's, from this distance, in this dark.
        blob(g, 22, 11, 6, 5, 'J')
        blob(g, 22, 11, 5, 4, 'e')
        blob(g, 24, 11, 3, 3, 'c')
        for hx, hy in [(20, 6), (19, 5), (19, 4), (18, 3), (17, 2),
                       (25, 5), (26, 4), (26, 3), (27, 2)]:
            px(g, hx, hy, 'l')
        px(g, 16, 2, 'n')
        px(g, 16, 1, 'n')
        px(g, 28, 2, 'n')
        px(g, 29, 2, 'n')
        # the pointed ears left small, under the horns
        px(g, 17, 8, 'J')
        px(g, 16, 9, 'J')
        px(g, 28, 8, 'J')
        px(g, 29, 9, 'J')
        # two lit eyes under the brow
        px(g, 21, 10, 'r')
        px(g, 22, 10, 'y')
        px(g, 25, 10, 'y')
        px(g, 26, 10, 'r')
        rect(g, 21, 14, 26, 14, 'J')
        px(g, 22, 14, 'l')
        px(g, 24, 14, 'l')
        px(g, 26, 14, 'l')
        # the near arm swinging with the step
        ax = 22 + step
        blob(g, ax, 18, 3, 5, 'J')
        blob(g, ax + 1, 22, 3, 5, 'e')
        blob(g, ax + 3, 25 + step, 3, 2, 'J')
        px(g, ax + 5, 27 + step, 'l')
        px(g, ax + 3, 27 + step, 'l')
        return rows_of(g)
    return {'cellw': 32, 'h': 32, 'frames': [build(0), build(1)]}


def satyr():
    """One of the satyrs in the reeds, 32x40, two frames: a dark faun on goat
    legs, bone horns curling back and pale amber eyes. Facing right."""
    def build(step):
        g = canvas(32, 40)
        # tail tuft behind the haunch
        blob(g, 5, 26, 3, 2, 'J')
        px(g, 3, 25, 'n')
        px(g, 4, 24, 'c')
        # goat legs, bent, with cloven hooves
        bx = 10 - step * 2
        fx = 19 + step * 2
        for x0 in (bx, fx):
            blob(g, x0 + 2, 33, 3, 4, 'J')
            rect(g, x0 + 1, 35, x0 + 3, 38, 'e')
            rect(g, x0, 38, x0 + 4, 39, 'J')
            px(g, x0 + 1, 39, 'l')
            px(g, x0 + 3, 39, 'l')
        # shaggy haunch and body
        blob(g, 13, 28, 7, 6, 'J')
        blob(g, 13, 28, 6, 5, 'c')
        blob(g, 18, 23, 6, 7, 'J')
        blob(g, 18, 23, 5, 6, 'e')
        blob(g, 20, 22, 3, 4, 'c')
        for sx, sy in [(7, 27), (8, 30), (10, 32), (13, 33), (16, 33), (19, 32)]:
            px(g, sx, sy, 'n')
        # head
        blob(g, 23, 12, 5, 5, 'J')
        blob(g, 23, 12, 4, 4, 'e')
        blob(g, 25, 12, 3, 3, 'c')
        # bone horns off the brow, thick where they leave the skull and curling up
        # and back with a pale tip. At this size they are the whole difference
        # between a faun and a fiend, and a faun is not what stands in this valley.
        for hx, hy in [(20, 7), (19, 7), (19, 6), (18, 5), (17, 4), (16, 3),
                       (26, 7), (27, 7), (27, 6), (28, 5), (28, 4)]:
            px(g, hx, hy, 'l')
        for hx, hy in [(15, 2), (15, 3), (29, 3), (29, 2)]:
            px(g, hx, hy, 'n')
        # pointed ear and amber eye
        px(g, 18, 11, 'J')
        px(g, 17, 12, 'J')
        px(g, 24, 11, 'y')
        px(g, 25, 11, 'r')
        # long beard
        for y, x0, x1 in [(15, 21, 24), (16, 21, 24), (17, 21, 23), (18, 21, 23), (19, 22, 23), (20, 22, 22)]:
            for x in range(x0, x1 + 1):
                px(g, x, y, 'l' if (x + y) % 2 else 'n')
        # near arm reaching forward
        ax = 23 + step
        blob(g, ax, 21, 3, 4, 'J')
        blob(g, ax + 1, 23, 3, 3, 'e')
        blob(g, ax + 3, 25, 2, 2, 'J')
        px(g, ax + 4, 26, 'l')
        px(g, ax + 2, 26, 'l')
        return rows_of(g)
    return {'cellw': 32, 'h': 40, 'frames': [build(0), build(1)]}


def pit_dragon():
    """A dragon of the pit, 48x48, two frames: a low wingless wyrm with an
    ember-lit maw and smoke behind the jaw. Facing right; the mouth opens on the
    second frame."""
    def build(step):
        g = canvas(48, 48)
        # tail curling out behind
        blob(g, 7, 40, 5, 3, 'J')
        blob(g, 3, 42, 3, 2, 'J')
        blob(g, 7, 40, 4, 2, 'd')
        px(g, 2, 43, 't')
        # crouched body
        blob(g, 21, 38, 15, 7, 'J')
        blob(g, 21, 38, 14, 6, 'd')
        blob(g, 20, 36, 10, 3, 't')
        # dark spines along the back
        for sx in (10, 15, 20, 25, 30):
            px(g, sx, 31, 'J')
            px(g, sx + 1, 30, 'J')
            px(g, sx, 32, 't')
        # belly plates
        for px_, py_ in [(12, 42), (16, 42), (20, 42), (24, 42), (28, 42),
                         (14, 41), (18, 41), (22, 41), (26, 41)]:
            px(g, px_, py_, 'e')
            px(g, px_ + 1, py_, 'c')
        # neck rising to the head
        blob(g, 34, 29, 6, 9, 'J')
        blob(g, 34, 29, 5, 8, 'd')
        # front leg and claws
        rect(g, 28, 40, 32, 45, 'J')
        rect(g, 29, 40, 31, 44, 'd')
        for cx in (27, 30, 33):
            px(g, cx, 46, 'J')
            px(g, cx, 45, 'l')
        # head
        blob(g, 41, 15, 6, 5, 'J')
        blob(g, 41, 15, 5, 4, 'd')
        # bone horns, thick at the brow and sweeping up and back off the skull. The
        # old pair was drawn in the same timber colour as the head and a single
        # pixel wide, so the head read as a spiny lump; bone at this size is the
        # only thing that says horn rather than scale.
        for hx, hy in [(38, 10), (37, 9), (37, 8), (37, 7), (38, 6), (38, 5), (39, 4),
                       (44, 10), (45, 9), (45, 8), (46, 7), (46, 6), (47, 5)]:
            px(g, hx, hy, 'l')
        for hx, hy in [(39, 3), (39, 4), (47, 4), (47, 5)]:
            px(g, hx, hy, 'n')
        # ember eye, two pixels of it so it burns at a distance
        px(g, 42, 13, 'y')
        px(g, 43, 13, 'y')
        if step == 0:
            # maw shut with a seam of embers
            rect(g, 39, 18, 46, 19, 'J')
            px(g, 41, 18, 'r')
            px(g, 43, 18, 'y')
            px(g, 45, 18, 'r')
        else:
            # maw open, furnace light inside
            rect(g, 38, 18, 47, 21, 'J')
            rect(g, 40, 19, 46, 20, 'r')
            rect(g, 41, 19, 45, 20, 'f')
            rect(g, 42, 19, 44, 20, 'y')
            # teeth
            for tx in (39, 42, 45):
                px(g, tx, 18, 'l')
            px(g, 46, 22, 'r')
            px(g, 47, 21, 'y')
            px(g, 47, 23, 'f')
        return rows_of(g)
    return {'cellw': 48, 'h': 48, 'frames': [build(0), build(1)]}


def pit_fire():
    """The mouth of hell, 48x40, four frames: smouldering coals, a rising flare,
    two tall sheets of flame and smoke, and the fire leaning out toward the road.
    The frames step on the prop's own `anim` clock."""
    def tongue(g, cx, base, height, width, lean, phase):
        for t in range(height):
            y = base - t
            frac = t / max(1, height - 1)
            wobble = (1 if (t + phase) % 5 < 2 else 0) - (1 if (t + phase) % 7 == 0 else 0)
            center = cx + int(round(lean * frac)) + wobble
            half = max(0, int(round((width / 2.0) * (1 - frac) ** 0.65)))
            for x in range(center - half, center + half + 1):
                px(g, x, y, 'r')
            if half >= 1:
                for x in range(center - half + 1, center + half):
                    px(g, x, y, 'f')
            if half >= 2 and frac < 0.72:
                for x in range(center - half + 2, center + half - 1):
                    px(g, x, y, 'y')

    def build(frame):
        g = canvas(48, 40)
        # the coal bed at the pit's lip
        blob(g, 24, 38, 16, 3, 'J')
        blob(g, 24, 38, 14, 2, 'r')
        for x in range(13, 36, 3):
            px(g, x, 38, 'f')
            px(g, x + 1, 38, 'y')
        if frame == 0:
            tongue(g, 17, 37, 8, 5, -1, 0)
            tongue(g, 24, 37, 11, 6, 0, 2)
            tongue(g, 31, 37, 7, 5, 1, 4)
            px(g, 22, 25, 'y')
            px(g, 27, 23, 'f')
        elif frame == 1:
            tongue(g, 15, 37, 13, 6, -2, 1)
            tongue(g, 23, 37, 18, 8, 0, 0)
            tongue(g, 32, 37, 12, 6, 2, 3)
            px(g, 19, 18, 'y')
            px(g, 28, 16, 'r')
            px(g, 35, 19, 'f')
        elif frame == 2:
            tongue(g, 13, 37, 20, 7, -3, 2)
            tongue(g, 22, 37, 28, 10, -1, 0)
            tongue(g, 31, 37, 23, 8, 2, 4)
            tongue(g, 38, 37, 16, 6, 3, 1)
            # smoke lifting off the tops
            blob(g, 16, 9, 6, 4, 't')
            blob(g, 27, 5, 7, 4, 'd')
            blob(g, 36, 10, 5, 3, 't')
            px(g, 24, 3, 'l')
            px(g, 31, 2, 'l')
            for sx, sy in [(12, 4), (20, 2), (33, 6), (40, 5)]:
                px(g, sx, sy, 'y')
                px(g, sx + 1, sy + 2, 'f')
        else:
            tongue(g, 15, 37, 22, 7, -7, 1)
            tongue(g, 25, 37, 30, 10, -9, 3)
            tongue(g, 34, 37, 24, 8, -6, 0)
            tongue(g, 40, 37, 17, 6, 2, 2)
            blob(g, 18, 8, 6, 4, 'd')
            blob(g, 28, 4, 7, 4, 't')
            blob(g, 37, 9, 5, 3, 'd')
            for sx, sy in [(10, 16), (12, 12), (8, 21), (20, 7), (29, 1), (38, 4), (42, 13)]:
                px(g, sx, sy, 'y')
                px(g, sx - 1, sy + 2, 'f')
        return rows_of(g)
    return {'cellw': 48, 'h': 40, 'frames': [build(0), build(1), build(2), build(3)]}


def quag_bubbles():
    """A patch of the quag breathing, 12x8, three frames: pale bubbles and mud
    ripples over the black water."""
    frames = [
        [
            "............",
            "............",
            "...ll..ll...",
            "..l..ll..l..",
            "...ee..ee...",
            "....ssss....",
            "............",
            "............",
        ],
        [
            "............",
            "...l....l...",
            "..l..ll..l..",
            "..l.l..l.l..",
            "...l.e..l...",
            "....eeee....",
            ".....ss.....",
            "............",
        ],
        [
            "............",
            "............",
            "..l..l..l...",
            ".l..l..l..l.",
            "..e..e..e...",
            "....ssss....",
            "............",
            "............",
        ],
    ]
    return {'cellw': 12, 'h': 8, 'frames': [_grid(f) for f in frames]}


def doubting_castle():
    """Doubting Castle from its own meadow, 160x80: two battlemented towers and
    a curtain wall, with a taller gatehouse over the dark arched gate and one lit
    keep window above it. The masonry is the same cold stone as the castle's own
    atlas, a 6x4 block pattern with staggered joints, so the outside and the room
    inside are one building. One frame: a castle does not walk."""
    W, H = 160, 80
    m = [[False] * W for _ in range(H)]

    def mrect(x0, y0, x1, y1):
        for y in range(max(0, y0), min(H, y1 + 1)):
            for x in range(max(0, x0), min(W, x1 + 1)):
                m[y][x] = True

    # Towers at either hand, each with three merlons, and the curtain wall
    # between them with its own run of seven.
    mrect(4, 16, 38, 79)
    for x0 in (6, 19, 32):
        mrect(x0, 8, x0 + 6, 15)
    mrect(121, 16, 155, 79)
    for x0 in (121, 134, 147):
        mrect(x0, 8, x0 + 6, 15)
    mrect(38, 36, 121, 79)
    for x0 in range(38, 117, 12):
        mrect(x0, 28, x0 + 6, 35)
    # The gatehouse stands proud of the wall between the towers.
    mrect(58, 12, 102, 79)
    for x0 in (58, 70, 82, 94):
        mrect(x0, 4, x0 + 7, 11)

    g = canvas(W, H)
    for y in range(H):
        for x in range(W):
            if not m[y][x]:
                continue
            row = y // 4
            off = 4 if row % 2 else 0
            if y % 4 == 3 or (x + off) % 8 == 0:
                g[y][x] = 'q'
            else:
                h = ((x * 73856093) ^ (y * 19349663) ^ (row * 83492791)) & 0xffffffff
                h = (h * 2654435761) & 0xffffffff
                p = ((h >> 9) & 0x3fff) / 16383.0
                if p > 0.82:
                    g[y][x] = 't'
                elif p < 0.16:
                    g[y][x] = 'Q'
                else:
                    g[y][x] = 'd'

    # One-pixel ink outline round the silhouette, so the building stands out
    # from the meadow rather than dissolving into it.
    for y in range(H):
        for x in range(W):
            if not m[y][x]:
                continue
            edge = False
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                xx, yy = x + dx, y + dy
                if xx < 0 or xx >= W or yy < 0 or yy >= H or not m[yy][xx]:
                    edge = True
                    break
            if edge:
                g[y][x] = 'k'

    cx = 80

    def half(y, r):
        if y >= 56:
            return r
        dy = 56 - y
        if dy >= r:
            return -1
        return int(math.sqrt(r * r - dy * dy))

    # The arch: a pale stone frame, then the dark mouth, then the raised
    # portcullis caught in the top of it.
    for y in range(39, H):
        ho = half(y, 17)
        if ho >= 0:
            rect(g, cx - ho, y, cx + ho, y, 't')
    for y in range(40, H):
        ho = half(y, 17)
        if ho >= 0:
            g[y][cx - ho] = 'w'
            g[y][cx + ho] = 'k'
    for y in range(42, H):
        hi = half(y, 14)
        if hi >= 0:
            rect(g, cx - hi, y, cx + hi, y, 'k')
    for bx in range(67, 95, 4):
        for y in range(42, 53):
            hi = half(y, 14)
            if hi >= 0 and abs(bx - cx) <= hi:
                g[y][bx] = 'd'
    for y in (46, 51):
        hi = half(y, 14)
        if hi >= 0:
            rect(g, cx - hi, y, cx + hi, y, 'd')
            for bx in range(67, 95, 4):
                g[y][bx] = 'k'

    # The lit keep window, high over the gate: a narrow arched light in the
    # gatehouse, the one warm thing in the masonry.
    for y in range(17, 34):
        hw = 3 if y in (17, 33) else (5 if y in (18, 32) else 6)
        rect(g, cx - hw, y, cx + hw, y, 'J')
    for y in range(19, 32):
        hw = 2 if y in (19, 31) else (4 if y in (20, 30) else 5)
        rect(g, cx - hw, y, cx + hw, y, 'y' if y < 29 else 'f')
    rect(g, cx, 20, cx, 31, 'J')
    rect(g, cx - 5, 26, cx + 5, 26, 'J')

    # Arrow loops in the towers.
    for sx in (21, 137):
        rect(g, sx, 28, sx + 1, 42, 'k')
        rect(g, sx - 2, 34, sx + 3, 35, 'k')

    return {'cellw': W, 'h': H, 'frames': [rows_of(g)]}


CREATURES = {
    'dog': dog(),
    'cat': cat(),
    'chicken': chicken(),
    'sheep': sheep(),
    'carriage': carriage(),
    'burden': burden(),
    'handcart': handcart(),
    'candle': candle(),
    'stall': stall(),
    'hoop': hoop(),
    'bucket': bucket(),
    'cage': cage(),
    'stocks': stocks(),
    'chain': chain(),
    'stake': stake(),
    'despair': despair(),
    'doubting_castle': doubting_castle(),
    'scourge': scourge(),
    'cudgel': cudgel(),
    'knife': knife(),
    'halter': halter(),
    'vial': vial(),
    'sword': sword(),
    'stone': stone(),
    'stone_hit': stone_hit(),
    'hobgoblin': hobgoblin(),
    'satyr': satyr(),
    'pit_dragon': pit_dragon(),
    'imp': imp(),
    'pit_fire': pit_fire(),
    'quag_bubbles': quag_bubbles(),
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
