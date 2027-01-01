#!/usr/bin/env python3
"""Draw every creature strip through Pivxel's own MCP server, headless.

    python3 tools/build-creatures.py            # all strips, into assets/sprites
    python3 tools/build-creatures.py halter     # one strip
    python3 tools/build-creatures.py --check    # rebuild to /tmp and diff, write nothing

A creature is a strip, not a sheet: `frames` cells of `cellw` px side by side,
each frame `h` tall. The spec in creature-specs.py says what the strip holds;
Pivxel draws it, and every export is diffed against the spec pixel by pixel
before it replaces the file on disk.
"""
import json
import os
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)


def find_pivxel():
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
    spec = importlib.util.spec_from_file_location('creature_specs', os.path.join(HERE, 'creature-specs.py'))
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
            'clientInfo': {'name': 'creature-builder', 'version': '1.0'},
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


def strip(specs, name):
    spec = specs.CREATURES[name]
    h = spec.get('h', specs.H)
    rows = [''.join(f[y] for f in spec['frames']) for y in range(h)]
    return spec['cellw'] * len(spec['frames']), h, rows


def build(client, specs, name, out_path):
    w, h, rows = strip(specs, name)
    client.call('create_canvas', {'width': w, 'height': h, 'bg_color': 'transparent'})
    client.call('draw_map', {'rows': rows, 'legend': specs.legend(), 'x': 0, 'y': 0})
    client.call('export_png', {'path': out_path, 'scale': 1})


def main(argv):
    check_only = '--check' in argv
    names = [a for a in argv if not a.startswith('-')]
    specs = load_specs()
    names = names or list(specs.CREATURES)
    binary = find_pivxel()
    if not binary:
        print('no pivxel binary found under this workspace')
        return 2
    out_dir = os.path.join(ROOT, 'assets', 'sprites')
    if not check_only:
        os.makedirs(out_dir, exist_ok=True)
    client = Client(binary)
    client.hello()
    bad = 0
    try:
        for name in names:
            out = ('/tmp/%s.png' % name) if check_only else os.path.join(out_dir, name + '.png')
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
    print('%d strips, %d differing' % (len(names), bad))
    return 0 if bad == 0 else 1


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
