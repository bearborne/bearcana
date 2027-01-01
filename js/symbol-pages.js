// Dream symbols on the page: the gold words and the list on a finished dream, the
// window for one symbol, and the symbol browser. Finding them is js/find-symbols.js,
// the list itself dream-symbols.js. The rest of Dream Roarnle is js/dreams.js.

const inDreams = (n) => `In ${plural(n, "dream", "dreams")}`;
const symbolNote = (s) => s.keynote || "your own symbol";
const NOT_KEPT = "This couldn't be kept on your device. Copy your words before you close this.";

// ── Your meanings ───────────────────────────────────────
// Newest first, each with the night of the dream it came from (which may have
// moved since) or, for one written in the symbol browser, the day it was written.
const meaningsOf = (id) => [...DREAMS.meanings.values()].filter((m) => m.symbol === id).sort((a, b) => b.created - a.created);
const meaningDay = (m) => DREAMS.dreams.get(m.dream)?.date || m.dreamDate || dayKey(new Date(m.created));
const latestSaying = (s) => meaningsOf(s.id)[0]?.text || s.jungian || "Your own symbol";

// Dreams about to be deleted leave their nights with the meanings they gave.
const nightsLeft = (ids) => [...DREAMS.meanings.values()].filter((m) => ids.includes(m.dream) && DREAMS.dreams.get(m.dream)?.date !== m.dreamDate && DREAMS.dreams.has(m.dream))
  .map((m) => ({ ...m, dreamDate: DREAMS.dreams.get(m.dream).date, edited: Date.now() }));

// One line on the hairline. act: what a tap does, if anything.
function symbolLine(name, text, act, label) {
  const li = el("li", "card-entry"), body = el("div", "entry-body");
  body.append(el("span", "symbol-says", text));
  li.append(el("strong", "", name), body);
  if (!act) return li;
  li.classList.add("taps");
  li.setAttribute("role", "button");
  li.setAttribute("aria-label", label || `${name}. ${text}`);
  li.tabIndex = 0;
  li.addEventListener("click", act);
  li.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); act(); } });
  return li;
}
function listPart(title, lines) {
  const ul = el("ul");
  ul.append(...lines);
  return dreamPart(title, ul);
}
// Your meanings, then what the app says. changed: called when one is edited or deleted.
function sayingParts(s, changed) {
  const mine = meaningsOf(s.id), parts = [];
  if (mine.length) parts.push(listPart(mine.length > 1 ? "Your meanings" : "Your meaning",
    mine.map((m) => symbolLine(nightShort(meaningDay(m)), m.text, () => editMeaning(s, m, changed), `${nightShort(meaningDay(m))}. ${m.text}. Tap to change`))));
  const said = [["Jungian", s.jungian]].filter(([, x]) => x);   // (psyche and tradition stay in dream-symbols.js, not shown)
  if (said.length) parts.push(listPart("Meaning", said.map(([k, x]) => symbolLine(k, x))));
  return parts;
}

function editMeaning(s, m, changed) {
  const input = meaningInput("What does it mean to you?", m.text), say = el("p", "own-status"), gone = el("button", "link", "Delete this meaning");
  gone.type = "button";
  const box = askBox({ title: s.name, text: nightName(meaningDay(m)), nodes: [input, say, gone], yes: "Save", no: "Cancel", focus: canHover ? input : null, onYes: () => {
    changeDreams({ put: { meanings: [{ ...m, text: input.value.trim(), edited: Date.now() }] } })
      .then((ok) => { if (ok) { box.close(); changed(); } else say.textContent = NOT_KEPT; });
    return false;
  } });
  input.addEventListener("input", () => { box.go.disabled = !input.value.trim(); });
  gone.addEventListener("click", () => askBox({ title: "Delete this meaning?", text: "This can't be undone.", yes: "Delete", no: "Keep", danger: true, onYes: async () => {
    if (await changeDreams({ drop: [m.id] })) { box.close(); changed(); } else toast("Couldn't delete on this device");
  } }));
}
function meaningInput(ask, text = "") {
  const input = el("textarea", "own-input symbol-in");
  Object.assign(input, { value: text, placeholder: ask, rows: 2 });
  input.setAttribute("aria-label", ask);
  return input;
}

