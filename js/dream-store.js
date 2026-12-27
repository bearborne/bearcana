// Where Dream Roarnle keeps its things: the browser's larger store (IndexedDB),
// a database called "bearcana". Dreams, the meanings you give symbols, your own
// symbols, and a small record of what was deleted. The page is js/dreams.js.

// ── What's kept ─────────────────────────────────────────
// dreams:   { id, date, title, words, finished, dayCard, dreamCard, symbolsAdded, symbolsRemoved, created, edited }
//   date: the day you woke up, "2026-12-28"; a card: { name, rev } or null
// meanings: { id, symbol, dream, dreamDate, text, created, edited }   (dream: its id, or null)
// symbols:  { id, name, forms, created, edited }
// gone:     { id, t } for each one deleted (no words), so a backup in Google Drive lets go of it too.
const DREAM_KINDS = ["dreams", "meanings", "symbols"], DREAM_STORES = [...DREAM_KINDS, "gone"];

// Everything in the store, also held here so pages can read it at once.
// ready: it has been read. (Until then, or if it can't be opened, nothing is known.)
const DREAMS = { ready: false, db: null, loading: null };
DREAM_STORES.forEach((k) => { DREAMS[k] = new Map(); });
const newId = () => `${Date.now()}-${rand(1e6)}`;

function openDreamDb() {
  return new Promise((ok, fail) => {
    const slow = setTimeout(() => fail(new Error("no answer")), 5000);
    const ask = indexedDB.open("bearcana", 1);
    ask.onupgradeneeded = () => DREAM_STORES.forEach((k) => ask.result.createObjectStore(k, { keyPath: "id" }));
    ask.onerror = () => { clearTimeout(slow); fail(ask.error); };
    ask.onsuccess = () => {
      clearTimeout(slow);
      const db = ask.result;
      db.onclose = () => { DREAMS.db = null; };
      db.onversionchange = () => { db.close(); DREAMS.db = null; };
      ok(db);
    };
  });
}

// One go at the store. work(tx) does it; the answer comes once it's safely kept.
// A phone may drop the connection while the app is away, so it's tried once more.
async function dreamTx(mode, work) {
  for (let k = 0; ; k++) {
    try {
      DREAMS.db ??= await openDreamDb();
      return await new Promise((ok, fail) => {
        const tx = DREAMS.db.transaction(DREAM_STORES, mode), answer = work(tx);
        tx.oncomplete = () => ok(answer);
        tx.onerror = tx.onabort = () => fail(tx.error || new Error("stopped"));
      });
    } catch (e) {
      DREAMS.db = null;
      if (k || e?.name === "QuotaExceededError") throw e;
    }
  }
}

// Reads everything in. True if it could; asking again while it's busy waits for the same answer.
function loadDreams() {
  return DREAMS.loading ??= (async () => {
    try {
      const asks = await dreamTx("readonly", (tx) => DREAM_STORES.map((k) => tx.objectStore(k).getAll()));
      DREAM_STORES.forEach((k, i) => { DREAMS[k] = new Map(asks[i].result.map((x) => [x.id, x])); });
      DREAMS.ready = true;
      await rescueTyping();
      return true;
    } catch {
      return false;
    } finally {
      DREAMS.loading = null;
    }
  })();
}

// Keeps and removes in one go, all or nothing. put: { dreams: [...], … }; drop: ids,
// each leaving a record that it went. False if the device couldn't keep it.
async function changeDreams({ put = {}, drop = [] }) {
  const t = Date.now(), back = DREAM_KINDS.flatMap((k) => (put[k] || []).map((x) => x.id)).filter((id) => DREAMS.gone.has(id));
  const gone = [...drop.map((id) => ({ id, t })), ...(put.gone || [])];
  // (A copy, as it is now: the page goes on changing its own.)
  const copy = structuredClone(put);
  try {
    await dreamTx("readwrite", (tx) => {
      DREAM_KINDS.forEach((k) => {
        (copy[k] || []).forEach((x) => tx.objectStore(k).put(x));
        drop.forEach((id) => tx.objectStore(k).delete(id));
      });
      back.forEach((id) => tx.objectStore("gone").delete(id));
      gone.forEach((g) => tx.objectStore("gone").put(g));
    });
  } catch {
    return false;
  }
  DREAM_KINDS.forEach((k) => {
    (copy[k] || []).forEach((x) => DREAMS[k].set(x.id, x));
    drop.forEach((id) => DREAMS[k].delete(id));
  });
  back.forEach((id) => DREAMS.gone.delete(id));
  gone.forEach((g) => DREAMS.gone.set(g.id, g));
  keepData();
  return true;
}

