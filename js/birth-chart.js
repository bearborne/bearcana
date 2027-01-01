// Astrology's Birth chart tab: the form for birth details, and the chart.
// Positions only, no meanings. The sums are in js/chart-math.js; towns and
// clocks in js/birth-place.js; keeping charts in js/saved-charts.js.

const emptyBirth = () => ({ day: "", month: "", year: "", hour: "", minute: "", noTime: false, place: null, typed: "", ahead: null, twice: null });
// id: the saved chart that's open (null: not a saved one). editing: its form is
// open; back: what to return to from it; from: "transits" if it was opened there.
// asked: "Save chart?" was closed.
const BIRTH = { form: emptyBirth(), id: null, editing: false, back: null, from: null, asked: false,
  chart: null, about: "", unsure: false, hot: null, house: null, all: false, small: false };
const POINT_GLYPHS = { ...GLYPHS, "North Node": "☊", Lilith: "⚸", Ascendant: "Asc", Midheaven: "MC" };
const ASPECT_GLYPHS = { conjunction: "☌", sextile: "⚹", square: "□", trine: "△", opposition: "☍", semisextile: "⚺", semisquare: "∠",
  quintile: "Q", sesquiquadrate: "⚼", biquintile: "bQ", quincunx: "⚻" };
const isAngle = (name) => name === "Ascendant" || name === "Midheaven";
const pointGlyph = (name) => isAngle(name) ? POINT_GLYPHS[name] : asText(POINT_GLYPHS[name]);
const ordinal = (n) => `${n}${["th", "st", "nd", "rd"][n] || "th"}`;
const placeText = ({ deg, min }) => `${deg}° ${String(min).padStart(2, "0")}′`;
const MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function renderBirth() {
  $("birthBody").replaceChildren();
  if (BIRTH.chart) drawBirthChart($("birthBody"));
  else if (!BIRTH.editing && loadCharts().charts.length) drawChartChoice($("birthBody"));
  else drawBirthForm($("birthBody"));
}

// Works the chart out from the form (which has nothing wrong with it).
function workOutChart() {
  const F = BIRTH.form, m = birthMoment();
  BIRTH.chart = birthChart({ date: new Date(m.t), lat: F.place.lat, east: F.place.east, timeKnown: !F.noTime });
  BIRTH.unsure = F.twice === "unsure" && F.ahead == null;
  BIRTH.about = [`${+F.day} ${MONTHS_SHORT[F.month - 1]} ${F.year}`,
    F.noTime ? "time not known" : `${F.hour.padStart(2, "0")}:${F.minute.padStart(2, "0")}`, F.place.name, utcText(m.ahead)].join(" · ");
  Object.assign(BIRTH, { hot: null, house: null, all: false, small: false });
}