// ── On a finished dream ─────────────────────────────────
// The words again, with their symbols in gold and every other word one that can be
// held; then its symbols (symbolsAtAGlance).
function drawDreamSymbols() {
  const d = DREAMS.dreams.get(DR.id), words = $("dreamBody").querySelector(".dream-words"), part = $("dreamBody").querySelector(".dream-symbols");
  if (!d || !words || !part) return;
  const { found, ids } = symbolsIn(d), out = [], plain = wordsOf(d.words);
  let at = 0, next = 0;
  const upTo = (i) => { if (i > at) out.push(d.words.slice(at, i)); at = i; };
  plain.forEach((w, i) => {
    if (w.at < at) return;   // inside the gold phrase just laid
    const gold = found[next]?.at === w.at ? found[next++] : null, end = gold ? gold.end : w.end;
    upTo(w.at);
    const span = el("span", gold ? "dream-gold" : "dream-word", d.words.slice(w.at, end));
    if (gold) {
      span.dataset.symbol = gold.id;
      span.setAttribute("role", "button");
      span.tabIndex = 0;
    } else span.dataset.word = i;
    out.push(span);
    at = end;
  });
  upTo(d.words.length);
  words.replaceChildren(...out);
  dreamPlay.start(words);   // (js/dream-pics.js)
  tideWords(words);

  const add = el("button", "link small gold list-more symbol-add", "Add a symbol +");
  add.addEventListener("click", () => askAddSymbol(DR.id));
  part.replaceChildren(el("p", "asks-title", "Symbols"));
  if (ids.length) {
    part.append(...symbolsAtAGlance(ids.map(dreamSymbol), d.id, part));
  }
  part.append(add);
  if (!DREAMS.symbols.size) part.append(el("p", "symbol-hint", "Press and hold any word to make it a symbol."));
  fitDream();   // (js/dreams.js)
  readDreams();   // ready for the next tap
}

// Three symbols with your latest meaning or the Jungian one, the striking ones first, and
// the rest by name alone: a tap on a name tells its meaning under them. A tap on a meaning
// opens the symbol. (Picked from labs/symbols-list-mockups-round2.html, 2. The name last
// tapped is kept on part, so it's still told after a change.)
function symbolsAtAGlance(all, dream, part) {
  const telling = (s) => {
    const b = el("button", "symbol-tell");
    b.append(el("strong", "", s.name), el("span", "symbol-says", latestSaying(s)));
    b.addEventListener("click", () => openSymbolBox({ id: s.id, dream }));
    return b;
  };
  const three = el("div", "symbol-three"), rest = all.slice(3);
  three.append(...all.slice(0, 3).map(telling));
  if (!rest.length) return [three];
  const names = el("div", "symbol-names"), told = el("div", "symbol-told");
  told.setAttribute("aria-live", "polite");
  const tell = (s, move) => {
    part.dataset.told = s ? s.id : "";
    [...names.children].forEach((b, i) => b.setAttribute("aria-pressed", String(rest[i] === s)));
    told.replaceChildren(...(s ? [telling(s)] : []));
    if (s && move && !calm) told.firstChild.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: "ease-out" });
  };
  names.append(...rest.map((s) => {
    const b = el("button", "", s.name);
    b.addEventListener("click", () => tell(part.dataset.told === s.id ? null : s, true));
    return b;
  }));
  tell(rest.find((s) => s.id === part.dataset.told));
  return [three, names, told];
}

// Where each gold word stands in the wave of light that rolls through the dream
// (.dream-gold in style.css): later to the right, and a little later on each line.
function tideWords(p) {
  const wave = p.clientWidth * 1.8, tall = parseFloat(getComputedStyle(p).lineHeight) || 30;
  if (!wave) return;
  const golds = [...p.querySelectorAll(".dream-gold")], at = golds.map((g) => g.offsetLeft + g.offsetTop / tall * wave * 0.16);   // (all measured before any is changed)
  p.style.setProperty("--wave", `${wave}px`);
  golds.forEach((g, i) => g.style.setProperty("--at", `${Math.round(at[i])}px`));
  dreamPlay.place(p);
}