// ── Words typed just as the page goes away ──────────────
// The store may not finish in time then, so the dream is also left here, in the
// small store that answers at once, and put in its place the next time.
const TYPING_KEY = "bearcana-dream-typing";
function leaveTyping(dream) { try { localStorage.setItem(TYPING_KEY, JSON.stringify(dream)); } catch {} }
function forgetTyping(dream) {
  const left = readJSON(TYPING_KEY, null);
  if (left && left.id === dream.id && !(left.edited > dream.edited)) try { localStorage.removeItem(TYPING_KEY); } catch {}
}
async function rescueTyping() {
  const left = cleanDream(readJSON(TYPING_KEY, null));
  if (!left) return;
  const here = DREAMS.dreams.get(left.id), gone = DREAMS.gone.get(left.id);
  const newer = here ? left.edited > here.edited : !(gone?.t >= left.edited);
  if (!newer || await changeDreams({ put: { dreams: [left] } })) forgetTyping(left);
}

// ── Checking what comes from a backup ───────────────────
const isTime = (v) => typeof v === "number" && v >= 0 && v < Infinity;
const strings = (v) => Array.isArray(v) ? v.filter((x) => typeof x === "string") : [];
const cleanTimes = (x) => ({ created: isTime(x.created) ? x.created : 0, edited: isTime(x.edited) ? x.edited : 0 });
const isDay = (s) => typeof s === "string" && /^\d{4}-\d\d-\d\d$/.test(s) && dayKey(dayFrom(s)) === s;
const cleanCard = (c) => c && typeof c.name === "string" && CARDS.some((x) => x.name === c.name) ? { name: c.name, rev: c.rev === true } : null;
const hasId = (x) => !!x && typeof x === "object" && typeof x.id === "string" && !!x.id;

function cleanDream(d) {
  if (!hasId(d) || !isDay(d.date) || typeof d.words !== "string" || !d.words.trim()) return null;
  return { id: d.id, date: d.date, title: typeof d.title === "string" ? d.title.slice(0, 60) : "", words: d.words, finished: d.finished === true,
    dayCard: cleanCard(d.dayCard), dreamCard: cleanCard(d.dreamCard),
    symbolsAdded: strings(d.symbolsAdded), symbolsRemoved: strings(d.symbolsRemoved), ...cleanTimes(d) };
}
function cleanMeaning(m) {
  if (!hasId(m) || typeof m.symbol !== "string" || !m.symbol || typeof m.text !== "string" || !m.text.trim()) return null;
  return { id: m.id, symbol: m.symbol, dream: typeof m.dream === "string" ? m.dream : null, dreamDate: isDay(m.dreamDate) ? m.dreamDate : null,
    text: m.text, ...cleanTimes(m) };
}
function cleanOwnSymbol(s) {
  if (!hasId(s) || typeof s.name !== "string" || !s.name.trim()) return null;
  return { id: s.id, name: s.name, forms: strings(s.forms), ...cleanTimes(s) };
}
const DREAM_CLEAN = { dreams: cleanDream, meanings: cleanMeaning, symbols: cleanOwnSymbol };
// A whole set, however damaged: always { dreams, meanings, symbols, gone }.
function cleanDreams(d) {
  const list = (v) => Array.isArray(v) ? v : [], out = {};
  DREAM_KINDS.forEach((k) => { out[k] = list(d?.[k]).map(DREAM_CLEAN[k]).filter(Boolean); });
  out.gone = list(d?.gone).filter((g) => hasId(g) && isTime(g.t)).map(({ id, t }) => ({ id, t }));
  return out;
}

