// The skies that go with the galaxy on the home screen, in its colours (so
// they too change with the card of the day):
//   "stardust": behind the home screen. The galaxy's stars lift over the edge
//               of the dark world and spiral up round the cards.
//   "mist":     behind Tarot, Astrology and Dream Roarnle. Its colours rise from the
//               foot of the screen as soft cloud, and fade out.
// Each is painted on the page's own star canvas (makeStarfield, js/home.js).
// The soft cloud is worked out small, by the graphics chip, a few times a
// second (it hardly moves), and laid under the stars. Without a graphics chip
// the page keeps its plain stars.
// Picked from labs/home-sky-mockups.html, ideas 4 and 3.
// Part of the app; the files in js/ load in the order listed in index.html.

const galaxySky = (() => {
  const TAU = Math.PI * 2, clamp = (v) => Math.min(1, Math.max(0, v)), smooth = (a, b, v) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); };
  const rnd = (n) => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
  const rgb = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16) / 255);

  // ── The soft cloud ──
  const FS = `precision highp float;
    uniform vec2 size, hub, world; uniform float R, apex, t, fine, mist; uniform vec3 heart, body, edge, knot;
    float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
    float noise(vec2 p) { vec2 i = floor(p), u = fract(p); u = u * u * (3. - 2. * u); return mix(mix(hash(i), hash(i + vec2(1., 0.)), u.x), mix(hash(i + vec2(0., 1.)), hash(i + vec2(1.)), u.x), u.y); }
    mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }
    float fbm(vec2 p) { float v = 0., a = .5; for (int i = 0; i < 5; i++) { v += a * noise(p); p = rot(.6) * p * 2.03 + 7.1; a *= .5; } return v; }
    void main() {
      vec2 px = vec2(gl_FragCoord.x, size.y * fine - gl_FragCoord.y) / fine;
      float up = max(0., length(px - world) - R) / apex;   // height above the edge: 0 there, 1 at the top of the screen
      float mid = (px.x - size.x * .5) / apex;
      vec3 lit = (body * .16 + edge * .16) * exp(-up * 5.5) + edge * .045 * exp(-up * 1.6);   // the edge's own glow
      if (mist > .5) {
        vec2 p = vec2(mid * 1.7, up * 2.3); float d = t * .01;
        vec2 w = vec2(fbm(p + vec2(d, -d)), fbm(p + 5.2 - vec2(d * .7, 0.))); float n = fbm(p * 1.35 + w * 2.3 + vec2(0., d)), torn = fbm(p * 3.6 + w * 3.);
        float gas = smoothstep(.3, .82, n) * (.5 + .9 * torn) * exp(-up * 1.7);
        lit += mix(mix(heart, body, .7), edge, smoothstep(.0, .55, up + (w.x - .5) * .5)) * gas * 1.4 + knot * smoothstep(.55, .85, w.y) * gas * .25;
      } else {
        float x = (px.x - hub.x) / apex, wide = .16 + .32 * smoothstep(0., .75, up), n = fbm(vec2(x * 3. + sin(up * 7. - t * .12) * .35, up * 3.4 - t * .035));
        lit += mix(body, edge, up) * exp(-pow(x / wide, 2.)) * (.1 + n * n * .95) * exp(-up * 1.7) * .62;
      }
      lit *= 1. - .45 * smoothstep(.62, 1., up) * exp(-mid * mid * 5.);   // quieter behind the title
      lit *= min(1., .42 / dot(body, vec3(.3, .59, .11)));   // (a pale galaxy, like Swords', no brighter than a deep one)
      float peak = max(lit.r, max(lit.g, lit.b)); lit *= 1. / (1. + peak * 1.1);   // and never so bright that words are lost on it
      vec3 c = mix(vec3(.082, .075, .11), vec3(.05, .042, .078), exp(-up * 2.4)) + 1. - exp(-lit * 1.15);
      c = mix(vec3(.047, .037, .067), c, clamp(length(px - world) - R + .5, 0., 1.));   // (inside the dark world: dark, until its galaxy fades in)
      gl_FragColor = vec4(c + (hash(px) - .5) / 130., 1.);
    }`;
  let gl, P, spots, built = false, failed = false, asked = 0;
  function build() {
    built = false;
    P = gl.createProgram();
    for (const [k, s] of [[gl.VERTEX_SHADER, "attribute vec2 p; void main() { gl_Position = vec4(p, 0., 1.); }"], [gl.FRAGMENT_SHADER, FS]]) { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(P, o); }
    gl.bindAttribLocation(P, 0, "p"); gl.linkProgram(P); spots = {};
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  }
  // True once it can draw. (It's built in the background: asking too early would freeze the page.)
  function ready() {
    if (failed) return false;
    if (!gl) {
      const cv = document.createElement("canvas");
      gl = cv.getContext("webgl", { alpha: false, antialias: false, preserveDrawingBuffer: true });
      if (!gl) { failed = true; return false; }
      cv.addEventListener("webglcontextlost", (e) => { e.preventDefault(); built = false; });
      cv.addEventListener("webglcontextrestored", build);
      build();
    }
    if (gl.isContextLost()) return false;
    if (built) return true;
    const aside = gl.getExtension("KHR_parallel_shader_compile");
    if (aside && !gl.getProgramParameter(P, aside.COMPLETION_STATUS_KHR)) return false;
    if (!gl.getProgramParameter(P, gl.LINK_STATUS)) { console.error("Error: sky shader", gl.getProgramInfoLog(P)); failed = true; return false; }
    gl.useProgram(P);
    return (built = true);
  }
  function cloud(o) {
    const c = gl.canvas, w = Math.ceil(o.size[0] * o.fine), h = Math.ceil(o.size[1] * o.fine);
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    gl.viewport(0, 0, w, h);
    for (const n in o) { const l = n in spots ? spots[n] : (spots[n] = gl.getUniformLocation(P, n)), v = o[n]; if (l) typeof v === "number" ? gl.uniform1f(l, v) : gl[`uniform${v.length}fv`](l, v); }
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    return c;
  }

  // ── The stars, tinted like the galaxy's own ──
  const dot = (c) => {
    const s = document.createElement("canvas"); s.width = s.height = 32;
    const g = s.getContext("2d"), r = g.createRadialGradient(16, 16, 0, 16, 16, 16), k = c.map((v) => Math.round(v * 255)).join();
    r.addColorStop(0, "#fff"); r.addColorStop(0.16, `rgba(${k},.95)`); r.addColorStop(0.4, `rgba(${k},.2)`); r.addColorStop(1, `rgba(${k},0)`);
    g.fillStyle = r; g.fillRect(0, 0, 32, 32);
    return s;
  };
  const pale = (c, a) => c.map((v) => v + (1 - v) * a);

  // A sky of one kind. draw(x, t, w, h) paints it; false if it can't yet (or
  // not here), and then the page's plain stars are drawn instead.
  function make(kind) {
    const mist = kind === "mist", tone = {}, under = document.createElement("canvas");
    let dots = [], dotsAre = "", last = 0, cloudAt = -1e9, born = 0, at = null, lookedAt = -1e9, quiet = [];
    // Where things are on the screen: looked up now and then, not every frame.
    const look = (w, h) => {
      if (mist) { at = { w, h, apex: h, hub: [w / 2, h], world: [w / 2, h + 4000], R: 4000 }; return; }
      const { G, doors } = galaxySky.now(), b = doors.getBoundingClientRect();
      if (!G || !b.width) { at = null; return; }
      const top = b.top - 120, apex = top + G.cy - G.R;   // (the doors' canvases reach 120px above them)
      at = { w, h, apex, hub: [b.left + G.e.w / 2, apex + G.e.H * 0.6], world: [b.left + G.cx, top + G.cy], R: G.R };
      // the words by the cards, which the stardust passes behind more faintly
      quiet = [...document.querySelectorAll("#cotd, .fd-word")].map((n) => n.getBoundingClientRect()).filter((r) => r.width);
    };
    return { draw(x, t, w, h) {
      const now = galaxySky.now?.();
      if (!now || !ready()) return false;
      if (!at || at.w !== w || at.h !== h || t - lookedAt > 1500 || t < lookedAt) { lookedAt = t; look(w, h); }
      if (!at) return false;
      if (!born) born = t;
      const dt = Math.min(100, Math.max(0, t - last)), s = t / 1000, { apex, hub } = at, rise = calm ? 1 : clamp((t - born) / 1200);
      last = t;
      // the colours slide across as the galaxy's do
      for (const [k, from] of [["heart", "heart"], ["body", "mid"], ["edge", "rim"], ["knot", "knot"]]) { const to = rgb(now.W[from]); tone[k] = tone[k] && !calm ? tone[k].map((v, i) => v + (to[i] - v) * Math.min(1, dt / 1300)) : to; }
      const key = Object.values(tone).map((c) => c.map((v) => Math.round(v * 24))).join();
      if (key !== dotsAre) { dotsAre = key; dots = [dot([1, 0.97, 0.9]), dot(pale(tone.heart, 0.3)), dot(pale(tone.body, 0.45)), dot(pale(tone.knot, 0.35))]; }

      if (calm || t - cloudAt > 90 || t < cloudAt || !under.width) {
        cloudAt = t;
        const c = cloud({ size: [w, h], hub, world: at.world, R: at.R, apex, t: s % 5000, fine: LITE ? 0.5 : 0.6, mist: +mist, ...tone });
        if (under.width !== c.width || under.height !== c.height) { under.width = c.width; under.height = c.height; }
        under.getContext("2d").drawImage(c, 0, 0);
      }
      x.globalAlpha = rise; x.imageSmoothingQuality = "high"; x.drawImage(under, 0, 0, w, h);

      const put = (X, Y, i, a, z) => { z *= 5; x.globalAlpha = clamp(a) * rise; x.drawImage(dots[i % 10 < 5 ? 0 : i % 10 < 7 ? 1 : i % 10 < 9 ? 2 : 3], X - z / 2, Y - z / 2, z, z); };
      const many = Math.min(LITE ? 420 : 760, Math.round(w * apex / 620) + 160);
      for (let i = 0; i < many; i++) {   // thicker towards the edge
        const X = (rnd(i) * (w + 20) + s * 0.5 * rnd(i + 0.8)) % (w + 20) - 10, Y = (1 - rnd(i + 0.4) ** 1.75) * (apex + (mist ? 0 : 90));
        put(X, Y, i, (0.25 + 0.6 * rnd(i + 0.9)) * (0.68 + 0.32 * Math.sin(s * (0.6 + rnd(i + 0.7) * 1.6) + i)), 0.45 + rnd(i + 0.2) ** 7 * 1.7 + rnd(i + 0.21) * 0.35);
      }
      if (!mist) for (let i = 0; i < (LITE ? 600 : 1100); i++) {   // out of the heart, over the edge, and round the cards in two strands
        const p = (s * (0.011 + 0.008 * rnd(i + 0.15)) + rnd(i + 0.25)) % 1, y = p ** 0.85, a = (rnd(i + 0.35) + rnd(i + 0.36) - 1) * 0.6 + (i % 2) * Math.PI + y * 9 - s * 0.12;
        const wide = Math.min(0.42 * apex, w * 0.46) * (0.1 + 0.9 * smooth(0, 0.6, y) - 0.45 * smooth(0.7, 1, y)) * (0.9 + 0.14 * rnd(i + 0.45)), depth = Math.sin(a);
        const X = hub[0] + Math.cos(a) * wide, Y = apex + 30 - y * apex * 0.92 + depth * wide * 0.28;
        const hush = quiet.some((r) => X > r.left - 6 && X < r.right + 6 && Y > r.top - 4 && Y < r.bottom + 4) ? 0.3 : 1;
        put(X, Y, i, Math.min(1, p * 9) * Math.min(1, (1 - p) * 3.2) * (0.62 + 0.38 * depth) * 0.95 * hush, 0.55 + rnd(i + 0.55) ** 3 * 0.9 + (depth + 1) * 0.2);
      }
      x.globalAlpha = 1;
      return true;
    } };
  }
  // now: tells where the galaxy is and its colours (set by js/home-galaxy.js)
  return { make, now: null };
})();
