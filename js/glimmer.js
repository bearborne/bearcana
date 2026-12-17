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
  // Every star sparkles gold. k scales it.
  const glint = (i, k = 1, op = 1) => {
    const [cx, cy, r0] = pos[i], r = r0 * k;
    const a = seeded(i), b = seeded(i + 40), c = seeded(i + 80);
    const gold = true;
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

  // Constellation lines (.glimL in style.css): fine gold lines from star to
  // star, left to right, like a star map. Each line stops short of its
  // stars, so the stars stay clear. Two pictures: over and under the bear.
  const CHAINS = [
    [2, 0, 4, 6, 5, 1, 3],                      // the arch over the bear
    [14, 11, 10, 8, 16, 17, 15, 7, 9, 12, 13],  // the V under it
  ];
  const lineDefs = `<defs><filter id="lg" filterUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}">`
    + `<feGaussianBlur in="SourceGraphic" stdDeviation="4" result="b"/>`
    + `<feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>`;
  // Floating dust (.glimp in style.css): gold motes drifting slowly down, at
  // two depths, far (small, faint, slow) and near (bigger, brighter).
  // Each picture repeats top to bottom, so the drift loops without a seam;
  // motes keep clear of the picture's top and bottom edge for that.
  const moteDefs = `<defs><radialGradient id="m"><stop offset="0" stop-color="#fff0c4"/>`
    + `<stop offset=".2" stop-color="#ffe39a"/><stop offset=".5" stop-color="#f0c766" stop-opacity=".45"/><stop offset="1" stop-color="#d9a040" stop-opacity="0"/></radialGradient></defs>`;
  // One mote per cell of a grid, placed at random inside its cell, so they
  // spread evenly over the whole card instead of clumping.
  [[5, 7, 7, 11, 0.7], [3, 5, 12, 19, 1]].forEach(([cols, rows, r0, r1, op], k) => {
    let m = "";
    const cw = (W - 40) / cols, ch = (H - 60) / rows;
    for (let i = 0; i < cols * rows; i++) {
      const x = 20 + (i % cols + Math.random()) * cw, y = 30 + (Math.floor(i / cols) + Math.random()) * ch;
      const r = r0 + Math.random() * (r1 - r0);
      m += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${r.toFixed(1)}" fill="url(#m)" opacity="${(op * (0.5 + Math.random() * 0.5)).toFixed(2)}"/>`;
    }
    root.setProperty(`--dust-${k}`, url(moteDefs + m));
  });

  CHAINS.forEach((chain, k) => {
    let d = "";
    for (let n = 1; n < chain.length; n++) {
      const [x1, y1, r1] = pos[chain[n - 1]], [x2, y2, r2] = pos[chain[n]];
      const len = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / len, uy = (y2 - y1) / len;
      const a = r1 * 0.9, b = r2 * 0.9;
      d += `M${(x1 + ux * a).toFixed(1)},${(y1 + uy * a).toFixed(1)}L${(x2 - ux * b).toFixed(1)},${(y2 - uy * b).toFixed(1)}`;
    }
    root.setProperty(`--cons-lines-${k}`, url(lineDefs
      + `<path d="${d}" fill="none" stroke="#f3d690" stroke-width="2.2" stroke-linecap="round" stroke-opacity=".85" filter="url(#lg)"/>`));
  });
}

// The bear's lines lit up: a copy of just the bear, taken from
// card-back-art.svg once and filtered once into a still picture,
// --bear-lines (pale gold, with a fine bright edge), used by the band of
// light (.glims).
// Only opacity and sliding move, so phones stay smooth.
fetch("card-back-art.svg").then((r) => r.text()).then((text) => {
  const doc = new DOMParser().parseFromString(text, "image/svg+xml");
  const svg = doc.documentElement;
  let bear = doc.querySelector('[stroke="url(#gilt-2)"]');
  while (bear && bear.parentNode !== svg) bear = bear.parentNode;
  const defs = svg.querySelector("defs");
  if (!bear || !defs) return;
  const out = new XMLSerializer();
  const area = `filterUnits="userSpaceOnUse" x="0" y="0" width="784" height="1358"`;
  // The lines themselves in pale gold light, a soft edge under a sharp core.
  const lit = `<filter id="blit" ${area}>`
    + `<feGaussianBlur in="SourceAlpha" stdDeviation="1.6" result="e"/>`
    + `<feColorMatrix in="e" values="0 0 0 0 1  0 0 0 0 .88  0 0 0 0 .6  0 0 0 1.4 0" result="edge"/>`
    + `<feColorMatrix in="SourceAlpha" values="0 0 0 0 1  0 0 0 0 .97  0 0 0 0 .86  0 0 0 1 0" result="core"/>`
    + `<feMerge><feMergeNode in="edge"/><feMergeNode in="core"/></feMerge></filter>`;
  const pic = (f) => `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 784 1358">`
    + out.serializeToString(defs).replace("</defs>", `${lit}</defs>`)
    + `<g filter="url(#${f})">${out.serializeToString(bear)}</g></svg>`)}")`;
  const root = document.documentElement.style;
  root.setProperty("--bear-lines", pic("blit"));

  // Now and then the bear draws in and fades out again, like a
  // constellation, over the empty sky (card-back-sky.svg). For that:
  // the bear cut into four pieces, head first, each its own picture
  // (.glimk), so its lines go out and are traced back in piece by piece...
  // ...and its stars (.glimz): sparks sitting on its lines, in two groups,
  // that light up before the bear goes and stay a moment after.
  // The drawing is measured once, out of sight.
  const probe = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  probe.setAttribute("viewBox", "0 0 784 1358");
  probe.setAttribute("style", "position:fixed;left:-9999px;top:0;width:784px;height:1358px;visibility:hidden");
  probe.innerHTML = out.serializeToString(bear);
  document.body.append(probe);
  const paths = [...probe.querySelectorAll("path")];
  const info = [];
  try {
    paths.forEach((p, i) => {
      if (p.getAttribute("opacity") === "0") return;
      const len = p.getTotalLength(), m = p.getCTM();
      const at = (l) => { const q = p.getPointAtLength(l); return [m.a * q.x + m.c * q.y + m.e, m.b * q.x + m.d * q.y + m.f]; };
      // a star at each end and about every 150 units along the line
      const n = Math.max(1, Math.round(len * Math.hypot(m.a, m.b) / 150));
      const pts = Array.from({ length: n + 1 }, (_, j) => at(len * j / n));
      info.push({ i, y: at(len / 2)[1], pts });
    });
  } catch {}
  probe.remove();
  if (info.length >= 4) {
  info.sort((a, b) => a.y - b.y);
  const bearOnly = (keep) => {
    const c = svg.cloneNode(true);
    const cb = [...c.children][[...svg.children].indexOf(bear)];
    [...c.children].forEach((el) => { if (el !== cb && el.tagName !== "defs") el.remove(); });
    [...cb.querySelectorAll("path")].forEach((p, i) => { if (!keep.has(i)) p.remove(); });
    return `url("data:image/svg+xml,${encodeURIComponent(out.serializeToString(c))}")`;
  };
  for (let k = 0; k < 4; k++) {
    const part = info.slice(Math.round(k * info.length / 4), Math.round((k + 1) * info.length / 4));
    root.setProperty(`--bear-part-${k}`, bearOnly(new Set(part.map((d) => d.i))));
  }
  // the stars, two close together merged into one
  const stars = [];
  info.flatMap((d) => d.pts).forEach((p) => {
    if (!stars.some((s) => Math.hypot(s[0] - p[0], s[1] - p[1]) < 45)) stars.push(p);
  });
  const spark = ([x, y]) => {
    const s = 0.7 + Math.random() * 0.6;
    return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(16 * s).toFixed(1)}" fill="url(#z)"/>`
      + `<path transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(s * 1.4).toFixed(2)})" fill="#fff4d2" d="M0,-9 Q1,-1 9,0 Q1,1 0,9 Q-1,1 -9,0 Q-1,-1 0,-9Z"/>`;
  };
  [0, 1].forEach((k) => {
    root.setProperty(`--bear-stars-${k}`, `url("data:image/svg+xml,${encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 784 1358"><defs>`
      + `<radialGradient id="z"><stop offset="0" stop-color="#fff0c4"/><stop offset=".3" stop-color="#f0c766" stop-opacity=".55"/><stop offset="1" stop-color="#d9a040" stop-opacity="0"/></radialGradient>`
      + `</defs>${stars.filter((_, i) => i % 2 === k).map(spark).join("")}</svg>`)}")`);
  });
  }

  // The two constellations, over and under the bear, come and go on their
  // own (.glimS and .glimc in style.css): each one's stars alone, as a
  // picture, and a mask cut to just around them.
  const cons = [["gold-stars", "star-1-2"], ["gold-stars-2", "star-1-2-2"]]
    .map((ids) => ids.map((id) => svg.querySelector(`#${id}`)).filter(Boolean));
  if (cons.every((c) => c.length)) {
    cons.forEach((els, k) => {
      root.setProperty(`--cons-stars-${k}`, `url("data:image/svg+xml,${encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 784 1358">${out.serializeToString(defs)}`
        + `${els.map((el) => out.serializeToString(el)).join("")}</svg>`)}")`);
      const cut = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 784 1358"><defs>`
        + `<filter id="d" ${area}><feMorphology in="SourceAlpha" operator="dilate" radius="12"/><feGaussianBlur stdDeviation="5"/></filter>`
        + `</defs><g filter="url(#d)">${els.map((el) => out.serializeToString(el)).join("")}</g></svg>`;
      root.setProperty(`--stars-cut-${k}`, `url("data:image/svg+xml,${encodeURIComponent(cut)}")`);
    });
  }
}).catch(() => {});

