// Dream Roarnle, the dream journal: writing a dream, the calendar, and a
// finished dream with its three cards. Built on the reading summary's shapes.
// What's kept, and how, is in js/dream-store.js; dream symbols are in js/symbol-pages.js,
// a dream's sky in js/dream-sky.js and what comes back in js/dream-patterns.js.

// page: "write" (the unfinished dream), "dream" (a finished one), "edit" (changing one),
// "symbols" (the symbol browser), "symbol" (one symbol: its id is in symbol),
// "patterns" (what comes back) or "pattern" (one of those: { kind, key } in pattern).
// trail: the pages Back returns to, when symbols or patterns led from one to the next.
// find, group: what the symbol browser is showing. span: the time Patterns looks at.
// sky: the dream whose whole sky is listed (all) and the transit open there.
// draft: the unfinished dream. id: the finished one that's open. edit: the copy
// being changed; before: how it was. shown: how many earlier dreams are listed.
// dirty: typed, and not kept yet. work: the last save, so they go one after another.
const DR = { page: "write", draft: null, id: null, edit: null, before: null, shown: 5, dirty: false, timer: 0, work: Promise.resolve(true),
  symbol: null, pattern: null, trail: [], find: "", group: "All", span: "month", sky: { dream: null, all: false, open: null } };
const LEADS_ON = ["symbols", "symbol", "patterns", "pattern"];   // pages kept in the trail
const dreamsShown = () => !$("dreams").hidden;
const nowDream = () => DR.page === "edit" ? DR.edit : DR.page === "dream" ? DREAMS.dreams.get(DR.id) : DR.draft;
const blankDream = (date = dayKey()) => ({ id: newId(), date, title: "", words: "", finished: false, dayCard: dayCardOn(date), dreamCard: null,
  symbolsAdded: [], symbolsRemoved: [], created: Date.now(), edited: 0 });

