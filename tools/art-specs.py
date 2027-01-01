#!/usr/bin/env python3
"""Sprite specs: the single source of truth for Pivxel draw_map calls.

    python3 tools/art-specs.py check                 # validate every grid, print a summary
    python3 tools/art-specs.py sheet <name>          # print every cell of a figure's sheet
    python3 tools/art-specs.py rows <name> <cell>    # print one cell (front-stand, side-step, ...)
    python3 tools/art-specs.py band <name> <0|1|2> [first last]
                                                    # print one sheet row as draw_map rows,
                                                    # optionally only a strip of it
    python3 tools/art-specs.py verify <png> <name>   # pixel-diff an export against the spec

A figure is one PNG, a 3x4 grid of 24x32 cells:

    row 0  front    col 0 stand   col 1 step    col 2 expression   col 3 step, other foot
    row 1  back     col 0 stand   col 1 step    col 2 unused       col 3 step, other foot
    row 2  side     col 0 stand   col 1 step    col 2 unused       col 3 step, other foot
                                                   (drawn facing right)

The PNG must be 96x96 RGBA, straight from Pivxel export_png (scale 1). Only the
front-stand cell carries a face, so an expression is that cell re-drawn; the walk
frames keep a neutral face because a walking figure is not the one talking.

The two step columns are the two contacts of one stride: the left foot forward and
the right. The blitter walks 1 -> 0 -> 3 -> 0, so the stand cell is the passing pose
between the contacts, which is what makes a two-frame shuffle read as a walk.
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

import check_art

CELL_W = 24
CELL_H = 32
COLS = 4
SHEET_W = CELL_W * COLS
SHEET_H = CELL_H * 3

# Symbols are resolved per figure, so the same grid can be a linen tunic on one
# body and a red dress on another.
K = '#0d0b0f'
# The sclera. Without a light pixel in the eye, a face this small is all dark
# dashes and reads as lines instead of a person.
EYE = '#e6dbc4'


def _runs(row):
    out = []
    run = None
    for x, ch in enumerate(row):
        if ch != '.':
            if run is None:
                run = x
        elif run is not None:
            out.append((run, x - 1))
            run = None
    if run is not None:
        out.append((run, len(row) - 1))
    return out


def step(rows, moves, lift=None, leg_start=24):
    """One contact of a stride: the two legs move in opposite directions, and the
    leg named by `lift` comes off the ground.

    The old frame splayed both legs out and then drew both back in, so the pair
    moved as one mass and every walk read as a single leg going round. A contact
    has to show one foot planted and one lifted: the legs take separate offsets,
    and the lifted leg's bottom two rows are dropped so the boot leaves the floor.
    The stand cell between the two contacts is the pass, with the whole body a
    pixel up.
    """
    # The lowest row each leg reaches in the standing cell, so a lifted foot comes
    # off the floor whatever height the body stands at.
    lows = {}
    for y in range(leg_start, len(rows)):
        for i in range(len(_runs(rows[y]))):
            lows[i] = y
    out = list(rows[:leg_start])
    for y in range(leg_start, len(rows)):
        # Each leg is painted from the span it occupies in the standing cell. Two
        # legs that touch once they have moved must not be read back as one run,
        # which is why this does not shift the row and then erase from the result.
        line = ['.'] * len(rows[y])
        for i, (a, b) in enumerate(_runs(rows[y])):
            if lift is not None and i == lift and y >= lows.get(lift, len(rows)) - 1:
                continue
            dx = moves[i] if i < len(moves) else 0
            for x in range(a, b + 1):
                nx = x + dx
                if 0 <= nx < len(line):
                    line[nx] = rows[y][x]
        out.append(''.join(line))
    return out


def stride(rows, split, lift='neg', leg_start=24):
    """A profile stride: the standing leg is painted twice, once forward and once
    back.

    A profile cannot show two legs side by side, so both contacts are built from
    the one leg a profile can draw. The offset grows from nothing at the hip, which
    keeps the thighs together and separates only the feet, and the boot of the leg
    named by `lift` is cut short where it leaves the ground. That lifted boot is
    the whole difference between the two contacts -- the legs themselves occupy the
    same span in both, as they do in a real stride seen from the side.
    """
    low = leg_start
    for y in range(leg_start, len(rows)):
        if _runs(rows[y]):
            low = y
    # The row where the leg stops being a leg and becomes a foot: the first one
    # drawn wider than the one above it. A skirt has no such row, and its whole
    # band swings.
    first = _runs(rows[leg_start])
    ref = first[0][1] - first[0][0] if first else 0
    foot = leg_start
    for y in range(leg_start, low + 1):
        runs = _runs(rows[y])
        if runs and runs[0][1] - runs[0][0] > ref:
            foot = y
            break
    knee = max(1, foot - leg_start)
    out = list(rows[:leg_start])
    for y in range(leg_start, len(rows)):
        runs = _runs(rows[y])
        if not runs:
            out.append(rows[y])
            continue
        line = ['.'] * len(rows[y])
        # The trailing leg goes down first, so the leading leg's outline keeps the
        # edge where the two overlap.
        for side in ('neg', 'pos'):
            if side == lift and y >= low - 1:
                continue
            d = -split if side == 'neg' else split
            shift = d if y >= foot else int(round(d * (y - leg_start) / knee))
            for a, b in runs:
                for x in range(a, b + 1):
                    nx = x + shift
                    if 0 <= nx < len(line):
                        line[nx] = rows[y][x]
        out.append(''.join(line))
    return out


def to_back(front, head_rows=(3, 12)):
    """The back view: the same silhouette with the face covered by hair.

    Only the head band is converted, because `s` also shades the neck below it
    and the jaw should stay skin from behind. Eyes and tears turn to hair too:
    a sclera left on the back of the head reads as a hole.
    """
    first, last = head_rows
    out = []
    for y, row in enumerate(front):
        if first <= y <= last:
            out.append(row.replace('S', 'H').replace('s', 'h')
                          .replace('p', 'H').replace('w', 'H')
                          .replace('m', 'H')
                          .replace('e', 'H'))
        else:
            out.append(row)
    return out


# ---------------------------------------------------------------------------
# Bodies. `T` tunic, `t` tunic shadow, `L` legs, `B` boots, `H` hair, `h` hair
# shadow, `S` skin, `s` skin shadow, k ink. A figure supplies the colours.
# ---------------------------------------------------------------------------

ADULT_FRONT = [
    '........................',
    '........................',
    '........kkkkkkkk........',
    '.......kHHHHHHHHk.......',
    '......kHHHHHHHHHHk......',
    '......kHSSSSSSSSHk......',
    '......kSShhSShhSSk......',
    '......kSwpwSSwpwSk......',
    '......kSSSSssSSSSk......',
    '......kSSSSSSSSSSk......',
    '......kSSSmmmmSSSk......',
    '......kSSSSSSSSSSk......',
    '.......kssssssssk.......',
    '........kkkkkkkk........',
    '..........kssk..........',
    '.....kkTTTTTTTTTTkk.....',
    '....kTTTTTTTTTTTTTTk....',
    '....kTTTTTTTTTTTTTTk....',
    '....kTTTTTTTTTTTTTTk....',
    '....kTTTTTTTTTTTTTTk....',
    '....kTTTTTTTTTTTTTTk....',
    '....kttttttttttttttk....',
    '....kTTTTTTTTTTTTTTk....',
    '.....kTTTTTTTTTTTTk.....',
    '.......kLLk..kLLk.......',
    '.......kLLk..kLLk.......',
    '.......kLLk..kLLk.......',
    '.......kLLk..kLLk.......',
    '......kBBBk..kBBBk......',
    '......kBBBk..kBBBk......',
    '......kBBBk..kBBBk......',
    '......kkkkk..kkkkk......',
]

ADULT_SIDE = [
    '........................',
    '........................',
    '........kkkkkkkk........',
    '.......kHHHHHHHHk.......',
    '.......kHHHHHHHHk.......',
    '.......kHSSSSSSSk.......',
    '.......kHSSkSSSSk.......',
    '.......kHSSSSSSSSk......',
    '.......kSSSSSSSSSk......',
    '.......kSSSSSSk.........',
    '.......kSSkkkSk.........',
    '.......kssssssk.........',
    '.......kkkkkkkk.........',
    '..........kssk..........',
    '..........kssk..........',
    '......kkTTTTTTkk........',
    '.....kTTTTTTTTTTk.......',
    '.....kTTTTTTTTTTk.......',
    '.....kTTTTTTTTTTk.......',
    '.....kTTTTTTTTTTk.......',
    '.....kTTTTTTTTTTk.......',
    '.....kttttttttttk.......',
    '.....kTTTTTTTTTTk.......',
    '......kTTTTTTTTk........',
    '........kLLk............',
    '........kLLk............',
    '........kLLk............',
    '........kLLk............',
    '.......kBBBk............',
    '.......kBBBk............',
    '.......kBBBk............',
    '.......kkkkk............',
]

# A woman's dress: the tunic runs to the ankles and only the boots show.
WOMAN_FRONT = [
    '........................',
    '........................',
    '........kkkkkkkk........',
    '.......kHHHHHHHHk.......',
    '......kHHHHHHHHHHk......',
    '......kHSSSSSSSSHk......',
    '......kSShhSShhSSk......',
    '......kSwpwSSwpwSk......',
    '......kSSSSssSSSSk......',
    '......kSSSSSSSSSSk......',
    '......kSSSmmmmSSSk......',
    '......kSSSSSSSSSSk......',
    '.......kssssssssk.......',
    '........kkkkkkkk........',
    '..........kssk..........',
    '.....kkTTTTTTTTTTkk.....',
    '....kTTTTTTTTTTTTTTk....',
    '....kTTTTTTTTTTTTTTk....',
    '....kTTTTTTTTTTTTTTk....',
    '....kTTTTTTTTTTTTTTk....',
    '....kTTTTTTTTTTTTTTk....',
    '.....kTTTTTTTTTTTTk.....',
    '.....kTTTTTTTTTTTTk.....',
    '....kTTTTTTTTTTTTTTk....',
    '....kTTTTTTTTTTTTTTk....',
    '...kTTTTTTTTTTTTTTTTk...',
    '...kTTTTTTTTTTTTTTTTk...',
    '...kttttttttttttttttk...',
    '....kBBBk....kBBBk......',
    '....kBBBk....kBBBk......',
    '....kBBBk....kBBBk......',
    '....kkkkk....kkkkk......',
]


# A robe: the woman's dress is already a floor-length garment, so the men who
# wear one borrow it with a belt at the waist. At twelve pixels across a belt is
# the only thing that tells a man's robe from a woman's gown.
def belt(rows, y=21):
    out = list(rows)
    out[y] = out[y].replace('T', 'q')
    return out


ROBED_FRONT = belt(WOMAN_FRONT)

# The same robe in profile: the standing man's torso, then a skirt where his legs
# were, hemmed at the ankle to match the front.
ROBED_SIDE = ADULT_SIDE[:24] + [
    '.....kTTTTTTTTTTk.......',
    '.....kTTTTTTTTTTk.......',
    '.....kTTTTTTTTTTk.......',
    '.....kttttttttttk.......',
    '.......kBBk.............',
    '.......kBBk.............',
    '.......kBBk.............',
    '.......kkkk.............',
]

# Lot's wife: the roadside monument on the plain beyond the fair, a woman caught
# mid-turn and turned to salt. Her own body, not a white recolor of the town's
# women: a hooded robe with her hands folded across the front and a hem that
# flares at the base like a casting, so the white silhouette reads as a statue.
STATUE_FRONT = [
    '........................',
    '........................',
    '........kkkkkkkk........',
    '.......kHHHHHHHHk.......',
    '......kHWWWWWWWWHk......',
    '......kHSSSSSSSSHk......',
    '......kSShhSShhSSk......',
    '......kSwpwSSwpwSk......',
    '......kSSSSssSSSSk......',
    '......kSSSSSSSSSSk......',
    '......kSSSmmmmSSSk......',
    '......kSSSSSSSSSSk......',
    '.......kssssssssk.......',
    '........kkkkkkkk........',
    '.........kHhhHk.........',
    '.....kkHHHHHHHHHHkk.....',
    '....kHHHHHHHHHHHHHHk....',
    '...kTTTtTTTTTTTTtTTTk...',
    '...kTTTtTTTTTTTTtTTTk...',
    '...kTTTtTTTTTTTTtTTTk...',
    '...kTTTtTTSSSSTTtTTTk...',
    '....kTTtTTssssTTtTTk....',
    '....kTTTTTTTTTTTTTTk....',
    '....kTTTTTTTTTTTTTTk....',
    '.....kTTTTTTTTTTTTk.....',
    '.....kTTTTTTTTTTTTk.....',
    '....kTTTTTTTTTTTTTTk....',
    '....ktTTTTTTTTTTTTtk....',
    '....kBBBk....kBBBk......',
    '....kBBBk....kBBBk......',
    '....kBBBk....kBBBk......',
    '....kkkkk....kkkkk......',
]

STATUE_SIDE = [
    '........................',
    '........................',
    '........kkkkkkkk........',
    '.......kHHHHHHHHk.......',
    '.......kHHHHHHHHk.......',
    '.......kHSSSSSSSk.......',
    '.......kHSSkSSSSk.......',
    '.......kHSSSSSSSSk......',
    '.......kSSSSSSSSSk......',
    '.......kSSSSSSk.........',
    '.......kSSkkkSk.........',
    '.......kssssssk.........',
    '.......kkkkkkkk.........',
    '..........kssk..........',
    '..........kssk..........',
    '.....kkHHHHHHHHk........',
    '.....kTTTTTTTTk.........',
    '.....kTTTTTTTTk.........',
    '.....kTTTTTTTTk.........',
    '.....kTTTTTTTTk.........',
    '.....kTTTTTTTTk.........',
    '.....kttttttttk.........',
    '.....kTTTTTTTTk.........',
    '......kTTTTTTk..........',
    '.....kTTTTTTTTk.........',
    '.....kTTTTTTTTk.........',
    '.....kTTTTTTTTk.........',
    '.....kttttttttk.........',
    '.......kBBk.............',
    '.......kBBk.............',
    '.......kBBk.............',
    '.......kkkk.............',
]

# A child: shorter than an adult, and the head is wider than the shoulders --
# the proportion, not the height, is what reads as a child. A head only 8 px
# across leaves 4 px of skin, which cannot hold two eyes and a mouth.
CHILD_FRONT = [
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '........kkkkkkkk........',
    '.......kHHHHHHHHk.......',
    '.......kHHHHHHHHk.......',
    '.......kHSSSSSSHk.......',
    '.......kShhSShhSk.......',
    '.......kSwpSSwpSk.......',
    '.......kSSSssSSSk.......',
    '.......kSSSmmSSSk.......',
    '.......kssssssssk.......',
    '........kkkkkkkk........',
    '..........kssk..........',
    '........kkTTTTkk........',
    '.......kTTTTTTTTk.......',
    '.......kTTTTTTTTk.......',
    '.......kTTTTTTTTk.......',
    '.......kTTTTTTTTk.......',
    '........kTTTTTTk........',
    '........kLLLLLLk........',
    '........kLLk.kLLk.......',
    '........kLLk.kLLk.......',
    '........kLLk.kLLk.......',
    '.......kBBBk.kBBBk......',
    '.......kBBBk.kBBBk......',
    '.......kBBBk.kBBBk......',
    '.......kkkkk.kkkkk......',
    '........................',
]

CHILD_SIDE = [
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '.........kkkkkk.........',
    '........kHHHHHHk........',
    '........kHSSSSSk........',
    '........kHSkSSSk........',
    '........kHSSSSSk........',
    '........kSSSSSk.........',
    '........kssssk..........',
    '........kkkkkk..........',
    '..........kssk..........',
    '.........kTTTTk.........',
    '........kTTTTTTk........',
    '........kTTTTTTk........',
    '........kTTTTTTk........',
    '........kTTTTTTk........',
    '.........kTTTTk.........',
    '.........kLLLLk.........',
    '..........kLLk..........',
    '..........kLLk..........',
    '..........kLLk..........',
    '.........kBBBk..........',
    '.........kBBBk..........',
    '.........kBBBk..........',
    '.........kkkkk..........',
    '........................',
    '........................',
]

# The ape of the fair. Bunyan lists apes among the sights of Vanity, and the scene
# puts one on a chain in a red coat taking pennies; what stands on that chain is a
# monkey, and a monkey is a small animal. The smallness is the read: it is nineteen
# rows against the child's twenty-five, and a head wider than its own shoulders, so
# that beside the boys who run about the fair it is plainly a beast and not one of
# them. A man's body in fur -- which is what this used to be -- keeps a boy's
# proportions and only changes colour.
#
# Four things make the animal at this size. The head is sunk on a six-pixel neck
# and carries a pale muzzle that fills the lower half of the face, so the face is a
# mask rather than a face. The ears stand off the skull as dark bands at the sides.
# The trunk is four rows of coat with the hands pale at the hem, where the pennies
# go. And the tail rises from the hip up past the shoulder to above the crown,
# where it turns back on itself -- it is the longest thing on the figure and the
# only part of it that could not be a boy.
MONKEY_FRONT = [
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '..................kHk...',
    '..................kHhk..',
    '.........kkkkkk..kHhk...',
    '........kHHHHHHk..kHhk..',
    '.......kHHHHHHHHk..kHhk.',
    '......khHHHHHHHHhk.kHhk.',
    '......khSSSSSSSShk.kHhk.',
    '......khwpwSSwpwhk.kHhk.',
    '......khSmSSSSmShk.kHhk.',
    '......khSSmmmmSShk.kHhk.',
    '......khsssssssshk.kHhk.',
    '.........khhhhk....kHhk.',
    '......khTTTTTTTThk.kHhk.',
    '......khTTTTTTTThk.kHhk.',
    '......khTTTTTTTThkkHhk..',
    '......khTSSTTSSTTkHhk...',
    '.......kLLk..kLLk.......',
    '.......kLLk..kLLk.......',
    '......kBBBk..kBBBk......',
    '......kkkkk..kkkkk......',
]

# In profile the same animal, facing right: the muzzle breaks out past the brow,
# the eye sits at the front of a pale face, the ear is a dark patch behind it, and
# the tail falls from the rump to the ground and curls up behind the back. Only one
# leg is drawn, because a profile can only show one.
MONKEY_SIDE = [
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '..khk.....kkkkk.........',
    '.kHh.....kHHHHHk........',
    '.kHhk...kHHHHHHHk.......',
    '.kHhk...khHHHHHHHk......',
    '..kHhk.khHHHHHHHHk......',
    '..kHhk.khHHHHHHwpSk.....',
    '..kHhk.khHHHHHSSSSk.....',
    '..kHhk.khHSmmmmmSk......',
    '..kHhk..khssssssk.......',
    '..kHhk...khhhhk.........',
    '...kHhk.khTTTTTk........',
    '...kHhk.khTTTTTTk.......',
    '....kHhkkhTTTTTTk.......',
    '.....kHkkhTTTTTTk.......',
    '.....kHkkhTSSSTTk.......',
    '..........kLLk..........',
    '..........kLLk..........',
    '.........kBBBBk.........',
    '.........kkkkkk.........',
]

# The face cell: the same head with the mouth open and the throat dark, which is
# what a monkey on a chain does at a coin. Cut from the standing head, so the
# outline -- ears, crown and all -- is identical and the figure does not jump when
# it is asked to speak.
MONKEY_FACE = MONKEY_FRONT[:19] + [
    '......khSmmmmmmShk.kHhk.',
    '......khSSmmmmSShk.kHhk.',
    '......khsssssssshk.kHhk.',
] + MONKEY_FRONT[22:]

# Apollyon, the fiend of the Valley of Humiliation: scales, dragon's wings, bear's
# feet, a lion's mouth and a furnace in the belly. He is not a man and cannot wear
# a man's body, so he gets his own -- a hunched mass whose shoulders swallow the
# neck, a muzzle as wide as the face, and a folded wing rising on each side from
# the shoulder to above the crown. He is drawn to the full 24 px so that he reads
# a head taller and half as wide again as the pilgrims beside him.
#
# The wing is behind the body: it shares the head's outline from row 8 down, so
# the wingspan (x1..x22) never floats free of the mass. Both wings show in the
# front view as well as the back, because the walk frames may not change the
# silhouette -- a wing that appeared only from behind would make two different
# creatures. In profile one folded wing shows as a fin behind the neck.
MONSTER_FRONT = [
    '........................',
    '........k......k........',
    '.......kBk....kBk.......',
    '......kBBk....kBBk......',
    '....kkHHHHHHHHHHHHkk....',
    '...kvkHtttHHHHtttHkvk...',
    '.kvvvkHwpwHHHHwpwHkvvvk.',
    '.krvvkHHHHHHHHHHHHkvvrk.',
    '.krvvkHHtHHHHHHtHHkvvrk.',
    '.krvvkHmmmmmmmmmmHkvvrk.',
    '.krvvkHmwSSSSSSwmHkvvrk.',
    '.krvvkHmmmmmmmmmmHkvvrk.',
    '.kvvvkHHHHHHHHHHHHkvvvk.',
    '..kTTHHHTTThhTTTHHHTTk..',
    '..kTTTTTTTTTTTTTTTTTTk..',
    '..kTTTHHHTThhTTHHHTTTk..',
    '...kTTHHHTThhTTHHHTTk...',
    '...kTTTTTTTTTTTTTTTTk...',
    '...kHHHTThhTThhTTHHHk...',
    '....kTTHHTThhTTHHTTk....',
    '....kTTsSSSSSSSSsTTk....',
    '....kTTsSSxxxxSSsTTk....',
    '....kTTHHTThhTTHHTTk....',
    '....kTTTTTTTTTTTTTTk....',
    '.....kTTTTTTTTTTTTk.....',
    '......kTTTk..kTTTk......',
    '......kThTk..kThTk......',
    '......kTTTk..kTTTk......',
    '......kTTTk..kTTTk......',
    '....kTTTTTk..kTTTTTk....',
    '....kTTTTTk..kTTTTTk....',
    '....kBTBTBk..kBTBTBk....',
]

MONSTER_SIDE = [
    '........................',
    '........................',
    '............k...........',
    '...........kBk..........',
    '....k....kHHHHHHHHHk....',
    '...kvk...kHHHHtttHHk....',
    '..kvvk...kHHHHwpwHHk....',
    '..krvk...kHHHHHHHHHk....',
    '..krvkHHkHHHHHHHHHHHk...',
    '..krvkHHkHHmmmmmmmmmk...',
    '..krvkHHkHHmwSSSSSSmk...',
    '..krvkHHkHHmmmmmmmmmk...',
    '..kvvvkHHkHHHHHHHHHHk...',
    '......kHHHHHHHHHHHHHk...',
    '.....kHHHHHHHHHHHHHHHk..',
    '.....kHHHHHHHHHHHHHHHk..',
    '......kTTTTTTTTTTTTTTk..',
    '......kTTTTTTTTTTTTTTk..',
    '......kHHTThhTTHHTTTTk..',
    '......kTTTTTTTTTTTTTTk..',
    '......kTsSSSSSSSSsTTTk..',
    '......kTsSSxxxxSSsTTTk..',
    '......kHHTThhTTHHTTTTk..',
    '......kTTTTTTTTTTTTTTk..',
    '.......kTTTTTTTTTTTTk...',
    '.........kTTTk..........',
    '.........kThTk..........',
    '.........kTTTk..........',
    '.........kTTTk..........',
    '........kTTTTTk.........',
    '........kTTTTTk.........',
    '........kBTBTBk.........',
]

# The roar, painted on the standing head instead of cut as a new head. Every span
# stays inside the standing outline, so the expression cell cannot change the
# silhouette: the jaw drops two rows into the head, the throat goes hot, and the
# fangs come up from the lower jaw. This is the `expression` path, the alternative
# to a `faces` patch for a creature whose head is not a man's oval.
ROAR_SPANS = [
    (9, 6, 17, 'm'),
    (10, 6, 6, 'm'), (10, 7, 7, 'w'), (10, 8, 15, 'S'), (10, 16, 16, 'w'),
    (10, 17, 17, 'm'),
    (11, 6, 6, 'm'), (11, 7, 8, 'S'), (11, 9, 9, 'w'), (11, 10, 13, 'S'),
    (11, 14, 14, 'w'), (11, 15, 16, 'S'), (11, 17, 17, 'm'),
    (12, 6, 17, 'm'),
]

# The burden: a sack slung over one shoulder and carried behind the back. The
# load sits on the shoulder blade, so in the front view only the part past his
# silhouette shows and a strap crosses the chest -- the thing that used to read
# as a fat belly was the sack drawn over the stomach.
#
# Spans are (row, x0, x1) inclusive, on the 24x32 cell.
SACK_FRONT = [
    (13, 18, 20), (14, 18, 21), (15, 18, 22), (16, 19, 22), (17, 19, 22),
    (18, 19, 22), (19, 18, 21), (20, 18, 21), (21, 19, 20),
]
SACK_FRONT_STRAP = [
    (15, 16, 17), (16, 14, 15), (17, 12, 13), (18, 10, 11), (19, 8, 9),
    (20, 6, 7),
]
SACK_BACK = [
    (15, 10, 16), (16, 9, 17), (17, 9, 17), (18, 9, 16), (19, 10, 15),
]
SACK_BACK_STRAP = []
SACK_SIDE = [
    (14, 4, 7), (15, 3, 8), (16, 4, 8), (17, 4, 8), (18, 5, 7),
]

# A satchel: the same idea as the burden at a third of the size. The bag hangs on
# one hip instead of riding the shoulder blade, so on the body it is a small pale
# square low on the coat and a strap crosses the chest to it -- enough to say
# "traveller" without weighing the figure down. Same span form as the sack.
SATCHEL_FRONT = [(19, 18, 21), (20, 18, 22), (21, 18, 22), (22, 19, 21)]
SATCHEL_FRONT_STRAP = [
    (15, 7, 8), (16, 9, 10), (17, 11, 12), (18, 13, 14), (19, 15, 16),
    (20, 17, 18),
]
SATCHEL_BACK = [(19, 2, 4), (20, 1, 5), (21, 1, 5), (22, 2, 4)]
SATCHEL_BACK_STRAP = [
    (15, 15, 16), (16, 13, 14), (17, 11, 12), (18, 9, 10), (19, 7, 8),
    (20, 5, 6),
]
SATCHEL_SIDE = [(19, 13, 16), (20, 13, 17), (21, 13, 17), (22, 14, 16)]
SATCHEL_SIDE_STRAP = [(15, 10, 11), (16, 11, 12), (17, 12, 13), (18, 13, 14)]

# Which bag a view carries: the bag's spans and the strap's spans.
SACK = {'front': (SACK_FRONT, SACK_FRONT_STRAP),
        'back': (SACK_BACK, SACK_BACK_STRAP),
        'side': (SACK_SIDE, [])}
SATCHEL = {'front': (SATCHEL_FRONT, SATCHEL_FRONT_STRAP),
           'back': (SATCHEL_BACK, SATCHEL_BACK_STRAP),
           'side': (SATCHEL_SIDE, SATCHEL_SIDE_STRAP)}


def overlay(rows, spans, ch='c'):
    grid = [list(r) for r in rows]
    for y, x0, x1 in spans:
        if not 0 <= y < len(grid):
            continue
        for x in range(x0, x1 + 1):
            if 0 <= x < CELL_W:
                grid[y][x] = ch
    return [''.join(r) for r in grid]


def carry(rows, spans, strap):
    """Hang a bag and its strap on a cell: bag cloth in 'c', strap in 'q'."""
    return overlay(overlay(rows, spans), strap, 'q')


def burden(rows, body='front'):
    return carry(rows, *SACK[body])


def blank():
    return ['.' * CELL_W for _ in range(CELL_H)]


def compose(front, patch):
    """Swap a new head onto a body: the patch is rows 0..n-1 of the cell."""
    return list(patch) + list(front[len(patch):])


# A beard is not a second head: it is the same oval with the sideburns, the
# cheeks and the jaw turned to hair. Kept above row 13 so the mouth -- and so
# the mouth's mood -- survives every face, and never applied to the back view,
# which is hair from the crown down already.
BEARD_FRONT = [(10, 7, 7), (10, 16, 16), (11, 8, 9), (11, 14, 15), (12, 8, 15)]
BEARD_SIDE = [(10, 8, 9), (11, 8, 13)]


def beard(rows, spans):
    grid = [list(r) for r in rows]
    for y, x0, x1 in spans:
        for x in range(x0, x1 + 1):
            if grid[y][x] in 'Ss':
                grid[y][x] = 'd'
    return [''.join(r) for r in grid]


# A stick is planted in the ground, so it goes on after the walk frames are
# derived: the legs step behind it and the stick stays where it was set down.
# From behind the same hand is on the other side of the figure.
STAFF_SPANS = {
    'front': [(y, 20) for y in range(8, 32)],
    'side': [(y, 19) for y in range(8, 32)],
    'back': [(y, 3) for y in range(8, 32)],
}


def plant_staff(rows, view):
    grid = [list(r) for r in rows]
    for y, x in STAFF_SPANS[view]:
        grid[y][x] = 'q'
    return [''.join(r) for r in grid]


# The light about the head of one of the Shining Ones: two rows of gold centred on
# the crown, pale over gold because the light comes from above. It is drawn on
# after the head, not before -- a face patch is cut from the plain body and is
# blank over the crown, so a light put on first would be cut away from the cell
# that carries the expression and the face cell would stop matching the stand.
HALO_SPANS = [(0, 8, 15, 'y'), (1, 7, 16, 'o')]

# Hands at the sleeve ends: a lit row over a shadowed one, kept inside the garment's
# outline so that the silhouette -- and with it all nine cells of the walk -- does
# not change. Two hands in front and behind, one on the arm the profile shows.
HAND_SPANS = {
    'front': [(22, 6, 7, 'S'), (22, 16, 17, 'S'),
              (23, 6, 7, 's'), (23, 16, 17, 's')],
    'side': [(22, 13, 14, 'S'), (23, 13, 14, 's')],
}


def stencil(rows, spans):
    """Paint (row, x0, x1, symbol) spans onto a cell; each span sets one symbol."""
    grid = [list(r) for r in rows]
    for y, x0, x1, ch in spans:
        if not 0 <= y < len(grid):
            continue
        for x in range(x0, x1 + 1):
            if 0 <= x < CELL_W:
                grid[y][x] = ch
    return [''.join(r) for r in grid]


# My Lord Hategood sits in judgement at Vanity Fair, so he wears the gown of a man
# of the bench -- no crown and no sword. The robe is the standing man's, a long one
# to the ankle, in a dark rich plum; the fur is one cream over a shadow, worn as a
# collar across the shoulders and cuffs where the sleeves close. His hands stay in
# the gown, so there are no hands at the sleeve ends.
#
# The coif is painted here, not in `figure`, because a face patch only re-covers
# rows 0..13: the cap is stencilled on the body so the back and the walk frames
# wear it too, and drawn into FACE_SOUR at the very same spans so the expression
# cell keeps the standing cell's silhouette.
JUDGE_CAP_SPANS = [(1, 8, 15, 'C'), (2, 7, 16, 'C'), (3, 6, 17, 'C')]
JUDGE_COLLAR = {
    'front': [(15, 7, 16, 'F'), (16, 6, 8, 'F'), (16, 15, 17, 'F')],
    'side': [(15, 8, 15, 'F'), (16, 6, 7, 'F')],
}
JUDGE_CUFFS = {
    'front': [(19, 5, 6, 'F'), (19, 17, 18, 'F'),
              (20, 5, 6, 'f'), (20, 17, 18, 'f')],
    'side': [(19, 14, 15, 'F'), (20, 14, 15, 'f')],
}
# The heavy cheeks: one shadowed column down each side of the lower face. It sags
# the jowl on the plain standing face as well as under the scowl of the expression.
JUDGE_JOWLS = [(y, x, x, 's') for y in (8, 9, 10, 11) for x in (7, 16)]

JUDGE_FRONT = stencil(
    stencil(ROBED_FRONT, JUDGE_CAP_SPANS),
    JUDGE_COLLAR['front'] + JUDGE_CUFFS['front'] + JUDGE_JOWLS)
JUDGE_SIDE = stencil(
    stencil(ROBED_SIDE, JUDGE_CAP_SPANS),
    JUDGE_COLLAR['side'] + JUDGE_CUFFS['side'])


# ---------------------------------------------------------------------------
# Figures. `faces` are extra front-stand heads, drawn from row 0 of the cell.
# ---------------------------------------------------------------------------

# Every face is built the same way: a light sclera with one dark pupil in it,
# brows one row above, a two-pixel nose shadow, and a mouth with a shape rather
# than a bar. Drawn as three dark dashes the head read as lines, not a face.
#
# Grieving: a tear under the left eye and a mouth whose corners drop a row.
FACE_GRIEVED = [
    '........................',
    '........................',
    '........kkkkkkkk........',
    '.......kHHHHHHHHk.......',
    '......kHHHHHHHHHHk......',
    '......kHSSSSSSSSHk......',
    '......kSShhSShhSSk......',
    '......kSwpwSSwpwSk......',
    '......kSSeSssSSSSk......',
    '......kSSSSSSSSSSk......',
    '......kSSSSmmSSSSk......',
    '......kSSSmSSmSSSk......',
    '.......kssssssssk.......',
    '........kkkkkkkk........',
]

# Afraid: the eye opens a row lower and the mouth drops open as a block.
FACE_AFRAID = [
    '........................',
    '........................',
    '........kkkkkkkk........',
    '.......kHHHHHHHHk.......',
    '......kHHHHHHHHHHk......',
    '......kHSSSSSSSSHk......',
    '......kSShhSShhSSk......',
    '......kSwpwSSwpwSk......',
    '......kSSwSssSwSSk......',
    '......kSSSSSSSSSSk......',
    '......kSSSmmmmSSSk......',
    '......kSSSmmmmSSSk......',
    '.......kssssssssk.......',
    '........kkkkkkkk........',
]

# Crying: the mouth comes open four wide and the tears run down both cheeks.
FACE_CHILD_AFRAID = [
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '........kkkkkkkk........',
    '.......kHHHHHHHHk.......',
    '.......kHHHHHHHHk.......',
    '.......kHSSSSSSHk.......',
    '.......kShhSShhSk.......',
    '.......kSwpSSwpSk.......',
    '.......kSemmmmeSk.......',
    '.......kSSmmmmSSk.......',
]

# The six who come to the dreamer on the road. Each carries its own set of the
# same three rows -- brow, mouth, and the one pixel that lifts a corner -- so a
# figure can be read from the face alone when the portrait is cropped in the
# dialogue box.
#
# Obstinate: a solid brow ridge and a mouth pulled tight. Angry is brow, not eye.
FACE_SNEER = [
    '........................',
    '........................',
    '........kkkkkkkk........',
    '.......kHHHHHHHHk.......',
    '......kHHHHHHHHHHk......',
    '......kHSSSSSSSSHk......',
    '......kSShhhhhhSSk......',
    '......kSwpwSSwpwSk......',
    '......kSSSSssSSSSk......',
    '......kSSSSSSSSSSk......',
    '......kSSSSmmSSSSk......',
    '......kSSSSSSSSSSk......',
    '.......kssssssssk.......',
    '........kkkkkkkk........',
]

# Pliable: young and pleased with himself, so the mouth is an open grin.
FACE_EAGER = [
    '........................',
    '........................',
    '........kkkkkkkk........',
    '.......kHHHHHHHHk.......',
    '......kHHHHHHHHHHk......',
    '......kHSSSSSSSSHk......',
    '......kSShhSShhSSk......',
    '......kSwpwSSwpwSk......',
    '......kSSSSssSSSSk......',
    '......kSSSSSSSSSSk......',
    '......kSSmmmmmmSSk......',
    '......kSSSmmmmSSSk......',
    '.......kssssssssk.......',
    '........kkkkkkkk........',
]

# Help: the corners one row above the mouth's middle. That single row is the
# difference between a smile and the same face at rest.
FACE_KIND = [
    '........................',
    '........................',
    '........kkkkkkkk........',
    '.......kHHHHHHHHk.......',
    '......kHHHHHHHHHHk......',
    '......kHSSSSSSSSHk......',
    '......kSShhSShhSSk......',
    '......kSwpwSSwpwSk......',
    '......kSSSSssSSSSk......',
    '......kSSSSSSSSSSk......',
    '......kSSSmSSmSSSk......',
    '......kSSSSmmSSSSk......',
    '.......kssssssssk.......',
    '........kkkkkkkk........',
]

# Wiseman: only one corner lifts, and it lifts above the mouth line.
FACE_SMUG = [
    '........................',
    '........................',
    '........kkkkkkkk........',
    '.......kHHHHHHHHk.......',
    '......kHHHHHHHHHHk......',
    '......kHSSSSSSSSHk......',
    '......kSShhSShhSSk......',
    '......kSwpwSSwpwSk......',
    '......kSSSSssSSSSk......',
    '......kSSSSSSmSSSk......',
    '......kSSSmmmmSSSk......',
    '......kSSSSSSSSSSk......',
    '.......kssssssssk.......',
    '........kkkkkkkk........',
]

# Evangelist: the brows level and the mouth carried a row low, which is what a
# grave, closed mouth looks like on a head this size.
FACE_SOLEMN = [
    '........................',
    '........................',
    '........kkkkkkkk........',
    '.......kHHHHHHHHk.......',
    '......kHHHHHHHHHHk......',
    '......kHSSSSSSSSHk......',
    '......kSShhSShhSSk......',
    '......kSwpwSSwpwSk......',
    '......kSSSSssSSSSk......',
    '......kSSSSSSSSSSk......',
    '......kSSSSSSSSSSk......',
    '......kSSSmmmmSSSk......',
    '.......kssssssssk.......',
    '........kkkkkkkk........',
]

# Goodwill: the brows raised a row off the eyes, which reads as welcome rather
# than as the neutral face with a smile drawn on it.
FACE_WELCOME = [
    '........................',
    '........................',
    '........kkkkkkkk........',
    '.......kHHHHHHHHk.......',
    '......kHHHHHHHHHHk......',
    '......kHShhSShhSHk......',
    '......kSSSSSSSSSSk......',
    '......kSwpwSSwpwSk......',
    '......kSSSSssSSSSk......',
    '......kSSSSSSSSSSk......',
    '......kSSSmmmmSSSk......',
    '......kSSSSmmSSSSk......',
    '.......kssssssssk.......',
    '........kkkkkkkk........',
]

# Serene: the Welcome face with the grin taken out. Brows up a row so the eyes are
# not anxious, and a level closed mouth -- a face that is calm rather than glad,
# which is what a messenger standing at the cross has any business wearing.
FACE_SERENE = [
    '........................',
    '........................',
    '........kkkkkkkk........',
    '.......kHHHHHHHHk.......',
    '......kHHHHHHHHHHk......',
    '......kHShhSShhSHk......',
    '......kSSSSSSSSSSk......',
    '......kSwpwSSwpwSk......',
    '......kSSSSssSSSSk......',
    '......kSSSSSSSSSSk......',
    '......kSSSSSSSSSSk......',
    '......kSSSmmmmSSSk......',
    '.......kssssssssk.......',
    '........kkkkkkkk........',
]

# Steady: the brows level and the mouth closed and carried wide. It is the face
# for a plain man who is not frightened and not making a speech -- the opposite
# of christian's open, block-mouthed fear, and the reason it is the lower mouth
# row rather than the brow that carries the mood.
FACE_STEADY = [
    '........................',
    '........................',
    '........kkkkkkkk........',
    '.......kHHHHHHHHk.......',
    '......kHHHHHHHHHHk......',
    '......kHSSSSSSSSHk......',
    '......kSShhSShhSSk......',
    '......kSwpwSSwpwSk......',
    '......kSSSSssSSSSk......',
    '......kSSSSSSSSSSk......',
    '......kSSmmmmmmSSk......',
    '......kSSSSSSSSSSk......',
    '.......kssssssssk.......',
    '........kkkkkkkk........',
]

# Speaking: the brows lifted off the eyes and the mouth already open, with the
# corners one row above the lips. Hopeful is the one who answers Christian in
# Doubting Castle and on the Enchanted Ground, so the face is caught mid-word --
# an open mouth alone would be a shout, the lifted corners make it a reply.
FACE_SPEAK = [
    '........................',
    '........................',
    '........kkkkkkkk........',
    '.......kHHHHHHHHk.......',
    '......kHHHHHHHHHHk......',
    '......kHShhSShhSHk......',
    '......kSSSSSSSSSSk......',
    '......kSwpwSSwpwSk......',
    '......kSSSSssSSSSk......',
    '......kSSmSSSSmSSk......',
    '......kSSmmmmmmSSk......',
    '......kSSSmmmmSSSk......',
    '.......kssssssssk.......',
    '........kkkkkkkk........',
]

# Hategood: the brow drawn as one heavy furrowed band, a shadowed column down each
# cheek for the sagging jowl, and a mouth whose ends drop a row below its middle --
# a sour, closed face, not an open shout. The coif rows are the same spans the body
# carries, so the expression cell is the standing cell with nothing but the face
# redrawn between the same outline.
FACE_SOUR = [
    '........................',
    '........CCCCCCCC........',
    '.......CCCCCCCCCC.......',
    '......CCCCCCCCCCCC......',
    '......kHHHHHHHHHHk......',
    '......kHSSSSSSSSHk......',
    '......kSShhhhhhSSk......',
    '......kSwpwSSwpwSk......',
    '......ksSSSssSSSsk......',
    '......ksSSSSSSSSsk......',
    '......ksSSmmmmSSsk......',
    '......ksSSmSSmSSsk......',
    '.......kssssssssk.......',
    '........kkkkkkkk........',
]

# Talkative: the standing face with nothing redrawn but the mouth -- his is open
# two rows deep and wider at the top, a man caught in the middle of a sentence,
# which is the only state Bunyan ever finds him in. Faithful and Hopeful both
# speak; this is the one face on the sheets that is doing nothing else.
FACE_TALK = [
    '........................',
    '........................',
    '........kkkkkkkk........',
    '.......kHHHHHHHHk.......',
    '......kHHHHHHHHHHk......',
    '......kHSSSSSSSSHk......',
    '......kSShhSShhSSk......',
    '......kSwpwSSwpwSk......',
    '......kSSSSssSSSSk......',
    '......kSSSSSSSSSSk......',
    '......kSSmmmmmmSSk......',
    '......kSSSmmmmSSSk......',
    '.......kssssssssk.......',
    '........kkkkkkkk........',
]

# Vain-confidence: the mouth turns up one corner only. A man who has already
# answered the question before he is asked it, and is pleased with his answer.
FACE_VAIN = [
    '........................',
    '........................',
    '........kkkkkkkk........',
    '.......kHHHHHHHHk.......',
    '......kHHHHHHHHHHk......',
    '......kHSSSSSSSSHk......',
    '......kSShhSShhSSk......',
    '......kSwpwSSwpwSk......',
    '......kSSSSssSSSSk......',
    '......kSSSSSSSSSSk......',
    '......kSSSSSSSmSSk......',
    '......kSSSmmmmSSSk......',
    '.......kssssssssk.......',
    '........kkkkkkkk........',
]

FIGURES = {}


def figure(name, skin, skin2, hair, hair2, tunic, tunic2, leg, boot,
           sack=False, body='adult', faces=(), bearded=False, staff=False,
           sash=None, sash_color=None, hands=False, halo=False,
           satchel=False, expression=None, extra_legend=None):
    # The row where the stride starts, front view and profile. A figure that wears
    # a skirt has no legs to swing, only boots below the hem, so its two contacts
    # are told apart by which boot leaves the floor.
    leg_start = 24
    side_leg_start = 24
    if body == 'adult':
        front, side = ADULT_FRONT, ADULT_SIDE
        head_rows = (3, 12)
    elif body == 'woman':
        front, side = WOMAN_FRONT, ADULT_SIDE
        head_rows = (3, 12)
        leg_start = 28
    elif body == 'robed':
        front, side = ROBED_FRONT, ROBED_SIDE
        head_rows = (3, 12)
        leg_start, side_leg_start = 28, 28
    elif body == 'judge':
        front, side = JUDGE_FRONT, JUDGE_SIDE
        head_rows = (3, 12)
        leg_start, side_leg_start = 28, 28
    elif body == 'statue':
        front, side = STATUE_FRONT, STATUE_SIDE
        head_rows = (3, 12)
        leg_start, side_leg_start = 28, 28
    elif body == 'child':
        front, side = CHILD_FRONT, CHILD_SIDE
        head_rows = (6, 14)
        leg_start, side_leg_start = 25, 23
    elif body == 'monkey':
        front, side = MONKEY_FRONT, MONKEY_SIDE
        head_rows = (13, 23)
        # The tail is drawn in the body rows and stops at the hip, so the stride
        # below row 28 moves the two legs and nothing else: the tail hangs where
        # the rump left it instead of swinging with a foot.
        leg_start = side_leg_start = 28
    elif body == 'monster':
        front, side = MONSTER_FRONT, MONSTER_SIDE
        head_rows = (6, 12)
        # The legs leave the mass at the hips, not the waist: below row 25 the
        # furnace and the scale bands are done and only the stride moves.
        leg_start = side_leg_start = 25
    else:
        raise ValueError(body)

    # The garments go on before the back view is derived, so the sash and the hands
    # are where they belong from behind as well as in front.
    if halo:
        front = stencil(front, HALO_SPANS)
        side = stencil(side, HALO_SPANS)
    if hands:
        front = stencil(front, HAND_SPANS['front'])
        side = stencil(side, HAND_SPANS['side'])
    if sash is not None:
        front = belt(front, sash)
        side = belt(side, sash)

    back = to_back(front, head_rows)
    if bearded:
        front = beard(front, BEARD_FRONT)
        side = beard(side, BEARD_SIDE)
        back = plant_staff(back, 'back') if staff else back
    # The face is cut from the plain body: the burden goes on afterwards, so a
    # strap or a corner of the sack that reaches the jaw is on the face cell too.
    face_cell = compose(front, faces[0]) if faces else None
    if face_cell and bearded:
        face_cell = beard(face_cell, BEARD_FRONT)
    # A patch is rows 0..13 of the body and blank over the crown, so anything worn
    # above the head is painted again onto the expression cell to keep its
    # silhouette the standing cell's.
    if face_cell and halo:
        face_cell = stencil(face_cell, HALO_SPANS)
    if face_cell and hands:
        face_cell = stencil(face_cell, HAND_SPANS['front'])
    # Some heads are not ovals to be swapped: the fiend's face is painted inside
    # the standing outline instead, so an expression cannot move a horn or a wing.
    if face_cell is None and expression:
        face_cell = stencil(front, expression)
    kit = SACK if sack else SATCHEL if satchel else None
    if kit:
        front = carry(front, *kit['front'])
        back = carry(back, *kit['back'])
        side = carry(side, *kit['side'])
        if face_cell:
            face_cell = carry(face_cell, *kit['front'])

    legend = {
        '.': None, 'k': K, 'T': tunic, 't': tunic2, 'L': leg, 'B': boot,
        'H': hair, 'h': hair2, 'S': skin2, 's': skin, 'w': EYE, 'p': K,
        'm': K, 'd': hair,
        'c': '#94703f', 'q': '#45301d', 'e': '#8ec9df',
    }
    # A body that is not a man needs symbols the human legend has no use for:
    # wing membrane, wing rib, furnace core. They are passed in whole rather than
    # keyed to one figure, so the next creature can borrow them.
    if extra_legend:
        legend.update(extra_legend)
    # `q` is the belt, the strap and the staff, so recolouring it is what turns the
    # robe's belt into a sash on the one figure that wears cloth rather than rope.
    if sash_color:
        legend['q'] = sash_color
    if halo:
        legend['o'] = '#dfb04a'
        legend['y'] = '#fbeaa8'
    # Two contact poses, one per stride, with the stand cell between them as the
    # passing pose. Each contact puts one leg forward and lifts the other boot, so
    # the pair alternate instead of splaying together.
    cells = {
        'front-stand': front,
        'front-step': step(front, [0, -1], lift=1, leg_start=leg_start),
        'front-face': face_cell or blank(),
        'front-step2': step(front, [1, 0], lift=0, leg_start=leg_start),
        'back-stand': back,
        'back-step': step(back, [0, -1], lift=1, leg_start=leg_start),
        'back-face': blank(),
        'back-step2': step(back, [1, 0], lift=0, leg_start=leg_start),
        'side-stand': side,
        'side-step': stride(side, 2, lift='neg', leg_start=side_leg_start),
        'side-face': blank(),
        'side-step2': stride(side, 2, lift='pos', leg_start=side_leg_start),
    }
    if staff:
        for key in ('front-stand', 'front-step', 'front-face', 'front-step2'):
            cells[key] = plant_staff(cells[key], 'front')
        for key in ('side-stand', 'side-step', 'side-step2'):
            cells[key] = plant_staff(cells[key], 'side')
    FIGURES[name] = {'legend': legend, 'cells': cells}
    return FIGURES[name]


figure('christian_burden',
       skin='#6f4527', skin2='#a06d45', hair='#241a12', hair2='#3d2c1c',
       tunic='#b9ae97', tunic2='#8e846f', leg='#45301d', boot='#241a12',
       sack=True, faces=[FACE_GRIEVED])

figure('christian',
       skin='#5f3c22', skin2='#94643c', hair='#241a12', hair2='#3d2c1c',
       tunic='#a3262b', tunic2='#5e1418', leg='#45301d', boot='#241a12',
       faces=[FACE_AFRAID])

figure('wife',
       skin='#6f4527', skin2='#a06d45', hair='#241a12', hair2='#3d2c1c',
       tunic='#6b7285', tunic2='#454b5c', leg='#454b5c', boot='#241a12',
       body='woman', faces=[FACE_GRIEVED])

# Lot's wife, the white salt statue on the road beyond the fair. All salt-white,
# bone and stone-lit, with a highlight along the crown and shoulders so the white
# figure reads against the plain instead of dissolving into the tile grass.
figure('lotwife',
       skin='#c4b9a3', skin2='#e8e6df', hair='#e8e6df', hair2='#c4b9a3',
       tunic='#e8e6df', tunic2='#c4b9a3', leg='#c4b9a3', boot='#9aa3b3',
       body='statue', faces=[FACE_SERENE],
       extra_legend={'W': '#ffffff'})

figure('child',
       skin='#6f4527', skin2='#a06d45', hair='#241a12', hair2='#3d2c1c',
       tunic='#c4b9a3', tunic2='#8e846f', leg='#45301d', boot='#241a12',
       body='child', faces=[FACE_CHILD_AFRAID])

# The six who meet him outside the house. Two coats and one workman's smock,
# three robes -- the robe is what makes Wiseman, Evangelist and Goodwill read as
# men of standing rather than as neighbours, and the belt is what keeps the robe
# from reading as the woman's gown.
figure('obstinate',
       skin='#6f4527', skin2='#a06d45', hair='#2a1d14', hair2='#3f2c1e',
       tunic='#8a6a3a', tunic2='#5f4826', leg='#45301d', boot='#241a12',
       bearded=True, faces=[FACE_SNEER])

figure('pliable',
       skin='#7a4f2e', skin2='#b07a4f', hair='#8a6a3a', hair2='#a98b56',
       tunic='#5c7a4a', tunic2='#3d5230', leg='#45301d', boot='#241a12',
       faces=[FACE_EAGER])

figure('help',
       skin='#8a5a33', skin2='#b8845a', hair='#4a3a2a', hair2='#5f4a34',
       tunic='#4a6478', tunic2='#33465a', leg='#45301d', boot='#241a12',
       faces=[FACE_KIND])

# The two men who come back out of the Valley of the Shadow with the evil
# report still on them: ordinary travellers in road-worn coats, one clutching
# his satchel and one with his face already turned to run.
figure('returner_1',
       skin='#6f4527', skin2='#a06d45', hair='#241a12', hair2='#3d2c1c',
       tunic='#6b4a2c', tunic2='#45301d', leg='#45301d', boot='#241a12',
       satchel=True, faces=[FACE_GRIEVED])

figure('returner_2',
       skin='#7a4f2e', skin2='#b07a4f', hair='#4a3a2a', hair2='#5f4a34',
       tunic='#4a5468', tunic2='#2f3646', leg='#45301d', boot='#241a12',
       faces=[FACE_AFRAID])

figure('wiseman',
       skin='#8a5f3c', skin2='#b58a63', hair='#8e8b86', hair2='#a9a6a0',
       tunic='#6a2f3a', tunic2='#431d25', leg='#45301d', boot='#241a12',
       body='robed', bearded=True, staff=True, faces=[FACE_SMUG])

figure('evangelist',
       skin='#7a5232', skin2='#a8764c', hair='#b9b4a8', hair2='#8e8b86',
       tunic='#cfc6b0', tunic2='#a89e88', leg='#45301d', boot='#241a12',
       body='robed', bearded=True, faces=[FACE_SOLEMN])

figure('goodwill',
       skin='#6f4527', skin2='#a06d45', hair='#2a1d14', hair2='#3f2c1e',
       tunic='#3f5442', tunic2='#2a3a2d', leg='#45301d', boot='#241a12',
       body='robed', bearded=True, faces=[FACE_WELCOME])

# The Street's own people. They are not in the story and never say a line of
# their own, but a street with nobody in it is a set, not a place: the woman at
# her door who laughs, and the carter who stops his horse to watch.
figure('street_woman',
       skin='#7a4f2e', skin2='#b07a4f', hair='#3d2c1c', hair2='#5a3f26',
       tunic='#4a5468', tunic2='#2f3646', leg='#3a3f4c', boot='#241a12',
       body='woman', faces=[FACE_SMUG])

figure('street_man',
       skin='#6f4527', skin2='#a06d45', hair='#241a12', hair2='#3d2c1c',
       tunic='#7a6a45', tunic2='#54492e', leg='#45301d', boot='#241a12',
       bearded=True, faces=[FACE_EAGER])

# Vain-confidence, the man on the by-path who answers "To the Celestial Gate":
# a fine ochre coat with a red sash and a feathered red cap, so he reads as a
# self-satisfied traveller rather than another carter of the fair road. The cap
# is stencilled onto every cell the way the fool's hood is, so the back and the
# walk carry it too and the face cell keeps the standing cell's silhouette.
VAIN_CAP = {
    'front': [(0, 9, 14, 'C'), (1, 7, 16, 'C'), (2, 5, 18, 'C'),
              (0, 18, 19, 'R'), (1, 17, 20, 'R')],
    'side': [(0, 10, 14, 'C'), (1, 8, 16, 'C'), (2, 6, 18, 'C'),
             (0, 17, 18, 'R'), (1, 17, 20, 'R')]
}


def vainhat(name):
    cells = FIGURES[name]['cells']
    for key in ('front-stand', 'front-step', 'front-face', 'front-step2'):
        cells[key] = stencil(cells[key], VAIN_CAP['front'])
    for key in ('back-stand', 'back-step', 'back-step2'):
        cells[key] = stencil(cells[key], VAIN_CAP['front'])
    for key in ('side-stand', 'side-step', 'side-step2'):
        cells[key] = stencil(cells[key], VAIN_CAP['side'])


figure('vain',
       skin='#7a4f2e', skin2='#b07a4f', hair='#3d2c1c', hair2='#5a3f26',
       tunic='#b8862a', tunic2='#6e4f14', leg='#45301d', boot='#241a12',
       sash=21, sash_color='#a3262b', faces=[FACE_VAIN],
       extra_legend={'C': '#a3262b', 'R': '#f0cf6a'})
vainhat('vain')

# The raiment: the same man at the cross, out of the rags and into new cloth. Every
# part of him is christian's -- height, head, face, boots, gait -- except the coat.
# The linen is bright and its shadow runs cool, which is what makes the change of
# clothes read on the road at 32 px instead of looking like the same coat relit.
figure('christian_raiment',
       skin='#5f3c22', skin2='#94643c', hair='#241a12', hair2='#3d2c1c',
       tunic='#e8e4d2', tunic2='#a3b3bf', leg='#45301d', boot='#241a12',
       sash=22, sash_color='#33597a', faces=[FACE_AFRAID])

# The armour of the Palace Beautiful: helmet, breastplate, sword and shield, put on
# him before he goes down into the valley. It is the raiment's body under steel --
# the same height and gait -- with the crown of the head closed by an open-faced
# helm, the shoulders broadened by pauldrons, and a red cross on the breastplate so
# the figure is a soldier at 32 px and not a man in a grey coat.
figure('christian_armoured',
       skin='#5f3c22', skin2='#94643c', hair='#241a12', hair2='#3d2c1c',
       tunic='#8d96a6', tunic2='#4d5566', leg='#3a4150', boot='#241a12',
       sash=22, sash_color='#7a2a2a', faces=[FACE_STEADY],
       extra_legend={'r': '#a3262b', 'o': '#c9a227', 'y': '#f2ecd2'})

HELM_FRONT = [(2, 8, 15, 'T'), (3, 7, 16, 'T'), (4, 6, 17, 'T'),
              (5, 6, 6, 't'), (5, 17, 17, 't'), (6, 6, 6, 't'), (6, 17, 17, 't')]
HELM_SIDE = [(2, 9, 15, 'T'), (3, 8, 16, 'T'), (4, 7, 16, 'T'),
             (5, 7, 7, 't'), (5, 16, 16, 't')]
PAULDRON = [(15, 4, 7, 'T'), (15, 16, 19, 'T'), (16, 4, 6, 't'), (16, 18, 20, 't')]
CROSS_FRONT = [(16, 11, 12, 'r'), (17, 11, 12, 'r'), (18, 11, 12, 'r'),
               (19, 11, 12, 'r'), (17, 9, 14, 'r')]
CROSS_SIDE = [(16, 11, 12, 'r'), (17, 11, 12, 'r'), (18, 11, 12, 'r'), (19, 11, 12, 'r')]


def armour(name):
    cells = FIGURES[name]['cells']
    for key in ('front-stand', 'front-step', 'front-face', 'front-step2'):
        if cells.get(key):
            cells[key] = stencil(cells[key], HELM_FRONT + PAULDRON + CROSS_FRONT)
    for key in ('side-stand', 'side-step', 'side-face', 'side-step2'):
        if cells.get(key):
            cells[key] = stencil(cells[key], HELM_SIDE + PAULDRON + CROSS_SIDE)
    for key in ('back-stand', 'back-step', 'back-face', 'back-step2'):
        if cells.get(key):
            cells[key] = stencil(cells[key], HELM_FRONT)


armour('christian_armoured')


# ---------------------------------------------------------------------------
# The champion: what the armoury hangs on him. The sword and the shield are the
# two pieces Bunyan names that a walking coat cannot show, so they are drawn on a
# figure of their own -- the duel is fought by a soldier, not by a man in grey who
# happens to own a blade.
# ---------------------------------------------------------------------------

def shield_spans(x0, y0, w, h, face, rim, cross):
    """A heater shield: shoulders cut a pixel, straight sides, a blunt point at the
    foot, a rim a pixel thick and the cross of faith down the face.

    From the outline rather than row by row, so the cross stays on the middle when
    the shield is resized for the profile.
    """
    spans = []
    for i in range(h):
        y = y0 + i
        if i == 0:
            a, b = 1, w - 1
        elif i == h - 2:
            a, b = 1, w - 1
        elif i == h - 1:
            a, b = 2, w - 2
        else:
            a, b = 0, w
        for x in range(a, b + 1):
            edge = i == 0 or x in (a, b)
            spans.append((y, x0 + x, x0 + x, rim if edge else face))
    mid = x0 + w // 2
    for i in range(1, h - 2):
        spans.append((y0 + i, mid - 1, mid, cross))
    for x in range(x0 + 2, x0 + w - 1):
        spans.append((y0 + 2, x, x, cross))
        spans.append((y0 + 3, x, x, cross))
    return spans


def sword_spans(x, top, guard, left, right, blade='y', grip='q', gold='o'):
    """A sword held point up: a two-pixel blade, a gold crossguard, a wrapped grip
    and a pommel. `left` and `right` are the ends of the guard on the cell."""
    spans = [(y, x, x + 1, blade) for y in range(top, guard)]
    spans.append((guard, left, right, gold))
    spans += [(y, x, x + 1, grip) for y in range(guard + 1, guard + 4)]
    spans.append((guard + 4, x, x + 1, gold))
    return spans


# A closed helm over the open-faced one the road figure wears: the crown stays, the
# face goes, and a sight slit crosses where the eyes were. A soldier in a fight has
# his visor down.
CHAMPION_HELM_FRONT = [
    (0, 11, 12, 'o'), (1, 11, 12, 'o'),
    (5, 7, 16, 'T'), (6, 7, 16, 'T'),
    (7, 7, 16, 'k'),
    (8, 7, 16, 'T'),
    (9, 7, 16, 't'),
    (10, 7, 16, 'T'),
    (11, 7, 16, 't'),
    (12, 8, 15, 'T'),
]
CHAMPION_HELM_SIDE = [
    (0, 11, 12, 'o'), (1, 11, 12, 'o'),
    (5, 8, 15, 'T'), (6, 8, 15, 'T'),
    (7, 8, 16, 'k'),
    (8, 8, 16, 'T'),
    (9, 8, 13, 't'),
    (10, 8, 13, 'T'),
    (11, 8, 13, 't'),
]

# The shield of faith on the left arm: in front the hand on our right, the heater
# covering the breastplate's far side and standing off the body into the empty
# columns of the cell. In profile it is the thing between him and the fiend.
SHIELD_FRONT = shield_spans(15, 14, 7, 10, 'T', 'k', 'r')
SHIELD_SIDE = shield_spans(15, 15, 7, 9, 'T', 'k', 'r')

# The sword in the right hand: raised beside the head in front, and in profile
# levelled at the fiend -- a blade held up beside the head in a side view is a
# salute, and the man this figure exists for is answering a rush. The crossguard
# stands upright at the edge of the coat, the grip sits inside it, and the point
# runs to the cell's rim, clear of the shield on the arm below.
SWORD_FRONT = sword_spans(1, 4, 17, 0, 3)
SWORD_SIDE = ([(13, 18, 23, 'y'), (14, 18, 23, 'y')] +
              [(y, 17, 17, 'o') for y in range(11, 17)] +
              [(13, 15, 16, 'k'), (14, 15, 16, 'k')] +
              [(13, 14, 14, 'o'), (14, 14, 14, 'o')])

# The road figure wears it, he does not hold it out. A harness has a belt, and a
# knight of the armoury's period hangs his sword from it on the left: the hilt comes
# up over the hipbone where the hand can find it, the scabbard runs down the thigh
# behind the leg. Drawn in the hand it stood a pixel off the coat with nothing
# touching it, so the blade read as floating beside him wherever the road turned.
#
# `c` is the leather of the scabbard and `d` its shadow, so the two-pixel band reads
# as a sheath and not a second blade; the gold pommel above the belt and the gold
# chape at the tip are what mark the ends of it.
SWORD_BELT_FRONT = ([(19, 16, 17, 'o')] +
                    [(y, 16, 17, 'k') for y in range(20, 22)] +
                    [(22, 15, 18, 'o')] +
                    [(y, 16, 16, 'c') for y in range(23, 30)] +
                    [(y, 17, 17, 'd') for y in range(23, 30)] +
                    [(30, 16, 17, 'o')])
SWORD_BELT_SIDE = ([(19, 6, 7, 'o')] +
                   [(y, 6, 7, 'k') for y in range(20, 22)] +
                   [(22, 5, 8, 'o')] +
                   [(23, 6, 6, 'c'), (23, 7, 7, 'd'),
                    (24, 5, 5, 'c'), (24, 6, 6, 'd'),
                    (25, 5, 5, 'c'), (25, 6, 6, 'd'),
                    (26, 4, 4, 'c'), (26, 5, 5, 'd'),
                    (27, 4, 4, 'c'), (27, 5, 5, 'd'),
                    (28, 3, 4, 'o')])

# Out of the sheath: the same man at the moment Apollyon straddles the way. In
# profile the blade is levelled at the fiend -- the arm out, the crossguard upright
# and the point reaching the cell's edge -- because a sword held up beside the head
# in a front view is a salute, and this is the answer to a rush. Seen from the front
# it is raised at the shoulder, where the walking frames carry the empty belt.
SWORD_DRAWN_FRONT = ([(y, 3, 4, 'y') for y in range(6, 17)] +
                     [(17, 2, 6, 'o')] +
                     [(y, 3, 4, 'k') for y in range(18, 21)] +
                     [(21, 3, 4, 'o')])
SWORD_DRAWN_SIDE = ([(18, 18, 23, 'y'), (19, 18, 23, 'y')] +
                    [(y, 17, 17, 'o') for y in range(17, 21)] +
                    [(18, 15, 16, 'k'), (19, 15, 16, 'k')] +
                    [(18, 14, 14, 'o'), (19, 14, 14, 'o')])


def mirror(spans):
    """The same spans seen from behind: the cell's columns are reversed."""
    return [(y, CELL_W - 1 - x1, CELL_W - 1 - x0, ch) for y, x0, x1, ch in spans]


