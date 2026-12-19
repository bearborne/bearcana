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
// The two constellations' lines, star to star (filled in below).
const CONS_SEGS = [];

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

  // Constellation lines: fine gold lines from star to star, like a star
  // map, drawn in by a pen with the bear's drawing (.glimd, below). Each
  // line stops short of its stars, so the stars stay clear. Two chains:
  // over and under the bear.
  const CHAINS = [
    [2, 0, 4, 6, 5, 1, 3],                      // the arch over the bear
    [14, 11, 10, 8, 16, 17, 15, 7, 9, 12, 13],  // the V under it
  ];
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

  CHAINS.forEach((chain) => {
    const segs = [];
    for (let n = 1; n < chain.length; n++) {
      const [x1, y1, r1] = pos[chain[n - 1]], [x2, y2, r2] = pos[chain[n]];
      const len = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / len, uy = (y2 - y1) / len;
      const a = r1 * 0.9, b = r2 * 0.9;
      segs.push({ p: [x1 + ux * a, y1 + uy * a, x2 - ux * b, y2 - uy * b], L: len - a - b,
        s0: [x1, y1, r1], s1: [x2, y2, r2] });
    }
    CONS_SEGS.push(segs);
  });
}

// The bear's lines lit up: a copy of just the bear, taken from
// card-back-art.svg once and filtered once into a still picture,
// --bear-lines (pale gold, with a fine bright edge), used by the band of
// light (.glims).
// Only opacity and sliding move, so phones stay smooth.
// The bear's drawing, once built (below), and how each card gets its own copy.
let BEAR_DRAW = null, bearDrawN = 0;
const whenIdle = (f) => (window.requestIdleCallback ? requestIdleCallback(f, { timeout: 2000 }) : setTimeout(f, 800));
const fillBearDraw = (el) => {
  if (BEAR_DRAW && !el.firstChild) el.innerHTML = BEAR_DRAW.replace(/__K/g, `_${++bearDrawN}`);
};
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
  // constellation, over the empty sky (card-back-sky.svg): its stars
  // first, then threads of light between them (.glimd, below).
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
      info.push({ i, y: at(len / 2)[1], pts, a: pts[0], b: pts[n], L: len * Math.hypot(m.a, m.b), fill: getComputedStyle(p).stroke === "none" });
    });
  } catch {}
  probe.remove();
  if (info.length >= 4) {
  // The bear drawn in like a constellation (.glimd): its stars twinkle
  // in, then threads of light are traced between them, one line after
  // another as by a pen: first the head's outline in one stroke from the
  // left jaw, then each next line from wherever the pen stopped. The gold
  // settles in behind (the nose too, now an outline). A filled shape, if
  // one is ever added, fades in at its turn instead.
  // Every card holds its own copy of the bear as a drawing; lines and
  // threads are dashes that slide along them. Each line, thread and star
  // has its own @keyframes (bdN, btN, bsN), all on the card's beat
  // (--vt, --dv).
  const left = new Map(info.map((d) => [d.i, d]));
  const first = info.reduce((m, d) => (d.L > m.L ? d : m));
  let pen = first.a[0] < first.b[0] ? first.a : first.b;
  const order = [];
  while (left.size) {
    let best = null, bd = Infinity, rev = false;
    for (const d of left.values()) for (const [p, r] of [[d.a, false], [d.b, true]]) {
      const q = Math.hypot(p[0] - pen[0], p[1] - pen[1]);
      if (q < bd) { bd = q; best = d; rev = r; }
    }
    left.delete(best.i);
    order.push({ d: best, rev, lift: bd });
    pen = rev ? best.a : best.b;
  }
  const total = order.reduce((s, o) => s + o.d.L, 0);
  const filled = new Set(info.filter((d) => d.fill).map((d) => d.i));   // (none today)
  // The beat, in % of --vt:
  //   2–7     the bear's stars twinkle in, here and there
  //   7.5–22  fine threads of light run along its lines, star to star, as
  //           by a pen, each slower than its turn so they overlap; each
  //           star flares as its thread reaches it
  //   …–24    the gold lines follow just behind the threads, which then fade
  //   25–37   the bear whole (the band of light and the two constellations
  //           come then: style.css)
  //   37–44   the lines run out the way they came, each star flaring as
  //           its line leaves it, then going out (by about 48); empty sky
  //           until next time
  // The pen's own time first: each line's length, a short lift between
  // lines; then fitted to the beat.
  const slots = [];
  let t = 0;
  order.forEach((o, n) => {
    if (n) t += 0.15 + o.lift / 4000;
    const d = Math.max(0.9, (o.d.L / total) * 7);
    slots.push([t, d]);
    t += d;
  });
  const fit = (a, b) => slots.map(([s0, d]) => [a + (s0 / t) * (b - a), (d / t) * (b - a)]);
  const ins = fit(7.5, 18).map(([a, d]) => [a, Math.min(d * 2.5, 22 - a)]), outs = fit(37, 44);
  const p2 = (v) => +v.toFixed(2);
  const OFF = 1.02;
  // @keyframes from [%, style] steps, each kept after the one before
  const kf = (name, steps) => {
    let last = -1;
    return `@keyframes ${name} { ${steps.map(([p, css]) => {
      const q = Math.min(100, Math.max(p2(p), p2(last + 0.05)));
      last = q;
      return `${q}% { ${css} }`;
    }).join(" ")} }`;
  };
  const frames = [];
  order.forEach((o, n) => {
    const from = o.rev ? -OFF : OFF, [i0, id] = ins[n], [u0, ud] = outs[n];
    const g0 = i0 + id * 0.4, g1 = Math.min(g0 + 3, 25);   // (filled shapes)
    if (filled.has(o.d.i)) {
      frames.push(kf(`bd${n}`, [[0, "opacity: 0"], [g0, "opacity: 0"], [g1, "opacity: 1"],
        [u0, "opacity: 1"], [u0 + ud, "opacity: 0"], [100, "opacity: 0"]]));
      return;
    }
    const on = "opacity: 1; stroke-dashoffset: 0", gone = `opacity: 0; stroke-dashoffset: ${-from}`;
    // the gold line: follows a little behind its thread, warming as it
    // goes, so it never shows ahead of the pen; runs out at the end
    const lag = Math.min(1.5, id * 0.2), ge = i0 + id + lag;
    frames.push(kf(`bd${n}`, [[0, `opacity: 0; stroke-dashoffset: ${from}`], [i0 + lag, `opacity: .55; stroke-dashoffset: ${from}`],
      [ge, on], [u0, on], [u0 + ud, gone], [100, gone]]));
    // its thread of light: drawn as by a pen, stays bright until the
    // gold has caught up, then fades to a trace
    const trace = "opacity: .12; stroke-dashoffset: 0";
    frames.push(kf(`bt${n}`, [[0, `opacity: 1; stroke-dashoffset: ${from}`], [i0, `opacity: 1; stroke-dashoffset: ${from}`],
      [i0 + id, on], [ge, on], [Math.min(ge + 3, 36), trace], [u0, trace], [u0 + ud, gone], [100, gone]]));
  });
  // The stars: about every 150 units along each line, two close together
  // merged into one. Each knows its line and how far along it sits, so it
  // flares as the thread reaches it.
  const starList = [];
  order.forEach((o, n) => {
    if (filled.has(o.d.i)) return;
    const pts = o.rev ? [...o.d.pts].reverse() : o.d.pts;
    pts.forEach((p, j) => {
      if (starList.some((s) => Math.hypot(s.p[0] - p[0], s.p[1] - p[1]) < 45)) return;
      starList.push({ p, n, u: pts.length > 1 ? j / (pts.length - 1) : 0 });
    });
  });
  // when the pen (eased in and out) is a share u along its line
  const when = (u) => (u < 0.5 ? Math.sqrt(u / 2) : 1 - Math.sqrt((1 - u) / 2));
  const starSvg = starList.map((s, k) => {
    const [i0, id] = ins[s.n], [u0, ud] = outs[s.n];
    const pass = i0 + id * when(s.u), leave = u0 + ud * when(s.u);
    // born early enough to have settled before its thread arrives
    const born = 2 + Math.random() * Math.max(0, Math.min(5, pass - 5));
    const sc = (o, z) => `opacity: ${o}; transform: scale(${z})`;
    // twinkles in with a small flash; flares as the thread passes; flares
    // once more as its line leaves, then goes out: so the bear fades the
    // way it was drawn, not all at once
    frames.push(kf(`bs${k}`, [[0, sc(0, 0.4)], [born, sc(0, 0.4)], [born + 0.6, sc(1, 1.3)], [born + 1.8, sc(0.75, 1)],
      [pass - 1, sc(0.7, 1)], [pass, sc(1, 1.8)], [pass + 1.5, sc(0.8, 1)], [pass + 4, sc(0.45, 0.9)],
      [leave - 1, sc(0.45, 0.9)], [leave, sc(1, 1.4)], [leave + 1.5, sc(0.6, 0.95)], [leave + 4, sc(0, 0.5)], [100, sc(0, 0.5)]]));
    const r = 7 + Math.random() * 5, [x, y] = s.p, a = r * 1.6, w = r * 0.16;
    return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><g class="bs" style="animation-name: bs${k}">`
      + `<circle r="${(r * 2.2).toFixed(1)}" fill="url(#bsh)"/>`
      + `<path fill="#fff8e6" d="M0,${-a} Q${w},${-w} ${a},0 Q${w},${w} 0,${a} Q${-w},${w} ${-a},0 Q${-w},${-w} 0,${-a}Z"/></g></g>`;
  }).join("");
  // The two constellations, drawn by a pen once the bear is whole: star to
  // star, the arch from the left and the V from the right, the pen easing
  // up to speed and settling, with a soft beat at each star; each star
  // flares as the pen reaches it. A fine white thread leads, the gold
  // follows just behind. They go out the way they were drawn, the tail
  // running after the pen.
  //   arch in 26–31, V in 26.8–32.6 · out 36.5–41 and 37–42.5
  const CONS_BEAT = [[[26, 31], [36.5, 41]], [[26.8, 32.6], [37, 42.5]]];
  // a little steadier than the bear's pen: eased, but never stopped
  const consWhen = (u) => 0.65 * when(u) + 0.35 * u;
  let consSvg = "";
  CONS_SEGS.forEach((segs0, k) => {
    const segs = k ? [...segs0].reverse().map((g) => ({ p: [g.p[2], g.p[3], g.p[0], g.p[1]], L: g.L, s0: g.s1, s1: g.s0 })) : segs0;
    const [[a, b], [c, d]] = CONS_BEAT[k];
    const total = segs.reduce((s, g) => s + g.L, 0);
    let run = 0;
    const at = (u, [x, y]) => x + (y - x) * consWhen(u);
    segs.forEach((g, j) => {
      const u0 = run / total, u1 = (run + g.L) / total;
      run += g.L;
      const t0 = at(u0, [a, b]), t1 = at(u1, [a, b]), o0 = at(u0, [c, d]), o1 = at(u1, [c, d]);
      const name = `c${k}_${j}`, lag = 0.45;
      const hid = "stroke-dashoffset: 1.02", on = "opacity: 1; stroke-dashoffset: 0", gone = "opacity: 0; stroke-dashoffset: -1.02";
      // the gold: just behind the thread, warming as it goes
      frames.push(kf(`${name}g`, [[0, `opacity: 0; ${hid}`], [t0 + lag, `opacity: .6; ${hid}`],
        [t1 + lag, on], [o0, on], [o1, gone], [100, gone]]));
      // the thread: bright at the pen, fading to a trace once the gold is there
      const trace = "opacity: .1; stroke-dashoffset: 0";
      frames.push(kf(`${name}t`, [[0, `opacity: 1; ${hid}`], [t0, `opacity: 1; ${hid}`],
        [t1, on], [t1 + lag + 0.3, on], [t1 + lag + 2.2, trace], [o0, trace], [o1, gone], [100, gone]]));
      const [x1, y1, x2, y2] = g.p.map((v) => v.toFixed(1));
      const line = `M${x1},${y1}L${x2},${y2}`;
      consSvg += `<path class="bl" pathLength="1" d="${line}" fill="none" stroke="#f3d690" stroke-width="8" stroke-opacity=".13" stroke-linecap="round" style="animation-name: ${name}g"/>`
        + `<path class="bl" pathLength="1" d="${line}" fill="none" stroke="#f3d690" stroke-width="2.2" stroke-opacity=".85" stroke-linecap="round" style="animation-name: ${name}g"/>`
        + `<path class="bt" pathLength="1" d="${line}" fill="none" stroke="#fffbe8" stroke-width="1.3" stroke-linecap="round" style="animation-name: ${name}t"/>`;
      // the star the pen sets out from (the first one only) and the one it
      // reaches: a flare as the pen gets there, a smaller one as it leaves
      const flare = ([x, y, r], tin, tout, m) => {
        const sc = (o, z) => `opacity: ${o}; transform: scale(${z})`;
        frames.push(kf(`${name}f${m}`, [[0, sc(0, 0.4)], [tin - 0.5, sc(0, 0.4)], [tin, sc(1, 1.5)], [tin + 1.8, sc(0, 0.8)],
          [tout - 0.4, sc(0, 0.6)], [tout, sc(0.7, 1.15)], [tout + 1.5, sc(0, 0.7)], [100, sc(0, 0.7)]]));
        const s = r * 0.9, w = s * 0.14;
        consSvg += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><g class="bs" style="animation-name: ${name}f${m}">`
          + `<circle r="${(s * 2).toFixed(1)}" fill="url(#bsh)"/>`
          + `<path fill="#fff8e6" d="M0,${-s} Q${w},${-w} ${s},0 Q${w},${w} 0,${s} Q${-w},${w} ${-s},0 Q${-w},${-w} 0,${-s}Z"/></g></g>`;
      };
      if (!j) flare(g.s0, t0 - 0.2, o0, 0);
      flare(g.s1, t1, o1, 1);
    });
  });
  const st = document.createElement("style");
  st.textContent = frames.join("\n");
  document.head.append(st);
  // the drawing: just the bear and what it uses from <defs>, each line
  // with its thread over it, the stars on top; every id marked __K, to be
  // made each card's own (fillBearDraw)
  const c = svg.cloneNode(true);
  const cb = [...c.children][[...svg.children].indexOf(bear)];
  [...c.children].forEach((el) => { if (el !== cb && el.tagName !== "defs") el.remove(); });
  const keepAt = new Map(order.map((o, n) => [o.d.i, n]));
  [...cb.querySelectorAll("path")].forEach((p, i) => {
    if (!keepAt.has(i)) { p.remove(); return; }
    const n = keepAt.get(i);
    p.setAttribute("pathLength", "1");
    p.setAttribute("class", "bl");
    p.setAttribute("style", `animation-name: bd${n}`);
    if (filled.has(i)) return;
    const th = p.cloneNode();
    th.removeAttribute("opacity");
    th.setAttribute("class", "bt");
    th.setAttribute("stroke", "#fffbe8");
    th.setAttribute("stroke-width", "1.5");
    th.setAttribute("fill", "none");
    th.setAttribute("style", `animation-name: bt${n}`);
    p.after(th);
  });
  const cdefs = c.querySelector("defs");
  if (cdefs) {
    const used = new Set();
    let text = out.serializeToString(cb), grew = true;
    while (grew) {
      grew = false;
      for (const [, id] of text.matchAll(/(?:url\(#|href="#)([^)"]+)/g)) if (!used.has(id)) { used.add(id); grew = true; }
      text = [...cdefs.children].filter((e) => used.has(e.id)).map((e) => out.serializeToString(e)).join("");
    }
    [...cdefs.children].forEach((e) => { if (!used.has(e.id)) e.remove(); });
  }
  c.removeAttribute("width"); c.removeAttribute("height");
  c.setAttribute("preserveAspectRatio", "xMidYMid slice");
  let draw = out.serializeToString(c).replace(/<\/svg>\s*$/, `<defs><radialGradient id="bsh">`
    + `<stop offset="0" stop-color="#fff4d2" stop-opacity=".9"/><stop offset=".3" stop-color="#f0c766" stop-opacity=".45"/>`
    + `<stop offset="1" stop-color="#d9a040" stop-opacity="0"/></radialGradient></defs>${starSvg}${consSvg}</svg>`);
  for (const [, id] of draw.matchAll(/ id="([^"]+)"/g)) {
    draw = draw.split(`id="${id}"`).join(`id="${id}__K"`).split(`url(#${id})`).join(`url(#${id}__K)`).split(`href="#${id}"`).join(`href="#${id}__K"`);
  }
  BEAR_DRAW = draw;
  document.querySelectorAll(".glimd").forEach(fillBearDraw);
  }

  // The two constellations, over and under the bear, come and go with the
  // bear (.glimS and .glimc in style.css): each one's stars alone, as a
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
    // The fan's cards lie over each other, so most of each is hidden: only
    // every other one gets glints, and none of them dust or the frame
    // spark. (All of it on every fan card kept ~600 animations running
    // and made picking lag.)
    const fan = c.matches(".fan-card");
    if (fan && +c.style.getPropertyValue("--i") % 2 === 0) return;
    // The deck pile's cards lie exactly under its top one: only that one
    // shows, so only it gets glints. (Ten sets of glints on a pile that
    // moves made the spread's cast and the fan's opening stutter.)
    if (c.matches(".deck .cback") && c !== c.parentNode.lastElementChild) return;
    // The card flying from the fan to its place moves too fast to see
    // glints, and their layers moving with it made the flight lag.
    if (c.matches(".flyer")) return;
    const g = document.createElement("i");
    g.className = "glim";
    g.setAttribute("aria-hidden", "true");
    // glims: a band of light across the bear · glim2/3: groups 2–5 ·
    // glime1–3: the six echoes · glimw: wake
    // glimS: the two constellations' stars, under the glints · glimd: the
    // bear drawn in and out, stars, threads and lines
    // The deck, the fan you pick from and the card flying out of it stay
    // empty sky with only their glints: no bear, no constellations (the
    // flyer is a copy of a fan card, and it must stay light to move).
    const plain = c.matches(".fan-card, .deck .cback, .flyer");
    for (const k of ["glimS s0", "glimS s1", "glims", "glimd",
      "glim2", "glim3", "glime1", "glime2", "glime3", "glimw"]) {
      if (plain && /^glim[sSd]\b/.test(k)) continue;
      const l = document.createElement("i");
      l.className = k;
      if (k === "glims") l.append(document.createElement("i"));
      // the bear's drawing is big: it goes in once the page is idle, so a
      // card being picked or laid down never waits for it (the card starts
      // as empty sky either way)
      if (k === "glimd") whenIdle(() => fillBearDraw(l));
      g.append(l);
    }
    // glimp: floating dust, far and near
    for (const k of fan ? [] : ["glimp p0", "glimp p1"]) {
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
    if (!fan) g.append(frame);
    // glimc: the two constellations fading (over everything, glints too)
    for (const k of plain ? [] : ["glimc c0", "glimc c1"]) {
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