// Changes the dreamer's own fixes to a dream's symbols.
const withSymbol = (d, id) => ({ ...d, symbolsAdded: [...new Set([...d.symbolsAdded, id])], symbolsRemoved: d.symbolsRemoved.filter((x) => x !== id), edited: Date.now() });
const withoutSymbol = (d, id) => ({ ...d, symbolsAdded: d.symbolsAdded.filter((x) => x !== id), symbolsRemoved: [...new Set([...d.symbolsRemoved, id])], edited: Date.now() });

// Pressing and holding a word, as tried on the phone (labs/phone-test.html). A
// finger that slips, or scrolls the page, lets go.
const HOLD = { ms: 450, slip: 10, press: null, held: false };
function letGo() {
  if (!HOLD.press) return;
  clearTimeout(HOLD.press.timer);
  HOLD.press.word.classList.remove("held");
  HOLD.press = null;
}
function openWord(word) {
  if (word.dataset.symbol) openSymbolBox({ id: word.dataset.symbol, dream: DR.id });
  else openSymbolBox({ dream: DR.id, from: +word.dataset.word });
}
function watchWords(p) {
  new ResizeObserver(() => tideWords(p)).observe(p);
  p.addEventListener("pointerdown", (e) => {
    letGo();
    HOLD.held = false;
    const word = e.target.closest(".dream-word, .dream-gold");
    if (!word || !e.isPrimary || e.button) return;
    word.classList.add("held");
    HOLD.press = { word, x: e.clientX, y: e.clientY, timer: setTimeout(() => { letGo(); HOLD.held = true; openWord(word); }, HOLD.ms) };
  });
  p.addEventListener("click", (e) => {
    const word = e.target.closest(".dream-gold");
    if (word && !HOLD.held) openWord(word);
  });
  p.addEventListener("keydown", (e) => {
    if (e.target.dataset.symbol && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); openWord(e.target); }
  });
  p.addEventListener("contextmenu", (e) => e.preventDefault());
  // Once a hold has opened the window, the rest of that touch is ours, not the phone's.
  ["touchmove", "touchend"].forEach((t) => p.addEventListener(t, (e) => { if (HOLD.held && e.cancelable) e.preventDefault(); }, { passive: false }));
}
addEventListener("pointermove", (e) => { if (HOLD.press && Math.hypot(e.clientX - HOLD.press.x, e.clientY - HOLD.press.y) > HOLD.slip) letGo(); });
["pointerup", "pointercancel"].forEach((t) => addEventListener(t, () => {
  letGo();
  if (HOLD.held) setTimeout(() => { HOLD.held = false; }, 300);   // after the click this touch may still make
}));
// Should the phone select text on the page all the same, it's let go of at once.
document.addEventListener("selectionchange", () => {
  if (!dreamsShown() || DR.page !== "dream" || document.activeElement?.matches("input, textarea")) return;
  const s = getSelection();
  if (s && !s.isCollapsed) s.removeAllRanges();
});

