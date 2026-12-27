// Manage data: the page that backs up, restores and clears what's kept here,
// section by section. Tarot is your readings, card notes and themes; Astrology
// is your saved charts. Google Drive's side of it is in js/drive.js.

const SECTIONS = { tarot: "Tarot", astrology: "Astrology" };
const sectionNames = (list) => list.map((k) => SECTIONS[k]).join(" and ");

// ── When each section was last backed up ────────────────
const BACKUP_KEY = "tarot-backup-at";
const BACKUP_KEYS = { tarot: BACKUP_KEY, astrology: "bearcana-charts-backup-at" };
const backupAt = (section) => +readJSON(BACKUP_KEYS[section], 0) || 0;
function backedUp(sections) {
  sections.forEach((k) => { try { localStorage.setItem(BACKUP_KEYS[k], String(Date.now())); } catch {} });
  showBackupNudge();
  renderData();
}

// A quiet line on the history page when readings have piled up since Tarot's
// last backup. (Saved charts don't count.)
function backupDue() {
  const at = backupAt("tarot");
  const since = loadHistory().filter((r) => r.t > at).length;
  const days = at ? Math.floor((Date.now() - at) / 864e5) : null;
  if (since < 5 || (days != null && days < 14)) return null;
  return days == null ? "No backup yet" : `Last backup ${days} days ago`;
}
function showBackupNudge() {
  const due = backupDue();
  // It says so in gold, in place of "Saved on this device only".
  $("backupText").textContent = due || "Saved on this device only";
  $("backupText").classList.toggle("due", !!due);
}

// ── The page ────────────────────────────────────────────
function renderData() {
  const box = $("dataHere");
  box.replaceChildren();
  const n = clearCounts();
  const line = (section, what) => {
    const at = backupAt(section), row = el("div", "data-kept"), days = Math.floor((Date.now() - at) / 864e5);
    row.append(el("span", "data-name", SECTIONS[section]), el("span", "data-what", what),
      el("span", `data-when${section === "tarot" && backupDue() ? " due" : ""}`,
        !at ? "No backup yet" : `Last backup ${days < 1 ? "today" : days === 1 ? "yesterday" : `${days} days ago`}`));
    box.append(row);
  };
  line("tarot", `${plural(n.readings, "reading", "readings")}, ${plural(n.cotd, "card of the day", "cards of the day")}`);
  line("astrology", plural(n.charts, "saved chart", "saved charts"));
}

// What happened, in one line under the buttons.
function dataSay(text) { $("dataSay").textContent = text; }

function openData(from) {
  dataSay("");
  renderData();
  setUpDrive();
  $("data").scrollTop = 0;
  $("data").from = from;
  if (from) bloomFromButton($("data"), from); else slideIn($("data"));
}
$("dataBtn").addEventListener("click", () => openData($("dataBtn")));
$("backupLine").addEventListener("click", () => openData(null));
$("dataBack").addEventListener("click", async () => {
  if ($("data").from) { closeSheetInto($("data"), $("dataBtn")); return; }
  await slideOut($("data"));
  $("data").hidden = true;
});

// Asks which sections an action covers (all on to start with), then does it.
// go: called straight from the tap, with the chosen sections.
function askSections(title, text, yes, go) {
  const on = new Set(Object.keys(SECTIONS)), picks = el("div", "clear-picks");
  const box = askBox({ title, text, nodes: [picks], yes, no: "Cancel", onYes: () => { dataSay(""); go([...on]); } });
  Object.entries(SECTIONS).forEach(([k, name]) => {
    const c = el("button", "chip on", name);
    c.setAttribute("aria-pressed", "true");
    c.addEventListener("click", () => {
      if (on.has(k)) on.delete(k); else on.add(k);
      c.classList.toggle("on", on.has(k));
      c.setAttribute("aria-pressed", on.has(k));
      box.go.disabled = !on.size;
    });
    picks.append(c);
  });
}

// ── Saving to a file ────────────────────────────────────
// Tarot's part: readings, card notes and your own themes. This is also the
// whole of Tarot's file in Google Drive, so it keeps its first shape there.
function backupData() {
  return {
    app: "Bearcana",
    version: 1,
    exported: new Date().toISOString(),
    history: loadHistory(),
    notes: loadNotes(),
    themes: loadOwnThemes(),
  };
}
// The file for this device: the chosen sections only.
function fileData(sections) {
  const { charts, mine, mineAt } = loadCharts();
  return {
    ...(sections.includes("tarot") ? backupData() : { app: "Bearcana", exported: new Date().toISOString() }),
    version: 2,
    ...(sections.includes("astrology") ? { astrology: { charts, mine, mineAt } } : {}),
  };
}

