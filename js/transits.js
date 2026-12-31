// Astrology's Transits tab: when a moving planet makes a main aspect to a point
// in the open birth chart, and what else happens in the sky. Dates only, no
// meanings. The rules are in .scratch/astrology-and-dreams/issues/07-transit-rules.md.

// ── The sums ────────────────────────────────────────────
// Everything slow here is a generator (function*): it stops for breath at each
// `yield`, and inPieces() below runs it a little at a time so the page never freezes.

const TRANSIT_ORB = 1;   // degrees
// For each moving body: days between the places worked out (a smooth curve joins
// them, good to a small part of a second of arc); how many more to add when a
// transit runs off the end; and how far, in degrees, it has to be from a point
// before it can't turn back to it. (Transits count as passes of one another if
// the planet stays within 30° in between. No planet turns back by more than
// about 20°, so looking further than this would find nothing more.)
const PATHS = { Sun: [1, 5, 3], Moon: [1 / 8, 10, 3], Mercury: [1 / 2, 20, 20], Venus: [1, 20, 21], Mars: [1, 30, 24],
  Jupiter: [2, 40, 14], Saturn: [2, 60, 11], Uranus: [2, 80, 8], Neptune: [2, 80, 7], Pluto: [2, 80, 7], Chiron: [2, 80, 12] };
const NEVER_BACK = ["Sun", "Moon"];   // never retrograde

// A body's path: its places at every step, kept and added to at either end.
// They run on past 360° instead of starting again at 0, so a path has no jumps.
// Places along it are counted in steps since 1970 (x); time is x × step.
// (A moment years away from it starts a new path, rather than filling in all the years between.)
const PATH_KEPT = {}, PATH_JUMP = 1000 * DAY;
function pathOf(body, t) {
  const [days, more, reach] = PATHS[body], step = days * DAY, base = Math.floor(t / step), kept = PATH_KEPT[body];
  if (kept && t > kept.lo * step - PATH_JUMP && t < kept.hi * step + PATH_JUMP) return kept;
  const first = eclipticLon(body, new Date(base * step));
  return (PATH_KEPT[body] = { body, step, more, reach, base, after: [first], before: [], get lo() { return base - this.before.length; },
    get hi() { return base + this.after.length - 1; } });
}
const placeAt = (P, i) => i >= P.base ? P.after[i - P.base] : P.before[P.base - 1 - i];

// Makes sure the path covers lo to hi, with a few to spare for the curve.
function* coverPath(P, lo, hi) {
  const next = (i, near) => near + ((eclipticLon(P.body, new Date(i * P.step)) - near) % 360 + 540) % 360 - 180;
  while (P.hi < hi + 4) { P.after.push(next(P.hi + 1, placeAt(P, P.hi))); yield; }
  while (P.lo > lo - 4) { P.before.push(next(P.lo - 1, placeAt(P, P.lo))); yield; }
}

// Between two steps: the curve through the four nearest places.
function pathLon(P, x) {
  const i = Math.floor(x), f = x - i, b = placeAt(P, i);
  if (!f) return b;
  const a = placeAt(P, i - 1) - b, c = placeAt(P, i + 1) - b, d = placeAt(P, i + 2) - b;
  return b - a * f * (f - 1) * (f - 2) / 6 - c * (f + 1) * f * (f - 2) / 2 + d * (f + 1) * f * (f - 1) / 6;
}

// Where a value changes from below nothing to above it, or back, between a and b.
function halve(f, a, b) {
  const up = f(b) > f(a);
  for (let k = 0; k < 24; k++) { const m = (a + b) / 2; if (f(m) > 0 === up) b = m; else a = m; }
  return (a + b) / 2;
}

// The exact place where a planet turns, near step i (null: it doesn't turn there).
function turnNear(P, i) {
  const [a, b, c] = [placeAt(P, i - 1), placeAt(P, i), placeAt(P, i + 1)];
  if ((b - a) * (c - b) >= 0) return null;
  const speed = (j) => (placeAt(P, j - 2) - 8 * placeAt(P, j - 1) + 8 * placeAt(P, j + 1) - placeAt(P, j + 2)) / 12;
  const [u, v, w] = [speed(i - 1), speed(i), speed(i + 1)], curve = (s) => v + (w - u) / 2 * s + (w + u - 2 * v) / 2 * s * s;
  return { x: i + (v * w < 0 ? halve(curve, 0, 1) : halve(curve, -1, 0)), back: b > a };
}

