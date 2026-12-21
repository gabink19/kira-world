"""Read-only LAN endpoint. Never relay a GitHub credential or asset URL."""
import http.server
import ipaddress
import re
import sys
import time
sys.path.insert(0, '/FD/kira-tools')
from access import api, repo

def latest():
    if repo != 'gabink19/kira-world':
        raise ValueError()
    releases = api('repos/' + repo + '/releases?per_page=100')
    if not isinstance(releases, list):
        raise ValueError()
    versions = []
    for release in releases:
        tag = release.get('tag_name', '')
        if release.get('draft') or release.get('prerelease') or not re.fullmatch(r'v[0-9]{1,5}\.[0-9]{1,5}\.[0-9]{1,5}', tag):
            continue
        name = 'Kira-World-' + tag[1:] + '-release.apk'
        if any(a['name'] == name and a['state'] == 'uploaded' and a['size'] for a in release['assets']):
            versions.append(tuple(map(int, tag[1:].split('.'))))
    return '.'.join(map(str, max(versions)))

class Handler(http.server.BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def do_GET(self):
        if self.path != '/kira/version' or ipaddress.ip_address(self.client_address[0]) not in ipaddress.ip_network('192.168.1.0/24'):
            self.send_error(404)
            return
        if time.monotonic() >= self.server.refresh:
            try:
                self.server.version = latest().encode('ascii')
                self.server.refresh = time.monotonic() + 300
            except Exception:
                self.server.version = None
                self.server.refresh = time.monotonic() + 30
        if not self.server.version:
            self.send_error(503)
            return
        self.send_response(200)
        self.send_header('Content-Type', 'text/plain')
        self.send_header('Content-Length', str(len(self.server.version)))
        self.end_headers()
        self.wfile.write(self.server.version)

    def setup(self):
        super().setup()
        self.connection.settimeout(4)

if __name__ == '__main__':
    server = http.server.HTTPServer(('192.168.1.26', 8105), Handler)
    server.refresh = 0
    server.serve_forever()