// ── The form ────────────────────────────────────────────
function drawBirthForm(box) {
  const F = BIRTH.form, saved = findChart(BIRTH.id);
  const form = el("form", "own-form birth-form");
  form.autocomplete = "off";
  form.noValidate = true;
  const field = (label, ...nodes) => {
    const f = el("div", "own-field");
    f.append(el("span", "own-label", label), ...nodes);
    form.append(f);
    return f;
  };
  // A small box for numbers. When it's full, the next one takes over.
  const boxes = [];
  const number = (key, hint, name, size) => {
    const i = el("input", "own-input birth-num");
    Object.assign(i, { type: "text", inputMode: "numeric", maxLength: size, placeholder: hint, value: F[key] });
    i.setAttribute("aria-label", name);
    i.style.flexGrow = size;
    i.addEventListener("input", () => {
      i.value = F[key] = i.value.replace(/\D/g, "");
      if (F[key].length === size) boxes.slice(boxes.indexOf(i) + 1).find((b) => !b.closest("[hidden]"))?.focus();
      F.twice = null;
      clocks();
    });
    boxes.push(i);
    return i;
  };
  const line = (...nodes) => { const r = el("div", "birth-line"); r.append(...nodes); return r; };

  // A saved chart's form also has its name, and whether it's yours.
  const name = saved && nameBox(saved.name), tick = saved && mineTick(loadCharts().mine === saved.id);
  if (saved) field("Name", name, tick.node);

  field("Date of birth", line(number("day", "Day", "Day", 2), number("month", "Month", "Month, as a number", 2), number("year", "Year", "Year", 4)));

  const time = line(number("hour", "Hour", "Hour, 0 to 23", 2), el("span", "birth-colon", ":"), number("minute", "Minute", "Minute", 2));
  const noTime = el("button", "chip", "I don't know the time");
  noTime.type = "button";
  const showTime = () => {
    time.hidden = F.noTime;
    noTime.classList.toggle("on", F.noTime);
    noTime.setAttribute("aria-pressed", F.noTime);
  };
  noTime.addEventListener("click", () => { F.noTime = !F.noTime; F.twice = null; showTime(); clocks(); });
  field("Time, on a 24-hour clock", time, noTime);
  showTime();

  // The town: type, then pick.
  const town = el("input", "own-input");
  Object.assign(town, { type: "text", placeholder: "Town or city", value: F.place ? F.place.name : F.typed, spellcheck: false });
  town.setAttribute("aria-label", "Place of birth");
  town.setAttribute("autocorrect", "off");
  const found = el("div", "birth-towns"), where = el("p", "birth-note");
  field("Place of birth", town, found, where);
  const showWhere = () => { where.textContent = F.place ? F.place.where : ""; };
  showWhere();
  let asked = 0;
  const look = async () => {
    const turn = ++asked;
    let towns;
    try { towns = await loadTowns(); } catch { if (turn === asked) where.textContent = "The town list needs internet the first time."; return; }
    if (turn !== asked || F.place) return;
    found.replaceChildren();
    const hits = findTowns(towns, F.typed);
    hits.forEach((t) => {
      const b = el("button", "birth-town", t.name);
      b.type = "button";
      b.append(el("span", "", t.where));
      b.addEventListener("click", () => {
        Object.assign(F, { place: t, typed: t.name, ahead: null, twice: null });
        town.value = t.name;
        found.replaceChildren();
        showWhere(); say(""); clocks();
      });
      found.append(b);
    });
    where.textContent = !hits.length && F.typed.trim().length > 1 ? "Not in the list. Pick the nearest town." : "";
  };
  town.addEventListener("input", () => {
    Object.assign(F, { typed: town.value, place: null, ahead: null, twice: null });
    clocks(); look();
  });
  loadTowns().catch(() => { if (!F.place) where.textContent = "The town list needs internet the first time."; });

  // The time zone: worked out, shown, and there to be changed.
  const zone = field("Time zone"), zoneBox = el("div", "birth-zone");
  zone.append(zoneBox);
  function clocks() {
    const m = birthMoment();
    zone.hidden = !m.zone;
    zoneBox.replaceChildren();
    if (!m.zone) return;
    if (m.skipped) { zoneBox.append(el("p", "birth-note warn", m.skipped)); return; }
    if (m.both && F.ahead == null) {
      zoneBox.append(el("p", "birth-note", "This time happened twice. Before or after the clocks went back?"));
      const picks = el("div", "birth-line");
      [["before", "Before"], ["after", "After"], ["unsure", "Not sure"]].forEach(([k, text]) => {
        const c = el("button", `chip${F.twice === k ? " on" : ""}`, text);
        c.type = "button";
        c.addEventListener("click", () => { F.twice = k; clocks(); });
        picks.append(c);
      });
      zoneBox.append(picks);
    }
    const shown = el("button", "link gold birth-utc", m.ahead == null ? "Choose the time zone" : utcText(m.ahead));
    shown.type = "button";
    shown.setAttribute("aria-label", `Time zone ${shown.textContent}. Tap to change`);
    shown.append(el("span", "", m.ahead == null ? "" : F.ahead == null ? "change" : "changed by you"));
    shown.addEventListener("click", () => {
      const list = el("select", "own-input");
      list.setAttribute("aria-label", "Time zone");
      const add = (v, text) => { const o = el("option", "", text); o.value = v; list.append(o); };
      add("", m.found == null ? "Choose" : `${utcText(m.found)} (from the records)`);
      for (let s = -12 * 3600; s <= 14 * 3600; s += 900) add(s, utcText(s));
      list.value = F.ahead ?? "";
      list.addEventListener("change", () => { F.ahead = list.value === "" ? null : +list.value; clocks(); });
      shown.replaceWith(list);
      list.focus();
    });
    zoneBox.append(shown);
    if (+F.year < 1970) zoneBox.append(el("p", "birth-note", "Old record, please check."));
  }
  clocks();

  const status = el("p", "own-status");
  status.setAttribute("role", "alert");
  function say(text) { status.textContent = text; }
  const go = el("button", "pill birth-go", saved ? "Save changes" : "Show the chart");
  go.type = "submit";
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const m = birthMoment();
    say(m.skipped ? "" : m.problem || "");   // a skipped time is already explained by the time zone
    if (m.problem) return;
    if (saved) {
      const n = tidyName(name.value), wrong = nameTrouble(n, saved.id);
      if (wrong) { say(wrong); name.focus(); return; }
      if (!keepChart(chartFromForm(F, { id: saved.id, name: n }), tick.on)) { say("Couldn't save on this device."); return; }
      toast("Saved");
    }
    document.activeElement?.blur();
    workOutChart();
    Object.assign(BIRTH, { editing: false, back: null, asked: false });
    drawCharts(saved && BIRTH.from);
  });
  const credit = el("p", "birth-credit", "Place data: ");
  const link = (text, href) => { const a = el("a", "", text); Object.assign(a, { href, target: "_blank", rel: "noopener" }); return a; };
  credit.append(link("GeoNames", "https://www.geonames.org/"), ", ", link("CC BY 4.0", "https://creativecommons.org/licenses/by/4.0/"), ", trimmed");
  form.append(status, go);
  const under = el("div", "birth-under");
  const small = (text, fn) => { const b = el("button", "link small", text); b.type = "button"; b.addEventListener("click", fn); under.append(b); };
  if (BIRTH.back || (BIRTH.editing && loadCharts().charts.length)) small("Cancel", () => {
    const { from } = BIRTH;
    Object.assign(BIRTH, BIRTH.back || { form: emptyBirth(), id: null, editing: false });
    drawCharts(from);
  });
  if (saved) small("Delete chart", () => askDeleteChart(saved));
  form.append(under, credit);
  box.append(form);
}