async function exportBackup(sections) {
  const stamp = new Date().toISOString().slice(0, 10);
  const name = `bearcana-backup-${stamp}.json`;
  const file = new File([JSON.stringify(fileData(sections), null, 2)], name, { type: "application/json" });
  const done = () => { backedUp(sections); dataSay(`${sectionNames(sections)} saved to this device`); };

  // On a phone: the share sheet, so it can go to Files, iCloud Drive or email.
  if (!canHover && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: "Bearcana backup" });
      done();
      return;
    } catch (e) {
      if (e.name === "AbortError") return;
    }
  }
  // On a computer: an ordinary download.
  const url = URL.createObjectURL(file);
  const a = el("a");
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
  done();
}

// ── Restoring ───────────────────────────────────────────
// Which sections a backup holds.
function sectionsIn(data) {
  if (!data || typeof data !== "object") return [];
  const has = { tarot: Array.isArray(data.history) || isMap(data.notes) || Array.isArray(data.themes),
    astrology: Array.isArray(data.astrology?.charts) };
  return Object.keys(SECTIONS).filter((k) => has[k]);
}
const isMap = (v) => !!v && typeof v === "object" && !Array.isArray(v);

// Adds the chosen sections of a backup to what's here; nothing is lost.
// Returns what happened, in one line.
function importBackup(data, sections) {
  const inside = sectionsIn(data), want = sections.filter((k) => inside.includes(k)), missing = sections.filter((k) => !inside.includes(k));
  if (!inside.length) return "That doesn't look like a Bearcana backup.";
  if (!want.length) return `That backup has no ${sectionNames(missing)}.`;
  const added = [], changed = [], failed = [];
  const count = (list, n, one, many) => { if (n) list.push(plural(n, one, many)); };
  if (want.includes("tarot")) {
    const t = importTarot(data);
    if (!t) failed.push("tarot");
    else {
      count(added, t.readings, "reading", "readings");
      count(added, t.notes, "note", "notes");
      count(added, t.themes, "theme", "themes");
      count(changed, t.filled, "reading", "readings");
    }
  }
  if (want.includes("astrology")) {
    const a = mergeCharts(data.astrology);
    if (!a) failed.push("astrology");
    else {
      count(added, a.added, "chart", "charts");
      count(changed, a.updated, "chart", "charts");
      chartsChanged();
    }
  }
  renderData();
  if (!$("history").hidden) renderHistory();
  showBackupNudge();
  const and = (list) => list.length > 1 ? `${list.slice(0, -1).join(", ")} and ${list.at(-1)}` : list[0];
  const said = [];
  if (added.length) said.push(`Added ${and(added)}.`);
  if (changed.length) said.push(`Updated ${and(changed)}.`);
  if (failed.length) said.push(`Couldn't save ${sectionNames(failed)} on this device.`);
  if (!said.length) said.push("Everything in that backup is already here.");
  if (missing.length) said.push(`It has no ${sectionNames(missing)}.`);
  return said.join(" ");
}

// Readings, notes and themes. A note that differs from the one here is added
// below it. Null if the device has no room.
function importTarot(data) {
  const from = Array.isArray(data.history) ? data.history : [];
  const history = loadHistory();
  const ids = new Set(history.map((r) => r.id));
  let readings = 0, filled = 0;
  from.forEach((r) => {
    if (!r || !r.id || !Number.isFinite(r.t) || !Array.isArray(r.cards) || ids.has(r.id)) return;
    history.push(r);
    ids.add(r.id);
    readings++;
  });
  // A reading that's already here takes the backup's notes if it has none.
  from.forEach((r) => {
    const here = r && history.find((x) => x.id === r.id);
    if (!here) return;
    const empty = ["note", "lookback"].filter((k) => typeof r[k] === "string" && r[k].trim() && !here[k]);
    empty.forEach((k) => { here[k] = r[k]; });
    if (empty.length) filled++;
  });
  history.sort((a, b) => a.t - b.t);

  const notes = loadNotes();
  let added = 0;
  Object.entries(isMap(data.notes) ? data.notes : {}).forEach(([name, text]) => {
    if (typeof text !== "string" || !text.trim()) return;
    const here = notes[name] || "";
    if (here.includes(text)) return;
    notes[name] = here.trim() ? `${here}\n\n${text}` : text;
    added++;
  });

  if (!writeJSON(HISTORY_KEY, history) || !writeJSON(NOTES_KEY, notes)) return null;
  return { readings, filled, notes: added, themes: mergeOwnThemes(data.themes) };
}