// ── Names and days ──────────────────────────────────────
const firstWords = (s, n = 5) => { const w = s.trim().split(/\s+/); return w.slice(0, n).join(" ") + (w.length > n ? "…" : ""); };
const dreamName = (d) => d.title || firstWords(d.words);
const thisYear = (d) => d.getFullYear() === new Date().getFullYear();
function nightName(key) {
  const d = dayFrom(key);
  return key === dayKey() ? "Last night"
    : d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", ...(thisYear(d) ? {} : { year: "numeric" }) });
}
const nightShort = (key) => { const d = dayFrom(key); return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", ...(thisYear(d) ? {} : { year: "numeric" }) }); };
const newestDreams = (list) => list.sort((a, b) => a.date < b.date ? 1 : a.date > b.date ? -1 : b.created - a.created);
const dreamsOn = (key) => newestDreams([...DREAMS.dreams.values()].filter((d) => d.date === key));

// The night's Moon, at the midnight that starts the waking day: { name, sign, angle }.
// New and Full are the day it happens and the days either side.
const NIGHT_MOONS = new Map();
function nightMoon(key) {
  if (!NIGHT_MOONS.has(key)) {
    const at = dayFrom(key), angle = Astronomy.MoonPhase(at), near = (n) => new Date(at.getFullYear(), at.getMonth(), at.getDate() + n);
    const close = (target) => {
      if (Math.abs(((angle - target + 540) % 360) - 180) > 45) return false;
      const found = Astronomy.SearchMoonPhase(target, near(-1), 4);
      return !!found && found.date < near(2);
    };
    NIGHT_MOONS.set(key, { name: close(0) ? "New Moon" : close(180) ? "Full Moon" : angle < 180 ? "Waxing Moon" : "Waning Moon",
      sign: SIGNS[zodiacAt(eclipticLon("Moon", at)).sign], angle });
  }
  return NIGHT_MOONS.get(key);
}

// ── Keeping what's typed ────────────────────────────────
// Keeps a dream as it is now. One with no words isn't kept, and an unfinished
// one that's emptied goes. (While editing, the last words kept stay until there are new ones.)
function keepDream(d) {
  DR.work = DR.work.then(async () => {
    const empty = !d.words.trim();
    const ok = !empty ? await changeDreams({ put: { dreams: [d] } })
      : d.finished || !DREAMS.dreams.has(d.id) || await changeDreams({ drop: [d.id] });
    if (ok) forgetTyping(d);
    const say = $("dreamBody").querySelector(".dream-trouble");
    if (say) say.textContent = ok ? "" : "This couldn't be kept on your device. Copy your words before you close the app.";
    return ok;
  });
  return DR.work;
}
function dreamTyped(d) {
  d.edited = Date.now();
  DR.dirty = true;
  clearTimeout(DR.timer);
  DR.timer = setTimeout(flushDream, 500);
}
// Keeps anything typed since the last save. leaving: the page is going away, so
// a copy goes where it's kept at once.
async function flushDream(leaving) {
  clearTimeout(DR.timer);
  if (!DR.dirty) return DR.work;
  const d = DR.page === "edit" ? DR.edit : DR.draft;
  DR.dirty = false;
  if (leaving === true && d.words.trim()) leaveTyping(d);
  const ok = await keepDream(d);
  if (!ok) DR.dirty = true;
  return ok;
}
// Saved as a finished dream; false if it couldn't be (then it's as it was).
async function finishDream(d) {
  clearTimeout(DR.timer);
  const was = d.finished;
  Object.assign(d, { finished: true, edited: Date.now() });
  DR.dirty = false;
  if (await keepDream(d)) return true;
  Object.assign(d, { finished: was });
  DR.dirty = true;
  return false;
}
document.addEventListener("visibilitychange", () => {
  if (document.hidden) { flushDream(true); return; }
  // Back the next morning with nothing typed: the page is for the new night.
  if (dreamsShown() && DR.page === "write" && DR.draft?.fresh && DR.draft.fresh !== dayKey() && !DR.draft.words.trim()) { DR.draft = freshDream(); renderDreams(); }
});
addEventListener("pagehide", () => flushDream(true));

// Changes a dream's cards, name or date, wherever it is open.
async function alterDream(d, changes) {
  if (DR.page === "dream") {
    if (!await changeDreams({ put: { dreams: [{ ...d, ...changes, edited: Date.now() }] } })) toast("Couldn't save on this device");
    renderDreamSide();
    return;
  }
  Object.assign(d, changes, { edited: Date.now() });
  if (d.words.trim()) keepDream(d);
  renderDreamSide();
}

// ── Moving about ────────────────────────────────────────
// A blank page for last night. (fresh: the day it was made for, by itself.)
const freshDream = () => Object.defineProperty(blankDream(), "fresh", { value: dayKey() });

function goDream(page, more = {}) {
  if (page === "write") DR.trail = [];
  else if (LEADS_ON.includes(page) || LEADS_ON.includes(DR.page)) DR.trail.push({ page: DR.page, id: DR.id, symbol: DR.symbol, pattern: DR.pattern, top: $("dreams").scrollTop });
  if (page === "dream") DR.sky.dream = null;   // its sky starts closed again (Back leaves it as it was)
  Object.assign(DR, { page }, more);
  $("dreamBody").style.minHeight = "";
  renderDreams();
  $("dreams").scrollTop = 0;
}
async function openDream(id) {
  await flushDream();
  const d = DREAMS.dreams.get(id);
  if (!d) return;
  if (d.finished) goDream("dream", { id }); else goDream("write", { draft: structuredClone(d) });
}
async function writeOn(date) {
  await flushDream();
  goDream("write", { draft: date === dayKey() ? freshDream() : blankDream(date) });
}

// Its sky, like Astrology's.
const dreamSkyShown = () => !$("dreams").hidden && !$("dreams").classList.contains("closing") && !document.hidden;
const dreamField = makeStarfield($("dreamStars"), dreamSkyShown, galaxySky.make("mist"));
addEventListener("resize", () => { if (dreamSkyShown()) { dreamField.size(); if (calm) dreamField.draw(0); else if (writingDream()) dreamField.draw(skyTime()); } });
document.addEventListener("visibilitychange", () => dreamField.start());

// The unfinished dream, brought out to go on with: here, and in the box on the home page (js/home-three.js).
async function bringDraft() {
  await flushDream();
  if (!await loadDreams()) return;
  await fillDayCards();
  if (!DR.draft?.words.trim()) {
    const left = [...DREAMS.dreams.values()].filter((d) => !d.finished).sort((a, b) => b.edited - a.edited)[0];
    DR.draft = left ? structuredClone(left) : freshDream();
  } else dreamsCatchUp();
}
async function openDreams() {
  $("dreamBody").replaceChildren();
  bloomFromButton($("dreams"), $("dreamsBtn"));
  dreamField.size();
  dreamField.start();
  await bringDraft();
  goDream("write", { shown: 5 });
}

async function keepEdit() {
  await flushDream();
  // Emptied, then left: the words it had come back.
  if (!DR.edit.words.trim()) await changeDreams({ put: { dreams: [{ ...DR.edit, words: DR.before, edited: Date.now() }] } });
}
// Straight home (js/page-nav.js): whatever was being written is kept.
async function leaveDreams() {
  document.activeElement?.blur();
  if (DR.page === "edit") await keepEdit(); else await flushDream();
  Object.assign(DR, { page: "write", trail: [] });
}
async function dreamsBack() {
  if (DR.page === "write") {
    document.activeElement?.blur();
    flushDream();
    closeSheetInto($("dreams"), $("dreamsBtn"));
    return;
  }
  if (DR.page === "edit") {
    const { id } = DR.edit;
    await keepEdit();
    goDream("dream", { id });
    return;
  }
  const back = DR.trail.pop();
  if (!back) { goDream("write"); return; }
  Object.assign(DR, { page: back.page, id: back.id, symbol: back.symbol, pattern: back.pattern });
  // (Kept as tall as it was, for the parts that fill in a moment later.)
  $("dreamBody").style.minHeight = `${back.top + $("dreams").clientHeight}px`;
  renderDreams();
  $("dreams").scrollTop = back.top;
}
$("dreamsBack").addEventListener("click", dreamsBack);
$("dreamsEdit").addEventListener("click", () => {
  const edit = structuredClone(DREAMS.dreams.get(DR.id));
  goDream("edit", { edit, before: edit.words });
});

// The unfinished dream, brought in step with what's kept (after a restore, say).
function dreamsCatchUp() {
  if (!DR.draft?.words.trim()) return;
  const kept = DREAMS.dreams.get(DR.draft.id);
  if (!kept || kept.finished) DR.draft = freshDream();
  else if (kept.edited > DR.draft.edited || (kept.dayCard && !DR.draft.dayCard)) DR.draft = structuredClone(kept);
}
// After a restore or a clearing: what's open catches up.
function dreamsChanged() {
  if (!DR.draft) return;
  dreamsCatchUp();
  DR.trail = [];
  if (!LEADS_ON.includes(DR.page) && DR.page !== "write" && !DREAMS.dreams.has(DR.page === "edit" ? DR.edit.id : DR.id)) DR.page = "write";
  else if (DR.page === "edit") Object.assign(DR, { page: "dream", id: DR.edit.id });
  if (dreamsShown()) renderDreams();
}
// The card of the day was just revealed: today's dreams take it.
async function dreamsTakeDayCard() {
  await fillDayCards();
  if (DR.draft && !DR.draft.dayCard) DR.draft.dayCard = dayCardOn(DR.draft.date);
}

// ── The page ────────────────────────────────────────────
// The same page again after a change, without moving it.
function redrawDreams() {
  const top = $("dreams").scrollTop;
  renderDreams();
  $("dreams").scrollTop = top;
}
function renderDreams() {
  const box = $("dreamBody"), d = nowDream();
  $("dreamsEdit").hidden = DR.page !== "dream";
  $("dreamsSpace").hidden = DR.page === "dream";
  box.replaceChildren();
  if (!DREAMS.ready) {
    box.append(el("p", "empty-note dream-none", "Dreams can't be kept on this device right now, so nothing written here would be saved. Close the app and open it again."));
    return;
  }
  if (DR.page === "symbol" && !dreamSymbol(DR.symbol)) DR.page = "symbols";   // deleted meanwhile
  if (DR.page === "symbols") { renderSymbols(); return; }
  if (DR.page === "symbol") { renderSymbol(); return; }
  if (DR.page === "pattern" && !patternDreams().length) DR.page = "patterns";   // its dreams went meanwhile
  if (DR.page === "patterns") { renderDreamPatterns(); return; }
  if (DR.page === "pattern") { renderPattern(); return; }
  showDreamNudge();
  const body = el("div", "details-body two-col summary-page dream-page"), main = el("div", "col-main"), first = el("div", "sum-col");
  body.append(el("div", "col-side"), main);
  main.append(first);
  box.append(body);
  renderDreamSide();
  if (DR.page === "dream") {
    const words = el("p", "summary-overview dream-words"), second = el("div", "sum-col");
    watchWords(words);
    body.classList.add("dream-read");
    first.append(dreamPart("The dream", words));
    second.append(el("section", "summary-part dream-symbols"), el("section", "summary-part dream-sky"), dreamFoot(d));
    main.append(second);
    drawDreamSymbols();
    drawDreamSky();
    return;
  }

  const input = el("textarea", "dream-in"), save = el("button", "lens-btn dream-save", "Save dream"), trouble = el("p", "own-status dream-trouble");
  Object.assign(input, { value: d.words, placeholder: "What did you dream?" });
  input.setAttribute("aria-label", "What did you dream?");
  trouble.setAttribute("role", "alert");
  save.disabled = !d.words.trim();
  const grow = () => { if (GROWS) return; input.style.height = "auto"; input.style.height = `${input.scrollHeight}px`; };
  input.addEventListener("input", () => {
    d.words = input.value;
    save.disabled = !d.words.trim();
    grow();
    dreamTyped(d);
  });
  save.addEventListener("click", async () => {
    if (!d.words.trim()) return;
    save.disabled = true;
    if (!await finishDream(d)) { save.disabled = false; return; }
    document.activeElement?.blur();
    if (DR.page === "write") DR.draft = freshDream();
    goDream("dream", { id: d.id });
  });
  first.append(dreamPart("The dream", input, save, trouble));
  grow();
  if (DR.page === "write") {
    const links = el("div", "dream-links"), symbols = el("button", "link gold", "Symbols"), patterns = el("button", "link gold", "Patterns");
    symbols.addEventListener("click", openSymbols);
    patterns.addEventListener("click", openDreamPatterns);
    links.append(symbols, patterns);
    first.append(links);
    const rest = newestDreams([...DREAMS.dreams.values()].filter((x) => x.id !== d.id));
    if (rest.length) { const second = el("div", "sum-col"); second.append(earlierDreams(rest)); main.append(second); }
  }
  if (canHover) input.focus({ preventScroll: true });
}
const GROWS = CSS.supports("field-sizing", "content");   // the box grows with its words by itself

function dreamPart(title, ...nodes) {
  const part = el("section", "summary-part");
  part.append(el("p", "asks-title", title), ...nodes);
  return part;
}

// The night (or the dream's name and its night), and the three cards.
function renderDreamSide() {
  const side = $("dreamBody").querySelector(".col-side"), d = nowDream();
  if (!side || !d) return;
  skyHome();
  const head = el("h2", "summary-title"), date = el("button", DR.page === "dream" ? "dream-date small" : "dream-date", nightName(d.date));
  date.setAttribute("aria-label", `${nightName(d.date)}. Tap to open the calendar`);
  date.addEventListener("click", openCalendar);
  if (DR.page === "dream") {
    const name = el("button", "reading-title summary-name");
    name.append(el("span", "reading-title-text", dreamName(d)), el("span", "rename-mark", "✎"));
    name.setAttribute("aria-label", `${dreamName(d)}. Tap to rename`);
    name.addEventListener("click", () => renameInPlace(name, d.title, (title) => alterDream(DREAMS.dreams.get(d.id), { title }), [], { label: "Name this dream", empty: true }));
    head.append(name);
    side.replaceChildren(head, date);
  } else {
    head.append(date);
    side.replaceChildren(head);
  }

  const row = el("div", "summary-cards");
  const plate = (label, pic, name, word, act) => {
    const b = el(act ? "button" : "div", "related-card"), p = el("div", "related-pic");
    p.append(pic);
    b.append(el("span", "related-label", label), p, el("span", "related-name", name), el("span", "summary-kw", word || "\u00a0"));
    if (act) b.addEventListener("click", act);
    row.append(b);
    return p;
  };
  const cardPlate = (label, { name, rev }, act) => {
    const card = CARDS.find((c) => c.name === name), face = cardFace(card, true, rev);
    face.style.height = "100%";
    plate(label, face, name, rev ? "reversed" : filled(keywordsFor(card, false))[0], () => act(card, rev));
  };
  if (d.dayCard) cardPlate("The day", d.dayCard, (card, rev) => openDetails([detailsItem(card, rev, "Card of the day")]));
  const moon = nightMoon(d.date);
  plate("The night", moonPic(moon.angle), moon.name, `in ${moon.sign}`).classList.add("night");
  if (d.dreamCard) cardPlate("The dream", d.dreamCard, (card, rev) => askDreamCard(card, rev));
  else plate("The dream", el("span", "", "Draw"), "Dream card", "", () => askWhichCard("A card for this dream", "Cancel")).classList.add("slot");
  row.style.setProperty("--cols", row.children.length);
  side.append(row);
  // On a computer the calendar stands under the cards, for going from night to night.
  if (CAL_ROOM.matches && DR.page !== "edit") side.append(nightCalendar({ close() {} }));
  fitDream();
}

function dreamLine(d) {
  const li = el("li", "card-entry"), body = el("div", "entry-body");
  body.append(el("span", "entry-lead", dreamName(d)));
  if (!d.finished) body.append(el("span", "dream-bit", "Not finished"));
  else if (d.title) body.append(el("span", "dream-bit", firstWords(d.words, 14)));
  li.append(el("strong", "", nightShort(d.date)), body);
  li.setAttribute("role", "button");
  li.tabIndex = 0;
  li.addEventListener("click", () => openDream(d.id));
  li.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openDream(d.id); } });
  return li;
}