// The path from lo to hi in pieces that each run only one way: every step, and every turn.
function pathPieces(P, lo, hi) {
  const out = [];
  for (let i = lo; i <= hi; i++) {
    const turn = turnNear(P, i), here = { x: i, lon: placeAt(P, i) };
    if (!turn) { out.push(here); continue; }
    const there = { x: turn.x, lon: pathLon(P, turn.x), turn: turn.back ? "back" : "on" };
    out.push(...(turn.x < i ? [there, here] : [here, there]));
  }
  return out.filter((p) => p.x >= lo && p.x <= hi);
}
const crossing = (P, a, b, lon) => halve((x) => pathLon(P, x) - lon, a.x, b.x);

// Each separate time the planet is within orb of one place, between lo and hi.
// start or end is null if it's already within orb at that edge.
function visitsTo(P, lon, lo, hi) {
  const all = pathPieces(P, lo, hi), out = [];
  let now = null;
  const look = (p) => { const off = Math.abs(p.lon - lon); if (now && off < now.off) Object.assign(now, { off, near: p.x }); };
  const begin = (start) => { now = { start, end: null, exact: [], off: Infinity, near: null }; };
  if (Math.abs(all[0].lon - lon) <= TRANSIT_ORB) { begin(null); look(all[0]); }
  for (let k = 1; k < all.length; k++) {
    const a = all[k - 1], b = all[k], up = b.lon > a.lon, way = up ? 1 : -1;
    for (const edge of [-way * TRANSIT_ORB, 0, way * TRANSIT_ORB]) {
      if (up ? !(a.lon < lon + edge && b.lon >= lon + edge) : !(a.lon > lon + edge && b.lon <= lon + edge)) continue;
      const x = crossing(P, a, b, lon + edge);
      if (!edge) now?.exact.push(x);
      else if (edge === -way * TRANSIT_ORB) begin(x);
      else if (now) { now.end = x; out.push(now); now = null; }
    }
    look(b);
  }
  if (now) out.push(now);
  return out;
}

// Every transit of these bodies to these points that's in effect at some time from t0 to t1:
// { body, path, point, aspect, start, exact: [], closest, end }, all times. closest is
// null if it's ever exact. path: the one its places were read from.
function* transitsBetween(points, bodies, t0, t1) {
  const out = [];
  for (const body of bodies) {
    const P = pathOf(body, t0), lo = Math.floor(t0 / P.step), hi = Math.ceil(t1 / P.step);
    yield* coverPath(P, lo, hi);
    const lons = pathPieces(P, lo, hi).map((p) => p.lon), least = Math.min(...lons) - TRANSIT_ORB, most = Math.max(...lons) + TRANSIT_ORB;
    for (const p of points) for (const [angle, aspect] of MAIN_ASPECTS) for (const side of angle % 180 ? [angle, -angle] : [angle]) {
      // Every place in reach that makes this aspect: one for each time round the zodiac.
      for (let lon = least + wrap360(p.lon + side - least); lon <= most; lon += 360) {
        let from = lo, to = hi, found;
        for (;;) {   // until each one has its start and its end
          yield* coverPath(P, from, to);
          found = visitsTo(P, lon, from, to);
          const cutStart = found.some((v) => v.start == null), cutEnd = found.some((v) => v.end == null);
          if (!cutStart && !cutEnd) break;
          if (cutStart) from -= P.more;
          if (cutEnd) to += P.more;
        }
        found.forEach((v) => {
          const at = (x) => x * P.step;
          if (at(v.end) < t0 || at(v.start) > t1) return;
          out.push({ body, path: P, point: p.name, aspect, lon, start: at(v.start), exact: v.exact.map(at), closest: v.exact.length ? null : at(v.near), end: at(v.end) });
        });
        yield;
      }
    }
  }
  return out;
}

// Which pass a transit is: { n, of }. Looks out both ways until the planet can't come back.
function* passOf(t) {
  const P = t.path;
  let lo = Math.floor(t.start / P.step), hi = Math.ceil(t.end / P.step);
  while (Math.abs(placeAt(P, lo) - t.lon) < P.reach) { lo -= P.more; yield* coverPath(P, lo, hi); }
  while (Math.abs(placeAt(P, hi) - t.lon) < P.reach) { hi += P.more; yield* coverPath(P, lo, hi); }
  const all = visitsTo(P, t.lon, lo, hi);
  return { n: all.findIndex((v) => v.end * P.step >= (t.start + t.end) / 2) + 1, of: all.length };
}

