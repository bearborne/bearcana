# Turns the card back drawings (card-back-sky.svg, card-back-art.svg) into
# plain pictures (.webp) for the app. The drawings have grain and shine
# filters in them, and drawing those on the phone or computer while the app
# runs froze the animations for one to two seconds.
#
# The gold frame is left out of the pictures: shrunk and tilted, so thin a line
# broke up into dashes. The app draws it itself (style.css, .cback::before).
#
# RUN THIS AGAIN AFTER CHANGING EITHER card-back SVG:
#   python labs/bake-card-back.py
# (needs Chrome, and Pillow: pip install pillow)

import subprocess
import tempfile
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
W, H = 784, 1358      # the drawings' own size
OUT = (448, 776)      # as sharp as the biggest card back on any screen needs

for name in ("card-back-sky", "card-back-art"):
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as tmp:
        page, shot = Path(tmp) / "p.html", Path(tmp) / "p.png"
        drawing = (ROOT / f"{name}.svg").read_text(encoding="utf-8")
        assert drawing.count('<g id="frame"') == 1
        (Path(tmp) / "back.svg").write_text(drawing.replace('<g id="frame"', '<g id="frame" display="none"'), encoding="utf-8")
        svg = (Path(tmp) / "back.svg").as_uri()
        page.write_text(f'<body style="margin:0;overflow:hidden"><img src="{svg}" style="display:block;width:{W}px;height:{H}px">')
        subprocess.run([CHROME, "--headless=new", f"--user-data-dir={tmp}/profile", "--hide-scrollbars",
                        "--allow-file-access-from-files", "--force-device-scale-factor=1",
                        f"--window-size={W},{H + 200}", f"--screenshot={shot}", page.as_uri()],
                       check=True, capture_output=True, timeout=60)
        img = Image.open(shot).convert("RGB").crop((0, 0, W, H))
        img.resize(OUT, Image.LANCZOS).save(ROOT / f"{name}.webp", quality=92, method=6)
        print(name, (ROOT / f"{name}.webp").stat().st_size // 1024, "KB")