// Every card back, now and later, gets its sparkle layer.
{
  const R = (a, b) => (a + Math.random() * (b - a)).toFixed(2);
  const dress = (c) => {
    if (c.querySelector(":scope > .glim")) return;
    const g = document.createElement("i");
    g.className = "glim";
    g.setAttribute("aria-hidden", "true");
    // glims: a band of light across the bear · glim2/3: groups 2–5 ·
    // glime1–3: the six echoes · glimw: wake
    // glimS: the two constellations' stars, under the glints · glimk: the
    // bear's four pieces going out and coming back · glimz: its stars
    for (const k of ["glimS s0", "glimS s1", "glims", "glimk k0", "glimk k1", "glimk k2", "glimk k3", "glimz z0", "glimz z1",
      "glim2", "glim3", "glime1", "glime2", "glime3", "glimw"]) {
      const l = document.createElement("i");
      l.className = k;
      if (k === "glims") l.append(document.createElement("i"));
      g.append(l);
    }
    // glimp: floating dust, far and near
    for (const k of ["glimp p0", "glimp p1"]) {
      const l = document.createElement("i");
      l.className = k;
      g.append(l);
    }
    // glimF: a spark running round the gold frame, a head and its trail;
    // each one a sideways slider holding an up-and-down slider holding
    // the spark, so it moves by sliding alone
    const frame = document.createElement("i");
    frame.className = "glimF";
    for (let t = 0; t < 4; t++) {
      const fx = document.createElement("i"), fy = document.createElement("i"), dot = document.createElement("i");
      fx.className = `fx t${t}`; fy.className = "fy";
      fy.append(dot); fx.append(fy); frame.append(fx);
    }
    g.append(frame);
    // glimL: the two constellations' lines drawing in (a band and the lines
    // inside it, sliding opposite ways)
    for (const k of ["glimL l0", "glimL l1"]) {
      const l = document.createElement("i");
      l.className = k;
      l.append(document.createElement("i"));
      g.append(l);
    }
    // glimc: the two constellations fading (over everything, glints too)
    for (const k of ["glimc c0", "glimc c1"]) {
      const l = document.createElement("i");
      l.className = k;
      g.append(l);
    }
    for (let k = 0; k < 6; k++) g.style.setProperty(`--d${k}`, `${R(-8, 0)}s`);
    g.style.setProperty("--gs", R(0.8, 1.25));
    // The bear's glow, its own on every card: one of four pulses at its own
    // pace, and a band of light at its own slant, width, pace and way.
    const twice = Math.random() < 0.3;
    const glow = {
      "--sk": twice ? "bear-twice" : "bear-sweep",
      "--skb": twice ? "bear-twice-back" : "bear-sweep-back",
      "--st": `${R(8, 16)}s`,
      "--dsh": `${R(-16, 0)}s`,
      "--sd": Math.random() < 0.4 ? "reverse" : "normal",
      "--sa": `${R(100, 140)}deg`,
      "--sw": `${R(12, 24)}%`,
      // the bear now and then drawing in and fading out, each card on its
      // own beat. The wait is always ahead, never part-way through, so
      // every card starts empty, and its bear only comes later.
      "--vt": `${R(35, 55)}s`,
      "--dv": `${R(0.5, 6)}s`,
      // each constellation now and then showing: its own beat and wait,
      // always ahead, so it starts hidden
      "--ct0": `${R(30, 50)}s`,
      "--dc0": `${R(2, 30)}s`,
      "--ct1": `${R(30, 50)}s`,
      "--dc1": `${R(2, 30)}s`,
      // the dust: each card's own drift and start
      "--pt0": `${R(70, 100)}s`,
      "--dp0": `${R(-100, 0)}s`,
      "--pt1": `${R(40, 60)}s`,
      "--dp1": `${R(-60, 0)}s`,
      // the frame spark: lap pace, which way round, and when it shows
      "--fl": `${R(6, 10)}s`,
      "--dfl": `${R(-10, 0)}s`,
      "--fd": Math.random() < 0.5 ? "reverse" : "normal",
      "--ft": `${R(20, 38)}s`,
      "--dft": `${R(-38, 0)}s`,
    };
    // On the home screen's fan, the bears come in right to left: the
    // rightmost card first, each one to its left a little later.
    const fd = c.closest(".fd-card");
    if (fd && fd.parentNode) {
      const cards = [...fd.parentNode.children].filter((e) => e.classList.contains("fd-card"));
      const fromRight = cards.length - 1 - cards.indexOf(fd);
      glow["--dv"] = `${(0.5 + fromRight * 1.2 + Math.random() * 0.3).toFixed(2)}s`;
    }
    for (const k in glow) g.style.setProperty(k, glow[k]);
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