// How far from exact at a moment, in degrees, and whether the planet is going back then.
function* transitAt(t, time) {
  const P = t.path, x = time / P.step;
  yield* coverPath(P, Math.floor(x) - 1, Math.ceil(x) + 1);
  return { off: Math.abs(pathLon(P, x) - t.lon), back: pathLon(P, x + .01) < pathLon(P, x - .01) };
}
const peakOf = (t) => t.closest ?? t.exact[0];

// What's the same for everyone, from t0 up to t1, in date order: { t, body, text, turn }.
// turn: a retrograde starting or ending, which is only sure to the day.
function* skyEvents(bodies, t0, t1) {
  const out = [], add = (t, body, text, turn = false) => { if (t >= t0 && t < t1) out.push({ t, body, text, turn }); };
  for (const body of bodies) {
    const P = pathOf(body, t0), lo = Math.floor(t0 / P.step), hi = Math.ceil(t1 / P.step);
    yield* coverPath(P, lo, hi);
    pathPieces(P, lo, hi).forEach((b, k, all) => {
      const a = all[k - 1];
      if (b.turn) add(b.x * P.step, body, b.turn === "back" ? `${body} turns retrograde` : `${body} retrograde ends`, true);
      if (!a || Math.floor(a.lon / 30) === Math.floor(b.lon / 30)) return;
      const on = b.lon > a.lon, edge = Math.floor(Math.max(a.lon, b.lon) / 30) * 30, sign = wrap360(edge + (on ? 15 : -15)) / 30 | 0;
      add(crossing(P, a, b, edge) * P.step, body, `${body} ${on ? "" : "back "}into ${SIGNS[sign]}`);
    });
  }
  for (const [angle, name] of [[0, "New Moon"], [180, "Full Moon"]]) {
    for (let from = t0; from < t1;) {
      yield;
      const found = Astronomy.SearchMoonPhase(angle, new Date(from), 40);
      if (!found) break;
      add(+found.date, "Moon", `${name} in ${SIGNS[zodiacAt(eclipticLon("Moon", found.date)).sign]}`);
      from = +found.date + 20 * DAY;
    }
  }
  return out.sort((a, b) => a.t - b.t);
}

// Runs one of the above a few thousandths of a second at a time, letting the page
// breathe in between. Gives undefined if `wanted` says the answer isn't needed any more.
async function inPieces(work, wanted = () => true) {
  for (;;) {
    const until = performance.now() + 7;
    do { const s = work.next(); if (s.done) return s.value; } while (performance.now() < until);
    await new Promise((go) => setTimeout(go));
    if (!wanted()) return undefined;
  }
}

// ── The page ────────────────────────────────────────────
const TRANSIT_VIEWS = { Day: 1, Week: 7, Month: 30 };
// day: midnight of the chosen day (null: today). open: the row that's open.
// turn: goes up with every redraw, so work for an older one stops.
const TRANSITS = { day: null, view: "Day", open: null, turn: 0, drawnAt: 0 };
const midnight = (t = Date.now()) => new Date(t).setHours(0, 0, 0, 0);
const daysOn = (t, n) => { const d = new Date(t); d.setDate(d.getDate() + n); return +d; };   // (a day isn't always 24 hours)
const dayText = (t, more) => new Date(t).toLocaleDateString("en-GB", { day: "numeric", month: "short", ...more });

// The chart's points that can have transits, and what to call them.
function transitPoints() {
  const C = BIRTH.chart;
  return C.starts ? C.points : C.points.filter((p) => p.name !== "Moon");
}
function whosePoint(name) {
  const saved = findChart(BIRTH.id);
  if (!saved) return `birth ${name}`;
  return `${saved.id === loadCharts().mine ? "your" : `${saved.name}’s`} ${name}`;
}
// With no birth time, the quick ones may be some way off, and so is any date to them.
const roughPoint = (name, chart = BIRTH.chart) => !chart.starts && ["Sun", "Mercury", "Venus", "Mars"].includes(name) ? "about " : "";

