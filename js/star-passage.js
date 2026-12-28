// The star passage: how Tarot, Astrology and Dream Roarnle open from the home page.
//  1. Two sparks race round the tapped circle and meet (Astrology only: the others aren't circles).
//  2. Its drawing comes apart into the very points of gold it was made of, and they
//     swirl past you as you fall into the galaxy behind it.
//  3. The page is opened while the stars hide everything; then the light ahead parts,
//     its edge ragged and glowing, and the last stars settle on the page's own circle.
// One canvas over everything, drawn by the graphics chip and hidden when it isn't playing.
// Part of the app; the files in js/ load in the order listed in index.html.

const starPassage = (() => {
  const TAU = Math.PI * 2, clamp = (v) => Math.min(1, Math.max(0, v)), soft = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
  // When each part plays, in ms.
  const TIME = { lit: 280, burst: 180, dive: 800, hold: 90, part: 860 };
  const DRAWN = LITE ? 5000 : 9000, STREAKS = LITE ? 700 : 1300, LANDERS = LITE ? 900 : 1600;

  const SHARED = `precision highp float;
    uniform vec2 size, mid; uniform float dots, ringR, far, gate, hole, dive, travel, inside, t;
    uniform vec3 heart, body, edge;
    mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }`;
  const VS = `attribute vec2 p; void main() { gl_Position = vec4(p, 0., 1.); }`;
  // The tunnel of gas, the ragged edge it opens with, and the ragged edge the page opens with.
  const FS = SHARED + `
    uniform sampler2D cloud; uniform float lit, arms, bloom;
    void main() {
      vec2 q = vec2(gl_FragCoord.x, size.y * dots - gl_FragCoord.y) / dots - mid;
      float d = max(length(q), .5), a = atan(q.y, q.x), u = a / 6.2831853, l = log(d / far);
      vec3 c = vec3(0.); float alpha = 0., wisp = .5;
      // the rims waver, more the wider they are
      float w1 = texture2D(cloud, vec2(u * 2. + t * .05, t * .12)).r - .5;
      float wide = smoothstep(ringR, ringR * 4., gate);
      if (inside > 0. && d < gate * 1.6) {
        float turn = u + l * .22 + travel * .09, v = l * .42 - travel;
        float n = texture2D(cloud, vec2(turn * 2., v)).r, f = texture2D(cloud, vec2(turn * 5. + n * .16, v * 2.2 + .3)).r, g = texture2D(cloud, vec2(turn * 11. + f * .1, v * 4.1 + .7)).r;
        float arm = .5 + .5 * cos(arms * (a + l * 1.9 + travel * 1.2) + (n - .5) * 5.);
        float gas = smoothstep(.36, .82, n * .62 + f * .38) * (.25 + 1.1 * arm * arm) * (.45 + 1.1 * g);
        wisp = n * .3 + f * .3 + arm * .4;
        float x = d / gate + (w1 * .25 + (.5 - wisp) * .8) * wide, in1 = (1. - smoothstep(.97 - .4 * wide, 1.01, x)) * inside;   // (a clean ring at first, then torn along the wisps)
        vec3 tone = mix(body, edge, smoothstep(.1, .7, d / far));
        c = vec3(.030, .022, .045) + tone * gas * 1.25 * (.55 + .45 * wide);
        c += mix(tone, heart, .6) * pow(gas, 3.) * .5;
        // the light you're falling towards
        float h = d / far; c += heart * (exp(-h * h * 90.) * (.5 + 1.1 * bloom) + exp(-h * (7. - 2. * bloom)) * (.22 + .4 * bloom));
        c = 1. - exp(-c * 1.35); c = pow(max(mix(vec3(dot(c, vec3(.3, .59, .11))), c, 1.45), 0.), vec3(1.2));
        alpha = in1; c *= in1;
        float rim = (x - 1.) / (.035 + .1 * wide); c += mix(heart, body, .35 + .5 * wide) * exp(-rim * rim) * (.35 + 1.1 * g) * inside * (.8 - .55 * wide);
      }
      // two sparks racing round the circle, from its foot to its crown
      if (lit > 0. && d < ringR * 2.4) {
        float up = abs(atan(q.x, q.y)) / 3.14159265, ahead = up - lit * 1.04, r = (d - ringR) / 1.5, near = (d - ringR) / (ringR * .2);
        float tail = step(ahead, 0.) * exp(ahead * 2.2), tip = exp(-ahead * ahead * 900.);
        c += (heart * exp(-r * r) * (tail * .95 + tip) + body * exp(-near * near) * (tail * .28 + tip * .9)) * (1. - wide) * (1. - smoothstep(.25, .8, dive) );
      }
      // and the page: a hole in the light, widening
      if (hole > 0.) {
        float x = d / hole + w1 * .3 + (.5 - wisp) * .7, k = smoothstep(.62, 1.05, x); c *= k; alpha *= k;   // (it parts along the wisps, thin gas first)
        float rim = (x - .86) / .13, fade = 1. - smoothstep(far * .4, far * 1.1, hole);
        c += mix(heart, body, .45) * exp(-rim * rim) * (.2 + .5 * wisp) * fade;
      }
      c = max(c, 0.); gl_FragColor = vec4(c, max(alpha, min(1., max(c.r, max(c.g, c.b)))));
    }`;
  const PV = SHARED + `
    attribute vec4 a; attribute vec4 b; uniform float kind, land, stretch; uniform vec3 at; varying vec4 tint; varying float round;
    void main() {
      vec2 p; float big = 1., show = 0.; vec3 c = b.rgb; round = 1.;
      if (kind < .5) {            // the points the drawing was made of
        float s = .3 + a.z * 1.25, left = 1. - dive * s, k = 1. / max(left, .03), go = dive * s;
        vec2 o = rot(-go * (1.1 + a.w * 1.5) * (1.4 - .5 * length(a.xy))) * a.xy;
        o += vec2(sin(a.w * 40. + t * 3. + a.y * 5.), cos(a.z * 50. + t * 2.6 + a.x * 5.)) * .22 * go * (1. - .5 * go);
        p = mid + o * ringR * k; big = 1.1 + min(k, 14.) * .42 * (.4 + a.w);
        show = step(.03, left) * smoothstep(.03, .22, left) * (1. - smoothstep(.72, 1., dive)) * inside * (.75 + .5 * go);
        c = mix(c, heart, go * .5);
      } else if (kind < 1.5) {    // stars rushing by, each a fine streak
        round = 0.; float z = fract(a.z - travel * (.55 + .6 * a.w)), z2 = z + b.w * stretch * (.4 + z);
        float an = a.y * 6.2831853 - travel * .5 - z2 * .9; p = mid + vec2(cos(an), sin(an)) * (.1 + a.x) * far * (.17 / (z2 + .015));
        float d = length(p - mid); show = smoothstep(1., .7, z) * smoothstep(0., .05, z) * (1. - b.w) * inside * (1. - smoothstep(gate * .75, gate, d)) * smoothstep(hole * .9, hole * 1.15 + .01, d) * (.35 + .65 * a.w);
        c = mix(heart, body, a.x * .8);
      } else {                    // the last ones, settling where the page has its own circle
        float e = clamp((land - a.z * .4) / .5, 0., 1.), off = pow(1. - e, 3.), an = a.y * 6.2831853 + off * (1.6 + a.w * 1.4);
        vec2 dir = vec2(cos(an), sin(an));
        if (at.z > 0.) p = at.xy + dir * (at.z * a.x + off * far * (.25 + .6 * a.w));
        else p = mid + dir * hole * (.82 + .4 * a.w) - vec2(0., land * land * 90. * a.z);
        big = 1. + a.w * 1.5 + off; float landed = smoothstep(.75, 1., e);
        show = smoothstep(0., .2, e) * (1. - smoothstep(.72, 1., land)) * (.45 + .55 * a.w + landed * .4 * sin(t * 9. + a.y * 60.));
        c = mix(heart, body, a.w * .5);
      }
      gl_Position = show > .004 || kind == 1. ? vec4(p.x / size.x * 2. - 1., 1. - p.y / size.y * 2., 0., 1.) : vec4(2., 2., 0., 1.);
      gl_PointSize = big * 2. * dots; tint = vec4(c, clamp(show, 0., 1.));
    }`;
  const PF = SHARED + ` varying vec4 tint; varying float round;
    void main() { float k = 1.; if (round > .5) { float d = length(gl_PointCoord - .5) * 2.; k = exp(-d * d * 9.) + .4 * exp(-d * d * 2.6) * (1. - d); } k = max(0., k) * tint.a; gl_FragColor = vec4(tint.rgb, max(tint.r, tint.g)) * k; }`;

  let cv, gl, gas, pts, quad, drawn, streaks, landers, cloud, drawnN = 0;
  const prog = (v, f) => {
    const p = gl.createProgram();
    for (const [k, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) {
      const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o);
      if (!gl.getShaderParameter(o, gl.COMPILE_STATUS) && !gl.isContextLost()) console.error("Error: shader", gl.getShaderInfoLog(o));
      gl.attachShader(p, o);
    }
    gl.linkProgram(p); const u = {};
    return { p, a: Object.fromEntries(["p", "a", "b"].map((n) => [n, gl.getAttribLocation(p, n)])), u: (n) => (n in u ? u[n] : (u[n] = gl.getUniformLocation(p, n))) };
  };
  const buf = (arr) => { const o = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, o); gl.bufferData(gl.ARRAY_BUFFER, arr, gl.STATIC_DRAW); return o; };
  // Soft cloud that repeats without a seam, so it can be wrapped round the tunnel.
  const cloudPicture = () => {
    const N = 256, sum = new Float32Array(N * N);
    for (let n = 4, amp = 0.5; n <= 64; n *= 2, amp *= 0.55) {
      const g = Float32Array.from({ length: n * n }, () => Math.random()), s = n / N;
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        const X = x * s, Y = y * s, i = X | 0, j = Y | 0, fx = soft(X - i), fy = soft(Y - j), i2 = (i + 1) % n, j2 = (j + 1) % n;
        sum[y * N + x] += amp * ((g[j * n + i] * (1 - fx) + g[j * n + i2] * fx) * (1 - fy) + (g[j2 * n + i] * (1 - fx) + g[j2 * n + i2] * fx) * fy);
      }
    }
    let lo = 9, hi = -9; for (const v of sum) { lo = Math.min(lo, v); hi = Math.max(hi, v); }
    return Uint8Array.from(sum, (v) => (v - lo) / (hi - lo) * 255);
  };
  const start = () => {
    gas = prog(VS, FS); pts = prog(PV, PF); quad = buf(new Float32Array([-1, -1, 3, -1, -1, 3]));
    const R = Math.random, s = [], l = [];
    for (let i = 0; i < STREAKS; i++) { const o = [R(), R(), R(), R()]; s.push(...o, 1, 1, 1, 0, ...o, 1, 1, 1, 1); }
    for (let i = 0; i < LANDERS; i++) l.push([1, 1, 0.93, 0.86][i % 4] + (R() - 0.5) * 0.012, R(), R(), R(), 1, 1, 1, 0);
    streaks = buf(new Float32Array(s)); landers = buf(new Float32Array(l)); drawn = gl.createBuffer(); drawnN = 0;
    cloud = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, cloud); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, 256, 256, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, cloudPicture());
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.REPEAT], [gl.TEXTURE_WRAP_T, gl.REPEAT]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  };
  const set = (P, o) => { gl.useProgram(P.p); for (const n in o) { const l = P.u(n), v = o[n]; if (l == null) continue; if (typeof v === "number") gl.uniform1f(l, v); else gl[`uniform${v.length}fv`](l, v); } };
  const some = (buffer, kind, shape, count) => {
    if (!count) return;
    gl.uniform1f(pts.u("kind"), kind); gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.enableVertexAttribArray(pts.a.a); gl.enableVertexAttribArray(pts.a.b);
    gl.vertexAttribPointer(pts.a.a, 4, gl.FLOAT, false, 32, 0); gl.vertexAttribPointer(pts.a.b, 4, gl.FLOAT, false, 32, 16);
    gl.drawArrays(shape, 0, count);
  };
  const frame = (o) => {
    gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.disable(gl.BLEND);
    gl.bindTexture(gl.TEXTURE_2D, cloud); set(gas, o); gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.enableVertexAttribArray(gas.a.p); gl.vertexAttribPointer(gas.a.p, 2, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.disableVertexAttribArray(gas.a.p);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); set(pts, o);
    if (o.inside > 0) some(streaks, 1, gl.LINES, STREAKS * 2);
    if (o.inside > 0 && o.dive < 1) some(drawn, 0, gl.POINTS, drawnN);
    if (o.land > 0) some(landers, 2, gl.POINTS, LANDERS);
  };

  // The gold points of a drawing: `draw(ctx, side)` draws it, `reach` is its ring's radius as a part of its side.
  const N = 220; let look;
  const takeApart = (draw, reach) => {
    look ||= Object.assign(document.createElement("canvas"), { width: N, height: N }).getContext("2d", { willReadFrequently: true });
    look.setTransform(1, 0, 0, 1, 0, 0); look.clearRect(0, 0, N, N); draw(look, N);
    const px = look.getImageData(0, 0, N, N).data, spots = [];
    for (let i = 0; i < N * N; i++) { const lum = Math.max(px[i * 4], px[i * 4 + 1]) * px[i * 4 + 3] / 255; if (lum > 70) spots.push(i); }
    const out = [];
    for (let k = 0; k < DRAWN && spots.length; k++) {
      const i = spots[Math.random() * spots.length | 0], x = i % N + Math.random(), y = (i / N | 0) + Math.random();
      out.push((x / N - 0.5) / reach, (y / N - 0.5) / reach, Math.random(), Math.random(), px[i * 4] / 255, px[i * 4 + 1] / 255, px[i * 4 + 2] / 255, 0);
    }
    drawnN = out.length / 8; gl.bindBuffer(gl.ARRAY_BUFFER, drawn); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(out), gl.DYNAMIC_DRAW);
  };

  const make = () => {
    if (cv) return;
    cv = el("canvas", "fly"); cv.hidden = true; cv.setAttribute("aria-hidden", "true"); cv.width = cv.height = 8;
    gl = cv.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false });
    if (!gl) return;
    document.body.append(cv); start();
    frame({ size: [8, 8], mid: [4, 4], dots: 1, ringR: 2, far: 8, gate: 4, hole: 1, dive: 0.5, travel: 0, inside: 1, t: 0, lit: 0.5, arms: 3, bloom: 0, land: 0.5, stretch: 0.1, at: [4, 4, 2], heart: [1, 1, 1], body: [1, 1, 1], edge: [1, 1, 1] });   // (once, unseen, so the first real one doesn't stutter)
    cv.addEventListener("webglcontextlost", (e) => e.preventDefault()); cv.addEventListener("webglcontextrestored", start);
  };

  // o: { x, y, r (the circle on screen), draw, reach, colours: {heart, body, edge}, arms, ring (it is a circle),
  //      burst() (its drawing has come apart), open() (nothing else can be seen: open the page),
  //      landing() (the page's own circle: {x, y, r}, or nothing), done() }
  const play = (o) => {
    make();
    if (!gl || gl.isContextLost()) { o.burst(); o.open(); o.done(); return; }
    const W = innerWidth, H = innerHeight, dots = Math.min(devicePixelRatio || 1, 2), far = Math.hypot(W, H) / 2;
    cv.width = Math.round(W * dots); cv.height = Math.round(H * dots); cv.hidden = false; cv.style.pointerEvents = "auto";
    let clock = 0, prev = 0, travel = 0, burst = false, opened = 0, at = null, over = false, mid = [o.x, o.y];
    const openAt = TIME.burst + TIME.dive, partAt = openAt + TIME.hold;
    const apart = () => { if (burst) return; burst = true; takeApart(o.draw, o.reach); o.burst(); };
    const open = () => { if (opened) return; opened = clock || 1; o.open(); };
    const end = () => { if (over) return; over = true; apart(); open(); cv.hidden = true; cv.width = cv.height = 8; o.done(); };
    const step = (now) => {
      if (over) return;
      if (gl.isContextLost()) { end(); return; }
      const dt = prev ? Math.min(50, now - prev) : 16; prev = now; clock += dt;   // (a slow moment, the page being built, only holds the stars still: nothing is skipped)
      if (clock >= TIME.burst) apart();
      const p = clamp((clock - TIME.burst) / TIME.dive), q = clamp((clock - partAt) / TIME.part), dive = p * p * (1.35 - 0.35 * p);
      const speed = 0.12 + 1.05 * Math.sin(Math.min(1, p * 0.62) * Math.PI) * (1 - 0.85 * soft(q * 1.6)); travel += dt / 1000 * speed;
      if (clock >= partAt && !at) { at = o.landing() || { x: W / 2, y: H / 2, r: 0 }; cv.style.pointerEvents = "none"; }
      const to = soft(p), on = at ? soft(q * 2.4) : 0; mid = [o.x + (W / 2 - o.x) * to, o.y + (H / 2 - o.y) * to];
      if (at) mid = [mid[0] + (at.x - W / 2) * on, mid[1] + (at.y - H / 2) * on];
      frame({ size: [W, H], mid, dots, ringR: o.r, far, t: clock / 1000, travel, dive, stretch: 0.02 + speed * 0.13,
        lit: o.ring ? clamp(clock / TIME.lit) ** 0.8 : 0, inside: soft((clock - TIME.burst) / 220), bloom: soft((p - 0.45) / 0.55) * (1 - 0.5 * q),
        gate: o.r * (far * 2.6 / o.r) ** (p ** 1.7), hole: q > 0 ? far * 2.5 * q ** 1.9 : 0, land: q, at: at ? [at.x, at.y, at.r] : [0, 0, 0], arms: o.arms, ...o.colours });
      if (p === 1 && !opened) open();   // (after this frame, so the stars that hide it are already up)
      if (q < 1) requestAnimationFrame(step); else end();
    };
    requestAnimationFrame(step);
    setTimeout(end, 6000);   // (frames stop while the app is in the background: never leave it waiting)
  };
  return { make, play };
})();
