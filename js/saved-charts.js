// Saved birth charts: keeping them on this device, naming, switching, editing
// and deleting them. Only the birth details are kept, in "bearcana-charts";
// positions are worked out again each time (js/birth-chart.js).

// ── What's kept ─────────────────────────────────────────
// charts: { id, name, day, month, year, hour, minute, noTime, place, ahead, twice, edited }
//   ahead: seconds ahead of UTC, only if the time zone was changed by hand
//   twice: "before", "after" or "unsure", for a time the clocks showed twice
// mine: the id of "My chart", and mineAt: when that was last chosen.
// gone: { id, t } for each deleted chart (no name), so a backup in Google
//   Drive can let go of it too.
const CHARTS_KEY = "bearcana-charts";

const isNum = (v, lo, hi) => typeof v === "number" && v >= lo && v <= hi;
const isWhole = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;

// One chart from storage or a backup, with only the parts we know; null if it's damaged.
function cleanChart(c) {
  if (!c || typeof c !== "object" || typeof c.id !== "string" || !c.id || typeof c.name !== "string" || !c.name.trim()) return null;
  const p = c.place, noTime = c.noTime === true;
  if (!isWhole(c.year, 1920, 9999) || !isWhole(c.month, 1, 12) || !isWhole(c.day, 1, 31)) return null;
  if (new Date(Date.UTC(c.year, c.month - 1, c.day)).getUTCDate() !== c.day) return null;
  if (!noTime && (!isWhole(c.hour, 0, 23) || !isWhole(c.minute, 0, 59))) return null;
  if (!p || typeof p.name !== "string" || typeof p.zone !== "string" || !isNum(p.lat, -90, 90) || !isNum(p.east, -180, 180)) return null;
  return { id: c.id, name: c.name.trim().slice(0, 40), day: c.day, month: c.month, year: c.year,
    hour: noTime ? null : c.hour, minute: noTime ? null : c.minute, noTime,
    place: { name: p.name, where: typeof p.where === "string" ? p.where : "", lat: p.lat, east: p.east, zone: p.zone },
    ahead: isNum(c.ahead, -864e2, 864e2) ? c.ahead : null,
    twice: ["before", "after", "unsure"].includes(c.twice) ? c.twice : null,
    edited: isNum(c.edited, 0, Infinity) ? c.edited : 0 };
}

// A whole set, however damaged: always { charts, mine, mineAt, gone }.
function cleanCharts(d) {
  const seen = new Set(), list = (v) => Array.isArray(v) ? v : [];
  const charts = list(d?.charts).map(cleanChart).filter((c) => c && !seen.has(c.id) && seen.add(c.id));
  return { charts, mine: seen.has(d?.mine) ? d.mine : null, mineAt: isNum(d?.mineAt, 0, Infinity) ? d.mineAt : 0,
    gone: list(d?.gone).filter((g) => g && typeof g.id === "string" && isNum(g.t, 0, Infinity)).map(({ id, t }) => ({ id, t })) };
}
const loadCharts = () => cleanCharts(readJSON(CHARTS_KEY, null));
const saveCharts = (d) => writeJSON(CHARTS_KEY, d);
const findChart = (id) => loadCharts().charts.find((c) => c.id === id);

// Adds a chart, or puts it in place of the one with its id. mine: true marks it
// as "My chart", false takes the mark off it. False if the device has no room.
function keepChart(chart, mine) {
  const d = loadCharts(), at = d.charts.findIndex((c) => c.id === chart.id);
  if (at < 0) d.charts.push(chart); else d.charts[at] = chart;
  d.gone = d.gone.filter((g) => g.id !== chart.id);
  if (mine !== (d.mine === chart.id)) Object.assign(d, { mine: mine ? chart.id : null, mineAt: Date.now() });
  return saveCharts(d);
}
function markMine(id) {
  return saveCharts({ ...loadCharts(), mine: id, mineAt: Date.now() });
}
// Takes charts away for good (ids: which; null: all), leaving only a record that they went.
function dropCharts(ids) {
  const d = loadCharts(), going = d.charts.filter((c) => !ids || ids.includes(c.id)).map((c) => c.id), t = Date.now();
  d.charts = d.charts.filter((c) => !going.includes(c.id));
  d.gone = [...d.gone.filter((g) => !going.includes(g.id)), ...going.map((id) => ({ id, t }))];
  // (mineAt 0: nothing was chosen in its place, so a restore may bring the mark back.)
  if (going.includes(d.mine)) Object.assign(d, { mine: null, mineAt: 0 });
  return saveCharts(d);
}