def champion(name):
    cells = FIGURES[name]['cells']
    for key in ('front-stand', 'front-step', 'front-face', 'front-step2'):
        if cells.get(key):
            cells[key] = stencil(cells[key], CHAMPION_HELM_FRONT + SWORD_FRONT + SHIELD_FRONT)
    for key in ('side-stand', 'side-step', 'side-face', 'side-step2'):
        if cells.get(key):
            cells[key] = stencil(cells[key], CHAMPION_HELM_SIDE + SWORD_SIDE + SHIELD_SIDE)
    for key in ('back-stand', 'back-step', 'back-face', 'back-step2'):
        if cells.get(key):
            cells[key] = stencil(cells[key], CHAMPION_HELM_FRONT +
                                 mirror(SWORD_FRONT) + mirror(SHIELD_FRONT))


# The armour of God in full: the armoury's plate, a closed helm, the sword drawn
# and the shield up. Same height, same gait, same cross on the breastplate as the
# figure on the road, so the duel reads as the same man in a fight.
figure('christian_champion',
       skin='#5f3c22', skin2='#94643c', hair='#241a12', hair2='#3d2c1c',
       tunic='#8d96a6', tunic2='#4d5566', leg='#3a4150', boot='#241a12',
       sash=22, sash_color='#7a2a2a', faces=[FACE_STEADY],
       extra_legend={'r': '#a3262b', 'o': '#c9a227', 'y': '#f2ecd2'})

