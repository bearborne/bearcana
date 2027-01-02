// The card window, sliding sheets, the details window and each card's page.
// Part of the app; the files in js/ load in the order listed in index.html.

// ── 3. The card window ──────────────────────────────────

let openIndex = 0;

function showPosition(i, labelEl, questionEl) {
  const pos = S.spread.positions[i];
  labelEl.textContent = S.n > 1 || pos.label !== "Your card" ? pos.label : "";
  labelEl.hidden = !labelEl.textContent;
  questionEl.textContent = pos.question || "";
  questionEl.hidden = !pos.question;
}


// Keywords as one line: "trust · beginnings · freedom".
function fillKeywords(box, words) {
  box.textContent = filled(words).join(" · ");
  box.hidden = !box.textContent;
}

// The one question the card asks you, on a single line (the card's first question).
function fillQuestions(box, questions) {
  box.innerHTML = "";
  const q = filled(questions)[0];
  box.classList.add("ask-one");
  if (q) {
    const line = el("p", "ask-line", q);
    line.setAttribute("aria-label", `The card asks: ${q}`);
    box.append(line);
    askFit.observe(box);
  }
  box.hidden = !q;
}
// Keeps the question on one line: its text shrinks (to 85% at most) if
// that makes it fit; a question too long even then wraps at full size,
// in balanced rows, with the box closing in on the longest one.
const askFit = new ResizeObserver((items) => items.forEach(({ target }) => {
  const line = target.querySelector(".ask-line");
  if (!line || !target.offsetWidth) return;
  line.style.fontSize = "";
  line.style.width = "";
  line.classList.add("ask-fitting");
  const full = parseFloat(getComputedStyle(line).fontSize);
  let size = full;
  while (line.scrollWidth > line.clientWidth + 1 && size > full * 0.85) line.style.fontSize = `${(size -= 0.5)}px`;
  // Still too long: full size, on two lines, reads better than small type.
  const wraps = line.scrollWidth > line.clientWidth + 1;
  if (wraps) line.style.fontSize = "";
  line.classList.remove("ask-fitting");
  // Wrapped: the line is only as wide as its longest row, so the box
  // closes in on the text instead of leaving space at the right.
  if (wraps) {
    const range = document.createRange();
    range.selectNodeContents(line);
    const widest = Math.max(...[...range.getClientRects()].map((r) => r.width));
    if (widest > 0) line.style.width = `${Math.ceil(widest) + 1}px`;
  }
}));

function openQuick(i) {
  openIndex = i;
  const { card, reversed } = S.slots[i];
  $("quickCard").innerHTML = "";
  $("quickCard").append(cardFace(card, false, reversed));
  $("quickCard").firstChild.style.height = "100%";
  showPosition(i, $("quickPos"), $("quickQuestion"));
  $("quickName").textContent = card.name;
  $("quickReversed").hidden = !reversed;
  fillKeywords($("quickKeywords"), keywordsFor(card, reversed));
  const useReversed = reversed && (card.reversed || "").trim();
  fillText($("quickText"), useReversed ? card.reversed : card.short, "Add a short description for this card in cards.js.");
  fillQuestions($("quickAsks"), questionsFor(card, reversed));

  $("quick").style.zIndex = ++Z;   // above whatever has opened before
  $("quick").hidden = false;
  $("quick").animate([{ opacity: 0 }, { opacity: 1 }], { duration: 250 });
  $("quickBox").animate(
    [{ transform: "scale(.92) translateY(10px)", opacity: 0 }, { transform: "none", opacity: 1 }],
    { duration: 320, easing: "cubic-bezier(.2,.8,.2,1)" }
  );
}

async function closeQuick() {
  await $("quick").animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200 }).finished;
  $("quick").hidden = true;
}

$("quickClose").addEventListener("click", closeQuick);
$("quick").addEventListener("click", (e) => { if (e.target === $("quick")) closeQuick(); });
// From a reading, the card page can swipe through the reading's cards.
function openReadingCard(i, magic = false) {
  openIndex = i;
  const items = S.slots.map((s) => {
    const label = el("p"), question = el("p");
    showPosition(s.i, label, question);
    const item = detailsItem(s.card, s.reversed, label.textContent, question.textContent);
    // A one-card reading has no summary: its page carries your question's or the theme's reading.
    // A question you typed comes first; else the theme's place.
    if (S.n === 1) item.reading = askedReading(item, S.question) || (S.theme && themedReading(item, S.theme.name));
    return item;
  });
  return openDetails(items, i, magic);
}
$("moreBtn").addEventListener("click", () => openReadingCard(openIndex));

// ── Windows that slide up over everything ───────────────

let Z = 100;   // the newest window sits on top

function slideIn(sheet) {
  sheet.hidden = false;
  sheet.style.zIndex = ++Z;
  sheet.scrollTop = 0;
  sheet.animate(
    [{ transform: "translateY(100%)" }, { transform: "none" }],
    { duration: 380, easing: "cubic-bezier(.2,.8,.2,1)" }
  );
}

function slideOut(sheet) {
  return sheet.animate(
    [{ transform: "none" }, { transform: "translateY(100%)" }],
    { duration: 300, easing: "ease-in" }
  ).finished;
}

// ── 4. The details window ───────────────────────────────

const CORR_LABELS = { astrology: "Astrology", element: "Element", number: "Number" };

// The card's astrology, element and number, each in its own small box.
function correspondences(card) {
  const box = el("div", "corr");
  const c = card.correspondences || {};
  Object.keys(CORR_LABELS).forEach((k) => {
    if (!c[k]) return;
    const item = el("div", "corr-item");
    item.append(el("span", "corr-label", CORR_LABELS[k]), el("span", "corr-value", c[k]));
    box.append(item);
  });
  box.hidden = !box.children.length;
  return box;
}

// A side's key ideas.
function ideasFor(card, rev) {
  // Always eight at most: the first eight written.
  return { ideas: filled(rev ? card.reversedIdeas : card.ideas).slice(0, 8) };
}

