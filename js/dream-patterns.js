// Patterns: what comes back from dream to dream, counted. Its own page in Dream
// Roarnle; nothing here goes into the tarot patterns (js/patterns.js) or Your
// history, or takes anything from them but the three time spans.
// The rules are in .scratch/astrology-and-dreams/issues/12-dream-patterns.md.

const MOST_SHOWN = 5, TIMES_BACK = 2;

// ── A day's quick transits ──────────────────────────────
// Only the bodies that move on soon: slower ones stay for months and would always lead.
const QUICK_BODIES = ["Sun", "Moon", "Mercury", "Venus", "Mars"];
// Where each of them went on a day, midnight to midnight: { body: [least, most] },
// in degrees that may run past 360. The same for every chart, so worked out once.
const DAY_REACH = new Map();
function dayReach(key) {
  if (!DAY_REACH.has(key)) {
    const from = +dayFrom(key), to = daysOn(from, 1), out = {};
    QUICK_BODIES.forEach((body) => {
      const at = (t) => eclipticLon(body, new Date(t)), a = at(from), on = (lon) => a + ((lon - a) % 360 + 540) % 360 - 180;
      const c = on(at(to)), all = [a, c];
      if (!NEVER_BACK.includes(body)) {   // it may turn during the day, and go a little further than either end
        const b = on(at((from + to) / 2)), bend = a + c - 2 * b, turn = bend ? (a - c) / (2 * bend) : 9;
        if (Math.abs(turn) < 1) all.push(b + (c - a) / 2 * turn + bend / 2 * turn * turn);
      }
      out[body] = [Math.min(...all), Math.max(...all)];
    });
    DAY_REACH.set(key, out);
  }
  return DAY_REACH.get(key);
}
// The day's transits to "My chart", as a dream's sky lists them: in effect at any
// time that day, or for the Moon, exact during it. "Sun|square|Venus" for each.
const DAY_TRANSITS = { of: "", days: new Map() };
function dayTransits(key, my = myChart()) {
  if (!my?.chart) return [];
  if (DAY_TRANSITS.of !== my.key) Object.assign(DAY_TRANSITS, { of: my.key, days: new Map() });
  const { days } = DAY_TRANSITS;
  if (!days.has(key)) {
    const reach = dayReach(key), out = [];
    QUICK_BODIES.forEach((body) => {
      const [least, most] = reach[body], orb = body === "Moon" ? 0 : TRANSIT_ORB;
      pointsOf(my.chart).forEach((p) => MAIN_ASPECTS.forEach(([angle, aspect]) => {
        // How far past the start of the day's stretch the exact place is.
        const past = (side) => wrap360(p.lon + side - least + orb);
        if ([angle, -angle].some((side) => past(side) < most - least + 2 * orb)) out.push(`${body}|${aspect}|${p.name}`);
      }));
    });
    days.set(key, out);
  }
  return days.get(key);
}

// ── Counting ────────────────────────────────────────────
// What each group looks for in a dream (each thing once), and what to call it.
const symbolName = (id) => dreamSymbol(id)?.name || "";
const PATTERN_KINDS = {
  dreamCard: { title: "Dream cards", in: (d) => d.dreamCard ? [d.dreamCard.name] : [], name: (k) => k },
  dayCard: { title: "Cards of the day", in: (d) => d.dayCard ? [d.dayCard.name] : [], name: (k) => k },
  symbol: { title: "Symbols that return", in: (d) => symbolsIn(d).ids, name: symbolName },
  pair: { title: "Together", name: (k) => k.split("|").map(symbolName).join(" and "), in: (d) => {
    const ids = [...symbolsIn(d).ids].sort();
    return ids.flatMap((a, i) => ids.slice(i + 1).map((b) => `${a}|${b}`));
  } },
  moon: { title: "The Moon", in: (d) => [nightMoon(d.date).name], name: (k) => k },
  transit: { title: "The sky", in: (d) => dayTransits(d.date), name: (k) => { const [body, aspect, point] = k.split("|"); return `${body} ${aspect} your ${point}`; } },
};

// The first day of the time chosen: 30 days counts today as one of them.
const spanStart = () => DR.span === "month" ? dayKey(new Date(daysOn(midnight(), -29))) : DR.span === "year" ? `${new Date().getFullYear()}-01-01` : "";
const spanDreams = () => { const from = spanStart(); return newestDreams([...DREAMS.dreams.values()].filter((d) => d.finished && d.date >= from)); };
// What's in two or more of these dreams, the most repeated first: [[key, count]].
// (The dreams come newest first, so among equals the most recent is met first.)
function comingBack(kind, dreams) {
  const count = new Map();
  dreams.forEach((d) => PATTERN_KINDS[kind].in(d).forEach((k) => count.set(k, (count.get(k) || 0) + 1)));
  const plain = (k) => (kind === "symbol" || kind === "pair") && k.split("|").some((id) => EVERYDAY.has(id));   // everyday symbols last
  return [...count].filter(([, n]) => n >= TIMES_BACK).sort((a, b) => plain(a[0]) - plain(b[0]) || b[1] - a[1]).slice(0, MOST_SHOWN);
}
const patternDreams = () => DR.pattern ? spanDreams().filter((d) => PATTERN_KINDS[DR.pattern.kind].in(d).includes(DR.pattern.key)) : [];

