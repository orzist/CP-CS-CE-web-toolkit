#!/usr/bin/env python3
"""High-performance static server with COOP/COEP, gzip compression, and immutable caching."""
import gzip
import http.server
import mimetypes
import os
import socketserver
import sys

PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8080
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

mimetypes.add_type("application/wasm", ".wasm")
mimetypes.add_type("application/javascript", ".js")
mimetypes.add_type("application/json", ".json")
mimetypes.add_type("image/svg+xml", ".svg")
mimetypes.add_type("font/woff2", ".woff2")

IMMUTABLE_EXTS = (".wasm", ".woff", ".woff2", ".ttf", ".png", ".jpg", ".jpeg", ".ico")
CACHE_EXTS = (".js", ".mjs", ".css", ".json", ".svg", ".map")
GZIP_EXTS = (".html", ".js", ".mjs", ".css", ".json", ".svg", ".txt", ".md")


class TurboCOIHandler(http.server.SimpleHTTPRequestHandler):
    protocol_version = "HTTP/1.1"
    wbufsize = 262144

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def _cache_header(self, path_lower):
        if path_lower.endswith(IMMUTABLE_EXTS):
            return "public, max-age=31536000, immutable"
        if path_lower.endswith(CACHE_EXTS):
            return "public, max-age=86400"
        return "no-cache"

    def do_GET(self):
        path = self.translate_path(self.path)
        path_lower = path.lower()
        accept_gz = "gzip" in (self.headers.get("Accept-Encoding") or "")
        if os.path.isfile(path) and accept_gz and path_lower.endswith(GZIP_EXTS):
            try:
                sz = os.path.getsize(path)
                if 1024 <= sz <= 25 * 1024 * 1024:
                    with open(path, "rb") as f:
                        raw = f.read()
                    comp = gzip.compress(raw, compresslevel=5)
                    if len(comp) < len(raw):
                        ctype = self.guess_type(path)
                        self.send_response(200)
                        self.send_header("Content-Type", ctype)
                        self.send_header("Content-Encoding", "gzip")
                        self.send_header("Vary", "Accept-Encoding")
                        self.send_header("Content-Length", str(len(comp)))
                        self.send_header("Cross-Origin-Opener-Policy", "same-origin")
                        self.send_header("Cross-Origin-Embedder-Policy", "require-corp")
                        self.send_header("Cache-Control", self._cache_header(path_lower))
                        self.end_headers()
                        self.wfile.write(comp)
                        return
            except Exception:
                pass
        super().do_GET()

    def end_headers(self):
        path_lower = self.path.split("?", 1)[0].lower()
        self.send_header("Cross-Origin-Opener-Policy", "same-origin")
        self.send_header("Cross-Origin-Embedder-Policy", "require-corp")
        self.send_header("Cache-Control", self._cache_header(path_lower))
        super().end_headers()

    def copyfile(self, source, outputfile):
        while True:
            buf = source.read(262144)
            if not buf:
                break
            outputfile.write(buf)

    def log_message(self, format, *args):
        pass


class ThreadingHTTPServer(socketserver.ThreadingMixIn, http.server.HTTPServer):
    daemon_threads = True
    allow_reuse_address = True


if __name__ == "__main__":
    with ThreadingHTTPServer(("127.0.0.1", PORT), TurboCOIHandler) as httpd:
        print(f"Serving {ROOT} on http://127.0.0.1:{PORT}/ (COOP/COEP + gzip + immutable cache)")
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            pass