// What the form says so far: { problem } in plain words if something's missing
// or wrong; zone, found, ahead, both and skipped for the time zone line; and t,
// the moment of birth.
function birthMoment(F = BIRTH.form) {
  const y = +F.year, mo = +F.month, d = +F.day;
  const h = F.noTime ? 12 : +F.hour, mi = F.noTime ? 0 : +F.minute;
  const no = (problem, more = {}) => ({ problem, ...more });
  if (!F.day || !F.month || !F.year) return no("Fill in the day, month and year.");
  if (F.year.length < 4) return no("Write the year in full, like 1994.");
  if (y < 1920) return no("Charts start from 1920.");
  const local = Date.UTC(y, mo - 1, d, h, mi), back = new Date(Date.UTC(y, mo - 1, d));
  if (back.getUTCMonth() !== mo - 1 || back.getUTCDate() !== d) return no("That date doesn't exist.");
  if (!F.noTime && (!F.hour || !F.minute)) return no("Fill in the hour and minute, or tap “I don't know the time”.");
  if (h > 23 || mi > 59) return no("That time doesn't exist. Use a 24-hour clock.");
  if (!F.place) return no(F.typed.trim() ? "Pick the town from the list." : "Fill in the place of birth.");
  const could = clocksShowing(F.place.zone, local), out = { zone: true };
  if (could && !could.length && F.ahead == null) {
    out.skipped = F.noTime ? "The calendar skipped this day there. Please check the date." : "The clocks skipped this time that day. Please check it.";
    return no(out.skipped, out);
  }
  out.both = could?.length === 2;
  out.found = could?.length ? could[F.twice === "after" ? 1 : 0] ?? could[0] : null;
  out.ahead = F.ahead ?? out.found;
  if (out.ahead == null) return no("Choose the time zone.", out);
  out.t = local - out.ahead * 1000;
  if (out.t > Date.now()) return no("That's in the future.", out);
  if (out.both && F.ahead == null && !F.twice) return no("Choose before or after the clocks went back.", out);
  return out;
}