armour('christian_champion')
champion('christian_champion')


def belt_sword(name):
    """The road figure with the armoury's sword hung at his left hip."""
    cells = FIGURES[name]['cells']
    for key in ('front-stand', 'front-step', 'front-face', 'front-step2'):
        if cells.get(key):
            cells[key] = stencil(cells[key], SWORD_BELT_FRONT)
    for key in ('side-stand', 'side-step', 'side-face', 'side-step2'):
        if cells.get(key):
            cells[key] = stencil(cells[key], SWORD_BELT_SIDE)
    for key in ('back-stand', 'back-step', 'back-face', 'back-step2'):
        if cells.get(key):
            cells[key] = stencil(cells[key], mirror(SWORD_BELT_FRONT))


belt_sword('christian_armoured')


def drawn_sword(name):
    """The same harness at the moment the fiend straddles the way: out of the
    sheath and levelled. A blank cell is left blank -- the expression cells for the
    back and the profile are cut empty on purpose, and a blade painted into one of
    them would be a sword standing in the road with nobody holding it."""
    cells = FIGURES[name]['cells']
    empty = blank()
    for key in ('front-stand', 'front-step', 'front-face', 'front-step2'):
        if cells.get(key) and cells[key] != empty:
            cells[key] = stencil(cells[key], SWORD_DRAWN_FRONT)
    for key in ('side-stand', 'side-step', 'side-face', 'side-step2'):
        if cells.get(key) and cells[key] != empty:
            cells[key] = stencil(cells[key], SWORD_DRAWN_SIDE)
    for key in ('back-stand', 'back-step', 'back-face', 'back-step2'):
        if cells.get(key) and cells[key] != empty:
            cells[key] = stencil(cells[key], mirror(SWORD_DRAWN_FRONT))


