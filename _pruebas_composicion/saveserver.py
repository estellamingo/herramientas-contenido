# Servidor local de pruebas (no se versiona): sirve el proyecto sin caché y guarda los PNG que envía el banco de pruebas.
# Uso: python3 saveserver.py <raíz del proyecto> <carpeta de salida> <puerto>
import os, re, sys
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from urllib.parse import urlparse, parse_qs

root, out, port = sys.argv[1], sys.argv[2], int(sys.argv[3])
SAFE = re.compile(r'^[\w.\-]+$')

class H(SimpleHTTPRequestHandler):
    def __init__(self, *a, **k):
        super().__init__(*a, directory=root, **k)
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()
    def do_POST(self):
        u = urlparse(self.path)
        q = parse_qs(u.query)
        d, n = q.get('dir', [''])[0], q.get('name', [''])[0]
        if u.path != '/__save' or not SAFE.match(d) or not SAFE.match(n):
            self.send_error(400); return
        os.makedirs(os.path.join(out, d), exist_ok=True)
        body = self.rfile.read(int(self.headers.get('Content-Length', 0)))
        with open(os.path.join(out, d, n), 'wb') as f:
            f.write(body)
        self.send_response(200); self.send_header('Content-Length', '0'); self.end_headers()

ThreadingHTTPServer(('127.0.0.1', port), H).serve_forever()
