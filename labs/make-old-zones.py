"""Makes js/old-zones.js: clock changes from 1920 to 1970 for places whose
history browsers have lost (the time zone database merged them into others).

    python -I labs/make-old-zones.py folder places.json

The folder holds the database's own text files (github.com/eggert/tz, public
domain): backzone, europe, africa, asia, australasia, northamerica, southamerica.
"""
import calendar, collections, json, os, re, sys
from datetime import datetime, timedelta

FOLDER, PLACES = sys.argv[1:3]
EPOCH = datetime(1970, 1, 1)
MONTHS = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split()
DAYS = "Mon Tue Wed Thu Fri Sat Sun".split()
sec = lambda d: int((d - EPOCH).total_seconds())

def hms(s):
    neg = s.startswith("-"); s = s.lstrip("-")
    p = [int(float(x)) for x in s.split(":")] if s else [0]
    v = sum(x * m for x, m in zip(p, (3600, 60, 1)))
    return -v if neg else v

def day(year, month, on):
    if on.isdigit(): return datetime(year, month, int(on))
    if on.startswith("last"):
        d = datetime(year, month, calendar.monthrange(year, month)[1])
        while DAYS[d.weekday()] != on[4:7]: d -= timedelta(1)
        return d
    name, way, n = re.match(r"(\w{3})\w*([<>]=)(\d+)", on).groups()
    d = datetime(year, month, int(n))
    while DAYS[d.weekday()] != name: d += timedelta(1 if way == ">=" else -1)
    return d

def clock(at):   # "2:00s" -> seconds, kind (w wall, s standard, u universal)
    kind = "w"
    if at[-1] in "wsugz": kind, at = {"g": "u", "z": "u"}.get(at[-1], at[-1]), at[:-1]
    return hms(at), kind

month = lambda m: next(i for i, x in enumerate(MONTHS, 1) if m.startswith(x))

def read(name, rules, zones):
    zone = None
    for raw in open(os.path.join(FOLDER, name), encoding="utf-8"):
        f = raw.split("#")[0].split()
        if not f: continue
        if f[0] == "Rule":
            _, n, a, b, _, inn, on, at, save, *_ = f
            b = int(a) if b.startswith("o") else 9999 if b.startswith("ma") else int(b)
            rules[n].append((int(a), b, month(inn), on, *clock(at), hms(save.rstrip("sd"))))
            zone = None
        elif f[0] == "Zone": zone = zones.setdefault(f[1], []); zone.clear(); zone.append(f[2:])
        elif f[0] == "Link": zone = None
        elif zone is not None: zone.append(f)

def changes(lines, rules, last=1975):
    """[(universal seconds, offset in seconds)] in time order"""
    out, start, save = [], None, 0
    for std, rule, _, *until in lines:
        std = hms(std)
        moves = []
        if rule in rules:
            moves = sorted((day(y, m, on) + timedelta(seconds=t), kind, sv) for a, b, m, on, t, kind, sv in rules[rule]
                           for y in range(max(a, 1850), min(b, last) + 1))
            save = 0   # what the rule says is in force when this line begins
            for at, kind, sv in moves:
                if start is not None and sec(at) - (0 if kind == "u" else std) <= start: save = sv
        else: save = 0 if rule == "-" else hms(rule)
        out.append((start if start is not None else -10**11, std + save))
        end = None
        if until:
            y, m, d, t = (until + ["Jan", "1", "0"][len(until) - 1:])[:4] if len(until) < 4 else until[:4]
            end, ekind = day(int(y), month(m), d), clock(t)
        def finish(sv):
            return None if end is None else sec(end) + ekind[0] - (0 if ekind[1] == "u" else std + (sv if ekind[1] == "w" else 0))
        for at, kind, sv in moves:
            t = sec(at) - (0 if kind == "u" else std + (save if kind == "w" else 0))
            if start is not None and t <= start:   # already in force when this line begins
                save = sv; out[-1] = (start, std + save); continue
            if finish(save) is not None and t >= finish(save): break
            if start is None: continue
            save = sv; out.append((t, std + save))
        start = finish(save)
        if start is None: break
    return out

def main():
    rules, live = collections.defaultdict(list), {}
    for n in "europe africa asia australasia northamerica southamerica".split(): read(n, rules, live)
    back = {}
    read("backzone", rules, back)
    used = json.load(open(PLACES, encoding="utf-8"))["zones"]
    lo, hi = sec(datetime(1920, 1, 1)), sec(datetime(1970, 1, 1))
    out = {}
    for z in used:
        if z not in back: continue
        c = changes(back[z], rules)
        before = [x for x in c if x[0] <= lo - 86400 * 2][-1]
        row, prev = [before[1]], before[1]
        for t, o in c:
            if lo - 86400 * 2 < t < hi + 86400 * 2 and o != prev: row += [t // 60, o]; prev = o
        out[z] = row
    js = "\n".join(f'  {json.dumps(z)}: {json.dumps(r, separators=(",", ":"))},' for z, r in out.items())
    path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "js", "old-zones.js")
    open(path, "w", encoding="utf-8", newline="\n").write(f"""// Clock changes from 1920 to 1970 that browsers get wrong: the time zone database
// has merged these places into their neighbours (Stockholm follows Berlin, say),
// so their own history is gone from phones and computers. Made by
// labs/make-old-zones.py from the database's "backzone" file. Don't edit by hand.
//
// Each zone: seconds ahead of UTC at the start of 1920, then pairs of
// [minutes since 1 January 1970 (UTC), seconds ahead of UTC from then on].
const OLD_ZONES = {{
{js}
}};
""")
    print(len(out), "zones,", os.path.getsize(path), "bytes")
    return rules, live

rules, live = main()
if len(sys.argv) > 3:   # the live zones worked out the same way, to compare with a browser
    lo, hi = sec(datetime(1920, 1, 1)), sec(datetime(1970, 1, 1))
    json.dump({z: [x for x in changes(l, rules) if x[0] < hi] for z, l in live.items() if "/" in z and l}, open(sys.argv[3], "w"))