// Earlier dreams (or a symbol's): five, then more at each tap. keep.shown: how many are listed.
function earlierDreams(rest, title = "Earlier dreams", keep = DR) {
  const list = el("ul"), part = dreamPart(title, list), more = el("button", "link small gold list-more");
  const fill = () => {
    list.append(...rest.slice(list.children.length, keep.shown).map(dreamLine));
    const left = rest.length - list.children.length;
    more.textContent = `${left} more ▾`;
    if (left) part.append(more); else more.remove();
  };
  more.addEventListener("click", () => { keep.shown += 30; fill(); });
  fill();
  return part;
}

function dreamFoot(d) {
  const foot = el("div", "dream-foot"), again = el("button", "link gold", "Another dream this night"), gone = el("button", "link", "Delete this dream");
  again.addEventListener("click", () => writeOn(DREAMS.dreams.get(d.id).date));
  gone.addEventListener("click", () => askBox({ title: "Delete this dream?", text: "This can't be undone.", yes: "Delete", no: "Keep", danger: true, onYes: async () => {
    if (await changeDreams({ put: { meanings: nightsLeft([d.id]) }, drop: [d.id] })) goDream("write"); else toast("Couldn't delete on this device");
  } }));
  foot.append(again, gone);
  return foot;
}

// On a computer a saved dream fits the window (wide.css, at the end): letters as large as
// there's room for, the picture over them in what's left, and the symbols' column a little
// smaller if it must be. Called when a part is drawn, not when something in it is opened.
const FITS = matchMedia("(min-width: 1100px) and (min-height: 560px)");
// (in a short window the sky stands under the night's cards, in the calendar's place)
function skyHome() {
  const foot = $("dreamBody").querySelector(".dream-read .dream-foot"), sky = $("dreamBody").querySelector(".col-side > .dream-sky");
  if (sky && foot) { sky.style.zoom = ""; foot.before(sky); }
}
function fitDream() {
  const page = $("dreamBody").querySelector(".dream-read"), words = page?.querySelector(".dream-words");
  if (!words || !page.clientHeight) return;
  const side = page.querySelector(".col-side"), [dream, more] = page.querySelectorAll(".sum-col"), over = (box) => box.scrollHeight > box.clientHeight + 1;
  skyHome();
  page.classList.remove("no-cal");
  more.style.zoom = "";
  ["--letters", "--stage"].forEach((v) => words.style.removeProperty(v));
  if (FITS.matches) {
    const css = getComputedStyle(page), room = page.clientHeight - parseFloat(css.paddingTop) - parseFloat(css.paddingBottom);
    const set = (letters, stage) => { words.style.setProperty("--letters", `${letters}rem`); words.style.setProperty("--stage", `${Math.floor(stage)}px`); };
    page.classList.toggle("no-cal", over(side));
    const shrink = (box, part, least) => { for (let z = 0.96; over(box) && z > least; z -= 0.04) part.style.zoom = z; };
    shrink(more, more, 0.87);
    const sky = more.querySelector(".dream-sky");
    if (over(more) && sky && !side.querySelector(".moving")) {
      more.style.zoom = "";
      page.classList.add("no-cal");
      side.append(sky);
      shrink(side, sky, 0.79);
      shrink(more, more, 0.79);
    }
    const least = Math.min(260, room * 0.38);
    let letters = innerWidth >= 1800 ? 1.6 : 1.4, stage = least;
    set(letters, stage);
    while (over(dream) && letters > 1.01) set(letters = Math.round(letters * 100 - 5) / 100, stage);
    while (over(dream) && stage > 130) set(letters, stage -= 15);
    const spare = room - dream.firstElementChild.offsetHeight;
    if (spare > 0) set(letters, Math.min(stage + spare - 2, words.clientWidth * 0.8 + 46));
  }
  tideWords(words);
}
addEventListener("resize", () => { if (dreamsShown()) fitDream(); });
document.fonts?.ready.then(() => { if (dreamsShown()) fitDream(); });