// ── The window for one symbol ───────────────────────────
// For a symbol in a dream (id), or a word held in it (from: which word; + buttons
// add its neighbours). Words typed are kept by Save, and also by closing the
// window or leaving the app, so none are lost.
function openSymbolBox({ id, dream, from = null, to = from, text = "", made = null }) {
  const opened = Date.now(), d = () => DREAMS.dreams.get(dream), words = wordsOf(d().words);
  const heldText = () => d().words.slice(words[from].at, words[to].end).replace(/\s+/g, " ");
  // The symbol it's about; for a held word that isn't one yet, null.
  const about = () => {
    if (id) return dreamSymbol(id);
    const s = symbolCalled(heldText());
    // (Taken off this dream already: only its own name brings it back.)
    return s && d().symbolsRemoved.includes(s.id) && plainWords(s.name).join(" ") !== plainWords(heldText()).join(" ") ? null : s;
  };
  const top = el("div", "symbol-top"), more = el("div", "symbol-more summary-page"), say = el("p", "own-status"), row = el("div", "symbol-row");
  const input = meaningInput("What did it mean in this dream?", text), save = el("button", "lens-btn", "Save"), not = el("button", "link", "Not a symbol");
  save.type = not.type = "button";
  say.setAttribute("role", "alert");
  let done = false, work = Promise.resolve(true);

  const fill = () => {
    const s = about(), here = s && symbolsIn(d()).ids.includes(s.id), name = s ? s.name : heldText();
    top.replaceChildren(el("h2", "", name[0].toUpperCase() + name.slice(1)));
    if (s) top.append(el("p", "symbol-keynote", symbolNote(s)));
    if (!id && !made) {
      const wide = el("div", "symbol-wider"), near = (w, act) => {
        const b = el("button", "link gold", `+ ${d().words.slice(w.at, w.end)}`);
        b.type = "button";
        b.addEventListener("click", () => { act(); fill(); });
        wide.append(b);
      };
      if (from > 0 && !words[from].cut) near(words[from - 1], () => { from--; });
      if (words[to + 1] && !words[to + 1].cut) near(words[to + 1], () => { to++; });
      if (wide.children.length) top.append(wide);
    }
    not.hidden = !here;
    more.replaceChildren();
    if (!s) return;
    more.append(...sayingParts(s, () => { fill(); drawDreamSymbols(); }));
    const go = el("button", "link gold symbol-count", "\u00a0");   // (its line is kept free while they're counted)
    go.type = "button";
    readDreams().then(() => { const n = dreamsWith(s.id).length; if (n) go.textContent = `${inDreams(n)} ›`; else go.remove(); });
    go.addEventListener("click", async () => { if (await leave()) { shut(); goDream("symbol", { symbol: s.id }); } });
    more.append(go);
  };

  // Keeps what's typed: a new meaning, or the same one again if it was kept already.
  const keep = () => {
    work = work.then(async () => {
      const words = input.value.trim(), now = d();
      if (!words || !now || words === made?.text) return true;
      const s = about(), own = s ? null : newOwnSymbol(heldText()), symbol = (s || own).id;
      const m = made ? { ...made, text: words, edited: Date.now() }
        : { id: newId(), symbol, dream, dreamDate: now.date, text: words, created: Date.now(), edited: Date.now() };
      const put = { meanings: [m] };
      if (own) put.symbols = [own];
      // A held word stays this dream's symbol, whatever its words would say.
      if (!symbolsIn(now).ids.includes(symbol)) put.dreams = [withSymbol(now, symbol)];
      if (!await changeDreams({ put })) return false;
      made = m;
      id = symbol;
      drawDreamSymbols();
      return true;
    });
    return work;
  };
  // True if nothing typed would be lost by closing now.
  const leave = async () => {
    if (done) return false;
    done = true;
    const ok = await keep();
    if (!ok) { done = false; say.textContent = NOT_KEPT; }
    return ok;
  };
  const hidden = () => { if (document.hidden && !done) keep().then((ok) => { if (ok) fill(); }); };
  document.addEventListener("visibilitychange", hidden);

  save.disabled = !text.trim();
  input.addEventListener("input", () => { save.disabled = !input.value.trim(); say.textContent = ""; });
  save.addEventListener("click", async () => { if (await leave()) finish(); });
  not.addEventListener("click", async () => {
    const s = about();
    if (!await leave()) return;
    if (await changeDreams({ put: { dreams: [withoutSymbol(d(), s.id)] } })) finish();
    else { done = false; say.textContent = "This couldn't be changed on your device."; }
  });
  const shut = () => { document.removeEventListener("visibilitychange", hidden); box.close(); };
  const finish = () => { shut(); drawDreamSymbols(); };
  row.append(not, save);
  fill();
  top.tabIndex = -1;
  const box = askBox({ title: "", nodes: [top, input, row, say, more], no: "Close", focus: canHover ? input : top, onNo: async () => {
    const said = input.value;
    if (await leave()) finish();
    else { shut(); openSymbolBox({ id, dream, from, to, text: said, made }); toast("This couldn't be kept on your device"); }
  } });
  const over = top.closest(".ask-over");
  over.classList.add("symbol-over");
  over.setAttribute("aria-label", "Dream symbol");
  over.querySelector("h2").remove();   // its own title is in the top part, as it can change
  // The finger that opened it mustn't also close it.
  over.addEventListener("click", (e) => { if (Date.now() - opened < 350) { e.stopPropagation(); e.preventDefault(); } }, true);
}

