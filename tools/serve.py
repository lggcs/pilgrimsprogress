#!/usr/bin/env python3
"""Serve the game to the LAN for phone testing.

    python3 tools/serve.py [port]      # default 8181

Binds 0.0.0.0 so the phone can reach it, sets the manifest MIME type Chrome
wants for an installable PWA, and disables caching so a reload always shows the
current build. Logs every request to stdout.
"""

import http.server
import os
import socket
import subprocess
import sys
from functools import partial

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8181


class Handler(http.server.SimpleHTTPRequestHandler):
    extensions_map = dict(
        http.server.SimpleHTTPRequestHandler.extensions_map,
        **{
            '.webmanifest': 'application/manifest+json',
            '.js': 'text/javascript',
            '.json': 'application/json',
            '.html': 'text/html; charset=utf-8',
            '.css': 'text/css; charset=utf-8',
            '.png': 'image/png',
        }
    )

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store, must-revalidate')
        super().end_headers()

    def log_message(self, fmt, *args):
        sys.stdout.write('%s %s\n' % (self.address_string(), fmt % args))
        sys.stdout.flush()

    def do_POST(self):
        # The page beacons errors and progress here so a phone-side crash can be
        # read on the desktop instead of squinting at the overlay.
        if self.path != '/__log':
            self.send_error(404, 'no such endpoint')
            return
        try:
            length = int(self.headers.get('Content-Length') or 0)
        except ValueError:
            length = 0
        body = self.rfile.read(min(max(length, 0), 8192)).decode('utf-8', 'replace')
        for line in (body.splitlines() or ['']):
            sys.stdout.write('CLIENT %s %s\n' % (self.address_string(), line[:500]))
        sys.stdout.flush()
        self.send_response(204)
        self.end_headers()


def addresses():
    try:
        out = subprocess.run(['hostname', '-I'], capture_output=True, text=True, timeout=5).stdout
    except OSError:
        out = ''
    found = []
    for token in out.split():
        if ':' in token:
            continue
        if token.startswith('127.'):
            continue
        found.append(token)
    if not found:
        probe = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        try:
            probe.connect(('8.8.8.8', 80))
            found.append(probe.getsockname()[0])
        except OSError:
            pass
        finally:
            probe.close()
    return found


def main():
    server = http.server.ThreadingHTTPServer(('0.0.0.0', PORT), partial(Handler, directory=ROOT))
    print('serving %s' % ROOT)
    print('listening on 0.0.0.0:%d' % PORT)
    for ip in addresses():
        print('  phone ->  http://%s:%d/' % (ip, PORT))
    print('(the phone must be on the same Wi-Fi network; Ctrl-C stops it)')
    sys.stdout.flush()
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print('\nstopped')
    finally:
        server.server_close()


if __name__ == '__main__':
    main()
