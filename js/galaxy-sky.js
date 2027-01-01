// The sky behind Tarot, Astrology and Dream Roarnle, in the colours of the card
// of the day: they rise from the foot of the screen as soft cloud, and fade out.
// (The home page has skies of its own: js/home-three.js.)
// It's painted on the page's own star canvas (makeStarfield, js/home.js).
// The soft cloud is worked out small, by the graphics chip, a few times a
// second (it hardly moves), and laid under the stars. Without a graphics chip
// the page keeps its plain stars.
// Picked from labs/home-sky-mockups.html, idea 3.
// The Tarot pages have the home page's own Tarot sky instead, smoke lit from below by
// embers: make("ember"), the same drawing and the same clock as in js/home-three.js.
// The Astrology pages have its storm, with the same lightning: make("storm").
// Once the card of the day is turned, the lit parts of both take a little of its colour (tint, dyed); the home page keeps its own.
// Part of the app; the files in js/ load in the order listed in index.html.

const galaxySky = (() => {
  const clamp = (v) => Math.min(1, Math.max(0, v));
  const rnd = (n) => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
  const rgb = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16) / 255);

  // ── The soft cloud ──
  const FS = `precision highp float;
    uniform vec2 size, world; uniform float R, apex, t, fine, ember, unit, stormy, lay, glow1, glow2, dye; uniform vec2 flash1, flash2; uniform sampler2D pic; uniform vec3 heart, body, edge, knot;
    float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
    float noise(vec2 p) { vec2 i = floor(p), u = fract(p); u = u * u * (3. - 2. * u); return mix(mix(hash(i), hash(i + vec2(1., 0.)), u.x), mix(hash(i + vec2(0., 1.)), hash(i + vec2(1.)), u.x), u.y); }
    mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }
    float fbm(vec2 p) { float v = 0., a = .5; for (int i = 0; i < 5; i++) { v += a * noise(p); p = rot(.6) * p * 2.03 + 7.1; a *= .5; } return v; }
    vec3 dyed(vec3 c, float much) {   // a little of the card of the day's colour, just as light or dark as before
      const vec3 eye = vec3(.3, .59, .11); float l = dot(c, eye);
      return mix(c, mix(edge / dot(edge, eye), body / dot(body, eye), smoothstep(.03, .3, l)) * l, dye * much);
    }
    vec3 embers(vec2 p, float h) {   // (as ember() in js/home-three.js: change both together)
      vec2 a = vec2(p.x * 2.4, p.y * 1.5 + t * .035); vec2 w = vec2(fbm(a), fbm(a + 5.2));
      float s = fbm(a * 1.2 + w * 2.6), torn = smoothstep(.32, .8, s), low = smoothstep(.1, 1.05, h);
      vec3 c = mix(vec3(.055, .028, .05), vec3(.15, .042, .04), low);
      c += mix(vec3(.34, .055, .075), vec3(.8, .34, .1), low * low * (.35 + w.y)) * torn * (.2 + .55 * low);
      return c + vec3(.9, .42, .13) * exp(-(1. - h) * 6.) * .2 * (.5 + w.x);
    }
    vec4 storm(vec2 p, float h) {   // (as storm() in js/home-three.js, but sailing by faster and slowly changing shape: change both together; w: how much of the lightning's light it takes)
      vec2 a = rot(.5) * p * 2.3 + vec2(12.4 + t * .028, 57.); vec2 w = vec2(fbm(a), fbm(a + 5.2 + t * .006)); float s = fbm(a * 1.25 + w * 2.3), deep = smoothstep(.33, .66, s), lip = smoothstep(.40, .52, s) * smoothstep(.70, .53, s) * smoothstep(.3, .65, w.y);
      vec3 c = mix(vec3(.008, .016, .036), vec3(.05, .125, .265), deep) + vec3(.13, .25, .42) * lip * .7;
      return vec4(c, .07 + deep * deep + 1.3 * lip) * mix(.8, 1., h);
    }
    void main() {
      vec2 px = vec2(gl_FragCoord.x, size.y * fine - gl_FragCoord.y) / fine;
      if (lay > .5) {   // the lightning's light, over the clouds that were kept: cheap, so it runs on every frame of a flash
        vec4 k = texture2D(pic, gl_FragCoord.xy / (size * fine)); vec3 b = k.rgb; vec2 p = (px - size * .5) / unit, e = p - flash1, g = p - flash2;
        vec3 light = (vec3(.30, .56, 1.) * glow1 * exp(-dot(e, e) * 11.) + vec3(.40, .64, .98) * glow2 * exp(-dot(g, g) * 11.)) * k.a * 2.4;
        light = dyed(light, 1.);
        if (glow1 + glow2 > 0.) { b = b / (1. - max(b.r, max(b.g, b.b)) * .55) + light; b *= 1. / (1. + max(b.r, max(b.g, b.b)) * .55); }
        gl_FragColor = vec4(b, 1.); return;
      }
      if (stormy > .5) {
        vec4 o = storm((px - size * .5) / unit, px.y / size.y); vec3 c = dyed(o.rgb, smoothstep(.02, .2, dot(o.rgb, vec3(.3, .59, .11))));   // (the lit parts of the clouds take it, the dark ones keep their own)
        c *= 1. / (1. + max(c.r, max(c.g, c.b)) * .55);
        gl_FragColor = vec4(c + (hash(px) - .5) / 130., o.a / 2.4); return;
      }
      if (ember > .5) {
        vec3 e = embers((px - size * .5) / unit, px.y / size.y) * .92; e = dyed(e, 1.5 * smoothstep(.88, .4, px.y / size.y));   // (only the smoke above takes it: the fire below stays warm, as the two mixed would go grey)
        e *= 1. / (1. + max(e.r, max(e.g, e.b)) * .55);
        gl_FragColor = vec4(e + (hash(px) - .5) / 130., 1.); return;
      }
      float up = max(0., length(px - world) - R) / apex;   // height above the edge: 0 there, 1 at the top of the screen
      float mid = (px.x - size.x * .5) / apex;
      vec3 lit = (body * .16 + edge * .16) * exp(-up * 5.5) + edge * .045 * exp(-up * 1.6);   // the edge's own glow
      vec2 p = vec2(mid * 1.7, up * 2.3); float d = t * .01;
      vec2 w = vec2(fbm(p + vec2(d, -d)), fbm(p + 5.2 - vec2(d * .7, 0.))); float n = fbm(p * 1.35 + w * 2.3 + vec2(0., d)), torn = fbm(p * 3.6 + w * 3.);
      float gas = smoothstep(.3, .82, n) * (.5 + .9 * torn) * exp(-up * 1.7);
      lit += mix(mix(heart, body, .7), edge, smoothstep(.0, .55, up + (w.x - .5) * .5)) * gas * 1.4 + knot * smoothstep(.55, .85, w.y) * gas * .25;
      lit *= 1. - .45 * smoothstep(.62, 1., up) * exp(-mid * mid * 5.);   // quieter behind the title
      lit *= min(1., .42 / dot(body, vec3(.3, .59, .11)));   // (a pale galaxy, like Swords', no brighter than a deep one)
      float peak = max(lit.r, max(lit.g, lit.b)); lit *= 1. / (1. + peak * 1.1);   // and never so bright that words are lost on it
      vec3 c = mix(vec3(.082, .075, .11), vec3(.05, .042, .078), exp(-up * 2.4)) + 1. - exp(-lit * 1.15);
      c = mix(vec3(.047, .037, .067), c, clamp(length(px - world) - R + .5, 0., 1.));   // (inside the dark world: dark, until its galaxy fades in)
      gl_FragColor = vec4(c + (hash(px) - .5) / 130., 1.);
    }`;
  let gl, P, spots, kept, built = false, failed = false, asked = 0;
  function build() {
    built = false; kept = null;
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
  // (keep: painted aside, as the picture the next one may use)
  function cloud(o, keep = false) {
    o = { stormy: 0, lay: 0, ...o };
    const c = gl.canvas, w = Math.ceil(o.size[0] * o.fine), h = Math.ceil(o.size[1] * o.fine);
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    if (keep && (!kept || kept.w !== w || kept.h !== h)) {
      if (kept) { gl.deleteTexture(kept.pic); gl.deleteFramebuffer(kept.to); }
      kept = { w, h, pic: gl.createTexture(), to: gl.createFramebuffer() };
      gl.bindTexture(gl.TEXTURE_2D, kept.pic); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      gl.bindFramebuffer(gl.FRAMEBUFFER, kept.to); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, kept.pic, 0);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, keep ? kept.to : null); gl.bindTexture(gl.TEXTURE_2D, o.lay ? kept.pic : null);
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
  // How far the skies have taken the colours of the card of the day, and which: one answer for every
  // page, sliding across as they change.
  const DYE = 0.45, now3 = { dye: 0, body: [1, 1, 1], edge: [1, 1, 1] };
  let tintAt = -1e9;
  function tint() {
    const day = galaxySky.now?.(), t = performance.now(), dt = t - tintAt;
    if (!day || dt < 8) return now3;
    tintAt = t;
    if (dt > 1500) now3.dye = 0;   // (coming from the home page, which keeps its own colours: they come in softly)
    const go = calm ? 1 : 1 - Math.exp(-Math.min(dt, 100) / 1400), slide = (a, b, k) => { const v = a + (b - a) * k; return Math.abs(b - v) < 0.002 ? b : v; };
    if (!day.rest) for (const [k, from] of [["body", "mid"], ["edge", "rim"]]) { const to = rgb(day.W[from]), k2 = now3.dye < 0.01 ? 1 : go; now3[k] = now3[k].map((v, i) => slide(v, to[i], k2)); }
    now3.dye = slide(now3.dye, day.rest ? 0 : DYE, go);
    return now3;
  }
  // a light's own colour ("r,g,b"), as far towards the card's as the skies are
  const lit = (own) => { const { dye, body } = now3; return own.split(",").map((v, i) => Math.round(+v + (body[i] * 255 - v) * dye)).join(); };
  // The charts' own lines and shaded signs, a little in the card's colour too (used by style.css, set as Astrology opens: astroTab, js/birth-chart.js)
  function inkCharts(page) {
    const day = galaxySky.now?.(), to = day && !day.rest ? rgb(day.W.mid).map((v) => Math.round(v * 255)) : null;
    for (const [name, own, much] of [["--chart-line", [214, 182, 122], 0.4], ["--chart-band", [201, 169, 110], 0.85]]) page.style.setProperty(name, own.map((v, i) => Math.round(to ? v + (to[i] - v) * much : v)).join());
  }
  const pale = (c, a) => c.map((v) => v + (1 - v) * a);

  const dyes = () => { const { dye, body, edge } = tint(); return { dye, body, edge }; };   // (for the shaders)

  // draw(x, t, w, h) paints it; false if it can't yet (or
  // not here), and then the page's plain stars are drawn instead.
  function make(kind) {
    if (kind === "ember") return emberSky();
    if (kind === "storm") return stormSky();
    const tone = {}, under = document.createElement("canvas");
    let dots = [], dotsAre = "", last = 0, cloudAt = -1e9, born = 0, at = null;
    return { draw(x, t, w, h) {
      const now = galaxySky.now?.();
      if (!now || !ready()) return false;
      at = { apex: h, world: [w / 2, h + 4000], R: 4000 };
      if (!born) born = t;
      const dt = Math.min(100, Math.max(0, t - last)), s = t / 1000, { apex } = at, rise = calm ? 1 : clamp((t - born) / 1200);
      last = t;
      // the colours slide across as the galaxy's do
      for (const [k, from] of [["heart", "heart"], ["body", "mid"], ["edge", "rim"], ["knot", "knot"]]) { const to = rgb(now.W[from]); tone[k] = tone[k] && !calm ? tone[k].map((v, i) => v + (to[i] - v) * Math.min(1, dt / 1300)) : to; }
      const key = Object.values(tone).map((c) => c.map((v) => Math.round(v * 24))).join();
      if (key !== dotsAre) { dotsAre = key; dots = [dot([1, 0.97, 0.9]), dot(pale(tone.heart, 0.3)), dot(pale(tone.body, 0.45)), dot(pale(tone.knot, 0.35))]; }

      if (calm || t - cloudAt > 90 || t < cloudAt || !under.width) {
        cloudAt = t;
        const c = cloud({ ember: 0, size: [w, h], world: at.world, R: at.R, apex, t: s % 5000, fine: LITE ? 0.5 : 0.6, ...tone });
        if (under.width !== c.width || under.height !== c.height) { under.width = c.width; under.height = c.height; }
        under.getContext("2d").drawImage(c, 0, 0);
      }
      x.globalAlpha = rise; x.imageSmoothingQuality = "high"; x.drawImage(under, 0, 0, w, h);

      const put = (X, Y, i, a, z) => { z *= 5; x.globalAlpha = clamp(a) * rise; x.drawImage(dots[i % 10 < 5 ? 0 : i % 10 < 7 ? 1 : i % 10 < 9 ? 2 : 3], X - z / 2, Y - z / 2, z, z); };
      const many = Math.min(LITE ? 420 : 760, Math.round(w * apex / 620) + 160);
      for (let i = 0; i < many; i++) {   // thicker towards the edge
        const X = (rnd(i) * (w + 20) + s * 0.5 * rnd(i + 0.8)) % (w + 20) - 10, Y = (1 - rnd(i + 0.4) ** 1.75) * apex;
        put(X, Y, i, (0.25 + 0.6 * rnd(i + 0.9)) * (0.68 + 0.32 * Math.sin(s * (0.6 + rnd(i + 0.7) * 1.6) + i)), 0.45 + rnd(i + 0.2) ** 7 * 1.7 + rnd(i + 0.21) * 0.35);
      }
      x.globalAlpha = 1;
      return true;
    } };
  }
  // The Tarot sky, with its embers rising. Measured as on the home page, so the smoke is just as large.
  // (Every one keeps the same time, so going from page to page the smoke carries on as it was.)
  let spark = null;
  function emberSky() {
    const under = document.createElement("canvas"); let cloudAt = -1e9;
    return { draw(x, t, w, h) {
      if (!ready()) return false;
      const s = t / 1000;
      if (calm || t - cloudAt > (LITE ? 120 : 60) || t < cloudAt || under.width !== Math.ceil(w * 0.6) || under.height !== Math.ceil(h * 0.6)) {
        cloudAt = t;
        const c = cloud({ size: [w, h], t: 40 + s % 4000, fine: 0.6, ember: 1, ...dyes(), unit: Math.sqrt(w * (h - 76) / 3) * (w < 900 ? 1.55 : 1) });
        if (under.width !== c.width || under.height !== c.height) { under.width = c.width; under.height = c.height; }
        under.getContext("2d").drawImage(c, 0, 0);
      }
      x.globalAlpha = 1; x.imageSmoothingQuality = "high"; x.drawImage(under, 0, 0, w, h);
      spark ||= dot([1, 0.59, 0.27]);
      for (let i = 0; i < Math.min(150, w * h / 9000); i++) {
        const p = (s * (0.02 + rnd(i) * 0.03) + rnd(i + 3)) % 1, z = (0.6 + rnd(i + 5) ** 3 * 1.6) * 7;
        x.globalAlpha = clamp(Math.sin(p * Math.PI) * (0.6 + 0.4 * Math.sin(s * 3 + i)));
        x.drawImage(spark, rnd(i + 9) * w + Math.sin(p * 8 + i) * 14 - z / 2, h * (1.02 - p * 0.95) - z / 2, z, z);
      }
      x.globalAlpha = 1;
      return true;
    } };
  }
  // Astrology's storm: the home page's clouds and lightning over the whole page. The clouds sail by; the stars stand still and twinkle.
  function stormSky() {
    const under = document.createElement("canvas"); let cloudAt = -1e9, glowed = false, star = null;
    return { draw(x, t, w, h) {
      if (!ready()) return false;
      const s = t / 1000, broad = w >= 900, unit = Math.sqrt(w * (h - 76) / 3) * (broad ? 1 : 1.55), whole = { x: 0, y: 0, w, h }, B = galaxySky.bolts;
      const [f1, f2] = B ? B.strikes(t, true).map((q) => ({ glow: q.glow, at: B.lightAt(q.o, whole, unit, broad) })) : [0, 0].map(() => ({ glow: 0, at: [0, 0] }));
      const o = { size: [w, h], fine: 0.6, unit, ...dyes() }, W = Math.ceil(w * o.fine), Hh = Math.ceil(h * o.fine);
      const due = calm || t - cloudAt > (LITE ? 90 : 45) || t < cloudAt || !kept || kept.w !== W || kept.h !== Hh, glows = f1.glow + f2.glow > 0;
      if (due) { cloudAt = t; cloud({ ...o, ember: 0, stormy: 1, t: 40 + s % 4000 }, true); }
      if (due || glows || glowed) {
        glowed = glows;
        const c = cloud({ ...o, lay: 1, glow1: f1.glow, glow2: f2.glow, flash1: f1.at, flash2: f2.at });
        if (under.width !== c.width || under.height !== c.height) { under.width = c.width; under.height = c.height; }
        under.getContext("2d").drawImage(c, 0, 0);
      }
      x.globalAlpha = 1; x.imageSmoothingQuality = "high"; x.drawImage(under, 0, 0, w, h);
      star ||= dot([1, 0.98, 0.92]);
      for (let i = 0, n = Math.min(LITE ? 420 : 760, w * h / 1700); i < n; i++) {
        const z = (0.4 + rnd(i + 0.2) ** 6 * 1.3) * 6;
        x.globalAlpha = clamp((0.4 + 0.6 * rnd(i + 0.9)) * (0.65 + 0.35 * Math.sin(s * (0.6 + rnd(i) * 1.4) + i)));
        x.drawImage(star, rnd(i + 500) * w - z / 2, rnd(i + 500.4) ** 1.2 * h - z / 2, z, z);
      }
      x.globalAlpha = 1;
      B?.lightning(x, t, whole, unit, broad, true);   // (true: every other strike, as these pages are for reading)
      return true;
    } };
  }
  // bolts: the home page's lightning (set by js/home-three.js). now: tells the colours of the card of the day; home: whether the home page is drawing its own sky (both set by js/home-three.js)
  return { make, tint, lit, inkCharts, now: null, home: null, bolts: null };
})();
