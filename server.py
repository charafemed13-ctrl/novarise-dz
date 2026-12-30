"""Static server for the NOVARISE site and /admin dashboard on Render.

Render settings:
    Build command : pip install -r requirements.txt
    Start command : python server.py

Reads PORT from the environment, binds to 0.0.0.0, and serves the folder
containing this file (index.html + admin/index.html + assets/).
Uses the Python standard library only — no third-party dependencies.
"""
import mimetypes
import os
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent

for ext, mime in {
    ".woff2": "font/woff2",
    ".woff": "font/woff",
    ".svg": "image/svg+xml",
    ".js": "application/javascript",
    ".mjs": "application/javascript",
    ".css": "text/css",
    ".json": "application/json",
    ".webp": "image/webp",
    ".jpeg": "image/jpeg",
    ".jpg": "image/jpeg",
    ".png": "image/png",
    ".wav": "audio/wav",
    ".mp3": "audio/mpeg",
    ".ogg": "audio/ogg",
}.items():
    mimetypes.add_type(mime, ext)


class NovariseHandler(SimpleHTTPRequestHandler):
    """Serve static files from BASE_DIR with sensible cache headers."""

    def end_headers(self):
        clean_path = self.path.split("?", 1)[0]
        if clean_path.endswith((".html", ".js", ".css")):
            self.send_header("Cache-Control", "no-cache")
        super().end_headers()


def main():
    host = os.environ.get("HOST") or "0.0.0.0"
    port = int(os.environ.get("PORT") or "8000")
    handler = partial(NovariseHandler, directory=str(BASE_DIR))
    server = ThreadingHTTPServer((host, port), handler)
    print(f"NOVARISE serving {BASE_DIR} at http://{host}:{port}", flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