// An idea's first words, to show in gold, and the rest:
// "Hard work toward solid foundations" → "Hard work" + "toward solid
// foundations". It splits at the first comma, semicolon or colon, or before a
// linking word ("for", "toward", "while"…) or an -ing word, within the first
// five words. "A", "Not", "Your"… never stand alone, nor does an -ing word
// before its object ("Making an intuitive choice"). Short ideas, and ones with
// no clear break, are gold throughout; long ones with none, their first three words.
const IDEA_LINK = /^(for|toward|towards|through|while|with|without|in|into|to|as|by|from|on|over|under|when|where|that|so|rather|instead|before|after|until|beyond|against|within|at|about|and|or|but|is|are|was|were|will|can|becomes?|feels?|matters|shows|—|–|-)$/i;
const IDEA_STRONG = /^(for|toward|towards|through|with|without|to|from|into|while|as|by|in|on|within|over|before|after|until|rather|instead|—|–|-)$/i;
const IDEA_DET = /^(not|too|no|a|an|the|your|my|more|less|being|one|this|that)$/i;
const NOT_ING = /^(everything|nothing|something|anything|thing|things|king|ring|spring|morning|evening|wing|wings|sting|string)$/i;
const isIng = (x) => /ing$/i.test(x) && x.length > 4 && !NOT_ING.test(x);
// The gold lead never takes the whole idea: some white always follows,
// even one word (a one-word idea is all white). A short idea splits at its comma or semicolon, or else
// keeps its last word white.
function ideaLead(t) {
  const [lead, rest] = ideaLeadRaw(t);
  if (rest) return [lead, rest];
  const w = t.split(/\s+/);
  if (w.length < 2) return ["", t];   // a single word stays white
  const p = w.slice(0, -1).findIndex((x) => /[,;:]$/.test(x));
  const n = p >= 0 ? p + 1 : w.length - 1;
  return [w.slice(0, n).join(" "), w.slice(n).join(" ")];
}
function ideaLeadRaw(t) {
  const quoted = t.match(/^(["“][^"”]+["”])\s*(.*)$/);
  if (quoted) return [quoted[1], quoted[2]];
  const w = t.split(/\s+/);
  if (w.length <= 3) return [t, ""];
  const cut = (n) => [w.slice(0, n).join(" "), w.slice(n).join(" ")];
  const ing0 = isIng(w[0]);
  // "Working with others while…": an -ing word keeps its short phrase.
  let soft = 0;
  for (let i = 0; i < Math.min(w.length - 1, 5); i++) {
    const n = i + 1, next = w[n];
    if (/[,;:]$/.test(w[i]) && !(n === 2 && IDEA_DET.test(w[0]))) return cut(n);
    if (n === 1 && (IDEA_DET.test(w[0]) || (ing0 && !IDEA_STRONG.test(next)))) continue;
    if (w[i + 2] && w[i + 2].toLowerCase() === w[i].toLowerCase()) continue;   // "step by step"
    if (IDEA_LINK.test(next) || (/^of$/i.test(next) && n >= 3) || (isIng(next) && !ing0)) {
      if (n === 1 && ing0) { soft = 1; continue; }
      if (soft && n > 4) break;
      return cut(n);
    }
  }
  if (soft) return cut(1);
  return w.length <= 5 ? [t, ""] : cut(3);
}

// Each symbol's motion when its card is picked, from what it stands for:
// you step forward, the heart beats twice, you climb the mountain, the
// bulb flickers on, the arrow darts ahead and comes back round.
const IR_MOTION = {
  you: [[{ transform: "none" }, { transform: "translateY(-2px) scale(1.18)", offset: .45 }, { transform: "none" }], 520],
  heart: [[{ transform: "none" }, { transform: "scale(1.25)", offset: .15 }, { transform: "none", offset: .3 }, { transform: "scale(1.15)", offset: .45 }, { transform: "none", offset: .7 }, { transform: "none" }], 820],
  mountain: [[{ transform: "none" }, { transform: "translateY(3px)", offset: .25 }, { transform: "translateY(-4px)", offset: .65 }, { transform: "none" }], 620],
  bulb: [[{ opacity: 1 }, { opacity: .25, offset: .15 }, { opacity: 1, offset: .3 }, { opacity: .4, offset: .45 }, { opacity: 1, offset: .65 }, { opacity: 1 }], 640],
  arrow: [[{ transform: "none", opacity: 1 }, { transform: "translateX(9px)", opacity: 0, offset: .4 }, { transform: "translateX(-9px)", opacity: 0, offset: .41 }, { transform: "none", opacity: 1 }], 560],
};

// The magic around a pick, different for each symbol (only motion and
// fade, so it stays smooth on phones):
//  · a shimmer of light across the card, moving its own way;
//  · a small touch around the symbol (a halo, heartbeat ripples, a star at
//    the peak, rays round the bulb, a trail behind the arrow);
//  · the line below arriving word by word, in its own manner.
const irFx = (parent, css, frames, opt, html = "") => {
  const s = el("span", "ir-fx");
  s.setAttribute("aria-hidden", "true");
  s.innerHTML = html;
  Object.assign(s.style, css);
  parent.append(s);
  s.animate(frames, { easing: "ease-out", ...opt }).finished.then(() => s.remove(), () => s.remove());
};
const irRing = (sym, delay) => irFx(sym, { left: "50%", top: "50%", width: "30px", height: "30px", margin: "-15px 0 0 -15px", border: "1px solid var(--gold)", borderRadius: "50%" },
  [{ transform: "scale(.5)", opacity: .9 }, { transform: "scale(1.7)", opacity: 0 }], { duration: 700, delay });
// Shimmer: a soft band of light; [start, end, angle, duration] or a flash.
const IR_SHIMMER = {
  you: ["translateY(240%)", "translateY(-240%)", 0, 700],      // rises, as you stand up
  heart: ["translateX(-240%)", "translateX(240%)", 20, 1000],  // a slow, warm pass
  mountain: ["translate(-240%, 30%)", "translate(240%, -30%)", 40, 750], // climbs up the slope
  bulb: null,                                                   // a flash: the light comes on
  arrow: ["translateX(-240%)", "translateX(240%)", 20, 420],   // a quick dash ahead
};
function irShimmer(face, icon) {
  const clip = face.querySelector(".ir-clip");
  const b = el("span", "ir-shine");
  const m = IR_SHIMMER[icon];
  if (!m) {
    b.classList.add("ir-flash");
    clip.append(b);
    b.animate([{ opacity: 0 }, { opacity: .35, offset: .2 }, { opacity: 0 }], { duration: 550, delay: 200, easing: "ease-out" }).finished.then(() => b.remove(), () => b.remove());
    return;
  }
  const [from, to, deg, ms] = m;
  if (icon === "you") b.classList.add("ir-across");
  clip.append(b);
  b.animate([{ transform: `${from} rotate(${deg}deg)` }, { transform: `${to} rotate(${deg}deg)` }], { duration: ms, easing: "ease-in-out" })
    .finished.then(() => b.remove(), () => b.remove());
}
const IR_TOUCH = {
  // Two faint copies of the figure slide in from each side and become one:
  // you meeting yourself.
  you: (sym) => { [-1, 1].forEach((d) => irFx(sym, { left: "0", top: "0" },
    [{ transform: `translateX(${d * 14}px)`, opacity: 0 }, { transform: `translateX(${d * 9}px)`, opacity: .55, offset: .35 }, { transform: "none", opacity: 0 }],
    { duration: 650, easing: "ease-in-out" }, IR_ICONS.you)); },
  heart: (sym) => { irRing(sym, 0); irRing(sym, 200); },
  mountain: (sym) => irFx(sym, { left: "50%", top: "-9px", marginLeft: "-4px", fontSize: "9px", lineHeight: "1" },
    [{ transform: "scale(0) rotate(0)", opacity: 0 }, { transform: "scale(1.3) rotate(90deg)", opacity: 1, offset: .5 }, { transform: "scale(0) rotate(180deg)", opacity: 0 }],
    { duration: 800, delay: 350 }, "✦"),
  bulb: (sym) => { for (let a = 0; a < 360; a += 60) irFx(sym, { left: "50%", top: "45%", width: "1px", height: "5px", background: "var(--gold)", transformOrigin: "0 0" },
    [{ transform: `rotate(${a}deg) translateY(10px) scaleY(0)`, opacity: 0 }, { transform: `rotate(${a}deg) translateY(15px) scaleY(1)`, opacity: 1, offset: .5 }, { transform: `rotate(${a}deg) translateY(20px) scaleY(.3)`, opacity: 0 }],
    { duration: 600, delay: 300 }); },
  arrow: (sym) => { for (let i = 1; i <= 3; i++) irFx(sym, { left: "0", top: "0" },
    [{ transform: "none", opacity: 0 }, { transform: `translateX(${4 * i}px)`, opacity: .5 / i, offset: .3 }, { transform: `translateX(${12 + 4 * i}px)`, opacity: 0 }],
    { duration: 450, delay: i * 40 }, IR_ICONS.arrow); },
};
// How each word of the line arrives: [frames, duration, gap between words].
const IR_WORDS = {
  you: [[{ opacity: 0, transform: "translateY(5px)" }, { opacity: 1, transform: "none" }], 320, 70],   // steps up
  heart: [[{ opacity: 0 }, { opacity: 1 }], 480, 90],                                                  // a slow, soft breath
  mountain: [[{ opacity: 0, transform: "translateY(9px)" }, { opacity: 1, transform: "none" }], 380, 60], // climbs from below
  bulb: [[{ opacity: 0 }, { opacity: .8, offset: .3 }, { opacity: .2, offset: .5 }, { opacity: 1 }], 420, 55], // flickers on
  arrow: [[{ opacity: 0, transform: "translateX(-8px)" }, { opacity: 1, transform: "none" }], 280, 45],  // moves ahead
};

// Symbols for the "how a summary reads it" lines (see meaning).
const IR_ICONS = Object.fromEntries(Object.entries({
  you: "M8 7a4 4 0 1 0 8 0a4 4 0 0 0-8 0M6 21v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2",
  heart: "M19.5 12.6 12 20l-7.5-7.4A5 5 0 1 1 12 6a5 5 0 1 1 7.5 6.6",
  mountain: "M3 20h18L14.1 5.4a2.3 2.3 0 0 0-4.2 0zM7.5 11l2 2.5 2.5-2.5 2 3 2.5-2",
  bulb: "M3 12h1m8-9v1m8 8h1M5.6 5.6l.7.7m12.1-.7-.7.7M9 16a5 5 0 1 1 6 0 3.5 3.5 0 0 0-1 3 2 2 0 0 1-4 0 3.5 3.5 0 0 0-1-3M9.7 17h4.6",
  arrow: "M5 12h14M13 18l6-6M13 6l6 6",
}).map(([k, d]) => [k, `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`]));

// One side of the card, "Upright" or "Reversed": its meaning, how a
// summary reads it, its key ideas, plus its own keywords (for the side the
// card didn't fall on, when the two sides have different ones).
function meaning(card, rev, fell) {
  const box = el("div", "details-text meaning");
  box.append(el("p", "asks-title", rev ? "Reversed" : "Upright"));
  if (hasRevKeywords(card) && rev !== fell) {
    const k = el("p", "keywords");
    fillKeywords(k, keywordsFor(card, rev));
    box.append(k);
  }
  const t = el("div");
  fillText(t, rev ? card.reversed : card.short, rev ? "" : "Add a short description for this card in cards.js.");
  box.append(t);
  // How the summary reads this side, in short.
  const r = card.inReading || {};
  // Small cards, each a gold symbol with its name under it, inside the card. Tapping
  // one lifts it and shows its full line below (the first one to start).
  const said = [
    ["you", "You", rev ? r.reversedYou : r.you],
    ["heart", "Feeling", rev ? r.reversedFeeling : r.feeling],
    ["mountain", "Challenge", (rev && r.reversedChallenge) || r.challenge],
    ["bulb", "Advice", rev ? r.reversedAdvice || r.advice : r.advice],
    ["arrow", "Action", rev ? r.reversedAction : r.action],
  ].filter(([, , x]) => (x || "").trim());
  if (said.length) {
    const dl = el("div", "in-reading");
    const row = el("div", "ir-row");
    row.setAttribute("role", "tablist");
    row.style.setProperty("--n", said.length);
    row.classList.toggle("ir-many", said.length > 4);
    const line = el("p", "ir-line");
    line.setAttribute("aria-live", "polite");
    // Picking a card plays its symbol's own small motion (IR_MOTION);
    // the line below fades out and the new one rises in.
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let swap = 0;
    // None is picked at first: the cards ask to be tapped (ir-waiting)
    // until the first pick.
    row.classList.add("ir-waiting");
    // Until then the cards float in the middle of the section, the line's
    // room hidden below them; the first pick slides them up to reveal it.
    dl.classList.add("ir-fresh");
    const pick = (b, x, icon, quiet) => {
      if (b.classList.contains("on")) return;
      row.classList.remove("ir-waiting");
      dl.classList.remove("ir-fresh");
      if (dropWatch) { dropWatch.disconnect(); dropWatch = null; }
      row.querySelectorAll(".ir-card").forEach((o) => { o.classList.remove("on"); o.setAttribute("aria-selected", "false"); });
      b.classList.add("on");
      b.setAttribute("aria-selected", "true");
      const text = cap(x.trim());
      // Same size as its hidden copy, which was shrunk to fit one line.
      const ghost = [...lines.querySelectorAll(".ir-ghost")].find((g) => g.textContent === text);
      line.style.fontSize = ghost ? ghost.style.fontSize : "";
      if (quiet || still) { line.textContent = text; return; }
      const [frames, ms] = IR_MOTION[icon];
      b.querySelector(".ir-sym svg").animate(frames, { duration: ms, easing: "ease-in-out" });
      irShimmer(b.querySelector(".ir-face"), icon);
      IR_TOUCH[icon](b.querySelector(".ir-sym"));
      const n = ++swap;
      line.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(-4px)" }], { duration: 140, easing: "ease-in", fill: "forwards" })
        .finished.then(() => {
          if (n !== swap) return;
          line.getAnimations().forEach((x) => x.cancel());
          line.textContent = "";
          const [wf, wms, gap] = IR_WORDS[icon];
          text.split(" ").forEach((w, k) => {
            if (k) line.append(" ");
            const s = el("span", "", w);
            line.append(s);
            s.animate(wf, { duration: wms, delay: k * gap, easing: "ease-out", fill: "backwards" });
          });
        });
    };
    said.forEach(([icon, name, x], i) => {
      const b = el("button", "ir-card");
      b.type = "button";
      b.setAttribute("role", "tab");
      const face = el("span", "ir-face");
      const sym = el("span", "ir-sym");
      sym.innerHTML = IR_ICONS[icon];
      face.append(el("span", "ir-clip"), sym);
      face.append(el("span", "ir-name", name));
      b.append(face);
      b.style.setProperty("--i", i);   // its turn in the beckoning wave
      b.addEventListener("click", () => pick(b, x, icon));
      row.append(b);
    });
    // The line's room is as tall as the longest of these lines (hidden
    // copies stacked under it), so switching never jumps and a short set
    // leaves no empty space.
    const lines = el("div", "ir-lines");
    said.forEach(([, , x]) => { const g = el("p", "ir-line ir-ghost", cap(x.trim())); g.setAttribute("aria-hidden", "true"); lines.append(g); });
    lines.append(line);
    dl.append(row, lines);
    // How far down the cards sit to look centred: half the line's room
    // (its height plus its top margin), kept right as the text rewraps.
    // Each line stays on one line: one too wide for the room is shrunk
    // until it fits, and fitted again whenever the room's width changes.
    let fitWidth = 0;
    const fitLines = () => {
      const w = lines.clientWidth;
      if (!w || w === fitWidth) return;
      fitWidth = w;
      lines.querySelectorAll(".ir-ghost").forEach((g) => {
        g.style.fontSize = "";
        if (g.scrollWidth > w) g.style.fontSize = parseFloat(getComputedStyle(g).fontSize) * w / g.scrollWidth * .97 + "px";
      });
      const on = [...lines.querySelectorAll(".ir-ghost")].find((g) => g.textContent === line.textContent);
      line.style.fontSize = on ? on.style.fontSize : "";
    };
    new ResizeObserver(fitLines).observe(lines);
    // The real font measures differently: fit again whenever a font arrives.
    let seen = false;   // shown once, so a later disconnect means the page left
    const refit = () => { if (!lines.isConnected) { if (seen) document.fonts.removeEventListener("loadingdone", refit); return; } seen = true; fitWidth = 0; fitLines(); };
    document.fonts.addEventListener("loadingdone", refit);
    document.fonts.ready.then(refit);
    let dropWatch = new ResizeObserver(() => {
      dl.style.setProperty("--drop", (lines.offsetHeight + parseFloat(getComputedStyle(lines).marginTop)) / 2 + "px");
    });
    dropWatch.observe(lines);
    const wrap = el("div", "ir-wrap");
    wrap.append(dl);
    box.append(wrap);
  }
  const { ideas } = ideasFor(card, rev);
  if (ideas.length) {
    const sec = el("div", "key-ideas");
    sec.append(el("p", "sub-title", "Key ideas"));
    // A list in two columns: a small diamond, then the idea with its
    // first words in gold, so the column can be skimmed by those alone.
    const ul = el("ul");
    ideas.forEach((x, i) => {
      const li = el("li");
      li.style.setProperty("--i", i);
      const [lead, rest] = ideaLead(x);
      const text = el("span", "ki-text");
      if (lead) text.append(el("span", "ki-lead", lead), " ");
      text.append(rest);
      li.append(el("span", "ki-mark", "◆"), text);
      ul.append(li);
    });
    sec.append(ul);
    box.append(sec);
    fitIdeas(ul);
    // The gold first words warm up once, one after another, when scrolled to.
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver((seen) => {
        if (!seen.some((e) => e.isIntersecting)) return;
        ul.classList.add("ki-seen");
        io.disconnect();
      }, { threshold: 0.3 });
      io.observe(ul);
    }
  }
  return box;
}
// Fewer or shorter key ideas grow their text, up to a limit, towards the
// room of eight (--ki-room in style.css). The list then ends where its text
// does, so nothing empty is left before Gaze. Fitted again when the width
// changes or a font arrives.
const KI_BASE = 0.95, KI_MAX = 1.3;   // rem
function fitIdeas(ul) {
  let width = 0, seen = false, fitted = "";
  const fit = () => {
    if (!ul.isConnected || !ul.offsetWidth) return;
    // (already fitted at this width, with these fonts)
    const now = `${ul.offsetWidth} ${document.fonts.status} ${[...document.fonts].filter((f) => f.status === "loaded").length}`;
    if (now === fitted) return;
    fitted = now;
    // Closed off while it's tried at each size, so only the list is laid out
    // again each time, not the whole page.
    const sec = ul.parentElement, was = sec.style.cssText;
    sec.style.cssText += `;height:${sec.offsetHeight}px;width:${sec.offsetWidth}px;contain:strict`;
    const room = parseFloat(getComputedStyle(ul).getPropertyValue("--ki-room")) * parseFloat(getComputedStyle(document.documentElement).fontSize) || 0;
    let tall = 0;
    const fits = (s) => { ul.style.setProperty("--ki-size", s + "rem"); return (tall = ul.offsetHeight) <= room; };
    // Every size tried means every word drawn afresh, so few are: the first
    // guess comes from how much too tall the biggest is (a text's height
    // grows with about the square of its size), then two steps closer.
    let lo = KI_BASE, hi = KI_MAX;
    if (fits(hi)) lo = hi;
    else {
      let m = Math.min(hi - 0.01, hi * Math.sqrt(room / tall));
      for (let i = 0; i < 3 && m > lo; i++) { if (fits(m)) lo = m; else hi = m; m = (lo + hi) / 2; }
    }
    ul.style.setProperty("--ki-size", lo.toFixed(3) + "rem");
    sec.style.cssText = was;
  };
  new ResizeObserver(() => {
    if (ul.offsetWidth === width) return;   // only a new width, not its own growth
    width = ul.offsetWidth;
    fit();
  }).observe(ul);
  const refit = () => { if (!ul.isConnected) { if (seen) document.fonts.removeEventListener("loadingdone", refit); return; } seen = true; fit(); };
  document.fonts.addEventListener("loadingdone", refit);
  document.fonts.ready.then(refit);
}

// Tapping a key idea brings it forward (the others dim) and lights the
// Symbols and picture tiles that share a word with it; tapping such a tile
// lights its ideas. Tap again to let go. Words are matched on their root
// ("healing" = "heal"), leaving out small common words.
const LINK_SKIP = new Set(("your with that this from what when into have been more than they them their " +
  "about over other each just still like only even some which where there here being then also without " +
  "yourself itself through cannot something everything nothing").split(" "));
const linkWords = (t) => new Set((t.toLowerCase().match(/[a-z]{4,}/g) || [])
  .filter((w) => !LINK_SKIP.has(w))
  .map((w) => { const r = w.replace(/(ings?|ed|es|s|ly|ness|ful)$/, ""); return r.length >= 4 ? r : w; }));
function linkIdeas(ul, tiles) {
  if (!ul) return;
  const lis = [...ul.children];
  const tw = tiles.map((t) => linkWords(t.textContent));
  const ties = lis.map((li) => { const w = linkWords(li.textContent); return tiles.filter((_, j) => [...w].some((x) => tw[j].has(x))); });
  const clear = () => {
    ul.classList.remove("ki-focus");
    lis.forEach((l) => l.classList.remove("on"));
    tiles.forEach((t) => t.classList.remove("ki-linked"));
  };
  const light = (ideas, lit) => {
    clear();
    ul.classList.add("ki-focus");
    ideas.forEach((l) => l.classList.add("on"));
    lit.forEach((t) => t.classList.add("ki-linked"));
  };
  lis.forEach((li, i) => {
    li.tabIndex = 0;
    li.setAttribute("role", "button");
    const go = () => (li.classList.contains("on") && ul.querySelectorAll(".on").length === 1 ? clear() : light([li], ties[i]));
    li.addEventListener("click", go);
    li.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
  });
  tiles.forEach((t) => {
    const ideas = lis.filter((_, i) => ties[i].includes(t));
    if (!ideas.length) return;
    t.classList.add("ki-tie");
    t.addEventListener("click", () => (t.classList.contains("ki-linked") ? clear() : light(ideas, [t])));
  });
}

// What's in the picture: "The thing: what it means". Only the lines its
// Symbols tiles don't already explain (pictureCovered in symbols.js).
// Built as tiles like Symbols (two across, meaning inside), so the two
// sections read as one family.
function pictureGuide(card) {
  const items = filled(card.picture).filter((t) => !pictureCovered(card.name, t)).map((t) => {
    const i = t.indexOf(": ");
    if (i < 0) return { main: t };
    const rest = t.slice(i + 2);
    return { main: t.slice(0, i), tip: rest.charAt(0).toUpperCase() + rest.slice(1) };
  });
  if (!items.length) return null;
  return { title: "Also in the picture", items, tiles: true, cols: 2, inside: true, wrap: true, cls: "picture-part" };
}

// The card's Symbols, In the picture and Gaze sections, built as in a
// reading's summary. Nothing here lights up other cards, so the tiles and
// lines only keep their tips (hover, tap or focus).
function cardLore(card, reversed) {
  const e = { card, reversed };
  // Gaze first; the page puts it right under Key ideas.
  return [gazePart([e], () => ""), oneCardSymbols(e), pictureGuide(card)].filter((p) => p && p.items.length).map((p) => {
    const sec = partSection(p, 1);
    sec.querySelectorAll("[data-cards]").forEach((x) => {
      ["data-cards", "data-head", "role", "aria-pressed", "tabindex"].forEach((k) => x.removeAttribute(k));
    });
    sec.querySelectorAll("[data-tip]").forEach((x) => (x.tabIndex = 0));
    return sec;
  });
}

// ── Related cards ───────────────────────────────────────

const PLANETS = ["Sun", "Moon", "Mercury", "Venus", "Mars", "Jupiter", "Saturn", "Uranus", "Neptune", "Pluto"];
const SIGNS = ["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio",
  "Sagittarius", "Capricorn", "Aquarius", "Pisces"];
const COURT_RANKS = ["Page", "Knight", "Queen", "King"];

const isMajor = (card) => CARDS.indexOf(card) < 22;
const rankOf = (card) => card.name.split(" of ")[0];

// The planets and signs a card's astrology names, e.g. "Mars in Aries" → Mars, Aries.
function starsOf(card) {
  const a = (card.correspondences || {}).astrology || "";
  return [...PLANETS, ...SIGNS].filter((w) => new RegExp(`\\b${w}\\b`).test(a));
}

// Each number of the Minor Arcana is one lesson, met in four parts of
// life: its name, and how each suit shows it.
const NUMBER_LESSONS = {
  1: ["Aces", "potential", { Wands: "the first spark of a passion", Cups: "the first stirring of a feeling", Swords: "the first wisp of an idea", Pentacles: "the first seed of something real" }],
  2: ["Twos", "balance", { Wands: "keeping your drive pointed one way", Cups: "the bond you keep with your own heart", Swords: "two sides of your mind held in a truce", Pentacles: "juggling, and knowing which ball can drop" }],
  3: ["Threes", "connection", { Wands: "gathering your scattered energy into one direction", Cups: "letting joy be shared, and burdens halved", Swords: "telling yourself hard truths kindly", Pentacles: "work that is its own reward" }],
  4: ["Fours", "a pause", { Wands: "a first stage finished, and a rest", Cups: "a routine that can turn stale", Swords: "a truce, and time to recover", Pentacles: "holding on so tightly that nothing new can come" }],
  5: ["Fives", "struggle", { Wands: "competition that tests your nerve", Cups: "a loss that hides what remains", Swords: "a defeat that teaches you your limits", Pentacles: "hard times, and help found again" }],
  6: ["Sixes", "rebalancing and giving", { Wands: "a victory you let yourself enjoy", Cups: "remembering what the past taught you", Swords: "a change of scene that clears the mind", Pentacles: "giving and receiving, starting with yourself" }],
  7: ["Sevens", "choices", { Wands: "courage, with fear as a warning light", Cups: "telling real options from illusions", Swords: "choosing your methods with care", Pentacles: "risking more, or tending what you have" }],
  8: ["Eights", "rebalancing yourself", { Wands: "everything moving once the way is clear", Cups: "leaving what no longer fills you", Swords: "a trap of your own thinking, undone by calm", Pentacles: "dedication to growing your skill" }],
  9: ["Nines", "the inner self", { Wands: "the inner stamina for one last try", Cups: "contentment that comes from within", Swords: "fears that grow too big in the dark", Pentacles: "a self-made abundance, enjoyed" }],
  10: ["Tens", "a cycle completed", { Wands: "knowing when to ask for help, or set the load down", Cups: "a peace within that reaches those you love", Swords: "an ending that clears the way for dawn", Pentacles: "a legacy passed on" }],
};
// The court ranks: the same four characters in every suit, and in everyone.
const RANK_LESSONS = {
  Page: "The curious child in you",
  Knight: "The restless traveller in you",
  Queen: "The part of you that grows things slowly, by trial and error",
  King: "The part of you that plans and decides",
};
const suitName = (card) => card.name.split(" of ")[1] || "";

// Groups of cards linked to this one: by number (or rank) and by the stars.
function relatedGroups(card) {
  const deck = activeDeck().filter((c) => c !== card);
  const groups = [];
  if (card.court) {
    const rank = rankOf(card);
    groups.push({ title: `The other ${rank}s`, note: RANK_LESSONS[rank] || "",
      cards: deck.filter((c) => c.court && rankOf(c) === rank) });
  } else {
    const n = (card.correspondences || {}).number;
    const lesson = !isMajor(card) && NUMBER_LESSONS[+n];
    const cards = n ? deck.filter((c) => !c.court && (c.correspondences || {}).number === n) : [];
    if (lesson) {
      groups.push({ title: `The ${lesson[0]}: ${lesson[1]}`, note: `In ${suitName(card)}: ${lesson[2][suitName(card)]}.`, cards });
    } else if (n) groups.push({ title: `Also number ${n}`, cards });
  }
  const stars = starsOf(card);
  if (stars.length) {
    // A Minor card is linked to the Major cards of its planet and sign, and the other way round.
    const linked = deck.filter((c) => (isMajor(card) || isMajor(c)) && starsOf(c).some((s) => stars.includes(s)));
    const names = stars.map((s) => (s === "Sun" || s === "Moon" ? `the ${s}` : s));
    groups.push({ title: `Under ${names.join(" and ")}`, cards: linked });
  }
  return groups.filter((g) => g.cards.length);
}

function relatedCards(card) {
  const groups = relatedGroups(card);
  if (!groups.length) return null;
  const box = el("div", "details-text related");
  box.append(el("p", "asks-title", "Related cards"));
  groups.forEach((g) => {
    box.append(el("p", "related-title", g.title));
    if (g.note) box.append(el("p", "related-note", g.note));
    const row = el("div", "related-row");
    g.cards.forEach((c, i) => {
      const b = el("button", "related-card");
      const pic = el("div", "related-pic");
      const face = cardFace(c, true);
      face.style.height = "100%";
      pic.append(face);
      b.append(pic, el("span", "related-name", c.name));
      b.addEventListener("click", () => openDetails(g.cards.map((x) => detailsItem(x)), i));
      row.append(b);
    });
    box.append(row);
  });
  return box;
}

// ── The journeys ────────────────────────────────────────
// A card's scene in its journey, between the card it comes from and the
// one it leads to. The Majors are the Fool's journey (the World leads back
// to the Fool); each suit is its own, Ace to King (the King leads back to
// the Ace). Tap either card to open its page.
function journeyBox(card) {
  const st = card.story;
  const k = CARDS.indexOf(card);
  if (!st || k < 0) return null;
  const first = k < 22 ? 0 : 22 + Math.floor((k - 22) / 14) * 14;
  const size = k < 22 ? 22 : 14;
  // (Each Ace is one of the four tools the Magician laid out for the Fool.)
  const prev = k > first ? CARDS[k - 1] : k >= 22 ? CARDS[1] : null;
  const next = CARDS[first + ((k - first + 1) % size)];
  // Laid out top to bottom: the scene as one wide paragraph; a road from the
  // card before to the card after, this card's name at its middle; then the
  // two cards' lines in columns. It plays once, in story order, when scrolled
  // to: past (left card, solid line, a light travelling in), present (the
  // name, the scene), future (a dashed line, the right card).
  const box = el("div", "details-text journey");
  box.append(el("p", "asks-title", k < 22 ? "The journey" : `The journey of ${card.name.split(" of ")[1]}`));
  box.append(el("p", "journey-scene", st.scene));
  const side = (c, cls) => {
    if (!c) return el("span", `journey-side ${cls} journey-start`, "The start");
    const b = el("button", `journey-side ${cls}`);
    const face = cardFace(c, true);
    face.style.height = "100%";
    b.append(face);
    b.setAttribute("aria-label", c.name);
    b.addEventListener("click", () => openDetails([detailsItem(c)]));
    return b;
  };
  const path = el("div", "journey-path");
  path.append(el("span", "journey-name", card.name), el("span", "journey-past"),
    el("span", "journey-future"), el("span", "journey-spark"), el("span", "journey-now"),
    el("span", "journey-when past", "past"), el("span", "journey-when future", "future"));
  const row = el("div", "journey-row");
  row.append(side(prev, "past"), path, side(next, "future"));
  box.append(row);
  const cols = el("div", "journey-cols");
  const col = (c, text, cls) => {
    const d = el("div", `journey-col ${cls}`);
    d.append(el("p", "journey-col-name", c ? c.name : "The start"), el("p", "journey-text", text));
    return d;
  };
  cols.append(col(prev, st.from, "past"), el("span", "journey-sep"), col(next, st.to, "future"));
  box.append(cols);
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((seen) => {
      if (!seen.some((e) => e.isIntersecting)) return;
      box.classList.add("journey-play");
      io.disconnect();
    }, { threshold: 0.35 });
    io.observe(box);
  } else box.classList.add("journey-play");
  return box;
}

// ── Your draws and your notes, on the card's page ───────

// Right under Also in the picture, built the same way (partSection), so it
// takes that section's width and type sizes on every screen: one row,
// "Drawn / 4 times", "Reversed / 2 times", "Last / 2 days ago".
function cardHistory(card) {
  const draws = drawsOf(card);
  if (!draws.length) {
    const box = el("section", "summary-part card-history");
    box.append(el("p", "asks-title", "Your draws"), el("p", "empty-note", "Not drawn yet"));
    return box;
  }
  const times = (n) => (n === 1 ? "Once" : `${n} times`);
  const rev = draws.filter((d) => d.rev).length;
  // Just the values, no labels, in shimmering gold.
  const items = [{ main: times(draws.length) },
    ...(rev ? [{ main: `${rev} reversed` }] : []),
    { main: agoText(draws[0].t) }];
  return partSection({ title: "Your draws", items, tiles: true, cols: items.length, inside: true,
    cls: "picture-part card-history" }, 1);
}

// "Today", "Yesterday", "3 days ago", "2 weeks ago", "5 months ago", "a year ago".
function agoText(t) {
  const day = (x) => { const d = new Date(x); return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5; };
  const n = day(Date.now()) - day(t);
  if (n <= 0) return "Today";
  if (n === 1) return "Yesterday";
  const [k, unit] = n < 14 ? [n, "day"] : n < 60 ? [Math.round(n / 7), "week"]
    : n < 365 ? [Math.round(n / 30.44), "month"] : [Math.max(1, Math.round(n / 365.25)), "year"];
  return `${k === 1 ? (unit === "year" ? "A" : "1") : k} ${unit}${k === 1 ? "" : "s"} ago`;
}

// A button that opens into a text box. Saves as you type.
function notesBox(card) {
  return noteBox({ get: () => noteFor(card), set: (text) => saveNote(card, text),
    placeholder: "What does this card mean to you?" });
}

// The same box for anything: get() gives the saved text, set(text) saves it
// and says whether that worked. add/has/close: the button's words.
function noteBox({ get, set, placeholder, add = "Add a note", has: hasWord = "Your note", close = "Close note" }) {
  const box = el("div", "note-box");
  // A quiet gold-hairline bar with a drawn quill and the words in italics.
  const btn = el("button", "note-toggle");
  btn.innerHTML = `<svg viewBox="0 0 24 24" width="21" height="21" aria-hidden="true"><path d="M20 4c-6 1-10.5 5-13 11l-1.5 5M7 15c3 0 6-1 8-3M9.5 11.5c2 0 4-.5 5.5-1.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg><span></span>`;
  const word = btn.querySelector("span");
  const preview = el("p", "note-preview");
  const area = el("textarea", "note-area");
  const status = el("p", "note-status");
  area.placeholder = placeholder;
  area.rows = 5;
  area.value = get();
  area.hidden = status.hidden = true;

  const refresh = () => {
    const has = area.value.trim();
    word.textContent = area.hidden ? (has ? hasWord : add) : close;
    btn.classList.toggle("open", !area.hidden);
    btn.setAttribute("aria-expanded", String(!area.hidden));
    preview.textContent = has;
    preview.hidden = !area.hidden || !has;
  };
  let timer = null;
  const save = () => {
    clearTimeout(timer);
    status.textContent = set(area.value) ? "Saved on this device" : "Couldn't save the note";
  };
  btn.addEventListener("click", () => {
    area.hidden = status.hidden = !area.hidden;
    refresh();
    if (!area.hidden) area.focus();
  });
  area.addEventListener("input", () => {
    status.textContent = "…";
    clearTimeout(timer);
    timer = setTimeout(save, 500);
  });
  area.addEventListener("blur", () => { save(); refresh(); });
  refresh();
  box.append(btn, preview, area, status);
  return box;
}

// ── The card's page ─────────────────────────────────────
// A page shows one card from a list (a reading, the card list, related
// cards…); swipe, or use the arrows, to move through the list.

function detailsItem(card, reversed = false, label = "", question = "") {
  return { card, reversed, label, question };
}

// On a wide screen the page has two columns: the card and what identifies
// it on the left (staying in view), and its meanings and the rest on the
// right. On a phone the two simply stack.
function detailsBody({ card, reversed, label, question, reading }) {
  const body = el("div", "details-body two-col card-page");
  const side = el("div", "col-side"), main = el("div", "col-main");
  body.append(side, main);
  const pic = el("div", "details-card");
  const face = cardFace(card, false, reversed);
  face.style.height = "100%";
  pic.append(face);
  side.append(pic);

  if (label) side.append(el("p", "pos-label", label));
  if (question) side.append(el("p", "pos-question", question));
  side.append(el("h2", "", card.name));
  const hasRev = !!(card.reversed || "").trim();
  let shown = !!reversed;   // the way the card is shown: as it fell, or turned by the switch
  // A card with a reversed meaning gets a switch to turn it round; the
  // card, the keywords under its name and the order of its meanings follow.
  const sw = hasRev ? el("div", "side-switch") : null;
  if (sw) {
    sw.setAttribute("role", "group");
    sw.setAttribute("aria-label", "Card position");
    side.append(sw);
  } else if (reversed) side.append(el("p", "reversed-note", "Reversed"));
  // The keywords for the way the card is shown always sit under the name;
  // the other side's go with its meaning, if they differ.
  const keywords = el("p", "keywords");
  side.append(keywords);
  // The line to carry with you follows the way the card is shown.
  const carry = (card.line || "").trim() ? el("p", "carry-line") : null;
  if (carry) side.append(carry);
  side.append(correspondences(card));

  // The card's question, for the way the card is shown (see show() below):
  // one line across the whole page, the last thing on it.
  const asks = el("div", "asks card-ask");

  // A one-card reading with a theme: the card read in its place, first.
  if (reading) {
    const box = el("div", "details-text theme-reading");
    box.append(el("p", "asks-title", reading.title));
    box.append(el("p", "", reading.text));
    main.append(box);
  }
  // The meaning for the way the card is shown, upright or reversed.
  const meanings = el("div", "meanings");
  main.append(meanings);
  // Its symbols and gaze, as a reading's summary shows them (js/summary.js);
  // they follow the way the card is shown.
  const lore = el("div", "card-lore");
  // Your draws sit right under Gaze, then the Journey, then the picture.
  [cardHistory(card), journeyBox(card), lore].forEach((part) => part && main.append(part));
  const btns = sw ? [false, true].map((r) => {
    const b = el("button", "side-btn", r ? "Reversed" : "Upright");
    b.addEventListener("click", () => { if (r !== shown) { show(r, true); requestAnimationFrame(fit); } });
    sw.append(b);
    return b;
  }) : [];
  function show(r, animate) {
    shown = r;
    face.classList.toggle("reversed", r);
    btns.forEach((b, i) => b.setAttribute("aria-pressed", String(!!i === r)));
    keywords.textContent = "";
    fillKeywords(keywords, keywordsFor(card, r));
    if (carry) carry.textContent = lineFor(card, r);
    // Only the side being shown; the switch brings up the other.
    // Gaze goes in the meaning's own block, right under Key ideas, so it
    // stays with them in the same column on wide screens too.
    const parts = cardLore(card, r);
    const gaze = parts.filter((p) => p.classList.contains("gaze-one"));
    meanings.replaceChildren(meaning(card, r && hasRev, r && hasRev), ...gaze);
    lore.replaceChildren(...parts.filter((p) => !gaze.includes(p)));
    linkIdeas(meanings.querySelector(".key-ideas ul"), [...lore.querySelectorAll(".tile")]);
    fillQuestions(asks, questionsFor(card, r && hasRev));
    if (animate && !calm) {
      face.animate([{ transform: `rotate(${r ? 0 : 180}deg)` }, { transform: `rotate(${r ? 180 : 360}deg)` }],
        { duration: 450, easing: "ease-in-out" });
      [keywords, meanings, ...(carry ? [carry] : [])].forEach((x) => x.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300 }));
    }
  }
  show(shown, false);

  if ((card.details || "").trim()) {
    const text = el("div", "details-text");
    fillText(text, card.details, "");
    main.append(text);
  }
  // The question comes last: it ends the page.
  const notes = notesBox(card);
  [relatedCards(card), notes, asks]
    .forEach((part) => part && main.append(part));
  // Wide screens: the parts flow down two columns in order, so Notes would
  // always end the right one. It moves to the end of the left one when
  // that leaves the two columns more even.
  const fit = () => {
    if (!main.isConnected || notes.contains(document.activeElement)) return;
    main.insertBefore(notes, asks);
    const parts = () => [...main.children].filter((c) => c !== asks);
    const x0 = main.getBoundingClientRect().left;
    const right = parts().find((c) => c.getBoundingClientRect().left - x0 > 40);
    if (!right || right === notes || notes.getBoundingClientRect().left - x0 < 40) return;
    const tallest = () => Math.max(...parts().map((c) => c.getBoundingClientRect().bottom));
    const before = tallest();
    main.insertBefore(notes, right);
    if (tallest() >= before) main.insertBefore(notes, asks);
  };
  requestAnimationFrame(fit);
  document.fonts?.ready.then(fit);
  window.addEventListener("resize", fit);
  return body;
}

