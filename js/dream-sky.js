// The sky on a finished dream: the transits to "My chart" on the day the dreamer
// woke up, and what else happened in the sky that day. Nothing here is kept with
// the dream: it is worked out each time from "My chart" as it is now, never from
// the chart open in Astrology. The sums are in js/transits.js.

// "My chart", worked out: { key, chart, unsure }. chart is null if this device
// can't tell its clocks. Null if no chart is marked as the dreamer's own.
const MY_CHART = { key: "", now: null };
function myChart() {
  const { charts, mine } = loadCharts(), c = charts.find((x) => x.id === mine);
  if (!c) return null;
  const key = JSON.stringify(c);
  if (MY_CHART.key !== key) {
    const m = birthMoment(formFromChart(c));
    Object.assign(MY_CHART, { key, now: { key, unsure: c.twice === "unsure" && c.ahead == null,
      chart: m.problem ? null : birthChart({ date: new Date(m.t), lat: c.place.lat, east: c.place.east, timeKnown: !c.noTime }) } });
  }
  return MY_CHART.now;
}
// Its points that can have transits: not the Moon, if the birth time isn't known.
const pointsOf = (chart) => chart.starts ? chart.points : chart.points.filter((p) => p.name !== "Moon");

// One day's sky, midnight to midnight: the transits in effect at any time in it,
// closest to exact at noon first; the Moon's that peak in it, in time order; and
// the day's events.
function* skyOfDay(key, chart) {
  const from = +dayFrom(key), to = daysOn(from, 1), noon = new Date(from).setHours(12), out = { slow: [], moon: [] };
  if (chart) {
    const points = pointsOf(chart);
    out.slow = (yield* transitsBetween(points, SKY_BODIES.filter((b) => b !== "Moon"), from, to)).filter((t) => t.start < to);
    for (const t of out.slow) Object.assign(t, yield* transitAt(t, noon));
    out.slow.sort((a, b) => a.off - b.off);
    out.moon = (yield* transitsBetween(points, ["Moon"], from, to)).filter((t) => peakOf(t) >= from && peakOf(t) < to).sort((a, b) => peakOf(a) - peakOf(b));
  }
  out.events = yield* skyEvents(SKY_BODIES, from, to);
  return out;
}

const SKY_FIRST = 4;   // lines before "All"
let skyTurn = 0;       // goes up with every drawing, so work for an older one stops
async function drawDreamSky() {
  const part = $("dreamBody").querySelector(".dream-sky"), d = DREAMS.dreams.get(DR.id);
  if (!part || !d) return;
  const turn = ++skyTurn, wanted = () => turn === skyTurn && part.isConnected;
  if (DR.sky.dream !== d.id) DR.sky = { dream: d.id, all: false, open: null };
  const title = el("p", "asks-title", "The sky"), note = (text) => el("p", "symbol-hint", text);
  const wait = note("Working out the sky…");
  part.replaceChildren(title, wait);
  const my = myChart(), chart = my?.chart, sky = await inPieces(skyOfDay(d.date, chart), wanted);
  if (!sky || !wanted()) return;

  const lines = [...[...sky.slow, ...sky.moon].map((t) => () => transitLine(t, chart, wanted)), ...sky.events.map((e) => () => eventLine(e))];
  const ul = el("ul"), after = [];
  const fill = () => {
    ul.replaceChildren(...lines.slice(0, DR.sky.all ? lines.length : SKY_FIRST).map((line) => line()));
    after.splice(0).forEach((n) => n.remove());
    if (lines.length > SKY_FIRST && !DR.sky.all) {
      const more = el("button", "link small gold list-more", `All ${lines.length} ▾`);
      more.addEventListener("click", () => { DR.sky.all = true; fill(); });
      after.push(more);
    } else {
      if (chart && !chart.starts) after.push(note("Without a birth time, your Moon, Ascendant and Midheaven are left out."));
      if (my?.unsure) after.push(note("Uncertain: your birth time happened twice, and the earlier one is used."));
    }
    if (!my) after.push(note("Mark a chart as “My chart” in Astrology to see your transits here."));
    else if (!chart) after.push(note("Your chart needs its time zone. Open it in Astrology to choose one."));
    part.append(...after);
  };
  wait.remove();
  if (lines.length) part.append(ul); else if (chart) part.append(note("Nothing that day."));
  fill();
  fitDream();   // (js/dreams.js)
}

// "Saturn | square your Sun". Tapping it opens its dates under it.
function transitLine(t, chart, wanted) {
  const key = [t.body, t.aspect, t.point, Math.round(t.start / DAY)].join(), text = `${t.aspect} your ${t.point}`;
  const li = symbolLine(t.body, text, () => {
    DR.sky.open = DR.sky.open === key ? null : key;
    li.parentNode.querySelectorAll("li").forEach((n) => n.show?.());
  }, `${t.body} ${text}`), body = li.querySelector(".entry-body");
  if (t.body === "Moon") body.firstChild.append(el("span", "past-word", ` · ${roughPoint(t.point, chart)}${timeText(peakOf(t))}`));
  li.show = () => {
    const on = DR.sky.open === key;
    li.setAttribute("aria-expanded", on);
    if (!on) body.querySelector(".transit-more")?.remove();
    else if (!body.querySelector(".transit-more")) body.append(transitMore(t, false, wanted, chart));
  };
  li.show();
  return li;
}
// "Mercury | into Leo · 14:20", "Full Moon | in Cancer · 03:10", "Venus | turns retrograde".
function eventLine(e) {
  const at = e.text.startsWith(e.body) ? e.body.length : e.text.indexOf(" in "), li = symbolLine(e.text.slice(0, at), e.text.slice(at).trim());
  if (!e.turn) li.querySelector(".symbol-says").append(el("span", "past-word", ` · ${timeText(e.t)}`));
  return li;
}