// The reminder to back up, when it's due.
function showDreamNudge() {
  $("dreamBody").querySelector(".backup-line")?.remove();
  const due = backupDue();
  if (!due) return;
  const b = el("button", "history-note backup-line");
  b.append(el("span", "gold", due), " · ", el("span", "gold", "Manage data"));
  b.addEventListener("click", async () => { await flushDream(); openData(null); });
  $("dreamBody").prepend(b);
}

// ── The dream card ──────────────────────────────────────
const midName = (name) => name.replace(/^The /, "the ");
// A small window with a few things to choose from, one a line.
function askChoice(title, no, choices) {
  const list = el("div", "chart-list"), box = askBox({ title, nodes: [list], no });
  choices.forEach(([text, act]) => {
    const b = el("button", "chart-pick", text);
    b.type = "button";
    b.addEventListener("click", () => { box.close(); act(); });
    list.append(b);
  });
  return box;
}
function askWhichCard(title, no) {
  const take = (card, rev) => { const d = nowDream(); if (d) alterDream(d, { dreamCard: { name: card.name, rev } }); };
  askChoice(title, no, [
    ["Draw one", async () => {
      const deck = activeDeck().filter((c) => c.name !== nowDream().dreamCard?.name), card = deck[rand(deck.length)];
      await preload(card);
      take(card, SET.reversals && rand(2) === 1);
    }],
    ["Choose one", () => chooseAnyCard("Dream card", take)],
  ]);
}
function askDreamCard(card, rev) {
  askChoice(rev ? `${card.name}, reversed` : card.name, "Close", [
    ["Read the card", () => openDetails([detailsItem(card, rev, "Dream card")])],
    ["Replace it", () => askWhichCard(`Replace ${midName(card.name)}?`, "Keep")],
    ["Remove it", () => alterDream(nowDream(), { dreamCard: null })],
  ]);
}

