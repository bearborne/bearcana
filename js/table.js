// The card table: shuffle, fan, pick and turn.
// Part of the app; the files in js/ load in the order listed in index.html.

// ── 2. The table ────────────────────────────────────────

let readingsCast = 0;   // readings started since the app opened

function startReading(spread, from) {
  if (swapping) return;
  const n = spread.positions.length;
  const deck = activeDeck();
  if (deck.length < n) {
    alert(`This spread needs ${n} cards, but the deck only has ${deck.length}.`);
    return;
  }
  // base: the spread as chosen; spread: the one in use, with a theme's
  // questions laid over it once one is chosen (see applyTheme).
  // quick: after the first reading since the app opened, the motes and the
  // fan opening play much faster (see castSpread, moteToDeck and fanOut).
  S = { spread, base: spread, theme: null, question: "", n, deck, slots: [], picked: 0, revealed: 0, phase: "shuffle", quick: readingsCast++ > 0 };
  resetMagic();

  // The spread's cards leap out of the button you tapped and fly to their
  // places on the table as it appears (see castSpread).
  if (from && !calm) castSpread(from, n);
  else swapScreen($("home"), $("table"));
  $("endActions").hidden = true;
  $("themeBtn").disabled = false;

  const slots = $("slots");
  slots.innerHTML = "";
  slots.classList.add("hush");   // (no glints on laid cards until all are laid: see landed)
  slots.dataset.count = Math.min(n, 5);
  layoutSlots();
  spread.positions.forEach((pos, i) => {
    const s = el("div", "slot");
    const box = el("div", "slot-card");
    // The card's name and its key word appear here once it's turned over.
    const nameEl = el("div", "slot-name", " ");
    const kwEl = el("div", "slot-kw", " ");
    // A theme's place name, inside the empty slot until a card covers it.
    const placeEl = el("div", "slot-place");
    box.append(placeEl);
    s.append(box, nameEl, kwEl);
    slots.append(s);
    const slot = { box, nameEl, kwEl, placeEl, card: null, reversed: false, tcard: null, flipped: false, i };
    S.slots.push(slot);
    // An empty place can be tapped to choose its card by hand (choose-card.js).
    box.classList.add("open-slot");
    box.setAttribute("role", "button");
    box.tabIndex = 0;
    box.setAttribute("aria-label", `Choose the card for ${pos.label}`);
    const ask = () => { if (!slot.card) openChooser(slot); };
    box.addEventListener("click", ask);
    box.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); ask(); } });
  });
  applyTheme(null);
  // A one-card reading takes a question of your own, beside the card (see buildAsk).
  if (n === 1) buildAsk(slots.firstElementChild);

  const pile = $("deck");
  pile.innerHTML = "";
  pile.hidden = false;
  for (let i = 0; i < DECK_LOOK; i++) {
    const c = el("div", "cback");
    c.style.setProperty("--i", i);   // (its place in the pile: see .deck .cback)
    pile.append(c);
  }
  // The deck wakes once the last mote has come down into it (moteToDeck);
  // in case none comes (no cast to this table), it wakes anyway.
  const waking = S;
  setTimeout(() => { if (S === waking) wakeDeck(); }, 2600 + n * 60);
  $("fan").innerHTML = "";
  // Once the spread has landed, while nothing moves, ready the circle's
  // light for the first pick (see prepareMagic).
  const reading = S;
  setTimeout(() => {
    const go = () => { if (S === reading && S.phase === "shuffle") prepareMagic(); };
    window.requestIdleCallback ? requestIdleCallback(go, { timeout: 600 }) : go();
  }, 1300);
  $("hint").textContent = " ";   // (the deck opens by itself: see wakeDeck)
  $("hint").classList.remove("dim");
}