# The man who meets Apollyon on the road. It is the road figure's body, height and
# gait under the same plate -- the valley is walked in the harness, not in a duel
# costume -- and the only difference is that the sword has left the scabbard.
figure('christian_drawn',
       skin='#5f3c22', skin2='#94643c', hair='#241a12', hair2='#3d2c1c',
       tunic='#8d96a6', tunic2='#4d5566', leg='#3a4150', boot='#241a12',
       sash=22, sash_color='#7a2a2a', faces=[FACE_STEADY],
       extra_legend={'r': '#a3262b', 'o': '#c9a227', 'y': '#f2ecd2'})

armour('christian_drawn')
drawn_sword('christian_drawn')

# One of the three Shining Ones who meet him at the cross: a white robe with the
# light about the head drawn as a gold band above the crown, hands out of the
# sleeves, and the belt at the waist that keeps a man's robe from reading as the
# woman's gown. Brightness is the whole figure -- at 2x on a phone it has to be the
# white thing on the screen, so the robe is near-white and only the boots go dark.
figure('shining',
       skin='#9c6b45', skin2='#cfae86', hair='#d9c894', hair2='#a8955f',
       tunic='#f6f5ee', tunic2='#b7c6d6', leg='#45301d', boot='#241a12',
       body='robed', hands=True, halo=True, faces=[FACE_SERENE])