let restoring = [];   // the sections chosen, while the file is being picked
$("exportBtn").addEventListener("click", () => askSections("Save to device", "What goes in the file?", "Save", exportBackup));
$("importBtn").addEventListener("click", () => askSections("Restore from a file", "What should come back? Nothing here is lost.", "Choose file",
  (sections) => { restoring = sections; $("importFile").click(); }));
$("importFile").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  e.target.value = "";
  if (!file) return;
  let data;
  try { data = JSON.parse(await file.text()); } catch { dataSay("That file couldn't be read."); return; }
  dataSay(importBackup(data, restoring));
});
$("driveBackupBtn").addEventListener("click", () => askSections("Save to Drive", "What should be saved?", "Save", driveBackup));
$("driveRestoreBtn").addEventListener("click", () => askSections("Restore from Drive", "What should come back? Nothing here is lost.", "Restore", driveRestore));

// ── Clearing ────────────────────────────────────────────
// A window to choose what goes, with a warning that it's gone for good.
// Nothing is chosen to start with. Card notes and your own themes stay.
const isCotd = (r) => r.spread === COTD_SPREAD;
const cotdDays = (h) => new Set(h.filter(isCotd).map((r) => new Date(r.t).toDateString())).size;
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
const CLEAR_KINDS = { readings: "Readings", cotd: "Cards of the day", charts: "Saved charts" };

function clearCounts() {
  const h = loadHistory();
  return { readings: h.filter((r) => !isCotd(r)).length, cotd: cotdDays(h), charts: loadCharts().charts.length };
}

function askClear() {
  const n = clearCounts(), kinds = new Set(), picks = el("div", "clear-picks");
  const warn = el("p", "clear-warn"), backup = el("p", "clear-backup");
  const names = { readings: plural(n.readings, "reading", "readings"), cotd: plural(n.cotd, "card of the day", "cards of the day"),
    charts: plural(n.charts, "saved chart", "saved charts") };
  const box = askBox({ title: "Clear", text: "Choose what to delete", nodes: [picks, warn, backup], yes: "Delete", no: "Keep", danger: true,
    onYes: () => clearData(kinds) });
  const update = () => {
    const going = Object.keys(CLEAR_KINDS).filter((k) => kinds.has(k)).map((k) => names[k]);
    box.go.disabled = !going.length;
    warn.textContent = going.length
      ? `This deletes ${going.length > 2 ? `${going[0]}, ${going[1]} and ${going[2]}` : going.join(" and ")} from this device for good` +
        `${kinds.has("readings") ? ", with the readings' notes" : ""}` +
        `${kinds.has("cotd") && todaysCard() ? ", including today's card" : ""}. It can't be undone.`
      : "Nothing chosen.";
    const due = (kinds.has("readings") || kinds.has("cotd")) && backupDue();
    backup.textContent = due ? `${due}: save a backup first to keep a copy.`
      : kinds.has("charts") && driveOn() ? "Saved files keep their copies. Google Drive lets go of the charts at your next save there."
      : "Your backups aren't touched.";
    backup.classList.toggle("due", !!due);
  };
  Object.entries(CLEAR_KINDS).forEach(([k, name]) => {
    const c = el("button", "chip", `${name} · ${n[k]}`);
    c.disabled = !n[k];
    c.setAttribute("aria-pressed", "false");
    c.addEventListener("click", () => {
      if (kinds.has(k)) kinds.delete(k); else kinds.add(k);
      c.classList.toggle("on", kinds.has(k));
      c.setAttribute("aria-pressed", kinds.has(k));
      update();
    });
    picks.append(c);
  });
  update();
}

function clearData(kinds) {
  let ok = true;
  if (kinds.has("readings") || kinds.has("cotd")) {
    ok = writeJSON(HISTORY_KEY, loadHistory().filter((r) => !kinds.has(isCotd(r) ? "cotd" : "readings")));
    if (ok && kinds.has("cotd")) {   // today's card goes too, so the home deck can be drawn again
      try { localStorage.removeItem("tarot-cotd"); } catch {}
      buildFloatDeck();
    }
  }
  if (kinds.has("charts")) {
    if (dropCharts(null)) chartsChanged(); else ok = false;
  }
  HIST.open.clear();
  HIST.days.clear();
  if (!$("history").hidden) renderHistory();
  showBackupNudge();
  renderData();
  dataSay(ok ? "Deleted" : "Couldn't clear everything on this device.");
}
$("clearDataBtn").addEventListener("click", askClear);

showBackupNudge();
setUpDrive();