// ── Casting the spread ──────────────────────────────────
// Tapping a spread on the home screen: the other buttons step back while
// the chosen one flares, and the little card backs drawn on it come alive:
// they leap up out of the fan, fanning wider and glowing, while home
// fades. As the table appears, each card flies in an arc to its own place,
// one after another, growing to its full size and straightening from its
// tilt on the way, then drops level onto its dotted place for the last
// stretch and settles exactly on it. There it melts into the place: its
// gold lines fade, leaving its glowing dotted outline on the place's own,
// which lights up gold for a moment. The places are then ready for the
// cards you'll pick. (The cards are drawn in gold lines only, with no fill,
// so nothing is left to fade to emptiness.)
// (Each card changes its real width and height rather than being scaled,
// so it stays sharp at every size: a scaled-up picture blurs.)
function castSpread(btn, n) {
  swapping = true;   // (no second tap meanwhile; swapScreen carries it on)
  const list = $("spreadList");
  list.classList.add("chosen");
  btn.classList.add("pick");
  $("home").classList.add("casting");   // (the card-of-the-day deck rests: see #home.casting)
  const fan = btn.querySelector(".spread-fan");
  const fr = fan.getBoundingClientRect(), u = fr.width / 46;   // the fan's drawing is 46 wide (see spreadFan)
  const w = 11 * u, h = 18 * u, big = 1.8;
  const tilt = n === 1 ? 0 : Math.min(14, 5 + n * 3);
  const glow = (g) => `0 0 ${4 + 5 * g}px rgba(255, 200, 110, ${0.22 + 0.22 * g})`;   // a soft glow, not a halo
  const cards = [];
  for (let k = 0; k < n; k++) {
    // Where spreadFan drew this card, on screen.
    const a = n === 1 ? 0 : -tilt + (2 * tilt * k) / (n - 1);
    const x = fr.left + (23 + (k - (n - 1) / 2) * 3.2) * u, y = fr.top + (18 + Math.abs(a) * 0.12) * u;
    const f = el("div", "cast-card");
    const back = el("div", "cast-back");
    const frame = el("span", "cast-frame"), orb = el("span", "cast-orb");
    back.append(frame, orb);
    f.append(back);
    Object.assign(f.style, { left: `${x}px`, top: `${y}px`, zIndex: 9500 });
    document.body.append(f);
    // The leap: up and out of the button, fanning wider, growing, glowing.
    const jx = (k - (n - 1) / 2) * w * big * Math.min(1.15, 6 / n), jy = -h * 1.7 - Math.cos((a * Math.PI) / 60) * h * 0.4;
    const jump = { transform: `translate(${jx}px, ${jy}px) translate(-50%, -50%) rotate(${a * 2}deg)`,
      width: `${w * big}px`, height: `${h * big}px`, boxShadow: glow(1), opacity: 1 };
    f.animate([
      { transform: `translate(0, -2px) translate(-50%, -50%) rotate(${a}deg)`, width: `${w}px`, height: `${h}px`, boxShadow: glow(0), opacity: 1 },
      jump,
    ], { duration: 320, delay: k * 30, easing: "cubic-bezier(.2, .9, .3, 1.15)", fill: "both", id: "exact" });   // (held there until it flies)
    cards.push({ f, back, frame, orb, x, y, jump, a });
  }
  // The drawn fan empties as its cards leave it.
  fanRest(btn);
  fan.style.opacity = 0;

  // A moment for the choice (and the leap) to show, then home fades.
  setTimeout(() => swapScreen($("home"), $("table"), () => {
    fan.style.opacity = "";   // (home is hidden now: all back as it was, for next time)
    list.classList.remove("chosen");
    btn.classList.remove("pick");
    $("home").classList.remove("casting");
    const reading = S;
    cards.forEach((c, k) => {
      const slot = reading?.slots[k];
      if (!slot) { c.f.remove(); return; }
      const t = slot.box.getBoundingClientRect();
      const dx = t.left + t.width / 2 - c.x, dy = t.top + t.height / 2 - c.y;
      const ms = 560, wait = 40 + k * 55, lift = Math.min(70, Math.abs(dy) * 0.4 + 30);
      const sway = c.a === 0 ? (k % 2 ? 3 : -3) : -c.a * 0.4;   // a slight lean the other way, mid-arc
      // An arc up and over, straightening as it goes; then a short, level
      // drop onto its place, already upright and at its full size.
      c.f.animate([
        c.jump,
        { transform: `translate(${dx * 0.5}px, ${Math.min(dy * 0.5, dy) - lift}px) translate(-50%, -50%) rotate(${sway}deg)`,
          width: `${(w * big + t.width) / 2}px`, height: `${(h * big + t.height) / 2}px`, boxShadow: glow(1.4), opacity: 1, offset: 0.45 },
        { transform: `translate(${dx}px, ${dy - 14}px) translate(-50%, -50%) rotate(0deg)`,
          width: `${t.width}px`, height: `${t.height}px`, boxShadow: glow(1.2), opacity: 1, offset: 0.8 },
        { transform: `translate(${dx}px, ${dy}px) translate(-50%, -50%) rotate(0deg)`,
          width: `${t.width}px`, height: `${t.height}px`, boxShadow: glow(1), opacity: 1 },
      ], { duration: ms, delay: wait, easing: "cubic-bezier(.4, .05, .3, 1)", fill: "forwards", id: "exact" });
      // The landing: the card's inner frame grows out until it lies exactly
      // on the place's dotted line, and becomes it (the card's own outline
      // fading as it comes); the place lights up gold and settles back to
      // rest. Its circle gathers into a mote of light and flies down into
      // the deck, which glows as it arrives: the place now waits for a card
      // from the deck.
      setTimeout(() => {
        if (S !== reading || !slot.box.isConnected) { c.f.remove(); return; }
        // If the place has moved meanwhile (the phone's address bar resizing
        // the screen, say), glide the last few pixels onto where it is now.
        const n = slot.box.getBoundingClientRect();
        const nx = n.left + n.width / 2 - c.x, ny = n.top + n.height / 2 - c.y;
        const off = Math.abs(nx - dx) + Math.abs(ny - dy) + Math.abs(n.width - t.width);
        if (off > 1) {
          c.f.animate([{ transform: `translate(${nx}px, ${ny}px) translate(-50%, -50%)`, width: `${n.width}px`, height: `${n.height}px` }],
            { duration: 140, easing: "ease-out", fill: "forwards" });
        }
        const lag = off > 1 ? 120 : 0;
        // The frame grows out onto the place's line, as the card's outline gives way to it.
        c.frame.animate([
          { top: "10%", bottom: "10%", left: "16%", right: "16%", borderRadius: "2px", borderColor: "rgba(201, 169, 110, .5)", opacity: 1 },
          { top: "-1px", bottom: "-1px", left: "-1px", right: "-1px", borderRadius: "7px", borderColor: "rgba(255, 225, 160, .95)", opacity: 1, offset: 0.7 },
          { top: "-1px", bottom: "-1px", left: "-1px", right: "-1px", borderRadius: "7px", borderColor: "rgba(255, 225, 160, .95)", opacity: 0 },
        ], { duration: 560, delay: lag, easing: "cubic-bezier(.3, .7, .3, 1)", fill: "forwards" });
        c.back.animate([{ borderColor: "rgba(214, 182, 122, .95)" }, { borderColor: "rgba(214, 182, 122, 0)" }],
          { duration: 300, delay: lag + 60, easing: "ease-out", fill: "forwards" });
        slot.box.animate([
          { borderColor: "rgba(201, 169, 110, .3)", boxShadow: "0 0 0 0 rgba(255, 200, 110, 0)" },
          { borderColor: "rgba(255, 225, 160, .95)", boxShadow: "0 0 10px rgba(255, 200, 110, .35)", offset: 0.3 },
          { borderColor: "rgba(201, 169, 110, .3)", boxShadow: "0 0 0 0 rgba(255, 200, 110, 0)" },
        ], { duration: 1100, delay: lag + 300, easing: "ease-out" });
        // The circle gathers into a mote and goes down into the deck.
        const gather = reading.quick ? 110 : 260;
        c.orb.animate([
          { transform: "translate(-50%, -50%) scale(1)", boxShadow: "0 0 0 rgba(255, 220, 150, 0)" },
          { transform: "translate(-50%, -50%) scale(.18)", boxShadow: "0 0 10px 3px rgba(255, 220, 150, .9)" },
        ], { duration: gather, delay: lag, easing: "ease-in", fill: "forwards" });
        setTimeout(() => {
          c.orb.style.visibility = "hidden";
          if (S === reading) moteToDeck(c.orb, k);
        }, lag + gather);
        setTimeout(() => c.f.remove(), lag + 620);
      }, wait + ms);
    });
  }), calm ? 0 : 200);
}