// The later edit of two copies. The card of the day isn't an edit, so if only
// the older copy has it, it comes along (while both are for the same day).
function laterOf(a, b) {
  const [win, other] = b.edited > a.edited ? [b, a] : [a, b];
  return "dayCard" in win && !win.dayCard && other.dayCard && other.date === win.date ? { ...win, dayCard: other.dayCard } : win;
}

// ── Joining a backup ────────────────────────────────────
const dreamBackup = () => Object.fromEntries(DREAM_KINDS.map((k) => [k, [...DREAMS[k].values()]]));

// Restoring: adds what's missing here, and of two copies keeps the later edit.
// Something deleted here comes back as if just edited, so the next save to Drive
// keeps it. Returns { added: { dreams, … }, updated: … }, or null if it couldn't be kept.
async function mergeDreams(from) {
  if (!DREAMS.ready && !await loadDreams()) return null;
  const there = cleanDreams(from), put = {}, added = {}, updated = {};
  DREAM_KINDS.forEach((k) => {
    put[k] = [];
    added[k] = updated[k] = 0;
    there[k].forEach((x) => {
      const here = DREAMS[k].get(x.id), gone = DREAMS.gone.get(x.id);
      if (!here) {
        if (gone) x.edited = Math.max(Date.now(), gone.t + 1);
        put[k].push(x);
        added[k]++;
        return;
      }
      const best = laterOf(here, x);
      if (best === here) return;
      put[k].push(best);
      updated[k]++;
    });
  });
  if (!DREAM_KINDS.some((k) => put[k].length)) return { added, updated };
  return await changeDreams({ put }) ? { added, updated } : null;
}

// What Drive should hold after a save: both sides' things, the later edit of
// each, without those deleted on either side since they were last edited.
function unionDreams(from) {
  const there = cleanDreams(from), gone = new Map(), out = {};
  [...there.gone, ...DREAMS.gone.values()].forEach((g) => gone.set(g.id, Math.max(g.t, gone.get(g.id) || 0)));
  DREAM_KINDS.forEach((k) => {
    const all = new Map(there[k].map((x) => [x.id, x]));
    DREAMS[k].forEach((x) => all.set(x.id, all.has(x.id) ? laterOf(x, all.get(x.id)) : x));
    all.forEach((x, id) => { if (gone.get(id) >= x.edited) all.delete(id); else gone.delete(id); });
    out[k] = [...all.values()];
  });
  return { ...out, gone: [...gone].map(([id, t]) => ({ id, t })) };
}

// ── Days and the card of the day ────────────────────────
// A day is kept as text, "2026-12-28", so it means the same in any time zone.
const two = (n) => String(n).padStart(2, "0");
const dayKey = (d = new Date()) => `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
const dayFrom = (key) => { const [y, m, d] = key.split("-").map(Number); return new Date(y, m - 1, d); };   // its midnight

// The card of the day for a day: today's, or the last one in the tarot history,
// or the copy another dream of that day kept. Null if there was none.
function dayCardOn(date, history = loadHistory()) {
  const today = date === dayKey() && todaysCard();
  if (today) return { name: today.card.name, rev: today.reversed };
  const drawn = history.filter((r) => r.spread === COTD_SPREAD && dayKey(new Date(r.t)) === date).sort((a, b) => b.t - a.t)[0];
  return cleanCard(drawn?.cards[0]) || [...DREAMS.dreams.values()].find((d) => d.date === date && d.dayCard)?.dayCard || null;
}

// Dreams written before their day's card was revealed take it now. (Not an
// edit: it mustn't win over real changes made on another device.)
async function fillDayCards() {
  if (!DREAMS.ready) return;
  const found = new Map(), put = [], history = loadHistory();
  DREAMS.dreams.forEach((d) => {
    if (d.dayCard) return;
    if (!found.has(d.date)) found.set(d.date, dayCardOn(d.date, history));
    if (found.get(d.date)) put.push({ ...d, dayCard: found.get(d.date) });
  });
  if (put.length) await changeDreams({ put: { dreams: put } });
}