# The two pilgrims who go with Christian after the cross, and the fiend they meet
# in the Valley of Humiliation. Faithful is the plain one: the same adult body as
# the men in the Street, an undyed brown coat, a satchel instead of the burden and
# a steady face. Hopeful is the younger, warmer one: russet, a short beard, and a
# mouth already open in answer.
figure('faithful',
       skin='#6f4527', skin2='#a06d45', hair='#4a3a2a', hair2='#5f4a34',
       tunic='#6b4a2c', tunic2='#45301d', leg='#45301d', boot='#241a12',
       satchel=True, faces=[FACE_STEADY])

figure('hopeful',
       skin='#7a4f2e', skin2='#b07a4f', hair='#2a1d14', hair2='#3f2c1e',
       tunic='#8a4b2a', tunic2='#5e2f1a', leg='#45301d', boot='#241a12',
       bearded=True, faces=[FACE_SPEAK])

# Talkative: "a tall man, and something more comely at a distance than at hand".
# The robe is the tall read on the sheets -- the coat-men's legs stop at the knee,
# his garment runs to the ankle -- and it is cut in a colour no pilgrim wears, a
# showy peacock blue with a gold belt and a cream collar, because the one thing a
# man who has never walked anywhere can do is dress as though he has. The hands are
# out of the sleeves: he has never in his life made a point without them.
figure('talkative',
       skin='#7d5233', skin2='#b3814f', hair='#2a1d14', hair2='#3f2c1e',
       tunic='#2f6f8c', tunic2='#1d4657', leg='#1d4657', boot='#241a12',
       body='robed', sash=21, sash_color='#c9a227', hands=True,
       faces=[FACE_TALK])