// ── Tiles, for the browser and for adding one ───────────
const symbolText = new Map();
// Every word typed must start a word in its name, keynote or the words it's found by.
function symbolFits(s, words) {
  const key = `${s.id} ${s.edited || ""}`;
  if (!symbolText.has(key)) symbolText.set(key, ` ${plainWords([s.name, s.keynote || "", ...(s.words || []), ...(s.phrases || []), ...(s.forms || [])].join(" ")).join(" ")}`);
  return words.every((w) => symbolText.get(key).includes(` ${w}`));
}
function symbolTiles(list, act) {
  const tiles = el("div", "tiles wrap symbol-tiles");
  tiles.append(...list.map((s) => {
    const b = el("button", "tile");
    b.type = "button";
    b.append(el("span", "tile-main", s.name), el("span", "tile-note", symbolNote(s)));
    b.addEventListener("click", () => act(s));
    return b;
  }));
  return tiles;
}
function symbolSearch(value, changed) {
  const box = el("div", "hist-search"), input = el("input"), clear = el("button", "link small", "×");
  Object.assign(input, { type: "search", value, placeholder: "Find a symbol", autocomplete: "off", spellcheck: false });
  input.setAttribute("aria-label", "Find a symbol");
  clear.type = "button";
  clear.setAttribute("aria-label", "Clear the search");
  clear.hidden = !value;
  const say = () => { clear.hidden = !input.value; changed(input.value); };
  input.addEventListener("input", say);
  input.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); input.blur(); } });
  clear.addEventListener("click", () => { input.value = ""; say(); input.focus(); });
  box.append(input, clear);
  return box;
}

// A symbol the app missed, picked from the list.
function askAddSymbol(dream) {
  const d = DREAMS.dreams.get(dream), has = symbolsIn(d).ids, list = symbolList().filter((s) => !has.includes(s.id)).sort((a, b) => a.name.localeCompare(b.name));
  const holder = el("div", "symbol-choices");
  const show = (text) => {
    const words = plainWords(text), fit = list.filter((s) => symbolFits(s, words));
    holder.replaceChildren(fit.length ? symbolTiles(fit, async (s) => {
      if (!await changeDreams({ put: { dreams: [withSymbol(DREAMS.dreams.get(dream), s.id)] } })) { toast("Couldn't save on this device"); return; }
      box.close();
      drawDreamSymbols();
      openSymbolBox({ id: s.id, dream });
    }) : el("p", "empty-note", "No symbols found"));
  };
  show("");
  const box = askBox({ title: "Add a symbol", nodes: [symbolSearch("", show), holder], no: "Cancel" });
  holder.closest(".ask-over").classList.add("symbol-over");
}

