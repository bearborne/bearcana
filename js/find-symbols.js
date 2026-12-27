// Finds the dream symbols in a dream, on this device only. The app's own list is
// dream-symbols.js; the dreamer's own symbols are in DREAMS.symbols. The pages
// and windows for them are in js/symbol-pages.js.

// ── Words ───────────────────────────────────────────────
// A text as its words: { at, end } where each is, w as it's compared (small
// letters, no accents or apostrophes, "mother's" as "mother"), and cut: a comma,
// full stop or new line comes before it.
const PLAIN = new Map();   // each word worked out once
function plainWord(s) {
  if (!PLAIN.has(s)) PLAIN.set(s, fold(s).replace(/['’]s$/, "").replace(/['’]/g, ""));
  return PLAIN.get(s);
}
function wordsOf(text) {
  const out = [];
  let end = 0;
  for (const m of text.matchAll(/[\p{L}\p{N}]\p{M}*(?:['’]?[\p{L}\p{N}]\p{M}*)*/gu)) {
    out.push({ at: m.index, end: m.index + m[0].length, w: plainWord(m[0]), cut: /[.,;:!?…()\n—–]/.test(text.slice(end, m.index)) });
    end = m.index + m[0].length;
  }
  return out;
}
const plainWords = (text) => wordsOf(text).map((x) => x.w);

const NOT_WORDS = new Set(["no", "not", "without", "wasnt", "isnt", "werent", "never"]);
// The small words that may stand inside a phrase, two at most.
const SMALL_WORDS = new Set(("a an the my your his her its our their was were is are am be been being had have has "
  + "just so very even really all any some still slowly suddenly almost nearly").split(" "));

// ── The list, ready to look things up in ────────────────
const symbolList = () => [...DREAM_SYMBOLS, ...DREAMS.symbols.values()];
const dreamSymbol = (id) => DREAMS.symbols.get(id) || DREAM_SYMBOLS.find((s) => s.id === id);
const isOwnSymbol = (s) => !s.group;

// Every word and phrase under its first word: { s, words, no }. (no: it cancels a match.)
function indexSymbols(list, index = new Map()) {
  const add = (s, text, no) => {
    const words = plainWords(text);
    if (!words.length) return;
    if (!index.has(words[0])) index.set(words[0], []);
    index.get(words[0]).push({ s, words, no });
  };
  list.forEach((s) => {
    if (isOwnSymbol(s)) { [s.name, ...s.forms].forEach((x) => add(s, x)); return; }
    s.words.forEach((x) => add(s, x));
    s.phrases.forEach((x) => add(s, x));
    s.notWhen.forEach((x) => add(s, x, true));
  });
  return index;
}
let appIndex = null;   // the app's list, made the first time it's needed
const symbolIndex = () => appIndex ??= indexSymbols(DREAM_SYMBOLS);
const OWN_INDEX = { of: "", index: new Map() };
// The dreamer's own, looked up again only when they have changed.
function ownIndex() {
  const of = [...DREAMS.symbols.values()].map((s) => `${s.id} ${s.edited}`).join("|");
  if (OWN_INDEX.of !== of) Object.assign(OWN_INDEX, { of, index: indexSymbols([...DREAMS.symbols.values()]) });
  return OWN_INDEX;
}

// Where a phrase that starts at word i ends, or -1.
function phraseEnd(text, i, words, small) {
  let k = i;
  for (let n = 1; n < words.length; n++) {
    k++;
    while (text[k] && !text[k].cut && text[k].w !== words[n] && small && SMALL_WORDS.has(text[k].w)) { k++; small--; }
    if (!text[k] || text[k].cut || text[k].w !== words[n]) return -1;
  }
  return k;
}

// ── Looking through a dream ─────────────────────────────
// Every symbol in the words, in order: [{ id, at, end }], where at and end are
// places in the text. The longest phrase goes first and keeps its words to itself.
// removed: symbols the dreamer took off this dream. Their words are left plain, but
// can still belong to a symbol of the dreamer's own.
function findSymbols(text, removed = []) {
  const words = wordsOf(text), own = ownIndex().index, hits = [], dead = new Map();
  words.forEach((x, i) => {
    [own, symbolIndex()].forEach((index) => index.get(x.w)?.forEach(({ s, words: p, no }) => {
      const end = phraseEnd(words, i, p, no ? 0 : 2);
      if (end < 0) return;
      if (!no) { hits.push({ s, i, end, n: p.length }); return; }
      for (let k = i; k <= end; k++) dead.set(`${s.id} ${k}`, Math.max(p.length, dead.get(`${s.id} ${k}`) || 0));
    }));
  });
  hits.sort((a, b) => b.n - a.n || isOwnSymbol(b.s) - isOwnSymbol(a.s) || (a.end - a.i) - (b.end - b.i) || a.i - b.i);
  const used = new Set(), left = new Set(), found = [];
  hits.forEach(({ s, i, end, n }) => {
    for (let k = i; k <= end; k++) if (used.has(k) || (left.has(k) && !isOwnSymbol(s)) || dead.get(`${s.id} ${k}`) >= n) return;
    const off = removed.includes(s.id);
    for (let k = i; k <= end; k++) (off ? left : used).add(k);
    // "No water", "wasn't a dog": not there. ("Couldn't find the door": there.)
    const no = !words[i].cut && words[i - 1] && (NOT_WORDS.has(words[i - 1].w) || (!words[i - 1].cut && words[i - 2] && NOT_WORDS.has(words[i - 2].w)));
    if (!off && !no) found.push({ id: s.id, at: words[i].at, end: words[end].end });
  });
  return found.sort((a, b) => a.at - b.at);
}

// A finished dream's symbols, kept until the dream or the dreamer's own symbols
// change: { found: as above, ids: each symbol once, with those added by hand }.
const FOUND = new Map();
function symbolsIn(d, own = ownIndex().of) {
  const was = FOUND.get(d.id);
  if (was && was.d === d && was.own === own) return was;
  const found = findSymbols(d.words, d.symbolsRemoved);
  const ids = [...new Set([...found.map((f) => f.id), ...d.symbolsAdded])].filter((id) => !d.symbolsRemoved.includes(id) && dreamSymbol(id));
  const now = { d, own, found, ids };
  FOUND.set(d.id, now);
  return now;
}
// Looks through every dream a little at a time, so the page never stops for it.
// True once all are done; false if there are new symbols to look for meanwhile.
async function readDreams() {
  const own = ownIndex().of;
  let t = performance.now();
  for (const d of [...DREAMS.dreams.values()]) {
    if (!d.finished) continue;
    symbolsIn(d, own);
    if (performance.now() - t < 8) continue;
    await new Promise((go) => setTimeout(go));
    if (ownIndex().of !== own) return false;
    t = performance.now();
  }
  return true;
}
function dreamsWith(id) {
  const own = ownIndex().of;
  return newestDreams([...DREAMS.dreams.values()].filter((d) => d.finished && symbolsIn(d, own).ids.includes(id)));
}

// The symbol a word or phrase stands for by itself, the dreamer's own first.
function symbolCalled(text) {
  const p = plainWords(text), key = p.join(" ");
  if (!key) return null;
  for (const index of [ownIndex().index, symbolIndex()]) {
    const hit = index.get(p[0])?.find((x) => !x.no && x.words.join(" ") === key);
    if (hit) return hit.s;
  }
  return DREAM_SYMBOLS.find((s) => plainWords(s.name).join(" ") === key) || null;
}

// A new symbol of the dreamer's own. Its id comes from its words, so the same one
// made on two devices is one symbol. forms: its plural, or its singular.
function newOwnSymbol(text) {
  const name = text.trim().replace(/\s+/g, " "), p = plainWords(name), last = p.pop(), before = p.length ? `${p.join(" ")} ` : "", forms = [];
  if (/[^aeiou]y$/.test(last)) forms.push(`${last.slice(0, -1)}ies`);
  else if (/(s|x|z|ch|sh)$/.test(last)) forms.push(`${last}es`);
  else forms.push(`${last}s`);
  if (last.length > 4 && /[^s]s$/.test(last)) forms.push(/(x|ch|sh|ss)es$/.test(last) ? last.slice(0, -2) : /ies$/.test(last) ? `${last.slice(0, -3)}y` : last.slice(0, -1));
  return { id: `own-${before}${last}`, name: name[0].toUpperCase() + name.slice(1), forms: forms.map((f) => before + f), created: Date.now(), edited: Date.now() };
}
