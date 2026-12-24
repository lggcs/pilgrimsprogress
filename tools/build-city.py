#!/usr/bin/env python3
"""Draw the Celestial City's atlas through Pivxel's own MCP server, headless.

    python3 tools/build-city.py           # write assets/tiles_city.png
    python3 tools/build-city.py --check   # rebuild to /tmp and diff, write nothing

city-specs.py says what the atlas contains; Pivxel is what draws it. This speaks
the same protocol a session would -- initialize, create_canvas, draw_map,
export_png -- to `pivxel --mcp-stdio`, exactly as build-sheets.py does for the
figures, and then diffs the export against the spec pixel by pixel. The file on
disk is only replaced when it is the atlas the spec describes.
"""
import importlib.util
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)

W = 128
H = 48


def load(name, path):
    spec = importlib.util.spec_from_file_location(name, path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def find_pivxel():
    """The release binary, wherever the workspace keeps it. build-sheets.py looks
    two directories above the repo; this repo sits inside the Pivxel workspace, so
    the same binary is one above it. Neither is guessed: the first that exists."""
    here = ROOT
    cands = [os.environ.get('PIVXEL')]
    for _ in range(3):
        here = os.path.dirname(here)
        cands.append(os.path.join(here, 'target', 'release', 'pivxel'))
    for c in cands:
        if c and os.path.exists(c):
            return c
    return None


def main(argv):
    check_only = '--check' in argv
    sheets = load('build_sheets', os.path.join(HERE, 'build-sheets.py'))
    specs = load('city_specs', os.path.join(HERE, 'city-specs.py'))
    binary = find_pivxel()
    if not binary:
        print('no pivxel binary found (set PIVXEL)')
        return 2
    out = '/tmp/tiles_city.png' if check_only else \
        os.path.join(ROOT, 'assets', 'tiles_city.png')
    client = sheets.Client(binary)
    client.hello()
    try:
        client.call('create_canvas', {'width': W, 'height': H, 'bg_color': 'transparent'})
        for row in range(3):
            client.call('draw_map', {'rows': specs.atlas_row(row),
                                     'legend': specs.P, 'x': 0, 'y': row * 16})
        client.call('export_png', {'path': out, 'scale': 1})
    finally:
        client.close()
    ok = specs.verify(out)
    if check_only and os.path.exists(out):
        os.unlink(out)
    print('%s %s' % ('wrote' if ok and not check_only else 'differs',
                     os.path.relpath(out, ROOT) if not check_only else '(check only)'))
    return 0 if ok else 1


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
