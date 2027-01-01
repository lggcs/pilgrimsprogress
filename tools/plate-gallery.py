#!/usr/bin/env python3
"""Build the plate gallery: every cut-scene picture at 2x, with the words that are
read over it, as one self-contained HTML page with the PNGs inlined.

    python3 tools/plate-gallery.py /tmp/plates-gallery.html

Each plate is referenced once, from a class rule, so a page of twenty-one pictures
inlines twenty-one PNGs and not two copies of each. The words come from the scene
files themselves -- the first line after a `{ plate: ... }` beat -- so the gallery
cannot drift away from the script it is showing.
"""
import base64
import json
import os
import re
import struct
import sys
import textwrap

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SCENE_FILES = ['src/content/act4/z2_bypath.js', 'src/content/act4/z3_castle.js']

ORDER = [
    ('castle_meadow_caught', 'the capture in the meadow'),
    ('castle_dungeon_door', 'the dungeon door shut'),
    ('castle_cell', 'the cell'),
    ('castle_wife_bed', 'Diffidence in bed'),
    ('castle_cudgel', 'the crab-tree cudgel'),
    ('castle_beaten_floor', 'the beating'),
    ('castle_counsel_giant', 'the second counsel'),
    ('castle_knife_light', 'the knife in the light'),
    ('castle_giant_rage', 'the giant\u2019s rage'),
    ('castle_swoon', 'Christian swoons'),
    ('castle_hopeful_dark', 'Hopeful in the dark'),
    ('castle_bed_talk', 'the bed-talk over the prisoners'),
    ('castle_bones_yard', 'the castle-yard'),
    ('castle_beaten_back', 'beaten back to the den'),
    ('castle_prayer', 'the Saturday midnight prayer'),
    ('castle_dawn_slot', 'the light before day'),
    ('castle_key_bosom', 'the key out of his bosom'),
    ('castle_key_lock', 'the key in the lock'),
    ('castle_outward_door', 'the outward door opened'),
    ('castle_undercroft', 'the undercroft'),
    ('castle_gate_creak', 'the gate creaks'),
    ('castle_pillar', 'the pillar at the stile'),
]


def plate_text():
    """Which words are read over each plate: the first `text:` beat that follows the
    `plate:` beat in the scene file, and the beat of its scene it belongs to."""
    out = {}
    for rel in SCENE_FILES:
        pending = None
        scene, beat = '', ''
        for line in open(os.path.join(ROOT, rel)):
            m = re.search(r"content\.scene\('([^']+)'", line)
            if m:
                scene = m.group(1)
            m = re.match(r'^      (\w+): \[', line)
            if m:
                beat = m.group(1)
            m = re.search(r"\{ plate: '([^']+)' \}", line)
            if m:
                pending = m.group(1)
                entry = out.setdefault(pending, {'scene': scene, 'beat': beat, 'text': ''})
                if not entry['text']:
                    entry['scene'], entry['beat'] = scene, beat
                continue
            m = re.search(r"\{ text: '((?:[^'\\]|\\.)*)'", line)
            if m and pending:
                # The first page is the one the picture belongs to; a plate that
                # comes back in an `after` beat keeps the words it opened on.
                if not out[pending]['text']:
                    out[pending]['text'] = m.group(1).replace("\\'", "'")
                pending = None
    return out


PLATES = plate_text()

# `act4.castle.escape` puts `castle_key_lock` over the words that describe the
# undercroft, and `castle_undercroft` first appears in `outward.locked` behind the
# yard-side bolt. Both sentences are in the script verbatim; each belongs to the
# other picture, so the gallery pairs them the other way round.
CAPTIONS = {
    'castle_key_lock': ("Then he went to the outward door that leads into the "
                        "Castle-yard, and with his Key opened that door also."),
    'castle_undercroft': ("The undercroft is cold and high, with a stair going up "
                          "into the dark and a lantern on its hook. At the far end "
                          "is the outward door that leads into the Castle-yard."),
}


def dims(path):
    d = open(path, 'rb').read(33)
    return struct.unpack('>II', d[16:24])


def data_uri(path):
    return 'data:image/png;base64,' + base64.b64encode(open(path, 'rb').read()).decode()


def esc(s):
    return s.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')


def wrap(text, n):
    return textwrap.wrap(text, n, break_long_words=False, break_on_hyphens=False)


def scrim_card(cls, text, w, h, frames):
    """The stage page as the game draws it: the picture at 2x, eight bands of
    scrim over the bottom 96 px, and the words 18 px in from the left. A strip is
    stepped through its cells, one per beat, the way the game turns it."""
    lines = wrap(text, 58)[:5]
    bands = ''.join(
        '<div style="height:12px;background:rgba(13,11,15,%.3f)"></div>' % (0.32 + i * 0.088)
        for i in range(8))
    body = ''.join('<div>%s</div>' % esc(ln) for ln in lines)
    anim = ' animation:%s 2s steps(%d) infinite;' % (cls + 'turn', frames) if frames > 1 else ''
    return f'''
      <div class="frame {cls}" style="background-size:{w * 2}px {h * 2}px;{anim}">
        <div class="scrim">{bands}</div>
        <div class="words"><div class="name">NARRATOR</div>{body}</div>
      </div>'''