function renderTransits() {
  const box = $("transitBody"), turn = ++TRANSITS.turn, wanted = () => turn === TRANSITS.turn;
  TRANSITS.drawnAt = Date.now();
  if (!BIRTH.chart) {
    box.replaceChildren();
    drawChartChoice(box);
    return;
  }
  // The lists already here stay, faintly, until the new ones are ready.
  let lists = box.querySelector(".transit-lists");
  const top = [];
  if (loadCharts().charts.length) top.push(chartSwitcher());
  if (!BIRTH.id) top.push(el("p", "birth-about", BIRTH.about));
  if (!lists) lists = el("div", "transit-lists");
  top.push(...transitSteps());
  [...box.children].forEach((n) => { if (n !== lists) n.remove(); });
  if (!lists.isConnected) box.append(lists);
  const side = el("div", "transit-side");   // (beside the lists on a computer, over them on a phone)
  side.append(...top);
  lists.before(side);
  if (lists.children.length) lists.classList.add("waiting");
  else lists.append(el("p", "birth-note mid", "Working out the dates…"));
  drawTransits(lists, wanted);
}

// The dates in view, and ‹ Day Week Month › to move through them.
function transitSteps() {
  const from = TRANSITS.day ?? midnight(), days = TRANSIT_VIEWS[TRANSITS.view], last = daysOn(from, days - 1);
  const when = el("p", "sky-when"), today = el("button", "link sky-present", "Today");
  when.append(el("span", "", days === 1 ? dayText(from, { weekday: "short", year: "numeric" }) : `${dayText(from)} – ${dayText(last, { year: "numeric" })}`), today);
  today.hidden = TRANSITS.day == null;
  const go = (day) => { Object.assign(TRANSITS, { day: day === midnight() ? null : day, open: null }); renderTransits(); };
  today.addEventListener("click", () => go(midnight()));
  const steps = el("div", "sky-steps"), units = el("div", "sky-units");
  const arrow = (sign, way) => {
    const b = el("button", "sky-arrow", sign);
    b.setAttribute("aria-label", `${way < 0 ? "Back" : "Forward"} one ${TRANSITS.view.toLowerCase()}`);
    b.addEventListener("click", () => go(daysOn(from, way * days)));
    return b;
  };
  Object.keys(TRANSIT_VIEWS).forEach((v) => {
    const b = el("button", `sky-unit${v === TRANSITS.view ? " on" : ""}`, v);
    b.setAttribute("aria-pressed", v === TRANSITS.view);
    b.addEventListener("click", () => { Object.assign(TRANSITS, { view: v, open: null }); renderTransits(); });
    units.append(b);
  });
  steps.append(arrow("‹", -1), units, arrow("›", 1));
  return [when, steps];
}

