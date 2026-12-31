// The card of the day's fan, before it is revealed: five empty, see-through
// cards, each one thin gold line, with the seven stars of the Great Bear
// lying across them. (Picked from labs/card-back-clear-mockups.html, 4.)
//
// The cards themselves are still js/home.js's own (.fd-card): they float, take
// the taps and turn over. Only what shows of their backs is drawn here, all on
// one canvas, so that a card can hide the lines of the cards behind it and
// still let the sky through. As the card of the day turns, its own back takes
// over (.fd-card.turned .cback in style.css); the others' go to dust
// (dustToWords in js/home.js, which takes their pictures from here).
const bearFan = (() => {
  // LK: main, fine (line thickness in px on a computer), glow (0 to 1), ink (colour); LK.on false = as in the app.
  const lkFit = (size) => Math.min(1, Math.sqrt(size / 300));
  // One stroke, with its soft light (if any) as two wider, fainter strokes under it. per: px for each unit of the drawing.
  const lkStroke = (x, path, per = 1) => { const go = () => path ? x.stroke(path) : x.stroke(); if (LK.on && LK.glow) { const w = x.lineWidth, a = x.globalAlpha; for (const [more, f] of [[9, 0.09], [4.5, 0.16]]) { x.lineWidth = w + more / per; x.globalAlpha = a * f * LK.glow; go(); } x.lineWidth = w; x.globalAlpha = a; } go(); };

  const TAU = Math.PI * 2, Q = Math.PI / 2, HALF = 0.5 * 54 / 92, MID = 2;
  const GOLD = "#ead3a0", PALE = "#fff3d2";
  const deck = $("floatDeck");

  // A card is 1 tall, with its middle at 0, 0.
  const R = 0.028, EDGE = [[-1, -1, 2], [1, -1, 3], [1, 1, 0], [-1, 1, 1]].flatMap(([sx, sy, k]) =>
    Array.from({ length: 7 }, (_, i) => { const a = (k + i / 6) * Q; return [sx * (HALF - R) + Math.cos(a) * R, sy * (0.5 - R) + Math.sin(a) * R]; }));
  // The Bear's stars: where each lies in the fan (in card heights, from the
  // middle card's middle), the card that carries it, and its size.
  const BEAR = [[-0.71, -0.16, 0, 0.047], [-0.47, -0.29, 1, 0.047], [-0.27, -0.21, 2, 0.047], [-0.02, -0.14, 3, 0.036], [0.05, 0.14, 4, 0.047], [0.45, 0.17, 4, 0.047], [0.52, -0.16, 4, 0.047]];
  const LINKS = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3]];
  const rad = (i) => (FD_ANGLES[i] * Math.PI) / 180;
  // The same stars, each on its own card (which turns about a point its own
  // height below its middle).
  const ON = BEAR.map(([u, v, i]) => { const a = rad(i), y = v - 1; return [u * Math.cos(a) + y * Math.sin(a), y * Math.cos(a) - u * Math.sin(a) + 1]; });

  const edge = (x, H) => { x.beginPath(); for (const [u, v] of EDGE) x.lineTo(u * H, v * H); x.closePath(); };
  // Rubs out what's behind a card: the sky under the canvas still shows.
  const hollow = (x, H) => { edge(x, H); x.globalAlpha = 1; x.globalCompositeOperation = "destination-out"; x.fill(); x.globalCompositeOperation = "source-over"; };
  const outline = (x, H, a) => { edge(x, H); x.globalAlpha = a; x.strokeStyle = LK.on ? LK.ink : GOLD; lkStroke(x); };
  const star = (x, X, Y, r, a) => {
    x.globalAlpha = a; x.fillStyle = PALE; x.beginPath();
    for (let i = 0; i < 8; i++) { const k = i % 2 ? r * 0.17 : r; x.lineTo(X + Math.sin(i * Q / 2) * k, Y - Math.cos(i * Q / 2) * k); }
    x.closePath(); x.fill();
  };
  const twinkle = (t, n) => (calm ? 0.9 : 0.72 + 0.28 * Math.sin(t * 0.0009 + n * 1.9));

  // One card's back as a picture `H` tall (k dots to the point), without what
  // the cards lying over it hide: for the dust.
  function picture(i, H, k) {
    const c = document.createElement("canvas"), W = H * HALF * 2;
    c.width = Math.ceil(W * k); c.height = Math.ceil(H * k);
    const x = c.getContext("2d");
    x.setTransform(k, 0, 0, k, (W / 2) * k, (H / 2) * k);
    x.lineWidth = LK.on ? LK.main * 2 : 2.2;   // (half of it falls outside the picture)
    outline(x, H, 0.6);
    BEAR.forEach((s, n) => { if (s[2] === i) star(x, ON[n][0] * H, ON[n][1] * H, s[3] * H, 0.9); });
    for (let j = i + 1; j < FD_ANGLES.length; j++) {
      if (j === MID) continue;   // (it has risen in front)
      x.save();
      x.translate(0, H); x.rotate(rad(j) - rad(i)); x.translate(0, -H);
      hollow(x, H);
      x.restore();
    }
    return c;
  }

  const cv = document.createElement("canvas");
  cv.className = "bear-fan";
  cv.setAttribute("aria-hidden", "true");
  // Each card: how far it has faded in, risen under the mouse, drawn back
  // while another is under it, and been lifted for the reveal.
  let cards = [], over = -1, last = 0, H = 0, W = 0, joined = 1, rise = 0, midBob = 0, sink = 0, blank = false;
  const gather = () => {
    cards = [...deck.querySelectorAll(".fd-card")].map((el) => {
      const bob = el.querySelector(".fd-bob");
      return { el, bob, by: parseFloat(bob.style.getPropertyValue("--bob")) || 0, anim: null, seen: calm ? 1 : 0, up: 0, small: 0 };
    });
    joined = 1; rise = 0; midBob = 0; over = -1;
    deck.append(cv);   // (after the cards, so they keep their places)
  };
  // How far a card's own floating (fd-bob in style.css) has moved it just now.
  const floated = (c) => {
    if (calm) return 0;
    if (!c.anim || c.anim.playState === "idle") c.anim = c.bob.getAnimations().find((a) => a.animationName?.startsWith("fd-bob")) || null;
    const p = c.anim?.effect.getComputedTiming().progress;
    if (p == null) return 0;
    const f = p < 0.5 ? p * 2 : 2 - p * 2;
    return c.by * f * f * (3 - 2 * f);
  };

  // The deck's size, told when it changes (never measured while drawing).
  new ResizeObserver(() => { H = cards[MID]?.el.offsetHeight || 0; W = deck.clientWidth; last = 0; }).observe(deck);

  function draw(t, dt) {
    const r = Math.min(devicePixelRatio || 1, 2), w = Math.ceil(H * 1.9 + 24), h = Math.ceil(H * 1.44 + 24);
    const cw = Math.round(w * r), ch = Math.round(h * r);
    if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; }
    const left = `${((W - w) / 2).toFixed(1)}px`;
    if (cv.style.left !== left || cv.dataset.h !== `${H}`) {
      cv.dataset.h = H;
      Object.assign(cv.style, { left, bottom: `${(8 + H / 2 - h / 2).toFixed(1)}px`, width: `${w}px`, height: `${h}px` });   // (the cards stand 8px up from the deck's foot)
    }
    const x = cv.getContext("2d"), cx = w / 2, cy = h / 2;
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.clearRect(0, 0, cw, ch); x.setTransform(r, 0, 0, r, 0, 0);
    x.lineWidth = LK.on ? LK.main * lkFit(H * 1.15) : 1.1; x.lineJoin = x.lineCap = "round";

    const ease = (v, to, pace) => (calm ? to : v + (to - v) * Math.min(1, dt / pace));
    const mid = cards[MID].el.classList, lifted = mid.contains("lift"), turned = mid.contains("turned");
    joined = ease(joined, lifted ? 0 : 1, 160);
    rise = calm ? +lifted : Math.min(1, rise + (lifted ? dt / 600 : 0));
    sink = parseFloat(deck.style.getPropertyValue("--sink")) || 0;   // (how far the card that rises also moves down: js/home-three.js)
    const waiting = !document.documentElement.classList.contains("back-ready");
    const at = [];   // (each star on the canvas, for the thread)
    const order = lifted ? [0, 1, 3, 4, MID] : [0, 1, 2, 3, 4];
    for (const i of order) {
      const c = cards[i], gone = c.el.classList.contains("gone"), isMid = i === MID;
      if (isMid && turned) continue;   // (its own back shows now, and its face)
      c.seen = calm ? 1 : Math.min(1, c.seen + (waiting || c.el.classList.contains("forming") ? 0 : dt / 500));
      c.up = ease(c.up, over === i && !lifted ? 1 : 0, 150);
      c.small = ease(c.small, over >= 0 && over !== i && !lifted ? 1 : 0, 150);
      let y = floated(c);
      if (isMid) { midBob = lifted ? ease(midBob, y, 200) : y; y = midBob; }   // (lifted, it floats to a new beat: eased into)
      const e = 1 - (1 - rise) ** 3, big = isMid ? 1 + 0.12 * e : 1;
      x.save();
      x.translate(cx, cy + y);
      if (isMid) { x.translate(0, H / 2 + (sink - 6) * e); x.scale(big, big); x.translate(0, -H / 2); }
      x.translate(0, H); x.rotate(rad(i)); x.scale(1 - 0.06 * c.small, 1 - 0.06 * c.small); x.translate(0, -H - 8 * c.up);
      const m = x.getTransform();
      hollow(x, H);
      if (!gone) {
        outline(x, H, c.seen * (LK.on ? 1 : 0.6 + 0.35 * c.up));
        BEAR.forEach((s, n) => {
          if (s[2] !== i) return;
          const [u, v] = ON[n], p = m.transformPoint(new DOMPoint(u * H, v * H));
          at[n] = [p.x / r, p.y / r, c.seen];
        });
      }
      x.restore();
    }
    // The stars stand upright over all the cards, joined by a thin thread;
    // it lets go as the card of the day rises.
    x.strokeStyle = LK.on ? LK.ink : GOLD; x.lineWidth = LK.on ? LK.fine * lkFit(H * 1.15) : 0.9;
    for (const [a, b] of LINKS) {
      const p = at[a], q = at[b];
      if (!p || !q || joined < 0.02) continue;
      const k = (0.052 * H) / (Math.hypot(q[0] - p[0], q[1] - p[1]) || 1), dx = (q[0] - p[0]) * k, dy = (q[1] - p[1]) * k;
      x.globalAlpha = (LK.on ? 0.85 : 0.5) * joined * Math.min(p[2], q[2]);
      x.beginPath(); x.moveTo(p[0] + dx, p[1] + dy); x.lineTo(q[0] - dx, q[1] - dy); lkStroke(x);
    }
    at.forEach((p, n) => p && star(x, p[0], p[1], BEAR[n][3] * H, p[2] * twinkle(t, n) * (BEAR[n][2] === MID ? joined : 1)));
  }

  const tick = (t) => {
    requestAnimationFrame(tick);
    if ($("home").hidden || document.hidden || sheetCovers()) return;
    if (!cv.isConnected || cards[MID]?.el.parentNode !== deck) { gather(); H = cards[MID].el.offsetHeight; W = deck.clientWidth; }
    if (!H || deck.style.visibility === "hidden") return;
    // Once the others are dust and the card has turned, there is nothing left to draw.
    if (cards.every((c, i) => c.el.classList.contains(i === MID ? "turned" : "gone"))) {
      if (!blank) { cv.width = cv.height = 0; blank = true; }
      return;
    }
    blank = false;
    if (t - last < (calm ? 400 : LITE ? 26 : 0)) return;   // (a phone draws it every other frame)
    draw(t, last ? Math.min(60, t - last) : 16);
    last = t;
  };
  deck.addEventListener("pointerover", (e) => { if (e.pointerType === "mouse") over = cards.findIndex((c) => c.el === e.target.closest?.(".fd-card")); });
  deck.addEventListener("pointerleave", () => { over = -1; });
  requestAnimationFrame(tick);
  return { picture };
})();