// A mote of light from a landed card's circle, flying in an arc down into
// the deck, which glows as it arrives (one after another, as the cards land).
function moteToDeck(from, k) {
  const pile = $("deck");
  if (!pile || pile.hidden) return;
  const a = from.getBoundingClientRect(), b = pile.getBoundingClientRect();
  const sx = a.left + a.width / 2, sy = a.top + a.height / 2;
  const ex = b.left + b.width / 2, ey = b.top + b.height * 0.45;
  const m = el("span", "deck-mote");
  Object.assign(m.style, { left: `${sx}px`, top: `${sy}px`, zIndex: 9600 });
  document.body.append(m);
  const dx = ex - sx, dy = ey - sy, bend = (k % 2 ? 1 : -1) * Math.min(60, Math.abs(dx) * 0.35 + 20);
  const ms = S?.quick ? 230 : 520;
  m.animate([
    { transform: "translate(-50%, -50%) scale(1)", opacity: 1 },
    { transform: `translate(calc(-50% + ${dx * 0.5 + bend}px), calc(-50% + ${dy * 0.45}px)) scale(.9)`, opacity: 1, offset: 0.5 },
    { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(.4)`, opacity: 0.2 },
  ], { duration: ms, easing: "cubic-bezier(.5, 0, .4, 1)", fill: "forwards" });
  setTimeout(() => {
    m.remove();
    const top = pile.lastElementChild;
    top?.animate([
      { boxShadow: "0 4px 12px rgba(0, 0, 0, .45), 0 0 0 rgba(255, 210, 130, 0)" },
      { boxShadow: "0 4px 12px rgba(0, 0, 0, .45), 0 0 16px 4px rgba(255, 210, 130, .55)", offset: 0.3 },
      { boxShadow: "0 4px 12px rgba(0, 0, 0, .45), 0 0 0 rgba(255, 210, 130, 0)" },
    ], { duration: 700, easing: "ease-out" });
    if (S && k === S.n - 1) wakeDeck();
  }, ms);
}

// With all the light gathered in it, the deck opens by itself into the
// fan (spreadDeck), as the last mote's glow fades.
function wakeDeck() {
  const pile = $("deck");
  if (!pile || pile.hidden || !S || S.phase !== "shuffle") return;
  const reading = S;
  setTimeout(() => { if (S === reading) spreadDeck(); }, calm || S.quick ? 0 : 250);
}

// How many cards go in each row. Every spread, of any size, fits on one
// screen with the deck: the cards shrink to the room left over rather
// than the page ever needing a scroll (see .slots in style.css).
function slotGrid(n, wide = innerWidth >= 700) {
  const cols = wide
    ? (n <= 6 ? n : Math.ceil(n / Math.ceil(n / 6)))
    : (n <= 3 ? n : n === 4 ? 2 : Math.min(5, Math.ceil(n / 2)));
  return { cols, rows: Math.ceil(n / cols) };
}
function layoutSlots() {
  if (!S) return;
  const { cols, rows } = slotGrid(S.n);
  $("slots").style.setProperty("--cols", cols);
  $("slots").style.setProperty("--rows", rows);
}
addEventListener("resize", layoutSlots);

// ── Spread the cards ────────────────────────────────────
// Once the deck has woken (see wakeDeck) it shuffles itself (instantly,
// out of sight) and opens into a fan to pick from. Tapping it before
// then opens it at once.

$("deck").addEventListener("click", () => spreadDeck());

// Right-click the deck (or the fan, before any card is drawn), or hold a
// finger on it for 2 seconds: a quick reading (see quickReading).
// (On a phone the browser's own long-press menu fires sooner: it's kept away.)
[$("deck"), $("fan")].forEach((n) => {
  let hold = null, x0 = 0, y0 = 0, touch = false;
  const stop = () => { clearTimeout(hold); hold = null; };
  n.addEventListener("pointerdown", (e) => {
    touch = e.pointerType !== "mouse";
    if (!touch) return;
    x0 = e.clientX; y0 = e.clientY;
    stop();
    hold = setTimeout(() => { hold = null; quickReading(); }, 2000);
  });
  n.addEventListener("pointermove", (e) => { if (hold && Math.hypot(e.clientX - x0, e.clientY - y0) > 12) stop(); });
  ["pointerup", "pointercancel", "pointerleave"].forEach((t) => n.addEventListener(t, stop));
  n.addEventListener("contextmenu", (e) => {
    e.preventDefault();
    if (!touch) quickReading();
  });
});

async function spreadDeck() {
  if (!S || S.phase !== "shuffle") return;
  S.phase = "busy";
  prepareMagic();   // (if it isn't ready yet: better now, before anything moves, than mid-pick)
  S.order = shuffledOrder(S.deck.length);
  const left = S.n - S.picked;   // (some may have been chosen by hand already)
  setHint(S.n === 1 ? "Pick a card" : left < S.n ? (left === 1 ? "Pick 1 more" : `Pick ${left} more`) : `Pick ${S.n} cards`);
  // The cards are in the fan as soon as fanOut starts, so they can be
  // picked straight away, while they are still sweeping out.
  fanOut();
  S.phase = "pick";
}

// The deck opens into an arc of cards, face down. Out of a flare of light
// where the deck stood, the cards sweep apart to both sides from the
// middle outward, glowing as they go and leaving sparks at their tips,
// overshooting a little and settling; then a slow glint runs to and fro
// along the fan while it waits for a pick.
async function fanOut() {
  const count = Math.min(FAN_MAX, S.deck.length);
  const width = Math.min(48, count * 4);
  const fan = $("fan");
  const pile = $("deck");
  fan.innerHTML = "";
  fan.classList.remove("ready", "picked");
  // For the waiting star and rim light: how far the fan reaches each side,
  // and when the star passes over each card (see .fan.ready in style.css).
  fan.style.setProperty("--span", `${width / 2}deg`);
  fan.style.setProperty("--step", `${count > 1 ? 2100 / (count - 1) : 0}ms`);
  if (!calm) deckFlare(pile);
  pile.hidden = true;

  const mid = (count - 1) / 2, step = S.quick ? 8 : 26, ms = S.quick ? 360 : 760;
  let last = 0, geo = null;
  for (let i = 0; i < count; i++) {
    const a = (count === 1 ? 0 : -width / 2 + (width * i) / (count - 1)) + wobble(0.6);
    const c = el("div", "cback fan-card");
    c.style.setProperty("--a", `${a}deg`);
    c.style.setProperty("--i", i);
    c.dataset.card = S.order[i];
    c.dataset.angle = a;
    if (calm) {
      c.animate([{ transform: "rotate(0deg)" }, { transform: `rotate(${a}deg)` }],
        { duration: 380, delay: i * 8, easing: "cubic-bezier(.2,.7,.2,1)", fill: "backwards" });
      last = 380 + i * 8;
    } else {
      // The middle cards go first, the outer ones last, each sweeping out
      // past its place and easing back onto it, lifted and glowing on the way.
      // (Its glow is a layer of its own that only fades, kept in step with
      // the card: animating the card's own shadow repainted every card,
      // every frame.)
      const delay = vary(Math.abs(i - mid) * step, 0.18), dur = vary(ms);
      const timing = { duration: dur, delay, easing: "cubic-bezier(.25, .8, .3, 1)", fill: "backwards", id: "exact" };
      c.animate([
        { transform: "translateY(-10px) rotate(0deg) scale(.96)" },
        { transform: `translateY(-16px) rotate(${a * 1.1}deg) scale(1.02)`, offset: 0.6 },
        { transform: `rotate(${a}deg)` },
      ], timing);
      const glow = el("span", "fan-glow");
      c.append(glow);
      glow.animate([{ opacity: 1 }, { opacity: 0.72, offset: 0.6 }, { opacity: 0 }], timing)
        .finished.then(() => glow.remove(), () => {});
      // Every other card leaves a spark at its tip as it passes.
      if (i % 2 === (count % 2 ? 0 : 1) || i === 0 || i === count - 1) {
        setTimeout(() => { if (c.isConnected && !c.dataset.taken && geo) tipSpark(geo, a); }, delay + dur * 0.5);
      }
      last = Math.max(last, delay + dur);
    }
    c.addEventListener("click", () => pick(c));
    fan.append(c);
  }
  // Where the fan's cards turn about, measured once (as laid out, unturned),
  // so the sparks needn't measure a card mid-sweep.
  const first = fan.firstElementChild;
  if (first && !calm) {
    const p = first.offsetParent?.getBoundingClientRect() || { left: 0, top: 0 };
    const h = first.offsetHeight;
    geo = { x: p.left + first.offsetLeft + first.offsetWidth / 2, y: p.top + first.offsetTop + 3 * h, reach: 3 * h - 6 };
  }
  const reading = S;
  await wait(last);
  // (Not if every card was picked while it was still opening: the star would
  // start after the fan had gone, and never stop.)
  if (!calm && S === reading && S.picked < S.n && fan.children.length) fan.classList.add("ready");
}

// A flash of light where the deck stood, as it opens: a gold ring widening
// and fading, around a soft glow.
function deckFlare(pile) {
  const r = pile.getBoundingClientRect();
  const f = el("span", "deck-flare");
  Object.assign(f.style, { left: `${r.left + r.width / 2}px`, top: `${r.top + r.height / 2}px`,
    width: `${r.width * 1.6}px`, height: `${r.width * 1.6}px` });
  document.body.append(f);
  f.animate([
    { transform: "translate(-50%, -50%) scale(.4)", opacity: 0.9 },
    { transform: "translate(-50%, -50%) scale(3.2)", opacity: 0 },
  ], { duration: 900, easing: "cubic-bezier(.2, .7, .3, 1)" }).finished.then(() => f.remove());
}

// A spark of light at the top of a fan card as it sweeps past, drifting
// outward and up, and fading.
// (`geo`: the point the fan turns about, and how far its cards' tips are from it.)
function tipSpark(geo, a) {
  const rad = (a * Math.PI) / 180, turned = rad * 1.05;   // (still a little past its place, mid-sweep)
  const x = geo.x + Math.sin(turned) * geo.reach, y = geo.y - Math.cos(turned) * geo.reach - 12;
  const m = el("span", "deck-mote");
  Object.assign(m.style, { left: `${x}px`, top: `${y}px`, zIndex: 30 });
  document.body.append(m);
  const dx = Math.sin(rad) * 26 + wobble(6), dy = -18 - Math.random() * 16;
  m.animate([
    { transform: "translate(-50%, -50%) scale(.6)", opacity: 0 },
    { transform: `translate(calc(-50% + ${dx * 0.3}px), calc(-50% + ${dy * 0.3}px)) scale(1)`, opacity: 1, offset: 0.2 },
    { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(.3)`, opacity: 0 },
  ], { duration: 900 + Math.random() * 300, easing: "ease-out" }).finished.then(() => m.remove());
}

