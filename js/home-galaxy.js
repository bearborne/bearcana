// The home page's lower half: a dark world with a galaxy inside it, and round its
// edge the three ways in (Tarot, Astrology, Dream Roarnle), in the light of a Sun
// about to rise. The card of the day decides the galaxy's shape and colours.
// The Tarot page (the spreads) is the same screen with data-place="tarot".
//
// Three layers: the light (pictures that only slide), the galaxy (drawn by the
// graphics chip on every frame) and the fine line drawings (every other frame on
// a phone). Everything stops while the home page is hidden or covered.
(() => {
  const home = $("home"), TAU = Math.PI * 2, VS = "\uFE0E";
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const io = (p) => (p < 0.5 ? 4 * p * p * p : 1 - (2 - 2 * p) ** 3 / 2), out = (p) => 1 - (1 - p) ** 3;
  const rnd = (n) => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
  const gold = (a) => `rgba(201,169,110,${a})`, pale = (a) => `rgba(245,226,184,${a})`;

  // ── Pictures made once, stamped every frame ──
  const sprite = (w, h, draw) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); return c; };
  const puff = (rgb) => sprite(128, 128, (g) => {
    const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    r.addColorStop(0, `rgba(${rgb},.5)`); r.addColorStop(0.45, `rgba(${rgb},.18)`); r.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  });
  const WARM = puff("226,178,104"), INK = puff("8,6,13");
  const stamp = (x, img, cx, cy, w, h = w, a = 1) => { x.globalAlpha = clamp(a); x.drawImage(img, cx - w / 2, cy - h / 2, w, h); x.globalAlpha = 1; };
  const spark = (x, cx, cy, r, a) => { if (a > 0.02) stamp(x, GLINT, cx, cy, r * 2, r * 2, a); };

  // The sleeping bear off the card backs.
  const BEAR = [[170,418,183,425,195,435,204,447,210,461,206,475,195,486,186,498],[616,418,601,427,589,439,580,453,578,469,588,482,599,495,608,509],[323,580,308,574,291,572,275,575,261,584],[526,582,511,575,494,571,477,575,463,584],[496,613,481,619,466,626,457,637,461,652,466,667,472,683,477,698,482,713,485,729,486,745,486,761,484,777,479,793,470,806,456,814,445,825,436,838,422,846,407,850,391,851,375,850,360,844,347,834,342,819,356,813,372,809,387,803,399,793],[295,615,310,620,325,625,340,624,350,612,362,602,375,593,390,589,405,591,419,598,431,608,443,618,454,629],[332,631,328,647,323,662,317,677,313,692,309,707,304,723,301,738,301,754,302,770,306,786,313,800,324,811,339,817],[157,688,158,703,160,719,164,735,169,750,174,765,180,779,188,793,197,806,207,819,218,831,229,842,241,853,253,863,266,872,279,882,292,891,305,900,318,909,331,919,343,929,354,940,364,953,373,966,381,979,392,991,403,982,412,969,421,956,431,943,442,932,454,921,467,912,480,902,493,893,506,884,519,875,531,865,544,855,556,845,567,833,578,822,588,809,597,796,605,783,613,768,618,754,623,738,627,723,629,707,630,691],[395,802,412,807,428,811,445,815],[679,833,679,817,677,801,676,785,676,769,676,753,677,737,677,721,677,705,677,689,674,673,671,657,668,642,663,626,657,611,652,596,646,581,641,566,639,550,642,535,649,520,656,506,663,491,669,476,671,460,671,444,667,429,660,414,650,402,639,391,624,384,608,384,593,388,579,396,566,405,554,415,541,425,525,429,510,426,494,422,479,418,463,415,447,415,431,416,415,419,399,421,383,421,368,419,352,416,336,414,320,415,304,419,289,423,273,428,257,429,243,422,231,412,218,402,205,393,191,386,175,383,159,386,145,394,134,406,125,419,119,433,116,449,118,465,121,481,126,496,133,510,141,524,147,539,149,555,145,570,139,585,133,600,127,615,123,630,118,646,115,662,112,677,111,693,110,709,110,725,110,742,111,758,112,774,111,790,110,806,109,822,112,837],[377,707,393,705,408,706,422,714,431,728,429,744,415,741,415,754,408,768,395,778,382,770,372,757,378,742,363,746,356,731,363,716,377,707]];
  const HEAD = 9;

  // ── Three living scenes, each drawn in a box w by h; hot (0 to 1) is a finger or mouse on it ──
  const small = (img, k) => sprite(img.width * k, img.height * k, (g, w, h) => { g.imageSmoothingQuality = "high"; g.drawImage(img, 0, 0, w, h); });

  // ── Astrology: a thin ring, the twelve signs, and a globe of three circles turning
  // round a small eclipse, with a planet and its trail on each ──
  // the signs as pen lines, in a box 100 by 100
  const loop = (X, Y, r) => `M${X + r} ${Y}A${r} ${r} 0 1 1 ${X - r} ${Y}A${r} ${r} 0 1 1 ${X + r} ${Y}`;
  const SIGNS = [
    "M50 88L50 38C50 14 38 9 30 13C19 19 21 36 32 39M50 88L50 38C50 14 62 9 70 13C81 19 79 36 68 39",
    "M22 12C27 34 38 42 50 42C62 42 73 34 78 12" + loop(50, 64, 22),
    "M22 15C38 25 62 25 78 15M22 85C38 75 62 75 78 85M38 22L38 78M62 22L62 78",
    loop(31, 42, 11) + "M20 42C22 18 60 12 83 29" + loop(69, 58, 11) + "M80 58C78 82 40 88 17 71",
    loop(31, 60, 11) + "M40 53C32 36 34 13 53 13C74 13 71 36 65 52C59 68 58 86 70 86C76 86 80 82 81 77",
    "M14 22C22 20 25 26 25 34L25 76M25 34C27 18 43 18 43 34L43 76M43 34C45 18 61 18 61 34L61 70C61 82 68 88 77 90M61 44C70 31 86 38 82 53C78 68 65 78 52 85",
    "M17 82L83 82M17 66L39 66C26 55 29 28 50 28C71 28 74 55 61 66L83 66",
    "M14 22C22 20 25 26 25 34L25 76M25 34C27 18 43 18 43 34L43 76M43 34C45 18 61 18 61 34L61 70C61 84 74 86 87 74M76 72L87 74L87 85",
    "M20 80L80 20M52 20L80 20L80 48M30 46L54 70",
    "M17 22C26 21 29 29 29 40L29 70M29 40C31 20 49 19 49 38L49 68C49 82 42 89 32 88M49 64C54 47 79 48 79 65C79 82 54 82 49 64",
    "M14 44L28 31L42 44L56 31L70 44L84 31M14 69L28 56L42 69L56 56L70 69L84 56",
    "M27 13C46 36 46 64 27 87M73 13C54 36 54 64 73 87M22 50L78 50",
  ].map((d) => new Path2D(d));
  function skyScene() {
    const LINE = "#f0d49a", LIT = "#fff0cd", Q = [Math.cos(0.4), Math.sin(0.4)];   // Q: the globe is seen from a little above
    // (the ring's glow and the eclipse's rays are made once: they cost nothing while they turn)
    const halo = sprite(480, 480, (g) => { g.strokeStyle = LINE; g.lineWidth = 2; for (const [b, a] of [[30, 0.9], [10, 0.7]]) { g.shadowColor = `rgba(255,205,120,${a})`; g.shadowBlur = b; g.beginPath(); g.arc(240, 240, 200, 0, TAU); g.stroke(); } });
    const corona = sprite(300, 300, (g) => {
      g.scale(0.5, 0.5); g.translate(300, 300); g.globalCompositeOperation = "lighter";
      const r = g.createRadialGradient(0, 0, 150, 0, 0, 298); [[0, "rgba(255,226,165,.75)"], [0.12, "rgba(250,205,130,.36)"], [0.4, "rgba(226,170,95,.12)"], [1, "rgba(226,170,95,0)"]].forEach(([p, c]) => r.addColorStop(p, c)); g.fillStyle = r; g.fillRect(-300, -300, 600, 600);
      for (let i = 0; i < 110; i++) {
        const a = rnd(i) * TAU, l = 190 + rnd(i + 200) ** 2 * 108, wide = 0.012 + rnd(i + 400) * 0.035, f = g.createRadialGradient(0, 0, 165, 0, 0, l); f.addColorStop(0, "rgba(255,226,170,.17)"); f.addColorStop(1, "rgba(255,226,170,0)");
        g.fillStyle = f; g.beginPath(); g.moveTo(Math.cos(a - wide) * 165, Math.sin(a - wide) * 165); g.lineTo(Math.cos(a) * l, Math.sin(a) * l); g.lineTo(Math.cos(a + wide) * 165, Math.sin(a + wide) * 165); g.fill();
      }
    });
    const HOOPS = [[0.35, 0], [1.2, 1.1], [1.35, 2.5]].map(([lean, off]) => ({ lx: Math.cos(lean), ly: Math.sin(lean), off })), N = 72;   // the three circles: how each leans, and where it starts
    const PL = [[3.3, 1.7, "#f0dcae"], [2.5, 1.9, "#b9c3d6"], [1.7, 2.5, "#dcb983"]];   // speed, size, colour; the last one wears a ring
    let spin = 0, turn = 0, go = 1, moon = 1200, P = [];
    return (x, w, h, t, dt, hot) => {
      const cx = w / 2, cy = h / 2, R = Math.min(w, h) * 0.475, k = Math.sqrt(R / 57), r = R * 0.6, fast = 1 + hot * 3.2;
      spin += dt * 0.00005 * fast; turn += dt * 0.00026 * fast; go += dt * 0.001 * fast; moon += dt * (1 + hot * 1.6);
      const dot = (X, Y, s, a, c) => { stamp(x, GLOW, X, Y, s * 8, s * 8, a); x.globalAlpha = a; x.fillStyle = c; x.beginPath(); x.arc(X, Y, s, 0, TAU); x.fill(); x.globalAlpha = 1; };
      stamp(x, WARM, cx, cy, R * 2.2, R * 2.2, 0.3 + hot * 0.3); stamp(x, halo, cx, cy, R * 2.4, R * 2.4, 0.7 + hot * 0.3);
      x.strokeStyle = LINE; x.lineWidth = 1.3 * k; x.beginPath(); x.arc(cx, cy, R, 0, TAU); x.stroke();
      // the signs, each brighter as a planet passes
      const from = P.map(([X, Y]) => Math.atan2(Y - cy, X - cx));
      for (let i = 0; i < 12; i++) {
        const a = -i / 12 * TAU - spin, near = Math.max(0, ...from.map((b) => 1 - Math.abs(((a - b) % TAU + TAU * 1.5) % TAU - Math.PI) / 0.45)), X = cx + Math.cos(a) * R * 0.81, Y = cy + Math.sin(a) * R * 0.81, size = R * 0.215 * (1 + near * 0.2) / 100;
        stamp(x, GLOW, X, Y, R * 0.52, R * 0.52, near);
        x.save(); x.translate(X, Y); x.rotate(a + Math.PI / 2); x.scale(size, size); x.translate(-50, -50); x.globalAlpha = 0.72 + near * 0.28; x.strokeStyle = LIT; x.lineCap = x.lineJoin = "round"; x.lineWidth = 1.05 * k / size; x.stroke(SIGNS[i]); x.restore();
      }
      // where a point on a circle stands on the screen, and how near it is (-1 to 1)
      const put = (a, o) => {
        const X = Math.cos(a) * o.lx, Y = Math.cos(a) * o.ly, Z = Math.sin(a), c = Math.cos(turn + o.off), s = Math.sin(turn + o.off), Z2 = Z * c - X * s;
        return [cx + (X * c + Z * s) * r, cy + (Y * Q[0] - Z2 * Q[1]) * r, Y * Q[1] + Z2 * Q[0]];
      };
      const at = (i) => go * PL[i][0] * 0.3 + i * 2; P = HOOPS.map((o, i) => put(at(i), o));
      const half = (front) => {
        x.lineCap = "butt";
        HOOPS.forEach((o, i) => {
          x.strokeStyle = LINE; x.lineWidth = k * (front ? 1 : 0.75);
          for (let n = 0; n < N; n += 3) { const z = put((n + 1.5) / N * TAU, o)[2]; if (z > 0 !== front) continue; x.globalAlpha = front ? 0.5 + 0.3 * z : 0.28; x.beginPath(); for (let m = 0; m < 4; m++) { const b = put((n + m) / N * TAU, o); x.lineTo(b[0], b[1]); } x.stroke(); }
          x.strokeStyle = LIT; x.lineWidth = 1.6 * k;   // (the light a planet leaves behind it)
          for (let n = 0; n < 14; n++) { const a = put(at(i) - n * 0.085, o), b = put(at(i) - (n + 1.05) * 0.085, o); if (a[2] + b[2] > 0 !== front) continue; x.globalAlpha = (1 - n / 14) ** 1.4 * (front ? 1 : 0.6); x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke(); }
        });
        P.forEach(([X, Y, Z], i) => {
          if (Z > 0 !== front) return; const [, size, c] = PL[i], s = size * k * (1 + Z * 0.25); dot(X, Y, s, 0.85 + Z * 0.15, c);
          if (i === 2) { x.strokeStyle = c; x.lineWidth = 0.7 * k; x.beginPath(); x.ellipse(X, Y, s * 1.9, s * 0.6, -0.35, 0, TAU); x.stroke(); }
        });
      };
      half(false);
      // light joins two planets as they come into aspect
      for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) {
        const d = Math.abs(((Math.atan2(P[i][1] - cy, P[i][0] - cx) - Math.atan2(P[j][1] - cy, P[j][0] - cx)) / TAU * 360 + 900) % 360 - 180), near = 1 - Math.min(...[60, 90, 120, 180].map((a) => Math.abs(d - a))) / 13;
        if (near <= 0) continue; x.strokeStyle = LIT; x.globalAlpha = Math.min(1, near * 1.6) * 0.85; x.lineWidth = 0.9 * k; x.beginPath(); x.moveTo(P[i][0], P[i][1]); x.lineTo(P[j][0], P[j][1]); x.stroke();
      }
      x.globalAlpha = 1;
      // the eclipse: rays, the Sun's edge, the dark Moon over it, and a bead of light going round
      const e = R * 0.2, a = moon / 3600, off = e * (0.022 + 0.016 * Math.sin(moon / 2100)), z = e / 165 * 600 * (1 + 0.02 * Math.sin(t / 1700) + hot * 0.06), bx = cx + Math.cos(a) * e, by = cy + Math.sin(a) * e;
      for (const [way, al] of [[moon / 26000, 0.7], [-moon / 34000, 0.4]]) { x.save(); x.translate(cx, cy); x.rotate(way); stamp(x, corona, 0, 0, z, z, al + hot * 0.3); x.restore(); }
      x.fillStyle = "#ffedc4"; x.beginPath(); x.arc(cx, cy, e, 0, TAU); x.fill(); x.fillStyle = "#0b0813"; x.beginPath(); x.arc(cx - Math.cos(a) * off, cy - Math.sin(a) * off, e - 0.64 * k, 0, TAU); x.fill();
      stamp(x, GLOW, bx, by, e, e, 1); spark(x, bx, by, e * (0.42 + hot * 0.12), 1); dot(bx, by, 1.28 * k, 1, LIT);
      half(true);
    };
  }

  // ── One clock for everything ──
  const views = [];   // { canvas, w, h, draw(x, t, dt), on() }
  const fit = (v) => {
    const w = v.canvas.clientWidth, h = v.canvas.clientHeight, r = v.canvas === c ? Math.min(devicePixelRatio || 1, 2.5) : PX(2);
    if (!w || !h || (v.w === w && v.h === h)) return;
    v.w = w; v.h = h; v.canvas.width = w * r; v.canvas.height = h * r;
    v.x = v.canvas.getContext("2d"); v.x.setTransform(r, 0, 0, r, 0, 0);
    v.sized?.(w, h);
  };
  const view = (canvas, draw, on, sized) => { const v = { canvas, draw, on, sized }; views.push(v); new ResizeObserver(() => fit(v)).observe(canvas); return v; };
  const hot = [0, 0, 0], want = [0, 0, 0];
  let last = 0, painted = 0, day = "";
  const tick = (t) => {
    requestAnimationFrame(tick);
    if (home.hidden || document.hidden || hidden || sheetCovers()) return;
    if (calm) {   // (less motion asked for: a still picture, looked at again now and then)
      if (t - last < 400) return;
      last = t; doors.style.opacity = 1 - 0.85 * (+$("cotd").style.getPropertyValue("--day") || 0);
      for (const v of views) if (v.w && v.on()) { v.x.clearRect(0, 0, v.w, v.h); v.draw(v.x, 60000, 0, true, 0); }
      return;
    }
    const dt = Math.min(60, t - last); last = t;
    const paint = !LITE || t - painted > 26, since2 = Math.min(60, t - painted); if (paint) painted = t;   // (a phone redraws the line drawings every other frame; the galaxy moves on every one)
    for (let k = 0; k < 3; k++) hot[k] += (want[k] - hot[k]) * Math.min(1, dt / 160);
    const d = $("cotd").style.getPropertyValue("--day");
    if (d !== day) { day = d; doors.style.opacity = 1 - 0.85 * (+d || 0); }
    for (const v of views) if (v.w && v.on() && (paint || v.always)) { if (paint) v.x.clearRect(0, 0, v.w, v.h); v.draw(v.x, t, v.always ? dt : since2, paint, since2); }
  };
  const atHome = () => home.dataset.place === "home", atTarot = () => home.dataset.place === "tarot";

  // ── The three ways in ──
  const doors = $("doors");
  const SEAT = [0, -1, 1];   // where each stands: Tarot in the middle, Astrology left, Dream Roarnle right
  const PARTS = [["tarotBtn", "Tarot", null], ["skyBtn", "Astrology", skyScene()], ["dreamsBtn", "Dream Roarnle", null]];
  const buttons = PARTS.map(([id], k) => {
    const b = $(id);
    b.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") want[k] = 1; });
    b.addEventListener("pointerdown", () => { want[k] = 1; });
    ["pointerleave", "pointercancel", "blur"].forEach((e) => b.addEventListener(e, () => { want[k] = 0; }));
    b.addEventListener("focus", () => { if (b.matches(":focus-visible")) want[k] = 1; });
    return b;
  });
  const openPart = (k) => {
    want.fill(0);
    if (!k) { go("tarot"); return; }
    const b = buttons[k];   // (the page is already arriving, so it doesn't grow out of the button too)
    b.getClientRects = () => [];
    if (k === 1) openAstrology(); else openDreams();
    delete b.getClientRects;
  };

  // Tapped: its drawing comes apart into stars and you fall through them to the page (js/star-passage.js).
  let flying = false, hidden = false;   // hidden: the stars cover the whole screen, so nothing here needs drawing
  // The circle a page has of its own, for the last stars to settle on.
  const landing = (k) => {
    if (k !== 1) return null;
    const o = [...document.querySelectorAll("#skySheet .sky-wheel")].find((n) => n.getClientRects().length), b = o?.getBoundingClientRect();
    if (!b?.width || b.top + b.height / 2 > innerHeight) return null;
    return { x: b.left + b.width / 2, y: b.top + b.height / 2, r: Math.min(b.width, b.height) * 0.475 };
  };

  // ── Tarot is cards flying round a star; Dream Roarnle is the bear asleep in the Moon, dreaming (only Astrology is a wheel) ──
  const sharp = (img) => { const all = [img, small(img, 0.5)]; all.push(small(all[1], 0.5)); return (want) => (want > all[1].width ? all[0] : want > all[2].width ? all[1] : all[2]); };
  const starAt = (g, X, Y, R, r) => { g.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU - Math.PI / 2, d = i % 2 ? r : R; g.lineTo(X + Math.cos(a) * d, Y + Math.sin(a) * d); } g.closePath(); g.fill(); };
  // The four suits (cup, sword, wand, pentacle), in a box from -25 to 25.
  const SUITS = [
    (g) => { g.beginPath(); g.moveTo(-15, -20); g.lineTo(15, -20); g.bezierCurveTo(15, 4, 7, 7, 0, 7); g.bezierCurveTo(-7, 7, -15, 4, -15, -20); g.moveTo(0, 7); g.lineTo(0, 20); g.moveTo(-10, 21); g.lineTo(10, 21); g.stroke(); },
    (g) => { g.beginPath(); g.moveTo(0, -25); g.lineTo(4, -18); g.lineTo(4, 9); g.lineTo(-4, 9); g.lineTo(-4, -18); g.closePath(); g.moveTo(-13, 10); g.lineTo(13, 10); g.moveTo(0, 10); g.lineTo(0, 23); g.stroke(); },
    (g) => { g.beginPath(); g.moveTo(0, 24); g.lineTo(0, -22); g.moveTo(0, 8); g.quadraticCurveTo(12, 6, 13, -6); g.quadraticCurveTo(3, -4, 0, 8); g.moveTo(0, -3); g.quadraticCurveTo(-12, -5, -13, -17); g.quadraticCurveTo(-3, -15, 0, -3); g.stroke(); },
    (g) => { g.beginPath(); g.arc(0, 0, 22, 0, TAU); g.stroke(); g.beginPath(); for (let i = 0; i < 5; i++) { const a = i * 2 / 5 * TAU; g.lineTo(Math.sin(a) * 21, -Math.cos(a) * 21); } g.closePath(); g.stroke(); },
  ];
  // Tarot: six small cards fly every which way round a bright star, over it and under it, tumbling as they go: a star on the back, a suit on the face.
  function cardFlight() {
    const cards = Array.from({ length: 6 }, (_, i) => { const a = i / 6 * TAU, m = (n) => rnd(i * 7 + n); return { i, m, x: Math.cos(a) * 0.6, y: Math.sin(a) * 0.6, vx: 0, vy: 0, z: 0, trail: [] }; });
    let T = 0, dropped = 0;
    // one small step, in seconds; places are measured from the star, 1 being the edge
    const step = (s) => {
      T += s; const mark = T - dropped > 0.05; if (mark) dropped = T;
      for (const c of cards) {
        const { m } = c, way = m(1) * TAU + 2.7 * Math.sin(T * (0.5 + m(2) * 0.5) + m(3) * TAU) + 2.1 * Math.sin(T * (1.1 + m(4) * 0.7) + m(5) * TAU), go = 0.62 + 0.3 * Math.sin(T * (0.7 + m(6)) + m(3) * 9);   // (where it wants to go keeps changing, and how fast)
        let wx = Math.cos(way) * go, wy = Math.sin(way) * go; const d = Math.hypot(c.x, c.y) || 0.01;
        const pull = d > 0.6 ? (0.6 - d) * 9 : d < 0.34 ? (0.34 - d) * 2.5 : 0; wx += c.x / d * pull; wy += c.y / d * pull;   // (kept near the star, but not sitting on it)
        for (const o of cards) if (o !== c) { const X = c.x - o.x, Y = c.y - o.y, l = Math.hypot(X, Y) || 0.01; if (l < 0.62) { const f = (0.62 - l) * 3 / l; wx += X * f; wy += Y * f; } }   // (cards shy away from each other)
        c.vx += (wx - c.vx) * Math.min(1, s * 2.6); c.vy += (wy - c.vy) * Math.min(1, s * 2.6);
      }
      for (const c of cards) { c.x += c.vx * s; c.y += c.vy * s; c.z = Math.sin(T * (0.55 + c.m(2) * 0.6) + c.i * 1.05); if (mark) { c.trail.unshift([c.x, c.y]); c.trail.length = Math.min(c.trail.length, 9); } }
    };
    for (let n = 0; n < 150; n++) step(0.02);
    return (x, w, h, t, dt, hot) => {
      for (let left = dt / 1000 * (0.8 + hot * 1.3); left > 0; left -= 0.02) step(Math.min(0.02, left));
      const cx = w / 2, cy = h / 2, R = Math.min(w, h) * 0.475, k = Math.sqrt(R / 57), H = R * 0.55, W = H * 0.6;
      stamp(x, WARM, cx, cy, R * 2.2, R * 2.2, 0.5 + hot * 0.4);
      const card = (c) => {
        const X = cx + c.x * R, Y = cy + c.y * R, { i, m, z } = c;
        x.lineCap = "round"; x.strokeStyle = pale(1); let px = X, py = Y;   // (the light it leaves behind it)
        c.trail.forEach(([a, b], n) => { const X2 = cx + a * R, Y2 = cy + b * R; x.globalAlpha = 0.5 * (1 - n / 9) ** 1.5; x.lineWidth = 1.3 * k * (1 - n / 11); x.beginPath(); x.moveTo(px, py); x.lineTo(X2, Y2); x.stroke(); px = X2; py = Y2; }); x.globalAlpha = 1;
        const turn = T * (0.5 + m(4) * 0.55) * (i % 2 ? 1 : -1) + i * 1.05, slow = turn - 0.4 * Math.sin(2 * turn), f = Math.cos(slow), wide = Math.max(0.06, Math.abs(f));   // (slow while it faces you, quick on its edge)
        x.save(); x.translate(X, Y); x.rotate(0.55 * Math.sin(T * (0.6 + m(5) * 0.7) + m(1) * TAU) + c.vx * 0.45); x.scale(1 + z * 0.14, 1 + z * 0.14); stamp(x, INK, 0, 0, W * wide * 1.9, H * 1.5, 0.8); x.scale(wide, 1);
        x.beginPath(); x.roundRect(-W / 2, -H / 2, W, H, W * 0.13); x.fillStyle = f > 0 ? "#33244a" : "#251a38"; x.fill(); x.strokeStyle = "#f0d49a"; x.lineWidth = 1.25 * k; x.stroke();
        if (R > 90) { x.beginPath(); x.roundRect(-W * 0.41, -H * 0.445, W * 0.82, H * 0.89, W * 0.09); x.strokeStyle = gold(0.5); x.lineWidth = 0.6 * k; x.stroke(); }
        x.strokeStyle = x.fillStyle = "#f8e4b4"; if (f > 0) { const q = W * 0.0135; x.scale(q, q); x.lineWidth = 4; x.lineCap = x.lineJoin = "round"; SUITS[i % 4](x); } else starAt(x, 0, 0, W * 0.36, W * 0.085);
        x.restore();
      };
      const order = [...cards].sort((a, b) => a.z - b.z);
      order.forEach((c) => { if (c.z <= 0) card(c); });
      // the star
      stamp(x, GLOW, cx, cy, R * 1.5, R * 1.5, 1); spark(x, cx, cy, R * (0.42 + 0.04 * Math.sin(t / 600) + hot * 0.08), 1); x.fillStyle = "#fff3d2"; starAt(x, cx, cy, R * 0.2, R * 0.05);
      order.forEach((c) => { if (c.z > 0) card(c); });
    };
  }
  // ── The bear asleep in the Moon, and its dreams: stars rise off its head, join up one by one, then rain away. ──
  const ease = (p) => { p = clamp(p); return p * p * (3 - 2 * p); };
  // The bear is drawn point by point, so its parts can move: breath, ears, eyelids, nose.
  // Its outline runs from one shoulder, up round the head and down to the other; the shoulders spread until they meet the Moon.
  const NECK = BEAR[HEAD].slice(18, 166), bearBody = (g, move = (a, b) => [a, b]) => { g.beginPath(); g.moveTo(850, 806); g.quadraticCurveTo(684, 780, ...move(NECK[0], NECK[1])); for (let k = 2; k < NECK.length; k += 2) g.lineTo(...move(NECK[k], NECK[k + 1])); g.quadraticCurveTo(102, 780, -64, 806); };
  const BEAR_STARS = sprite(960, 720, (g) => { g.translate(480 - 393, 360 - 690); bearBody(g); g.lineTo(-64, 1050); g.lineTo(850, 1050); g.clip(); for (let i = 0; i < 130; i++) { g.fillStyle = pale(0.12 + rnd(i + 8) * 0.45); g.beginPath(); g.arc(-40 + rnd(i) * 866, 440 + rnd(i + 90) * 560, 1 + rnd(i + 5) ** 4 * 3.6, 0, TAU); g.fill(); } });
  const BEAR_GILT = "#ecc98a", twitch = (u, at, n = 3) => { const p = (u - at) / 0.075; return p > 0 && p < 1 ? Math.sin(p * Math.PI * 2 * n) * (1 - p) : 0; };
  // u: how far through its dream it is (0 to 1)
  function sleeper(x, X, Y, tall, turn, t, u, hot) {
    const s = tall / 615, cyc = (t / 4200) % 1, breath = cyc < 0.42 ? ease(cyc / 0.42) : 1 - ease((cyc - 0.42) / 0.58), ears = [twitch(u, 0.05) + twitch(u, 0.74, 4), twitch(u, 0.1, 2) + twitch(u, 0.82, 4)];
    const deep = ease((u - 0.1) / 0.1) * (1 - ease((u - 0.66) / 0.1)), sniff = twitch(u, 0.42, 3) * 5 + twitch(u, 0.9, 3) * 5, smile = ease((u - 0.36) / 0.08) * (1 - ease((u - 0.66) / 0.08));
    const ear = (px, py) => { const left = px < 393, w = clamp((548 - py) / 90) * clamp((left ? 275 - px : px - 512) / 70), a = (left ? -1 : 1) * ears[left ? 0 : 1] * 0.2 * w + (left ? 1 : -1) * (1 - breath) * 0.035 * w + (left ? 1 : -1) * hot * 0.16 * w, ox = left ? 222 : 564, oy = 505, c = Math.cos(a), n = Math.sin(a); return [ox + (px - ox) * c - (py - oy) * n, oy + (px - ox) * n + (py - oy) * c]; };
    const line = (i, move) => { const p = BEAR[i]; x.beginPath(); for (let k = 0; k < p.length; k += 2) x.lineTo(...move(p[k], p[k + 1])); };
    x.save(); x.translate(X, Y); x.rotate(turn + (breath - 0.5) * 0.035); x.translate(0, tall / 2); x.scale(s * (1 + breath * 0.022), s * (1 + breath * 0.045)); x.translate(-393, -991);
    x.fillStyle = "#120d20"; bearBody(x, ear); x.lineTo(-64, 1050); x.lineTo(850, 1050); x.fill(); x.drawImage(BEAR_STARS, 393 - 480, 690 - 360, 960, 720);
    // a light under its brow while it dreams
    if (deep > 0) stamp(x, GLOW, 393, 500, 420, 300, deep * (0.16 + 0.05 * Math.sin(t / 420)));
    x.lineCap = x.lineJoin = "round"; x.strokeStyle = BEAR_GILT; x.lineWidth = 9.5; bearBody(x, ear); x.stroke(); line(7, (a, b) => [a, b]); x.stroke(); for (const i of [0, 1]) { line(i, ear); x.stroke(); }
    // a sleepy look: when the dream is whole the lids lift a little, blink once, and sink shut again
    const blink = 1 - Math.max(0, 1 - Math.abs(u - 0.51) / 0.012), open = Math.max(ease((u - 0.4) / 0.07) * (1 - ease((u - 0.61) / 0.07)) * blink, ease(hot * 1.3));   // (and they open whenever it is touched)
    // the eyebrows
    for (const i of [2, 3]) { line(i, (a, b) => [a, b]); x.stroke(); }
    // The eyes are the two short lines at the top of the muzzle. Shut, each is that one line; open, a small star, like the ones it dreams with.
    const drop = breath * -4, soft = (a, b) => { const off = Math.abs(a - 393), lid = b < 645 ? clamp((off - 62) / 30) : 0; return [a, b + drop * clamp((b - 580) / 160) - clamp((b - 760) / 50) * off / 55 * smile * 7 + lid * deep * (1 - open) * Math.sin(t / 95) * 2.6]; };
    for (const [ox, oy, mx, my, ix, iy, d] of [[294, 614, 318, 625, 341, 624, -1], [497, 613, 474, 623, 458, 636, 1]]) {
      const [OX, OY] = soft(ox, oy), [MX, MY] = soft(mx, my), [IX, IY] = soft(ix, iy), cx = 393 + d * 84, cy = 615; x.fillStyle = BEAR_GILT;
      // the line draws in to a point, and the star grows there
      const go = (X, Y) => [X + (cx - X) * open, Y + (cy - Y) * open]; if (open < 0.98) { x.globalAlpha = Math.min(1, (1 - open) * 3); x.beginPath(); x.moveTo(...go(OX, OY)); x.quadraticCurveTo(...go(MX, MY), ...go(IX, IY)); x.stroke(); x.globalAlpha = 1; }
      if (open > 0.02) { const flare = open * (1 + hot * (0.45 + 0.12 * Math.sin(t / 160 + d))); stamp(x, GLOW, cx, cy, 90 * flare, 90 * flare, open * 0.7 + hot * 0.3); starAt(x, cx, cy, 30 * flare, 8 * flare); }
    }
    // muzzle and mouth move as one, so their lines stay joined
    for (const i of [4, 5, 6, 8]) { const p = BEAR[i]; x.beginPath(); for (let k = i === 4 || i === 5 ? 6 : 0; k < p.length; k += 2) x.lineTo(...soft(p[k], p[k + 1])); x.stroke(); }
    line(10, (a, b) => [a + sniff * 0.5, b + drop - Math.abs(sniff)]); x.stroke();
    // its breath, a little mist each time it breathes out
    if (cyc > 0.45) { const p = (cyc - 0.45) / 0.55; for (const d of [-1, 1]) for (let i = 0; i < 3; i++) stamp(x, GLOW, 393 + d * (30 + p * (90 + i * 34)), 772 + p * (46 + i * 10), 60 + p * 110, 50 + p * 80, Math.sin(p * Math.PI) * 0.34); }
    x.restore();
  }
  // What it dreams of, each a few lines from star to star, in a box from -1 to 1.
  const round = (X, Y, r, n) => Array.from({ length: n + 1 }, (_, i) => [X + Math.sin(i % n / n * TAU) * r, Y - Math.cos(i % n / n * TAU) * r]), both = (l) => [l, l.map(([X, Y]) => [-X, Y])];
  const DREAMS = [
    [round(0, -0.55, 0.38, 7), [[0, -0.17], [0, 0.3], [0, 0.62], [0, 0.96], [0.42, 0.96]], [[0, 0.62], [0.36, 0.62]]],   // a key
    [[[0, -0.38], [0, 0.08], [0, 0.6]], ...both([[0, -0.25], [0.36, -0.8], [0.92, -0.76], [0.86, -0.14], [0.4, 0.08], [0, 0.08]]), ...both([[0.4, 0.08], [0.72, 0.44], [0.46, 0.86], [0, 0.3]]), ...both([[0, -0.38], [0.2, -0.92]])],   // a butterfly
    [[[-0.95, 0.42], [-0.55, 0.88], [0.52, 0.88], [0.95, 0.42], [0, 0.42], [-0.95, 0.42]], [[0, 0.42], [0, -0.96], [0.74, 0.2], [0, 0.2]], [[0, -0.66], [-0.52, 0.2], [0, 0.2]]],   // a boat
    [[[-1, 0], [-0.55, -0.43], [0, -0.58], [0.55, -0.43], [1, 0], [0.55, 0.43], [0, 0.58], [-0.55, 0.43], [-1, 0]], round(0, 0, 0.27, 6), [[0, -0.58], [0, -0.94]], ...both([[0.55, -0.43], [0.74, -0.78]])],   // an eye
    [[[1, -0.04], [0.74, -0.22], [0.42, -0.08], [0.1, -0.2], [-0.24, -0.92], [-0.36, -0.14], [-0.96, 0.12], [-0.62, 0.3], [-0.9, 0.58], [-0.2, 0.38], [0.36, 0.32], [0.74, 0.08], [1, -0.04]]],   // a bird
    [[[-0.72, 0.88], [-0.72, -0.08], [0, -0.82], [0.72, -0.08], [0.72, 0.88], [-0.72, 0.88]], [[-0.2, 0.88], [-0.2, 0.28], [0.2, 0.28], [0.2, 0.88]]],   // a house
    [[[-0.95, 0], [-0.5, -0.42], [0.06, -0.42], [0.5, 0], [0.06, 0.42], [-0.5, 0.42], [-0.95, 0]], [[0.5, 0], [0.98, -0.44], [0.86, 0], [0.98, 0.44], [0.5, 0]], [[-0.56, -0.08]]],   // a fish
    [[[-0.8, 0.6], [-0.94, -0.42], [-0.42, 0.08], [0, -0.74], [0.42, 0.08], [0.94, -0.42], [0.8, 0.6], [0, 0.6], [-0.8, 0.6]]],   // a crown
  ].map((lines) => {
    const stars = [], joins = [], find = ([X, Y]) => { let i = stars.findIndex((o) => Math.hypot(o[0] - X, o[1] - Y) < 0.02); if (i < 0) i = stars.push([X, Y]) - 1; return i; };
    lines.forEach((l) => l.forEach((p, i) => { const b = find(p); if (i) joins.push([find(l[i - 1]), b]); }));
    const drops = [...stars]; joins.forEach(([a, b]) => [0.33, 0.67].forEach((f) => drops.push([stars[a][0] + (stars[b][0] - stars[a][0]) * f, stars[a][1] + (stars[b][1] - stars[a][1]) * f])));
    return { stars, joins, drops };
  });
  // One dream after another. X0, Y0, V: where it hangs and how big; head: the spot on its forehead the dream comes from; land(X): how low a drop can fall.
  function dreamer(first = 0) {
    let T = 2600, rise = 0; const LONG = 10000;
    return { step: (dt, hot) => { T += dt * (1 + hot * 1.2); rise += dt * (1 + hot * 2); return (T % LONG) / LONG; }, draw(x, X0, Y0, V, head, land, t, k, hot) {
      const n = Math.floor(T / LONG) + first, u = (T % LONG) / LONG, D = DREAMS[n % DREAMS.length], N = D.stars.length, fall = clamp((u - 0.64) / 0.34), held = clamp((u - 0.4) / 0.08) * (1 - clamp((u - 0.62) / 0.05)), show = clamp((u - 0.02) / 0.12);
      // its thoughts: dots of light leave its forehead, wind upward and open out into the picture
      const [hx, hy] = head, flow = Math.max(ease(u / 0.06) * (1 - ease((u - 0.56) / 0.08)), hot), way = (e, side) => [hx + (X0 - hx) * e + Math.sin(e * 5.2 - t / 900) * V * 0.17 * Math.sin(e * Math.PI) + side * V * (0.1 + 0.5 * e ** 1.8), hy + (Y0 + V * 1.12 - hy) * e];
      stamp(x, GLOW, hx, hy, V * 1.3, V * 0.9, flow * (0.5 + 0.12 * Math.sin(t / 420)));
      for (let i = 0; i < 56; i++) { const more = i < 28 ? 1 : hot; if (more < 0.02) break; const e = (rise / 3400 + i / 28 + (i < 28 ? 0 : 0.018)) % 1, [X, Y] = way(e, rnd(i + 61) * 2 - 1), a = more * flow * Math.min(1, e * 7) * Math.min(1, (1 - e) * 4), z = (0.55 + rnd(i + 17) ** 2 * 0.95) * k * (1 + hot * 0.35); if (a <= 0) continue; stamp(x, GLOW, X, Y, z * 7, z * 7, a * 0.8); x.fillStyle = `rgba(255,240,206,${a})`; x.beginPath(); x.arc(X, Y, z, 0, TAU); x.fill(); }
      stamp(x, GLOW, X0, Y0, V * 2.6, V * 2.6, 0.35 * show * (1 - clamp(fall * 2)));
      const sway = Math.sin(t / 1900) * V * 0.03, at = ([X, Y]) => [X0 + X * V, Y0 + Y * V + sway], arrive = D.stars.map((_, i) => 0.1 + i / N * 0.2);
      const where = (i) => { const e = ease((u - arrive[i]) / 0.11), [X, Y] = at(D.stars[i]), [sx, sy] = way(e, 0); return [sx + (X - sx) * e * e, sy + (Y - sy) * e * e, e]; };   // (up along the bubbles, into the cloud)
      // the lines, each drawn once both its stars are in place
      if (fall < 0.12) { x.lineCap = "round"; for (const [a, b] of D.joins) { const f = ease((u - Math.max(arrive[a], arrive[b]) - 0.1) / 0.05); if (f <= 0) continue; const [ax, ay] = at(D.stars[a]), [bx, by] = at(D.stars[b]); x.strokeStyle = `rgba(240,212,154,${(0.72 + held * 0.28) * (1 - fall / 0.12)})`; x.lineWidth = 1.15 * k; x.beginPath(); x.moveTo(ax, ay); x.lineTo(ax + (bx - ax) * f, ay + (by - ay) * f); x.stroke(); } }
      if (!fall) { D.stars.forEach((_, i) => { if (u < arrive[i]) return; const [X, Y, e] = where(i), flash = clamp(1 - Math.abs(u - arrive[i] - 0.11) / 0.035), z = (1.1 + rnd(i + 3) * 0.5) * k; stamp(x, GLOW, X, Y, z * (8 + flash * 14), z * (8 + flash * 14), clamp(e * 4)); x.fillStyle = "#fff6df"; x.beginPath(); x.arc(X, Y, z, 0, TAU); x.fill(); spark(x, X, Y, z * (3.2 + 1.5 * Math.sin(t / 420 + i * 2) + flash * 5), 0.9); }); return; }
      // the rain: every star, and the light of the lines, falls; each drop glints where it lands
      D.drops.forEach((p, i) => {
        const [X, Y] = at(p), f = clamp((fall - rnd(i + 7) * 0.42) / 0.5), end = land(X, i), Z = Y + (end - Y) * f * f, star = i < N;
        if (f < 1) { const L = Math.min(V * 0.75, (Z - Y)) * 0.9, a = (star ? 1 : 0.7) * clamp(fall * 9); if (L > 0.5) { const tail = x.createLinearGradient(X, Z, X, Z - L); tail.addColorStop(0, pale(a * 0.9)); tail.addColorStop(1, pale(0)); x.strokeStyle = tail; x.lineWidth = (star ? 1.15 : 0.8) * k; x.beginPath(); x.moveTo(X, Z); x.lineTo(X, Z - L); x.stroke(); } if (star) stamp(x, GLOW, X, Z, 9 * k, 9 * k, a); x.fillStyle = `rgba(255,246,223,${a})`; x.beginPath(); x.arc(X, Z, (star ? 1.15 : 0.7) * k, 0, TAU); x.fill(); }
        else { const s = clamp((fall - rnd(i + 7) * 0.42 - 0.5) / 0.09); if (s < 1) { x.strokeStyle = pale(0.7 * (1 - s)); x.lineWidth = 0.7 * k; x.beginPath(); x.ellipse(X, end, V * 0.16 * s, V * 0.05 * s, 0, 0, TAU); x.stroke(); spark(x, X, end, (star ? 7 : 4) * k * (1 - s * 0.5), 1 - s); } }
      });
    } };
  }
  // The Moon, plain and smooth: only light, falling off to one side.
  const plainMoon = (path, from, to) => sharp(sprite(800, 800, (g) => {
    const shape = path(); g.shadowColor = "rgba(255,214,140,.4)"; g.shadowBlur = 18; const f = g.createLinearGradient(...from, ...to); [[0, "#fffaea"], [0.35, "#f6e3b4"], [0.75, "#dcb878"], [1, "#a98352"]].forEach((s) => f.addColorStop(...s)); g.fillStyle = f; g.fill(shape); g.shadowBlur = 0;
  }));
  // a crescent: a circle at c, r wide, with the circle at d, q wide, taken out of it
  const crescent = (c, r, d, q) => () => { const far = Math.hypot(d[0] - c[0], d[1] - c[1]), to = Math.atan2(d[1] - c[1], d[0] - c[0]), a = Math.acos((r * r + far * far - q * q) / (2 * r * far)), b = Math.acos((q * q + far * far - r * r) / (2 * q * far)), p = new Path2D(); p.arc(...c, r, to + a, to - a + TAU); p.arc(...d, q, to + Math.PI + b, to + Math.PI - b, true); p.closePath(); return p; };
  const BOWL = plainMoon(crescent([400, 400], 360, [400, 336], 365.6), [90, 330], [640, 780]);
  const hung = (x, X, Y, L, t, i, R, k) => { const a = Math.sin(t / 1300 + i * 1.7) * 0.09, X2 = X + Math.sin(a) * L, Y2 = Y + Math.cos(a) * L; x.strokeStyle = gold(0.6); x.lineWidth = 0.6 * k; x.beginPath(); x.moveTo(X, Y); x.lineTo(X2, Y2); x.stroke(); stamp(x, GLOW, X2, Y2, R * 0.3, R * 0.3, 0.8); x.save(); x.translate(X2, Y2); x.rotate(a * 3); x.fillStyle = "#fbe9bd"; starAt(x, 0, 0, R * 0.085, R * 0.023); x.restore(); };

  // Dream Roarnle: the bear asleep in a slim crescent Moon that rocks it.
  function dreamBear() {
    const dream = dreamer(0); let run = 0;
    return (x, w, h, t, dt, hot) => {
      const cx = w / 2, R = Math.min(w, h) * 0.475 / 0.9, cy = h / 2 - R * 0.2, k = Math.sqrt(R / 57), rock = Math.sin(t / 1500) * (0.075 + hot * 0.075), Z = R * 0.9, my = cy + R * 0.2, pivot = my - R * 0.35; const u = dream.step(dt, hot), lift = R * 0.07 * ease(hot); run = hot > 0.02 ? run + dt / 1500 : 0;
      stamp(x, WARM, cx, cy, R * 2.3, R * 2.3, 0.5 + hot * 0.4); if (hot > 0.02) stamp(x, GLOW, cx, my + Z * 0.45, R * 2.5, R * 1.7, hot * 0.8);
      x.save(); x.translate(cx, pivot); x.rotate(rock); x.translate(-cx, -pivot);
      x.save(); x.beginPath(); x.arc(cx, my, Z * 0.89, 0, Math.PI); x.rect(cx - R * 2, my - R * 2, R * 4, R * 2); x.clip(); sleeper(x, cx, my + R * 0.17 - lift, R * 1.2, -0.12 * (1 - hot * 0.8) + rock * 0.5, t, u, hot); x.restore(); x.drawImage(BOWL(Z * 4), cx - Z, my - Z, Z * 2, Z * 2);
      if (hot > 0.02) { x.globalCompositeOperation = "lighter"; for (let i = 0; i < 9; i++) { const p = run % 1 - i * 0.022; if (p < 0 || p > 1) continue; const a = Math.PI * (1 - p), f = hot * (1 - i / 9) * Math.sin(p * Math.PI); stamp(x, GLOW, cx + Math.cos(a) * Z * 0.86, my + Math.sin(a) * Z * 0.86, R * 0.34, R * 0.34, f); if (!i) spark(x, cx + Math.cos(a) * Z * 0.87, my + Math.sin(a) * Z * 0.87, R * 0.26, f); } x.globalCompositeOperation = "source-over"; }
      x.restore();
      // small stars hang from the Moon's two tips
      for (const d of [-1, 1]) { const px = d * Z * 0.898, py = my - pivot; hung(x, cx + px * Math.cos(rock) - py * Math.sin(rock), pivot + px * Math.sin(rock) + py * Math.cos(rock), R * (d < 0 ? 0.62 : 0.44), t, d, R, k); }
      dream.draw(x, cx, cy - R * 0.92, R * 0.31, [cx + Math.sin(rock) * R * 0.2 - R * 0.03, cy - R * 0.1 - lift], (X, i) => my - Z * 0.18 + Math.sqrt(Math.max(0, (Z * 0.93) ** 2 - (X - cx) ** 2)) - R * 0.02 * rnd(i), t, k, hot);
    };
  }
  // How much wider than its circle each drawing may spread (the bear's dream rises well above it).
  const ROOM = [1, 1, 1.6];
  PARTS[0][2] = cardFlight(); PARTS[2][2] = dreamBear();

  // ── The eclipse: a dark world rising from below, the light behind it, three moons on its edge ──
  const SIDE = 60, UP = 120;   // how far the light reaches up behind the deck
  // ── What lives inside the dark world: one galaxy, and the card of the day shapes it ──
  // arms, wind (how tightly it's wound), sharp (how thin the arms are), ring and bar (0 to 1), speed,
  // wave (rings running outward), fling (stars thrown out), glow; colours from the heart outwards.
  const WORLDS = {
    rest: { light: "214,190,190", deep: ["#120d1f", "#08060d"], arms: 2, wind: 2.6, sharp: 1.1, ring: 0, bar: 0, speed: 0.35, wave: 0, fling: 0, glow: 0.62, heart: "#ffdcae", mid: "#8d6fb4", rim: "#3f4b8c", knot: "#c58ab0" },
    cups: { light: "140,206,220", deep: ["#071d29", "#040d15"], arms: 3, wind: 4.6, sharp: 1.5, ring: 0, bar: 0, speed: 0.8, wave: 1, fling: 0, glow: 1, heart: "#f2fbff", mid: "#46b4c4", rim: "#1f5fa0", knot: "#a6f0ea" },
    wands: { light: "255,160,88", deep: ["#260e0a", "#100605"], arms: 4, wind: 2.2, sharp: 1.6, ring: 0, bar: 0, speed: 1.7, wave: 0, fling: 1, glow: 1.08, heart: "#fff0c0", mid: "#ff8a3c", rim: "#a8262c", knot: "#ffd27a" },
    swords: { light: "188,210,250", deep: ["#0d1526", "#060a13"], arms: 2, wind: 1.7, sharp: 3.4, ring: 0, bar: 1, speed: 1.15, wave: 0, fling: 0, glow: 1, heart: "#ffffff", mid: "#9dbcf2", rim: "#4559a8", knot: "#e2ecff" },
    pentacles: { light: "206,214,128", deep: ["#0f1c12", "#070e09"], arms: 5, wind: 2.4, sharp: 0.8, ring: 1, bar: 0, speed: 0.55, wave: 0, fling: 0, glow: 1, heart: "#ffe9a8", mid: "#c9a94a", rim: "#3f7a58", knot: "#f0dc8c" },
    major: { light: "255,220,150", deep: ["#1a1030", "#0a0714"], arms: 4, wind: 3.2, sharp: 1.7, ring: 0.25, bar: 0.25, speed: 0.9, wave: 0.25, fling: 0.3, glow: 1.2, heart: "#fff3cf", mid: "#e0a860", rim: "#7a4fd0", knot: "#ff9ec4" },
  };
  Object.values(WORLDS).forEach((o) => { o.puff = puff(o.light); });
  const worldOf = (pick) => (pick ? { Cups: "cups", Wands: "wands", Swords: "swords", Pentacles: "pentacles" }[suitOf(pick.card)] || "major" : "rest");
  const rgb01 = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16) / 255);

  const STARS = LITE ? 9000 : 14000;
  function makeGalaxy() {
    const cv = document.createElement("canvas"), gl = cv.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false });
    if (!gl) return null;
    // Both the old and the new shape are worked out, and `f` slides one into the other.
    const SHARED = `precision highp float;
      uniform vec2 size, mid; uniform float span, tilt, roll, t, turnA, turnB, f, wave0, flare, lift;
      uniform vec4 shapeA, shapeB, moodA, moodB;   // arms wind sharp ring | bar wave fling glow
      uniform vec3 heart, body, edge, knot, deep; uniform vec3 touch;
      uniform vec4 world; uniform float fineness;   // the round edge: middle x and y, radius, a circle's size; and screen dots per point
      // x: how much light is left near the rim, which falls into shadow; y: inside the world or not, with a smooth edge
      vec2 rim(vec2 px) { float d = world.z - length(px - world.xy); return vec2(pow(.88, 7. * max(0., 1. - max(d, 0.) / (.84 * world.w))), clamp(d + .5, 0., 1.)); }
      const float FAR = 1.9;   // how far away the eye is, in galaxy radii: near enough that the close side looms
      mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }`;
    const VS = `attribute vec2 p; void main() { gl_Position = vec4(p, 0., 1.); }`;
    // The clouds are slow to work out, but the disc turns as one piece: so each world's are drawn once,
    // seen from straight above, into a picture. After that every frame only looks them up.
    const BAKE = SHARED + `
      float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      float noise(vec2 p) { vec2 i = floor(p), u = fract(p); u = u * u * (3. - 2. * u); return mix(mix(hash(i), hash(i + vec2(1., 0.)), u.x), mix(hash(i + vec2(0., 1.)), hash(i + vec2(1.)), u.x), u.y); }
      float fbm(vec2 p) { float v = 0., a = .5; for (int i = 0; i < 5; i++) { v += a * noise(p); p = rot(.6) * p * 2.03 + 7.1; a *= .5; } return v; }
      // x: gas, y: dust in front of it, z: glowing knots
      vec3 arms(vec2 p, vec4 s, vec4 m, float turn) {
        float r = length(p), th = atan(p.y, p.x) + turn, tw = s.y * log(r + .07), ph = s.x * (th - tw);
        float phi = th - tw * .82; vec2 q = r * vec2(cos(phi), sin(phi));
        float n = fbm(q * 5.2 + 3.), fine = fbm(q * 13. - 5. + n * 1.6);
        float a = pow(.5 + .5 * cos(ph + (n - .5) * 2.6), s.z * 1.9);
        float gas = (a * 1.1 + .035) * (.06 + 1.75 * n * n * 1.5) * exp(-r * 1.95) * smoothstep(1.35, .55, r);
        gas = mix(gas, gas * .55 + exp(-pow((r - .6) / .115, 2.)) * (.22 + .9 * n) * .5, s.w);
        vec2 b = rot(turn - s.y * log(.3)) * p; gas += m.x * exp(-b.x * b.x * 11. - b.y * b.y * 210.) * .55 * (.6 + .7 * fine);
        float lane = pow(.5 + .5 * cos(ph + 1.15 + (fine - .5) * 2.4), 5.) * smoothstep(.06, .2, r) * smoothstep(1.1, .4, r);
        float wisp = fbm(q * 24. + fine * 3.); gas *= mix(1., .12 + 1.9 * smoothstep(.22, .74, fine * .6 + wisp * .4), smoothstep(.06, .3, r));   // torn into wisps, not smooth tubes
        float k = smoothstep(.62, .82, fine) * a * exp(-r * 1.5) * smoothstep(.1, .25, r);
        return vec3(gas, lane * (.45 + .55 * n), k);
      }
      uniform float across;
      void main() { vec3 g = arms((gl_FragCoord.xy / across * 2. - 1.) * 1.6, shapeB, moodB, 0.); gl_FragColor = vec4(sqrt(g.x / 4.), g.y, g.z, 1.); }`;
    const FS = SHARED + `
      uniform sampler2D cloudsA, cloudsB;
      float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      vec3 arms(sampler2D clouds, vec2 p, vec4 m, float turn) {
        vec3 g = texture2D(clouds, rot(turn) * p / 3.2 + .5).rgb; float r = length(p);
        g.x = g.x * g.x * 4. * (1. + m.y * .42 * sin(r * 30. - t * 1.7) * smoothstep(.05, .3, r)); return g;
      }
      void main() {
        vec2 px = vec2(gl_FragCoord.x, size.y - gl_FragCoord.y), s = rot(roll) * (px - mid) / span;
        float cs = cos(tilt), sn = sin(tilt); vec3 eye = FAR * vec3(0., cs, sn), ray = vec3(s.x, -cs * FAR + s.y * sn, -sn * FAR - s.y * cs);
        float glow = mix(moodA.w, moodB.w, f) * lift, beat = 1. + .07 * sin(t * .9);
        vec3 lit = vec3(0.); float through = 1., front = 0., grain = .12 + .76 * fract(52.9829 * fract(dot(px, vec2(.06711, .00584))));
        // look down through the disc, slab by slab: it's thick at the heart and thin at the edge
        for (int i = 0; i < SLABS; i++) {
          float l = 1. - 2. * (float(i) + grain) / float(SLABS), z = l * .042, go = (z - eye.z) / min(ray.z, -.02);
          vec2 p = eye.xy + ray.xy * go;
          vec2 d = p - touch.xy; float near = touch.z * exp(-dot(d, d) * 9.); p = touch.xy + rot(near * 1.5) * d;   // the gas curls round a finger
          float r = length(p); if (r > 1.6) continue;
          float body0 = exp(-l * l * 1.1) * (.22 + .78 * smoothstep(.03, .24, r));   // (the heart itself is drawn as a ball, below)
          vec3 g = arms(cloudsB, p, moodB, turnB); if (f < .999) g = mix(arms(cloudsA, p, moodA, turnA), g, f);
          float gas = max(0., g.x - abs(l) * .075) * body0;   // only the thickest gas stands up out of the disc
          vec3 tone = mix(body, edge, smoothstep(.22, .9, r)); tone = mix(heart, tone, smoothstep(.0, .26, r));
          float facing = 1. + .32 * l;   // tops catch the light, undersides fall into shade
          float air = mix(.62, 1.12, smoothstep(-1.1, .8, p.y));   // the far side sinks into the dark
          vec3 c = (tone * gas * 2.5 * facing + knot * g.z * body0 * .95 + edge * .1 * exp(-r * 1.8) * body0 + mix(body, vec3(1.), .35) * near * .14) * air;
          float ring = r - wave0; c += mix(heart, body, .4) * (exp(-ring * ring * 260.) * .85 + exp(-max(-ring, 0.) * 7.) * step(ring, 0.) * .16) * flare * body0;
          lit += through * c * glow * STEP;
          float dust = g.y * smoothstep(0., .14, g.x + .05) * exp(-l * l * 5.);
          through *= 1. - clamp(dust * .85 + gas * .14, 0., .85);
          if (p.y > 0.) front = max(front, dust * smoothstep(.62, .04, r));
        }
        // the heart is a ball of light standing in the middle, crossed by the dust in front of it
        vec3 n = normalize(ray); float along = dot(-eye, n); vec3 c0 = eye + n * along; float h = length(vec3(c0.xy, c0.z * 1.35));
        float ball = exp(-h * h * 260.) * 1.1 + exp(-h * h * 38.) * .42 + exp(-h * 9.) * .3; vec3 halo = body * exp(-h * 4.) * .15;
        lit += (heart * ball * (1. - front * .55) + halo) * glow * beat * (1. + flare * 1.6);
        vec3 c = deep * (.6 + .5 * exp(-length(s) * 1.6)) + lit;
        c = 1. - exp(-c * 1.35); float lum = dot(c, vec3(.3, .59, .11)); c = mix(vec3(lum), c, 1.28); c = pow(max(c, 0.), vec3(1.16)); c += (hash(px + fract(t)) - .5) / 160.;
        gl_FragColor = vec4(c, 1.);
      }`.replace(/SLABS/g, "5").replace("STEP", ".4");
    // The clouds are soft, so they're worked out a little smaller, then laid out at the screen's full sharpness.
    const LAY = SHARED + `
      uniform sampler2D soft;
      float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      void main() {
        vec2 px = vec2(gl_FragCoord.x, size.y - gl_FragCoord.y), k = rim(px);
        vec3 c = mix(vec3(.027, .02, .043), texture2D(soft, gl_FragCoord.xy / size).rgb, k.x) + (hash(px) - .5) / 200.;
        gl_FragColor = vec4(max(c, 0.) * k.y, k.y);
      }`;
    const PV = SHARED + `
      attribute vec4 a; attribute vec4 b; varying vec4 tint; varying float soft;
      vec2 place(vec4 s, vec4 m, float turn, out float r) {
        r = .02 + pow(a.x, .72) * 1.22; r = mix(r, .6 + (b.x - .5) * (b.y - .5) * .62, s.w * step(a.w, .55));
        float k = floor(a.y * s.x), scatter = (b.x + b.y + b.z - 1.5) * (1.25 / s.z + .28) * (.55 + .8 * step(.72, b.w)) * 2.2 / s.x;
        float th = 6.28318 * k / s.x + s.y * log(r + .07) - turn + scatter;
        if (a.w > .93) { float go = fract(t * .07 * (.6 + a.z) + b.x); r = mix(r, .05 + go * 1.5, m.z); }
        if (a.w > .55 && a.w < .7) { float x = (a.x - .5) * .72; vec2 v = rot(turn - s.y * log(.3)) * vec2(0.); vec2 along = vec2(x * (.7 + .5 * b.y), (b.x + b.z - 1.) * .11 * (1.05 - 2. * abs(a.x - .5))); along = rot(-(turn - s.y * log(.3))) * along; vec2 n = r * vec2(cos(th), sin(th)); vec2 o = mix(n, along, m.x); r = length(o); return o; }
        r += m.y * .012 * sin(r * 30. - t * 1.7);
        return r * vec2(cos(th), sin(th));
      }
      void main() {
        float ra, rb; vec2 A = place(shapeA, moodA, turnA, ra), B = place(shapeB, moodB, turnB, rb);
        float mine = clamp(f * 1.6 - a.z * .6, 0., 1.); mine = mine * mine * (3. - 2. * mine); vec2 p = mix(A, B, mine); float r = length(p);
        p *= 1. + .5 * sin(mine * 3.14159) * (a.x - .2) * step(.001, 1. - f);   // each star swings out as it changes place
        vec2 d = p - touch.xy; float near = touch.z * exp(-dot(d, d) * 9.); p = touch.xy + rot(-near * 1.5) * d * (1. + near * .35);
        // its height: a thin disc, a round heart, and a few old stars wandering far above and below
        float tall = (a.z + b.x + b.y - 1.5) * (.045 + .2 * exp(-r * 7.)); if (b.w > .9 && b.w < .955) tall = (a.z - .5) * .95;
        float cs = cos(tilt), sn = sin(tilt), deepness = FAR - (p.y * cs + tall * sn), k = FAR / max(deepness, .12);
        vec2 at = mid + rot(-roll) * vec2(p.x, p.y * sn - tall * cs) * k * span;
        gl_Position = vec4(at.x / size.x * 2. - 1., 1. - at.y / size.y * 2., 0., deepness < .3 ? -1. : 1.);
        float big = pow(b.w, 14.), tw = .62 + .38 * sin(t * (1. + 3. * b.y) + b.x * 40.), ring = r - wave0;
        gl_PointSize = (1.15 + big * 5.5 + near * 1.6) * mix(1., k, .85) * fineness;
        vec3 c = mix(heart, mix(body, edge, smoothstep(.45, 1.1, r)), smoothstep(.05, .55, r) * .75); c = mix(c, vec3(1.), .35 + big * .4); if (b.z > .93) c = knot;
        float lit = (.34 + .5 * a.z + big) * tw * mix(moodA.w, moodB.w, f) * lift * smoothstep(1.35, .8, r) * mix(.55, 1.15, smoothstep(.7, 1.5, k)) * (1. + near * 2.4 + flare * 2.6 * exp(-ring * ring * 60.));
        tint = vec4(c, clamp(lit, 0., 1.4)); soft = big;
      }`;
    const PF = SHARED + ` varying vec4 tint; varying float soft;
      void main() { float d = length(gl_PointCoord - .5) * 2.; float k = mix(smoothstep(1., .2, d), exp(-d * d * 7.) + .35 * exp(-d * d * 1.8) * (1. - d), step(.02, soft)); vec2 e = rim(vec2(gl_FragCoord.x, size.y - gl_FragCoord.y)); gl_FragColor = vec4(tint.rgb * tint.a * max(k, 0.) * e.x * e.y, 0.); }`;
    const prog = (v, fr) => { const p = gl.createProgram(); for (const [k, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, fr]]) { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(p, o); } gl.linkProgram(p); const u = {}; return { p, u: (n) => (n in u ? u[n] : (u[n] = gl.getUniformLocation(p, n))) }; };
    // The browser builds the shaders in the background; asking about them too early would freeze the page until they're done.
    const aside = gl.getExtension("KHR_parallel_shader_compile");
    let built = false;
    const allBuilt = () => {
      if (built) return true;
      const all = [gas, pts, bake, lay];
      if (aside && !all.every(({ p }) => gl.getProgramParameter(p, aside.COMPLETION_STATUS_KHR))) return false;
      for (const { p } of all) if (!gl.getProgramParameter(p, gl.LINK_STATUS)) console.error("Error: shader", gl.getProgramInfoLog(p), ...gl.getAttachedShaders(p).map((o) => gl.getShaderInfoLog(o)));
      return (built = true);
    };
    const ACROSS = 2048, STRIPS = 16;
    let gas, pts, bake, lay, quad, seeds, slots, cloud;
    const buf = (arr) => { const o = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, o); gl.bufferData(gl.ARRAY_BUFFER, arr, gl.STATIC_DRAW); return o; };
    const start = () => {
      built = false; gas = prog(VS, FS); pts = prog(PV, PF); bake = prog(VS, BAKE); lay = prog(VS, LAY);
      quad = buf(new Float32Array([-1, -1, 3, -1, -1, 3])); seeds = buf(Float32Array.from({ length: STARS * 8 }, () => Math.random()));
      const picture = (w, h) => {
        const tex = gl.createTexture(), fb = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
        for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
        gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        return { tex, fb, name: null, strips: 0 };
      };
      slots = [picture(ACROSS, ACROSS), picture(ACROSS, ACROSS)];   // the world you see, and the one it's turning into
      cloud = { ...picture(4, 4), w: 4, h: 4 };
    };
    start();
    // phones may take the graphics chip away while the app is in the background: start afresh when it's back
    cv.addEventListener("webglcontextlost", (e) => e.preventDefault()); cv.addEventListener("webglcontextrestored", start);
    const set = (P, o) => { gl.useProgram(P.p); for (const n in o) { const l = P.u(n), q2 = o[n]; if (l == null) continue; if (typeof q2 === "number") gl.uniform1f(l, q2); else gl[`uniform${q2.length}fv`](l, q2); } };
    const fill = (P) => { const l = gl.getAttribLocation(P.p, "p"); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.disableVertexAttribArray(l); };
    const slotOf = (name) => slots.find((o) => o.name === name && o.strips === STRIPS);
    return { cv,
      // Draws a world's clouds a strip at a time, so no single frame stalls; true once they're all there.
      ready(name, keep, shapeB, moodB) {
        if (gl.isContextLost() || !allBuilt()) return false; if (slotOf(name)) return true;
        const o = slots.find((q2) => q2.name === name) || slots.find((q2) => q2.name !== keep); if (o.name !== name) { o.name = name; o.strips = 0; }
        const high = ACROSS / STRIPS; gl.bindFramebuffer(gl.FRAMEBUFFER, o.fb); gl.viewport(0, 0, ACROSS, ACROSS); gl.disable(gl.BLEND); gl.enable(gl.SCISSOR_TEST); gl.scissor(0, o.strips * high, ACROSS, high);
        set(bake, { across: ACROSS, shapeB, moodB, t: 0 }); fill(bake); gl.disable(gl.SCISSOR_TEST); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        return ++o.strips === STRIPS;
      },
      // `less`: how much smaller the soft clouds are worked out than the picture itself
      draw(w, h, less, from, to, o) {
        const A = slotOf(from), B = slotOf(to); if (gl.isContextLost() || !A || !B) return;
        if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
        const W = Math.ceil(w * less), H = Math.ceil(h * less), sx = W / w, sy = H / h;
        if (cloud.w !== W || cloud.h !== H) { cloud.w = W; cloud.h = H; gl.bindTexture(gl.TEXTURE_2D, cloud.tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, W, H, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); }
        gl.disable(gl.BLEND); gl.bindFramebuffer(gl.FRAMEBUFFER, cloud.fb); gl.viewport(0, 0, W, H); set(gas, { ...o, size: [W, H], mid: [o.mid[0] * sx, o.mid[1] * sy], span: o.span * sx });
        [A, B].forEach((q2, k) => { gl.activeTexture(gl.TEXTURE0 + k); gl.bindTexture(gl.TEXTURE_2D, q2.tex); gl.uniform1i(gas.u(k ? "cloudsB" : "cloudsA"), k); }); fill(gas);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, w, h); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, cloud.tex); set(lay, { size: [w, h], world: o.world }); gl.uniform1i(lay.u("soft"), 0); fill(lay);
        gl.activeTexture(gl.TEXTURE0);
        gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); set(pts, o); gl.bindBuffer(gl.ARRAY_BUFFER, seeds);
        const la = gl.getAttribLocation(pts.p, "a"), lb = gl.getAttribLocation(pts.p, "b"); gl.enableVertexAttribArray(la); gl.enableVertexAttribArray(lb); gl.vertexAttribPointer(la, 4, gl.FLOAT, false, 32, 0); gl.vertexAttribPointer(lb, 4, gl.FLOAT, false, 32, 16);
        gl.drawArrays(gl.POINTS, 0, STARS); gl.disableVertexAttribArray(la); gl.disableVertexAttribArray(lb);
      } };
  }
  const GALAXY = makeGalaxy();

  const c = el("canvas"), light = el("div", "light"), words = el("canvas"); doors.prepend(light, ...(GALAXY ? [GALAXY.cv] : []), words, c);
  if (GALAXY) GALAXY.cv.className = "galaxy";
  [light, words, c].forEach((o) => o.setAttribute("aria-hidden", "true")); GALAXY?.cv.setAttribute("aria-hidden", "true");
  let wordsAre = "";   // what the names looked like when last drawn: they're only redrawn when that changes
  // The world showing, the one it's changing from, and when the change began.
  let world = worldOf(todaysCard()), before = null, since = 0, looked = 0, finger = null, touchAt = [0, 0, 0], turns = { rest: 0 }, spinUp = 0, level = 0, usual = 99, run12 = [0, 0], slow = 0, wanted = null;
  const S4 = (o) => [o.arms, o.wind, o.sharp, o.ring], M4 = (o) => [o.bar, o.wave, o.fling, o.glow], prepare = (name) => !GALAXY || GALAXY.ready(name, world, S4(WORLDS[name]), M4(WORLDS[name]));
  const change = (to) => { if (before) return; if (to === world) { wanted = null; return; } wanted = to; if (!prepare(to)) return; wanted = null; if (!calm) before = world; world = to; since = performance.now(); };
  let G = null, t0 = 0, g0 = 0, n0 = 0, shown = -1, turnTo = null, lean = [0, 0], leanTo = [0, 0];
  // Where a finger or the mouse is over the galaxy: its stars curl round it.
  addEventListener("pointermove", (e) => { finger = [e.clientX, e.clientY]; }, { passive: true });
  addEventListener("pointerdown", (e) => { finger = [e.clientX, e.clientY]; }, { passive: true });
  ["pointerup", "pointercancel"].forEach((n) => addEventListener(n, (e) => { if (e.pointerType !== "mouse") finger = null; }));
  document.addEventListener("pointerleave", () => { finger = null; });
  if (!LITE) addEventListener("pointermove", (e) => { leanTo = [e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1]; });
  // How finely the galaxy is drawn: [the picture, its soft clouds], in screen dots per point. It starts at the first.
  const FINE = LITE ? [[3, 2], [2.5, 1.5], [2, 1.25]] : [[2, 1.5], [1.5, 1], [1, 1]];
  const v = view(c, (x, t, dt, paint, dtp) => {
    const { w, h } = v, { R, m, step, cx, cy, type, vis, sun } = G;
    x.globalAlpha = 1;   // (the last frame's faintness carries over otherwise: the edge line came and went)
    // Three clocks: the ways in and the light come in with the cards (t0), the galaxy fades in
    // behind them once it's ready (g0), and the names wait for their font, like the title (n0).
    const root = document.documentElement.classList;
    if (calm) { t0 = n0 = -1e6; if (!g0) { for (let i = 0; i < 40 && !prepare(world); i++); if (prepare(world)) g0 = -1e6; } }
    else {
      if (!g0 && prepare(world)) g0 = t;
      if (!t0) { if (!root.contains("back-ready")) return; t0 = t; }
      if (!n0 && root.contains("title-ready")) n0 = t;
    }
    const age = t - t0;
    // if the device can't keep its own usual pace, the galaxy is drawn a step less finely (never blocky)
    if (dt > 0 && dt < 60) { run12[0] += dt; if (++run12[1] === 12) { const pace = run12[0] / 12; run12 = [0, 0]; usual = Math.min(usual, pace); if (age > 4000 && !before && !flying) { slow = pace > usual * 1.5 ? slow + 1 : 0; if (slow > 9 && level < 2) { level++; slow = 0; } } } }
    if (g0 && (calm || t - looked > 400)) { looked = t; if (!day && (!todaysCard() || $("cotd").classList.contains("named"))) change(worldOf(todaysCard())); }
    if (wanted) change(wanted); else if (g0 && !before) prepare(world);
    const f = before ? clamp((t - since) / 4200) : 1; if (f === 1) before = null;
    const now2 = G.make(world), old = before && G.make(before), W = WORLDS[world], CORE = "#fff1d2";
    const wake = (from, ms) => (calm ? 1 : clamp((age - from) / ms));
    const lit = (ms) => (calm ? +!!g0 : g0 ? clamp((t - g0) / ms) : 0);   // (the same, for the galaxy)
    lean = lean.map((l, i) => l + (leanTo[i] - l) * Math.min(1, dt / 500));
    let pull = 0;
    if (turnTo) { pull = io(clamp((t - turnTo.t) / 520)); }
    const C = cy, P = (r, a) => [cx + Math.sin(a) * r, C - Math.cos(a) * r];

    // the light: a glow against the edge and two veils of streamers swaying across each other
    const dawn = out(wake(100, 1800)), b = 0.88 + 0.12 * Math.sin(t / 2700);
    // (each is its own layer, so the phone only has to slide it, not redraw it)
    const lay = (img, a, turn) => { img.style.opacity = clamp(a).toFixed(3); img.style.transform = `rotate(${turn.toFixed(5)}rad)`; };
    if (paint) for (const n in G.made) if (n !== world && n !== before) G.made[n].sheet.forEach((o) => { o.style.opacity = 0; });
    const sway = Math.min(0.03, 16 / R);
    if (paint) for (const [set, a] of old ? [[old, 1 - f], [now2, f]] : [[now2, 1]]) {
      if (!GALAXY) lay(set.sheet[3], a, 0);   // (no graphics chip: a plain dark world)
      lay(set.sheet[0], a * dawn * b * (1 + pull * 0.3), 0);
      lay(set.sheet[1], a * dawn * (0.62 + 0.38 * Math.sin(t / 3900)), Math.sin(t / 9000) * sway - lean[0] * sway * 0.5);
      lay(set.sheet[2], a * dawn * (0.62 - 0.38 * Math.sin(t / 3900)), Math.cos(t / 11000) * -sway - lean[0] * sway * 0.25);
    }
    // it gathers behind whichever moon you touch
    for (let k = 0; k < 3; k++) { const a = Math.max(hot[k], turnTo?.k === k - 1 ? pull : 0); if (a < 0.02 || !paint) continue; const [X, Y] = G.spot(k); stamp(x, W.puff, X, Y, m * 6.4, m * 5.4, a * 0.6); }
    // the world itself, darker than the sky, hiding the stars behind it
    // and inside it, the galaxy
    if (GALAXY) {   // (its own canvas, just behind this one)
      const seen = lit(700); if (seen !== shown) { shown = seen; GALAXY.cv.style.opacity = seen; }
      const e = G.e, sharp2 = devicePixelRatio || 1, k = Math.min(sharp2, FINE[level][0]), kc = Math.min(k, FINE[level][1]), top0 = e.y0 - 2, high = h - top0, from2 = WORLDS[before || world], to2 = W, m2 = (a, b2) => rgb01(a).map((n, q2) => n + (rgb01(b2)[q2] - n) * io(f));
      const hx = e.w / 2 + lean[0] * -7, hy = e.H * 0.6 + lean[1] * -4, span = Math.min(e.w * 0.66, e.H * 1.9), tilt = 0.5 + 0.05 * Math.sin(t / 7000) + lean[1] * 0.05, roll = 0.035 * Math.sin(t / 9100) + lean[0] * 0.02;
      const FAR = 1.9, cs = Math.cos(tilt), sn = Math.sin(tilt);   // (the same eye as in the shaders)
      // turning a card, or choosing a circle, spins it up; then it settles
      spinUp += ((before ? Math.sin(f * Math.PI) * 7 : pull * 6) - spinUp) * Math.min(1, dt / 260);
      for (const n of new Set([before || world, world])) turns[n] = (turns[n] || 0) + dt * 0.00007 * WORLDS[n].speed * (1 + spinUp);
      let to3 = 0;
      if (finger) { const b0 = c.getBoundingClientRect(), dx = (finger[0] - b0.left - hx) / span, dy = (finger[1] - b0.top - top0 - hy) / span, go = FAR * sn / Math.max(0.05, sn * FAR + dy * cs), ex = dx * go, ey = FAR * cs + (-cs * FAR + dy * sn) * go; if (finger[1] - b0.top > top0 && Math.hypot(ex, ey) < 1.5) { to3 = 1; const q2 = Math.min(1, dt / 110) * (touchAt[2] < 0.05 ? 9 : 1); touchAt[0] += (ex - touchAt[0]) * Math.min(1, q2); touchAt[1] += (ey - touchAt[1]) * Math.min(1, q2); } }
      touchAt[2] += (to3 - touchAt[2]) * Math.min(1, dt / 380);
      GALAXY.draw(Math.round(e.w * k), Math.round(high * k), kc / k, before || world, world, { world: [cx * k, (R + 2) * k, R * k, m * k], fineness: k * 0.72, size: [e.w * k, high * k], mid: [hx * k, hy * k], span: span * k, tilt, roll, t: t / 1000 % 1000, turnA: turns[before || world] % TAU, turnB: turns[world] % TAU, f: before ? io(f) : 1,
        wave0: before ? out(f) * 2.2 : -9, flare: before ? (1 - f) ** 1.4 * Math.min(1, f * 14) : 0, lift: out(lit(2200)) * (1 + pull * 0.4), shapeA: S4(from2), shapeB: S4(to2), moodA: M4(from2), moodB: M4(to2),
        heart: m2(from2.heart, to2.heart), body: m2(from2.mid, to2.mid), edge: m2(from2.rim, to2.rim), knot: m2(from2.knot, to2.knot), deep: m2(from2.deep[0], to2.deep[0]), touch: [...touchAt] });

      // now and then a star dies in a flash, somewhere in the arms
      const T = 5200, n = Math.floor(t / T), u = (t % T) / 1700; if (u < 1 && paint && lit(700) === 1) { const a = rnd(n) * TAU, d = 0.25 + rnd(n + 9) * 0.6, gy = Math.sin(a) * d, near2 = FAR / (FAR - gy * cs), X = hx + Math.cos(a) * d * near2 * span, Y = top0 + hy + gy * sn * near2 * span, z = Math.sin(Math.min(1, u * 4) * Math.PI / 2) * (1 - u) ** 1.5; stamp(x, W.puff, X, Y, 90 * z + 20, 90 * z + 20, z); spark(x, X, Y, 6 + 20 * z, z); }
      G.hub = [hx, top0 + hy];
    } else { G.hub = [cx, G.e.y0 + G.e.H * 0.6]; }
    if (!paint) return;
    dt = dtp;
    // stardust streams from its heart to the circle you touch
    for (let k = 0; k < 3; k++) {
      const a = turnTo?.k === k - 1 ? Math.max(hot[k], pull) : hot[k] * (1 - pull); if (a < 0.02) continue; const [X, Y] = G.spot(k), [gx, gy] = G.hub;
      for (let i = 0; i < 44; i++) { const p = (t * 0.00034 * (0.7 + rnd(i) * 0.6) + rnd(i + 7)) % 1, q2 = 1 - p, bx = gx + (SEAT[k] || 0.5) * m * 1.5, by = gy + m * 0.5, wob = Math.sin(p * 9 + i) * 9 * Math.sin(p * Math.PI);
        const X1 = q2 * q2 * gx + 2 * q2 * p * bx + p * p * X + wob, Y1 = q2 * q2 * gy + 2 * q2 * p * by + p * p * Y + wob * 0.5; x.globalAlpha = a * Math.sin(p * Math.PI) * 0.95; x.fillStyle = i % 3 ? W.heart : W.mid; x.beginPath(); x.arc(X1, Y1, 0.7 + rnd(i + 3) * 1.1, 0, TAU); x.fill(); }
      x.globalAlpha = 1;
    }
    // its edge: first a point of light, then a thread running out both ways
    const run = out(wake(0, 1200)), from = sun - run * (vis + sun), to = sun + run * (vis - sun);
    x.strokeStyle = now2.line; x.lineWidth = 1.3; x.beginPath(); x.arc(cx, C, R, from - Math.PI / 2, to - Math.PI / 2); x.stroke();
    const flash = Math.sin(wake(0, 1100) * Math.PI), [sx, sy] = P(R, sun), glow = 0.7 + 0.3 * Math.sin(t / 1900);
    stamp(x, GLOW, sx, sy, 74, 74, wake(0, 300) * 0.75 * glow); stamp(x, W.puff, sx, sy, 340, 340, flash);
    spark(x, sx, sy, 13 + 4 * glow + flash * 34, wake(0, 300) * (0.8 * glow + flash));
    // dust lifting off into the light
    for (let i = 0; i < 22; i++) { const p = (t * (0.000022 + rnd(i) * 0.000022) + rnd(i + 3)) % 1, [X, Y] = P(R + 3 + p * (m + 46), (rnd(i + 60) * 2 - 1) * vis * 0.85 + p * 0.03); x.globalAlpha = Math.sin(p * Math.PI) * 0.75 * dawn; x.fillStyle = CORE; x.beginPath(); x.arc(X, Y, 0.45 + rnd(i + 4) * 0.75, 0, TAU); x.fill(); }
    x.globalAlpha = 1;

    // a fine gold thread, with a star at its middle, joins each to the next
    const join = out(wake(500, 900)) * (1 - pull); if (join > 0.01) for (const d of [-1, 1]) {
      const [ax, ay] = G.spot(0), gap = Math.abs(G.spot(2)[0] - ax), X = ax + d * gap / 2, Y = ay + Math.sin(t / 2300) * 1.6, half = (gap / 2 - m * 1.1) * join; if (half < 3) continue;
      const g = x.createLinearGradient(X - half, 0, X + half, 0); [[0, 0], [0.3, 0.8], [0.7, 0.8], [1, 0]].forEach(([p, a]) => g.addColorStop(p, gold(a))); x.strokeStyle = g; x.lineWidth = Math.max(1, m / 60); x.beginPath(); x.moveTo(X - half, Y); x.lineTo(X + half, Y); x.stroke();
      spark(x, X, Y, m * 0.17, join * (0.8 + 0.2 * Math.sin(t / 700 + d))); x.fillStyle = "#fbe9bd"; x.globalAlpha = join; starAt(x, X, Y, m * 0.1, m * 0.026); x.globalAlpha = 1;
    }
    const names = [], named = calm ? 1 : n0 ? clamp((t - n0) / 500) : 0;   // (left to right, at the cards' own pace)
    for (let k = 0; k < 3; k++) {
      const A = SEAT[k] * step, [X0, Y0] = G.spot(k), come = out(wake(80 + (SEAT[k] + 1) * 200, 700)), mine = turnTo?.k === k - 1, show = come * (turnTo && !mine ? 1 - pull * 0.9 : 1), heat = Math.max(hot[k], mine ? pull : 0);
      if (show < 0.01 || (mine && turnTo.gone)) continue;   // (once it comes apart, its stars take over)
      const X = X0 + lean[0] * 3 * (1 - pull), Y = Y0 + (1 - come) * m * 0.7 + Math.sin(t / 2300) * 1.6 * (1 - pull) + lean[1] * 2 * (1 - pull), r = m * (1 + heat * 0.06), side = m * 2.1;
      const pic = G.pics[k], px = pic.getContext("2d"), all = side * ROOM[k], edge = (all - side) / 2;   // (drawn aside first, so it can fade in whole)
      if (show < 0.99) { px.clearRect(0, 0, all, all); px.save(); px.translate(edge, edge); PARTS[k][2](px, side, side, t, dt, heat); px.restore(); stamp(x, pic, X, Y, all * r / m, all * r / m, show); }
      else { x.save(); x.translate(X, Y); x.scale(r / m, r / m); x.translate(-side / 2, -side / 2); PARTS[k][2](x, side, side, t, dt, heat); x.restore(); }
      // the light catches the side of the wheel that faces the Sun
      const to2 = Math.abs(A - sun) * R < m ? -Math.PI / 2 : Math.atan2(sy - Y, sx - X) - (sx < X ? -0.5 : 0.5);
      x.lineCap = "round"; if (k === 1) for (let n = 0; n < 5; n++) { x.globalAlpha = show * (0.16 + heat * 0.1) * b; x.strokeStyle = CORE; x.lineWidth = 0.7 + n * 0.32; x.beginPath(); x.arc(X, Y, r * 0.998, to2 - 1.25 + n * 0.25, to2 + 1.25 - n * 0.25); x.stroke(); }
      names.push([k, A, show * named, heat]);
    }
    const key = names.map((o) => o.map((n) => n.toFixed(2))).join() + pull.toFixed(2) + document.fonts.status;
    if (key !== wordsAre) { wordsAre = key; const x = G.ink; x.clearRect(0, 0, w, h); for (const [k, A, show, heat] of names) {
      // each name sits level on one line, centred under its picture, and never runs off the screen
      const gap = type * 0.08, [px, py] = G.spot(k); x.font = `${type}px "IM Fell English SC", serif`; x.textAlign = "left"; x.textBaseline = "alphabetic";
      for (const shade of [true, false]) [PARTS[k][1]].forEach((s) => {   // (the shadow first, then the word)
      const wide = [...s].map((ch) => x.measureText(ch).width + gap), all = wide.reduce((p, q2) => p + q2, 0) - gap, nx = clamp(px, all / 2 + 8, w - all / 2 - 8), ny = py + m + type * 1.45;
      if (shade) { for (let n = 0; n < 3; n++) stamp(x, INK, nx, ny - type * 0.3, all * (1.5 - n * 0.12), type * (3.6 - n * 0.6), show * (1 - pull)); return; }
      x.fillStyle = heat > 0.3 ? "#fbecc6" : "#e6ca90"; x.strokeStyle = "rgba(8,6,13,.62)"; x.lineWidth = type * 0.24; x.lineJoin = "round"; x.globalAlpha = show * (1 - pull * 0.6);
      for (const pen of ["strokeText", "fillText"]) { let X = nx - all / 2; [...s].forEach((ch, n) => { x[pen](ch, X, ny); X += wide[n]; }); }
      });
      x.globalAlpha = 1;
    } }
  }, atHome, (w, full) => {
    const h = full - UP, m = clamp(Math.min(w * 0.114, h * 0.235), 32, 92), gap = Math.min(w * 0.325, m * 3.7), sag = Math.min(h * 0.11, gap * 0.17), R = (gap * gap + sag * sag) / 2 / sag, tall = full - UP - 8 - m, sunk = Math.max(0, Math.round(tall * 0.4 - Math.min(w * 0.66, tall * 1.9) * 0.08)), top = UP + 8 + sunk, type = clamp(m * 0.28, 13.5, 22);
    const g0 = c.getContext("2d"), vis = Math.asin(Math.min(1, (w / 2 + 30) / R)), X = w / 2, cy = top + m + R, step = Math.asin(gap / R), sun = -step * 0.5, sunX = X + Math.sin(sun) * R, sunY = cy - Math.cos(sun) * R;
    // (`sunk`: how far the whole scene sits below its box's top, so the galaxy's lowest third runs off the screen; its size stays the same)
    const under = top + m * 2 + type * 1.75;
    G = { e: { w, full, y0: top + m, H: tall, u: Math.max(120, tall * 0.9), sx: sunX, sy: sunY }, R, m, step, cx: X, cy, top, type, vis, sun, under, room: full - under - 6 };
    G.spot = (k) => [X + SEAT[k] * gap, top + m + sag * 0.5];   // (the three stand level, so their names share one line)
    G.pics = ROOM.map((o) => sprite(Math.ceil(m * 4.2 * o), Math.ceil(m * 4.2 * o), (g) => g.scale(2, 2)));
    const page = (r, draw) => sprite(Math.ceil((w + SIDE * 2) * r), Math.ceil(full * r), (g) => { g.scale(r, r); g.translate(SIDE, 0); draw(g); });
    // strongest round the Sun, thinning away from it
    const around = (g, keep) => { g.globalCompositeOperation = "destination-in"; const s = g.createRadialGradient(sunX, sunY, 0, sunX, sunY, w * 0.8); [[0, 1], [0.3, 0.72], [0.65, 0.3], [1, keep]].forEach(([p, a]) => s.addColorStop(p, `rgba(0,0,0,${a})`)); g.fillStyle = s; g.fillRect(-SIDE, 0, w + SIDE * 2, full); };
    const reach = m + top - sunk - 2;
    const made = G.made = {}, ks = Math.min(devicePixelRatio || 1, 3); light.replaceChildren();   // (each world's pictures are drawn the first time it's needed)
    words.width = w * ks; words.height = full * ks; G.ink = words.getContext("2d"); G.ink.setTransform(ks, 0, 0, ks, 0, 0); wordsAre = "";
    if (GALAXY) Object.assign(GALAXY.cv.style, { top: `${top + m - 2 - UP}px`, height: `${full - top - m + 2}px` });
    G.make = (name) => made[name] ||= (() => {
      const LIGHT = WORLDS[name].light, deep = WORLDS[name].deep, line = g0.createRadialGradient(sunX, sunY, 0, sunX, sunY, w * 0.95);
      const pale2 = LIGHT.split(",").map((n) => Math.round(+n + (255 - n) * 0.45)).join(","); [[0, 1], [0.2, 0.9], [0.6, 0.55], [1, 0.2]].forEach(([p, a]) => line.addColorStop(p, `rgba(${pale2},${a})`));
      const sheet = [page(0.5, (g) => {
      const s = g.createRadialGradient(X, cy, R - 2, X, cy, R + reach); [[0, 0.75], [0.03, 0.46], [0.1, 0.25], [0.25, 0.12], [0.5, 0.045], [1, 0]].forEach(([p, a]) => s.addColorStop(p, `rgba(${LIGHT},${a})`));
      g.fillStyle = s; g.fillRect(-SIDE, 0, w + SIDE * 2, full); around(g, 0.1); g.globalCompositeOperation = "destination-out"; g.fillStyle = "#000"; g.beginPath(); g.arc(X, cy, R - 3, 0, TAU); g.fill();   // (nothing inside the world: it shows before the galaxy comes in)
    }), ...[0, 1].map((o) => page(0.22, (g) => {   // (drawn small and enlarged, so every streamer comes out soft as silk)
      for (let i = 0; i < 46; i++) {
        const a = sun + (rnd(i + o * 333) * 2 - 1) ** 3 * vis * 1.5 + (rnd(i + o * 91) - 0.5) * vis * 0.7, l = reach * (0.35 + rnd(i + 40 + o * 77) * 0.65) * (1 - Math.min(0.6, Math.abs(a - sun) / vis * 0.6)), wd = (5 + rnd(i + 6) * 16) / R, bend = (a - sun) * 0.12 + (rnd(i + 9) - 0.5) * 16 / R;
        const p = (r, A) => [X + Math.sin(A) * r, cy - Math.cos(A) * r], s = g.createRadialGradient(X, cy, R, X, cy, R + l); s.addColorStop(0, `rgba(${LIGHT},${0.1 + rnd(i + 5) * 0.2})`); s.addColorStop(0.4, `rgba(${LIGHT},.07)`); s.addColorStop(1, `rgba(${LIGHT},0)`);
        g.fillStyle = s; g.beginPath(); g.moveTo(...p(R - 4, a - wd)); g.quadraticCurveTo(...p(R + l * 0.45, a - wd * 0.3 + bend * 0.3), ...p(R + l, a + bend)); g.quadraticCurveTo(...p(R + l * 0.45, a + wd * 0.3 + bend * 0.3), ...p(R - 4, a + wd)); g.closePath(); g.fill();
      }
      around(g, 0.08);
    })), ...(GALAXY ? [] : [page(PX(1.5), (g) => {
      const s = g.createRadialGradient(X, cy, R - m * 3.2, X, cy, R); s.addColorStop(0, deep[0]); s.addColorStop(1, deep[1]);
      g.fillStyle = s; g.beginPath(); g.arc(X, cy, R, 0, TAU); g.fill();
      g.clip(); const e = g.createRadialGradient(sunX, sunY, 0, sunX, sunY, m * 2.4); e.addColorStop(0, `rgba(${LIGHT},.13)`); e.addColorStop(1, `rgba(${LIGHT},0)`); g.fillStyle = e; g.fillRect(-SIDE, 0, w + SIDE * 2, full);
    })])];
      sheet.forEach((o) => { Object.assign(o.style, { left: `${-SIDE}px`, width: `${w + SIDE * 2}px`, transformOrigin: `${X + SIDE}px ${cy}px`, opacity: 0 }); light.append(o); });
      return { sheet, line };
    })();
    buttons.forEach((b, k) => { const [px, py] = G.spot(k); Object.assign(b.style, { left: `${px - m - 4}px`, top: `${py - m - UP}px`, width: `${m * 2 + 8}px`, height: `${m * 2 + type * 1.9}px` }); });
  });
  v.always = true;
  // Each way in has its own swirl: four arms for the suits, three for the sky, two slow ones for sleep.
  // and its own things flying past: the suits, the signs, or the bear's dreams. (js/star-passage.js draws the rest of the difference.)
  const ARMS = [4, 3, 2], HUE = ["#c98f5a", "#7f7fd0", "#7fa6cf"];
  const strip = (cells, draw) => sprite(2048, 256, (g) => { const w = 2048 / cells; for (let i = 0; i < cells; i++) { g.save(); g.beginPath(); g.rect(i * w, 0, w, 256); g.clip(); g.translate(i * w, 0); draw(g, i, w); g.restore(); } });
  const flyers = () => [
    { cells: 5, first: 1, count: 15, tall: 1 / 0.6, scale: 0.17, pic: strip(5, (g, i, w) => {   // (its back, then the four suits)
      g.scale(w / 100, 256 / 166.7); g.translate(50, 83.35); g.beginPath(); g.roundRect(-46, -79, 92, 158, 11); g.fillStyle = i ? "#33244a" : "#251a38"; g.fill(); g.strokeStyle = "#f0d49a"; g.lineWidth = 2.6; g.stroke();
      g.beginPath(); g.roundRect(-38, -71, 76, 142, 7); g.strokeStyle = gold(0.5); g.lineWidth = 1.2; g.stroke(); g.strokeStyle = g.fillStyle = "#f8e4b4";
      if (i) { g.scale(1.24, 1.24); g.lineWidth = 4; g.lineCap = g.lineJoin = "round"; SUITS[i - 1](g); } else starAt(g, 0, 0, 33, 8); }) },
    { cells: 12, first: 0, count: 36, wheels: true, tall: 1, scale: 0.12, pic: strip(12, (g, i, w) => {
      g.translate(w / 2, 128); g.scale(w / 256, 1); g.font = '190px "Noto Sans Symbols","Segoe UI Symbol",serif'; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#f3dcaa";
      g.fillText(String.fromCodePoint(0x2648 + i) + VS, 0, 12); g.strokeStyle = "#f3dcaa"; g.lineWidth = 5; g.strokeText(String.fromCodePoint(0x2648 + i) + VS, 0, 12); }) },
    { cells: 8, first: 0, count: 16, tall: 1, scale: 0.24, pic: strip(8, (g, i) => {   // (the bear's dreams, star to star)
      const D = DREAMS[i], at = ([X, Y]) => [128 + X * 92, 128 + Y * 92]; stamp(g, GLOW, 128, 128, 250, 250, 0.35);
      g.strokeStyle = "#dfe6ff"; g.lineWidth = 3.2; g.lineCap = "round"; g.beginPath(); for (const [a, b] of D.joins) { g.moveTo(...at(D.stars[a])); g.lineTo(...at(D.stars[b])); } g.stroke();
      g.fillStyle = "#fffaf0"; for (const p of D.stars) { const [X, Y] = at(p); stamp(g, GLOW, X, Y, 44, 44, 0.9); starAt(g, X, Y, 11, 3.4); } }) },
  ];
  const tinted = (hex, k) => { const h = rgb01(HUE[k]); return rgb01(hex).map((n, i) => n * 0.55 + h[i] * 0.45); };
  buttons.forEach((b, k) => b.addEventListener("click", () => {
    if (flying) return;
    if (calm || !G) { openPart(k); return; }
    starPassage.make(flyers); flying = true; turnTo = { k: k - 1, t: performance.now(), gone: false };
    const at = c.getBoundingClientRect(), [px, py] = G.spot(k), W = WORLDS[world], side = G.m * 2.1, all = side * ROOM[k];
    starPassage.play({ way: k, x: at.left + px, y: at.top + py, r: G.m * 1.06, reach: 0.475 / ROOM[k], arms: ARMS[k], ring: k === 1,
      colours: { heart: rgb01(W.heart), body: tinted(W.mid, k), edge: tinted(W.rim, k) },
      draw: (x, n) => { x.scale(n / all, n / all); x.translate((all - side) / 2, (all - side) / 2); PARTS[k][2](x, side, side, performance.now(), 0, 1); },
      burst: () => { turnTo.gone = true; },
      open: () => { hidden = true; openPart(k); if (k) $(k === 1 ? "skySheet" : "dreams").getAnimations().forEach((a) => a.finish()); if (!k) hidden = false; },
      landing: () => { hidden = false; return landing(k); },
      done: () => { flying = false; turnTo = null; } });
  }));
  document.fonts.ready.then(() => setTimeout(() => (window.requestIdleCallback || setTimeout)(() => { if (!calm) starPassage.make(flyers); }), 1200));   // (made ready ahead, so the first tap doesn't wait)

  // ── The Tarot page: the flying cards, large, over the five spreads ──
  const show = $("tarotShow");
  const big = cardFlight(), sv = view(show, (x, t, dt) => big(x, sv.w, sv.h, t, dt, 0.25), atTarot);

  const go = (place) => { home.dataset.place = place; scrollTo(0, 0); dispatchEvent(new Event("resize")); placeCotdWords(); };
  $("tarotBack").addEventListener("click", () => go("home"));
  requestAnimationFrame(tick);
})();