# Apollyon: hide in two dark tones with two lighter scale tones, the belly a lit
# furnace seam, bone horns and claws, pale eyes. The five symbols the human bodies
# do not use are supplied whole in `extra_legend`; the roar is stencilled inside
# the standing silhouette rather than cut as a head patch.
figure('apollyon',
       skin='#5e1418', skin2='#a3262b', hair='#2a2f42', hair2='#454b5c',
       tunic='#171a26', tunic2='#101c2e', leg='#171a26', boot='#c4b9a3',
       body='monster', expression=ROAR_SPANS,
       extra_legend={'v': '#24405f', 'r': '#101c2e', 'x': '#f0cf6a'})

# My Lord Hategood, the judge of Vanity Fair: the one man in the book who sits in
# judgement and condemns. He is authority, not a king or a soldier -- no crown, no
# sword -- so the read is all in the gown: deep plum under a fur collar and cuffs,
# a flat coif over grey hair, and a sour, heavy-jowled face. The fur, the coif and
# the shadowed cheeks are three symbols the human bodies have no use for, so they
# come in whole in `extra_legend`.
figure('hategood',
       skin='#7a4a2a', skin2='#b07a4f', hair='#8e8b86', hair2='#6f6b66',
       tunic='#3f2547', tunic2='#251430', leg='#251430', boot='#1a1420',
       body='judge', faces=[FACE_SOUR],
       extra_legend={'C': '#1e1a26', 'F': '#e8e2cf', 'f': '#b3a98f'})