def main():
    rules, cards = [], []
    for index, (name, title) in enumerate(ORDER):
        path = os.path.join(ROOT, 'assets', 'plates', name + '.png')
        w, h = dims(path)
        cls = 'p%d' % index
        rules.append('.%s{background-image:url(%s)}' % (cls, data_uri(path)))
        info = PLATES.get(name, {})
        text = CAPTIONS.get(name, info.get('text', ''))
        frames = w // 240
        if frames > 1:
            rules.append('@keyframes %sturn{from{background-position:0 0}'
                         'to{background-position:-%dpx 0}}' % (cls, w * 2))
        frames_note = (f'{frames} frames, one cell per beat' if frames > 1 else 'one frame')
        where = esc(info.get('scene', ''))
        if info.get('beat'):
            where += ' \u00b7 beat ' + esc(info['beat'])
        cells = ''.join(
            f'<div class="cell {cls}" style="background-position:-{i * 480}px 0;'
            f'background-size:{w * 2}px {h * 2}px"></div>'
            for i in range(frames))
        cards.append(f'''
    <section class="card">
      <h2>{esc(title)} <span class="tag">{esc(name)}</span></h2>
      <div class="meta">{w}&times;{h} \u2014 drawn at 2&times; to 480&times;270 \u2014
        {frames_note} \u2014 {where}</div>
      <div class="strip">{cells}</div>
      <div class="label">as a stage page, with the words over the scrim</div>
      {scrim_card(cls, text, w, h, frames)}
    </section>''')

    extras = []
    for name, title in [('christian_wounded', 'Christian, beaten \u2014 96\u00d796 sheet'),
                        ('hopeful_wounded', 'Hopeful, beaten \u2014 96\u00d796 sheet'),
                        ('halter', 'the halter \u2014 16\u00d716'),
                        ('vial', 'the vial \u2014 16\u00d716')]:
        path = os.path.join(ROOT, 'assets', 'sprites', name + '.png')
        w, h = dims(path)
        cls = 's_' + name
        rules.append('.%s{background-image:url(%s)}' % (cls, data_uri(path)))
        extras.append(f'''
      <figure>
        <div class="sprite {cls}" style="width:{w * 6}px;height:{h * 6}px"></div>
        <figcaption>{esc(title)}</figcaption>
      </figure>''')

    html = f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8">
<title>Doubting Castle \u2014 the cut-scene plates</title>
<style>
  :root {{ color-scheme: dark; }}
  body {{ margin:0; background:#0d0b0f; color:#c4b9a3;
         font:14px/1.5 ui-monospace, "DejaVu Sans Mono", monospace; }}
  header {{ padding:28px 32px 8px; max-width:1040px; margin:0 auto; }}
  h1 {{ font-size:18px; color:#f0cf6a; margin:0 0 6px; letter-spacing:.04em; }}
  header p {{ margin:0; color:#8a8172; max-width:74ch; }}
  main {{ max-width:1040px; margin:0 auto; padding:16px 32px 64px; }}
  .card {{ border-top:1px solid #241a12; padding:26px 0 30px; }}
  h2 {{ font-size:15px; color:#e8dcc0; margin:0 0 4px; font-weight:600; }}
  .tag {{ color:#6b7280; font-weight:400; font-size:12px; }}
  .meta {{ color:#7d7466; font-size:12px; margin-bottom:14px; }}
  .strip {{ display:flex; gap:10px; flex-wrap:wrap; }}
  .cell {{ width:480px; height:270px; image-rendering:pixelated;
           background-repeat:no-repeat; background-size:auto; box-shadow:0 0 0 1px #241a12; }}
  .label {{ color:#6b7280; font-size:11px; margin:16px 0 8px;
            text-transform:uppercase; letter-spacing:.08em; }}
  .frame {{ position:relative; width:480px; max-width:100%; height:270px;
            background-size:480px 270px; image-rendering:pixelated; overflow:hidden;
            box-shadow:0 0 0 1px #241a12; }}
  .scrim {{ position:absolute; left:0; right:0; top:174px; }}
  .words {{ position:absolute; left:18px; top:182px; right:18px; color:#e8dcc0;
            font-size:12px; line-height:16px; text-shadow:0 1px 0 #0d0b0f; }}
  .words .name {{ color:#f0cf6a; letter-spacing:.06em; font-size:11px; margin-bottom:6px; }}
  .figures {{ display:flex; gap:26px; flex-wrap:wrap; align-items:flex-end; margin-top:8px; }}
  .sprite {{ image-rendering:pixelated; background-size:100% 100%; background-repeat:no-repeat;
             background-color:#171a26; box-shadow:0 0 0 1px #241a12; }}
  figcaption {{ color:#7d7466; font-size:12px; margin-top:6px; }}
  {chr(10).join('  ' + r for r in rules)}
</style></head>
<body>
<header>
  <h1>Doubting Castle \u2014 the cut-scene plates</h1>
  <p>All {len(ORDER)} pictures, each at the 2&times; the castle is drawn at, then the same
     picture as a stage page with its own words over the scrim: eight bands of
     black, 0.32 to 0.94, over the bottom 96 px of the 270.</p>
</header>
<main>
{''.join(cards)}
  <section class="card">
    <h2>The two men, and the giant\u2019s other two <span class="tag">sprites</span></h2>
    <div class="meta">The wounded sheets are derived from the whole ones, so a change to
      the tunic reaches both; the halter and the vial are drawn the way the knife is,
      upright, on a 16&times;16 cell.</div>
    <div class="figures">{''.join(extras)}</div>
  </section>
</main>
</body></html>'''
    out = sys.argv[1] if len(sys.argv) > 1 else '/tmp/plates-gallery.html'
    open(out, 'w').write(html)
    print('%s (%.1f KB)' % (out, len(html) / 1024.0))


main()