async function drawTransits(lists, wanted) {
  const today = TRANSITS.day == null, from = TRANSITS.day ?? midnight(), oneDay = TRANSITS.view === "Day";
  const to = daysOn(from, TRANSIT_VIEWS[TRANSITS.view]);
  const ref = today ? Date.now() : new Date(from).setHours(12);   // the moment "in effect" means
  const points = transitPoints(), planets = SKY_BODIES.filter((b) => b !== "Moon");
  const found = await inPieces((function* () {
    const all = yield* transitsBetween(points, planets, Math.min(from, ref), to);
    for (const t of all) Object.assign(t, yield* transitAt(t, ref));
    const moon = oneDay ? yield* transitsBetween(points, ["Moon"], from, to) : [];
    return { all, moon, sky: yield* skyEvents(oneDay ? SKY_BODIES : planets, from, to) };
  })(), wanted);
  if (!found || !wanted()) return;

  const { all, moon, sky } = found, inView = (t) => t >= from && t < to;
  const active = all.filter((t) => t.start <= ref && t.end >= ref).sort((a, b) => a.off - b.off);
  const ahead = all.filter((t) => t.start > ref && inView(peakOf(t))).sort((a, b) => peakOf(a) - peakOf(b));
  const moons = moon.filter((t) => inView(peakOf(t))).sort((a, b) => peakOf(a) - peakOf(b));
  const short = (t) => dayText(t, Math.abs(t - ref) < 180 * DAY ? {} : { year: "numeric" });   // the year only when it could be mistaken

  const parts = [], notes = (text) => parts.push(el("p", "birth-note mid", text));
  if (!BIRTH.chart.starts) notes("Without a birth time, the birth Moon, Ascendant and Midheaven aren't known closely enough, so they are left out.");
  if (BIRTH.unsure) notes("Uncertain: the birth time happened twice, and the earlier one is used.");
  const section = (title, rows) => {
    const part = el("section", "transit-part"), head = el("div", "sky-head"), list = el("div", "sky-list one");
    head.append(el("span", "", title));
    list.append(...rows.length ? rows : [el("p", "transit-none", "None")]);
    part.append(head, list);
    parts.push(part);
    return list;
  };
  const line = (body, text, right) => {
    const r = el("div", "sky-row"), name = el("span", "sky-name");
    name.append(...text);
    r.append(el("span", "sky-glyph", asText(GLYPHS[body])), name, el("span", "sky-deg", right));
    return r;
  };
  const row = (t, right) => {
    const r = line(t.body, [t.body, el("i", "", ` ${t.aspect} `), whosePoint(t.point)], right), key = [t.body, t.aspect, t.point, t.lon, Math.round(t.start / DAY)].join();
    r.setAttribute("role", "button");
    r.tabIndex = 0;
    const show = () => {
      const on = TRANSITS.open === key;
      r.classList.toggle("hot", on);
      r.setAttribute("aria-expanded", on);
      if (!on) r.querySelector(".transit-more")?.remove();
      else if (!r.querySelector(".transit-more")) r.append(transitMore(t, today, wanted));
    };
    r.show = show;
    const tap = () => {
      TRANSITS.open = TRANSITS.open === key ? null : key;
      lists.querySelectorAll(".sky-row").forEach((n) => n.show?.());
    };
    r.addEventListener("click", tap);
    r.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tap(); } });
    show();
    return r;
  };
  // The date beside a transit: its next exact one, or the last if they're all past.
  const dated = (t) => row(t, `${t.closest ? "closest " : ""}${roughPoint(t.point)}${short(t.closest ?? t.exact.find((x) => x >= ref) ?? t.exact.at(-1))}`);
  section("In effect", active.map(dated));
  section("Upcoming", ahead.map(dated));
  if (oneDay) section(today ? "Moon today" : "Moon that day", moons.map((t) => {
    const r = row(t, roughPoint(t.point) + timeText(peakOf(t)));
    r.classList.toggle("past", today && peakOf(t) < ref);
    return r;
  }));
  section("In the sky", sky.map((e) => line(e.body, [e.text], oneDay && !e.turn ? timeText(e.t) : short(e.t)))).classList.add("still");
  lists.replaceChildren(...parts);
  lists.classList.remove("waiting");

  // The passes, ready for when a row is opened.
  for (const t of [...active, ...ahead]) {
    if (!t.pass) t.pass = await inPieces(passOf(t), wanted);
    if (!wanted()) return;
  }
}

// What a tapped transit shows: when it starts, is exact and ends, how far from
// exact it is, which way the planet is going, and which pass this is. chart: whose it is.
function transitMore(t, today, wanted, chart = BIRTH.chart) {
  const box = el("div", "transit-more"), rough = roughPoint(t.point, chart);
  const line = (label, value) => { const v = el("span", "", value); box.append(el("span", "", label), v); return v; };
  const when = (x) => rough ? `${rough}${dayText(x, { weekday: "short", year: "numeric" })}` : whenText(x);
  line("Start", when(t.start));
  t.exact.forEach((x) => line("Exact", when(x)));
  if (t.closest) line("Closest", when(t.closest));
  line("End", when(t.end));
  if (t.body === "Moon") return box;
  const m = Math.round(t.off * 60);
  line(today ? "Now" : "At noon", `${rough}${placeText({ deg: Math.floor(m / 60), min: m % 60 })} from exact`);
  if (NEVER_BACK.includes(t.body)) return box;
  line("Motion", t.back ? "Retrograde" : "Forward");
  const pass = line("Pass", "…"), say = (p) => { if (p) pass.textContent = p.of > 1 ? `${p.n} of ${p.of}` : "Only one"; };
  if (t.pass) say(t.pass); else inPieces(passOf(t), wanted).then(say);
  return box;
}

// "Now" moves on: coming back to today's transits after a while works them out again.
function freshenTransits() {
  if (!$("transitBody").children.length || (TRANSITS.day == null && Date.now() - TRANSITS.drawnAt > 3e5)) renderTransits();
}
document.addEventListener("visibilitychange", () => { if (skySheetShown() && !$("transitBody").hidden) freshenTransits(); });