# The four shepherds of the Delectable Mountains, and the gardener of Beulah who is
# of their number: a robed man with a staff planted in the ground. The robe is the
# colour of the slope he keeps -- a weathered olive that separates from the hedge
# and the drystone without going as pale as the Shining Ones -- and the staff is
# what makes him read as a keeper of sheep rather than another traveller.
figure('shepherd',
       skin='#7a5232', skin2='#a8764c', hair='#4a3a2a', hair2='#5f4a34',
       tunic='#5a6340', tunic2='#3c432a', leg='#45301d', boot='#241a12',
       body='robed', bearded=True, staff=True, faces=[FACE_KIND])


# ---------------------------------------------------------------------------
# The fair's own people. Bunyan gives them in one line -- "juggling cheats, games,
# plays, fools, apes, knaves, and rogues, and that of every kind" -- and they are
# what a town can sell that a city street cannot: a man under three balls, a fool
# with bells on his hood, and an ape kept to be stared at.
# ---------------------------------------------------------------------------

# A ball is not a limb, so the trick is painted after the walk is derived, like a
# staff: the arc stays up while the legs step underneath it. Oxblood at the top of
# the throw, ochre falling on his left and baize on his right -- the three cloths
# the rest of the fair is hung in, so the juggler belongs to the fair and not to a
# circus.
JUGGLE_SPANS = {
    'front': [(0, 10, 12, 'r'), (1, 10, 12, 'r'),
              (6, 1, 3, 'y'), (7, 1, 3, 'y'),
              (5, 20, 22, 'g'), (6, 20, 22, 'g')],
    'back': [(0, 10, 12, 'r'), (1, 10, 12, 'r'),
             (6, 20, 22, 'y'), (7, 20, 22, 'y'),
             (5, 1, 3, 'g'), (6, 1, 3, 'g')],
    'side': [(0, 13, 15, 'r'), (1, 13, 15, 'r'),
             (6, 2, 4, 'y'), (7, 2, 4, 'y'),
             (4, 19, 21, 'g'), (5, 19, 21, 'g')]
}


def toss(name):
    cells = FIGURES[name]['cells']
    for view in ('back', 'side'):
        for key in (view + '-stand', view + '-step', view + '-step2'):
            cells[key] = stencil(cells[key], JUGGLE_SPANS[view])
    for key in ('front-stand', 'front-step', 'front-face', 'front-step2'):
        cells[key] = stencil(cells[key], JUGGLE_SPANS['front'])


figure('juggler',
       skin='#7a4f2e', skin2='#b07a4f', hair='#2a1d14', hair2='#3f2c1e',
       tunic='#b8862a', tunic2='#7d5a1c', leg='#4a3a2a', boot='#241a12',
       faces=[FACE_EAGER],
       extra_legend={'r': '#a3262b', 'y': '#f0cf6a', 'g': '#2f5d3a'})
toss('juggler')

# The fool's coat is cut from the fair's own two cloths, so the joke is motley out
# of the same bolt as the awnings. The hood carries the two bells; there is no
# bauble, because a hood with bells already says fool at this size and a fourth
# vertical in the cell would read as the shepherd's staff.
FOOL_CAP = {
    'front': [(0, 5, 6, 'y'), (0, 17, 18, 'y'),
              (1, 6, 7, 'R'), (1, 16, 17, 'R'),
              (2, 5, 18, 'R'),
              (3, 7, 16, 'R')],
    'side': [(0, 2, 3, 'y'), (1, 3, 5, 'R'),
             (2, 3, 15, 'R'), (3, 7, 16, 'R')]
}


