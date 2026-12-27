"""Makes places.json, the town list behind the birth form.

    python -I labs/make-places.py path/to/cities5000.zip

The zip comes from https://download.geonames.org/export/dump/ (GeoNames, CC BY 4.0).
Each line of "towns": name | country | hint | latitude | longitude | time zone number | other spellings.
The hint tells towns with the same name apart. Biggest towns come first.
"""
import collections, json, math, os, re, sys, unicodedata, zipfile

# Big districts GeoNames leaves out of this list, or that are only there under
# another name: name, latitude, longitude (district centres, to about 1 km).
MISSING = {"Istanbul": """Avcılar 40.98 28.72;Bakırköy 40.98 28.87;Bayrampaşa 41.05 28.90;Beşiktaş 41.04 29.01;Beyoğlu 41.04 28.98
Çekmeköy 41.04 29.18;Eyüpsultan 41.05 28.93;Gaziosmanpaşa 41.06 28.91;Güngören 41.02 28.88;Kadıköy 40.99 29.03;Kağıthane 41.08 28.97
Kartal 40.89 29.19;Pendik 40.88 29.23;Sarıyer 41.17 29.05;Tuzla 40.82 29.30""",
  "Ankara": """Altındağ 39.95 32.87;Etimesgut 39.95 32.67;Keçiören 39.98 32.87;Mamak 39.93 32.91;Pursaklar 40.04 32.90;Sincan 39.97 32.58
Yenimahalle 39.97 32.81""",
  "İzmir": """Balçova 38.39 27.05;Bayraklı 38.46 27.16;Buca 38.39 27.18;Çiğli 38.50 27.06;Gaziemir 38.32 27.13;Güzelbahçe 38.37 26.89
Narlıdere 38.40 27.00"""}

ODD = {"ı": "i", "ł": "l", "ø": "o", "đ": "d", "ð": "d", "ß": "ss", "æ": "ae", "œ": "oe", "þ": "th", "ə": "e"}
def fold(s):   # the same as foldName in js/birth-place.js
    s = unicodedata.normalize("NFD", s.replace("İ", "I").lower())
    s = "".join(ODD.get(c, c) for c in s if not unicodedata.combining(c))
    return re.sub(r"[^a-z0-9]+", " ", s).strip()
def latin(s):
    return all(ord(c) < 0x250 or 0x1E00 <= ord(c) < 0x1F00 or unicodedata.combining(c) for c in s)

rows = [l.split("\t") for l in zipfile.ZipFile(sys.argv[1]).read("cities5000.txt").decode("utf-8").splitlines()]
towns = [dict(name=r[1], ascii=r[2], alts=r[3].split(","), lat=float(r[4]), lon=float(r[5]), cc=r[8], adm=r[10], pop=int(r[14] or 0), tz=r[17])
         for r in rows if r[7] not in ("PPLH", "PPLQ", "PPLW")]
for city, text in MISSING.items():
    for item in re.split(r"[;\n]", text):
        name, lat, lon = item.rsplit(" ", 2)
        towns.append(dict(name=name.strip(), ascii="", alts=[], lat=float(lat), lon=float(lon), cc="TR", adm="", pop=200000, tz="Europe/Istanbul", hint=city))
towns.sort(key=lambda t: -t["pop"])

def km(a, b):
    return math.hypot((a["lat"] - b["lat"]) * 111, (a["lon"] - b["lon"]) * 111 * math.cos(math.radians(a["lat"])))
same = collections.Counter((fold(t["name"]), t["cc"]) for t in towns)
big = collections.defaultdict(list)
for t in towns:
    if t["pop"] >= 100000 and "hint" not in t: big[t["cc"]].append(t)
for t in towns:
    if "hint" in t: continue
    t["hint"] = ""
    if t["cc"] == "US": t["hint"] = t["adm"]
    elif same[fold(t["name"]), t["cc"]] > 1:
        near = [b for b in big[t["cc"]] if b is not t and b["pop"] > t["pop"] and fold(b["name"]) != fold(t["name"])]
        if near: t["hint"] = min(near, key=lambda b: km(t, b))["name"]

zones = sorted({t["tz"] for t in towns})
lines, seen = [], set()
for t in towns:
    n = fold(t["name"])
    alts = []
    # Other spellings only where they earn their room: bigger towns, and Turkey.
    if t["pop"] >= 100000 or t["cc"] == "TR":
        for a in [t["ascii"]] + t["alts"]:
            f = fold(a)
            if latin(a) and 2 < len(f) < 30 and f != n and f not in alts: alts.append(f)
    elif fold(t["ascii"]) not in ("", n): alts.append(fold(t["ascii"]))
    line = "|".join([t["name"].replace("|", " "), t["cc"], t["hint"], f'{t["lat"]:.2f}', f'{t["lon"]:.2f}', str(zones.index(t["tz"])), ",".join(alts)])
    if line not in seen: seen.add(line); lines.append(line)
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "places.json")
with open(out, "w", encoding="utf-8", newline="\n") as f:
    json.dump({"credit": "GeoNames, CC BY 4.0, trimmed", "zones": zones, "towns": "\n".join(lines)}, f, ensure_ascii=False, separators=(",", ":"))
print(len(lines), "towns,", os.path.getsize(out), "bytes")