// ── Joining a backup ────────────────────────────────────
// Restoring: adds what's missing here, and where a chart is in both, the one
// edited last wins. One that was deleted here comes back as if just edited, so
// the next save to Drive keeps it. Returns { added, updated }, or null if the
// device has no room.
function mergeCharts(from) {
  const d = loadCharts(), there = cleanCharts(from);
  let added = 0, updated = 0;
  there.charts.forEach((c) => {
    const at = d.charts.findIndex((x) => x.id === c.id), gone = d.gone.find((g) => g.id === c.id);
    if (at >= 0) {
      if (c.edited > d.charts[at].edited) { d.charts[at] = c; updated++; }
      return;
    }
    if (gone) {
      c.edited = Math.max(Date.now(), gone.t + 1);
      d.gone = d.gone.filter((g) => g !== gone);
    }
    d.charts.push(c);
    added++;
  });
  if (!d.mine && there.mine && there.mineAt > d.mineAt) Object.assign(d, { mine: there.mine, mineAt: there.mineAt });
  return saveCharts(d) ? { added, updated } : null;
}

// What Drive should hold after a save: both sides' charts, the later edit of
// each, without those deleted on either side since they were last edited.
function unionCharts(from) {
  const here = loadCharts(), there = cleanCharts(from), charts = new Map(), gone = new Map();
  [...there.gone, ...here.gone].forEach((g) => gone.set(g.id, Math.max(g.t, gone.get(g.id) || 0)));
  [...there.charts, ...here.charts].forEach((c) => {
    if (!(charts.get(c.id)?.edited > c.edited)) charts.set(c.id, c);
  });
  charts.forEach((c, id) => { if (gone.get(id) >= c.edited) charts.delete(id); else gone.delete(id); });
  const [a, b] = there.mineAt > here.mineAt ? [there, here] : [here, there];
  const pick = a.mineAt && !a.mine ? a : charts.has(a.mine) ? a : b;
  return { charts: [...charts.values()], mine: charts.has(pick.mine) ? pick.mine : null, mineAt: pick.mineAt,
    gone: [...gone].map(([id, t]) => ({ id, t })) };
}

// ── Names ───────────────────────────────────────────────
const tidyName = (s) => s.trim().replace(/\s+/g, " ");
const sameName = (a, b) => a.toLocaleLowerCase() === b.toLocaleLowerCase();
// What's wrong with a name, in one line, or "". id: the chart being edited, whose own name is fine.
function nameTrouble(name, id) {
  if (!name) return "Give the chart a name.";
  const { charts } = loadCharts();
  if (charts.some((c) => c.id === id && sameName(c.name, name))) return "";   // (two may share a name after a restore)
  const taken = charts.find((c) => c.id !== id && sameName(c.name, name));
  return taken ? `You already have ${/^[aeiou]/i.test(foldName(taken.name)) ? "an" : "a"} ${taken.name}.` : "";
}
const whoseChart = (name) => `${name}’s chart`;

// A tick that reads "This is my chart".
function mineTick(on) {
  const b = el("button", "chart-tick", "This is my chart");
  b.type = "button";
  b.setAttribute("role", "checkbox");
  const show = () => b.setAttribute("aria-checked", on);
  b.addEventListener("click", () => { on = !on; show(); });
  show();
  return { node: b, get on() { return on; } };
}
function nameBox(value) {
  const i = el("input", "own-input");
  Object.assign(i, { type: "text", maxLength: 40, value, placeholder: "Name", spellcheck: false, autocomplete: "off", enterKeyHint: "done" });
  i.setAttribute("aria-label", "Name");
  return i;
}

