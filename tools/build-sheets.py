#!/usr/bin/env python3
"""Draw every figure sheet through Pivxel's own MCP server, headless.

    python3 tools/build-sheets.py            # all figures, into assets/sprites
    python3 tools/build-sheets.py christian  # one figure
    python3 tools/build-sheets.py --check    # rebuild to /tmp and diff, write nothing

The spec in art-specs.py says what the sheet contains; Pivxel is what draws it.
This speaks the same MCP protocol a session would -- initialize, create_canvas,
draw_map, export_png -- to `pivxel --mcp-stdio`, which needs no window or GPU.
Nineteen sheets is 76 hand rounds otherwise, and every one of them is a chance to
paste a band at the wrong y.

Every export is then diffed against the spec pixel by pixel, so a sheet is only
replaced when the file on disk is exactly the sheet the spec describes.
"""
import json
import os
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)


def find_pivxel():
    """The release binary, wherever the workspace keeps it. This repo may sit
    beside the crate or inside the Pivxel workspace, so the same binary is one or
    two directories up; neither is guessed, and the first that exists wins."""
    here = ROOT
    cands = [os.environ.get('PIVXEL')]
    for _ in range(3):
        here = os.path.dirname(here)
        cands.append(os.path.join(here, 'target', 'release', 'pivxel'))
    for c in cands:
        if c and os.path.exists(c):
            return c
    return None

sys.path.insert(0, HERE)


def load_specs():
    import importlib.util
    spec = importlib.util.spec_from_file_location('art_specs', os.path.join(HERE, 'art-specs.py'))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


class Client:
    def __init__(self, binary):
        self.proc = subprocess.Popen([binary, '--mcp-stdio'],
                                     stdin=subprocess.PIPE, stdout=subprocess.PIPE,
                                     stderr=subprocess.DEVNULL, text=True, bufsize=1)
        self.id = 0

    def _send(self, msg):
        self.proc.stdin.write(json.dumps(msg) + '\n')
        self.proc.stdin.flush()

    def _read(self, want_id):
        while True:
            line = self.proc.stdout.readline()
            if not line:
                raise RuntimeError('pivxel closed the pipe')
            try:
                msg = json.loads(line)
            except ValueError:
                continue
            if msg.get('id') == want_id:
                if 'error' in msg:
                    raise RuntimeError('mcp error: %s' % json.dumps(msg['error']))
                return msg['result']

    def request(self, method, params):
        self.id += 1
        self._send({'jsonrpc': '2.0', 'id': self.id, 'method': method, 'params': params})
        return self._read(self.id)

    def notify(self, method, params=None):
        self._send({'jsonrpc': '2.0', 'method': method, 'params': params or {}})

    def hello(self):
        self.request('initialize', {
            'protocolVersion': '2024-11-05',
            'capabilities': {},
            'clientInfo': {'name': 'sheet-builder', 'version': '1.0'},
        })
        self.notify('notifications/initialized')

    def call(self, tool, args):
        res = self.request('tools/call', {'name': tool, 'arguments': args})
        if res.get('isError'):
            raise RuntimeError('%s failed: %s' % (tool, json.dumps(res)[:400]))
        return res

    def close(self):
        try:
            self.proc.stdin.close()
            self.proc.wait(timeout=5)
        except Exception:
            self.proc.kill()


def build(client, specs, name, out_path):
    legend, rows = specs.sheet_rows(name)
    client.call('create_canvas', {'width': specs.SHEET_W, 'height': specs.SHEET_H,
                                  'bg_color': 'transparent'})
    client.call('draw_map', {'rows': rows, 'legend': legend, 'x': 0, 'y': 0})
    client.call('export_png', {'path': out_path, 'scale': 1})


def main(argv):
    check_only = '--check' in argv
    names = [a for a in argv if not a.startswith('-')]
    specs = load_specs()
    names = names or list(specs.FIGURES)
    binary = find_pivxel()
    if not binary:
        print('no pivxel binary found under this workspace')
        return 2
    client = Client(binary)
    client.hello()
    bad = 0
    try:
        for name in names:
            out = ('/tmp/%s.png' % name) if check_only else \
                os.path.join(ROOT, 'assets', 'sprites', name + '.png')
            build(client, specs, name, out)
            ok = specs.verify(out, name)
            if check_only and ok:
                os.unlink(out)
            if not ok:
                bad += 1
            elif not check_only:
                print('  wrote %s' % os.path.relpath(out, ROOT))
    finally:
        client.close()
    print('%d sheets, %d differing' % (len(names), bad))
    return 0 if bad == 0 else 1


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
