# Serves the Icon Editor so it can reach every app's icon on the Desktop.
# Start it with "Open Icon Editor.bat" (same folder), then the editor opens at
#   http://localhost:8797/Bearcana/labs/icon-editor.html
#
# It only listens on this computer (127.0.0.1). Besides showing files it:
#   GET    /__icons                 lists the icon SVGs in the Desktop's app folders
#   GET    /__copies?icon=...       lists the saved copies of one icon
#   PUT    /__save?path=...         saves a copy (into icon-versions/) or the PNGs
#   POST   /__use?copy=...&icon=... makes a saved copy the real icon
#   DELETE /__save?path=...         deletes a saved copy

import http.server
import json
import sys
import urllib.parse
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]  # the Desktop: labs -> Bearcana -> Desktop
SKIP = {"node_modules", ".git", ".venv", "__pycache__", "dist", "build"}


VERSIONS = "icon-versions"  # copies live in this folder, next to the file they belong to
EDITABLE = ("icon", "card-back")  # file names the editor may open and save (card backs too)


def find_icons():
    found = []
    for app in sorted(p for p in ROOT.iterdir() if p.is_dir() and p.name not in SKIP and not p.name.startswith(".")):
        for depth in [d + p + "*.svg" for p in EDITABLE for d in ("", "*/", "*/*/")]:
            for f in sorted(app.glob(depth)):
                parts = f.relative_to(ROOT).parts
                if not any(part in SKIP or part == VERSIONS for part in parts):
                    found.append({"app": app.name, "path": "/" + f.relative_to(ROOT).as_posix()})
    return found


def resolve(url_path):
    rel = urllib.parse.unquote(url_path).lstrip("/")
    target = (ROOT / rel).resolve()
    if ROOT not in target.parents or len(target.relative_to(ROOT).parts) < 2:
        return None  # outside the Desktop, or loose on the Desktop itself
    return target


def safe_target(url_path):
    """An icon file inside an app folder (icon*.svg / icon*.png)."""
    target = resolve(url_path)
    if not target or not target.parent.is_dir():
        return None
    name, ext = target.name.lower(), target.suffix.lower()
    if not name.startswith(EDITABLE) or ext not in (".svg", ".png"):
        return None
    if ext == ".png" and not name.startswith("icon"):
        return None  # PNGs are only made for app icons
    return target


def copy_target(url_path):
    """A saved copy: <icon folder>/icon-versions/<icon name>@<when>.svg"""
    target = resolve(url_path)
    if not target or target.parent.name != VERSIONS or not target.parent.parent.is_dir():
        return None
    if "@" not in target.name or target.suffix.lower() != ".svg" or not target.name.lower().startswith(EDITABLE):
        return None
    return target


def rel(p):
    return "/" + p.relative_to(ROOT).as_posix()


def copies_of(icon):
    folder = icon.parent / VERSIONS
    if not folder.is_dir():
        return []
    original = icon.read_bytes() if icon.exists() else b""
    out = []
    for f in folder.glob(icon.stem + "@*.svg"):
        out.append({"path": rel(f), "label": f.stem.split("@", 1)[1], "time": f.stat().st_mtime,
                    "inUse": f.read_bytes() == original})
    return sorted(out, key=lambda c: c["time"], reverse=True)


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

    def query(self):
        url = urllib.parse.urlparse(self.path)
        return url.path, {k: v[0] for k, v in urllib.parse.parse_qs(url.query).items()}

    def body(self):
        size = int(self.headers.get("Content-Length", 0))
        if size > 20_000_000:
            raise ValueError("too big")
        return self.rfile.read(size)

    def do_GET(self):
        path, q = self.query()
        if path == "/__icons":
            return self.reply(200, find_icons())
        if path == "/__copies":
            icon = safe_target(q.get("icon", ""))
            if not icon:
                return self.reply(403, {"error": "not an icon"})
            return self.reply(200, copies_of(icon))
        return super().do_GET()

    def do_PUT(self):
        path, q = self.query()
        if path != "/__save":
            return self.reply(404, {"error": "unknown"})
        # A copy goes into icon-versions; anything else must be an icon file (the PNGs).
        target = copy_target(q.get("path", "")) or safe_target(q.get("path", ""))
        if not target:
            return self.reply(403, {"error": "Only icon files inside an app folder can be saved."})
        target.parent.mkdir(exist_ok=True)
        target.write_bytes(self.body())
        return self.reply(200, {"saved": rel(target)})

    def do_POST(self):
        path, q = self.query()
        if path != "/__use":
            return self.reply(404, {"error": "unknown"})
        # Make a saved copy the real icon. The very first time, the icon as it
        # was is kept as a copy named "original", so it can always be chosen again.
        copy, icon = copy_target(q.get("copy", "")), safe_target(q.get("icon", ""))
        if not copy or not icon or not copy.exists() or copy.parent.parent != icon.parent:
            return self.reply(403, {"error": "That copy doesn't belong to this icon."})
        keep = icon.parent / VERSIONS / f"{icon.stem}@original.svg"
        if icon.exists() and not keep.exists():
            keep.parent.mkdir(exist_ok=True)
            keep.write_bytes(icon.read_bytes())
        icon.write_bytes(copy.read_bytes())
        return self.reply(200, {"used": rel(copy)})

    def do_DELETE(self):
        path, q = self.query()
        target = copy_target(q.get("path", "")) if path == "/__save" else None
        if not target or not target.exists():
            return self.reply(403, {"error": "Only saved copies can be deleted."})
        target.unlink()
        return self.reply(200, {"deleted": rel(target)})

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
