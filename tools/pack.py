"""Make a standalone HTML with embedded ES modules and PNGs. No bundler required."""

import base64
import json
import re
import sys
from pathlib import Path

root = Path(__file__).resolve().parents[1]
out = Path(sys.argv[1]) if len(sys.argv) > 1 else root / "GAME.html"


def data(mime, b):
    return "data:" + mime + ";base64," + base64.b64encode(b).decode()


images = {
    f.stem: data("image/png", f.read_bytes()) for f in (root / "assets").glob("*.png")
    if f.stem not in {"depot", "armor", "valley", "embers", "titan"}
}
modules = {}
for f in (root / "src").glob("*.js"):
    js = re.sub(
        r"""(['"])\./([\w-]+)\.js\1""", r'"game/\2"', f.read_text(encoding="utf8")
    )
    modules["game/" + f.stem] = data("text/javascript", js.encode())
html = (root / "index.html").read_text(encoding="utf8")
css = (root / "style.css").read_text(encoding="utf8")
html = re.sub(
    r'<link rel="stylesheet" href="style.css"\s*/?>',
    lambda _: "<style>" + css + "</style>",
    html,
)
html = html.replace("assets/cover.png", images.pop("cover")).replace(
    "assets/tree.png", images["tree"]
)
audio = data("audio/mpeg", (root / "assets/game.mp3").read_bytes())
scripts = (
    '<script type="importmap">' + json.dumps({"imports": modules}) + "</script>"
    "<script>window.gameAudio=" + json.dumps(audio) + "</script>"
    "<script>window.gameImages=" + json.dumps(images) + "</script>"
    '<script type="module">import "game/main"</script>'
)
html = html.replace('<script type="module" src="src/main.js"></script>', scripts)
assert scripts in html and "<style>" in html
out.write_text(html, encoding="utf8")
print(out, out.stat().st_size, "bytes")
