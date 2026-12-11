// Star glimmer on the card backs: the stars sparkle.
//
// The card back is one flat picture (see js/core.js), so the sparkle is a
// thin layer laid over it: every card back gets a small <i class="glim">
// holding still pictures of glints, and each picture only fades in and out,
// on its own beat (see style.css). Every card gets its own random start and
// pace, so no two cards, and no two groups of stars, flash together. Only
// opacity moves, so phones stay smooth.
//
// Two touches on top:
//   echo  a flash is answered by a nearby star, a moment later and fainter
//   wake  the card under your pointer, or your finger, sparkles more

// Where the stars sit on card-back-art.svg: x and y in % of the card, and
// each star's height in the drawing's own units (784 × 1358).
const BACK_STARS = [
  [38.27, 24.62, 39.8], [62.1, 24.51, 42.9], [29.29, 27.89, 36.7], [71.19, 27.73, 36.7],
  [43.35, 21.46, 27.6], [57.02, 21.58, 27.6], [50, 17.46, 56.2], [62.21, 74.04, 39.8],
  [38.38, 74.15, 42.9], [71.19, 70.77, 36.7], [29.29, 70.93, 36.7], [24.61, 65.64, 36.7],
  [74.59, 65.63, 36.7], [81.77, 63.02, 28.7], [18.44, 62.45, 28.7], [57.13, 77.2, 27.6],
  [43.46, 77.09, 27.6], [50, 78.69, 56.2],
];
// Which of the six groups each star is in: neighbours are kept apart, so a
// flash never lights two stars side by side.
const STAR_GROUP = [0, 3, 1, 4, 2, 5, 3, 0, 4, 1, 5, 2, 0, 3, 1, 4, 2, 5];

{
  const W = 784, H = 1358;
  // Big stars get only a little bigger glints than small ones, so the
  // biggest stay fine rather than crude.
  const pos = BACK_STARS.map(([x, y, h]) => [(x / 100) * W, (y / 100) * H, 13 + (h / 2 - 13) * 0.35]);
  // The nearest star in another group: the one that answers (the echo).
  const echoOf = pos.map(([x, y], i) => {
    let best = -1, bd = Infinity;
    pos.forEach(([u, v], j) => {
      if (STAR_GROUP[j] === STAR_GROUP[i]) return;
      const d = (u - x) ** 2 + (v - y) ** 2;
      if (d < bd) { bd = d; best = j; }
    });
    return best;
  });
  // Fixed "random" per star, so each looks the same every visit.
  const seeded = (n) => { const v = Math.sin(n * 91.7 + 3.1) * 43758.5; return v - Math.floor(v); };
  const cross = (L, w, rot, fill, op) =>
    `<path transform="rotate(${rot})" fill="${fill}" fill-opacity="${op}" d="M0,${-L} Q${w},${-w} ${L},0 Q${w},${w} 0,${L} Q${-w},${w} ${-L},0 Q${-w},${-w} 0,${-L}Z"/>`;
  const defs = `<defs>`
    + `<radialGradient id="w"><stop offset="0" stop-color="#fff4d2" stop-opacity=".7"/><stop offset=".35" stop-color="#ffe3a0" stop-opacity=".25"/><stop offset="1" stop-color="#ffd682" stop-opacity="0"/></radialGradient>`
    + `<radialGradient id="y"><stop offset="0" stop-color="#ffe08a" stop-opacity=".8"/><stop offset=".4" stop-color="#e8b44e" stop-opacity=".3"/><stop offset="1" stop-color="#d9a040" stop-opacity="0"/></radialGradient>`
    + `</defs>`;
  const url = (body) =>
    `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}">${defs}${body}</svg>`)}")`;
  // One star's glint: a soft glow, a fine four-point cross with its own
  // length and tilt, on some a shorter diagonal cross, and a small core.
  // About two stars in five sparkle gold instead of white. k scales it.
  const glint = (i, k = 1, op = 1) => {
    const [cx, cy, r0] = pos[i], r = r0 * k;
    const a = seeded(i), b = seeded(i + 40), c = seeded(i + 80);
    const gold = seeded(i + 120) < 0.4;
    const L = r * (1.3 + a * 0.6), tilt = (b - 0.5) * 14;
    const ray = gold ? "#ffd87a" : "#fffbea";
    return `<g transform="translate(${cx} ${cy})" opacity="${op}">`
      + `<circle r="${r * (1.1 + c * 0.5)}" fill="url(#${gold ? "y" : "w"})" opacity="${0.6 + a * 0.4}"/>`
      + cross(L, L * 0.05, tilt, ray, 1)
      + (c > 0.45 ? cross(L * (0.4 + b * 0.2), L * 0.045, tilt + 45, ray, 0.65) : "")
      + `<circle r="${r * (0.13 + b * 0.06)}" fill="${gold ? "#fff1c4" : "#fff"}"/></g>`;
  };
  const groupBody = (g, fn) => pos.map((_, i) => (STAR_GROUP[i] === g ? fn(i) : "")).join("");

  const root = document.documentElement.style;
  for (let g = 0; g < 6; g++) {
    root.setProperty(`--glint-${g}`, url(groupBody(g, (i) => glint(i))));
    // the echo of group g: each of its stars' answering star, smaller, fainter
    root.setProperty(`--echo-${g}`, url(groupBody(g, (i) => glint(echoOf[i], 0.75, 0.55))));
  }
  root.setProperty("--glint-all", url(pos.map((_, i) => glint(i, 0.9)).join("")));
}

// Every card back, now and later, gets its sparkle layer.
{
  const R = (a, b) => (a + Math.random() * (b - a)).toFixed(2);
  const dress = (c) => {
    if (c.querySelector(":scope > .glim")) return;
    const g = document.createElement("i");
    g.className = "glim";
    g.setAttribute("aria-hidden", "true");
    // glim2/3: groups 2–5 · glime1–3: the six echoes · glimw: wake
    for (const k of ["glim2", "glim3", "glime1", "glime2", "glime3", "glimw"]) {
      const l = document.createElement("i");
      l.className = k;
      g.append(l);
    }
    for (let k = 0; k < 6; k++) g.style.setProperty(`--d${k}`, `${R(-8, 0)}s`);
    g.style.setProperty("--gs", R(0.8, 1.25));
    c.append(g);
  };
  document.querySelectorAll(".cback").forEach(dress);
  new MutationObserver((list) => {
    for (const m of list) for (const n of m.addedNodes) {
      if (n.nodeType !== 1 || n.classList.contains("glim")) continue;
      if (n.classList.contains("cback")) dress(n);
      if (n.firstElementChild) n.querySelectorAll(".cback").forEach(dress);
    }
  }).observe(document.body, { childList: true, subtree: true });
}