// ── Pick ────────────────────────────────────────────────

async function pick(fanCard) {
  if (!S || S.phase !== "pick" || fanCard.dataset.taken) return;
  fanCard.dataset.taken = "1";
  const slot = S.slots.find((s) => !s.card);   // the first place still empty
  if (!slot) return;
  const t = layCard(slot, S.deck[+fanCard.dataset.card], SET.reversals && rand(2) === 1);
  await flyToSlot(slot, t, fanCard);
}

// A card chosen by hand for one place (see choose-card.js): it appears there
// face up, at once, with no flight from the fan.
async function chooseFor(slot, card, reversed) {
  if (!S || slot.card || !["shuffle", "pick"].includes(S.phase)) return;
  // If it's among the fan's cards, it leaves the fan.
  const k = S.deck.indexOf(card);
  const inFan = [...$("fan").children].find((c) => +c.dataset.card === k && !c.dataset.taken);
  if (inFan) { inFan.dataset.taken = "1"; inFan.style.visibility = "hidden"; }
  const reading = S;
  const t = layCard(slot, card, reversed);
  t.style.visibility = "";
  if (!calm) await t.animate([{ opacity: 0, transform: "scale(.9)" }, { opacity: 1, transform: "none" }],
    { duration: 320, easing: "cubic-bezier(.2,.8,.2,1)" }).finished;
  await landed(slot, reading, "classic");
  if (S === reading && !slot.flipped) turn(slot);
}

// Puts a card in a place, face down and hidden until it arrives; saves the
// reading once every place has one.
function layCard(slot, card, reversed) {
  S.picked++;
  slot.card = card;
  slot.reversed = reversed;
  slot.box.classList.remove("open-slot");
  slot.box.removeAttribute("role");
  slot.box.removeAttribute("tabindex");
  preload(slot.card);   // start loading the picture now, so it's ready to turn
  if (S.picked === S.n) {
    S.phase = "busy";
    $("deck").hidden = true;   // (if every card was chosen by hand before the deck opened)
    $("fan").classList.remove("ready");   // (its star stops with the last card gone)
    S.title = nameReading(S.slots.map((s) => ({ card: s.card, reversed: s.reversed }))) || S.spread.name;
    // The reading is saved now, so its theme is settled.
    $("themeBtn").disabled = true;
    S.readingId = addReading(S.spread.name, S.slots.map((s) =>
      ({ name: s.card.name, rev: s.reversed, label: S.spread.positions[s.i].label,
         ...(S.spread.positions[s.i].question ? { question: S.spread.positions[s.i].question } : {}) })), S.title);
    saveAsk();
  }
  else if (S.phase === "pick") {
    const left = S.n - S.picked;
    setHint(left === 1 ? "Pick 1 more" : `Pick ${left} more`);
  }

  // The card that will sit in the spread, face down.
  const t = el("div", "tcard");
  t.style.setProperty("--flip", `${vary(0.75).toFixed(2)}s`);
  const inner = el("div", "tcard-inner");
  const back = el("div", "face cback");
  const face = cardFace(slot.card, false, slot.reversed);
  face.classList.add("face");
  inner.append(back, face);
  t.append(inner);
  t.style.visibility = "hidden";
  t.addEventListener("click", () => turn(slot));
  slot.box.append(t);
  slot.tcard = t;
  return t;
}

async function flyToSlot(slot, t, fanCard) {
  const reading = S;
  // Fly a copy from the fan to its place in the spread.
  const r = fanCard.getBoundingClientRect();
  const w = fanCard.offsetWidth, h = fanCard.offsetHeight;
  const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  // The card's angle where it is now: it may be picked mid-sweep, still turning.
  const m = getComputedStyle(fanCard).transform;
  const mm = m && m !== "none" ? new DOMMatrix(m) : null;
  const a = mm ? (Math.atan2(mm.b, mm.a) * 180) / Math.PI : +fanCard.dataset.angle;
  const target = slot.box.getBoundingClientRect();
  const dx = target.left + target.width / 2 - cx;
  const dy = target.top + target.height / 2 - cy;
  const scale = target.width / w;

  const flyer = el("div", "cback flyer");
  Object.assign(flyer.style, {
    left: `${cx - w / 2}px`, top: `${cy - h / 2}px`,
    width: `${w}px`, height: `${h}px`,
  });
  document.body.append(flyer);
  fanCard.style.visibility = "hidden";
  // From the first pick on, the fan's glints rest (see .fan.picked in style.css).
  $("fan").classList.add("picked");

  const fx = calm ? "classic" : nextPickFx();
  if (fx === "classic") {
    if (!calm) magicFlight(flyer, fanCard);
    // Each card lifts a little differently on its way: higher or lower, a touch of tilt.
    const lift = vary(26, 0.3), tilt = a + wobble(4), peak = vary(0.2, 0.25);
    await flyer.animate(
      [
        { transform: `rotate(${a}deg)` },
        { transform: `translate(${wobble(6)}px, -${lift}px) rotate(${tilt}deg) scale(${vary(1.08, 0.03)})`, offset: peak },
        { transform: `translate(${dx}px, ${dy}px) scale(${scale})` },
      ],
      { duration: 700, easing: "cubic-bezier(.4,0,.2,1)" }
    ).finished;
  } else {
    // One of the quick flashes (pickfx.js).
    await PickFX.play(fx, {
      flyer, card: t,
      from: { x: cx, y: cy, w, h, a },
      to: { x: cx + dx, y: cy + dy, w: target.width, h: target.height },
    });
  }
  t.style.visibility = "";
  flyer.remove();
  await landed(slot, reading, fx);
}