// ── The symbol browser ──────────────────────────────────
function openSymbols() {
  flushDream();
  goDream("symbols", { find: "", group: "All" });
}
function renderSymbols() {
  const page = el("div", "details-body two-col summary-page dream-page symbol-page"), side = el("div", "col-side"), main = el("div", "symbol-all"), chips = el("div", "chips symbol-groups"), found = el("div");
  const groups = ["All", ...SYMBOL_GROUPS, ...(DREAMS.symbols.size ? ["Yours"] : [])], groupOf = (s) => s.group || "Yours";
  if (!groups.includes(DR.group)) DR.group = "All";
  const show = () => {
    const words = plainWords(DR.find), list = symbolList().filter((s) => (DR.group === "All" || groupOf(s) === DR.group) && symbolFits(s, words));
    [...chips.children].forEach((c) => { const on = c.textContent === DR.group; c.classList.toggle("on", on); c.setAttribute("aria-pressed", on); });
    found.replaceChildren(...groups.map((g) => [g, list.filter((s) => groupOf(s) === g)]).filter(([, l]) => l.length)
      .map(([g, l]) => dreamPart(g, symbolTiles(l, (s) => goDream("symbol", { symbol: s.id })))));
    if (!list.length) found.append(el("p", "empty-note", "No symbols found"));
  };
  groups.forEach((g) => {
    const c = el("button", "chip", g);
    c.addEventListener("click", () => { DR.group = g; show(); });
    chips.append(c);
  });
  const add = el("button", "lens-btn dream-save", "Add your own");
  add.addEventListener("click", askOwnSymbol);
  side.append(el("h2", "summary-title", "Symbols"), symbolSearch(DR.find, (text) => { DR.find = text; show(); }), chips);
  main.append(found, add);
  page.append(side, main);
  show();
  $("dreamBody").append(page);
  readDreams();
}

function askOwnSymbol() {
  const name = el("input", "own-input"), input = meaningInput("What does it mean to you?"), say = el("p", "own-status");
  Object.assign(name, { type: "text", maxLength: 60, placeholder: "Word or words", autocomplete: "off" });
  name.setAttribute("aria-label", "Word or words");
  say.setAttribute("role", "alert");
  name.value = DR.find.trim();
  const box = askBox({ title: "Your own symbol", nodes: [name, input, say], yes: "Save", no: "Cancel", focus: name, onYes: () => { save(); return false; } });
  const ready = () => { box.go.disabled = !plainWords(name.value).length; say.textContent = ""; };
  name.addEventListener("input", ready);
  ready();
  const save = async () => {
    const s = symbolCalled(name.value), own = newOwnSymbol(name.value), text = input.value.trim(), t = Date.now();
    if (s && (isOwnSymbol(s) || plainWords(s.name).join(" ") === plainWords(name.value).join(" "))) { say.textContent = `${s.name} is already a symbol.`; return; }
    box.go.disabled = true;
    const put = { symbols: [own], meanings: text ? [{ id: newId(), symbol: own.id, dream: null, dreamDate: null, text, created: t, edited: t }] : [] };
    if (!await changeDreams({ put })) { box.go.disabled = false; say.textContent = NOT_KEPT; return; }
    box.close();
    goDream("symbol", { symbol: own.id });
  };
}

// One symbol's page: your meanings, the app's, and the dreams it is in.
function renderSymbol() {
  const s = dreamSymbol(DR.symbol), page = el("div", "details-body two-col summary-page dream-page"), side = el("div", "col-side"), main = el("div", "col-main");
  const first = el("div", "sum-col"), dreams = dreamsWith(s.id);
  side.append(el("h2", "summary-title", s.name), el("p", "symbol-keynote", symbolNote(s)));
  first.append(...sayingParts(s, () => redrawDreams()));
  if (!first.children.length) first.append(dreamPart("Your meaning", el("p", "symbol-hint", "Nothing written yet. Tap this symbol in a dream to say what it meant there.")));
  main.append(first);
  const second = el("div", "sum-col");
  second.append(dreams.length ? earlierDreams(dreams, inDreams(dreams.length), { shown: 5 }) : dreamPart("Dreams", el("p", "symbol-hint", "Not in a dream yet.")));
  if (isOwnSymbol(s)) {
    const foot = el("div", "dream-foot"), gone = el("button", "link", "Delete this symbol"), mine = meaningsOf(s.id);
    gone.addEventListener("click", () => askBox({ title: "Delete this symbol?", yes: "Delete", no: "Keep", danger: true,
      text: `${mine.length ? `${plural(mine.length, "meaning you wrote goes", "meanings you wrote go")} with it. ` : ""}Your dreams stay. This can't be undone.`,
      onYes: async () => { if (await changeDreams({ drop: [s.id, ...mine.map((m) => m.id)] })) dreamsBack(); else toast("Couldn't delete on this device"); } }));
    foot.append(gone);
    second.append(foot);
  }
  main.append(second);
  page.append(side, main);
  $("dreamBody").append(page);
}
