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
  const WARM = puff("226,178,104"), DARK = puff("21,19,28"), INK = puff("8,6,13");
  const stamp = (x, img, cx, cy, w, h = w, a = 1) => { x.globalAlpha = clamp(a); x.drawImage(img, cx - w / 2, cy - h / 2, w, h); x.globalAlpha = 1; };
  const spark = (x, cx, cy, r, a) => { if (a > 0.02) stamp(x, GLINT, cx, cy, r * 2, r * 2, a); };

  // Card pictures: a bright one and a dark one of each, so far cards sit in shadow.
  const CW = 200, CH = 350, cards = [];
  const cardPic = (src) => {
    const pic = {};
    cards.push(pic);
    const im = new Image();
    im.onload = () => {
      const make = (dark) => sprite(CW, CH, (g) => {
        g.beginPath(); g.roundRect(2, 2, CW - 4, CH - 4, 13); g.clip();
        g.drawImage(im, 0, 0, CW, CH);
        if (dark) { g.fillStyle = "rgba(17,13,26,.8)"; g.fillRect(0, 0, CW, CH); }
        g.lineWidth = 7; g.strokeStyle = dark ? "#4d4130" : "#d9bb7f"; g.beginPath(); g.roundRect(2, 2, CW - 4, CH - 4, 13); g.stroke();
      });
      pic.lit = make(false); pic.dark = make(true);
    };
    im.src = src;
    return pic;
  };
  const BACK = cardPic("card-back-art.webp");
  // The sleeping bear off the card backs.
  const BEAR = [[170,418,183,425,195,435,204,447,210,461,206,475,195,486,186,498],[616,418,601,427,589,439,580,453,578,469,588,482,599,495,608,509],[323,580,308,574,291,572,275,575,261,584],[526,582,511,575,494,571,477,575,463,584],[496,613,481,619,466,626,457,637,461,652,466,667,472,683,477,698,482,713,485,729,486,745,486,761,484,777,479,793,470,806,456,814,445,825,436,838,422,846,407,850,391,851,375,850,360,844,347,834,342,819,356,813,372,809,387,803,399,793],[295,615,310,620,325,625,340,624,350,612,362,602,375,593,390,589,405,591,419,598,431,608,443,618,454,629],[332,631,328,647,323,662,317,677,313,692,309,707,304,723,301,738,301,754,302,770,306,786,313,800,324,811,339,817],[157,688,158,703,160,719,164,735,169,750,174,765,180,779,188,793,197,806,207,819,218,831,229,842,241,853,253,863,266,872,279,882,292,891,305,900,318,909,331,919,343,929,354,940,364,953,373,966,381,979,392,991,403,982,412,969,421,956,431,943,442,932,454,921,467,912,480,902,493,893,506,884,519,875,531,865,544,855,556,845,567,833,578,822,588,809,597,796,605,783,613,768,618,754,623,738,627,723,629,707,630,691],[395,802,412,807,428,811,445,815],[679,833,679,817,677,801,676,785,676,769,676,753,677,737,677,721,677,705,677,689,674,673,671,657,668,642,663,626,657,611,652,596,646,581,641,566,639,550,642,535,649,520,656,506,663,491,669,476,671,460,671,444,667,429,660,414,650,402,639,391,624,384,608,384,593,388,579,396,566,405,554,415,541,425,525,429,510,426,494,422,479,418,463,415,447,415,431,416,415,419,399,421,383,421,368,419,352,416,336,414,320,415,304,419,289,423,273,428,257,429,243,422,231,412,218,402,205,393,191,386,175,383,159,386,145,394,134,406,125,419,119,433,116,449,118,465,121,481,126,496,133,510,141,524,147,539,149,555,145,570,139,585,133,600,127,615,123,630,118,646,115,662,112,677,111,693,110,709,110,725,110,742,111,758,112,774,111,790,110,806,109,822,112,837],[377,707,393,705,408,706,422,714,431,728,429,744,415,741,415,754,408,768,395,778,382,770,372,757,378,742,363,746,356,731,363,716,377,707]];
  const HEAD = 9, bearPath = (pts) => { const p = new Path2D(); for (let i = 0; i < pts.length; i += 2) i ? p.lineTo(pts[i], pts[i + 1]) : p.moveTo(pts[0], pts[1]); return p; };
  const BEAR_LINES = BEAR.map(bearPath);

  const now = new Date(), PHASE = Astronomy.MoonPhase(now);
  const MOON = sprite(400, 400, (g) => {
    g.translate(200, 200);
    g.fillStyle = "#2b2434"; g.beginPath(); g.arc(0, 0, 190, 0, TAU); g.fill();
    g.save();
    if (PHASE > 180) g.scale(-1, 1);
    g.clip(new Path2D(moonLitPath(PHASE, 190)));
    const r = g.createRadialGradient(60, -50, 20, 0, 0, 200);
    r.addColorStop(0, "#fff3d3"); r.addColorStop(0.7, "#e6cf9d"); r.addColorStop(1, "#b99a62");
    g.fillStyle = r; g.fillRect(-200, -200, 400, 400);
    for (let i = 0; i < 26; i++) {
      const a = rnd(i) * TAU, d = Math.sqrt(rnd(i + 40)) * 170, s = 10 + rnd(i + 80) ** 2 * 60;
      const X = Math.cos(a) * d, Y = Math.sin(a) * d, m = g.createRadialGradient(X, Y, 0, X, Y, s);
      m.addColorStop(0, "rgba(120,92,60,.28)"); m.addColorStop(0.75, "rgba(120,92,60,.16)"); m.addColorStop(1, "rgba(120,92,60,0)");
      g.fillStyle = m; g.fillRect(X - s, Y - s, s * 2, s * 2);
    }
    g.restore();
    g.strokeStyle = gold(0.5); g.lineWidth = 2; g.beginPath(); g.arc(0, 0, 190, 0, TAU); g.stroke();
  });
  const GLYPH = Array.from({ length: 12 }, (_, k) => sprite(64, 64, (g) => {
    g.font = '44px "Noto Sans Symbols","Segoe UI Symbol",serif'; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#dcc089";
    g.fillText(String.fromCodePoint(0x2648 + k) + VS, 32, 35);
  }));
  const zodiacRing = () => sprite(720, 720, (g) => {
    g.translate(360, 360); g.strokeStyle = gold(0.9);
    [[355, 3], [340, 1.2], [272, 2.4]].forEach(([r, w]) => { g.lineWidth = w; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke(); });
    for (let k = 0; k < 144; k++) {
      const a = k / 144 * TAU, big = k % 12 === 0;
      g.lineWidth = big ? 2.4 : 1.3; g.globalAlpha = big ? 1 : 0.55; g.beginPath();
      g.moveTo(Math.cos(a) * (big ? 272 : 340), Math.sin(a) * (big ? 272 : 340)); g.lineTo(Math.cos(a) * 355, Math.sin(a) * 355); g.stroke();
    }
    g.globalAlpha = 1;
    GLYPH.forEach((s, k) => { g.save(); g.rotate(-(k + 0.5) / 12 * TAU); g.translate(0, -306); g.drawImage(s, -31, -31, 62, 62); g.restore(); });
  });

  // ── Three living scenes, each drawn in a box w by h; hot (0 to 1) is a finger or mouse on it ──
  const small = (img, k) => sprite(img.width * k, img.height * k, (g, w, h) => { g.imageSmoothingQuality = "high"; g.drawImage(img, 0, 0, w, h); });
  function skyScene() {
    const full = zodiacRing(), half = small(full, 0.5), rings = [full, half, small(half, 0.5)];
    const PL = [[0.3, 0.00062, 1.5, "#d8c3a0"], [0.45, 0.00043, 2.2, "#f0dcae"], [0.61, 0.0003, 2.1, "#b9c3d6"], [0.76, 0.0002, 1.8, "#cf8f6a"], [0.93, 0.00012, 3, "#dcb983"]]
      .map(([r, v, s, c], k) => ({ r, v, s, c, a: k * 2.3 + 0.6 }));
    let spin = 0;
    return (x, w, h, t, dt, hot) => {
      const go = dt * (1 + hot * 3.2), cx = w / 2, cy = h * (h > w * 1.15 ? 0.53 : 0.5), R = Math.min(w, h) * 0.475, r = R * 0.75, k = Math.min(w, h) / 120;
      spin += go * 0.00009;
      stamp(x, WARM, cx, cy, R * 2.3, R * 2.3, 0.3 + hot * 0.25);
      for (let i = 0; i < 30; i++) { x.fillStyle = pale((0.25 + 0.5 * rnd(i + 3)) * (0.55 + 0.45 * Math.sin(t / 800 + i * 2))); x.fillRect(rnd(i + 12) * w, rnd(i + 70) * h, 1.1, 1.1); }
      x.save(); x.translate(cx, cy); x.rotate(-spin); x.globalAlpha = 0.8 + hot * 0.2; x.drawImage(R * 4 > 360 ? rings[0] : R * 4 > 180 ? rings[1] : rings[2], -R, -R, R * 2, R * 2); x.restore(); x.globalAlpha = 1;
      PL.forEach((p) => { p.a -= go * p.v; p.x = cx + Math.cos(p.a) * p.r * r; p.y = cy + Math.sin(p.a) * p.r * r; });
      // a line lights between two planets as they come into aspect
      for (let i = 0; i < PL.length; i++) for (let j = i + 1; j < PL.length; j++) {
        const d = Math.abs(((PL[i].a - PL[j].a) / TAU * 360 % 360 + 540) % 360 - 180), near = Math.min(...[60, 90, 120, 180].map((a) => Math.abs(d - a)));
        if (near > 9) continue;
        x.strokeStyle = pale((1 - near / 9) * 0.75); x.lineWidth = 0.7 * k; x.beginPath(); x.moveTo(PL[i].x, PL[i].y); x.lineTo(PL[j].x, PL[j].y); x.stroke();
      }
      x.lineWidth = 0.6;
      for (const p of PL) {
        x.strokeStyle = gold(0.2); x.beginPath(); x.arc(cx, cy, p.r * r, 0, TAU); x.stroke();
        for (let s = 0; s < 7; s++) { x.strokeStyle = pale(0.5 * (1 - s / 7)); x.beginPath(); x.arc(cx, cy, p.r * r, p.a + s * 0.11, p.a + (s + 1) * 0.11); x.stroke(); }
      }
      // the Sun: long and short rays, breathing
      x.save(); x.translate(cx, cy); x.rotate(spin * 3);
      stamp(x, GLOW, 0, 0, r * 0.75, r * 0.75, 0.95);
      x.strokeStyle = pale(0.85); x.lineWidth = 0.8 * k; x.beginPath();
      for (let s = 0; s < 16; s++) { const a = s / 16 * TAU, l = r * (s % 2 ? 0.14 : 0.19 + 0.02 * Math.sin(t / 600)); x.moveTo(Math.cos(a) * r * 0.105, Math.sin(a) * r * 0.105); x.lineTo(Math.cos(a) * l, Math.sin(a) * l); }
      x.stroke(); x.fillStyle = "#fff0cd"; x.beginPath(); x.arc(0, 0, r * 0.08, 0, TAU); x.fill(); x.restore();
      PL.forEach((p, i) => {
        const s = p.s * k;
        x.fillStyle = p.c; x.beginPath(); x.arc(p.x, p.y, s, 0, TAU); x.fill();
        x.fillStyle = "rgba(18,14,26,.6)"; x.beginPath(); x.arc(p.x, p.y, s, p.a - Math.PI / 2, p.a + Math.PI / 2); x.fill();
        if (i === 4) { x.strokeStyle = pale(0.9); x.lineWidth = 0.7 * k; x.beginPath(); x.ellipse(p.x, p.y, s * 1.9, s * 0.6, -0.4, 0, TAU); x.stroke(); }
        if (i === 2) { const a = t / 700; x.fillStyle = "#fff"; x.beginPath(); x.arc(p.x + Math.cos(a) * s * 2.1, p.y + Math.sin(a) * s * 2.1, s * 0.33, 0, TAU); x.fill(); }
      });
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
    if (home.hidden || document.hidden || sheetCovers()) return;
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

  // Flying in: the scene grows out of its frame until it fills the screen, then clears to the page.
  let flying = false;
  const cover = (ms, draw, k) => {
    flying = true;
    const c = el("canvas", "fly"), r = LITE ? 1 : PX(1.5), W = innerWidth, H = innerHeight;
    c.width = W * r; c.height = H * r; document.body.append(c);
    const x = c.getContext("2d"); x.setTransform(r, 0, 0, r, 0, 0);
    let t0 = 0, prev = 0, opened = false;
    requestAnimationFrame(function step(t) {
      t0 ||= t; const p = Math.min(1, (t - t0) / ms), dt = prev ? Math.min(50, t - prev) : 16; prev = t;
      x.clearRect(0, 0, W, H); draw(x, W, H, p, t, dt);
      const veil = clamp((p - 0.7) / 0.3); x.globalAlpha = veil; x.fillStyle = "#15131c"; x.fillRect(0, 0, W, H); x.globalAlpha = 1;
      if (p < 1) { requestAnimationFrame(step); return; }
      if (!opened) { opened = true; openPart(k); c.style.opacity = 0; setTimeout(() => { c.remove(); flying = false; }, 480); }
    });
  };
  const flyInto = (k, box, path) => {   // box: {x, y, w, h} on screen; path(ctx, w, h) its outline
    const S = Math.max(innerWidth / box.w, innerHeight / box.h) * 1.9;
    cover(720, (x, W, H, p, t, dt) => {
      const e = p * p * (1.6 - 0.6 * p), s = S ** e, m = out(clamp(p * 1.25));
      const cx = box.x + box.w / 2 + (W / 2 - box.x - box.w / 2) * m, cy = box.y + box.h / 2 + (H / 2 - box.y - box.h / 2) * m;
      const sunUp = Math.sin(clamp(p * 1.15) * Math.PI); stamp(x, GLOW, cx, cy, box.w * s * 2.6, box.h * s * 2.6, sunUp); stamp(x, WARM, cx, cy, box.w * s * 3.4, box.h * s * 3.4, sunUp * 0.9);
      x.save(); x.translate(cx, cy); x.scale(s, s); x.translate(-box.w / 2, -box.h / 2);
      path(x, box.w, box.h); x.fillStyle = "#19131f"; x.fill(); x.save(); x.clip(); PARTS[k][2](x, box.w, box.h, t, dt, 1); x.restore();
      path(x, box.w, box.h); x.strokeStyle = gold(0.9); x.lineWidth = 1.2 / Math.sqrt(s); x.stroke(); x.restore();
    }, k);
  };
  const press = (k, fly) => buttons[k].addEventListener("click", () => { if (flying) return; if (calm) openPart(k); else fly(); });

  // ── The Tarot and dream circles, in the same fine line as the Astrology one ──
  // Tarot: one card turning in the dark, a new face each time round, inside a ring of 22 stars (the Major Arcana).
  const MOONLET = small(small(MOON, 0.5), 0.5);
  // Four faces drawn in the same line as the bear: Star, Moon, Sun, World.
  const sharp = (img) => { const all = [img, small(img, 0.5)]; all.push(small(all[1], 0.5)); return (want) => (want > all[1].width ? all[0] : want > all[2].width ? all[1] : all[2]); };
  const face = (draw) => sharp(sprite(CW * 2, CH * 2, (g) => {
    g.scale(2, 2); g.lineCap = g.lineJoin = "round";
    const f = g.createLinearGradient(0, 0, 0, CH); f.addColorStop(0, "#2b2036"); f.addColorStop(1, "#1d1628");
    g.fillStyle = f; g.beginPath(); g.roundRect(3, 3, CW - 6, CH - 6, 15); g.fill();
    g.strokeStyle = "#e3c68e"; g.lineWidth = 5; g.stroke(); g.globalAlpha = 0.45; g.lineWidth = 2; g.beginPath(); g.roundRect(14, 14, CW - 28, CH - 28, 9); g.stroke(); g.globalAlpha = 1;
    g.translate(CW / 2, CH / 2); g.fillStyle = "#f3dfae"; g.lineWidth = 4.5; draw(g);
  }));
  const rays = (g, n, r1, r2, r3) => { g.beginPath(); for (let i = 0; i < n; i++) { const a = i / n * TAU - Math.PI / 2, l = i % 2 ? r3 : r2; g.moveTo(Math.cos(a) * r1, Math.sin(a) * r1); g.lineTo(Math.cos(a) * l, Math.sin(a) * l); } g.stroke(); };
  const starAt = (g, X, Y, R, r) => { g.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU - Math.PI / 2, d = i % 2 ? r : R; g.lineTo(X + Math.cos(a) * d, Y + Math.sin(a) * d); } g.closePath(); g.fill(); };
  const LINE_FACES = [
    (g) => { starAt(g, 0, 0, 66, 13); rays(g, 8, 26, 0, 46); for (const [a, b] of [[-48, -100], [48, -100], [0, -122], [-48, 100], [48, 100], [0, 122]]) starAt(g, a, b, 13, 3.5); },
    (g) => { g.beginPath(); g.arc(0, 0, 54, 0.85, TAU - 0.85); g.arc(31, 0, 41, TAU - 1.7, 1.7, true); g.closePath(); g.fill(); starAt(g, 26, 0, 17, 4.5); for (const [a, b] of [[0, -108], [0, 108], [-44, 88], [44, -88]]) starAt(g, a, b, 13, 3.5); },
    (g) => { g.beginPath(); g.arc(0, 0, 29, 0, TAU); g.fill(); g.beginPath(); g.arc(0, 0, 39, 0, TAU); g.stroke(); rays(g, 24, 48, 74, 60); for (const b of [-116, 116]) starAt(g, 0, b, 14, 4); },
    (g) => { g.beginPath(); g.ellipse(0, 0, 58, 92, 0, 0, TAU); g.stroke(); g.beginPath(); g.ellipse(0, 0, 46, 78, 0, 0, TAU); g.lineWidth = 2; g.stroke(); starAt(g, 0, 0, 36, 9); for (const [a, b] of [[-58, -118], [58, -118], [-58, 118], [58, 118]]) starAt(g, a, b, 11, 3); },
  ].map(face);
  const dotRing = (x, cx, cy, r, n, turn, size, lit) => {
    for (let i = 0; i < n; i++) { const a = i / n * TAU + turn, l = lit(i); x.fillStyle = pale(0.28 + 0.72 * l); x.beginPath(); x.arc(cx + Math.sin(a) * r, cy - Math.cos(a) * r, size * (0.75 + l * 0.8), 0, TAU); x.fill(); }
  };
  const hair = (x, cx, cy, r, a, lw = 0.8) => { x.strokeStyle = gold(a); x.lineWidth = lw; x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.stroke(); };
  function oneCard() {
    let T = 0.2, spin = 0;
    return (x, w, h, t, dt, hot) => {
      T += dt * (0.00042 + hot * 0.0006); spin += dt * 0.00004 * (1 + hot * 3);
      const cx = w / 2, cy = h / 2, R = Math.min(w, h) * 0.475, k = R / 57;
      stamp(x, WARM, cx, cy, R * 2.1, R * 2.1, 0.3 + hot * 0.25);
      hair(x, cx, cy, R, 0.85, 0.9); hair(x, cx, cy, R * 0.86, 0.3, 0.7);
      const at = (T * 1.3) % 22;
      dotRing(x, cx, cy, R * 0.93, 22, spin, 0.75 * k, (i) => { const d = Math.min(Math.abs(i - at), 22 - Math.abs(i - at)); return Math.max(0, 1 - d / 2.2); });
      // fine rays behind the card, long and short, breathing
      x.strokeStyle = gold(0.42 + hot * 0.3); x.lineWidth = 0.6; x.beginPath();
      for (let i = 0; i < 32; i++) { const a = i / 32 * TAU - spin * 1.5, l = R * (i % 2 ? 0.66 : 0.76 + 0.03 * Math.sin(t / 900 + i)); x.moveTo(cx + Math.cos(a) * R * 0.5, cy + Math.sin(a) * R * 0.5); x.lineTo(cx + Math.cos(a) * l, cy + Math.sin(a) * l); }
      x.stroke();
      const a = T - 0.42 * Math.sin(2 * T), c = Math.cos(a), n = Math.floor((T + Math.PI / 2) / TAU), ch = R * 1.16, pic = c > 0 ? LINE_FACES[n % 4](ch * CW / CH * 2) : BACK.lit && (BACK.sharp ||= sharp(BACK.lit))(ch * CW / CH * 2);   // (slow while it faces you, quick on its edge)
      if (pic) { const cw = Math.max(0.8, ch * CW / CH * Math.abs(c)), y = cy + Math.sin(t / 1400) * R * 0.025; stamp(x, DARK, cx, y, cw * 1.9 + R * 0.3, ch * 1.5, 1); x.drawImage(pic, cx - cw / 2, y - ch / 2, cw, ch); }
    };
  }
  // Dreams: the bear asleep in a single gold line, tonight's Moon over it, inside a ring of the Moon's 28 days.
  function dreamCircle() {
    let spin = 0;
    return (x, w, h, t, dt, hot) => {
      spin += dt * 0.00003 * (1 + hot * 3);
      const cx = w / 2, cy = h / 2, R = Math.min(w, h) * 0.475, k = R / 57, breath = Math.sin(t / 1600);
      stamp(x, WARM, cx, cy - R * 0.2, R * 2, R * 2, 0.28 + hot * 0.25 + breath * 0.04);
      hair(x, cx, cy, R, 0.85, 0.9); hair(x, cx, cy, R * 0.86, 0.3, 0.7);
      const tonight = PHASE / 360 * 28;
      dotRing(x, cx, cy, R * 0.93, 28, spin, 0.7 * k, (i) => (Math.abs(i - Math.round(tonight) % 28) < 0.5 ? 1 : 0.5 - 0.5 * Math.cos(i / 28 * TAU)) * 0.85);
      for (let i = 0; i < 16; i++) { const a = rnd(i) * TAU, d = Math.sqrt(rnd(i + 50)) * R * 0.8; x.fillStyle = pale((0.2 + 0.5 * rnd(i + 3)) * (0.55 + 0.45 * Math.sin(t / 800 + i * 2))); x.fillRect(cx + Math.cos(a) * d, cy + Math.sin(a) * d, 1, 1); }
      const mr = R * 0.2, my = cy - R * 0.56;
      stamp(x, GLOW, cx, my, mr * 5, mr * 5, 0.75 + breath * 0.1); x.drawImage(k > 2 ? MOON : MOONLET, cx - mr, my - mr, mr * 2, mr * 2);
      const s = R * 1.0 / 570 * (1 + breath * 0.012);
      x.save(); x.translate(cx, cy + R * 0.2 - breath * R * 0.012); x.scale(s, s); x.translate(-393, -690);
      x.lineCap = x.lineJoin = "round"; x.lineWidth = (0.95 + k * 0.12) / s; x.strokeStyle = `rgb(${212 + 30 * hot | 0},${181 + 40 * hot | 0},${122 + 55 * hot | 0})`; BEAR_LINES.forEach((p) => x.stroke(p)); x.restore();
      for (let i = 0; i < 7; i++) { const p = (t * (0.00005 + rnd(i) * 0.00004) + rnd(i + 31)) % 1; spark(x, cx + Math.sin(p * 6 + i) * R * (0.12 + p * 0.4), cy - R * 0.1 - p * R * 0.72, (1.8 + rnd(i + 2) * 2.6) * Math.sqrt(k), Math.sin(p * Math.PI) * (0.55 + hot * 0.4)); }
    };
  }
  PARTS[0][2] = oneCard(); PARTS[2][2] = dreamCircle();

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
    const prog = (v, fr) => { const p = gl.createProgram(); for (const [k, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, fr]]) { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error("Error: shader", gl.getShaderInfoLog(o)); gl.attachShader(p, o); } gl.linkProgram(p); const u = {}; return { p, u: (n) => (n in u ? u[n] : (u[n] = gl.getUniformLocation(p, n))) }; };
    const ACROSS = 2048, STRIPS = 16;
    let gas, pts, bake, lay, quad, seeds, slots, cloud;
    const buf = (arr) => { const o = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, o); gl.bufferData(gl.ARRAY_BUFFER, arr, gl.STATIC_DRAW); return o; };
    const start = () => {
      gas = prog(VS, FS); pts = prog(PV, PF); bake = prog(VS, BAKE); lay = prog(VS, LAY);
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
        if (gl.isContextLost()) return false; if (slotOf(name)) return true;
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
  let G = null, t0 = 0, turnTo = null, lean = [0, 0], leanTo = [0, 0];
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
    if (calm) { t0 = -1e6; if (!prepare(world)) for (let i = 0; i < 40 && !prepare(world); i++); } else if (!t0) { if (!prepare(world)) return; t0 = t + 200; }   // (nothing lights up until the galaxy is ready behind it)
    const age = t - t0;
    // if the device can't keep its own usual pace, the galaxy is drawn a step less finely (never blocky)
    if (dt > 0 && dt < 60) { run12[0] += dt; if (++run12[1] === 12) { const pace = run12[0] / 12; run12 = [0, 0]; usual = Math.min(usual, pace); if (age > 4000 && !before && !flying) { slow = pace > usual * 1.5 ? slow + 1 : 0; if (slow > 9 && level < 2) { level++; slow = 0; } } } }
    if (calm || t - looked > 400) { looked = t; if (!day && (!todaysCard() || $("cotd").classList.contains("named"))) change(worldOf(todaysCard())); }
    if (wanted) change(wanted); else if (!before) prepare(world);
    const f = before ? clamp((t - since) / 4200) : 1; if (f === 1) before = null;
    const now2 = G.make(world), old = before && G.make(before), W = WORLDS[world], CORE = "#fff1d2";
    const wake = (from, ms) => (calm ? 1 : clamp((age - from) / ms));
    lean = lean.map((l, i) => l + (leanTo[i] - l) * Math.min(1, dt / 500));
    let base = 0, pull = 0;
    if (turnTo) { const p = clamp((t - turnTo.t) / (turnTo.k ? 600 : 260)); base = -io(p) * turnTo.k * step; pull = io(p); if (p === 1 && !turnTo.done) { turnTo.done = true; turnTo.then(); } }
    const C = cy, P = (r, a) => [cx + Math.sin(a) * r, C - Math.cos(a) * r];

    // the light: a glow against the edge and two veils of streamers swaying across each other
    const dawn = out(wake(700, 3000)), b = 0.88 + 0.12 * Math.sin(t / 2700);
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
    for (let k = 0; k < 3; k++) { const a = Math.max(hot[k], turnTo?.k === k - 1 ? pull : 0); if (a < 0.02 || !paint) continue; const [X, Y] = P(R, (k - 1) * step + base); stamp(x, W.puff, X, Y, m * 6.4, m * 5.4, a * 0.6); }
    // the world itself, darker than the sky, hiding the stars behind it
    // and inside it, the galaxy
    if (GALAXY) {   // (its own canvas, just behind this one)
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
        wave0: before ? out(f) * 2.2 : -9, flare: before ? (1 - f) ** 1.4 * Math.min(1, f * 14) : 0, lift: out(wake(500, 3400)) * (1 + pull * 0.4), shapeA: S4(from2), shapeB: S4(to2), moodA: M4(from2), moodB: M4(to2),
        heart: m2(from2.heart, to2.heart), body: m2(from2.mid, to2.mid), edge: m2(from2.rim, to2.rim), knot: m2(from2.knot, to2.knot), deep: m2(from2.deep[0], to2.deep[0]), touch: [...touchAt] });

      // now and then a star dies in a flash, somewhere in the arms
      const T = 5200, n = Math.floor(t / T), u = (t % T) / 1700; if (u < 1 && paint) { const a = rnd(n) * TAU, d = 0.25 + rnd(n + 9) * 0.6, gy = Math.sin(a) * d, near2 = FAR / (FAR - gy * cs), X = hx + Math.cos(a) * d * near2 * span, Y = top0 + hy + gy * sn * near2 * span, z = Math.sin(Math.min(1, u * 4) * Math.PI / 2) * (1 - u) ** 1.5; stamp(x, W.puff, X, Y, 90 * z + 20, 90 * z + 20, z); spark(x, X, Y, 6 + 20 * z, z); }
      G.hub = [hx, top0 + hy];
    } else { G.hub = [cx, G.e.y0 + G.e.H * 0.6]; }
    if (!paint) return;
    dt = dtp;
    // stardust streams from its heart to the circle you touch
    for (let k = 0; k < 3; k++) {
      const a = hot[k] * (1 - pull); if (a < 0.02) continue; const [X, Y] = P(R, (k - 1) * step), [gx, gy] = G.hub;
      for (let i = 0; i < 44; i++) { const p = (t * 0.00034 * (0.7 + rnd(i) * 0.6) + rnd(i + 7)) % 1, q2 = 1 - p, bx = gx + (k - 1 || 0.5) * m * 1.5, by = gy + m * 0.5, wob = Math.sin(p * 9 + i) * 9 * Math.sin(p * Math.PI);
        const X1 = q2 * q2 * gx + 2 * q2 * p * bx + p * p * X + wob, Y1 = q2 * q2 * gy + 2 * q2 * p * by + p * p * Y + wob * 0.5; x.globalAlpha = a * Math.sin(p * Math.PI) * 0.95; x.fillStyle = i % 3 ? W.heart : W.mid; x.beginPath(); x.arc(X1, Y1, 0.7 + rnd(i + 3) * 1.1, 0, TAU); x.fill(); }
      x.globalAlpha = 1;
    }
    // its edge: first a point of light, then a thread running out both ways
    const run = out(wake(0, 1900)), from = sun - run * (vis + sun), to = sun + run * (vis - sun);
    x.strokeStyle = now2.line; x.lineWidth = 1.3; x.beginPath(); x.arc(cx, C, R, from - Math.PI / 2, to - Math.PI / 2); x.stroke();
    const flash = Math.sin(wake(0, 1500) * Math.PI), [sx, sy] = P(R, sun), glow = 0.7 + 0.3 * Math.sin(t / 1900);
    stamp(x, GLOW, sx, sy, 74, 74, wake(0, 300) * 0.75 * glow); stamp(x, W.puff, sx, sy, 340, 340, flash);
    spark(x, sx, sy, 13 + 4 * glow + flash * 34, wake(0, 300) * (0.8 * glow + flash));
    // dust lifting off into the light
    for (let i = 0; i < 22; i++) { const p = (t * (0.000022 + rnd(i) * 0.000022) + rnd(i + 3)) % 1, [X, Y] = P(R + 3 + p * (m + 46), (rnd(i + 60) * 2 - 1) * vis * 0.85 + p * 0.03); x.globalAlpha = Math.sin(p * Math.PI) * 0.75 * dawn; x.fillStyle = CORE; x.beginPath(); x.arc(X, Y, 0.45 + rnd(i + 4) * 0.75, 0, TAU); x.fill(); }
    x.globalAlpha = 1;

    const names = [];
    for (let k = 0; k < 3; k++) {
      const A = (k - 1) * step + base, [X0, Y0] = P(R, A), come = out(wake(1000 + Math.abs(A - sun) / step * 260, 1700)), mine = turnTo?.k === k - 1, show = come * (turnTo && !mine ? 1 - pull * 0.9 : 1), heat = Math.max(hot[k], mine ? pull : 0);
      if (show < 0.01 || (mine && turnTo.done)) continue;   // (once it flies, the big one takes over)
      const X = X0 + lean[0] * 3 * (1 - pull), Y = Y0 + (1 - come) * m * 0.7 + Math.sin(t / 2300 + k * 2) * 1.6 * (1 - pull) + lean[1] * 2 * (1 - pull), r = m * (1 + heat * 0.06), side = m * 2.1;
      x.globalAlpha = show; x.fillStyle = "#0f0c15"; x.beginPath(); x.arc(X, Y, r * 0.99, 0, TAU); x.fill(); x.globalAlpha = 1;
      const pic = G.pics[k], px = pic.getContext("2d");   // (drawn aside first, so it can fade in whole)
      if (show < 0.99) { px.clearRect(0, 0, side, side); PARTS[k][2](px, side, side, t, dt, heat); stamp(x, pic, X, Y, side * r / m, side * r / m, show); }
      else { x.save(); x.translate(X, Y); x.scale(r / m, r / m); x.translate(-side / 2, -side / 2); PARTS[k][2](x, side, side, t, dt, heat); x.restore(); }
      // the light catches the side of it that faces the Sun
      const to2 = Math.abs(A - sun) * R < m ? -Math.PI / 2 : Math.atan2(sy - Y, sx - X) - (sx < X ? -0.5 : 0.5);
      x.lineCap = "round"; for (let n = 0; n < 5; n++) { x.globalAlpha = show * (0.16 + heat * 0.1) * b; x.strokeStyle = CORE; x.lineWidth = 0.7 + n * 0.32; x.beginPath(); x.arc(X, Y, r * 0.998, to2 - 1.25 + n * 0.25, to2 + 1.25 - n * 0.25); x.stroke(); }
      names.push([k, A, show, heat]);
    }
    const key = names.map((o) => o.map((n) => n.toFixed(2))).join() + pull.toFixed(2) + document.fonts.status;
    if (key !== wordsAre) { wordsAre = key; const x = G.ink; x.clearRect(0, 0, w, h); for (const [k, A, show, heat] of names) {
      const [nx, ny] = P(R - m - type * 0.9, A); for (let n = 0; n < 3; n++) { x.save(); x.translate(nx, ny); x.rotate(A); stamp(x, INK, 0, 0, m * (3.4 - n * 0.3), type * (4.4 - n * 0.7), show * (1 - pull)); x.restore(); }
      x.font = `${type}px "IM Fell English SC", serif`; x.textAlign = "center"; x.textBaseline = "alphabetic"; x.fillStyle = heat > 0.3 ? "#fbecc6" : "#e6ca90";
      const s = PARTS[k][1], rr = R - m - type * 1.2, wide = [...s].map((ch) => x.measureText(ch).width + type * 0.08); let a = A - wide.reduce((p, q2) => p + q2, 0) / 2 / rr;
      x.strokeStyle = "rgba(8,6,13,.62)"; x.lineWidth = type * 0.24; x.lineJoin = "round";
      x.globalAlpha = show * (1 - pull * 0.6);
      [...s].forEach((ch, n) => { a += wide[n] / 2 / rr; const [lx, ly] = P(rr, a); x.save(); x.translate(lx, ly); x.rotate(a); x.strokeText(ch, 0, 0); x.fillText(ch, 0, 0); x.restore(); a += wide[n] / 2 / rr; });
      x.globalAlpha = 1;
    } }
  }, atHome, (w, full) => {
    const h = full - UP, m = clamp(Math.min(w * 0.114, h * 0.235), 32, 92), gap = Math.min(w * 0.342, m * 3.7), sag = Math.min(h * 0.11, gap * 0.17), R = (gap * gap + sag * sag) / 2 / sag, top = UP + 8, type = clamp(m * 0.28, 13.5, 22);
    const g0 = c.getContext("2d"), vis = Math.asin(Math.min(1, (w / 2 + 30) / R)), X = w / 2, cy = top + m + R, step = Math.asin(gap / R), sun = -step * 0.5, sunX = X + Math.sin(sun) * R, sunY = cy - Math.cos(sun) * R;
    const under = top + m * 2 + type * 1.75;
    G = { e: { w, full, y0: top + m, H: full - top - m, u: Math.max(120, (full - top - m) * 0.9), sx: sunX, sy: sunY }, R, m, step, cx: X, cy, top, type, vis, sun, under, room: full - under - 6 };
    G.pics = [0, 1, 2].map(() => sprite(Math.ceil(m * 4.2), Math.ceil(m * 4.2), (g) => g.scale(2, 2)));
    const page = (r, draw) => sprite(Math.ceil((w + SIDE * 2) * r), Math.ceil(full * r), (g) => { g.scale(r, r); g.translate(SIDE, 0); draw(g); });
    // strongest round the Sun, thinning away from it
    const around = (g, keep) => { g.globalCompositeOperation = "destination-in"; const s = g.createRadialGradient(sunX, sunY, 0, sunX, sunY, w * 0.8); [[0, 1], [0.3, 0.72], [0.65, 0.3], [1, keep]].forEach(([p, a]) => s.addColorStop(p, `rgba(0,0,0,${a})`)); g.fillStyle = s; g.fillRect(-SIDE, 0, w + SIDE * 2, full); };
    const reach = m + top - 2;
    const made = G.made = {}, ks = Math.min(devicePixelRatio || 1, 3); light.replaceChildren();   // (each world's pictures are drawn the first time it's needed)
    words.width = w * ks; words.height = full * ks; G.ink = words.getContext("2d"); G.ink.setTransform(ks, 0, 0, ks, 0, 0); wordsAre = "";
    if (GALAXY) Object.assign(GALAXY.cv.style, { top: `${top + m - 2 - UP}px`, height: `${full - top - m + 2}px` });
    G.make = (name) => made[name] ||= (() => {
      const LIGHT = WORLDS[name].light, deep = WORLDS[name].deep, line = g0.createRadialGradient(sunX, sunY, 0, sunX, sunY, w * 0.95);
      const pale2 = LIGHT.split(",").map((n) => Math.round(+n + (255 - n) * 0.45)).join(","); [[0, 1], [0.2, 0.9], [0.6, 0.55], [1, 0.2]].forEach(([p, a]) => line.addColorStop(p, `rgba(${pale2},${a})`));
      const sheet = [page(0.5, (g) => {
      const s = g.createRadialGradient(X, cy, R - 2, X, cy, R + reach); [[0, 0.75], [0.03, 0.46], [0.1, 0.25], [0.25, 0.12], [0.5, 0.045], [1, 0]].forEach(([p, a]) => s.addColorStop(p, `rgba(${LIGHT},${a})`));
      g.fillStyle = s; g.fillRect(-SIDE, 0, w + SIDE * 2, full); around(g, 0.1);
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
    buttons.forEach((b, k) => { const A = (k - 1) * step; Object.assign(b.style, { left: `${X + Math.sin(A) * (R - 12) - m - 4}px`, top: `${cy - Math.cos(A) * R - m - UP}px`, width: `${m * 2 + 8}px`, height: `${m * 2 + type * 1.8}px` }); });
  });
  v.always = true;
  // Tapped: the world turns it to the top, the Sun comes out behind it, and you pass through.
  buttons.forEach((_, k) => press(k, () => {
    flying = true;
    turnTo = { k: k - 1, t: performance.now(), then: () => {
      const r = c.getBoundingClientRect(), s = G.m * 1.05;
      flyInto(k, { x: r.left + G.cx - s, y: r.top + G.top + G.m - s, w: s * 2, h: s * 2 }, (x, w, h) => { x.beginPath(); x.arc(w / 2, h / 2, w * 0.475, 0, TAU); });
      setTimeout(() => { turnTo = null; t0 = performance.now() + 100; }, 1200);
    } };
  }));

  // ── The Tarot page: the turning cards, large, over the five spreads ──
  const show = $("tarotShow");
  const big = oneCard(), sv = view(show, (x, t, dt) => big(x, sv.w, sv.h, t, dt, 0.25), atTarot);

  const go = (place) => { home.dataset.place = place; scrollTo(0, 0); dispatchEvent(new Event("resize")); placeCotdWords(); };
  $("tarotBack").addEventListener("click", () => go("home"));
  requestAnimationFrame(tick);
})();