// A card has come to rest in its place.
async function landed(slot, reading, fx) {
  slot.placed = true;   // it can be turned over now, even before the rest are picked
  if (S !== reading) return;
  if (fx === "classic" && !calm) magicLand(slot.i);
  magicStep();   // each card laid down adds the next element of the circle, faintly

  if (S.picked === S.n && !S.gathering) {
    S.gathering = true;
    await wait(150);
    await gatherFan();
    if (S !== reading) return;
    S.phase = "turn";
    $("slots").classList.remove("hush");   // every card laid: their glints wake
    refreshKeywords();   // now that every card is known
    if (S.revealed === S.n) setHint("");
    else setHint(S.n === 1 ? "Tap the card to turn it over" : "Tap a card to turn it over");
  }
}

// Sweep the rest of the cards away once the spread is full.
async function gatherFan() {
  const cards = [...$("fan").children].filter((c) => !c.dataset.taken);
  await Promise.all(cards.map((c, i) => c.animate(
    [
      { transform: `rotate(${c.dataset.angle}deg)`, opacity: 1 },
      { transform: `rotate(${wobble(3)}deg) translateY(${vary(60, 0.25)}px)`, opacity: 0 },
    ],
    { duration: 500, delay: i * 10, easing: "ease-in", fill: "forwards" }
  ).finished));
  $("fan").innerHTML = "";
}

// ── Turn ────────────────────────────────────────────────

// Snaps a card that is still turning straight to its finished state.
function finishTurn(slot) {
  const inner = slot.tcard.querySelector(".tcard-inner");
  inner.style.transition = "none";
  void inner.offsetWidth;   // apply the end state now
  inner.style.transition = "";
  slot.turning = false;
}

// The keywords under each turned card. The one most linked to the rest of
// the spread comes first, in bold with a glow; it's worked out again as
// more cards join the spread.
function refreshKeywords() {
  S.slots.forEach((s) => {
    if (!s.flipped || !s.kwEl) return;
    const all = filled(keywordsFor(s.card, s.reversed));
    const key = spreadKeyword(s);
    s.kwEl.textContent = "";
    s.key = "";
    if (!all.length) { s.kwEl.textContent = " "; return; }
    // Only the one key word: the one that speaks to the whole reading.
    s.kwEl.append(el("b", "kw-key", key || all[0]));
    s.key = (key || all[0]).trim().toLowerCase();
  });
  linkTwinWords();   // cards telling the same word are joined by a constellation
}

async function turn(slot) {
  // Any card already laid in the spread can be turned, even while others are still being picked.
  if (!S || !slot.placed) return;
  if (slot.turning) return;   // already on its way over
  if (!slot.flipped) {
    // Tapping a new card cuts short the one still turning and its title.
    // (Not in a quick reading: there the cards turn one after another on their own.)
    if (!S.together) S.slots.forEach((s) => { if (s.turning && s !== slot) finishTurn(s); });
    clearTimeout(S.titleTimer);
    document.querySelector(".rpg-title")?.remove();

    slot.turning = true;
    slot.flipped = true;
    S.lastTurn = slot;
    const reading = S;
    await preload(slot.card);
    if (S !== reading) return;   // left the table meanwhile
    slot.tcard.classList.add("flipped");
    // Another card was tapped while this one's picture loaded: skip straight to the end.
    const cut = S.lastTurn !== slot;
    if (cut) finishTurn(slot);
    magicReveal(slot.i);
    slot.nameEl.replaceChildren(el("span", "slot-name-text", slot.card.name));
    refreshKeywords();
    slot.nameEl.classList.add("shown");
    slot.kwEl.classList.add("shown");
    const pos = S.spread.positions[slot.i].label;
    const sub = [S.n > 1 || pos !== "Your card" ? pos : "", slot.reversed ? "Reversed" : ""]
      .filter(Boolean).join(" · ");
    // Just above the top row of cards.
    const cardsTop = Math.min(...S.slots.map((s) => s.box.getBoundingClientRect().top));
    const header = document.querySelector("#table .bar").getBoundingClientRect().bottom;
    if (!cut) {
      clearTimeout(S.titleTimer);
      S.titleTimer = setTimeout(() => {
        if (S === reading && S.lastTurn === slot) revealTitle(slot.card.name, sub, cardsTop - 8, header);
      }, 250);
    }
    S.revealed++;
    const last = S.revealed === S.n;
    await wait(800);
    if (S !== reading) return;
    slot.turning = false;
    if (last) {
      setHint("");
      showReadingTitle();
      $("summaryBtn").textContent = S.n === 1 ? "✦ Read the card" : "✦ Reading summary";
      $("summaryBtn").hidden = false;
      $("endActions").hidden = false;
      $("endActions").animate([{ opacity: 0 }, { opacity: 1 }], 400);
    }
    // A question typed but not yet sent goes in now; one already in is answered.
    if (S.n === 1 && S.ask) {
      if (!S.ask.box.hidden && S.ask.box.value.trim()) sendAsk();
      else showAnswer();
    }
    return;   // turning a card only shows it; tap it again to read it
  }
  // A turned card answers the tap, and collapses into a black hole as its
  // page opens (see collapseInto). A second tap meanwhile does nothing.
  if (slot.opening) return;
  slot.opening = true;
  setTimeout(() => { slot.opening = false; }, 600);
  cardTap(slot.box, slot.tcard.querySelector(".cface"));
  openReadingCard(slot.i);
}

// The question is kept with the reading in history, also when typed after the card is turned.
function saveAsk() {
  if (S && S.readingId) updateReading(S.readingId, { ask: S.question.trim() || undefined });
}

// ── One card: your question ─────────────────────────────
// You type it on the card's left. On Enter the words fade into a mote of
// light that flies into the middle of the card; the question then hovers
// on the left, and the card's answer comes out on its right (once the
// card is turned). Tap the hovering question to ask again.
// On a phone, tapping a button while the keyboard is up first closes the
// keyboard: the screen grows, the buttons move down, and the tap lands where
// the button was, on nothing. So with a question being typed, the buttons
// under it answer the finger's lift, while they're still under it, and act
// once the keyboard has gone.
document.querySelectorAll("#endActions button").forEach((btn) => {
  btn.addEventListener("touchend", (e) => {
    const field = document.activeElement;
    if (!field?.matches?.("textarea, input")) return;
    const t = e.changedTouches[0], b = btn.getBoundingClientRect();
    if (!t || t.clientX < b.left || t.clientX > b.right || t.clientY < b.top || t.clientY > b.bottom) return;
    e.preventDefault();   // (no click after: it would land where the button was)
    field.blur();
    const vv = window.visualViewport || window;
    let done = false;
    const go = () => {
      if (done) return;
      done = true;
      vv.removeEventListener("resize", go);
      requestAnimationFrame(() => btn.click());   // (after the table is laid out again)
    };
    vv.addEventListener("resize", go);
    setTimeout(go, 400);   // (a keyboard that floats over the page changes nothing)
  });
});