// ── The chart ───────────────────────────────────────────
function drawBirthChart(box) {
  const C = BIRTH.chart, noTime = !C.starts, page = box;
  // The wheel and whose it is, then the lists: one under the other on a phone, side by side on a computer (wide.css).
  box = el("div", "birth-side");
  const facts = el("div", "birth-facts"), where = el("div", "birth-col"), ties = el("div", "birth-col");
  facts.append(where, ties);
  page.append(box, facts);
  if (loadCharts().charts.length) box.append(chartSwitcher());
  box.append(el("p", "birth-about", BIRTH.about));
  if (!BIRTH.id) {   // (a saved chart is changed from the menu under its name)
    const links = el("div", "birth-under"), edit = el("button", "link gold birth-edit", "Change details");
    edit.addEventListener("click", () => {
      Object.assign(BIRTH, { back: { ...BIRTH }, form: { ...BIRTH.form }, chart: null, editing: true });
      drawCharts();
    });
    links.append(edit);
    if (BIRTH.asked) {
      const save = el("button", "link gold birth-edit", "Save");
      save.addEventListener("click", askSaveChart);
      links.append(save);
    }
    box.append(links);
  }
  const note = (text) => box.append(el("p", "birth-note mid", text));
  if (noTime) note("Without a birth time there is no Ascendant, Midheaven or houses, and the Moon is approximate.");
  if (BIRTH.unsure) note("Uncertain: this time happened twice, and the earlier one is used.");
  if (!C.placidus) note("This far from the equator Placidus houses don't work, so these are Porphyry houses.");
  box.append(birthWheel(C));

  const section = (into, title, rows, columns = true) => {
    const part = el("section", "birth-part"), head = el("div", "sky-head");
    head.append(el("span", "", title));
    const list = el("div", `sky-list${columns ? "" : " one"}`);
    list.style.setProperty("--rows", Math.ceil(rows.length / 2));
    list.append(...rows);
    part.append(head, list);
    into.append(part);
    return list;
  };
  const row = (glyph, text, right) => {
    const r = el("div", "sky-row"), name = el("span", "sky-name");
    name.append(...text);
    const v = el("span", "sky-deg");
    v.append(...right);
    r.append(el("span", "sky-glyph", glyph), name, v);
    return r;
  };
  const it = (text) => el("i", "", text);
  const about1 = (name) => noTime && name === "Moon" ? "about " : "";

  const pointRow = (p) => {
    const r = row(pointGlyph(p.name), [p.name, it(" in "), SIGNS[p.sign]], [about1(p.name) + placeText(p)]);
    if (isAngle(p.name)) r.querySelector(".sky-glyph").classList.add("angle");
    if (p.retro) r.querySelector(".sky-deg").append(el("span", "sky-rx", "℞"));
    r.dataset.point = p.name;
    r.addEventListener("click", () => birthHot(BIRTH.hot === p.name ? null : p.name));
    return r;
  };
  const get = (name) => C.points.find((p) => p.name === name);
  section(where, "Planets", C.points.filter((p) => !POINTS_BEYOND.includes(p.name)).map(pointRow));
  section(where, "Beyond the planets", POINTS_BEYOND.map(get).filter(Boolean).map(pointRow));

  const aspectRow = (a) => row(asText(ASPECT_GLYPHS[a.name]), [a.a, it(` ${a.name} `), a.b],
    [(about1(a.a) || about1(a.b)) + placeText({ deg: Math.floor(Math.round(a.off * 60) / 60), min: Math.round(a.off * 60) % 60 })]);
  // A list that starts short, with a button for the rest.
  const folded = (title, list, first, key, label) => {
    if (!list.length) return;
    const open = BIRTH[key], rows = section(ties, title, (open ? list : list.slice(0, first)).map(aspectRow), false);
    rows.classList.add("still");
    if (open || list.length <= first) return;
    const more = el("button", "link gold birth-more", label);
    more.addEventListener("click", () => {
      BIRTH[key] = true;
      rows.append(...list.slice(first).map(aspectRow));
      more.remove();
    });
    rows.after(more);
  };
  folded("Aspects, strongest first", C.main, 6, "all", `All ${C.main.length}`);
  // The smaller ones are only a button until asked for; then title and list take its place.
  const smaller = () => {
    const rows = section(ties, "Smaller aspects", C.small.map(aspectRow), false);
    rows.classList.add("still");
    return rows.parentElement;
  };
  if (C.small.length && BIRTH.small) smaller();
  else if (C.small.length) {
    const show = el("button", "link gold birth-more", "Show smaller aspects");
    show.addEventListener("click", () => {
      BIRTH.small = true;
      show.replaceWith(smaller());
    });
    ties.append(show);
  }

  if (C.starts) section(facts, "Houses", C.starts.map((s, i) => {
    const z = zodiacAt(s), inside = el("span", "birth-inside");
    C.points.filter((p) => p.house === i + 1 && !isAngle(p.name)).forEach((p) => {
      const g = el("span", "", pointGlyph(p.name));
      g.title = p.name;
      inside.append(g);
    });
    const r = row(String(i + 1), [`${ordinal(i + 1)} house`, it(" in "), SIGNS[z.sign]], [inside, placeText(z)]);
    r.dataset.house = i;
    return r;
  })).classList.add("still");
  if (BIRTH.house != null) birthHouse(BIRTH.house); else birthHot(BIRTH.hot);
  if (!BIRTH.id && !BIRTH.asked) page.append(saveNudge());
}