// ── The calendar ────────────────────────────────────────
// A plain month: a gold dot under nights with a dream, a thin circle on the
// night that's open. Picking one opens its dream (or an empty page), or moves the
// dream there if there are words typed or it's being edited. On a wide screen it
// takes the place of the cards (tap the date again to close); on a phone it
// comes up from the bottom.
// Where there's room for the one that always stands there (nightCalendar in
// renderDreamSide), that one only goes from night to night: what's being written is
// kept, and only the calendar opened from the date moves it.
const CAL_ROOM = matchMedia("(min-width: 900px) and (min-height: 700px)");
CAL_ROOM.addEventListener("change", () => { if (dreamsShown()) renderDreamSide(); });
function openCalendar() {
  const side = $("dreamBody").querySelector(".col-side");
  if (side.querySelector(".dream-cal.moving")) { renderDreamSide(); return; }
  const wide = matchMedia("(min-width: 900px)").matches, box = { close: renderDreamSide }, cal = nightCalendar(box, true);
  if (wide) {
    side.querySelector(".dream-cal")?.remove();
    side.querySelector(".summary-cards").replaceWith(cal);
    return;
  }
  Object.assign(box, askBox({ title: "Which night?", nodes: [cal], no: "Close" }));
  cal.closest(".ask-over").classList.add("from-bottom");
}
// box.close: puts the calendar away. moving: a night picked takes the words typed with it.
function nightCalendar(box, moving = false) {
  const now = nowDream(), has = new Set([...DREAMS.dreams.values()].map((d) => d.date));
  const cal = el("div", `dream-cal${moving ? " moving" : ""}`);
  if (now.words.trim()) has.add(now.date);
  let month = dayFrom(now.date);
  month.setDate(1);
  const button = (cls, text, label, act) => {
    const b = el("button", cls, text);
    b.type = "button";
    b.setAttribute("aria-label", label);
    b.addEventListener("click", act);
    return b;
  };
  const draw = () => {
    const y = month.getFullYear(), m = month.getMonth(), today = dayKey(), head = el("div", "dream-cal-head"), grid = el("div", "dream-cal-grid");
    const turn = (n) => () => { month = new Date(y, m + n, 1); draw(); };
    const next = button("link", "›", "Next month", turn(1));
    next.disabled = dayKey(new Date(y, m + 1, 1)) > today;
    head.append(button("link", "‹", "Month before", turn(-1)), el("span", "", month.toLocaleDateString("en-GB", { month: "long", year: "numeric" })), next);
    [..."MTWTFSS"].forEach((x) => grid.append(el("i", "", x)));
    for (let i = (month.getDay() + 6) % 7; i > 0; i--) grid.append(el("span"));
    for (let i = 1, n = new Date(y, m + 1, 0).getDate(); i <= n; i++) {
      const key = dayKey(new Date(y, m, i)), said = dayFrom(key).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
      const b = button(`${has.has(key) ? "has" : ""}${key === now.date ? " on" : ""}`, i, `${said}${has.has(key) ? ", has a dream" : ""}`, () => pick(key));
      b.disabled = key > today;
      grid.append(b);
    }
    cal.replaceChildren(head, grid);
  };
  const pick = (key) => {
    if (moving && (DR.page === "edit" || (DR.page === "write" && DR.draft.words.trim()))) {
      box.close();
      if (key !== now.date) alterDream(now, { date: key, dayCard: dayCardOn(key) });
      return;
    }
    if (!moving && DR.page === "write" && key === now.date) return;   // (already here)
    const there = dreamsOn(key);
    if (there.length > 1) {   // several that night: which one?
      const list = el("div", "chart-list");
      there.forEach((d) => list.append(button("chart-pick", dreamName(d), dreamName(d), () => { box.close(); openDream(d.id); })));
      if (!moving) list.append(button("chart-pick chart-new", "‹ Back to the month", "Back to the month", draw));
      cal.replaceChildren(el("p", "clear-ask", nightName(key)), list);
      return;
    }
    box.close();
    if (there.length) openDream(there[0].id); else writeOn(key);
  };
  draw();
  return cal;
}

// Read in quietly once the app has settled, so the page and the backup reminder know at once.
addEventListener("load", () => setTimeout(async () => { if (await loadDreams()) showBackupNudge(); }, 2500));