// magic: a one-card reading's page, opened as the summaries are: through
// the arcane portal ("later": built now, shown by sheet.appear; see
// summonSummary), and back to the table by fire (vanishWithMagic).
function openDetails(items, index = 0, magic = false) {
  const sheet = el("div", `sheet details${items.length > 1 ? " sideways" : ""}`);   // (sideways: a slide turns to the next card)
  const bar = el("header", "bar");
  const back = el("button");
  const count = el("span", "bar-title count");
  const nav = el("span", "bar-nav");
  // Drawn chevrons, so they sit exactly in the middle of the circle.
  const chevron = (d) => `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const prev = el("button", "nav-btn");
  const next = el("button", "nav-btn");
  prev.innerHTML = chevron("M14.5 6l-6 6 6 6");
  next.innerHTML = chevron("M9.5 6l6 6-6 6");
  prev.setAttribute("aria-label", "Previous card");
  next.setAttribute("aria-label", "Next card");
  nav.append(prev, next);
  nav.hidden = items.length < 2;
  bar.append(pageNav(back), count, nav);

  let i = index;
  let body = detailsBody(items[i]);
  const update = () => {
    count.textContent = items.length > 1 ? `${i + 1} of ${items.length}` : "";
    prev.disabled = i === 0;
    next.disabled = i === items.length - 1;
  };

  let moving = false;
  async function go(step) {
    const to = i + step;
    if (moving || to < 0 || to >= items.length) return;
    moving = true;
    document.activeElement?.blur();   // saves a note being written
    const old = body;
    await old.animate(
      [{ transform: "none", opacity: 1 }, { transform: `translateX(${-step * 40}px)`, opacity: 0 }],
      { duration: calm ? 1 : 160, easing: "ease-in" }
    ).finished;
    i = to;
    body = detailsBody(items[i]);
    old.replaceWith(body);
    sheet.scrollTop = 0;
    update();
    await body.animate(
      [{ transform: `translateX(${step * 40}px)`, opacity: 0 }, { transform: "none", opacity: 1 }],
      { duration: calm ? 1 : 200, easing: "ease-out" }
    ).finished;
    moving = false;
  }
  sheet.go = go;
  prev.addEventListener("click", () => go(-1));
  next.addEventListener("click", () => go(1));

  // Swipe left or right, but not while typing a note or scrolling a row of cards.
  let start = null;
  sheet.addEventListener("touchstart", (e) => {
    const t = e.touches[0];
    start = e.touches.length === 1 && t.clientX > SLIDE.edge && !e.target.closest("textarea, .related-row")
      ? { x: t.clientX, y: t.clientY } : null;
  }, { passive: true });
  sheet.addEventListener("touchend", (e) => {
    if (!start || items.length < 2) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - start.x, dy = t.clientY - start.y;
    start = null;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) go(dx < 0 ? 1 : -1);
  });

  update();
  sheet.append(bar, body);
  document.body.append(sheet);
  if (magic) {
    if (magic === "later") sheet.appear = (C) => appearWithMagic(sheet, body, C);
    else if (!calm) appearWithMagic(sheet, body);
    else slideIn(sheet);
    back.addEventListener("click", async () => {
      document.activeElement?.blur();
      await (!calm ? vanishWithMagic(sheet) : slideOut(sheet));
      sheet.remove();
    });
    return sheet;
  }
  // Opened by tapping a card: the page blooms out of it, and goes back into it.
  const tap = takeTap();
  if (tap) bloomFrom(sheet, body, tap);
  else slideIn(sheet);
  back.addEventListener("click", async () => {
    document.activeElement?.blur();
    await (tap && !calm ? closeInto(sheet, tap) : slideOut(sheet));
    sheet.remove();
  });
  return sheet;
}

// A card's page opening out of the card that was tapped: the card falls in
// on itself, its centre becoming a black hole (collapseInto, in
// js/rune-ring.js), and the page opens out of the hole (holeOpen). Back:
// the page closes into a hole there, and the card re-forms out of it (holeClose).
function bloomFrom(sheet, body, tap) {
  tap.ring.remove();   // (the hole does it all: no ring of runes)
  tap.look = tap.glow?.classList?.contains("cface") ? tap.glow : tap.card;
  const { ms, at, hole } = collapseInto(tap.card, tap.look);
  holeOpen(sheet, at, body.children, ms, hole);
}
function closeInto(sheet, tap) {
  return holeClose(sheet, tap.card, tap.look, tap.glow);
}

// The arrow keys move through the cards on the page in front.
document.addEventListener("keydown", (e) => {
  if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
  if (e.target.closest?.("textarea, input")) return;
  const top = [...document.querySelectorAll(".sheet.details")]
    .sort((a, b) => b.style.zIndex - a.style.zIndex)[0];
  top?.go(e.key === "ArrowLeft" ? -1 : 1);
});

// With a mouse (rather than a touch screen).
const canHover = matchMedia("(hover: hover) and (pointer: fine)").matches;
