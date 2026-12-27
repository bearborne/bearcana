// Choosing a card by hand: tap an empty place in the spread and pick its
// card from the deck (for a reading laid with real cards, say). Dream Roarnle
// chooses a dream's card with it too.
// Part of the app; the files in js/ load in the order listed in index.html.

// take: what to do with the card, when it isn't for a place in the spread.
const CH = { slot: null, take: null, suit: "All", reversed: false };

const chooser = el("div", "overlay chooser");
chooser.hidden = true;
chooser.setAttribute("role", "dialog");
chooser.setAttribute("aria-modal", "true");
chooser.innerHTML = `
  <div class="choose-box">
    <h2 class="choose-title">Choose a card</h2>
    <p class="choose-place"></p>
    <div class="hist-search">
      <input type="search" class="choose-search" placeholder="Search by name"
        aria-label="Search the cards" autocomplete="off" spellcheck="false">
    </div>
    <div class="chips choose-suits"></div>
    <button class="chip choose-rev" aria-pressed="false">↻ Reversed</button>
    <div class="grid choose-grid"></div>
    <button class="link choose-close">Close</button>
  </div>`;
document.body.append(chooser);
const chq = (c) => chooser.querySelector(c);

SUITS.forEach((s) => {
  const c = el("button", "chip", s === "Major Arcana" ? "Major" : s);
  c.dataset.suit = s;
  c.addEventListener("click", () => { CH.suit = s; renderChooser(); });
  chq(".choose-suits").append(c);
});

function openChooser(slot) {
  if (!S || !["shuffle", "pick"].includes(S.phase) || swapping) return;
  const pos = S.spread.positions[slot.i];
  showChooser({ slot, take: null }, S.n > 1 || pos.label !== "Your card" ? pos.label : "");
}
// Any card of the deck: take(card, reversed).
const chooseAnyCard = (place, take) => showChooser({ slot: null, take }, place);

function showChooser(what, place) {
  Object.assign(CH, what, { reversed: false });
  chq(".choose-search").value = "";
  chq(".choose-place").textContent = place;
  renderChooser();
  chooser.style.zIndex = ++Z;
  chooser.hidden = false;
  chq(".choose-grid").scrollTop = 0;
  if (!calm) chooser.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200 });
}

async function closeChooser() {
  if (chooser.hidden) return;
  if (!calm) await chooser.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 150 }).finished;
  chooser.hidden = true;
  CH.slot = CH.take = null;
}

function renderChooser() {
  [...chq(".choose-suits").children].forEach((c) => c.classList.toggle("on", c.dataset.suit === CH.suit));
  const rev = chq(".choose-rev");
  rev.classList.toggle("on", CH.reversed);
  rev.setAttribute("aria-pressed", String(CH.reversed));
  // The whole deck, court cards too (whatever the home switch says), less those already in the spread.
  const used = new Set((CH.slot ? S.slots : []).map((s) => s.card).filter(Boolean));
  const words = fold(chq(".choose-search").value).split(/\s+/).filter(Boolean);
  const list = CARDS.filter((c) => !used.has(c) && (CH.suit === "All" || suitOf(c) === CH.suit)
    && words.every((w) => fold(c.name).includes(w)));
  const grid = chq(".choose-grid");
  grid.innerHTML = "";
  list.forEach((card) => {
    const b = el("button", "grid-card");
    const pic = el("div", "grid-pic");
    const face = cardFace(card, true, CH.reversed);
    face.style.height = "100%";
    pic.append(face);
    b.append(pic, el("div", "grid-name", card.name));
    b.addEventListener("click", () => {
      const { slot, take, reversed } = CH;
      closeChooser();
      if (slot) chooseFor(slot, card, reversed); else take?.(card, reversed);
    });
    grid.append(b);
  });
  if (!list.length) grid.append(el("p", "empty-note", "No cards found"));
}

chq(".choose-search").addEventListener("input", renderChooser);
chq(".choose-rev").addEventListener("click", () => { CH.reversed = !CH.reversed; renderChooser(); });
chq(".choose-close").addEventListener("click", closeChooser);
chooser.addEventListener("click", (e) => { if (e.target === chooser) closeChooser(); });
chooser.addEventListener("keydown", (e) => { if (e.key === "Escape") closeChooser(); });