// ── Saving, choosing and deleting ───────────────────────
function askSaveChart() {
  const name = nameBox(""), tick = mineTick(!loadCharts().charts.length), status = el("p", "own-status");
  status.setAttribute("role", "alert");
  askBox({ title: "Save chart", nodes: [name, tick.node, status], yes: "Save", no: "Cancel", focus: name, onYes: () => {
    const n = tidyName(name.value), wrong = nameTrouble(n);
    if (wrong) { status.textContent = wrong; name.focus(); return false; }
    const chart = chartFromForm(BIRTH.form, { id: `${Date.now()}-${rand(1e6)}`, name: n });
    if (!keepChart(chart, tick.on)) { status.textContent = "Couldn't save on this device."; return false; }
    BIRTH.id = chart.id;
    drawCharts();
    toast("Saved");
  } });
}

function askDeleteChart(chart) {
  askBox({ title: `Delete ${whoseChart(chart.name)}?`, text: "This can't be undone.", yes: "Delete", no: "Keep", danger: true, onYes: () => {
    const wasMine = loadCharts().mine === chart.id;
    if (!dropCharts([chart.id])) { toast("Couldn't delete on this device"); return; }
    chartsChanged();
    drawCharts();
    if (wasMine && loadCharts().charts.length) askWhichIsMine();
  } });
}

function askWhichIsMine() {
  const list = el("div", "chart-list");
  const box = askBox({ title: "Which chart is yours now?", nodes: [list], no: "None", onNo: () => markMine(null) });
  sortedCharts().forEach((c) => {
    const b = el("button", "chart-pick", c.name);
    b.addEventListener("click", () => {
      markMine(c.id);
      box.close();
      chartsChanged();
      drawCharts();
    });
    list.append(b);
  });
}

// "My chart" first, then by name.
function sortedCharts() {
  const { charts, mine } = loadCharts();
  return charts.sort((a, b) => (b.id === mine) - (a.id === mine) || a.name.localeCompare(b.name));
}

// The saved charts, one a line, each with Edit, then "New chart".
function chartRows() {
  const { mine } = loadCharts(), list = el("div", "chart-list");
  sortedCharts().forEach((c) => {
    const row = el("div", "chart-row"), pick = el("button", "chart-pick"), edit = el("button", "link small gold", "Edit");
    pick.append(el("span", "chart-name", c.name));
    if (c.id === mine) pick.append(el("span", "chart-mine", "My chart"));
    if (c.id === BIRTH.id && BIRTH.chart) pick.setAttribute("aria-current", "true");
    pick.addEventListener("click", () => { openChart(c); drawCharts(); });
    edit.setAttribute("aria-label", `Edit ${whoseChart(c.name)}`);
    edit.addEventListener("click", () => editChart(c));
    row.append(pick, edit);
    list.append(row);
  });
  const add = el("button", "chart-pick chart-new", "New chart");
  add.addEventListener("click", () => editChart(null));
  list.append(add);
  return list;
}

// The open chart's name, which opens the menu of charts.
function chartSwitcher() {
  const wrap = el("div", "chart-who"), now = findChart(BIRTH.id);
  const name = el("button", "chart-now", now ? now.name : "Not saved");
  name.setAttribute("aria-expanded", "false");
  name.setAttribute("aria-label", `${name.textContent}. Choose a chart`);
  let menu = null;
  const away = (e) => { if (!wrap.contains(e.target)) close(); };
  const esc = (e) => { if (e.key === "Escape") { close(); name.focus(); } };
  function close() {
    menu?.remove();
    menu = null;
    name.setAttribute("aria-expanded", "false");
    document.removeEventListener("click", away, true);
    wrap.removeEventListener("keydown", esc);
  }
  name.addEventListener("click", () => {
    if (menu) { close(); return; }
    menu = chartRows();
    menu.classList.add("chart-menu");
    // (whatever is picked redraws the page, or closes it)
    menu.addEventListener("click", (e) => { if (e.target.closest("button")) close(); });
    wrap.append(menu);
    name.setAttribute("aria-expanded", "true");
    document.addEventListener("click", away, true);
    wrap.addEventListener("keydown", esc);
  });
  wrap.append(name);
  return wrap;
}

