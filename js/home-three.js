// The home page: the title, and three equal
// parts that melt into one another, each with its own sky and its own way in:
// Astrology (a storm of dark blue clouds, with a wheel of signs round a small sun and the planets' names round the wheel), Tarot (ember
// smoke, with the card of the day) and Dream Roarnle (northern lights, with the
// sleeping bear and its dreams).
//   On a phone they lie one on top of the other; a tap brings one up over the
//   whole screen, with the three as buttons below it.
//   On a computer they stand side by side, everything in reach at once.
// The Tarot page (the spreads) is the same screen with data-place="tarot".
// The deck, the reveal and its words are js/home.js's own: here they are only put in place.
// Picked from labs/home-three-parts-mockups-round17.html.
//
// Layers, from the back: the three skies (graphics chip), the title's letters
// (graphics chip too; picked from labs/home-title-mockups-round13.html, 3), the stars over them, and the line drawings (every other frame on a phone).
// Everything stops while the home page is hidden or covered.
// Part of the app; the files in js/ load in the order listed in index.html.
(() => {
  const home = $("home"), TAU = Math.PI * 2, VS = "\uFE0E";
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const rnd = (n) => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
  const gold = (a) => `rgba(201,169,110,${a})`, pale = (a) => `rgba(245,226,184,${a})`;

  // ── Pictures made once, stamped every frame ──
  const sprite = (w, h, draw) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); return c; };
  const puff = (rgb) => sprite(128, 128, (g) => {
    const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    r.addColorStop(0, `rgba(${rgb},.5)`); r.addColorStop(0.45, `rgba(${rgb},.18)`); r.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  });
  const WARM = puff("226,178,104");
  const stamp = (x, img, cx, cy, w, h = w, a = 1) => { x.globalAlpha = clamp(a); x.drawImage(img, cx - w / 2, cy - h / 2, w, h); x.globalAlpha = 1; };
  const spark = (x, cx, cy, r, a) => { if (a > 0.02) stamp(x, GLINT, cx, cy, r * 2, r * 2, a); };

  // The sleeping bear off the card backs.
  const BEAR = [[170,418,183,425,195,435,204,447,210,461,206,475,195,486,186,498],[616,418,601,427,589,439,580,453,578,469,588,482,599,495,608,509],[323,580,308,574,291,572,275,575,261,584],[526,582,511,575,494,571,477,575,463,584],[496,613,481,619,466,626,457,637,461,652,466,667,472,683,477,698,482,713,485,729,486,745,486,761,484,777,479,793,470,806,456,814,445,825,436,838,422,846,407,850,391,851,375,850,360,844,347,834,342,819,356,813,372,809,387,803,399,793],[295,615,310,620,325,625,340,624,350,612,362,602,375,593,390,589,405,591,419,598,431,608,443,618,454,629],[332,631,328,647,323,662,317,677,313,692,309,707,304,723,301,738,301,754,302,770,306,786,313,800,324,811,339,817],[157,688,158,703,160,719,164,735,169,750,174,765,180,779,188,793,197,806,207,819,218,831,229,842,241,853,253,863,266,872,279,882,292,891,305,900,318,909,331,919,343,929,354,940,364,953,373,966,381,979,392,991,403,982,412,969,421,956,431,943,442,932,454,921,467,912,480,902,493,893,506,884,519,875,531,865,544,855,556,845,567,833,578,822,588,809,597,796,605,783,613,768,618,754,623,738,627,723,629,707,630,691],[395,802,412,807,428,811,445,815],[679,833,679,817,677,801,676,785,676,769,676,753,677,737,677,721,677,705,677,689,674,673,671,657,668,642,663,626,657,611,652,596,646,581,641,566,639,550,642,535,649,520,656,506,663,491,669,476,671,460,671,444,667,429,660,414,650,402,639,391,624,384,608,384,593,388,579,396,566,405,554,415,541,425,525,429,510,426,494,422,479,418,463,415,447,415,431,416,415,419,399,421,383,421,368,419,352,416,336,414,320,415,304,419,289,423,273,428,257,429,243,422,231,412,218,402,205,393,191,386,175,383,159,386,145,394,134,406,125,419,119,433,116,449,118,465,121,481,126,496,133,510,141,524,147,539,149,555,145,570,139,585,133,600,127,615,123,630,118,646,115,662,112,677,111,693,110,709,110,725,110,742,111,758,112,774,111,790,110,806,109,822,112,837],[377,707,393,705,408,706,422,714,431,728,429,744,415,741,415,754,408,768,395,778,382,770,372,757,378,742,363,746,356,731,363,716,377,707]];
  const BEAR_HEAD = 9;

  // How far the cards and the dreams may roam, set as the page is laid out: cards, -, dreams (px each side of the middle), how much (0 to 1), and how far when they do.
  const ROAM = [0, 0, 0, 0, 0];
  // On a computer the bear and the lines to write on are one figure (placeWide): where they are, from the top of the bear's drawing. Nothing on a phone.
  let den = null;

  // ── Three living scenes, each drawn in a box w by h; hot (0 to 1) is a finger or mouse on it ──

  // ── Astrology: a thin ring, the twelve signs, and a globe of three circles turning
  // round a line-drawn sun, with a planet and its trail on each ──
  // the signs as pen lines, in a box 100 by 100
  const loop = (X, Y, r) => `M${X + r} ${Y}A${r} ${r} 0 1 1 ${X - r} ${Y}A${r} ${r} 0 1 1 ${X + r} ${Y}`;
  const SIGN_LINES = [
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
    const LINE = HOME_GOLD, Q = [Math.cos(0.4), Math.sin(0.4)];   // Q: the globe is seen from a little above
    // (the ring's glow, only under a finger or mouse, is made once: it costs nothing while the rest turns)
    const halo = sprite(480, 480, (g) => { g.strokeStyle = LINE; g.lineWidth = 2; for (const [b, a] of [[30, 0.9], [10, 0.7]]) { g.shadowColor = `rgba(255,205,120,${a})`; g.shadowBlur = b; g.beginPath(); g.arc(240, 240, 200, 0, TAU); g.stroke(); } });
    // The sun, in the same thin gold line as the wheel and the bear: the old sign for it (a ring with a point of light in it),
    // eight open blades, the four long ones tipped with stars, and eight wavy rays between them. (in a box where the ring's radius is 100)
    const spokes = (n, off, draw) => { const all = new Path2D(); for (let i = 0; i < n; i++) all.addPath(new Path2D(draw(i)), new DOMMatrix().rotate((i + off) / n * 360)); return all; };
    const BLADES = spokes(8, 0, (i) => `M-17 -122L0 ${i % 2 ? -205 : -262}L17 -122`), WAVES = spokes(8, 0.5, () => "M0 -122C-15 -138 -13 -150 0 -162C13 -174 13 -186 0 -202");
    // e: the ring's radius; fine: how thick the lines are
    const drawSun = (x, X, Y, e, fine, t, turned, hot) => {
      const beat = 0.5 + 0.5 * Math.sin(t / 1900), u = e / 100, line = (path, way, a, size = 1) => { x.save(); x.translate(X, Y); x.rotate(way); x.scale(u * size, u * size); x.globalAlpha = a; x.lineWidth = fine / u / size; x.stroke(path); x.restore(); };
      stamp(x, WARM, X, Y, e * 7, e * 7, hot * 0.25); x.strokeStyle = LINE; x.lineCap = x.lineJoin = "round";
      line(WAVES, -turned * 1.5, 0.7, 1 + 0.04 * Math.sin(t / 830) + hot * 0.08); line(BLADES, turned, 0.95, 1 + hot * 0.06);
      x.strokeStyle = LINE; x.lineWidth = fine; x.beginPath(); x.arc(X, Y, e, 0, TAU); x.stroke();
      for (let i = 0; i < 4; i++) { const a = turned + i / 4 * TAU, d = e * 2.62 * (1 + hot * 0.06); spark(x, X + Math.sin(a) * d, Y - Math.cos(a) * d, e * (0.34 + 0.08 * Math.sin(t / 700 + i * 2)), 0.95); }
      spark(x, X, Y, e * (0.95 + beat * 0.12 + hot * 0.2), 1);
    };
    const HOOPS = [[0.35, 0], [1.2, 1.1], [1.35, 2.5]].map(([lean, off]) => ({ lx: Math.cos(lean), ly: Math.sin(lean), off })), N = 72;   // the three circles: how each leans, and where it starts
    const PL = [[3.3, 1.7, "#f0dcae"], [2.5, 1.9, "#b9c3d6"], [1.7, 2.5, "#dcb983"]];   // speed, size, colour; the last one wears a ring
    let spin = 0, turn = 0, go = 1, P = [];
    return (x, w, h, t, dt, hot) => {
      const cx = w / 2, cy = h / 2, R = Math.min(w, h) * 0.475, k = Math.sqrt(R / 57), fine = homeLine(R * 2), r = R * 0.63, fast = 1 + hot * 3.2;
      spin += dt * 0.00005 * fast; turn += dt * 0.00026 * fast; go += dt * 0.001 * fast;
      const dot = (X, Y, s, a, c) => { stamp(x, GLOW, X, Y, s * 8, s * 8, a); x.globalAlpha = a; x.fillStyle = c; x.beginPath(); x.arc(X, Y, s, 0, TAU); x.fill(); x.globalAlpha = 1; };
      stamp(x, WARM, cx, cy, R * 2.2, R * 2.2, hot * 0.3); stamp(x, halo, cx, cy, R * 2.4, R * 2.4, hot * 0.3);
      x.strokeStyle = LINE; x.lineWidth = homeLine(R * 2, true); x.beginPath(); x.arc(cx, cy, R, 0, TAU); x.stroke();
      // the signs, each a little bigger as a planet passes
      const from = P.map(([X, Y]) => Math.atan2(Y - cy, X - cx));
      for (let i = 0; i < 12; i++) {
        const a = -i / 12 * TAU - spin, near = Math.max(0, ...from.map((b) => 1 - Math.abs(((a - b) % TAU + TAU * 1.5) % TAU - Math.PI) / 0.45)), X = cx + Math.cos(a) * R * 0.81, Y = cy + Math.sin(a) * R * 0.81, size = R * 0.215 * (1 + near * 0.2) / 100;
        x.save(); x.translate(X, Y); x.rotate(a + Math.PI / 2); x.scale(size, size); x.translate(-50, -50); x.strokeStyle = LINE; x.lineCap = x.lineJoin = "round"; x.lineWidth = fine / size; x.stroke(SIGN_LINES[i]); x.restore();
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
          x.strokeStyle = LINE; x.lineWidth = fine;   // (the circles fade out where they cross the sun)
          for (let n = 0; n < N; n += 2) { const [X, Y, z] = put((n + 1) / N * TAU, o), clear = clamp((Math.hypot(X - cx, Y - cy) / R - 0.3) / 0.2); if (z > 0 !== front || !clear) continue; x.globalAlpha = (front ? 0.85 : 0.5) * clear; x.beginPath(); for (let m = 0; m < 3; m++) { const b = put((n + m) / N * TAU, o); x.lineTo(b[0], b[1]); } x.stroke(); }
          x.strokeStyle = LINE; x.lineWidth = fine;   // (the light a planet leaves behind it)
          for (let n = 0; n < 14; n++) { const a = put(at(i) - n * 0.085, o), b = put(at(i) - (n + 1.05) * 0.085, o); if (a[2] + b[2] > 0 !== front) continue; x.globalAlpha = (1 - n / 14) ** 1.4 * (front ? 1 : 0.6) * clamp((Math.hypot(a[0] - cx, a[1] - cy) / R - 0.2) / 0.25, 0.15); x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke(); }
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
        if (near <= 0) continue; x.strokeStyle = LINE; x.globalAlpha = Math.min(1, near * 1.6) * 0.85; x.lineWidth = fine; x.beginPath(); x.moveTo(P[i][0], P[i][1]); x.lineTo(P[j][0], P[j][1]); x.stroke();
      }
      x.globalAlpha = 1;
      // the sun, brighter under a finger or mouse
      drawSun(x, cx, cy, R * 0.17, fine, t, spin * 1.4, hot);
      half(true);
    };
  }

  // ── Tarot is cards flying round a star; Dream Roarnle is the bear asleep, melting into stardust and dreaming (only Astrology is a wheel) ──
  const starAt = (g, X, Y, R, r) => { g.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU - Math.PI / 2, d = i % 2 ? r : R; g.lineTo(X + Math.cos(a) * d, Y + Math.sin(a) * d); } g.closePath(); g.fill(); };
  // The four suits (cup, sword, wand, pentacle), in a box from -25 to 25.
  const SUITS = [
    (g) => { g.beginPath(); g.moveTo(-15, -20); g.lineTo(15, -20); g.bezierCurveTo(15, 4, 7, 7, 0, 7); g.bezierCurveTo(-7, 7, -15, 4, -15, -20); g.moveTo(0, 7); g.lineTo(0, 20); g.moveTo(-10, 21); g.lineTo(10, 21); g.stroke(); },
    (g) => { g.beginPath(); g.moveTo(0, -25); g.lineTo(4, -18); g.lineTo(4, 9); g.lineTo(-4, 9); g.lineTo(-4, -18); g.closePath(); g.moveTo(-13, 10); g.lineTo(13, 10); g.moveTo(0, 10); g.lineTo(0, 23); g.stroke(); },
    (g) => { g.beginPath(); g.moveTo(0, 24); g.lineTo(0, -22); g.moveTo(0, 8); g.quadraticCurveTo(12, 6, 13, -6); g.quadraticCurveTo(3, -4, 0, 8); g.moveTo(0, -3); g.quadraticCurveTo(-12, -5, -13, -17); g.quadraticCurveTo(-3, -15, 0, -3); g.stroke(); },
    (g) => { g.beginPath(); g.arc(0, 0, 22, 0, TAU); g.stroke(); g.beginPath(); for (let i = 0; i < 5; i++) { const a = i * 2 / 5 * TAU; g.lineTo(Math.sin(a) * 21, -Math.cos(a) * 21); } g.closePath(); g.stroke(); },
  ];
  // Tarot: one star, on the phone's button. (Its cards, one for each keyword of the card of the day, fly on their own: see "The keyword cards".)
  const tarotStar = (x, w, h, t, dt, hot) => { const R = Math.min(w, h) * 0.475; x.fillStyle = "#fff3d2"; starAt(x, w / 2, h / 2, R * (0.2 + hot * 0.05), R * 0.033); };
  // ── The sleeping bear, and its dreams: dots of light rise off its head into a picture made of stars, which keeps turning into the next one. ──
  const ease = (p) => { p = clamp(p); return p * p * (3 - 2 * p); };
  // The bear is drawn point by point, so its parts can move: breath, ears, eyes, nose.
  // Its outline runs from one shoulder, up round the head and down to the other; below them it fades into dust.
  const NECK = BEAR[BEAR_HEAD].slice(18, 166), bearBody = (g, move = (a, b) => [a, b]) => { g.beginPath(); g.moveTo(800, 960); g.quadraticCurveTo(706, 800, ...move(NECK[0], NECK[1])); for (let k = 2; k < NECK.length; k += 2) g.lineTo(...move(NECK[k], NECK[k + 1])); g.quadraticCurveTo(80, 800, -14, 960); };
  // What it does in its sleep, over and over, on a clock of its own (whatever its dream is doing): its ears flick, its nose sniffs, its eyes open, blink and sink shut.
  const BEAR_GILT = HOME_GOLD, IDLE = 12000, BREATH = 4200, twitch = (u, at, n = 3) => { const p = (u - at) / 0.075; return p > 0 && p < 1 ? Math.sin(p * TAU * n) * (1 - p) : 0; };
  // And now and then, in turn, one of four longer things: a brow twitch, nodding off, a star on its nose that it sneezes to dust, and one eye following a star.
  // (Picked from labs/bear-sleep-mockups.html: 1, 6, 9, 10.) Each is told by its own clock e (seconds) as how far every part has gone.
  const seg = (e, a, b) => clamp((e - a) / (b - a)), hump = (e, a, b, c, d) => ease(seg(e, a, b)) * (1 - ease(seg(e, c, d))), jerk = (e, at, long, n = 3) => { const p = (e - at) / long; return p > 0 && p < 1 ? Math.sin(p * TAU * n) * (1 - p) : 0; };
  const HABITS = [
    [4.6, (e) => { const f = hump(e, 2.3, 2.8, 3.7, 4.4); return { browL: hump(e, 0.3, 0.45, 0.6, 0.9) + 0.6 * hump(e, 1, 1.12, 1.2, 1.5) - f * 0.5, browR: hump(e, 1.5, 1.65, 1.85, 2.2) - f * 0.5, frown: f, squeeze: f * 0.6 }; }],
    [7, (e) => { const d = ease(seg(e, 0.2, 3.2)) * (1 - ease(seg(e, 3.25, 3.5))) + hump(e, 4.4, 6, 6.1, 7) * 0.45, j = jerk(e, 3.3, 0.8, 2); return { nod: d * 62 - jerk(e, 3.3, 0.9, 1.5) * 14, tilt: d * 0.2, eye: hump(e, 3.3, 3.5, 4.2, 4.9) * 0.75, earL: j, earR: -j, browR: hump(e, 3.3, 3.45, 4.2, 4.9) }; }],
    [6.6, (e) => { const a = hump(e, 2.5, 3.5, 3.6, 3.72), z = hump(e, 3.64, 3.74, 3.95, 4.8); return { fall: e, nose: jerk(e, 2.3, 1, 4) * 8 + a * 14, nod: z * 42 - a * 24, jaw: a * 0.25 + z * 0.14, squeeze: a + z, browL: a - z * 0.4, browR: a - z * 0.4, earL: z * 1.4 + jerk(e, 3.9, 1.2), earR: -z * 1.4 - jerk(e, 4, 1.2) }; }],
    [7, (e) => { const o = hump(e, 1, 1.6, 4.9, 5.8), to = -Math.cos(seg(e, 0.6, 5.2) * Math.PI); return { glide: e, eye: o, look: to, browR: o * 0.9, earL: o * -0.5 * to, earR: o * -0.5, tilt: to * 0.045 * o }; }],
  ];
  for (let i = HABITS.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [HABITS[i], HABITS[j]] = [HABITS[j], HABITS[i]]; }
  const STILL = { browL: 0, browR: 0, frown: 0, squeeze: 0, nod: 0, tilt: 0, eye: 0, look: 0, earL: 0, earR: 0, nose: 0, jaw: 0, busy: 0 }, HABIT_EVERY = 20, HABIT_AT = 7;   // (seconds from one to the next, and how far into that it begins)
  const habit = (t, hot) => {
    const n = Math.floor(t / 1000 / HABIT_EVERY), e = t / 1000 - n * HABIT_EVERY - HABIT_AT, [long, move] = HABITS[n % HABITS.length], busy = hump(e, -0.5, 0, long, long + 0.5);
    if (calm || !busy) return STILL;
    const P = { ...STILL, ...(e > 0 && e < long ? move(e) : {}), busy }, awake = 1 - ease(hot * 1.3);   // (touched, it wakes and leaves off)
    for (const k in STILL) if (k !== "busy") P[k] *= awake; P.show = awake; return P;
  };
  const JAW = [0.06, 0.24, 0.5, 0.76, 0.91, 0.98, 1, 1, 0.99, 0.86, 0.5];   // (how much each point of the chin drops with the jaw, from the 14th of its line)
  // The star of a habit, drawn over the bear. at: where a point of the bear's drawing falls here; U: one unit of that drawing
  function habitStar(x, P, at, U, k) {
    const star = (X, Y, z, a) => { stamp(x, GLOW, X, Y, z * 7, z * 7, a * 0.8); spark(x, X, Y, z * 3.4, a); x.globalAlpha = clamp(a); x.fillStyle = "#fff0cd"; starAt(x, X, Y, z * 2.1, z * 0.5); x.globalAlpha = 1; }, s = P.show;
    if (P.fall != null) {
      const e = P.fall, [nx, ny] = at(404, 700 - P.nose), way = (p) => [nx + (Math.sin(p * 7) * (1 - p) * 90 + (1 - ease(p)) * 60) * U, ny - ((1 - p) * 420 + 8) * U], p = seg(e, 0, 2.3);
      if (e < 3.66) { for (let i = 1; i < 9 && p < 1; i++) if (p > i * 0.03) stamp(x, GLOW, ...way(p - i * 0.03), 20 * U, 20 * U, (0.8 - i * 0.09) * s); star(...way(p), 17 * U * (0.7 + 0.3 * p), Math.min(1, p * 5) * s); }
      const q = seg(e, 3.66, 5.6); if (q > 0 && q < 1) for (let i = 0; i < 34; i++) { const a = rnd(i + 3) * TAU, d = (10 + (1 - (1 - q) ** 3) * (30 + 110 * rnd(i + 60))) * U, z = (0.5 + rnd(i + 9)) * k, v = (1 - q) * (0.5 + 0.5 * rnd(i + 5)) * s, X = nx + Math.cos(a) * d, Y = ny + Math.sin(a) * d * 0.8 + q * q * 130 * U; stamp(x, GLOW, X, Y, z * 8, z * 8, v); x.globalAlpha = v; x.fillStyle = "#fff0cd"; x.beginPath(); x.arc(X, Y, z, 0, TAU); x.fill(); x.globalAlpha = 1; }
    }
    if (P.glide != null) {
      const [ox, oy] = at(393, 700), way = (e) => { const p = seg(e, 0.2, 5.8); return [ox + (p - 0.5) * 860 * U, oy + ((p - 0.5) ** 2 * 520 - 400 + Math.sin(e * 2) * 8) * U, Math.sin(p * Math.PI) ** 0.5 * s]; }, [X, Y, v] = way(P.glide);
      for (let i = 1; i < 14; i++) { const [a, b, c] = way(P.glide - i * 0.08); stamp(x, GLOW, a, b, 22 * U, 22 * U, c * (0.7 - i * 0.05)); } star(X, Y, 16 * U, v);
    }
  }
  // (Gives back where any point of its drawing falls on the canvas.)
  function sleeper(x, X, Y, tall, t, hot, P, melt) {   // (only lines, like the wheel and the cards; melt: fades the body away below)
    const s = tall / 615, cyc = (t / BREATH) % 1, breath = cyc < 0.42 ? ease(cyc / 0.42) : 1 - ease((cyc - 0.42) / 0.58);
    const u = (t / IDLE) % 1, free = 1 - P.busy, ears = [(twitch(u, 0.05) + twitch(u, 0.74, 4)) * free + P.earL, (twitch(u, 0.1, 2) + twitch(u, 0.82, 4)) * free - P.earR], sniff = (twitch(u, 0.3) + twitch(u, 0.9)) * 9 * free;
    // the head sinks and leans about the bottom of the neck, while the shoulders stay
    const tc = Math.cos(P.tilt), ts = Math.sin(P.tilt), head = (a, b) => [393 + (a - 393) * tc - (b - 900) * ts, 900 + (a - 393) * ts + (b - 900) * tc + P.nod];
    const ear = (px, py) => { const left = px < 393, w = clamp((548 - py) / 90) * clamp((left ? 275 - px : px - 512) / 70), a = (left ? -1 : 1) * ears[left ? 0 : 1] * 0.2 * w + (left ? 1 : -1) * (1 - breath) * 0.035 * w + (left ? 1 : -1) * hot * 0.16 * w, ox = left ? 222 : 564, oy = 505, c = Math.cos(a), n = Math.sin(a); return head(ox + (px - ox) * c - (py - oy) * n, oy + (px - ox) * n + (py - oy) * c); };
    const line = (i, move) => { const p = BEAR[i]; x.beginPath(); for (let k = 0; k < p.length; k += 2) x.lineTo(...move(p[k], p[k + 1])); };
    x.save(); x.translate(X, Y); x.rotate((breath - 0.5) * 0.035); x.translate(0, tall / 2); x.scale(s * (1 + breath * 0.022), s * (1 + breath * 0.045)); x.translate(-393, -991); const M = x.getTransform();
    x.lineCap = x.lineJoin = "round"; x.strokeStyle = BEAR_GILT; x.lineWidth = homeLine(tall * 0.85, true) / s; bearBody(x, ear); x.stroke(); x.lineWidth = homeLine(tall * 0.85) / s; for (const i of [0, 1]) { line(i, ear); x.stroke(); }
    // the eyebrows: up, or in and down to a frown
    for (const [i, up, d, mid] of [[2, P.browL, 1, 292], [3, P.browR, -1, 494]]) { line(i, (a, b) => head(a + d * P.frown * 14, b - up * 30 + P.frown * 20 * clamp(0.5 + d * (a - mid) / 62))); x.stroke(); }
    // The eyes are the two short lines at the top of the muzzle. Shut, each is that one line; open (sleepily now and then, and while it is touched), a small star, like the ones it dreams with.
    const blink = 1 - Math.max(0, 1 - Math.abs(u - 0.51) / 0.012), wide = Math.max(ease((u - 0.4) / 0.07) * (1 - ease((u - 0.61) / 0.07)) * blink * free, ease(hot * 1.3)), drop = breath * -4, soft = (a, b) => [a, b + drop * clamp((b - 580) / 160)];
    for (const [ox, oy, mx, my, ix, iy, d] of [[294, 614, 318, 625, 341, 624, -1], [497, 613, 474, 623, 458, 636, 1]]) {
      const [OX, OY] = soft(ox, oy), [MX, MY] = soft(mx, my), [IX, IY] = soft(ix, iy), cx = 393 + d * 84, cy = 615, open = d > 0 ? Math.max(wide, P.eye) : wide; x.fillStyle = BEAR_GILT;
      // the line draws in to a point, and the star grows there
      const go = (X, Y) => head(X + (cx - X) * open, Y + (cy - Y) * open); if (open < 0.98) { x.globalAlpha = Math.min(1, (1 - open) * 3); x.beginPath(); x.moveTo(...go(OX, OY - P.squeeze * 5)); x.quadraticCurveTo(...go(MX, MY + P.squeeze * 15), ...go(IX, IY - P.squeeze * 3)); x.stroke(); x.globalAlpha = 1; }
      if (open > 0.02) { const flare = open * (1 + hot * (0.45 + 0.12 * Math.sin(t / 160 + d))); const [A, B] = head(cx + P.look * 13, cy); stamp(x, GLOW, A, B, 90 * flare, 90 * flare, open * 0.7 + hot * 0.3); starAt(x, A, B, 30 * flare, 8 * flare); }
    }
    // muzzle and mouth move as one, so their lines stay joined
    melt();   // (before them, so they stay whole)
    const lip = (a, b, j) => { const [A, B] = soft(a, b), J = P.jaw * 74; return head(A + (j ? Math.sign(A - 393) * Math.sin(j * Math.PI) * J * 0.3 : 0), B + J * j); };
    for (const i of [4, 5, 6, 8]) { const p = BEAR[i]; x.beginPath(); for (let k = i === 4 || i === 5 ? 6 : 0; k < p.length; k += 2) x.lineTo(...lip(p[k], p[k + 1], (i === 4 && JAW[k / 2 - 13]) || 0)); x.stroke(); }
    line(10, (a, b) => head(a + sniff * 0.5, b + drop - Math.abs(sniff) - P.nose)); x.stroke();
    x.restore(); return (a, b) => M.transformPoint(new DOMPoint(...head(a, b)));
  }
  // What it dreams of: the drawings of the dream symbols (js/dream-pics.js), in a new order at every visit; the most crowded are left out, as they're small here.
  const DREAM_PICS = [...new Set(DREAM_DRAWINGS.values())].filter((D) => D.stars.length > 4 && D.stars.length <= 26);
  for (let i = DREAM_PICS.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [DREAM_PICS[i], DREAM_PICS[j]] = [DREAM_PICS[j], DREAM_PICS[i]]; }
  // One of them coming and going. here: 0 not yet, 1 all there (loose stars gather into their places, then the lines grow between them); gone: 0 to 1 (the lines thin out and the stars come loose, float up and go out).
  function dreamPic(x, D, at, here, gone, k, line, size, glow, flick, T, show = 1) {
    const few = Math.min(1, Math.sqrt(11 / D.stars.length)), f = (here - 0.3) / 0.7, a = (1 - ease(gone * 1.6)) * 0.9 * show, far = (1 - ease(here)) * 0.6, off = gone * gone;
    const spots = D.stars.map(([X, Y], i) => { const b = rnd(i + 40) * TAU, d = far * (0.4 + 0.6 * rnd(i + 50)); return at([X + Math.cos(b) * d + off * 0.5 * (rnd(i + 31) * 2 - 1), Y + Math.sin(b) * d - off * (0.25 + 0.6 * rnd(i + 21))]); });
    if (f > 0 && a > 0) {
      x.lineCap = "round"; x.strokeStyle = "#f0d49a"; x.lineWidth = line * k; x.globalAlpha = a * ease(f * 2); x.beginPath();
      D.joins.forEach(([i, j], n) => { const g = ease(f * 1.6 - n / D.joins.length * 0.6); if (g <= 0) return; const p = spots[i], q = spots[j]; x.moveTo(...p); x.lineTo(p[0] + (q[0] - p[0]) * g, p[1] + (q[1] - p[1]) * g); });
      x.stroke(); x.globalAlpha = 1;
    }
    spots.forEach(([X, Y], i) => {
      const lit = ease(here * 2.4 - rnd(i + 4) * 1.2) * (1 - ease(gone * 1.4 - rnd(i + 9) * 0.4)) * show; if (lit <= 0.01) return;
      const z = (size + rnd(i + 3) * 0.4) * k * few;   // (many stars are drawn smaller, so the picture stays clear)
      stamp(x, GLOW, X, Y, z * glow, z * glow, lit); x.globalAlpha = lit; x.fillStyle = "#fff0cd"; x.beginPath(); x.arc(X, Y, z, 0, TAU); x.fill(); x.globalAlpha = 1;
      if (!LITE || i % 2) spark(x, X, Y, z * (flick + Math.sin(T * 2.4 + i * 2)), 0.78 * lit);
    });
  }
  // A dream that never ends: one picture comes, stays a while and goes, then a different one. X0, Y0, V: where it hangs and how big; brow: the height its thoughts rise from.
  function dreamer() {
    const LONG = 5000; let T = 2000;
    const dot = (x, X, Y, z, a, glow) => { stamp(x, GLOW, X, Y, z * glow, z * glow, a); x.globalAlpha = clamp(a); x.fillStyle = "#fff0cd"; x.beginPath(); x.arc(X, Y, z, 0, TAU); x.fill(); x.globalAlpha = 1; };
    return (x, X0, Y0, V, brow, k, dt, hot) => {
      T += dt * (1 + hot * 2.2);
      // its thoughts: dots that never stop rising from its forehead into the picture
      const end = Y0 + V * 0.95; stamp(x, GLOW, X0, brow, V * 1.3, V * 0.86, 0.55 + hot * 0.3);
      for (let i = 0; i < 13; i++) { const e = (T / 3000 + i / 13) % 1; dot(x, X0 + Math.sin(e * 5.2 - T / 900) * V * 0.17 * Math.sin(e * Math.PI) + (rnd(i + 61) * 2 - 1) * V * (0.12 + 0.3 * e ** 1.8), brow + (end - brow) * e, (0.55 + rnd(i + 17) ** 2 * 0.95) * k, Math.min(1, e * 7) * Math.min(1, (1 - e) * 4), 7); }
      // the picture, swaying a little as if it hung in the air
      const all = T / LONG, n = Math.floor(all), u = all - n, yaw = Math.sin(T / 1700) * 0.55, wide = Math.cos(yaw), deep = Math.sin(yaw) * 0.12, roll = 0.07 * Math.sin(T / 2300);
      const at = ([X, Y]) => [X0 + (X * wide - Y * roll) * V, Y0 + (Y + X * (roll + deep)) * V];
      stamp(x, GLOW, X0, Y0, V * 3, V * 3, 0.4 + hot * 0.2);
      dreamPic(x, DREAM_PICS[n % DREAM_PICS.length], at, clamp(u / 0.26), clamp((u - 0.76) / 0.22), k, 1.2, 1.05, 6, 2.6, T / 1000);
    };
  }
  // Many dreams at once, and all of them the bear's: each begins as a few stars in its forehead, rises out of its head growing into a picture,
  // floats away to one side (left and right by turns), slower and slower, and comes apart into stars. A thread of stars ties it to the bear while it is young.
  // Nothing is remembered from one moment to the next: the clock T alone says which dreams there are and where.
  function manyDreams() {
    const LIFE = 17, EVERY = 3.4, LOOKS = new Map([[DREAM_DRAWINGS.get("bird"), 1], [DREAM_DRAWINGS.get("fish"), -1]]);   // (seconds a dream lasts, and from one to the next; which way the bird and the fish face as they are drawn)
    let T = LIFE;
    const star = (x, X, Y, z, a, glow) => { stamp(x, GLOW, X, Y, z * glow, z * glow, a); x.globalAlpha = clamp(a); x.fillStyle = "#fff0cd"; x.beginPath(); x.arc(X, Y, z, 0, TAU); x.fill(); x.globalAlpha = 1; };
    // cx, cy: the middle of the drawing; m0: the button's size; reach: how far to each side the sky goes; show: 0 gone, 1 all there; brow: where dreams leave the bear
    return (x, cx, cy, m0, reach, V, brow, k, dt, hot, show) => {
      T += Math.min(0.1, dt / 1000) * (1 + hot * 0.8); if (den) V = den.V;
      const A = Math.max(20, reach - V * 1.1), up = den ? den.up : m0 * -0.33, from = brow - cy, low = from + m0 * (den ? 0.14 : 0.3), born = (T / EVERY) % 1;
      stamp(x, GLOW, cx, brow, V * 2.4, V * 1.6, (0.3 + 0.35 * (1 - ease(born * 1.6))) * show);   // (its forehead lights up as a dream begins)
      for (let n = Math.floor(T / EVERY), j = Math.max(0, n - Math.ceil(LIFE / EVERY)); j <= n; j++) {
        const u = (T - j * EVERY) / LIFE; if (u >= 1) continue;
        const side = j % 2 ? 1 : -1, place = (j >> 1) % 3, gone = clamp((u - 0.66) / 0.34), here = clamp((u - 0.04) / 0.32), D = DREAM_PICS[j % DREAM_PICS.length];
        // its way: straight up out of the head, over the ear, and out to its side. Those of one side go to different heights, one after another
        const ex = side * A * (0.92 + 0.08 * rnd(j + 300)), ey = up + (low - up) * [0.15, 0.95, 0.55][place], high = up - (from - up) * 0.5;
        const way = (e) => { const a = (1 - e) ** 3, b = 3 * e * (1 - e), c = e ** 3; return [cx + ex * (b * e + c) * show, cy + (from * a + high * b + ey * c) * show]; };
        const far = u * 0.3 + (1 - (1 - u) ** 2) * 0.7, sway = ease(u * 2), P = way(far), X0 = P[0] + Math.sin(T * 0.5 + j * 2) * V * 0.12 * sway, Y0 = P[1] + Math.sin(T * 0.8 + j) * V * 0.1 * sway;
        // the thread
        const tie = ease(u * 8) * (1 - ease(u / 0.5)); if (tie > 0.01) for (let i = 0; i < 8; i++) { const e = (T / 4 + i / 8 + j * 0.3) % 1, [X, Y] = way(far * e); star(x, X + Math.sin(e * 6 - T + j) * V * 0.1 * Math.sin(e * Math.PI), Y, (0.5 + 0.5 * rnd(i + 17)) * k, Math.sin(e * Math.PI) * 0.8 * tie * show, 7); }
        const v = V * show * (0.2 + 0.8 * ease((u - 0.03) / 0.48)) * (1 + 0.15 * gone), yaw = Math.sin(T * 0.45 + j * 1.9) * 0.4, look = LOOKS.get(D), wide = Math.cos(yaw) * (look ? look * side : 1), roll = 0.09 * Math.sin(T * 0.38 + j);
        const at = ([a, b]) => [X0 + (a * wide - b * roll) * v, Y0 + (b + a * roll) * v];
        stamp(x, GLOW, X0, Y0, v * 3.2, v * 3.2, 0.35 * ease(here) * (1 - ease(gone)) * show);
        dreamPic(x, D, at, here, gone, k, 1.1, 0.85, 6, 2.3, T, show);
      }
    };
  }
  // Dream Roarnle: the bear asleep on nothing at all. Below its chin it melts into gold dust.
  function dreamBear() {
    const dream = dreamer(), many = manyDreams(), sheet = document.createElement("canvas"), g = sheet.getContext("2d"), GRAINS = LITE ? 60 : 90;
    return (x, w, h, t, dt, hot) => {
      const cx = w / 2, R = Math.min(w, h) * 0.475 / 0.9, cy = h / 2 - R * 0.2, k = Math.sqrt(R / 57), tall = R * 1.2, Y = cy + R * 0.45 - R * 0.06 * ease(hot) + Math.sin(t / 1900) * R * 0.02;
      const at = (p) => Y + tall / 2 + (p - 991) * tall / 615, top = at(735), end = at(905);   // (at: where a height in the bear's own drawing falls here)
      const show = ROAM[2] > 0 ? clamp(ROAM[3] * 2 - 1) : 0, alone = 1 - clamp(ROAM[3] * 2); if (show > 0) many(x, cx, h / 2, h, ROAM[4], R * 0.26, at(500), k, dt, hot, show);
      // the bear is drawn aside first, so its lower edge can be faded out (the sheet only ever grows, so touching the button doesn't remake it)
      const r = x.getTransform().a, side = w * 0.1, W = Math.ceil((w + side * 2) * r), H = Math.ceil((h + side) * r); if (sheet.width < W || sheet.height < H) { sheet.width = Math.ceil(W * 1.08); sheet.height = Math.ceil(H * 1.08); }
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "source-over"; g.clearRect(0, 0, sheet.width, sheet.height); g.setTransform(r, 0, 0, r, side * r, 0);
      const f = g.createLinearGradient(0, top, 0, end); f.addColorStop(0, "rgba(0,0,0,0)"); f.addColorStop(0.55, "rgba(0,0,0,.45)"); f.addColorStop(1, "#000");
      const P = habit(t, hot), on = sleeper(g, cx, Y, tall, t, hot, P, () => { g.save(); g.setTransform(r, 0, 0, r, side * r, 0); g.globalCompositeOperation = "destination-out"; g.fillStyle = f; g.fillRect(-w, top, w * 3, h * 2); g.restore(); });
      x.drawImage(sheet, 0, 0, W, H, -side, 0, W / r, H / r);
      // the dust, sinking and thinning (on a computer it falls through the words, right down to where the last row ends)
      for (let i = 0; i < GRAINS; i++) {
        const p = (t / (5200 + rnd(i) * 4200) * (den ? 0.6 : 1) + rnd(i + 30)) % 1, off = rnd(i + 60) * 2 - 1, X = cx + off * (den ? R * 0.6 + (den.half - R * 0.6) * p : R * (0.62 + 0.2 * p)) + Math.sin(t / 1300 + i) * R * 0.03, Z = at(745 - off * off * 20 + (1 - Math.abs(off)) * 110) + p * (den ? den.end - at(860) : R * 0.42), a = Math.sin(Math.min(1, p * 5) * Math.PI / 2) * (1 - p) ** (den ? 0.8 : 1.3) * (0.4 + 0.6 * rnd(i + 90)), z = (0.4 + rnd(i + 120) ** 3 * 1.1) * k;
        stamp(x, GLOW, X, Z, z * 7, z * 7, a * 0.7); x.fillStyle = `rgba(250,226,172,${a})`; x.beginPath(); x.arc(X, Z, z, 0, TAU); x.fill();
      }
      // its breath, a little mist each time it breathes out (drawn last, or the fading edge would take it away)
      const out = ((t / BREATH) % 1 - 0.45) / 0.55, q = tall / 615; if (out > 0) for (const d of [-1, 1]) for (let i = 0; i < 3; i++) stamp(x, GLOW, cx + (d * (30 + out * (90 + i * 34)) + Math.sin(P.tilt) * 128) * q, at(772 + P.nod + out * (46 + i * 10)), (60 + out * 110) * q, (50 + out * 80) * q, Math.sin(out * Math.PI) * 0.75);
      if (P.busy) habitStar(x, P, (a, b) => { const o = on(a, b); return [o.x / r - side, o.y / r]; }, q, k);
      if (alone > 0) dream(x, cx, cy - R * 0.6, R * 0.31 * alone, at(500), k, dt, hot);
    };
  }

  // ── The colours that go with the card of the day (the other pages' skies, and the star passage) ──
  const WORLDS = {
    rest: { heart: "#ffdcae", mid: "#8d6fb4", rim: "#3f4b8c", knot: "#c58ab0" },
    cups: { heart: "#f2fbff", mid: "#46b4c4", rim: "#1f5fa0", knot: "#a6f0ea" },
    wands: { heart: "#fff0c0", mid: "#ff8a3c", rim: "#a8262c", knot: "#ffd27a" },
    swords: { heart: "#ffffff", mid: "#9dbcf2", rim: "#4559a8", knot: "#e2ecff" },
    pentacles: { heart: "#ffe9a8", mid: "#c9a94a", rim: "#3f7a58", knot: "#f0dc8c" },
    major: { heart: "#fff3cf", mid: "#e0a860", rim: "#7a4fd0", knot: "#ff9ec4" },
  };
  const worldOf = (pick) => (pick ? { Cups: "cups", Wands: "wands", Swords: "swords", Pentacles: "pentacles" }[suitOf(pick.card)] || "major" : "rest");
  const rgb01 = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16) / 255);
  let hue = null, hueAt = -1e9;
  const world = () => {   // (looked at again now and then; a card just turned gives its colours once its name is up)
    const t = performance.now(); if (!hue || t - hueAt > 400) { hueAt = t; if (!hue || !todaysCard() || $("cotd").classList.contains("named")) hue = worldOf(todaysCard()); }
    return WORLDS[hue];
  };

  // ── The three skies, one picture worked out by the graphics chip ──
  const FS = `precision highp float;
    uniform vec2 size, one, two, three; uniform float fine, t, stacked, unit, lean1, lean3, raise, big, glow1, glow2, lay; uniform vec2 flash1, flash2; uniform sampler2D pic; float takes = 0.;   // one, two, three: where each part starts, and how long it is
    float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
    float noise(vec2 p) { vec2 i = floor(p), u = fract(p); u = u * u * (3. - 2. * u); return mix(mix(hash(i), hash(i + vec2(1., 0.)), u.x), mix(hash(i + vec2(0., 1.)), hash(i + vec2(1.)), u.x), u.y); }
    mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }
    float fbm(vec2 p) { float v = 0., a = .5; for (int i = 0; i < 5; i++) { v += a * noise(p); p = rot(.6) * p * 2.03 + 7.1; a *= .5; } return v; }
    vec3 ember(vec2 p, float h) {   // smoke lit from below by embers
      vec2 a = vec2(p.x * 2.4, p.y * 1.5 + t * .035); vec2 w = vec2(fbm(a), fbm(a + 5.2));
      float s = fbm(a * 1.2 + w * 2.6), torn = smoothstep(.32, .8, s), low = smoothstep(.1, 1.05, h);
      vec3 c = mix(vec3(.055, .028, .05), vec3(.15, .042, .04), low);
      c += mix(vec3(.34, .055, .075), vec3(.8, .34, .1), low * low * (.35 + w.y)) * torn * (.2 + .55 * low);
      return c + vec3(.9, .42, .13) * exp(-(1. - h) * 6.) * .2 * (.5 + w.x);
    }
    vec3 storm(vec2 p, float h) {   // cold dark blue clouds drifting slowly by, lit from inside by the lightning (its strokes are drawn over them: strikes, below)
      vec2 a = rot(.5) * p * 2.3 + vec2(12.4 + t * .014, 57.); vec2 w = vec2(fbm(a), fbm(a + 5.2)); float s = fbm(a * 1.25 + w * 2.3), deep = smoothstep(.33, .66, s), lip = smoothstep(.40, .52, s) * smoothstep(.70, .53, s) * smoothstep(.3, .65, w.y);
      vec3 c = mix(vec3(.008, .016, .036), vec3(.05, .125, .265), deep) + vec3(.13, .25, .42) * lip * .7;
      takes = (.07 + 1.0 * deep * deep + 1.3 * lip) * mix(.8, 1., h);   // (how much of the lightning's light each bit of cloud takes)
      return c * mix(.8, 1., h);
    }
    vec3 aurora(vec2 p, float h) {   // northern lights over dark hills of cloud
      vec3 c = mix(vec3(.02, .045, .075), vec3(.035, .06, .1), h);
      for (int i = 0; i < 3; i++) {
        float f = float(i), line = -.02 + f * .17 + (fbm(vec2(p.x * 1.5 + f * 7.3, t * .03 + f)) - .5) * .75, up = line - p.y;
        float ray = .3 + .9 * fbm(vec2(p.x * 13. + f * 9. + sin(p.y * 2. + t * .1) * .5, t * .07 + f * 3.));
        float lit = smoothstep(-.045, .02, up) * exp(-max(up, 0.) * (3.4 - f * .5)) * ray;
        c += mix(vec3(.16, .62, .56), vec3(.14, .34, .66), smoothstep(.0, .42, up)) * lit * (.52 - f * .1);
      }
      float m = fbm(vec2(p.x * 1.8 - t * .02, p.y * 4.)); return c + vec3(.24, .34, .48) * m * smoothstep(.62, 1.1, h) * .6;
    }
    vec2 inside(vec2 px, vec2 part) { return (stacked > .5 ? vec2(px.x - size.x * .5, px.y - part.x - part.y * .5) : vec2(px.x - part.x - part.y * .5, px.y - size.y * .5)) / unit; }
    float high(vec2 px, vec2 part) { return stacked > .5 ? (px.y - part.x) / part.y : px.y / size.y; }
    void main() {
      vec2 px = vec2(gl_FragCoord.x, size.y * fine - gl_FragCoord.y) / fine; float l = stacked > .5 ? px.y : px.x;
      // Two steps: the skies are worked out now and then and kept (with what each bit of cloud takes of the light);
      // this one lays the lightning's light over them. It costs next to nothing, so it runs on every frame of a flash.
      if (lay > .5) {
        vec4 k = texture2D(pic, gl_FragCoord.xy / (size * fine)); vec3 b = k.rgb; vec2 p = inside(px, one), e = p - flash1, g = p - flash2;
        vec3 light = (vec3(.30, .56, 1.) * glow1 * exp(-dot(e, e) * 11.) + vec3(.40, .64, .98) * glow2 * exp(-dot(g, g) * 11.)) * k.a * 2.4;
        if (glow1 + glow2 > 0.) { b = b / (1. - max(b.r, max(b.g, b.b)) * .55) + light; b *= 1. / (1. + max(b.r, max(b.g, b.b)) * .55); }
        gl_FragColor = vec4(b, 1.); return;
      }
      // Each join is half one sky and half the other exactly on the line, and the change is as wide on both sides of it.
      // (mixed as light, not as paint, so the join is never darker than its two skies; lean1, lean3 and raise are
      // measured, so the colours are seen to change right on the thirds, though red glows stronger than blue)
      float torn = (fbm(px / unit * 1.8 + vec2(t * .012, -t * .018)) - .48) * mix(.6, 1.1, stacked), melt = two.y * .27;
      float w1 = smoothstep(-1., 1., (two.x - l) / melt + torn - lean1), w3 = smoothstep(-1., 1., (l - two.x - two.y) / melt + torn - lean3);
      vec3 c = vec3(0.);
      if (w1 < 1. && w3 < 1.) { float eh = high(px, two); c = ember(inside(px, two), stacked > .5 ? mix(.42 + .58 * smoothstep(-.1, .7, eh), eh, big) : eh) * .92; c *= c; }
      if (w1 > 0.) { vec3 o = storm(inside(px, one), high(px, one)); c = mix(c, o * o, w1); }
      if (w3 > 0.) { vec3 o = aurora(inside(px, three) + vec2(0., raise), high(px, three)); c = mix(c, o * o, w3); }
      c = sqrt(c); c *= 1. / (1. + max(c.r, max(c.g, c.b)) * .55);
      gl_FragColor = vec4(c + (hash(px) - .5) / 130., takes * w1 / 2.4);
    }`;
  // ── The title: pale bone letters, right on the skies; sunlight swells up inside them and sinks again like a slow golden sea ──
  // (q: from the middle of the name, in letter heights, y down; span: half the name's width; pic holds the letters: sharp, a little soft, and very soft)
  const PAPER = `
    precision highp float; uniform vec2 size, mid; uniform float fine, t, cap, span; uniform sampler2D pic;
    float hash(vec2 p) { p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
    float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * f * (f * (f * 6. - 15.) + 10.); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
    float fbm(vec2 p) { float v = 0., a = .5; for (int i = 0; i < 5; i++) { v += a * noise(p); p = mat2(.8, .6, -.6, .8) * p * 2.03 + 7.1; a *= .5; } return v; }
    void main() {
      vec2 at = vec2(gl_FragCoord.x, size.y * fine - gl_FragCoord.y) / fine, q = (at - mid) / cap; vec3 n = texture2D(pic, at / size).rgb;
      vec3 bone = vec3(.69, .645, .56), deep = vec3(.84, .52, .15), gold = vec3(1., .72, .24), sun = vec3(1., .95, .76);
      // how high the sunlight stands here, from the letters' feet (0) to their tops (1), with small waves on it
      float swell = .5 + .5 * sin(q.x / span * 2.6 - t * .75), lift = swell * swell * swell, high = mix(-.25, 1.28, swell * swell * (3. - 2. * swell)) + .05 * sin(q.x * 2.3 - t * 1.9) + .03 * sin(q.x * 4.1 + t * 1.3);
      float under = high - .5 + q.y, full = smoothstep(-.03, .05, under), line = exp(-pow(under / .085, 2.)) * smoothstep(-.1, .1, high), liquid = fbm(q * vec2(1.4, 2.) + vec2(-t * .4, t * .15));
      vec3 c = mix(bone, mix(deep, gold, clamp(.35 + liquid * 1.1 - under * .15, 0., 1.)), full); c = mix(c, sun, clamp(line + lift * full * .55 * (.5 + liquid), 0., 1.));
      // the air round them warms where the light stands high; the sky behind is a touch deeper, so pale letters read on bright cloud
      float room = smoothstep(0., .3, at.y / cap) * smoothstep(0., .5, (size.y - at.y) / cap); vec3 air = 1. - exp(-gold * (n.b * .34 + n.g * .22) * lift * (.7 + .6 * liquid) * 1.25);
      gl_FragColor = vec4(air * room * (1. - n.r) + c * n.r, max(n.r, n.b * .5 * room * (1. - n.r)));
    }`;
  const bg = el("canvas", "sky three-sky"), titleSky = el("div", "sky title-sky"), paper = el("canvas"), fx = el("canvas", "sky three-stars");
  [bg, titleSky, fx].forEach((n) => n.setAttribute("aria-hidden", "true"));
  titleSky.append(paper); $("sky").after(bg, titleSky, fx); fx.id = "homeStars";
  // a canvas painted by the graphics chip, with one of the two programs above
  const chip = (bg, FS, name) => {
    const gl = bg.getContext("webgl", { alpha: name === "title", antialias: false }); if (!gl) return null;
    let aside, P, spots, built, failed = false, held = null, kept = null;
    const start = () => {
      aside = gl.getExtension("KHR_parallel_shader_compile"); built = false; held = kept = null; spots = {};   // (asked for each time: a chip that comes back has forgotten it)
      P = gl.createProgram();
      for (const [k, s] of [[gl.VERTEX_SHADER, "attribute vec2 p; void main() { gl_Position = vec4(p, 0., 1.); }"], [gl.FRAGMENT_SHADER, FS]]) { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(P, o); }
      gl.bindAttribLocation(P, 0, "p"); gl.linkProgram(P);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    };
    start();
    // phones may take the graphics chip away while the app is in the background: start afresh when it's back
    bg.addEventListener("webglcontextlost", (e) => { e.preventDefault(); built = false; }); bg.addEventListener("webglcontextrestored", start);
    return {
      get failed() { return failed; },
      // True once it can draw. (It's built in the background: asking too early would freeze the page.)
      ready() {
        if (failed || gl.isContextLost()) return false; if (built) return true;
        if (aside && !gl.getProgramParameter(P, aside.COMPLETION_STATUS_KHR)) return false;
        if (!gl.getProgramParameter(P, gl.LINK_STATUS)) { console.error(`Error: home ${name} shader`, gl.getProgramInfoLog(P), ...gl.getAttachedShaders(P).map((o) => gl.getShaderInfoLog(o))); failed = true; return false; }
        gl.useProgram(P); return (built = true);
      },
      // The one picture a program may use; key: what it was made for, so it's made only when that changes (or the chip was lost).
      picture(key, make) {
        if (held === key) return; held = key; const { w, h, data } = make(); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
        [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v));
      },
      // (keep: painted aside, as the picture the next draw may use, not on the page)
      draw(o, keep = false) {
        const w = Math.max(1, Math.round(o.size[0] * o.fine)), h = Math.max(1, Math.round(o.size[1] * o.fine)); if (bg.width !== w || bg.height !== h) { bg.width = w; bg.height = h; }
        if (keep && (!kept || kept.w !== w || kept.h !== h)) {
          if (kept) { gl.deleteTexture(kept.pic); gl.deleteFramebuffer(kept.to); }
          kept = { w, h, pic: gl.createTexture(), to: gl.createFramebuffer() }; gl.bindTexture(gl.TEXTURE_2D, kept.pic); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
          [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v));
          gl.bindFramebuffer(gl.FRAMEBUFFER, kept.to); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, kept.pic, 0);
        }
        if (kept) { gl.bindFramebuffer(gl.FRAMEBUFFER, keep ? kept.to : null); gl.bindTexture(gl.TEXTURE_2D, keep ? null : kept.pic); }
        gl.viewport(0, 0, w, h);
        for (const n in o) { const l = n in spots ? spots[n] : (spots[n] = gl.getUniformLocation(P, n)), v = o[n]; if (l) typeof v === "number" ? gl.uniform1f(l, v) : gl.uniform2fv(l, v); }
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      } };
  };
  const skies = chip(bg, FS, "sky"), press = chip(paper, PAPER, "title");

  // ── Lightning in Astrology's clouds: fine forked strokes that run out, flare twice and are gone, leaving a few sparks; the light they throw on the clouds fades with them ──
  // Two strokes take turns. Each is made once (measured in units, from where it starts), then only drawn.
  const TURNS = [{ every: 5.3, from: 0 }, { every: 7.9, from: 3.1 }].map((o) => ({ ...o, id: -1 }));
  const fork = (seed, x, y, way, long, wide, deep) => {   // a crooked line, split and pushed aside again and again, with thinner ones leaving it
    let P = [[0, 0], [long, 0]], off = long * 0.17, n = seed;
    for (let k = 0; k < 6; k++) { const Q = [P[0]]; for (let i = 1; i < P.length; i++) { const [a, b] = P[i - 1], [c, d] = P[i], l = Math.hypot(c - a, d - b) || 1, o = (rnd(n += 1.7) - 0.5) * 2 * off; Q.push([(a + c) / 2 - (d - b) / l * o, (b + d) / 2 + (c - a) / l * o], P[i]); } P = Q; off *= 0.53; }
    const c = Math.cos(way), s = Math.sin(way); P = P.map(([a, b]) => [x + a * c - b * s, y + a * s + b * c]);
    const all = [{ P, wide, start: 0, seed }];
    if (deep) for (let i = 0, m = deep > 1 ? 4 : 2; i < m; i++) { const u = 0.14 + (i + rnd(seed + i * 3.3) * 0.8) / m * 0.7, at = P[Math.floor(u * 64)]; for (const b of fork(seed + i * 17.9 + 5, at[0], at[1], way + (i % 2 ? 1 : -1) * (0.38 + rnd(seed + i + 0.6) * 0.5), long * (1 - u) * (0.35 + rnd(seed + i * 2.2) * 0.4), wide * 0.5, deep - 1)) all.push({ ...b, start: u + b.start * 0.3 }); }
    return all;
  };
  const strikes = (t, rare = false) => TURNS.map((o, k) => {
    const beat = t / 1000 + o.from, id = Math.floor(beat / o.every), age = rare && id % 2 ? -1 : beat - id * o.every - rnd(id * 3.1 + k) * 1.2;   // (never quite on the beat; rare: every other one is left out)
    if (id !== o.id) {
      const seed = id * 13.7 + k * 57.3, side = (id + k) % 2 ? 1 : -1, way = Math.PI / 2 + side * (rnd(seed) * 0.7 - 0.05), long = 0.42 + rnd(seed + 2) * 0.24;   // (downwards, along the sides, clear of the middle)
      Object.assign(o, { id, side, high: -0.98 + rnd(seed + 4) * 0.75, out: 0.60 + rnd(seed + 6) * 0.3, long, way, lines: fork(seed, 0, 0, way, long, 1, 2) });
    }
    const on = age > 0 && !calm, near = (at, w) => Math.exp(-(((age - at) / w) ** 2));
    return { o, age, run: on ? clamp(age / 0.13) : 0, bright: on ? (age < 0.13 ? 0.55 : Math.max(near(0.15, 0.07), near(0.34, 0.09) * 0.8, 0.5 * clamp(1 - (age - 0.13) / 0.6))) * clamp((0.75 - age) / 0.25) : 0, glow: on ? ease(clamp(age / 0.16)) * (1 - ease(clamp((age - 0.16) / 0.64))) * 1.15 : 0 };
  });
  // Where one starts, in a part of the page (px).
  const strikeAt = (o, b, broad = wide) => { const right = broad && o.side > 0 ? 0.72 : 1; return [b.x + b.w / 2 * (1 + o.side * o.out * right), b.y + b.h / 2 * (1 + o.high)]; };
  // (the light it throws is centred a little way along it; measured in units from the middle of the part)
  const lightAt = (o, b, unit, broad = wide) => { const [X, Y] = strikeAt(o, b, broad), l = o.long * 0.4; return [(X - b.x - b.w / 2) / unit + Math.cos(o.way) * l, (Y - b.y - b.h / 2) / unit + Math.sin(o.way) * l]; };
  function lightning(x, t, b, unit, broad = wide, rare = false) {
    const own = rare ? galaxySky.lit : (c) => c;   // (the Astrology pages' takes a little of the card of the day's colour; this page's doesn't)
    for (const { o, age, run, bright } of strikes(t, rare)) {
      if (age < 0 || age > 2.4 || calm) continue; const [X, Y] = strikeAt(o, b, broad);
      if (bright > 0.01) {
        x.save(); x.globalCompositeOperation = "lighter";
        for (const { P, wide: w, start, seed } of o.lines) {
          const go = clamp((run - start) / Math.max(0.05, 1 - start)), n = Math.floor(go * (P.length - 1)); if (n < 2) continue;
          const [ex, ey] = P[P.length - 1], g = x.createLinearGradient(X + P[0][0] * unit, Y + P[0][1] * unit, X + ex * unit, Y + ey * unit);
          for (let i = 0; i <= 5; i++) g.addColorStop(i / 5, `rgba(255,255,255,${((0.35 + 0.65 * rnd(seed + i * 1.9)) * (i === 5 ? 0.2 : 1)).toFixed(2)})`);   // (dimmer here and there, where cloud drifts in front)
          // (each layer is one long sliver, thinning to a point: a wide faint light, a closer one, and the white-hot thread)
          for (const [thick, rgb, a] of [[15, own("70,130,255"), 0.10], [5, own("130,180,255"), 0.24], [1.25, null, 1]]) {
            const L = [], R = []; for (let i = 0; i <= n; i++) { const [px, py] = P[i], [qx, qy] = P[Math.min(P.length - 1, i + 1)], [rx, ry] = P[Math.max(0, i - 1)], l = Math.hypot(qx - rx, qy - ry) || 1, h = thick * w * (1 - 0.93 * i / (P.length - 1)) * (start ? 1 : Math.min(1, 0.06 + i / 9)) * (thick < 2 ? 0.8 + 0.5 * rnd(seed + i) : 1) / 2, nx = -(qy - ry) / l * h, ny = (qx - rx) / l * h; L.push([X + px * unit + nx, Y + py * unit + ny]); R.push([X + px * unit - nx, Y + py * unit - ny]); }
            x.beginPath(); x.moveTo(...L[0]); for (const q of L) x.lineTo(...q); for (const q of R.reverse()) x.lineTo(...q); x.closePath();
            x.globalAlpha = Math.min(1, bright * a * (0.5 + 0.5 * w)); x.fillStyle = rgb ? `rgb(${rgb})` : g; x.fill();
          }
        }
        x.restore();
      }
      // sparks it leaves behind, sinking and going out
      const s = age - 0.2; if (s > 0) for (let i = 0; i < 12; i++) { const { P } = o.lines[i % 3 ? 0 : i % o.lines.length], [px, py] = P[Math.floor(rnd(o.id * 5 + i) * (P.length - 1))], life = 0.5 + rnd(i + o.id) * 0.6, a = clamp(1 - s / life); if (a) { const z = 0.7 + rnd(i * 3 + 1) * 0.9; stamp(x, GLOW, X + px * unit + (rnd(i + 0.3) - 0.5) * 26 * s, Y + py * unit + s * (5 + 12 * rnd(i + 0.7)), z * 9, z * 9, a * 0.9); } }
    }
    x.globalAlpha = 1;
  }

  galaxySky.bolts = { strikes, lightAt, lightning };   // (the Astrology pages have the same storm: js/galaxy-sky.js)

  // ── Lights over them: embers, stars ──
  const EMBER = puff("255,150,70");
  function lights(x, t, C, w, h) {
    const s = t / 1000, point = (X, Y, z, a, rgb, img, glow) => { stamp(x, img, X, Y, z * glow, z * glow, a); x.fillStyle = `rgba(${rgb},${a.toFixed(3)})`; x.beginPath(); x.arc(X, Y, z * 0.7, 0, TAU); x.fill(); };
    x.clearRect(0, 0, w, h);
    x.save();
    C.forEach((c, k) => {
      if (c.x > w || c.x + c.w < 0 || c.y > h || c.y + c.h < 0) return; const area = c.w * c.h;
      if (k === 0) { for (let i = 0; i < area / 9000; i++) { const p = (s * (0.02 + rnd(i) * 0.03) + rnd(i + 3)) % 1; point(c.x + rnd(i + 9) * c.w + Math.sin(p * 8 + i) * 14, c.y + c.h * (1.02 - p * 0.95), 0.6 + rnd(i + 5) ** 3 * 1.6, Math.max(0, Math.sin(p * Math.PI) * (0.6 + 0.4 * Math.sin(s * 3 + i))), "255,214,150", EMBER, 11); } return; }
      const [n, high, a0] = k === 1 ? [area / 1700, 1, 1] : [area / 6500, 0.75, 0.75];
      for (let i = 0; i < n; i++) {
        const z = 0.4 + rnd(i + 0.2) ** 6 * 1.3, a = a0 * (0.4 + 0.6 * rnd(i + 0.9)) * (0.65 + 0.35 * Math.sin(s * (0.6 + rnd(i) * 1.4) + i));
        if (k !== 1) { point(c.x + rnd(i + k * 500) * c.w, c.y + rnd(i + k * 500 + 0.4) ** 1.2 * c.h * high, z, a, "255,250,235", GLOW, 7); continue; }
        point(c.x + ((rnd(i + k * 500) + s * 0.0035) % 1) * c.w, c.y + rnd(i + k * 500 + 0.4) ** 1.2 * c.h * high, z, a, "255,250,235", GLOW, 7);   // (Astrology's drift slowly by)
      }
      if (k === 1) lightning(x, t, c, stormUnit());
    });
    x.restore();
  }

  // ── What stands on the page ──
  const doors = $("doors"), deck = $("floatDeck"), label = $("cotd"), buttons = ["tarotBtn", "skyBtn", "dreamsBtn"].map($);
  const NAMES = ["Tarot", "Astrology", "Dream Roarnle"], SCENES = [tarotStar, skyScene(), dreamBear()];
  const SLOT = [1, 0, 2], ORDER = [1, 0, 2];   // (Tarot, Astrology, Dream Roarnle: which place each stands in; and who stands in each place)
  const make = (tag, cls, text = "", to = doors) => { const n = el(tag, cls, text); to.append(n); return n; };
  const ways = buttons.map((b, k) => {
    // (placed by a box round it: the button's own transform is for the page it opens and closes into, js/core.js)
    const box = el("div", `way way-${k}`), canvas = el("canvas"), name = el("span", "way-name", NAMES[k]), note = el("small", "way-note"); b.replaceWith(box); box.append(b);
    b.append(el("i"), canvas, name, note); canvas.setAttribute("aria-hidden", "true"); return { box, b, canvas, name, note, x: canvas.getContext("2d") };
  });
  const mini = make("div", "mini", "", ways[0].b); mini.setAttribute("aria-hidden", "true");
  // The six planets: each its name, and where it is now. They circle the big wheel, the way in to Astrology, all at one slow pace, so they never meet.
  const PLANETS = ["Sun", "Moon", "Mercury", "Venus", "Mars", "Jupiter"], ROUND = 240, WHEEL = 0.475, wheelScene = skyScene();   // (seconds to go once round; the wheel's radius in the box it is drawn in)
  const planets = make("div", "planets"), orbiting = PLANETS.map((name) => { const n = make("div", "planet", "", planets); n.append(el("b", "", name), el("small")); return n; });
  const wheel = make("button", "wheel", "", planets), wheelC = make("canvas", "", "", wheel); wheel.setAttribute("aria-label", "Open Astrology");
  const day = make("div", "chart-day"), daySun = (day.append(el("b", "part-word", "Chart"), el("small", "part-say")), day.lastChild);
  const openTarot = make("button", "star-btn", "Open Tarot"), openSky = make("button", "star-btn open-sky", "Open Astrology");
  const box = make("div", "dreambox"), night = make("b", "part-word", "Dream", box), nightDate = make("small", "", "", box), text = make("textarea", "", "", box), row = make("div", "dream-row", "", box), save = make("button", "star-btn", "Save dream", row), openDream = make("button", "star-btn", "Open Dream Roarnle", row);
  nightDate.hidden = true;
  text.placeholder = "What did you dream?"; text.setAttribute("aria-label", "What did you dream?");
  // On a computer one thin line lies under the words. ghost: an unseen copy of the box with no height, which tells how tall the words are
  const ghost = make("textarea", "ghost", "", box), wordLine = make("div", "word-line", "", box); ghost.tabIndex = -1; ghost.readOnly = true; ghost.setAttribute("aria-hidden", "true"); wordLine.setAttribute("aria-hidden", "true");
  const sinkLine = () => {
    if (!wide) return; ghost.value = text.value; const rows = parseFloat(box.style.getPropertyValue("--rows")) || 32, tall = clamp(ghost.scrollHeight, 32, rows);
    wordLine.style.transform = `translateY(${text.offsetTop + tall + 4}px) scaleX(${text.value.trim() ? 1 : 0.62})`;
  };
  const ask = make("button", "ask", "What did you dream?"), back = dressBack(make("button")), rail = make("div", "rail"), bead = make("div", "bead"), safe = make("div", "safe-probe"); back.classList.add("back-all");

  // ── Where everything goes ──
  let W = 0, H = 0, HEAD = 76, FOOT = 0, wide = false, boxes = null, dirty = true, glide = null, labelH = 0, labelW = 0, wheelR = 100, heart = [0, 0];
  const V = { big: 0, which: 1 };   // big: 0 all three, 1 one part fills the screen; which: the part in front (it passes through halves as it glides)
  const lerp = (a, b, p) => a + (b - a) * p, near = (k) => clamp(1 - Math.abs(V.which - SLOT[k]) * 1.7);
  const put = (n, x, y, sc = 1, a = 1, touch = a > 0.6) => {
    n.style.transform = `translate(${x.toFixed(2)}px,${y.toFixed(2)}px) translate(-50%,-50%)${sc === 1 ? "" : ` scale(${sc.toFixed(4)})`}`;
    n.style.opacity = a > 0.998 ? "" : a.toFixed(3); n.style.visibility = a < 0.01 ? "hidden" : ""; n.style.pointerEvents = touch ? "" : "none";
  };
  // The deck is put by the middle of its lifted card, and grows and shrinks round it.
  const deckAt = { ch: 0, mid: 0, w: 0 };
  const sizeDeck = (ch, w) => {
    ch = Math.round(ch); w = Math.round(w); if (deckAt.ch === ch && deckAt.w === w) return;
    Object.assign(deckAt, { ch, w, mid: ch * 1.18 + 14 - 8 - ch / 2 - (0.06 * ch + 6) }); deck.style.setProperty("--ch", `${ch}px`); deck.style.width = `${w}px`; deck.style.transformOrigin = `50% ${deckAt.mid}px`; placeCotdWords();
  };
  const putDeck = (x, y, sc, a, touch) => { deck.style.transform = `translate(${(x - deckAt.w / 2).toFixed(2)}px,${(y - deckAt.mid).toFixed(2)}px)${sc === 1 ? "" : ` scale(${sc.toFixed(4)})`}`; deck.style.visibility = a ? "" : "hidden"; deck.style.pointerEvents = touch ? "" : "none"; };
  const putWay = (k, x, y, m, fs) => { const { box: b } = ways[k]; b.style.setProperty("--m", `${m.toFixed(2)}px`); b.style.setProperty("--fs", `${fs.toFixed(3)}rem`); b.style.transform = `translate(${x.toFixed(2)}px,${(y - m / 2).toFixed(2)}px) translateX(-50%)`; ways[k].m = m; ways[k].at = [x, y]; };
  // The wheel: its middle, its radius, and how big the names round it are written.
  let written = 12, turn = 0, spans = PLANETS.map(() => [3, 1.4]);   // (spans: half of each name's width and height, for each px of writing: measured once, never while something moves)
  const ring = (x, y, R, pt) => { put(planets, x, y, 1, 1, false); planets.style.setProperty("--pt", `${pt.toFixed(2)}px`); written = pt; wheelR = R; wheel.style.setProperty("--wr", `${R.toFixed(1)}px`); heart = [x, y]; };
  const gauge = () => { planets.style.setProperty("--pt", `${written.toFixed(2)}px`); spans = orbiting.map((n) => [n.offsetWidth / 2 / written, n.offsetHeight / 2 / written]); };
  // On a phone with all three parts showing, the names stand still close against the wheel, three to each side, so the wheel can be big. Opened, they circle it.
  const turnPlanets = (dt) => {
    if (!calm && (wide || V.big === 1)) turn = (turn + dt / 1000 / ROUND * TAU) % TAU;
    const at = PLANETS.map((_, i) => -Math.PI / 2 + i / 6 * TAU - turn), half = spans.map(([a, b]) => [a * written, b * written]), side = wide ? 0 : 1 - V.big, stands = [];
    if (side) { const by = at.map((_, i) => i).sort((a, b) => Math.cos(at[a]) - Math.cos(at[b])); [by.slice(0, 3), by.slice(3)].forEach((three, right) => three.sort((a, b) => Math.sin(at[a]) - Math.sin(at[b])).forEach((i, row) => { const y = (row - 1) * Math.max(46, wheelR * 0.68), edge = wheelR + 10, x = Math.sqrt(Math.max(0, edge ** 2 - Math.max(0, Math.abs(y) - half[i][1]) ** 2)); stands[i] = [(right ? 1 : -1) * Math.min(x + half[i][0], W / 2 - 8 - half[i][0]), y]; })); }
    orbiting.forEach((n, i) => {
      let X = Math.cos(at[i]) * (wheelR + 10 + half[i][0]), Y = Math.sin(at[i]) * (wheelR + 10 + half[i][1]); if (side) { X = lerp(X, stands[i][0], side); Y = lerp(Y, stands[i][1], side); }
      n.style.transform = `translate(${X.toFixed(2)}px,${Y.toFixed(2)}px) translate(-50%,-50%)`;
    });
  };

  // ── The keyword cards ──
  // Once the card of the day is turned, each of its keywords flies round it on a small card of its own: a star, and the word under it.
  // Places are measured from the middle of the card of the day, in its own heights, so they grow and move with it. (field: where they may fly, in px)
  const flock = make("div", "key-cards"); flock.setAttribute("aria-hidden", "true");
  const KEY_W = 78, KEY_H = 124, pen = el("canvas").getContext("2d"); let keys = [], field = null, noteW = 0, risen = 1, rush = 0, mouse = null, motes = []; const dustC = el("canvas");
  const fitKeys = () => {   // (each word as big as its card allows; long ones break after a hyphen)
    if (!keys.length) return; pen.font = `italic 100px ${getComputedStyle(flock).fontFamily}`;
    for (const c of keys) { const wide1 = Math.max(...c.word.split(/(?<=-)| /).map((p) => pen.measureText(p).width)) / 100; c.n.style.fontSize = `${Math.min(15, (KEY_W - 9) / wide1).toFixed(2)}px`; }
  };
  // After a reveal they first float in place beside the card, softly up and down, facing you, long enough to read them all; then they lift off into their flight.
  // still: how long they stand yet (ms); loose: 0 standing, 1 flying.
  const READ = 7000; let still = 0, loose = 1, hover = 0, keysOf = "";
  const setKeys = (pick, dusty) => {   // (dusty: the reveal's gold dust brings them to light, js/home.js)
    const of = pick ? cotdName(pick) : ""; if (of === keysOf) return; keysOf = of; flock.replaceChildren(dustC); dustC.hidden = true; motes = []; still = 0; loose = 1;
    keys = !pick ? [] : filled(keywordsFor(pick.card, pick.reversed)).slice(0, 6).map((word, i, { length: count }) => {
      const n = el("div", "key-card"), body = el("div", "key-turn"); n.append(body); flock.append(n);
      for (const side of ["key-face", "key-face key-back"]) { const face = el("div", side); face.append(el("i"), el("span", "", word)); body.append(face); }   // (the word is on both sides, so it can be read whichever way it turns)
      const m = Array.from({ length: 6 }, Math.random);   // (its own ways)
      return { n, body, word, i, m, a: i / Math.min(6, count) * TAU + m[0] * 0.5, T: m[1] * 60, x: 0, y: 0, vx: 0, vy: 0, spin: m[2] * TAU, flip: 0, roll: 0, loop: 0, lean: 0, trick: null, next: 0.6 + i * 1.1, trail: [], shed: 0 };
    });
    risen = calm || dusty ? 1 : 0; fitKeys();
  };
  // For the reveal: the small cards, already in their places, for the dust to gather into.
  window.keywordCards = (pick) => { if (!atHome() || !field) return null; setKeys(pick, true);
    if (!calm) { still = READ + 6000; loose = 0; keys.forEach((c) => { const n = Math.ceil((keys.length - c.i % 2) / 2), a = lerp(0.6, 2.4, n > 1 ? (c.i >> 1) / (n - 1) : 0.5); c.a = c.i % 2 ? TAU - a : a; c.spin = 0; }); }   // (each sets off from the side it stands on)
    flyKeys(0); return keys.map((c) => c.n); };
  window.keywordsLit = () => { still = Math.min(still, READ); };   // (the last word has come to light: the reading time starts)
  // Pointing at the card of the day, or at one of the small ones, makes them all fly faster (a mouse only).
  home.addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") { const b = home.getBoundingClientRect(); mouse = [e.clientX - b.left, e.clientY - b.top]; } });
  home.addEventListener("pointerleave", () => { mouse = null; });
  // They fly one endless way round the card of the day: over its top, down one side, by behind it, and up the other. Each has its own, ever changing;
  // they never arrive anywhere, so they never stop. Behind each hangs a thread of gold, and a little dust falls from it.
  const flyKeys = (dt) => {
    if (!field || !keys.length) return; const F = field, u = 1 / F.h, seen = F.seen > 0.01; flock.style.visibility = seen ? "" : "hidden"; if (!seen) return;
    const k = F.kw / KEY_W, hw = F.kw / 2 * u, hh = KEY_H / 2 * k * u, [l, t, r, b] = F.box.map((v) => v * u), words = F.blocks[1][2] * u;
    const inner = 0.3 + hw * 1.15, outer = Math.max(inner, r - hw * 1.2), high = t + hh * 1.1, low = Math.max(0.3, (inner + outer) / 2 - hw > words ? b - hh * 1.1 : 0.42);
    const wave = (c, n, pace) => 0.5 + 0.32 * Math.sin(c.T * pace + c.m[n] * TAU) + 0.18 * Math.sin(c.T * pace * 2.3 + c.m[(n + 2) % 6] * TAU);   // (0 to 1, wandering)
    const way = (c, a) => {   // (a: how far round it is; 0 is over the top. out: the dip at the side, lowest a little nearer the bottom, so the way bends there and never doubles back)
      const side = Math.sin(a), out = Math.sin(a - 0.5 * Math.sign(side)) ** 4, y = lerp(lerp(high, Math.max(high, -0.6), wave(c, 3, 0.31)), 0.12 + 0.14 * wave(c, 4, 0.27), (1 - Math.cos(a)) / 2);
      return [side * lerp(inner, outer, 0.3 + 0.7 * wave(c, 2, 0.43)), lerp(y, lerp(high * 0.6, low, wave(c, 5, 0.37)), out * 0.85)];
    };
    const at = mouse && [(mouse[0] - F.x) * u, (mouse[1] - F.y) * u], on = at && ((Math.abs(at[0]) < 0.3 && Math.abs(at[1]) < 0.5) || keys.some((c) => Math.abs(at[0] - c.x) < hw && Math.abs(at[1] - c.y) < hh));
    rush += ((on ? 1 : 0) - rush) * Math.min(1, dt / 450);
    if (still > 0) still -= dt; else loose = Math.min(1, loose + dt / 2600);
    hover += dt / 1000; const free = calm ? 0 : ease(loose), s = dt / 1000 * (1 + rush * 1.9) * free;
    // where each stands to be read: a column on each side of the card, none over another; a little smaller if there isn't the height
    const most = Math.ceil(keys.length / 2), foot = (inner + outer) / 2 - hw < words ? Math.min(b, F.blocks[1][1] * u) : b, AIR = 16 * u, step = Math.min(hh * 2 + AIR, (foot - t) / most), fit = Math.min(1, step / (hh * 2 + AIR)), centre = clamp(0, t + most * step / 2, foot - most * step / 2);
    const stood = (c) => { const n = Math.ceil((keys.length - c.i % 2) / 2); return [(c.i % 2 ? -1 : 1) * (inner + outer) / 2, centre + ((c.i >> 1) - (n - 1) / 2) * step + (calm ? 0 : 5 * u * fit * Math.sin(hover * 1.5 + c.i * 1.1))]; };   // (each a little after the one before)
    if (!free) keys.forEach((c) => { [c.x, c.y] = stood(c); });
    else for (const c of keys) {
      c.T += s;
      // always at much the same speed, however the way bends; a little slower or quicker to keep off the one in front or behind
      const [x0, y0] = way(c, c.a), [x1, y1] = way(c, c.a + 0.01), long = Math.hypot(x1 - x0, y1 - y0) / 0.01; let pace = 0.3 * (0.85 + 0.35 * wave(c, 1, 0.5));
      for (const o of keys) if (o !== c) { const gap = ((o.a - c.a) % TAU + TAU * 1.5) % TAU - Math.PI; if (Math.abs(gap) < 1) pace *= 1 - Math.sign(gap || c.i - o.i) * (1 - Math.abs(gap)) * 0.35; }
      pace = clamp(pace / 0.45, 0.48, 1) * 0.45; if (c.trick?.what === "loop") pace *= 1 - 0.8 * Math.sin(Math.PI * c.trick.p);   // (the loop itself carries it then: the two together could cancel out)
      c.a += s * pace / Math.max(0.12, long); c.next -= s;
      // now and then, at no set time, one loops the loop, rolling with it, or goes head over heels
      if (!c.trick && c.next < 0) { const beside = Math.abs(Math.sin(c.a)) > 0.75 && c.y > high + 0.3; c.trick = { what: beside && Math.random() < 0.6 ? "loop" : "flip", way: c.x > 0 ? 1 : -1, p: 0, long: 2.4 + Math.random() }; }
      if (c.trick) { const q = c.trick; q.p = Math.min(1, q.p + s / q.long); c[q.what] = q.way * TAU * ease(q.p); if (q.what === "loop") c.roll = c.loop; if (q.p === 1) { c.flip = c.loop = c.roll = 0; c.trick = null; c.next = 1.5 + Math.random() * 4; } }
      const [x, y] = way(c, c.a), [x2, y2] = stood(c), X = lerp(x2, x - Math.sin(c.loop) * 0.09, free), Y = lerp(y2, y - (1 - Math.cos(c.loop)) * 0.12, free); if (s && c.trail.length) { const e = Math.min(1, s * 5); c.vx += ((X - c.x) / s - c.vx) * e; c.vy += ((Y - c.y) / s - c.vy) * e; } c.x = X; c.y = Y;
      c.spin += s * (c.i % 2 ? 1 : -1) * (0.55 + 0.7 * wave(c, 0, 0.6)); c.lean = c.roll + clamp(c.vx * 1.3, -0.45, 0.45) + 0.12 * Math.sin(c.T * 1.1 + c.m[3] * TAU);   // (it leans into the way it flies)
    }
    risen = Math.min(1, risen + dt / 1300); flock.style.opacity = (ease(risen) * F.seen).toFixed(3);
    for (const c of keys) {
      const y = !free ? 0 : c.spin - 0.3 * Math.sin(2 * c.spin), x = (c.flip + 0.28 * Math.sin(c.T * 0.8 + c.m[4] * TAU)) * free, near = lerp(fit, 1 - 0.14 * Math.cos(c.a) ** 2, free);   // (further off as it goes over and behind)
      c.n.style.transform = `translate(${(F.x + c.x * F.h).toFixed(2)}px,${(F.y + c.y * F.h).toFixed(2)}px) translate(-50%,-50%) scale(${(k * near).toFixed(4)})`;
      c.body.style.transform = `perspective(420px) rotate(${(c.lean * free).toFixed(4)}rad) rotateX(${x.toFixed(4)}rad) rotateY(${y.toFixed(4)}rad)`;
    }
    if (free) dustTrails(F, k, s);
  };
  const dustTrails = (F, k, s) => {
    if (glide) { if (!dustC.hidden) { dustC.hidden = true; motes = []; keys.forEach((c) => { c.trail = []; }); } return; }   // (not while the page glides)
    const [l, t, r, b] = F.box, w = Math.round(r - l), h = Math.round(b - t), res = PX(2), x = sized(dustC, w, h, res); dustC.hidden = false; Object.assign(dustC.style, { width: `${w}px`, height: `${h}px`, transform: `translate(${(F.x + l).toFixed(1)}px,${(F.y + t).toFixed(1)}px)` });
    x.clearRect(0, 0, w, h); x.save(); x.globalCompositeOperation = "lighter"; const LONG = 1.5;   // (flat ends: round ones would lie over each other and show as beads)
    for (const c of keys) {
      const X = c.x * F.h - l, Y = c.y * F.h - t; for (const p of c.trail) p[2] += s; while (c.trail.length && c.trail[0][2] > LONG) c.trail.shift(); if (s) c.trail.push([X, Y, 0]);
      for (let n = 1; n < c.trail.length; n++) { const p = c.trail[n - 1], q = c.trail[n], life = 1 - p[2] / LONG; x.beginPath(); x.moveTo(p[0], p[1]); x.lineTo(q[0], q[1]); x.strokeStyle = `rgba(255,190,100,${(life * life * 0.13).toFixed(3)})`; x.lineWidth = 1 + life * 6; x.stroke(); x.strokeStyle = `rgba(255,226,160,${(life * life * 0.85).toFixed(3)})`; x.lineWidth = 0.3 + life * 1.4; x.stroke(); }
      for (c.shed += s * 20; c.shed > 1; c.shed--) { const a = Math.random() * TAU, d = Math.random() * 30 * k; if (c.trail.length > 1) motes.push({ x: X + Math.cos(a) * d, y: Y + Math.sin(a) * d * 1.5, vx: -c.vx * F.h * 0.12 + (Math.random() - 0.5) * 14, vy: -c.vy * F.h * 0.12 + (Math.random() - 0.5) * 14, age: 0, long: 1 + Math.random() * 1.5, size: 0.5 + Math.random() ** 3 * 1.3, at: Math.random() * TAU, star: Math.random() < 0.12 }); }
    }
    x.fillStyle = "#ffe6ae"; motes = motes.filter((p) => (p.age += s) < p.long);
    for (const p of motes) { p.x += p.vx * s; p.y += (p.vy + 7 * p.age) * s; const life = 1 - p.age / p.long; x.globalAlpha = Math.min(1, p.age * 6) * life * (0.6 + 0.4 * Math.sin(p.at + p.age * 9)); if (p.star) starAt(x, p.x, p.y, 2 + p.size * 3 * life, 0.6); else { x.beginPath(); x.arc(p.x, p.y, p.size, 0, TAU); x.fill(); } }
    x.restore();
  };

  // The gaps between the three buttons are even, and Tarot stands in the very middle.
  const SMALL = 84, FSIZE = 0.74; let wides = [SMALL, SMALL, 108];
  const stand = (w) => { const [t0, a0, d0] = wides, g = Math.min((w / 2 - t0 / 2 - Math.max(a0, d0)) - 10, 60); return [w / 2, w / 2 - t0 / 2 - g - a0 / 2, w / 2 + t0 / 2 + g + d0 / 2]; };
  // Everything that has to be measured, all at once: never while something moves.
  const measure = () => {
    if (!atHome() || home.hidden) return;
    W = home.clientWidth; const typing = document.activeElement === text && !wide && W === home.clientWidth; if (!typing || !H) H = fullHeight();   // (a phone's keyboard doesn't squash the page)
    wide = W >= 700; home.classList.toggle("three-wide", wide); home.classList.toggle("three-short", wide && H < 560); home.style.height = `${H}px`;
    const star = home.querySelector(".title-star").getBoundingClientRect(), top = home.getBoundingClientRect().top; HEAD = Math.round(star.top + star.height / 2 - top);
    FOOT = Math.max(0, safe.offsetHeight - 10); labelH = label.offsetHeight; labelW = label.offsetWidth; noteW = ways[0].note.offsetWidth; fitKeys(); gauge();
    wides = ways.map(({ name }) => { const g = document.createRange(); g.selectNodeContents(name); const now = g.getBoundingClientRect().width / parseFloat(getComputedStyle(name).fontSize); return Math.max(SMALL, now * 16 * FSIZE); });
    home.style.setProperty("--head", `${HEAD}px`); dirty = true;
    // where the name stands on its paper, from the page's own letters (hidden once the printed ones show)
    const sheet = home.querySelector(".home-head").getBoundingClientRect(), h1 = home.querySelector(".home-head h1"), r = h1.getBoundingClientRect(), css = getComputedStyle(h1), size = parseFloat(css.fontSize);
    plate = { h: sheet.height, x: r.left - sheet.left, y: r.top - sheet.top + r.height / 2, size, gap: parseFloat(css.letterSpacing), font: `${size}px ${css.fontFamily}` };
  };
  let plate = null, stands = null, printedAt = -1e9;   // (stands: the name's own middle, letter height and half width)
  const letters = (fine) => {
    const w = Math.round(W * fine), h = Math.round(plate.h * fine), g = sprite(w, h, () => {}).getContext("2d"), word = "BEARCANA"; g.font = plate.font; g.fillStyle = "#fff";
    const m = g.measureText(word), base = plate.y + (m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2, cap = g.measureText("E").actualBoundingBoxAscent, wide = m.width + plate.gap * 7;
    stands = { mid: [plate.x + wide / 2, base - cap / 2], cap, span: wide / 2 / cap };
    g.setTransform(fine, 0, 0, fine, 0, 0); [...word].forEach((c, i) => g.fillText(c, plate.x + g.measureText(word.slice(0, i + 1)).width - g.measureText(c).width + i * plate.gap, base)); g.setTransform(1, 0, 0, 1, 0, 0);
    const alpha = (g) => g.getImageData(0, 0, w, h).data, soft = (r, n) => alpha(sprite(w, h, (x) => { x.shadowColor = "#fff"; x.shadowBlur = r * 2 * cap * fine; x.shadowOffsetX = w * 2; for (let i = 0; i < n; i++) x.drawImage(g.canvas, -w * 2, 0); }).getContext("2d"));
    const sharp = alpha(g), near = soft(0.028, 2), far = soft(0.4, 3);
    const data = new Uint8Array(w * h * 4); for (let i = 0; i < data.length; i += 4) { data[i] = sharp[i + 3]; data[i + 1] = near[i + 3]; data[i + 2] = far[i + 3]; data[i + 3] = 255; } return { w, h, data };
  };
  const printTitle = (t) => {
    if (!plate) return; if (!press?.ready()) { home.classList.remove("title-inked"); return; } const fine = Math.min(devicePixelRatio || 1, 3); printedAt = t;
    press.picture([W, plate.h, plate.x, plate.y, plate.size, fine, document.fonts.check(plate.font, "BEARCN")].join(), () => letters(fine));
    press.draw({ size: [W, plate.h], ...stands, fine, t: calm ? 40 : 40 + t / 4000 % 4000 }); home.classList.add("title-inked");   // one slow swell about every half minute
  };

  function placeStack(t) {
    den = null; ways.forEach((o) => { o.pic = null; });
    const w = W, h = H, z = V.big, area = h - HEAD, s = area / 3, BAR = 150 + FOOT, top = HEAD + 14, room = h - BAR - top, mid = w / 2, off = (k) => (SLOT[k] - V.which) * area, bar = stand(w);
    boxes = [0, 1, 2].map((k) => ({ x: 0, y: HEAD + lerp(SLOT[k] * s, off(k), z), w, h: lerp(s, area, z) }));
    // where each picture stands: [all three: y, size] and [big: y, size]
    const c0 = Math.min(s - 74, 178), pl = Math.min(s - 66, 170), b0 = Math.min(s * 0.74, 190) - FOOT * 0.7;
    const y0 = [HEAD + s + (s - c0 - 52) / 2 + c0 * 0.43, HEAD + (s - pl - 30) / 2 + pl / 2, h - FOOT - 80 - b0 / 2];
    const ch = clamp((room - labelH - 94) / 1.12, 90, Math.min(230, w * 0.5)), cardH = ch * 1.12, from = top + Math.max(2, (room - cardH - 84 - labelH) / 2);
    sizeDeck(ch, w); deck.style.setProperty("--sink", "0px"); const shown = clamp((z - 0.55) / 0.45), c1 = from + cardH / 2 + off(0);
    const dy = lerp(y0[0], c1, z), dh = lerp(c0, cardH, z), under = dh / 2 + lerp(4, 8, z);
    field = { x: mid, y: dy, h: dh, kw: lerp(60, 70, z), box: [6 - mid, boxes[0].y + lerp(6, 14, z) - dy, mid - 6, lerp(HEAD + s * 2 - 4, c1 + cardH / 2 + 8, z) - dy], blocks: [[-0.3 * dh, -dh / 2, 0.3 * dh, dh / 2], [-lerp(noteW / 2 + 4, w, z), under, lerp(noteW / 2 + 4, w, z), under + 999]], seen: lerp(1, near(0), z) };
    putDeck(mid, dy, dh / cardH,  Math.abs(off(0) * z) < h, z > 0.98 && near(0) > 0.9);
    put(label, mid, c1 + cardH / 2 + 14 + labelH / 2 + (1 - z) * 30, 1, shown * near(0)); put(openTarot, mid, c1 + cardH / 2 + 28 + labelH + 28 + (1 - z) * 30, 1, shown * near(0));
    const up = HEAD + 8, r0 = Math.max(40, Math.min((y0[1] + pl / 2 - 16 - up) / 2, w / 2 - 102)), r1 = Math.max(50, Math.min(w / 2 - 104, (room - 150) / 2 - 43)), y1 = top + (room - 150) / 2;   // (the wheel, among the three and opened)
    ring(mid, lerp(up + r0, y1 + off(1), z), lerp(r0, r1, z), lerp(11.5, 14, z)); put(day, mid, y1 + off(1) + r1 + 98 + (1 - z) * 30, 1, shown * near(1), false); put(openSky, mid, y1 + off(1) + r1 + 165 + (1 - z) * 30, 1, shown * near(1));
    box.style.setProperty("--bh", `${Math.round(clamp(room - 212, 60, 230))}px`); put(box, mid, top + room / 2 + off(2) + (1 - z) * 30, 1, shown * near(2));
    put(ask, mid, lerp(y0[2] + b0 / 2 + 48, top + room / 2, z), 1, clamp(1 - z * 2.2));
    // the pictures that go down to be the three buttons
    const m0 = [c0 * 1.06, pl, b0];
    ways.forEach((o, k) => {
      putWay(k, lerp(mid, bar[k], z), lerp(y0[k], h - 88 - FOOT, z), lerp(m0[k], SMALL, z), lerp(1.2, FSIZE, z)); o.box.style.opacity = lerp(1, 0.62 + 0.38 * near(k), z).toFixed(3);
      o.note.style.opacity = clamp(1 - z * 2.5).toFixed(3); o.canvas.style.opacity = k === 1 ? clamp(z * 1.6 - 0.6).toFixed(3) : "";
      o.b.setAttribute("aria-label", z < 0.5 || SLOT[k] !== Math.round(V.which) ? NAMES[k] : `Open ${NAMES[k]}`);
    });
    ways[0].b.style.setProperty("--under", (1 - z).toFixed(3)); ways[0].b.style.setProperty("--drop", `${(c0 * 0.085).toFixed(1)}px`);   // (--drop: clear of the fan's low corners. The card's name stands between the picture and "Tarot"; as a small button there is only "Tarot")
    mini.style.height = `${lerp(c0, 60, z).toFixed(2)}px`; mini.style.opacity = clamp(z * 3).toFixed(3);
    const n0 = Math.floor(clamp(V.which, 0, 1.999)), bx = lerp(bar[ORDER[n0]], bar[ORDER[n0 + 1]], V.which - n0);
    back.style.opacity = rail.style.opacity = bead.style.opacity = shown.toFixed(3); back.style.visibility = shown ? "" : "hidden"; rail.style.transform = `translateY(${h - BAR + 4}px)`; bead.style.transform = `translate(${(bx - 3).toFixed(2)}px,${h - BAR + 1}px) rotate(45deg)`;
  }
  function placeWide() {
    const w = W, h = H, col = w / 3, area = h - HEAD, short = h < 560, foot = (short ? 12 : 26) + FOOT, fs = short ? 1.2 : 1.7, X = [w / 2, w / 6, w * 5 / 6];
    boxes = [0, 1, 2].map((k) => ({ x: SLOT[k] * col, y: HEAD, w: col, h: area }));
    // Everything stands on shared lines across the page: the three figures (the wheel, the fan or its card, the bear), equally tall and
    // on one middle line; and the words under them.
    const title = HEAD + (short ? 4 : 14), top = title + (short ? 4 : 12), low = h - foot, room = low - top;
    const pt = short ? 12 : Math.min(15, col / 31), words = pt * 2.7 + 14, heads = (short ? 28 : 32) + (short || nightDate.hidden ? 0 : 24), slot = short ? 48 : 72;   // (words: the room the planets' names take round the wheel)
    const spare = room - words * 2 - 8 - slot, most = Math.min(340, (col / 2 - pt * 6.6 - 17) * 2, col * 0.6);   // (what the figures and the words under them share, and how tall a figure can be)
    const lines = clamp(Math.floor((spare - heads - most) / 40), 1, 4), under = Math.max(heads + lines * 40, short ? 0 : labelH + 6), tall = clamp(spare - under, 72, most);
    const from = top + words + Math.max(0, (spare - under - tall) / 2), line = from + tall / 2, write = from + tall + words + 8, end = write + under, foots = end + slot / 2;   // (foots: the middle of "Save dream")
    // (no names here: the buttons under the figures say them; pic: where its drawing is, and how much of it can be pressed)
    const putTop = (k, x, y, size, wide, high, from) => { const o = ways[k], st = o.b.style; putWay(k, x, title, 0, fs); o.m = size; o.at = [x, y]; o.pic = { y: y - title }; st.setProperty("--iw", `${wide.toFixed(1)}px`); st.setProperty("--ih", `${high.toFixed(1)}px`); st.setProperty("--iy", `${(from - title).toFixed(1)}px`); o.box.style.opacity = ""; o.canvas.style.opacity = k === 1 ? "0" : ""; o.b.setAttribute("aria-label", NAMES[k]); };
    // Astrology is one figure: the wheel with the names round it and the day under it
    ring(X[1], line, tall / 2, pt); put(day, X[1], write + 32, 1, short ? 0 : 1, false); put(openSky, X[1], foots); putTop(1, X[1], line, 0, 0, 0, title);
    // Dream Roarnle is one figure: the bear, its dust falling through the words you write, the one line under them, and "Save dream" once there are words.
    // S: px for each unit of the bear's own drawing (ears 383, chin 851)
    const S = tall / 522, md = S * 971.05, half = Math.min(col * 0.66, 360) / 2, T0 = from - 313 * S, py = (p) => T0 + (p - 69.85) * S;
    box.style.setProperty("--bh", `${lines * 40}px`); box.style.setProperty("--rows", `${Math.floor(lines * 40 / 32) * 32}px`); box.style.setProperty("--row", `${(foots - write).toFixed(1)}px`); put(box, X[2], write + (heads + lines * 40) / 2); sinkLine();
    putTop(2, X[2], T0 + md / 2, md, 620 * S, tall, from);
    const V = Math.min(36, col * 0.074), mid = T0 + md / 2, sky = top - 6;
    den = { V, half: half * 0.92, up: top + V * 1.4 - mid, end: end - T0, sky, tall: h - sky, T0 };
    // Tarot is one figure: the card of the day and its words. The fan stands lower than the card that rises out of it,
    // so that card sinks a little as it rises (--sink), and each is on the middle line.
    const ch = tall / 1.15, cardH = ch * 1.12, sink = 6 + ch * 0.119; sizeDeck(ch, col); deck.style.setProperty("--sink", `${sink.toFixed(1)}px`);
    putDeck(X[0], line - sink, 1, 1, true); put(label, X[0], write + labelH / 2); putTop(0, X[0], line, 0, 0, 0, title);
    field = { x: X[0], y: line, h: cardH, kw: clamp(Math.min(cardH * 0.36, col / 2 - cardH * 0.3 - 20), 44, 78), box: [10 - col / 2, top - 6 - line, col / 2 - 10, low - line], blocks: [[-0.3 * cardH, -cardH / 2, 0.3 * cardH, cardH / 2], [-labelW / 2, write - line, labelW / 2, write - line + labelH], [-50, cardH / 2, 50, low - line]], seen: 1 };
    put(openTarot, X[0], foots); ask.style.visibility = "hidden";   // (the three ways in stand level; "Save dream" takes the place of Dream Roarnle's once there are words)
    [back, rail, bead].forEach((n) => { n.style.opacity = 0; n.style.visibility = "hidden"; }); mini.style.opacity = 0;
  }
  const glideTo = (big, which = V.which, then = null) => {   // (then: what to do once it's there)
    if (!V.big && big) V.which = which; document.activeElement?.blur?.(); glide = { t: skyTime(), from: { ...V }, to: { big, which }, ms: calm ? 1 : big === V.big ? 620 : 760, then };
  };

  // ── What the page says, looked at again now and then ──
  let lookedAt = -1e9, skyAtMs = 0, faceIs = null;
  const look = (t) => {
    if (t - lookedAt < 400) return; lookedAt = t;
    const pick = todaysCard(), named = pick && label.classList.contains("named"), key = named ? cotdName(pick) : "";
    if (key !== faceIs) {
      faceIs = key; ways[0].note.textContent = key || "Reveal card of the day"; noteW = ways[0].note.offsetWidth; const img = named && pick.card.image;
      mini.style.backgroundImage = img ? `url("${pick.card.image.replace(/^cards\//, "cards/small/")}")` : ""; mini.classList.toggle("empty", !img); mini.classList.toggle("reversed", !!img && pick.reversed);
    }
    if (!deck.querySelector(".dust-fx")) setKeys(named ? pick : null);   // (during a reveal its gold dust brings them, not before)
    if (label.offsetHeight !== labelH && !glide) { labelH = label.offsetHeight; labelW = label.offsetWidth; dirty = true; }
    if (Date.now() - skyAtMs > 60000) {
      skyAtMs = Date.now(); const now = new Date(); daySun.textContent = `Sun in ${SIGNS[zodiacAt(eclipticLon("Sun", now)).sign]}`;
      PLANETS.forEach((body, i) => { const at = zodiacAt(eclipticLon(body, now)); orbiting[i].lastChild.textContent = `${at.deg}° ${SIGNS[at.sign]}`; }); if (!glide) gauge();
    }
    if (document.activeElement !== text) showDraft();
  };

  // ── The box for the night's dream: the journal's own unfinished dream (js/dreams.js) ──
  const showDraft = () => {
    const d = DR.draft, words = d && !d.finished ? d.words : ""; if (text.value !== words) { text.value = words; sinkLine(); } save.disabled = !words.trim();
    const date = d?.date || dayKey(), when = nightName(date), last = date === dayKey();   // (the date shows only for a dream begun on an earlier night)
    if (nightDate.textContent !== when) nightDate.textContent = when; if (nightDate.hidden !== last) { nightDate.hidden = last; dirty = true; }
    const line = words.trim() ? firstWords(words) : "What did you dream?"; if (ask.textContent !== line) ask.textContent = line;
  };
  const fetchDraft = async () => {
    if (dreamsShown()) return;
    if (DR.page !== "write") { await flushDream(); Object.assign(DR, { page: "write", trail: [] }); }
    await bringDraft(); if (document.activeElement !== text || !text.value) showDraft();
  };
  text.addEventListener("focus", fetchDraft);
  text.addEventListener("input", () => {
    if (!DR.draft) DR.draft = freshDream(); const d = DR.draft; d.words = text.value; save.disabled = !d.words.trim(); sinkLine(); dreamTyped(d);
  });
  text.addEventListener("blur", () => { flushDream(); setTimeout(measure, 300); });
  save.addEventListener("click", async () => {
    const d = DR.draft; if (!d?.words.trim() || save.disabled) return; save.disabled = true;
    if (await finishDream(d)) { DR.draft = freshDream(); text.value = ""; sinkLine(); text.blur(); showDraft(); toast("Dream saved"); }
    else { save.disabled = false; toast("Couldn't save on this device"); }
  });
  addEventListener("load", () => setTimeout(fetchDraft, 2700));   // (just after the journal itself is loaded)

  // ── Going in ──
  const atHome = () => home.dataset.place === "home";
  let flying = false, hidden = false, gone = -1;   // hidden: the stars cover the whole screen, so nothing here needs drawing; gone: the drawing that came apart
  const openPart = (k) => {
    want.fill(0); if (!k) { go("tarot"); return; }
    const b = buttons[k]; b.getClientRects = () => [];   // (the page is already arriving, so it doesn't grow out of the button too)
    if (k === 1) openAstrology(); else openDreams();
    delete b.getClientRects;
  };
  // The circle a page has of its own, for the last stars to settle on.
  const landing = (k) => {
    if (k !== 1) return null;
    const o = [...document.querySelectorAll("#skySheet .sky-wheel")].find((n) => n.getClientRects().length), b = o?.getBoundingClientRect();
    if (!b?.width || b.top + b.height / 2 > fullHeight()) return null;
    return { x: b.left + b.width / 2, y: b.top + b.height / 2, r: Math.min(b.width, b.height) * BW.out / 300 };
  };
  // Tapped: its drawing comes apart into stars and you fall through them to the page (js/star-passage.js).
  // Each way in has its own swirl (four arms for the suits, three for the sky, two slow ones for sleep) and its own things flying past.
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
      const D = DREAM_PICS[i], at = ([X, Y]) => [128 + X * 92, 128 + Y * 92]; stamp(g, GLOW, 128, 128, 250, 250, 0.35);
      g.strokeStyle = "#dfe6ff"; g.lineWidth = 3.2; g.lineCap = "round"; g.beginPath(); for (const [a, b] of D.joins) { g.moveTo(...at(D.stars[a])); g.lineTo(...at(D.stars[b])); } g.stroke();
      g.fillStyle = "#fffaf0"; for (const p of D.stars) { const [X, Y] = at(p); stamp(g, GLOW, X, Y, 44, 44, 0.9); starAt(g, X, Y, 11, 3.4); } }) },
  ];
  const tinted = (hex, k) => { const h = rgb01(HUE[k]); return rgb01(hex).map((n, i) => n * 0.55 + h[i] * 0.45); };
  const enter = (k) => {
    if (flying || !boxes) return; document.activeElement?.blur?.();
    if (calm) { openPart(k); return; }
    starPassage.make(flyers); flying = true; const C = world(), room = k === 2 ? 1.6 : 1, side = k === 1 ? wheelR / WHEEL : ways[k].m || 62, all = side * room, [x, y] = k === 1 ? heart : ways[k].at;   // (Astrology's is always the big wheel; Tarot has no drawing of its own on a computer, so its stars come out of the middle of the fan or card)
    starPassage.play({ way: k, x, y, r: side * 0.505, reach: 0.475 / room, arms: ARMS[k], ring: k === 1,
      colours: { heart: rgb01(C.heart), body: tinted(C.mid, k), edge: tinted(C.rim, k) },
      draw: (g, n) => {
        const kept = [...ROAM], home2 = den; ROAM.fill(0); den = null; g.scale(n / all, n / all); g.translate((all - side) / 2, (all - side) / 2); (k === 1 ? wheelScene : SCENES[k])(g, side, side, skyTime(), 0, 1); kept.forEach((v, i) => { ROAM[i] = v; }); den = home2;
      },
      burst: () => { gone = k; },
      open: () => { hidden = true; openPart(k); if (k) $(k === 1 ? "skySheet" : "dreams").getAnimations().forEach((a) => a.finish()); if (!k) hidden = false; },
      landing: () => { hidden = false; return landing(k); },
      done: () => { flying = false; gone = -1; } });
  };
  document.fonts.ready.then(() => setTimeout(() => (window.requestIdleCallback || setTimeout)(() => { if (!calm) starPassage.make(flyers); }), 1200));   // (made ready ahead, so the first tap doesn't wait)

  // ── Touch: a tap on a third brings it up; then the buttons, or a swipe, move between them ──
  let down = null, swiped = 0;
  home.addEventListener("pointerdown", (e) => { down = !atHome() || wide || e.target === text || (e.pointerType !== "mouse" && e.clientX <= SLIDE.edge) ? null : [e.clientX, e.clientY]; });
  home.addEventListener("pointercancel", () => { down = null; });
  home.addEventListener("pointerup", (e) => {
    if (!down) return; const dx = e.clientX - down[0], dy = e.clientY - down[1], far = Math.abs(dx) > Math.abs(dy) ? dx : dy; down = null;
    if (Math.abs(far) < 40 || V.big < 0.5 || glide || fdBusy) return; swiped = performance.now();
    const to = Math.round(V.which) - Math.sign(far); if (to >= 0 && to < 3) glideTo(1, to);
  });
  home.addEventListener("click", (e) => {   // (caught on its way in, so a swipe never presses what it ends on)
    if (atHome() && performance.now() - swiped < 80) { e.stopPropagation(); e.preventDefault(); }
  }, true);
  // A tap on the fan, or on "Reveal card of the day" under it, brings Tarot up and then turns the card; one on "Tarot" or the sky only brings it up.
  const asksReveal = (e) => !todaysCard() && !e.target.closest(".way-name") && [...deck.querySelectorAll(".fd-card"), ways[0].note].some((n) => { const b = n.getBoundingClientRect(); return e.clientX > b.left - 6 && e.clientX < b.right + 6 && e.clientY > b.top - 6 && e.clientY < b.bottom; });   // (nothing below the words reveals: "Tarot" is right there)
  const turnCard = () => { if (atHome() && !home.hidden && V.big === 1 && V.which === SLOT[0] && !glide && !todaysCard()) revealCardOfTheDay(); };
  home.addEventListener("click", (e) => {
    if (!atHome() || flying || glide || e.target.closest(".gear")) return;
    const k = buttons.findIndex((b) => b.contains(e.target)), big = V.big > 0.5;
    if (wheel.contains(e.target)) { if (wide || big) enter(1); else glideTo(1, SLOT[1]); return; }
    if (openTarot.contains(e.target)) { enter(0); return; }
    if (openSky.contains(e.target)) { enter(1); return; }
    if (openDream.contains(e.target)) { enter(2); return; }
    if (wide) { if (k >= 0) enter(k); return; }
    if (!big && asksReveal(e)) { glideTo(1, SLOT[0], turnCard); return; }
    if (!big) { if (k >= 0) glideTo(1, SLOT[k]); else if (e.target === ask) glideTo(1, 2); else if (e.clientY > HEAD) glideTo(1, clamp(Math.floor((e.clientY - HEAD) / (H - HEAD) * 3), 0, 2)); return; }
    if (back.contains(e.target)) { glideTo(0); return; }
    if (k >= 0) { if (SLOT[k] === Math.round(V.which)) enter(k); else glideTo(1, SLOT[k]); }
  });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && atHome() && !home.hidden && !wide && V.big > 0.5 && !document.querySelector(".sheet:not([hidden]), .overlay:not([hidden])")) glideTo(0); });

  // ── One clock for everything ──
  const hot = [0, 0, 0], want = [0, 0, 0];
  buttons.forEach((b, k) => {
    b.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") want[k] = 1; }); b.addEventListener("pointerdown", () => { want[k] = 1; });
    ["pointerleave", "pointercancel", "pointerup", "blur"].forEach((n) => b.addEventListener(n, (e) => { if (n !== "pointerup" || e.pointerType !== "mouse") want[k] = 0; }));
    b.addEventListener("focus", () => { if (b.matches(":focus-visible")) want[k] = 1; });
  });
  wheel.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") want[1] = 1; }); wheel.addEventListener("pointerleave", () => { want[1] = 0; });
  text.addEventListener("focus", () => { want[2] = 0.7; }); text.addEventListener("blur", () => { want[2] = 0; });   // (the bear stirs while you write)
  const sized = (c, w, h, r) => { const a = Math.max(1, Math.round(w * r)), b = Math.max(1, Math.round(h * r)); if (c.width !== a || c.height !== b) { c.width = a; c.height = b; } const x = c.getContext("2d"); x.setTransform(r, 0, 0, r, 0, 0); return x; };
  const FINE = LITE ? 0.6 : 0.75, PACE = LITE ? 90 : 45;   // (the skies move slowly: they're worked out a little smaller, and only so often)
  let last = 0, painted = 0, skyAtT = -1e9, glowed = false, dawn = "", awake = false;
  // The skies reach the top of the page, behind the title: on a computer all three, on a phone the topmost, and the one that is opened.
  const skyBoxes = () => boxes.map((b, k) => { const up = wide || k === 1 ? HEAD : HEAD * V.big; return { ...b, y: b.y - up, h: b.h + up }; });
  const stormUnit = () => Math.sqrt(W * (H - HEAD) / 3) * (1 + (wide ? 0 : V.big) * 0.55);   // (what the skies are measured in, px)
  const drawSkies = (t, flash = false) => {   // (flash: the skies stay as they were, only the light on them changes)
    if (!skies?.ready()) return; const parts = skyBoxes(), part = (b) => (wide ? [b.x, b.w] : [b.y, b.h]), z = wide ? 0 : V.big, unit = stormUnit(), S = parts[1], stack = !wide;
    const [f1, f2] = strikes(t).map((q) => ({ glow: q.glow, at: lightAt(q.o, S, unit) }));
    const o = { size: [W, H], fine: FINE, t: calm ? 40 : 40 + t / 1000 % 4000, stacked: +stack, unit, big: z, glow1: f1.glow, glow2: f2.glow, flash1: f1.at, flash2: f2.at,
      // (opened, a part keeps its neighbours' colours out altogether)
      lean1: stack ? 0.8 * (1 - z) + 1.7 * z * (clamp(V.which) * 2 - 1) : 0.28, lean3: stack ? -0.75 * (1 - z) + 1.7 * z * (1 - clamp(V.which - 1) * 2) : 0.4, raise: stack ? 0.16 * (1 - z) : 0,
      one: part(parts[1]), two: part(parts[0]), three: part(parts[2]) };
    if (!flash) { skyAtT = t; skies.draw({ ...o, lay: 0 }, true); } skies.draw({ ...o, lay: 1 });
    if (!awake) { awake = true; bg.classList.add("lit"); }
  };
  const drawWays = (t, dt) => {
    const half = wide ? Math.min(230, W / 6 - 14) : W / 2, z = wide ? 0 : V.big, r = PX(2);
    ROAM[2] = half * (1 - z); ROAM[3] = 1 - z; ROAM[4] = half;   // (how far to each side the dreams may go; as a small button they keep to themselves)
    ways.forEach(({ canvas, m }, k) => {
      if (k === 1 && (wide || canvas.style.opacity === "0.000")) return;   // (the big wheel stands for it; hidden in placeWide, or a window made wider would keep the small one)
      const { pic } = ways[k];
      if (k === 2 && den) {   // (its sky is the whole section)
        const broad = W / 3 - 6, x = sized(canvas, broad, den.tall, r); Object.assign(canvas.style, { width: `${broad.toFixed(1)}px`, height: `${den.tall.toFixed(1)}px`, left: `calc(50% - ${(broad / 2).toFixed(1)}px)`, top: `${(den.sky - ways[k].at[1] + pic.y).toFixed(1)}px` });
        ROAM[4] = broad / 2; x.clearRect(0, 0, broad, den.tall); if (gone === k) return; x.save(); x.translate((broad - m) / 2, den.T0 - den.sky); SCENES[k](x, m, m, t, dt, hot[k]); x.restore(); return;
      }
      const all = m * 1.6, side = m, reach = k !== 2 ? 0 : Math.max(0, half - all / 2) * (1 - z), broad = all + reach * 2;
      Object.assign(canvas.style, { width: `${broad.toFixed(1)}px`, height: `${all.toFixed(1)}px`, left: `calc(50% - ${(broad / 2).toFixed(1)}px)`, top: `${((pic ? pic.y : m / 2) - all / 2).toFixed(1)}px` });
      const x = sized(canvas, broad, all, r); x.clearRect(0, 0, broad, all); if (gone === k) return;
      x.save(); x.translate((broad - side) / 2, (all - side) / 2); if (!k && !wide) x.globalAlpha = clamp(z * 2 - 1);   // (on a phone the star is right behind the fan, whose cards are see-through: it shows only as the button's)
      SCENES[k](x, side, side, t, dt, hot[k]); x.restore();
    });
    const side = wheelR / WHEEL, all = side * 1.2, x = sized(wheelC, all, all, r); x.clearRect(0, 0, all, all); if (gone === 1 || (!wide && z && Math.abs(V.which) > 0.98)) return;
    x.save(); x.translate((all - side) / 2, (all - side) / 2); wheelScene(x, side, side, t, dt, hot[1]); x.restore();
  };
  const tick = (t) => {
    requestAnimationFrame(tick);
    if (home.hidden || document.hidden || hidden || !atHome() || sheetCovers()) return;
    if (writingDream() && !dirty && !glide && W) return;   // (still while a dream is written on a phone)
    t = skyTime(t);
    if (!W) { measure(); if (!W) return; }
    if (calm && !dirty && !glide && t - last < 400) return;   // (less motion asked for: a still picture, looked at again now and then)
    const dt = clamp((t - last) / 60) * 60; last = t; look(t);
    if (glide) { const p = clamp((t - glide.t) / glide.ms), e = p < 0.5 ? 4 * p ** 3 : 1 - (2 - 2 * p) ** 3 / 2; V.big = lerp(glide.from.big, glide.to.big, e); V.which = lerp(glide.from.which, glide.to.which, e); dirty = true; if (p === 1) { const { then } = glide; glide = null; if (V.big && V.which === 2) fetchDraft(); if (then) setTimeout(then, 60); } }
    const moved = dirty; if (dirty) { dirty = false; if (wide) placeWide(); else placeStack(t); }
    const d = label.style.getPropertyValue("--day"); if (d !== dawn) { dawn = d; doors.style.opacity = d ? (1 - 0.85 * +d).toFixed(3) : ""; }   // (the reveal's day outshines them)
    for (let k = 0; k < 3; k++) hot[k] += (want[k] - hot[k]) * Math.min(1, dt / 160);
    turnPlanets(dt); flyKeys(dt);
    // While lightning glows in the clouds its light is laid on anew every frame, or it would come and go in steps.
    const glowing = !calm && (wide || !V.big || Math.abs(V.which) < 0.98) && strikes(t).some((q) => q.glow > 0);
    if (moved || t - skyAtT > PACE) drawSkies(t); else if (glowing || glowed) drawSkies(t, true);
    glowed = glowing;
    if (t - printedAt > (LITE ? 38 : 28)) printTitle(t);
    if (!moved && LITE && t - painted < 26) return;   // (a phone redraws the line drawings every other frame)
    const since = Math.min(60, t - painted); painted = t; const T = calm ? 60000 : t;
    lights(sized(fx, W, H, PX(2)), T, skyBoxes(), W, H); drawWays(T, calm ? 0 : since);
  };

  // ── The Tarot page: the card of the day (the home screen's own, js/home.js) over the five spreads ──
  const go = (place) => {
    home.dataset.place = place; scrollTo(0, 0);
    if (place !== "home") { [deck, label].forEach((n) => ["transform", "transform-origin", "opacity", "visibility", "pointer-events", "width", "--ch", "--words", "--sink"].forEach((p) => n.style.removeProperty(p))); deckAt.ch = 0; home.style.height = ""; home.classList.remove("three-wide", "three-short"); }
    else { measure(); lookedAt = skyAtT = -1e9; }
    dispatchEvent(new Event("resize")); placeCotdWords();
  };
  // The home page itself, from the Tarot page or from anywhere (landHome, js/greater-hole.js), with everything in its place at once.
  window.homeFront = () => { if (!atHome()) go("home"); else measure(); if (W) { dirty = false; if (wide) placeWide(); else placeStack(skyTime()); } };
  $("tarotBack").addEventListener("click", homeFront);
  galaxySky.now = () => ({ W: world(), rest: hue === "rest" });   // (the other pages' skies take its colours, js/galaxy-sky.js)
  galaxySky.home = () => !!skies && !skies.failed;   // (this page has its own sky, so the plain stars rest)
  addEventListener("resize", () => { W = 0; measure(); }); document.fonts.ready.then(measure); [["Julius Sans One", "BEARCN"], ["Cinzel", "DREAM"]].forEach(([f, t]) => document.fonts.load(`1em "${f}"`, t).then(measure, () => {})); [300, 1500].forEach((n) => setTimeout(measure, n));
  measure(); requestAnimationFrame(tick);
})();
