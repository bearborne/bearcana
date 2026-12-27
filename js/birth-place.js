// Birth places and old clocks: the town list, and how far ahead of UTC a
// town's clocks were at any moment since 1920. Works without internet once
// the list has been loaded (sw.js keeps it). Needs js/old-zones.js.

// ── The town list ──
// places.json is made by labs/make-places.py from GeoNames. It's loaded when
// the birth form first opens, not before.
let townList = null;   // a promise of [{ line, name, alts }], biggest towns first
let townZones = [];
function loadTowns() {
  townList ||= fetch("places.json").then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }).then((data) => {
    townZones = data.zones;
    return data.towns.split("\n").map((line) => {
      const name = line.slice(0, line.indexOf("|"));
      return { line, name: foldName(name), alts: `,${line.slice(line.lastIndexOf("|") + 1)}` };
    });
  }).catch((e) => { townList = null; throw e; });   // so the next try starts afresh
  return townList;
}

// Plain letters only, so "Diyarbakir" finds Diyarbakır and "lodz" finds Łódź.
// (The same as fold() in labs/make-places.py.)
const ODD_LETTERS = { ı: "i", ł: "l", ø: "o", đ: "d", ð: "d", ß: "ss", æ: "ae", œ: "oe", þ: "th", ə: "e" };
function foldName(s) {
  if (/^[a-z ]*$/i.test(s)) return s.toLowerCase().trim();
  return s.replace(/İ/g, "I").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[ıłøđðßæœþə]/g, (c) => ODD_LETTERS[c]).replace(/[^a-z0-9]+/g, " ").trim();
}

const countryNames = typeof Intl.DisplayNames === "function" ? new Intl.DisplayNames(["en"], { type: "region" }) : null;
function townFrom(line) {
  const [name, cc, hint, lat, east, zone] = line.split("|");
  let country = cc;
  try { country = countryNames?.of(cc) || cc; } catch {}
  // "Springfield · IL, United States" and "Newport · near Cardiff, United Kingdom"; Turkey's districts give their city.
  const near = !hint ? "" : cc === "US" || cc === "TR" ? `${hint}, ` : `near ${hint}, `;
  return { name, where: near + country, lat: +lat, east: +east, zone: townZones[+zone] };
}

// The best few towns for what's been typed: the exact name, then names that
// start with it, then other spellings, then a later word of the name.
function findTowns(towns, typed, most = 6) {
  const q = foldName(typed);
  if (q.length < 2) return [];
  const sets = [[], [], [], []];
  for (const t of towns) {
    const k = t.name === q || t.alts.includes(`,${q},`) || t.alts.endsWith(`,${q}`) ? 0
      : t.name.startsWith(q) ? 1 : t.alts.includes(`,${q}`) ? 2 : t.name.includes(` ${q}`) ? 3 : -1;
    if (k >= 0 && sets[k].length < most) sets[k].push(t);
    if (sets[0].length === most) break;
  }
  return sets.flat().slice(0, most).map((t) => townFrom(t.line));
}

// ── Clocks ──
// Seconds ahead of UTC at a moment, or null if this device doesn't know the zone.
const zoneClocks = {};
function clockAhead(zone, t) {
  const old = t < 0 && typeof OLD_ZONES !== "undefined" && OLD_ZONES[zone];
  if (old) {
    let ahead = old[0];
    for (let i = 1; i < old.length && old[i] * 6e4 <= t; i += 2) ahead = old[i + 1];
    return ahead;
  }
  try {
    const clock = zoneClocks[zone] ||= new Intl.DateTimeFormat("en-US", { timeZone: zone, hourCycle: "h23", year: "numeric",
      month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", second: "numeric" });
    const p = {};
    clock.formatToParts(new Date(t)).forEach((x) => { p[x.type] = +x.value; });
    return Math.round((Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - t) / 1000);
  } catch { return null; }
}

// What the clocks could have been when they showed this time (local: the
// time as if it were UTC, in ms). One answer usually. Two, the earlier moment
// first, when the clocks went back over it. None when they skipped it.
function clocksShowing(zone, local) {
  const near = [clockAhead(zone, local - 864e5), clockAhead(zone, local + 864e5)];
  if (near.includes(null)) return null;
  return [...new Set(near)].filter((s) => clockAhead(zone, local - s * 1000) === s).sort((a, b) => b - a);
}

// "UTC+3", "UTC−3:30", "UTC+0:19:32"
function utcText(s) {
  const n = Math.abs(s), h = Math.floor(n / 3600), m = Math.floor(n % 3600 / 60), sec = n % 60, two = (x) => String(x).padStart(2, "0");
  return `UTC${s < 0 ? "−" : "+"}${h}${m || sec ? `:${two(m)}` : ""}${sec ? `:${two(sec)}` : ""}`;
}