def harlequin(rows):
    grid = [list(r) for r in rows]
    for y in range(CELL_H):
        for x in range(CELL_W):
            if grid[y][x] == 'T' and (x // 2) % 2:
                grid[y][x] = 't'
    return [''.join(r) for r in grid]


def motley(name):
    cells = FIGURES[name]['cells']
    for key in ('front-stand', 'front-step', 'front-face', 'front-step2'):
        cells[key] = stencil(harlequin(cells[key]), FOOL_CAP['front'])
    for key in ('back-stand', 'back-step', 'back-step2'):
        cells[key] = stencil(harlequin(cells[key]), FOOL_CAP['front'])
    for key in ('side-stand', 'side-step', 'side-step2'):
        cells[key] = stencil(harlequin(cells[key]), FOOL_CAP['side'])


figure('fool',
       skin='#7a4f2e', skin2='#b07a4f', hair='#3d2c1c', hair2='#5a3f26',
       tunic='#2f5d3a', tunic2='#b8862a', leg='#a3262b', boot='#241a12',
       faces=[FACE_EAGER],
       extra_legend={'R': '#a3262b', 'y': '#f0cf6a'})
motley('fool')


# The ape of the fair, in the red coat the scene gives it: fur over a pale muzzle,
# on a body that is a monkey's from the ground up rather than a child's in a new
# palette. The face cell opens the mouth, which is what it does for a penny.
figure('ape',
       skin='#c4a273', skin2='#e3cba6', hair='#7d5533', hair2='#4a3020',
       tunic='#a3262b', tunic2='#5e1418', leg='#6b4526', boot='#3a2418',
       body='monkey', faces=[MONKEY_FACE])


# ---------------------------------------------------------------------------

# The stripes the giant's cudgel leaves. Bunyan gives the pair three days of
# wounds -- "alive was all", "very sore with the stripes" -- and the castle reads
# them on the body: the same two figures with the breast of the tunic opened and
# the blood under it. A wounded sheet is derived, never drawn twice, so a change
# to the tunic or the belt reaches it too.
def _wounded(src_name, out_name):
    src = FIGURES[src_name]
    fig = {'legend': dict(src['legend']), 'cells': {}}
    fig['legend'].setdefault('r', '#a3262b')
    fig['legend'].setdefault('q', '#7a2a2a')
    for ci, (key, rows) in enumerate(src['cells'].items()):
        body = [list(r) for r in rows]
        # Three cuts across the breast and a torn hem, placed by cell so the
        # walking frames carry the same wounds as the standing one.
        for i, y in enumerate((16, 18, 20)):
            if y >= len(body):
                continue
            x0 = 8 + ((ci * 3 + i * 4) % 7)
            for j in range(4):
                x = x0 + j - 1
                if 0 <= x < len(body[y]) and body[y][x] not in '.k':
                    body[y][x] = 'r' if j % 2 == 0 else 'q'
        for y in (22, 23):
            if y >= len(body):
                continue
            for x in range(6, 17, 2):
                if body[y][x] not in '.k' and (x + y + ci) % 3 == 0:
                    body[y][x] = 'k'
        fig['cells'][key] = [''.join(r) for r in body]
    FIGURES[out_name] = fig


_wounded('christian_armoured', 'christian_wounded')
_wounded('hopeful', 'hopeful_wounded')

ORDER = ['front-stand', 'front-step', 'front-face', 'front-step2',
         'back-stand', 'back-step', 'back-face', 'back-step2',
         'side-stand', 'side-step', 'side-face', 'side-step2']


# --- the satchel -----------------------------------------------------------
# The things Bunyan puts in Christian's hand: a roll to give in at the gate, a
# loaf, a bottle of wine, a cluster of raisins, and the key called Promise.
# Sixteen pixels square, because they are listed in the satchel and never worn.
ITEM_CELL = 16
ITEM_ORDER = ['roll', 'bread', 'loaf', 'wine', 'raisins', 'key']
ITEM_LEGEND = {
    'k': K,           # outline
    'w': '#efe3c8',   # parchment
    'b': '#c4b9a3',   # writing on the parchment
    'r': '#a3262b',   # the seal
    'o': '#a9743a',   # crust
    'c': '#c98f4a',   # crust, lit
    'd': '#6e4a22',   # crust, scored
    'e': '#9a7d55',   # crust, gone stale
    'm': '#6b7a52',   # mould
    'n': '#8d9c6f',   # mould, lit
    'g': '#2f4a24',   # bottle glass
    'l': '#4a6f2e',   # glass, lit
    'v': '#5e1418',   # wine
    'u': '#55305a',   # raisins
    'q': '#7a4560',   # raisins, lit
    'y': '#b8862a',   # gold
    'z': '#f0cf6a',   # gold, lit
}
ITEMS = {}


def item(name, rows):
    ITEMS[name] = rows


# The roll of Ephesians: a written certificate with a seal, and not a scroll on
# a rod, because what Bunyan puts in his hand is a thing to give in at a gate.
item('roll', [
    '................',
    '................',
    '..kkkkkkkkkkkk..',
    '.kwwwwwwwwwwwwk.',
    '.kwbbbbbbbbbbwk.',
    '.kwwwwwwwwwwwwk.',
    '.kwbbbbbbbbbbwk.',
    '.kwwwwwwwwwwwwk.',
    '.kwbbbbbbwwwwwk.',
    '.kwwwwwwwrrwwwk.',
    '.kwwwwwwwrrwwwk.',
    '.kwwwwwwwwwwwwk.',
    '.kwwwwwwwwwwwwk.',
    '..kkkkkkkkkkkk..',
    '................',
    '................',
])

# The loaf the goodwife cut into, carried out of the City of Destruction and
# lost in the Slough. It is drawn stale: the crust gone dry and dull, two blooms
# of mould on it, a crack through the middle and one side sagged flat, because it
# is the bread of a city that is not eternal and it does not keep a man alive.
item('bread', [
    '................',
    '................',
    '................',
    '................',
    '.....kkkkkk.....',
    '...kkeeeeeekk...',
    '..keeeeeeeeeek..',
    '.keemmeeeemmeek.',
    '.kemneeeeeenmek.',
    '.keeeeeeeeeeeek.',
    '.keeeeddddeeeek.',
    '.keeeeeeeemneek.',
    '..kddddddddddk..',
    '...kkddddddkk...',
    '.....kkkkkk.....',
    '................',
])

# The loaf the companions gave him at the bottom of the hill: warm, whole, and
# the only bread in the book that is given on the way.
item('loaf', [
    '................',
    '................',
    '................',
    '.....kkkkkk.....',
    '...kkcccccckk...',
    '..kcccccccccck..',
    '.kcoooooooooock.',
    '.kooodooooodook.',
    '.kooooooodooook.',
    '.kooooooodooook.',
    '.kooooooooooook.',
    '.kooooooooooook.',
    '..kcccccccccck..',
    '...kkcccccckk...',
    '.....kkkkkk.....',
    '................',
])

# A bottle of wine, and not a cup: it is carried on the road.
item('wine', [
    '................',
    '................',
    '................',
    '......kkkk......',
    '......kddk......',
    '......kkkk......',
    '.....kkggkk.....',
    '......kggk......',
    '....kkggggkk....',
    '....kggggggk....',
    '....kglggglk....',
    '....kgvvvvgk....',
    '....kgvvvvgk....',
    '....kggggggk....',
    '....kkkkkkkk....',
    '................',
])

item('raisins', [
    '................',
    '................',
    '................',
    '................',
    '.......kk.......',
    '......kqqk......',
    '.....kquuuk.....',
    '....kquuuuuk....',
    '...kquuuuuuuk...',
    '..kquuuuuuuuuk..',
    '..kuuuuquuuuuk..',
    '...kuuuuuuuuk...',
    '....kuuuuuuk....',
    '.....kuuuuk.....',
    '......kuuk......',
    '.......kk.......',
])

# The Key called Promise, gold, with a ward cut on the bit.
item('key', [
    '................',
    '................',
    '....kkkkkkkk....',
    '...kyzyyyyzyk...',
    '...kyykkkkyyk...',
    '...kyykkkkyyk...',
    '...kyyyyyyyyk...',
    '....kkkyykkk....',
    '.......kyyk.....',
    '.......kyyk.....',
    '.......kyyk.....',
    '.......kyyk.....',
    '.......kyykk....',
    '.......kyyk.....',
    '.......kyykk....',
    '......kkkkk.....',
])


def item_sheet():
    """The whole items sheet as (legend, rows): five 16x16 cells in a row."""
    legend = {k: v for k, v in ITEM_LEGEND.items()}
    rows = []
    for y in range(ITEM_CELL):
        rows.append(''.join(ITEMS[name][y] for name in ITEM_ORDER))
    return legend, rows


def verify_items(png):
    legend, rows = item_sheet()
    w, h, img = check_art.read_png(png)
    want_w, want_h = ITEM_CELL * len(ITEM_ORDER), ITEM_CELL
    assert (w, h) == (want_w, want_h), 'expected %dx%d, got %dx%d' % (want_w, want_h, w, h)
    bad = 0
    for y, row in enumerate(rows):
        for x, ch in enumerate(row):
            r, g, b, a = img[y][x * 4:x * 4 + 4]
            want = legend.get(ch)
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
                    print('  mismatch items (%d,%d) want %s got %s' % (x, y, want or 'blank', got))
    print('%s: %s (%d mismatched pixels)' % (png, 'EXACT' if bad == 0 else 'DIFFERS', bad))
    return bad == 0


def check():
    bad = 0
    for name, rows in ITEMS.items():
        if len(rows) != ITEM_CELL:
            print('  item %s has %d rows' % (name, len(rows)))
            bad += 1
        for y, row in enumerate(rows):
            if len(row) != ITEM_CELL:
                print('  item %s row %d is %d wide' % (name, y, len(row)))
                bad += 1
                break
        unknown = set(''.join(rows)) - set(ITEM_LEGEND) - {'.'}
        if unknown:
            print('  item %s uses unknown symbols %s' % (name, ''.join(sorted(unknown))))
            bad += 1
    for name, fig in FIGURES.items():
        for cell, rows in fig['cells'].items():
            if rows is None:
                print('  %s %s: empty' % (name, cell))
                bad += 1
                continue
            for y, row in enumerate(rows):
                if len(row) != CELL_W:
                    print('  %s %s row %d is %d wide' % (name, cell, y, len(row)))
                    bad += 1
                    break
            if len(rows) != CELL_H:
                print('  %s %s has %d rows' % (name, cell, len(rows)))
                bad += 1
            used = set(''.join(rows)) - {'.'}
            unknown = used - set(fig['legend'])
            if unknown:
                print('  %s %s uses unknown symbols %s' % (name, cell, ''.join(sorted(unknown))))
                bad += 1
        s, st = fig['cells']['front-stand'], fig['cells']['front-step']
        if s == st:
            print('  %s step frame is identical to the stand frame' % name)
            bad += 1
        # The second contact exists so the two legs can lead in turn. If it came
        # out the same as the first, the walk is still one foot hopping.
        for view in ('front', 'back', 'side'):
            a = fig['cells'][view + '-step']
            b = fig['cells'][view + '-step2']
            if a == b:
                print('  %s %s-step2 is identical to %s-step' % (name, view, view))
                bad += 1
                continue
            # And the difference has to be the right one: the boot on the floor
            # moves from one side of the figure to the other. Two contacts that
            # lift the same boot are a body bobbing on one leg.
            def lowest(cell):
                for row in reversed(cell):
                    if row.count('.') != CELL_W:
                        return row
                return ''
            on_a = [x for x, c in enumerate(lowest(a)) if c != '.']
            on_b = [x for x, c in enumerate(lowest(b)) if c != '.']
            if not on_a or not on_b:
                print('  %s %s has a contact with no foot on the floor' % (name, view))
                bad += 1
                continue
            if abs(sum(on_a) / len(on_a) - sum(on_b) / len(on_b)) < 2:
                print('  %s %s contacts keep the same foot down' % (name, view))
                bad += 1
        # An expression swaps only the head, so the face cell must keep the
        # standing silhouette exactly. A patch cut for another body leaves the
        # head off the neck or paints pixels where the body is transparent.
        face = fig['cells']['front-face']
        if any(''.join(face).replace('.', '')):
            for y in range(CELL_H):
                if (face[y].count('.') == CELL_W) != (s[y].count('.') == CELL_W) or \
                        [x for x, c in enumerate(face[y]) if c != '.'] != \
                        [x for x, c in enumerate(s[y]) if c != '.']:
                    print('  %s face cell changes the silhouette on row %d' % (name, y))
                    bad += 1
                    break
    # The ape of the fair is shown among the town's children, so it has to be a
    # different animal at a glance. Comparing colours is not enough: the first
    # version of this figure was the child's cells recoloured with a tail, and a
    # boy's outline in fur is a boy. It must neither stand in the child's shape
    # nor stand as tall.
    def solid(cell):
        return {(x, y) for y, row in enumerate(cell)
                for x, ch in enumerate(row) if ch != '.'}

    def height(cell):
        rows = [y for y, row in enumerate(cell) if row.strip('.')]
        return rows[-1] - rows[0] + 1

    child_stand = FIGURES['child']['cells']['front-stand']
    ape_stand = FIGURES['ape']['cells']['front-stand']
    shared = len(solid(child_stand) & solid(ape_stand))
    # Three quarters is the line between "built on the same body" and "drawn
    # beside it": the old recoloured child shared all of it, this one shares the
    # middle of the figure and nothing of the tail, the neck or the crown.
    if shared > len(solid(child_stand)) * 3 // 4:
        print('  ape stands in the child\'s silhouette (%d of %d shared pixels)'
              % (shared, len(solid(child_stand))))
        bad += 1
    if height(ape_stand) >= height(child_stand):
        print('  ape is %d rows tall, no smaller than the child\'s %d'
              % (height(ape_stand), height(child_stand)))
        bad += 1
    print('%d figures, %d items, %d problems' % (len(FIGURES), len(ITEMS), bad))
    return bad == 0


def sheet(name):
    fig = FIGURES[name]
    print('# %s legend %r' % (name, fig['legend']))
    for key in ORDER:
        rows = fig['cells'][key]
        print('# %s' % key)
        print('[' + ', '.join('"%s"' % r for r in rows) + ']')


def rows(name, cell):
    fig = FIGURES[name]
    r = fig['cells'][cell]
    print('[' + ', '.join('"%s"' % x for x in r) + ']')


def band(name, band_index, first=0, last=None):
    """Print one 96x96 sheet row (four cells side by side) as draw_map rows.

    One draw_map call per sheet row keeps a 24-px cell from landing at the wrong
    x, which is the mistake that costs a redraw. A row range prints only that
    strip, for patching one part of a sheet that is otherwise already right.
    """
    import json
    fig = FIGURES[name]
    last = CELL_H - 1 if last is None else last
    keys = ORDER[band_index * COLS:band_index * COLS + COLS]
    legend = {k: v for k, v in fig['legend'].items() if k != '.'}
    print('LEGEND ' + json.dumps(legend, sort_keys=True))
    print('ROWS ' + json.dumps([''.join(fig['cells'][k][y] for k in keys)
                                for y in range(first, last + 1)]))


def whole(name):
    """Print the entire 96x96 sheet as one draw_map: all 96 rows, in sheet order.

    A figure that has never been drawn needs every row, and three bands in three
    calls is three chances to draw one of them at the wrong y. One call of 96
    rows lands the whole sheet or nothing.
    """
    import json
    fig = FIGURES[name]
    legend = {k: v for k, v in fig['legend'].items() if k != '.'}
    print('LEGEND ' + json.dumps(legend, sort_keys=True))
    rows = [''.join(fig['cells'][k][y] for k in ORDER[r * COLS:r * COLS + COLS]).rstrip('.') or '.'
            for r in range(3) for y in range(CELL_H)]
    print('ROWS ' + json.dumps(rows))


def sheet_rows(name):
    """The whole sheet as (legend, rows), for a script driving Pivxel over MCP."""
    if name == 'items':
        return item_sheet()
    fig = FIGURES[name]
    legend = {k: v for k, v in fig['legend'].items() if k != '.'}
    rows = []
    for r in range(3):
        for y in range(CELL_H):
            rows.append(''.join(fig['cells'][k][y] for k in ORDER[r * COLS:r * COLS + COLS]))
    return legend, rows


def dims(name):
    """The canvas a sheet is drawn on: figures are 96x96, the satchel is a strip."""
    if name == 'items':
        return ITEM_CELL * len(ITEM_ORDER), ITEM_CELL
    return SHEET_W, SHEET_H


def verify(png, name):
    if name == 'items':
        return verify_items(png)
    fig = FIGURES[name]
    w, h, img = check_art.read_png(png)
    assert (w, h) == (SHEET_W, SHEET_H), 'expected %dx%d, got %dx%d' % (SHEET_W, SHEET_H, w, h)
    bad = 0
    for i, key in enumerate(ORDER):
        rows_ = fig['cells'][key]
        ox = (i % COLS) * CELL_W
        oy = (i // COLS) * CELL_H
        for y, row in enumerate(rows_):
            for x, ch in enumerate(row):
                r, g, b, a = img[oy + y][(ox + x) * 4:(ox + x) * 4 + 4]
                want = fig['legend'].get(ch)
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
                        print('  mismatch %s (%d,%d) want %s got %s' % (key, x, y, want or 'blank', got))
    print('%s: %s (%d mismatched pixels)' % (png, 'EXACT' if bad == 0 else 'DIFFERS', bad))
    return bad == 0


if __name__ == '__main__':
    cmd = sys.argv[1] if len(sys.argv) > 1 else 'check'
    if cmd == 'check':
        sys.exit(0 if check() else 1)
    if cmd == 'sheet':
        sheet(sys.argv[2])
    elif cmd == 'rows':
        rows(sys.argv[2], sys.argv[3])
    elif cmd == 'band':
        band(sys.argv[2], int(sys.argv[3]),
             int(sys.argv[4]) if len(sys.argv) > 4 else 0,
             int(sys.argv[5]) if len(sys.argv) > 5 else None)
    elif cmd == 'whole':
        whole(sys.argv[2])
    elif cmd == 'verify':
        sys.exit(0 if verify(sys.argv[2], sys.argv[3]) else 1)
    else:
        print(__doc__)
        sys.exit(2)