// The birth wheel, turned so the Ascendant is on the left (Aries, with no birth
// time). The signs are a quiet ring with the house numbers inside it. A small star
// on the ring marks each planet's true spot, and a constellation line runs from it
// to the planet's symbol outside, where there's room. Aspects appear only for the
// planet that's tapped, and an outline only for the house that's tapped.
const BW = { planet: 137, out: 104, in: 76, num: 62, hub: 48, angle: 35, link: 100 };
const starD = (r) => `M0${-r}Q0 0 ${r} 0Q0 0 0 ${r}Q0 0 ${-r} 0Q0 0 0${-r}Z`;

function birthWheel(C) {
  const zero = C.starts ? C.starts[0] : 0, at = (lon, r) => wheelXY(lon - zero, r);
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", "-150 -150 300 300");
  svg.setAttribute("class", "sky-wheel birth-wheel");
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", "Birth chart");
  svgEl(svg, "circle", { r: BW.out, class: "w-line" });
  svgEl(svg, "circle", { r: BW.in, class: "w-faint" });
  const line = (lon, r1, r2, cls, to = svg) => {
    const [x1, y1] = at(lon, r1), [x2, y2] = at(lon, r2);
    return svgEl(to, "line", { x1, y1, x2, y2, class: cls });
  };
  // Every other house is tinted, so each reads as its own box, and each sign has the
  // tone of the houses that start in it (with no birth time, every other sign is tinted).
  const tint = (from, to, r1, r2) => svgEl(svg, "path", { d: `M${arcOn(from, to, r2, zero)}L${arcOn(to, from, r1, zero)}Z`, class: "w-tint" });
  SIGN_GLYPHS.forEach((g, i) => {
    const parts = C.starts ? signParts(C.starts, i) : [{ house: i, from: i * 30, to: i * 30 + 30 }];
    parts.forEach((p) => { if (p.house % 2 === 0) tint(p.from, p.to, BW.in, BW.out); });
    const gold = parts.find((p) => i * 30 + 15 < p.to).house % 2 === 0;   // the tone behind its symbol
    line(i * 30, BW.in, BW.out, "w-faint");
    const [x, y] = at(i * 30 + 15, (BW.out + BW.in) / 2);
    svgEl(svg, "text", { x, y, class: `w-sign${gold ? " tint" : ""}` }, asText(g));
  });
  if (C.starts) {
    svgEl(svg, "circle", { r: BW.hub, class: "w-faint" });
    for (let i = 0; i < 12; i += 2) {
      const s = C.starts[i];
      tint(s, s + wrap360(C.starts[i + 1] - s), BW.hub, BW.in);
    }
  }
  svgEl(svg, "g", { class: "w-shape" });
  svgEl(svg, "g", { class: "w-links" });
  svgEl(svg, "g", { class: "w-say" });
  // Each house has a line where it starts (brighter at the Ascendant, the
  // Midheaven and opposite them) and its number in the middle.
  if (C.starts) C.starts.forEach((s, i) => {
    const g = svgEl(svg, "g", { class: `w-start${i % 2 ? "" : " tint"}` }), to = s + wrap360(C.starts[(i + 1) % 12] - s);
    g.dataset.house = i;
    line(s, BW.hub, BW.in, i % 3 ? "w-faint" : "w-line", g);
    const [x, y] = at((s + to) / 2, BW.num);
    svgEl(g, "text", { x, y, class: "w-house" }, i + 1);
    svgEl(g, "path", { d: `M${arcOn(s, to, BW.in, zero)}L${arcOn(to, s, BW.hub - 4, zero)}Z`, class: "w-touch" });
    g.addEventListener("click", () => birthHouse(BIRTH.house === i ? null : i));
  });
  const point = (p, x, y, draw) => {
    const g = svgEl(svg, "g", { class: `w-point${POINTS_BEYOND.includes(p.name) ? " minor" : ""}` });
    g.dataset.point = p.name;
    draw?.(g);
    svgEl(g, "circle", { cx: x, cy: y, r: 12, class: "w-touch" });
    svgEl(g, "text", { x, y, class: isAngle(p.name) ? "w-angle" : "w-planet" }, pointGlyph(p.name));
    g.addEventListener("click", () => birthHot(BIRTH.hot === p.name ? null : p.name));
  };
  C.points.filter((p) => isAngle(p.name)).forEach((p) => point(p, ...at(p.lon, BW.angle)));
  const planets = C.points.filter((p) => !isAngle(p.name)), shown = spreadLons(planets.map((p) => p.lon), 11.5);
  planets.forEach((p, i) => {
    const [x, y] = at(shown[i], BW.planet), [sx, sy] = at(p.lon, BW.out);
    point(p, x, y, (g) => {
      // From just off the star to just short of the symbol.
      const far = Math.hypot(x - sx, y - sy), along = (d) => [sx + (x - sx) * d / far, sy + (y - sy) * d / far];
      const [x1, y1] = along(3.5), [x2, y2] = along(far - 11.5);
      svgEl(g, "line", { x1, y1, x2, y2, class: "w-thread" });
      svgEl(g, "path", { d: starD(POINTS_BEYOND.includes(p.name) ? 3.6 : 5), transform: `translate(${sx} ${sy})`, class: "w-star" });
    });
  });
  return svg;
}