function buildAsk(slotEl) {
  const left = el("div", "ask-side ask-left");
  const box = el("textarea", "ask-input");
  Object.assign(box, { rows: 3, maxLength: 140, placeholder: "Your question", autocomplete: "off", enterKeyHint: "send" });
  box.setAttribute("aria-label", "Your question (optional) — Enter to ask the card");
  const said = el("button", "ask-said");
  said.type = "button";
  said.hidden = true;
  left.append(box, said);
  const right = el("div", "ask-side ask-right");
  right.setAttribute("aria-live", "polite");
  slotEl.append(left, right);
  S.ask = { box, said, right };
  box.addEventListener("input", () => { if (S) S.question = box.value; });
  box.addEventListener("change", saveAsk);
  box.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendAsk(); } });
  said.addEventListener("click", editAsk);
}

function sendAsk() {
  const a = S?.ask;
  if (!a || a.sending) return;
  const q = a.box.value.trim().replace(/\s+/g, " ");
  if (!q) return;
  a.box.blur();
  S.question = q;
  saveAsk();
  a.sending = true;
  const reading = S, card = S.slots[0].box;
  const from = a.box.getBoundingClientRect(), to = card.getBoundingClientRect();
  const sx = from.left + from.width / 2, sy = from.top + from.height / 2;
  const dx = to.left + to.width / 2 - sx, dy = to.top + to.height / 2 - sy;
  const ms = calm ? 0 : 650;
  // The words blur away as the mote gathers out of them…
  a.box.animate([{ opacity: 1, filter: "blur(0)" }, { opacity: 0, filter: "blur(6px)", transform: "scale(.9)" }],
    { duration: ms * 0.5, easing: "ease-in", fill: "forwards" });
  // …and it flies in an arc into the middle of the card.
  const m = el("span", "deck-mote ask-mote");
  Object.assign(m.style, { left: `${sx}px`, top: `${sy}px`, zIndex: 9600 });
  document.body.append(m);
  m.animate([
    { transform: "translate(-50%, -50%) scale(.3)", opacity: 0 },
    { transform: "translate(-50%, -50%) scale(1.4)", opacity: 1, offset: 0.2 },
    { transform: `translate(calc(-50% + ${dx * 0.55}px), calc(-50% + ${dy * 0.5 - 40}px)) scale(1.1)`, opacity: 1, offset: 0.6 },
    { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(.4)`, opacity: 0.3 },
  ], { duration: ms * 1.4, easing: "cubic-bezier(.5, 0, .4, 1)", fill: "forwards" });
  setTimeout(() => {
    m.remove();
    a.sending = false;
    if (S !== reading) return;
    card.animate([
      { boxShadow: "0 0 0 rgba(255, 210, 130, 0)" },
      { boxShadow: "0 0 22px 6px rgba(255, 210, 130, .55)", offset: 0.3 },
      { boxShadow: "0 0 0 rgba(255, 210, 130, 0)" },
    ], { duration: 900, easing: "ease-out" });
    // The question now hovers on the left.
    a.box.getAnimations().forEach((x) => x.cancel());
    a.box.hidden = true;
    a.said.textContent = q;
    a.said.setAttribute("aria-label", `Your question: ${q}. Tap to ask again`);
    a.said.hidden = false;
    a.said.animate([{ opacity: 0, filter: "blur(4px)" }, { opacity: 1, filter: "blur(0)" }], { duration: calm ? 0 : 700, easing: "ease-out" });
    showAnswer();
  }, ms * 1.4);
}

// The card's answer comes out of it on the right, once it is turned.
function showAnswer() {
  const a = S?.ask, slot = S?.slots[0];
  if (!a || !a.said.textContent || !a.box.hidden || !slot?.flipped) return;
  const ans = askedReading(detailsItem(slot.card, slot.reversed), S.question);
  if (!ans) return;
  // Its first sentence speaks to the question; the card's page has the rest.
  const first = ans.text.match(/^.*?[.!?](?=\s|$)/)?.[0] || ans.text;
  const p = el("p", "ask-answer", first);
  a.right.replaceChildren(p);
  p.animate([
    { opacity: 0, filter: "blur(5px)", transform: "translateX(-24px) scale(.95)" },
    { opacity: 1, filter: "blur(0)", transform: "none" },
  ], { duration: calm ? 0 : 1000, delay: calm ? 0 : 150, easing: "cubic-bezier(.2, .8, .2, 1)", fill: "backwards" });
}

function editAsk() {
  const a = S?.ask;
  if (!a) return;
  a.said.hidden = true;
  a.said.textContent = "";
  a.right.replaceChildren();
  a.box.hidden = false;
  a.box.value = S.question;
  a.box.focus();
  a.box.select();
}

// ── New reading ─────────────────────────────────────────
// The deck comes back first, then the drawn cards glide down toward it one
// after another, crumbling to dust on the way (cardsDustToDeck),
// while the circle's light and the words fade. The same spread (with its
// theme, if one was chosen) then begins again on the same table, its empty
// places fading in. Nothing pops on or off.
// The turned cards going back to the deck as dust: each lifts a little and
// glides down to the deck, shrinking to its size, while it crumbles from its
// top edge down from the moment of the tap, a ragged glowing front eating
// across it. Its pieces come off as fine dust in the card's own colours,
// blown out a little, then gathered: each grain drawn in, swirling, quicker
// and quicker, into the deck, which glows softly as the dust pours in.
// Halfway there, the card is all dust (DECK_DUST.to: the part of its
// flight by which it's gone).
// All drawn on one canvas (no layout read or style written per frame).
// Resolves as the last grains are going into the deck.
const DECK_DUST = { fly: 900, stagger: 90, to: 0.5, life: [0.5, 0.7], perPx: LITE ? 40 : 18, most: LITE ? 220 : 480 };
function cardsDustToDeck(tcards, to, deckW, deckH = deckW * 1.75) {
  const dpr = PX(1.5), W = innerWidth, H = fullHeight(), TAU = Math.PI * 2;
  const r = (a, b) => a + Math.random() * (b - a);
  const clamp = (v) => Math.min(1, Math.max(0, v));
  const smooth = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
  const glide = (v) => { v = clamp(v); return v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2; };
  const cards = [];
  tcards.forEach((t, i) => {
    const face = t.querySelector(".cface"), im = face?.querySelector("img");
    const b = t.getBoundingClientRect();
    if (!face || b.width < 2 || b.height < 2) return;
    const flip = face.classList.contains("reversed");
    const pic = document.createElement("canvas");
    pic.width = Math.ceil(b.width * dpr); pic.height = Math.ceil(b.height * dpr);
    const x = pic.getContext("2d");
    x.scale(dpr, dpr);
    x.beginPath();
    x.roundRect ? x.roundRect(0, 0, b.width, b.height, 7) : x.rect(0, 0, b.width, b.height);
    x.clip();
    x.fillStyle = im ? "#1a1714" : getComputedStyle(face).backgroundColor || "#e9e2d3";
    x.fillRect(0, 0, b.width, b.height);
    if (im?.complete && im.naturalWidth) {
      x.save();
      if (flip) { x.translate(b.width, b.height); x.rotate(Math.PI); }
      x.drawImage(im, 0, 0, b.width, b.height);
      x.restore();
    }
    let px = null;
    try {
      const c = document.createElement("canvas");
      c.width = 12; c.height = 20;
      const y = c.getContext("2d");
      y.drawImage(pic, 0, 0, 12, 20);
      px = y.getImageData(0, 0, 12, 20).data;
    } catch {}
    cards.push({ pic, px, W: b.width, H: b.height, x0: b.left + b.width / 2, y0: b.top + b.height / 2,
      k: deckW / b.width, tilt: wobble(8), start: i * DECK_DUST.stagger, p: 0, gone: false,
      ph: [r(0, TAU), r(0, TAU), r(0, TAU)],
      count: Math.round(Math.min(DECK_DUST.most, Math.max(90, (b.width * b.height) / DECK_DUST.perPx))) });
  });
  if (!cards.length) return Promise.resolve();
  tcards.forEach((t) => { t.style.visibility = "hidden"; });   // (its picture takes its place)

  const cv = el("canvas", "deck-dust");
  cv.setAttribute("aria-hidden", "true");
  cv.width = W * dpr; cv.height = H * dpr;
  Object.assign(cv.style, { position: "fixed", inset: "0", width: "100%", height: "100%", pointerEvents: "none", zIndex: 60 });
  document.body.append(cv);
  const ctx = cv.getContext("2d");
  const spot = document.createElement("canvas");
  spot.width = spot.height = 16;
  {
    const x = spot.getContext("2d"), g = x.createRadialGradient(8, 8, 0, 8, 8, 8);
    g.addColorStop(0, "rgba(255, 240, 205, 1)");
    g.addColorStop(0.3, "rgba(255, 205, 130, .5)");
    g.addColorStop(1, "rgba(255, 170, 80, 0)");
    x.fillStyle = g;
    x.fillRect(0, 0, 16, 16);
  }

  // Where a card is, its size and turn, `u` of the way along its flight.
  const at = (cd, u) => {
    const e = glide(u), lift = Math.sin(Math.PI * clamp(u * 1.6)) * 16;
    return { x: cd.x0 + (to.x - cd.x0) * e, y: cd.y0 + (to.y - cd.y0) * e - lift * (1 - e),
      s: 1 + (cd.k - 1) * e + 0.03 * Math.sin(Math.PI * clamp(u * 2.5)), a: (cd.tilt * e * Math.PI) / 180 };
  };
  // How far down the card the crumbling has eaten, at its own x (ragged).
  const front = (cd, p, lx) => {
    const rag = 0.07 * cd.H * (Math.sin(lx * 0.11 + cd.ph[0]) + 0.6 * Math.sin(lx * 0.27 + cd.ph[1]) + 0.35 * Math.sin(lx * 0.61 + cd.ph[2])) / 1.95;
    return -cd.H / 2 + p * cd.H * 1.12 - 0.04 * cd.H + rag;
  };
  const colourAt = (cd, lx, ly) => {
    if (!cd.px) return [201, 169, 110];
    const fx = clamp(lx / cd.W + 0.5), fy = clamp(ly / cd.H + 0.5);
    const i = (Math.min(19, Math.floor(fy * 20)) * 12 + Math.min(11, Math.floor(fx * 12))) * 4;
    return [cd.px[i], cd.px[i + 1], cd.px[i + 2]];
  };
  const dust = [];
  const ASH = [150, 140, 196], EMBER = [255, 214, 150];
  const mix = (a, b, f) => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
  function shed(now, cd, g, mv, p0, p1) {
    const n = Math.round(cd.count * (p1 - p0) * 1.2);
    const cos = Math.cos(g.a), sin = Math.sin(g.a);
    for (let j = 0; j < n; j++) {
      const lx = r(-cd.W / 2, cd.W / 2), a = front(cd, p0, lx), b = front(cd, p1, lx);
      const ly = a + Math.random() * (b - a);
      if (Math.abs(ly) > cd.H / 2) continue;
      const wx = lx * g.s, wy = ly * g.s;
      const x0 = g.x + wx * cos - wy * sin, y0 = g.y + wx * sin + wy * cos;
      dust.push({ fx: x0, fy: y0, x: x0, y: y0, born: now, in: false,
        life: r(...DECK_DUST.life) * 1000, vx: r(-40, 40) + lx * 0.4 + mv.x * 0.5, vy: r(-50, -15) + mv.y * 0.5,
        // Where in the deck it goes, and how it swirls on the way.
        tx: to.x + r(-0.3, 0.3) * deckW, ty: to.y + r(-0.3, 0.3) * deckH, swirl: r(-1, 1) * 40,
        size: r(0.8, 2.2), col: colourAt(cd, lx, ly), glow: Math.random() < 0.3 });
    }
  }
  const STEPS = 20;
  let done, t0 = null, last = null, glowE = 0;
  const cardsGone = new Promise((res) => { done = res; });
  function frame(now) {
    if (t0 === null) t0 = last = now;
    const t = now - t0, gap = (now - last) / 1000, dt = Math.min(0.05, gap);
    last = now;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    let flying = 0;
    cards.forEach((cd) => {
      if (cd.gone) return;
      const u = clamp((t - cd.start) / DECK_DUST.fly);
      const g = at(cd, u);
      // (Crumbling from the moment of the tap, even for a card still waiting its turn to fly.)
      const v = clamp(t / (cd.start + DECK_DUST.fly * DECK_DUST.to));
      const p = 0.4 * v + 0.6 * smooth(v);
      if (p > cd.p) {
        // (Its dust carries on the way it was going, on toward the deck.)
        const g2 = at(cd, u + 0.02), sec = (0.02 * DECK_DUST.fly) / 1000;
        shed(now, cd, g, { x: (g2.x - g.x) / sec, y: (g2.y - g.y) / sec }, cd.p, p);
        cd.p = p;
      }
      if (cd.p >= 1 || u >= 1) { cd.gone = true; return; }
      flying++;
      const xs = Array.from({ length: STEPS + 1 }, (_, j) => -cd.W / 2 - 2 + ((cd.W + 4) * j) / STEPS);
      const edge = () => xs.forEach((lx, j) => (j ? ctx.lineTo(lx, front(cd, cd.p, lx)) : ctx.moveTo(lx, front(cd, cd.p, lx))));
      ctx.save();
      ctx.translate(g.x, g.y);
      ctx.rotate(g.a);
      ctx.scale(g.s, g.s);
      ctx.save();
      ctx.beginPath();
      edge();
      ctx.lineTo(cd.W / 2 + 2, cd.H / 2 + 2);
      ctx.lineTo(-cd.W / 2 - 2, cd.H / 2 + 2);
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(cd.pic, -cd.W / 2, -cd.H / 2, cd.W, cd.H);
      ctx.restore();
      if (cd.p > 0) {
        ctx.beginPath();
        ctx.rect(-cd.W / 2, -cd.H / 2, cd.W, cd.H);
        ctx.clip();
        ctx.globalCompositeOperation = "lighter";
        ctx.lineCap = ctx.lineJoin = "round";
        const glow = Math.sin(Math.PI * Math.min(1, cd.p * 1.1));
        [[6, 0.3], [2.2, 0.65], [0.9, 1]].forEach(([lw, a]) => {
          ctx.strokeStyle = `rgba(255, ${lw > 2 ? 170 : 226}, ${lw > 2 ? 90 : 170}, ${(a * glow).toFixed(3)})`;
          ctx.lineWidth = lw / g.s;
          ctx.beginPath();
          edge();
          ctx.stroke();
        });
      }
      ctx.restore();
    });
    // The grains: hot at first, then the card's colour cooling to ash; blown
    // out a little, then drawn in, swirling, into the deck, where they go out.
    ctx.globalCompositeOperation = "source-over";
    glowE *= Math.exp(-gap * 3.5);   // (by the clock, so it's always gone soon)
    for (let j = 0; j < dust.length; j++) {
      const d = dust[j], age = now - d.born, u = age / d.life;
      if (u >= 1) { dust[j] = dust[dust.length - 1]; dust.pop(); j--; continue; }
      d.vx *= 1 - 2.2 * dt; d.vy = d.vy * (1 - 2.2 * dt) - 6 * dt;
      d.fx += d.vx * dt; d.fy += d.vy * dt;
      const pull = Math.pow(smooth((u - 0.08) / 0.8), 1.3);
      const side = d.swirl * Math.sin(Math.PI * pull);
      const ex = d.tx - d.fx, ey = d.ty - d.fy, len = Math.hypot(ex, ey) || 1;
      const x = d.fx + ex * pull - (ey / len) * side, y = d.fy + ey * pull + (ex / len) * side;
      if (!d.in && u > 0.88) { d.in = true; glowE = Math.min(1, glowE + 0.012); }
      const heat = Math.exp(-age / 160);
      const col = mix(mix(d.col, ASH, smooth(age / 500) * 0.35), EMBER, Math.max(heat * 0.85, 0.5 * smooth((u - 0.6) / 0.3)));
      const al = (0.6 + 0.4 * heat) * (1 - smooth((u - 0.88) / 0.12));
      const size = d.size * (1 - 0.35 * pull);
      // (A short streak behind it while it's drawn in fast.)
      if (pull > 0.2 && pull < 0.97) {
        ctx.strokeStyle = `rgba(${col[0] | 0}, ${col[1] | 0}, ${col[2] | 0}, ${(0.4 * al).toFixed(3)})`;
        ctx.lineWidth = size * 0.7;
        ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(x, y); ctx.stroke();
      }
      d.x = x; d.y = y;
      ctx.fillStyle = `rgba(${col[0] | 0}, ${col[1] | 0}, ${col[2] | 0}, ${al.toFixed(3)})`;
      ctx.fillRect(d.x - size / 2, d.y - size / 2, size, size);
      if (d.glow && heat > 0.15) {
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = heat * al;
        ctx.drawImage(spot, d.x - 5, d.y - 5, 10, 10);
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = "source-over";
      }
    }
    // The deck glowing softly as the dust goes in.
    if (glowE > 0.01) {
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = Math.min(0.55, glowE);
      ctx.drawImage(spot, to.x - deckW * 1.2, to.y - deckH * 0.9, deckW * 2.4, deckH * 1.8);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
    }
    // (Done as the last of it is going in: the deck can open while it settles.)
    if (!flying && dust.every((d) => now - d.born > d.life * 0.75)) done();
    if (flying || dust.length || glowE > 0.01) requestAnimationFrame(frame);
    else { cv.width = cv.height = 0; cv.remove(); }
  }
  requestAnimationFrame(frame);
  return cardsGone;
}
async function readingAgain(quick = false) {
  if (!S || swapping || S.again) return;
  const reading = S, base = S.base, theme = S.theme;
  S.again = true;
  if (!calm) {
    const fade = (n, ms = 320) => n.animate([{ opacity: 1 }, { opacity: 0 }], { duration: ms, easing: "ease-out", fill: "forwards" });
    [$("endActions"), $("hint"), ...S.slots.flatMap((s) => [s.nameEl, s.kwEl])].forEach((n) => n && fade(n));
    [$("magic"), $("frames")].forEach((c) => c && fade(c, 700));
    // The deck, back in its place to take the cards (startReading lays the same pile again).
    const pile = $("deck");
    pile.innerHTML = "";
    for (let i = 0; i < DECK_LOOK; i++) {
      const c = el("div", "cback");
      c.style.setProperty("--i", i);
      pile.append(c);
    }
    pile.hidden = false;
    pile.animate([{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "none" }], { duration: 380, easing: "cubic-bezier(.2, .8, .2, 1)" });
    const d = pile.getBoundingClientRect();
    const to = d.width ? { x: d.left + d.width / 2, y: d.top + d.height / 2 } : { x: innerWidth / 2, y: fullHeight() * 0.85 };
    const flights = [cardsDustToDeck(S.slots.filter((s) => s.tcard).map((s) => s.tcard), to, d.width || 60, d.height || 105)];
    await Promise.race([Promise.all(flights), wait(2400 + DECK_DUST.fly + 5 * DECK_DUST.stagger)]);
  }
  if (S !== reading) return;
  $("endActions").getAnimations().forEach((a) => a.cancel());
  $("hint").getAnimations().forEach((a) => a.cancel());
  [$("magic"), $("frames")].forEach((c) => c?.getAnimations().forEach((a) => a.cancel()));   // (cleared by startReading: back to full strength, empty)
  startReading(base, null);
  if (theme) applyTheme(theme);
  if (!calm) $("slots").animate([{ opacity: 0 }, { opacity: 1 }], { duration: 450, easing: "ease-out" });
  // The table is already up: the deck opens soon, not after a cast that never comes.
  const fresh = S;
  // A quick reading: every place gets its card at once, and they all turn over.
  if (quick) { quickReading(); return; }
  setTimeout(() => { if (S === fresh) wakeDeck(); }, calm ? 0 : 80);
}

// ── Quick reading ───────────────────────────────────────
// The cards are drawn for you: each empty place gets one from the shuffled
// deck, face down, fading in one after another; then they turn over in
// turn, left to right, without waiting for a tap.
async function quickReading() {
  // Before any card is drawn: the deck still closed, or fanned out to pick from.
  if (!S || !["shuffle", "pick"].includes(S.phase) || S.picked) return;
  const reading = S;
  prepareMagic();
  const used = new Set(S.slots.map((s) => s.card).filter(Boolean));   // (any chosen by hand)
  const cards = shuffledOrder(S.deck.length).map((k) => S.deck[k]).filter((c) => !used.has(c));
  const slots = S.slots.filter((s) => !s.card);
  slots.forEach((slot, j) => { layCard(slot, cards[j], SET.reversals && rand(2) === 1).style.visibility = ""; });
  setHint("");
  if (!calm) await Promise.all(slots.map((s, j) => s.tcard.animate(
    [{ opacity: 0, transform: "translateY(-8px) scale(.94)" }, { opacity: 1, transform: "none" }],
    { duration: 360, delay: j * 70, easing: "cubic-bezier(.2,.8,.2,1)", fill: "backwards" }).finished));
  if (S !== reading) return;
  slots.forEach((s) => landed(s, reading, "quick"));
  await Promise.all(slots.map((s) => preload(s.card)));
  if (S !== reading) return;
  S.together = true;
  for (const slot of slots) {
    if (S !== reading) return;
    turn(slot);
    await wait(calm ? 0 : 220);
  }
}