// Works something out for each dream, stopping for breath, so that counting is quick after it.
function* eachDream(dreams, work) { for (const d of dreams) { work(d); yield; } return true; }

// ── The page ────────────────────────────────────────────
const dreamsCount = (n) => plural(n, "dream", "dreams");
const openPattern = (kind, key) => goDream("pattern", { pattern: { kind, key } });
async function openDreamPatterns() {
  await flushDream();
  goDream("patterns", { span: "month" });
}

let patternTurn = 0;
async function renderDreamPatterns() {
  const page = el("div", "details-body two-col summary-page dream-page"), side = el("div", "col-side"), main = el("div", "col-main");
  const first = el("div", "sum-col"), second = el("div", "sum-col"), chips = el("div", "chips pat-spans"), dreams = spanDreams();
  const turn = ++patternTurn, wanted = () => turn === patternTurn && page.isConnected;
  PAT_SPANS.forEach(({ id, name }) => {
    const c = el("button", `chip${DR.span === id ? " on" : ""}`, name);
    c.setAttribute("aria-pressed", DR.span === id);
    c.addEventListener("click", () => { DR.span = id; redrawDreams(); });
    chips.append(c);
  });
  side.append(el("h2", "summary-title", "Patterns"), el("p", "symbol-keynote", dreamsCount(dreams.length)), chips);
  main.append(first, second);
  page.append(side, main);
  $("dreamBody").append(page);

  let any = false;
  const group = (kind, draw) => { const found = comingBack(kind, dreams); if (found.length) { any = true; draw(kind, found); } };
  const cards = (kind, found) => side.append(patternCards(kind, found));
  const rows = (col) => (kind, found) => col.append(listPart(PATTERN_KINDS[kind].title,
    found.map(([key, n]) => symbolLine(dreamsCount(n), PATTERN_KINDS[kind].name(key), () => openPattern(kind, key)))));
  group("dreamCard", cards);
  group("dayCard", cards);
  if (!await inPieces(eachDream(dreams, (d) => { symbolsIn(d); nightMoon(d.date); }), wanted) || !wanted()) return;
  group("symbol", rows(first));
  group("pair", rows(first));
  group("moon", rows(second));

  const wait = el("p", "symbol-hint", "Working out the sky…"), my = myChart();
  if (my?.chart && dreams.length >= TIMES_BACK) {
    second.append(wait);
    const done = await inPieces(eachDream(dreams, (d) => dayTransits(d.date, my)), wanted);
    if (!done || !wanted()) return;
    wait.remove();
    group("transit", rows(second));
  }
  [first, second].forEach((col) => { if (!col.children.length) col.remove(); });
  if (!any) page.replaceChildren(side, el("p", "empty-note dream-none", "Nothing has come back yet."));
}

// Repeated cards in a row, each with how many dreams it's in.
function patternCards(kind, found) {
  const part = el("section", "dream-counts"), row = el("div", "summary-cards");
  row.style.setProperty("--cols", found.length);
  found.forEach(([name, n]) => {
    const b = el("button", "related-card"), pic = el("div", "related-pic"), face = cardFace(CARDS.find((c) => c.name === name), true);
    face.style.height = "100%";
    pic.append(face);
    b.append(el("span", "related-label", dreamsCount(n)), pic, el("span", "related-name", name));
    b.addEventListener("click", () => openPattern(kind, name));
    row.append(b);
  });
  part.append(el("p", "asks-title", PATTERN_KINDS[kind].title), row);
  return part;
}

// One pattern: the dreams it is in, newest first, within the time chosen.
function renderPattern() {
  const { kind, key } = DR.pattern, dreams = patternDreams(), page = el("div", "details-body two-col summary-page dream-page");
  const side = el("div", "col-side"), main = el("div", "col-main"), col = el("div", "sum-col");
  const card = kind.endsWith("Card") && CARDS.find((c) => c.name === key);
  side.append(el("h2", "summary-title", PATTERN_KINDS[kind].name(key)));
  if (card) side.append(el("p", "symbol-keynote", kind === "dayCard" ? "Card of the day" : "Dream card"));
  if (card || kind === "symbol") {
    const go = el("button", "link gold pattern-link", card ? "Read the card ›" : "See this symbol ›");
    go.addEventListener("click", () => card ? openDetails([detailsItem(card)]) : goDream("symbol", { symbol: key }));
    side.append(go);
  }
  const span = PAT_SPANS.find((s) => s.id === DR.span).name;
  col.append(earlierDreams(dreams, `${inDreams(dreams.length)} · ${span}`, { shown: 30 }));
  main.append(col);
  page.append(side, main);
  $("dreamBody").append(page);
}
