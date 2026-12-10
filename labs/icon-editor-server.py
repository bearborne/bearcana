# Serves the Icon Editor so it can reach every app's icon on the Desktop.
# Start it with "Open Icon Editor.bat" (same folder), then the editor opens at
#   http://localhost:8797/Bearcana/labs/icon-editor.html
#
# It only listens on this computer (127.0.0.1). Besides showing files it does
# two things for the editor:
#   GET  /__icons          the list of icon SVGs found in the Desktop's app folders
#   PUT  /__save?path=...  saves an icon file back to disk (only files named
#                          icon*.svg or icon*.png, only inside an app folder)

import http.server
import json
import sys
import urllib.parse
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]  # the Desktop: labs -> Bearcana -> Desktop
SKIP = {"node_modules", ".git", ".venv", "__pycache__", "dist", "build"}


def find_icons():
    found = []
    for app in sorted(p for p in ROOT.iterdir() if p.is_dir() and p.name not in SKIP and not p.name.startswith(".")):
        for depth in ("icon*.svg", "*/icon*.svg", "*/*/icon*.svg"):
            for f in sorted(app.glob(depth)):
                if not any(part in SKIP for part in f.relative_to(ROOT).parts):
                    found.append({"app": app.name, "path": "/" + f.relative_to(ROOT).as_posix()})
    return found


def safe_target(url_path):
    rel = urllib.parse.unquote(url_path).lstrip("/")
    target = (ROOT / rel).resolve()
    if ROOT not in target.parents or len(target.relative_to(ROOT).parts) < 2:
        return None  # outside the Desktop, or loose on the Desktop itself
    if not target.parent.is_dir():
        return None
    name = target.name.lower()
    if not name.startswith("icon") or target.suffix.lower() not in (".svg", ".png"):
        return None
    return target


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **kw):
        super().__init__(*a, directory=str(ROOT), **kw)

    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()

    def reply(self, code, data):
        body = json.dumps(data).encode()
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        if self.path.split("?")[0] == "/__icons":
            return self.reply(200, find_icons())
        return super().do_GET()

    def do_PUT(self):
        url = urllib.parse.urlparse(self.path)
        if url.path != "/__save":
            return self.reply(404, {"error": "unknown"})
        path = urllib.parse.parse_qs(url.query).get("path", [""])[0]
        target = safe_target(path)
        if not target:
            return self.reply(403, {"error": "Only icon*.svg / icon*.png files inside an app folder can be saved."})
        size = int(self.headers.get("Content-Length", 0))
        if size > 20_000_000:
            return self.reply(413, {"error": "too big"})
        target.write_bytes(self.rfile.read(size))
        return self.reply(200, {"saved": "/" + target.relative_to(ROOT).as_posix()})

    def log_message(self, *a):
        pass


port = int(sys.argv[1]) if len(sys.argv) > 1 else 8797
print(f"Icon Editor: http://localhost:{port}/Bearcana/labs/icon-editor.html")
class Server(http.server.ThreadingHTTPServer):
    allow_reuse_address = False  # on Windows, reuse would quietly share a port another program uses


try:
    Server(("127.0.0.1", port), Handler).serve_forever()
except OSError:
    print(f"Port {port} is already in use. Is the Icon Editor already open? Close the other window and try again.")
    input("Press Enter to close.")
