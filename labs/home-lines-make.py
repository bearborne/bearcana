# Makes the two copies of the home page's drawing code that labs/home-lines-mockups.html plays with
# (line thickness, glow and colour become settings in window.LK). The app's own files are not touched.
from pathlib import Path
root = Path(__file__).resolve().parent.parent
def make(name, subs):
    s = (root / "js" / name).read_text(encoding="utf-8")
    for a, b, n in subs:
        assert s.count(a) == n, (name, s.count(a), a)
        s = s.replace(a, b)
    (root / "labs" / f"home-lines-{name}").write_text(s, encoding="utf-8")
HELP = '''// LK: main, fine (line thickness in px on a computer), glow (0 to 1), ink (colour); LK.on false = as in the app.
  const lkFit = (size) => Math.min(1, Math.sqrt(size / 300));
  // One stroke, with its soft light (if any) as two wider, fainter strokes under it. per: px for each unit of the drawing.
  const lkStroke = (x, path, per = 1) => { const go = () => path ? x.stroke(path) : x.stroke(); if (LK.on && LK.glow) { const w = x.lineWidth, a = x.globalAlpha; for (const [more, f] of [[9, 0.09], [4.5, 0.16]]) { x.lineWidth = w + more / per; x.globalAlpha = a * f * LK.glow; go(); } x.lineWidth = w; x.globalAlpha = a; } go(); };
'''
make("home-three.js", [
  ('  const home = $("home"), TAU', "  " + HELP + '  const home = $("home"), TAU', 1),
  # the wheel
  ("x.strokeStyle = LINE", "x.strokeStyle = LK.on ? LK.ink : LINE", 3),
  ("x.strokeStyle = LIT", "x.strokeStyle = LK.on ? LK.ink : LIT", 4),
  ("x.lineWidth = w * k / u / size; x.stroke(path);", "x.lineWidth = (LK.on ? LK.fine * lkFit(e / 0.085) : w * k) / u / size; lkStroke(x, path, u * size);", 1),
  ("stamp(x, WARM, X, Y, e * 7, e * 7, 0.55 + beat * 0.2 + hot * 0.25);", "stamp(x, WARM, X, Y, e * 7, e * 7, (LK.on ? LK.glow * 0.3 : 0.55 + beat * 0.2) + hot * 0.25);", 1),
  ("x.lineWidth = 1.3 * k; x.beginPath(); x.arc(X, Y, e, 0, TAU); x.stroke();", "x.lineWidth = LK.on ? LK.fine * lkFit(e / 0.085) : 1.3 * k; x.beginPath(); x.arc(X, Y, e, 0, TAU); lkStroke(x);", 1),
  ("stamp(x, GLOW, X, Y, e * 2.6, e * 2.6, 0.75 + beat * 0.25);", "stamp(x, GLOW, X, Y, e * 2.6, e * 2.6, LK.on ? LK.glow * 0.45 : 0.75 + beat * 0.25);", 1),
  ("stamp(x, WARM, cx, cy, R * 2.2, R * 2.2, 0.3 + hot * 0.3); stamp(x, halo, cx, cy, R * 2.4, R * 2.4, 0.7 + hot * 0.3);",
   "stamp(x, WARM, cx, cy, R * 2.2, R * 2.2, (LK.on ? 0 : 0.3) + hot * 0.3); stamp(x, halo, cx, cy, R * 2.4, R * 2.4, (LK.on ? 0 : 0.7) + hot * 0.3);", 1),
  ("x.lineWidth = 1.3 * k; x.beginPath(); x.arc(cx, cy, R, 0, TAU); x.stroke();", "x.lineWidth = LK.on ? LK.main * lkFit(R * 2) : 1.3 * k; x.beginPath(); x.arc(cx, cy, R, 0, TAU); lkStroke(x);", 1),
  ("x.globalAlpha = 0.72 + near * 0.28;", "x.globalAlpha = LK.on ? 1 : 0.72 + near * 0.28;", 1),
  ("x.lineWidth = 1.05 * k / size; x.stroke(SIGN_LINES[i]);", "x.lineWidth = (LK.on ? LK.fine * lkFit(R * 2) : 1.05 * k) / size; lkStroke(x, SIGN_LINES[i], size);", 1),
  ("stamp(x, GLOW, X, Y, R * 0.52, R * 0.52, near);", "stamp(x, GLOW, X, Y, R * 0.52, R * 0.52, near * (LK.on ? LK.glow * 0.5 : 1));", 1),
  ("x.lineWidth = k * (front ? 1 : 0.75);", "x.lineWidth = LK.on ? LK.fine * lkFit(R * 2) : k * (front ? 1 : 0.75);", 1),
  ("x.globalAlpha = (front ? 0.5 + 0.3 * z : 0.28) * clear;", "x.globalAlpha = (LK.on ? (front ? 0.85 : 0.5) : front ? 0.5 + 0.3 * z : 0.28) * clear;", 1),
  ("x.lineWidth = 1.6 * k;", "x.lineWidth = LK.on ? LK.fine * lkFit(R * 2) : 1.6 * k;", 1),
  ("x.lineWidth = 0.9 * k;", "x.lineWidth = LK.on ? LK.fine * lkFit(R * 2) : 0.9 * k;", 1),
  # the bear
  ("x.lineCap = x.lineJoin = \"round\"; x.strokeStyle = BEAR_GILT; x.lineWidth = 9.5; bearBody(x, ear); x.stroke(); for (const i of [0, 1]) { line(i, ear); x.stroke(); }",
   "const lkF = lkFit(tall * 522 / 615) / s; x.lineCap = x.lineJoin = \"round\"; x.strokeStyle = LK.on ? LK.ink : BEAR_GILT; x.lineWidth = LK.on ? LK.main * lkF : 9.5; bearBody(x, ear); lkStroke(x, null, s); if (LK.on) x.lineWidth = LK.fine * lkF; for (const i of [0, 1]) { line(i, ear); lkStroke(x, null, s); }", 1),
  ("line(i, (a, b) => [a, b]); x.stroke();", "line(i, (a, b) => [a, b]); lkStroke(x, null, s);", 1),
  ("x.quadraticCurveTo(...go(MX, MY), ...go(IX, IY)); x.stroke();", "x.quadraticCurveTo(...go(MX, MY), ...go(IX, IY)); lkStroke(x, null, s);", 1),
  ("x.lineTo(...soft(p[k], p[k + 1])); x.stroke(); }", "x.lineTo(...soft(p[k], p[k + 1])); lkStroke(x, null, s); }", 1),
  ("b + drop - Math.abs(sniff)]); x.stroke();", "b + drop - Math.abs(sniff)]); lkStroke(x, null, s);", 1),
])
make("bear-fan.js", [
  ("const bearFan = (() => {", "const bearFan = (() => {\n  " + HELP, 1),
  ("x.strokeStyle = GOLD; x.stroke(); };", "x.strokeStyle = LK.on ? LK.ink : GOLD; lkStroke(x); };", 1),
  ("x.lineWidth = 2.2;", "x.lineWidth = LK.on ? LK.main * 2 : 2.2;", 1),
  ("x.lineWidth = 1.1;", "x.lineWidth = LK.on ? LK.main * lkFit(H * 1.15) : 1.1;", 1),
  ("c.seen * (0.6 + 0.35 * c.up)", "c.seen * (LK.on ? 1 : 0.6 + 0.35 * c.up)", 1),
  ("x.strokeStyle = GOLD; x.lineWidth = 0.9;", "x.strokeStyle = LK.on ? LK.ink : GOLD; x.lineWidth = LK.on ? LK.fine * lkFit(H * 1.15) : 0.9;", 1),
  ("x.globalAlpha = 0.5 * joined", "x.globalAlpha = (LK.on ? 0.85 : 0.5) * joined", 1),
  ("x.lineTo(q[0] - dx, q[1] - dy); x.stroke();", "x.lineTo(q[0] - dx, q[1] - dy); lkStroke(x);", 1),
])