// "Whose chart?": for when there are saved charts and none is open.
function drawChartChoice(box) {
  const head = el("div", "sky-head");
  head.append(el("span", "", "Whose chart?"));
  box.append(head, chartRows());
}

// The question at the foot of a chart that isn't saved. Closing it leaves a
// small "Save" beside "Change details".
function saveNudge() {
  const n = el("div", "save-nudge"), yes = el("button", "pill small", "Save"), no = el("button", "link", "×");
  no.setAttribute("aria-label", "Not now");
  yes.addEventListener("click", askSaveChart);
  no.addEventListener("click", () => { BIRTH.asked = true; renderBirth(); });
  n.append(el("span", "", "Save chart?"), yes, no);
  return n;
}

// ── Between the form and what's kept ────────────────────
function chartFromForm(F, { id, name }) {
  return { id, name, day: +F.day, month: +F.month, year: +F.year,
    hour: F.noTime ? null : +F.hour, minute: F.noTime ? null : +F.minute, noTime: F.noTime,
    place: { name: F.place.name, where: F.place.where, lat: F.place.lat, east: F.place.east, zone: F.place.zone },
    ahead: F.ahead, twice: F.twice, edited: Date.now() };
}
function formFromChart(c) {
  const two = (n) => n == null ? "" : String(n).padStart(2, "0");
  return { day: String(c.day), month: String(c.month), year: String(c.year), hour: two(c.hour), minute: two(c.minute),
    noTime: c.noTime, place: { ...c.place }, typed: c.place.name, ahead: c.ahead, twice: c.twice };
}

// Opens a saved chart. If this device can't work out its clocks, its form opens instead.
function openChart(c) {
  BIRTH.form = formFromChart(c);
  Object.assign(BIRTH, { id: c.id, editing: false, back: null, asked: false });
  if (birthMoment().problem) Object.assign(BIRTH, { chart: null, editing: true }); else workOutChart();
}

// The form for a saved chart (null: a new one), with a way back to what was open.
// It belongs to the Birth chart tab, so from Transits it goes there. A new chart
// already half filled in is carried on with.
function editChart(c) {
  const back = BIRTH.editing ? BIRTH.back : { ...BIRTH };
  const begun = !c && !BIRTH.id && !BIRTH.chart, from = $("transitBody").hidden ? null : "transits";
  Object.assign(BIRTH, { form: c ? formFromChart(c) : begun ? BIRTH.form : emptyBirth(), id: c ? c.id : null, chart: null, editing: true, back });
  drawCharts("birth");
  BIRTH.from = from;
}

// After charts were deleted, restored or cleared: what's open catches up.
// (The page draws itself again when it's next shown.)
function chartsChanged() {
  $("birthBody").replaceChildren();
  $("transitBody").replaceChildren();
  if (dreamsShown()) drawDreamSky();
  if (!BIRTH.id) { BIRTH.back = null; openMine(); return; }
  const c = findChart(BIRTH.id);
  if (c) { openChart(c); return; }
  Object.assign(BIRTH, { form: emptyBirth(), id: null, chart: null, editing: false, back: null });
  openMine();
}

// "My chart", if there is one and nothing else is open.
function openMine() {
  const { mine } = loadCharts();
  if (mine && !BIRTH.chart && !BIRTH.editing) openChart(findChart(mine));
  return !!mine;
}