// One sign cut where houses start in it: each part has the house (0 to 11) it belongs
// to. The first part reaches back to the sign's beginning. A sign no house starts in
// is one part, belonging to the house that runs through it.
function signParts(starts, sign) {
  const begin = sign * 30;
  const parts = starts.map((from, house) => ({ from, house })).filter((p) => zodiacAt(p.from).sign === sign).sort((a, b) => a.from - b.from);
  if (!parts.length) parts.push({ house: starts.findIndex((s, i) => wrap360(begin - s) < wrap360(starts[(i + 1) % 12] - s)) });
  parts[0].from = begin;
  return parts.map((p, i) => ({ ...p, to: parts[i + 1]?.from ?? begin + 30 }));
}

// Points along a circle from one place in the zodiac to another, either way round.
function arcOn(from, to, r, zero) {
  const n = Math.max(1, Math.ceil(Math.abs(to - from) / 2));
  return Array.from({ length: n + 1 }, (_, k) =>
    wheelXY(from + (to - from) * k / n - zero, r).map((v) => v.toFixed(2)).join(" ")).join("L");
}

// Writes in the middle of the wheel the sign and house of what's tapped (sign null: nothing),
// a little to the right, clear of "Asc".
function birthSay(sign, house) {
  const box = $("birthBody").querySelector(".w-say"), lines = sign == null ? [] : [SIGNS[sign], ...(house ? [`${ordinal(house)} house`] : [])];
  box.replaceChildren();
  lines.forEach((text, k) => svgEl(box, "text", { x: 6, y: (k - (lines.length - 1) / 2) * 12 }, text));
}

