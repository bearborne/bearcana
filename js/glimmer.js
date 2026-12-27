// Star glimmer on the card backs: the stars sparkle, dust drifts down, a
// spark runs round the frame, and the bear and its two constellations are
// drawn star to star as by a pen, then run out again: on one card at a time,
// the next beginning once the last has gone (see takeTurn).
//
// Every card back gets one small canvas over it (<i class="glim">), and one
// clock draws them all. (It used to be some 35 layers and 130 endless CSS
// animations on every card, mostly SVG lines, which the graphics card can't
// run by itself: the page worked flat out just standing still, and anything
// else that moved stuttered. Keep it to the one canvas.)
// A card that can't be seen, is turned over, or is under a page isn't drawn.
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
  const W = 784, H = 1358, TAU = Math.PI * 2;
  const R = (a, b) => a + Math.random() * (b - a);
  // Big stars get only a little bigger glints than small ones, so the
  // biggest stay fine rather than crude.
  const pos = BACK_STARS.map(([x, y, h]) => [(x / 100) * W, (y / 100) * H, 13 + (h / 2 - 13) * 0.35]);
  // The nearest star in another group: the one that answers (the echo).
  const echoOf = pos.map(([x, y], i) => {
    let best = -1, bd = Infinity;
    pos.forEach(([u, v], j) => {
      if (STAR_GROUP[j] === STAR_GROUP[i]) return;
      const d = Math.hypot(u - x, v - y);
      if (d < bd) { bd = d; best = j; }
    });
    return best;
  });
  // Fixed "random" per star, so each looks the same every visit.
  const seeded = (n) => { const v = Math.sin(n * 91.7 + 3.1) * 43758.5; return v - Math.floor(v); };

  // ── The pictures it's drawn from, each made once ──
  const sheet = (w, h, k, paint) => {
    const c = document.createElement("canvas");
    c.width = Math.ceil(w * k); c.height = Math.ceil(h * k);
    const x = c.getContext("2d");
    x.scale(k, k);
    paint(x);
    return c;
  };
  const glow = (x, r, stops) => {
    const g = x.createRadialGradient(0, 0, 0, 0, 0, r);
    stops.forEach(([at, c]) => g.addColorStop(at, c));
    x.fillStyle = g;
    x.beginPath(); x.arc(0, 0, r, 0, TAU); x.fill();
  };
  // a fine four-point star, arms L long, w wide at the waist
  const crossPath = (L, w) => new Path2D(`M0,${-L} Q${w},${-w} ${L},0 Q${w},${w} 0,${L} Q${-w},${w} ${-L},0 Q${-w},${-w} 0,${-L}Z`);
  // One star's glint: a soft glow, a fine four-point cross with its own
  // length and tilt, on some a shorter diagonal cross, and a small core.
  const GL = 40;   // half a glint's picture, in the card's units
  const paintGlint = (x, i) => {
    const r = pos[i][2], a = seeded(i), b = seeded(i + 40), c = seeded(i + 80);
    const L = r * (1.3 + a * 0.6), tilt = ((b - 0.5) * 14 * Math.PI) / 180;
    x.save();
    x.globalAlpha = 0.6 + a * 0.4;
    glow(x, r * (1.1 + c * 0.5), [[0, "rgba(255,224,138,.8)"], [0.4, "rgba(232,180,78,.3)"], [1, "rgba(217,160,64,0)"]]);
    x.fillStyle = "#ffd87a";
    x.globalAlpha = 1;
    x.rotate(tilt);
    x.fill(crossPath(L, L * 0.05));
    if (c > 0.45) {
      const s = L * (0.4 + b * 0.2);
      x.globalAlpha = 0.65;
      x.rotate(Math.PI / 4);
      x.fill(crossPath(s, L * 0.045));
    }
    x.restore();
    x.fillStyle = "#fff1c4";
    x.beginPath(); x.arc(0, 0, r * (0.13 + b * 0.06), 0, TAU); x.fill();
  };
  let ART = null;
  const makeArt = () => {
    const centred = (r, k, paint) => sheet(2 * r, 2 * r, k, (x) => { x.translate(r, r); paint(x); });
    // a star of the drawing: halo and white cross, for a star of size 1
    const drawn = (halo, arm, w) => centred(halo, 32, (x) => {
      glow(x, halo, [[0, "rgba(255,244,210,.9)"], [0.3, "rgba(240,199,102,.45)"], [1, "rgba(217,160,64,0)"]]);
      x.fillStyle = "#fff8e6";
      x.fill(crossPath(arm, w));
    });
    // Floating dust: gold motes at two depths, far (small, faint) and near
    // (bigger, brighter), one per cell of a grid at random inside its cell,
    // so they spread evenly. Clear of the top and bottom edge: it repeats.
    const dust = [[5, 7, 7, 11, 0.7], [3, 5, 12, 19, 1]].map(([cols, rows, r0, r1, op]) => sheet(W, H, 0.4, (x) => {
      const cw = (W - 40) / cols, ch = (H - 60) / rows;
      for (let i = 0; i < cols * rows; i++) {
        x.save();
        x.translate(20 + (i % cols + Math.random()) * cw, 30 + (Math.floor(i / cols) + Math.random()) * ch);
        x.globalAlpha = op * (0.5 + Math.random() * 0.5);
        glow(x, R(r0, r1), [[0, "#fff0c4"], [0.2, "#ffe39a"], [0.5, "rgba(240,199,102,.45)"], [1, "rgba(217,160,64,0)"]]);
        x.restore();
      }
    }));
    ART = {
      glints: pos.map((_, i) => centred(GL, 1, (x) => paintGlint(x, i))),
      bearStar: drawn(2.2, 1.6, 0.16),
      consStar: drawn(2, 1, 0.14),
      dust,
      spark: centred(1, 32, (x) => glow(x, 1, [[0, "#fff8e0"], [0.23, "#ffe29a"], [0.54, "rgba(240,196,100,.4)"], [0.96, "rgba(240,196,100,0)"]])),
    };
  };
  // ── Beats: steps of [%, value], eased between ──
  const bezier = (x1, y1, x2, y2) => {   // a CSS cubic-bezier, looked up from a table
    const N = 128, T = new Float32Array(N + 1);
    const b = (p, q, s) => 3 * p * s * (1 - s) ** 2 + 3 * q * s * s * (1 - s) + s ** 3;
    for (let i = 0, s = 0; i <= N; i++) {
      while (s < 1 && b(x1, x2, s) < i / N) s += 0.002;
      T[i] = b(y1, y2, Math.min(1, s));
    }
    return (u) => { const v = u * N, i = Math.min(N - 1, v | 0); return T[i] + (T[i + 1] - T[i]) * (v - i); };
  };
  const PEN = bezier(0.35, 0, 0.45, 1), SOFT = bezier(0.42, 0, 0.58, 1), EVEN = (u) => u;
  const beat = (steps, q, ease, k = 1) => {
    if (q <= steps[0][0]) return steps[0][k];
    for (let i = 1; i < steps.length; i++) {
      const b = steps[i];
      if (q > b[0]) continue;
      const a = steps[i - 1];
      return a[k] === b[k] ? a[k] : a[k] + (b[k] - a[k]) * ease((q - a[0]) / (b[0] - a[0]));
    }
    return steps[steps.length - 1][k];
  };
  // Steps in order: each kept after the one before.
  const inOrder = (steps) => {
    let last = -1;
    steps.forEach((s) => { s[0] = Math.min(100, Math.max(s[0], last + 0.05)); last = s[0]; });
    return steps;
  };
  // How a glint flashes: quick and bright, fading slower than it came; a
  // double flicker; a soft, dimmer one.
  const FLASH = {
    a: [[0, 0], [3, 1], [7, 0.45], [16, 0]],
    b: [[0, 0], [2.5, 0.9], [5, 0.25], [8, 0.75], [18, 0]],
    c: [[0, 0], [7, 0.6], [22, 0]],
  };
  const GROUPS = [["a", 3.7], ["b", 5.9], ["c", 4.3], ["a", 6.7], ["c", 5.1], ["b", 7.9]];   // [flash, every so many seconds]
  const ECHO = [["a", 0.45], ["b", 0.5], ["c", 0.55], ["a", 0.45], ["c", 0.6], ["b", 0.5]];    // [flash, so long after]
  const byGroup = GROUPS.map((_, g) => pos.map((_, i) => i).filter((i) => STAR_GROUP[i] === g));

  // ── The bear and its constellations, read from card-back-art.svg once ──
  let BEAR = null;
  // Constellation lines: fine gold lines from star to star, like a star
  // map. Each line stops short of its stars, so the stars stay clear. Two
  // chains: the arch over the bear and the V under it, each in pen order.
  const CHAINS = [
    [2, 0, 4, 6, 5, 1, 3],
    [13, 12, 9, 7, 15, 17, 16, 8, 10, 11, 14],
  ];
  const quiet = () => new Promise((r) => (window.requestIdleCallback ? requestIdleCallback(r, { timeout: 1000 }) : setTimeout(r, 50)));
  const readBear = async (text) => {
    const doc = new DOMParser().parseFromString(text, "image/svg+xml");
    const svg = doc.documentElement;
    let bear = doc.querySelector('[stroke="url(#gilt-2)"]');
    while (bear && bear.parentNode !== svg) bear = bear.parentNode;
    if (!bear) return;
    const out = new XMLSerializer();
    // Measured once, out of sight, in the card's own units.
    const probe = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    probe.setAttribute("viewBox", `0 0 ${W} ${H}`);
    probe.setAttribute("style", `position:fixed;left:-9999px;top:0;width:${W}px;height:${H}px;visibility:hidden`);
    probe.innerHTML = out.serializeToString(bear);
    document.body.append(probe);
    const info = [];
    const moved = (d, m) => { const p = new Path2D(); p.addPath(new Path2D(d), m); return p; };
    const size = (m) => Math.sqrt(Math.abs(m.a * m.d - m.b * m.c));
    // What's rubbed out of the drawing (the strokes of an "erase" mask).
    const rubbed = (node) => {
      const id = (node.getAttribute("mask") || "").match(/#([^)"]+)/)?.[1];
      const mask = id && doc.getElementById(id), m = node.getCTM();
      return !mask ? [] : [...mask.querySelectorAll("path")].map((p) => (
        { path: moved(p.getAttribute("d"), m), w: +p.getAttribute("stroke-width") * size(m) }));
    };
    let gilt = null, rub = [];
    try {
      rub = rubbed(probe.firstElementChild);
      // (Measuring along a line is slow, so it's one line at a time, in the
      // page's quiet moments.)
      for (const [i, p] of [...probe.querySelectorAll("path")].entries()) {
        if (p.getAttribute("opacity") === "0") continue;
        await quiet();
        const len = p.getTotalLength(), m = p.getCTM();
        const at = (l) => { const q = p.getPointAtLength(l); return [m.a * q.x + m.c * q.y + m.e, m.b * q.x + m.d * q.y + m.f]; };
        // a star at each end and about every 150 units along the line
        const n = Math.max(1, Math.round((len * Math.hypot(m.a, m.b)) / 150));
        const pts = Array.from({ length: n + 1 }, (_, j) => at((len * j) / n));
        gilt ||= p.parentNode.getCTM();
        info.push({ i, pts, a: pts[0], b: pts[n], L: len * Math.hypot(m.a, m.b), dash: len * Math.max(Math.hypot(m.a, m.b), Math.hypot(m.c, m.d)) * 1.005, k: size(m),
          path: moved(p.getAttribute("d"), m), w: parseFloat(getComputedStyle(p).strokeWidth) * size(m), rub: rubbed(p) });
      }
    } catch {}
    probe.remove();
    if (info.length < 4) return;

    // The bear drawn in like a constellation: its stars twinkle in, then
    // threads of light are traced between them, one line after another as by
    // a pen: first the head's outline in one stroke from the left jaw, then
    // each next line from wherever the pen stopped. The gold settles in behind.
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
    // The beat, in % of each card's own cycle (vt):
    //   2–7     the bear's stars twinkle in, here and there
    //   7.5–22  fine threads of light run along its lines, star to star, as
    //           by a pen, each slower than its turn so they overlap; each
    //           star flares as its thread reaches it
    //   …–24    the gold lines follow just behind the threads, which then fade
    //   25–37   the bear whole (the band of light and the two constellations)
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
    // when the pen (eased in and out) is a share u along its line
    const when = (u) => (u < 0.5 ? Math.sqrt(u / 2) : 1 - Math.sqrt((1 - u) / 2));
    const OFF = 1.02;
    // steps are [%, opacity, how far the line is still to be drawn (1.02 to 0,
    // then on to -1.02 as it runs out)]
    const lines = order.map((o, n) => {
      const from = o.rev ? -OFF : OFF, [i0, id] = ins[n], [u0, ud] = outs[n];
      // the gold: a little behind its thread, warming as it goes
      const lag = Math.min(1.5, id * 0.2), ge = i0 + id + lag;
      return { ...o.d,
        gold: inOrder([[0, 0, from], [i0 + lag, 0.55, from], [ge, 1, 0], [u0, 1, 0], [u0 + ud, 0, -from]]),
        // the thread: bright until the gold has caught up, then a trace
        thread: inOrder([[0, 1, from], [i0, 1, from], [i0 + id, 1, 0], [ge, 1, 0], [Math.min(ge + 3, 36), 0.12, 0], [u0, 0.12, 0], [u0 + ud, 0, -from]]) };
    });
    // The stars: about every 150 units along each line, two close together
    // merged into one. Each flares as the thread reaches it, and once more
    // as its line leaves, then goes out. Steps are [%, opacity, size].
    const stars = [];
    order.forEach((o, n) => {
      const pts = o.rev ? [...o.d.pts].reverse() : o.d.pts;
      pts.forEach((p, j) => {
        if (stars.some((s) => Math.hypot(s.x - p[0], s.y - p[1]) < 45)) return;
        const u = pts.length > 1 ? j / (pts.length - 1) : 0, [i0, id] = ins[n], [u0, ud] = outs[n];
        const pass = i0 + id * when(u), leave = u0 + ud * when(u);
        const born = 2 + Math.random() * Math.max(0, Math.min(5, pass - 5));   // (settled before its thread arrives)
        stars.push({ x: p[0], y: p[1], r: R(7, 12) * 2.2, steps: inOrder([[0, 0, 0.4], [born, 0, 0.4], [born + 0.6, 1, 1.3], [born + 1.8, 0.75, 1],
          [pass - 1, 0.7, 1], [pass, 1, 1.8], [pass + 1.5, 0.8, 1], [pass + 4, 0.45, 0.9],
          [leave - 1, 0.45, 0.9], [leave, 1, 1.4], [leave + 1.5, 0.6, 0.95], [leave + 4, 0, 0.5]]) });
      });
    });
    // The two constellations, drawn once the bear is whole: the arch from the
    // left and the V from the right, the pen easing up to speed and settling,
    // with a soft beat at each star. Out the way they were drawn.
    const CONS_BEAT = [[[26, 31], [36.5, 41]], [[26.8, 32.6], [37, 42.5]]];
    const consWhen = (u) => 0.65 * when(u) + 0.35 * u;   // (a little steadier than the bear's pen)
    const cons = [], flares = [];
    CHAINS.forEach((chain, k) => {
      const segs = chain.slice(1).map((s, n) => {
        const [x1, y1, r1] = pos[chain[n]], [x2, y2, r2] = pos[s];
        const len = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / len, uy = (y2 - y1) / len, a = r1 * 0.9, b = r2 * 0.9;
        return { p: [x1 + ux * a, y1 + uy * a, x2 - ux * b, y2 - uy * b], L: len - a - b, s0: pos[chain[n]], s1: pos[s] };
      });
      const all = segs.reduce((s, g) => s + g.L, 0), [[a, b], [c, d]] = CONS_BEAT[k];
      const at = (u, x, y) => x + (y - x) * consWhen(u);
      let run = 0;
      segs.forEach((g, j) => {
        const u0 = run / all, u1 = (run + g.L) / all, lag = 0.45;
        run += g.L;
        const t0 = at(u0, a, b), t1 = at(u1, a, b), o0 = at(u0, c, d), o1 = at(u1, c, d);
        cons.push({ path: new Path2D(`M${g.p[0]},${g.p[1]}L${g.p[2]},${g.p[3]}`), dash: g.L,
          gold: inOrder([[0, 0, OFF], [t0 + lag, 0.6, OFF], [t1 + lag, 1, 0], [o0, 1, 0], [o1, 0, -OFF]]),
          thread: inOrder([[0, 1, OFF], [t0, 1, OFF], [t1, 1, 0], [t1 + lag + 0.3, 1, 0], [t1 + lag + 2.2, 0.1, 0], [o0, 0.1, 0], [o1, 0, -OFF]]) });
        // a flare as the pen gets to a star, a smaller one as it leaves
        const flare = ([x, y, r], tin, tout) => flares.push({ x, y, r: r * 0.9 * 2,
          steps: inOrder([[0, 0, 0.4], [tin - 0.5, 0, 0.4], [tin, 1, 1.5], [tin + 1.8, 0, 0.8], [tout - 0.4, 0, 0.6], [tout, 0.7, 1.15], [tout + 1.5, 0, 0.7]]) });
        if (!j) flare(g.s0, t0 - 0.2, o0);
        flare(g.s1, t1, o1);
      });
    });
    // The constellations' own stars, a still picture, there only while they are.
    const art = [["gold-stars", "star-1-2"], ["gold-stars-2", "star-1-2-2"]].flat()
      .map((id) => svg.querySelector(`#${id}`)).filter(Boolean).map((e) => out.serializeToString(e)).join("");
    const pic = new Image();
    BEAR = { lines: lines.sort((p, q) => q.rub.length - p.rub.length), stars, cons, flares, rub, gilt, whole: null, consPic: null };
    BEAR.whole = new Path2D();
    lines.forEach((l) => BEAR.whole.addPath(l.path));
    pic.onload = () => { BEAR.consPic = sheet(W, H, 0.5, (x) => x.drawImage(pic, 0, 0, W, H)); };
    pic.src = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${art}</svg>`)}`;
  };
  if (!calm) fetch("card-back-art.svg").then((r) => r.text()).then((text) => {
    return readBear(text);
  }).catch(() => {});

  // ── Drawing one card ──
  const BEAR_START = 1.5, BEAR_END = 49;   // the part of the beat with anything to see
  let turn = null;   // the one card whose bear is being drawn
  let woken = null, wokenAt = 0;   // the card under the pointer or a finger
  const CONS_SHOW = [[24, 0], [26.5, 1], [42, 1], [46, 0]];
  const BAND_SHOW = [[25, 0], [27, 1], [35, 1], [37, 0]];
  const FRAME_SHOW = [[0, 0], [6, 1], [38, 1], [46, 0]];
  // where the band of light is, from one side (-1) to the other (1)
  const ONCE = [[0, -1], [24, 1]], TWICE = [[0, -1], [20, 1], [20.01, -1], [27, -1], [39, 1]];
  // the frame's sides by their share of the way round: top 18%, right to 50%
  const FRAME_X = [[0, 0], [18.08, 1], [50, 1], [68.08, 0]], FRAME_Y = [[18.08, 0], [50, 1], [68.08, 1], [100, 0]];
  const FB = { x: W * 0.0265, y: H * 0.0175, w: W * 0.947, h: H * 0.965 };
  const pct = (t, T) => ((((t % T) + T) % T) / T) * 100;

  const line = (x, l, steps, q) => {
    const o = beat(steps, q, PEN), off = beat(steps, q, PEN, 2);
    if (o < 0.01 || Math.abs(off) >= 1.02) return false;
    x.globalAlpha = o;
    if (off) { x.setLineDash([l.dash, l.dash * 3]); x.lineDashOffset = off * l.dash; }
    else x.setLineDash([]);
    return true;
  };
  const stamp = (x, pic, s, q) => {
    const o = beat(s.steps, q, SOFT);
    if (o < 0.01) return;
    const r = s.r * beat(s.steps, q, SOFT, 2);
    x.globalAlpha = o;
    x.drawImage(pic, s.x - r, s.y - r, 2 * r, 2 * r);
  };
  const rubOut = (x, list) => {
    if (!list.length) return;
    x.globalCompositeOperation = "destination-out";
    x.globalAlpha = 1;
    x.setLineDash([]);
    list.forEach((r) => { x.lineWidth = r.w; x.stroke(r.path); });
    x.globalCompositeOperation = "source-over";
  };
  const drawBear = (x, p, t, q) => {
    if (q < 2 || q > BEAR_END) return;
    x.lineCap = x.lineJoin = "round";
    if (q > 7) {
      const m = BEAR.gilt, g = x.createLinearGradient(m.a * 200 + m.c * 350 + m.e, m.b * 200 + m.d * 350 + m.f, m.a * 600 + m.c * 900 + m.e, m.b * 600 + m.d * 900 + m.f);
      g.addColorStop(0, "#e8d2a9"); g.addColorStop(0.5, "#d6ae62"); g.addColorStop(1, "#9a7d47");
      for (const l of BEAR.lines) {
        if (line(x, l, l.gold, q)) { x.strokeStyle = g; x.lineWidth = l.w; x.stroke(l.path); }
        if (line(x, l, l.thread, q)) { x.strokeStyle = "#fffbe8"; x.lineWidth = 1.5 * l.k; x.stroke(l.path); }
        rubOut(x, l.rub);
      }
      rubOut(x, BEAR.rub);
      // Now and then a slanted band of light runs across the bear (painted
      // only on the lines already there, so what's rubbed out stays out).
      const show = beat(BAND_SHOW, q, SOFT);
      if (show > 0.01) {
        let b = pct(t, p.st);
        if (p.back) b = 100 - b;
        const at = beat(p.twice ? TWICE : ONCE, b, PEN);
        if (Math.abs(at) < 0.999) {
          const sx = Math.sin(p.sa), sy = -Math.cos(p.sa), half = (Math.abs(W * sx) + Math.abs(H * sy)) / 2, cx = W / 2 + at * W, cy = H / 2;
          const bg = x.createLinearGradient(cx - sx * half, cy - sy * half, cx + sx * half, cy + sy * half);
          bg.addColorStop(0.5 - p.sw, "rgba(255,247,219,0)"); bg.addColorStop(0.47, "rgba(255,247,219,1)");
          bg.addColorStop(0.53, "rgba(255,247,219,1)"); bg.addColorStop(0.5 + p.sw, "rgba(255,247,219,0)");
          x.strokeStyle = bg;
          x.setLineDash([]);
          x.globalCompositeOperation = "source-atop";
          x.globalAlpha = show; x.lineWidth = 6; x.stroke(BEAR.whole);
          x.globalCompositeOperation = "source-over";
        }
      }
    }
    for (const s of BEAR.stars) stamp(x, ART.bearStar, s, q);
    if (q < 24 || q > 46) return;
    if (BEAR.consPic) {
      x.globalAlpha = beat(CONS_SHOW, q, SOFT);
      x.drawImage(BEAR.consPic, 0, 0, W, H);
    }
    for (const l of BEAR.cons) {
      if (line(x, l, l.gold, q)) {
        const o = x.globalAlpha;
        x.strokeStyle = "#f3d690";
        x.globalAlpha = o * 0.13; x.lineWidth = 8; x.stroke(l.path);
        x.globalAlpha = o * 0.85; x.lineWidth = 2.2; x.stroke(l.path);
      }
      if (line(x, l, l.thread, q)) { x.strokeStyle = "#fffbe8"; x.lineWidth = 1.3; x.stroke(l.path); }
    }
    for (const s of BEAR.flares) stamp(x, ART.consStar, s, q);
  };
  const glints = (x, g, o, echo) => {
    if (o < 0.01) return;
    x.globalAlpha = echo ? o * 0.55 : o;
    for (const i of byGroup[g]) {
      const j = echo ? echoOf[i] : i, r = GL * (echo ? 0.75 : 1);
      x.drawImage(ART.glints[j], pos[j][0] - r, pos[j][1] - r, 2 * r, 2 * r);
    }
  };
  const drawCard = (c, now) => {
    const { x, cv, p } = c, t = (now - c.born) / 1000;
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.clearRect(0, 0, cv.width, cv.height);
    // (laid over the card back as it lies itself: covering it, centred)
    const k = Math.max(cv.width / W, cv.height / H);
    x.setTransform(k, 0, 0, k, (cv.width - W * k) / 2, (cv.height - H * k) / 2);
    if (c === turn) {
      // (its own clock: it stands still while the card isn't being drawn)
      c.beat += (Math.min(250, now - (c.last || now)) / 1000 / p.vt) * 100;
      drawBear(x, p, t, c.beat);
    }
    for (let g = 0; g < 6; g++) {
      const T = GROUPS[g][1] * p.gs, at = t - p.d[g];
      glints(x, g, beat(FLASH[GROUPS[g][0]], pct(at, T), EVEN));
      if (t > ECHO[g][1]) glints(x, g, beat(FLASH[ECHO[g][0]], pct(at - ECHO[g][1], T), EVEN), true);
    }
    // touched: every star lit, swelling and dimming slowly while it lasts
    c.lit += ((c === woken ? 1 : 0) - c.lit) * Math.min(1, (now - (c.last || now)) / 160);
    c.last = now;
    if (c.lit > 0.01) {
      x.globalAlpha = c.lit * (0.675 + 0.325 * Math.cos(((now - wokenAt) / 2200) * TAU));
      pos.forEach(([px, py], i) => x.drawImage(ART.glints[i], px - GL * 0.9, py - GL * 0.9, GL * 1.8, GL * 1.8));
    }
    if (c.fan) return;
    // the dust, sliding down in a loop, brightening and dimming a little
    for (let n = 0; n < 2; n++) {
      const y = (pct(t - p.dp[n], p.pt[n]) / 100) * H, s = pct(t - p.dp[n], n ? 5 : 7);
      x.globalAlpha = 0.45 + 0.55 * SOFT(s < 50 ? s / 50 : 2 - s / 50);
      x.drawImage(ART.dust[n], 0, y, W, H);
      x.drawImage(ART.dust[n], 0, y - H, W, H);
    }
    // a spark running round the gold frame now and then, and its trail
    const f = beat(FRAME_SHOW, pct(t - p.dft, p.ft), SOFT);
    if (f > 0.01) for (let n = 0; n < 4; n++) {
      let u = pct(t - p.dfl - n * 0.07, p.fl);
      if (p.fback) u = 100 - u;
      const r = (FB.w * [0.1, 0.075, 0.055, 0.04][n]) / 2;
      x.globalAlpha = f * [1, 0.7, 0.45, 0.25][n];
      x.drawImage(ART.spark, FB.x + FB.w * beat(FRAME_X, u, EVEN) - r, FB.y + FB.h * beat(FRAME_Y, u, EVEN) - r, 2 * r, 2 * r);
    }
  };

  // ── The one clock ──
  const cards = new Map();   // each .glim holder, and its card
  const EVERY = LITE ? 32 : 15;   // ms between one card's drawings
  let running = false, looked = 0, resting = false;
  const seen = (c) => {
    if (!c.near || !c.w) return false;
    const h = c.host;
    return !h || !(h.classList.contains("gone") || h.classList.contains("turned") || h.classList.contains("flipped"));
  };
  // Whose turn it is to have its bear drawn: one card's at a time, until it
  // has run out again or the card can't be seen any more. Next is the card
  // that has waited longest. A card on its own rests a while in between.
  const takeTurn = (now) => {
    if (turn && seen(turn) && turn.beat <= BEAR_END) return;
    if (turn) { turn.done = now; turn = null; }
    if (!BEAR) return;
    let best = null, others = false;
    for (const c of cards.values()) {
      if (c.plain || !seen(c) || now - c.born < 500) continue;
      if (best) others = true;
      if (!best || c.done < best.done || (c.done === best.done && c.order < best.order)) best = c;
    }
    if (!best || (!others && best.done && now - best.done < best.p.vt * 500)) return;
    turn = best;
    turn.beat = BEAR_START;
  };
  const frame = (now) => {
    // (under a page, or while one opens or closes over them, they hold still)
    if (now - looked > 200) { looked = now; resting = !!document.querySelector(".sheet.hole-moving") || sheetCovers(); }
    if (!resting) takeTurn(now);
    let any = false;
    for (const c of cards.values()) {
      if (!seen(c)) continue;
      any = true;
      if (resting || now < c.next || c.deck?.classList.contains("dawning")) continue;
      c.next = Math.max(c.next + EVERY, now + EVERY / 2);
      if (!c.x) {
        c.cv = document.createElement("canvas");
        c.x = c.cv.getContext("2d");
        c.g.append(c.cv);
      }
      if (c.resized) {
        c.resized = false;
        const r = Math.max(1.5, PX(2));
        c.cv.width = Math.round(c.w * r); c.cv.height = Math.round(c.h * r);
      }
      if (!ART) makeArt();
      drawCard(c, now);
    }
    if (any) requestAnimationFrame(frame);
    else running = false;
  };
  const wake = () => { if (!running) { running = true; requestAnimationFrame(frame); } };
  // (which cards are on screen, and their sizes, told by the browser: never
  // measured mid-animation)
  const near = new IntersectionObserver((list) => list.forEach((e) => {
    const c = cards.get(e.target);
    if (!c) return;
    c.near = e.isIntersecting;
    if (!c.near && !e.target.isConnected) { cards.delete(e.target); near.unobserve(e.target); sized.unobserve(e.target); }
    else if (c.near) wake();
  }));
  const sized = new ResizeObserver((list) => list.forEach((e) => {
    const c = cards.get(e.target), { width, height } = e.contentRect;
    if (!c || !width) return;
    if (c.w !== width || c.h !== height) { c.w = width; c.h = height; c.resized = true; }
    wake();
  }));

  // Every card back, now and later, gets its sparkle.
  const dress = (c) => {
    if (c.querySelector(":scope > .glim")) return;
    // The fan's cards lie over each other, so most of each is hidden: only
    // every other one gets glints, and none of them dust or the frame spark.
    const fan = c.matches(".fan-card");
    if (fan && +c.style.getPropertyValue("--i") % 2 === 0) return;
    // The deck pile's cards lie exactly under its top one: only that one shows.
    if (c.matches(".deck .cback") && c !== c.parentNode.lastElementChild) return;
    // The card flying from the fan to its place moves too fast to see glints.
    if (c.matches(".flyer")) return;
    const g = document.createElement("i");
    g.className = "glim";
    g.setAttribute("aria-hidden", "true");
    const p = {
      gs: R(0.8, 1.25), d: GROUPS.map(() => R(-8, 0)),
      // the band of light: its own slant, width, pace and way
      twice: Math.random() < 0.3, st: R(8, 16), back: Math.random() < 0.4, sa: (R(100, 140) * Math.PI) / 180, sw: R(0.12, 0.24),
      // the bear's beat, in seconds (it's there for about half of it)
      vt: R(35, 55),
      pt: [R(70, 100), R(40, 60)], dp: [R(-100, 0), R(-60, 0)],
      fl: R(6, 10), dfl: R(-10, 0), fback: Math.random() < 0.5, ft: R(20, 38), dft: R(-38, 0),
    };
    // On the home screen's fan, the bears take their turns right to left.
    let order = 0;
    const fd = c.closest(".fd-card");
    if (fd && fd.parentNode) {
      const all = [...fd.parentNode.children].filter((e) => e.classList.contains("fd-card"));
      order = all.length - 1 - all.indexOf(fd);
    }
    c.append(g);
    const now = performance.now();
    cards.set(g, { g, p, fan, born: now, next: now + Math.random() * EVERY, near: false, w: 0, h: 0, x: null, lit: 0, last: 0,
      beat: 0, done: 0, order,
      // The deck and the fan you pick from stay empty sky with only their
      // glints: no bear, no constellations.
      plain: fan || c.matches(".deck .cback"), host: c.closest(".tcard, .fd-card"), deck: c.closest("#floatDeck") });
    near.observe(g);
    sized.observe(g);
  };
  if (!calm) {   // (with motion turned down, the card backs are still pictures)
    document.addEventListener("visibilitychange", wake);
    const touch = (e) => {
      const at = e.target.closest?.(".cback, .fd-card"), g = at && at.querySelector(".glim"), c = (g && cards.get(g)) || null;
      if (c !== woken) { woken = c; wokenAt = performance.now(); }
    };
    addEventListener("pointerover", (e) => { if (e.pointerType === "mouse") touch(e); }, { passive: true });
    addEventListener("pointerdown", touch, { passive: true });
    ["pointerup", "pointercancel"].forEach((n) => addEventListener(n, (e) => { if (e.pointerType !== "mouse") woken = null; }, { passive: true }));
    document.querySelectorAll(".cback").forEach(dress);
    new MutationObserver((list) => {
      for (const m of list) for (const n of m.addedNodes) {
        if (n.nodeType !== 1 || n.classList.contains("glim")) continue;
        if (n.classList.contains("cback")) dress(n);
        if (n.firstElementChild) n.querySelectorAll(".cback").forEach(dress);
      }
    }).observe(document.body, { childList: true, subtree: true });
  }
}