// Opens one house (null: none): one line runs round the house and the sign it starts in.
function birthHouse(i) {
  if (i != null) birthHot(null);
  const C = BIRTH.chart, body = $("birthBody"), svg = body.querySelector(".birth-wheel");
  BIRTH.house = i;
  birthSay();
  if (!C.starts) return;
  const sign = i == null ? -1 : zodiacAt(C.starts[i]).sign;
  svg.classList.toggle("house", i != null);
  svg.querySelectorAll(".w-sign").forEach((t, k) => t.classList.toggle("hot", k === sign));
  body.querySelectorAll("[data-house]").forEach((n) => n.classList.toggle("hot", n.dataset.house === String(i)));
  if (i != null) birthSay(sign, i + 1);
  const box = svg.querySelector(".w-shape");
  box.replaceChildren();
  if (i == null) return;
  const zero = C.starts[0], a = C.starts[i], b = a + wrap360(C.starts[(i + 1) % 12] - a);
  const signFrom = a - wrap360(a - sign * 30), arc = (from, to, r) => arcOn(from, to, r, zero);
  const shape = svgEl(box, "path", { pathLength: 1, d: "M" + [arc(a, b, BW.hub), arc(b, signFrom + 30, BW.in),
    arc(signFrom + 30, signFrom, BW.out), arc(signFrom, a, BW.in), arc(a, a, BW.hub)].join("L") });
  if (!calm) shape.animate([{ strokeDasharray: "1 1", strokeDashoffset: 1 }, { strokeDasharray: "1 1", strokeDashoffset: 0 }],
    { duration: 650, easing: "ease-in-out" });
}

// Opens one point (null: none): its row shows its house and main aspects, and
// the wheel draws those aspects.
function birthHot(name) {
  const C = BIRTH.chart, body = $("birthBody"), svg = body.querySelector(".birth-wheel");
  BIRTH.hot = name;
  birthHouse(null);
  const mine = name ? C.main.filter((a) => a.a === name || a.b === name) : [];
  const other = (a) => a.a === name ? a.b : a.a, lon = (n) => C.points.find((p) => p.name === n).lon;
  body.querySelectorAll("[data-point]").forEach((n) => n.classList.toggle("hot", n.dataset.point === name));
  svg.classList.toggle("focus", !!name);
  svg.querySelectorAll(".w-point").forEach((n) => n.classList.toggle("with", mine.some((a) => other(a) === n.dataset.point)));
  const point = C.points.find((p) => p.name === name);
  svg.querySelectorAll(".w-sign").forEach((t, k) => t.classList.toggle("hot", k === point?.sign));
  if (point) birthSay(point.sign, isAngle(name) ? null : point.house);
  const links = svg.querySelector(".w-links"), zero = C.starts ? C.starts[0] : 0;
  links.replaceChildren();
  mine.forEach((a) => {
    const [x1, y1] = wheelXY(lon(name) - zero, BW.link), [x2, y2] = wheelXY(lon(other(a)) - zero, BW.link);
    svgEl(links, "line", { x1, y1, x2, y2, class: "w-link" });
  });
  body.querySelectorAll(".sky-changes").forEach((n) => n.remove());
  if (!name) return;
  const row = body.querySelector(`.sky-row[data-point="${name}"]`), box = el("div", "sky-changes");
  const p = C.points.find((x) => x.name === name);
  if (p.house) box.append(el("span", "sky-change-head", `${ordinal(p.house)} house`));
  mine.forEach((a) => box.append(el("span", "sky-change-head", `${a.name[0].toUpperCase()}${a.name.slice(1)} ${other(a)}`)));
  if (!box.children.length) box.append(el("span", "sky-change-head", "No main aspects"));
  row.append(box);
}

// ── The tabs ────────────────────────────────────────────
// After another chart is opened, or the open one changes: draws the tab that's
// showing (or the one named) again, and leaves the other to when it's next shown.
function drawCharts(tab) {
  $("birthBody").replaceChildren();
  $("transitBody").replaceChildren();
  TRANSITS.open = null;
  astroTab(tab || ($("transitBody").hidden ? "birth" : "transits"));
}
function astroTab(name) {
  galaxySky.inkCharts($("skySheet"));
  document.querySelectorAll("#astroTabs button").forEach((b) => {
    b.classList.toggle("on", b.dataset.tab === name);
    b.setAttribute("aria-pressed", b.dataset.tab === name);
  });
  $("skyBody").hidden = name !== "sky";
  $("birthBody").hidden = name !== "birth";
  $("transitBody").hidden = name !== "transits";
  BIRTH.from = null;
  if (name === "birth" && !$("birthBody").children.length) renderBirth();
  if (name === "sky" && !SKY.drawn) { SKY.drawn = true; renderSky(true); }
  if (name === "transits") freshenTransits();
  $("skySheet").scrollTop = 0;
}
document.querySelectorAll("#astroTabs button").forEach((b) => b.addEventListener("click", () => astroTab(b.dataset.tab)));
