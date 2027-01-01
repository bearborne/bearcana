// The drawings of the dream symbols, and the dream playing over a saved dream's words
// (dreamPlay, called from js/symbol-pages.js): one picture in stars and thin gold lines,
// as the bear dreams them on the home page (js/home-three.js), its stars gliding into the next in
// the order of the dream, with dust rising to it from the word it comes from.
// Picked from labs/dream-drawings-mockups.html, 3.
//
// To draw another symbol, add it to DREAM_DRAWINGS: the ids it stands for (from
// dream-symbols.js), then its lines, each a row of stars [across, down] in a box from
// -1 to 1. A line of one star is a star by itself. Symbols without a drawing are passed over.

const DREAM_DRAWINGS = (() => {
  const TAU = Math.PI * 2;
  const oval = (X, Y, a, b, n) => Array.from({ length: n + 1 }, (_, i) => [X + Math.sin(i % n / n * TAU) * a, Y - Math.cos(i % n / n * TAU) * b]);
  const round = (X, Y, r, n) => oval(X, Y, r, r, n);
  const flip = (l) => l.map(([X, Y]) => [-X, Y]), both = (l) => [l, flip(l)];
  const sym = (l) => [...l, ...flip(l).reverse()];   // the right half, from the top to the bottom; the left is its mirror
  const turn = (X, Y, r, from, to, n, r2 = r) => Array.from({ length: n + 1 }, (_, i) => { const a = (from + (to - from) * i / n) / 360 * TAU, q = r + (r2 - r) * i / n; return [X + Math.cos(a) * q, Y + Math.sin(a) * q]; });
  const at = (X, Y, k, lines) => lines.map((l) => l.map(([x, y]) => [X + x * k, Y + y * k]));
  const moon = [[...turn(0, 0, 0.85, 40, 320, 7), ...turn(0.42, 0, 0.593, 240, 120, 2), [0.651, 0.546]]];
  const pine = (X, foot, h, w) => [[X, foot], [X - w, foot], [X, foot - h], [X + w, foot], [X, foot], [X, foot + 0.22]];
  const wave = (Y) => [[-1, Y], [-0.72, Y - 0.24], [-0.42, Y], [-0.14, Y - 0.24], [0.16, Y], [0.44, Y - 0.24], [0.74, Y], [1, Y - 0.2]];
  const cloud = [[-0.6, 0.1], [-0.88, -0.15], [-0.62, -0.45], [-0.28, -0.48], [0, -0.78], [0.4, -0.7], [0.55, -0.4], [0.88, -0.22], [0.62, 0.1], [-0.6, 0.1]];
  const person = [round(0, -0.7, 0.2, 6), [[0, -0.5], [0, 0.2], [-0.3, 0.92]], [[0, 0.2], [0.3, 0.92]], [[-0.42, 0.08], [0, -0.32], [0.42, 0.08]]];
  const house = [[-0.72, 0.88], [-0.72, -0.08], [0, -0.82], [0.72, -0.08], [0.72, 0.88], [-0.72, 0.88]];
  const box = (X, Y, a, b) => [[X - a, Y - b], [X + a, Y - b], [X + a, Y + b], [X - a, Y + b], [X - a, Y - b]];
  const list = [
    // Sky and weather
    ["moon", moon],
    ["night evening darkness", [...at(-0.22, 0.14, 0.82, moon), [[0.5, -0.62]], [[0.82, 0.02]], [[0.12, -0.86]], [[0.6, 0.66]]]],
    ["sun summer morning light heat", [round(0, 0, 0.42, 8), ...[0, 45, 90, 135, 180, 225, 270, 315].map((d) => turn(0, 0, 0.62, d, d, 1, 0.95))]],
    ["stars star-shape", [Array.from({ length: 11 }, (_, i) => { const a = (i % 10) / 10 * TAU, r = i % 2 ? 0.38 : 0.92; return [Math.sin(a) * r, -Math.cos(a) * r]; })]],
    ["planet space another-dimension", [round(0, 0, 0.5, 9), [[-0.47, 0.12], [-0.95, 0.38], [-0.5, 0.42], [0.1, 0.22], [0.7, -0.12], [0.98, -0.38], [0.47, -0.14]]]],
    ["sky fog air", [at(0, 0.3, 1, [cloud])[0]]],
    ["rain", [cloud, ...[-0.45, 0, 0.45].map((X) => [[X, 0.35], [X - 0.12, 0.72]])]],
    ["storm thunder lightning", [cloud, [[0.1, 0.1], [-0.16, 0.48], [0.14, 0.46], [-0.1, 0.95]]]],
    ["snow ice winter frost", [0, 60, 120].flatMap((d) => [[...turn(0, 0, 0.92, d, d, 1, 0), ...turn(0, 0, 0.92, d + 180, d + 180, 1, 0).slice(0, 1)], ...[d, d + 180].map((q) => [...turn(0, 0, 0.86, q - 18, q - 18, 1, 0.86).slice(0, 1), ...turn(0, 0, 0.55, q, q, 1, 0.55).slice(0, 1), ...turn(0, 0, 0.86, q + 18, q + 18, 1, 0.86).slice(0, 1)])])],
    ["rainbow", [0.95, 0.7, 0.45].map((r) => turn(0, 0.45, r, 180, 360, 7))],
    ["fire smoke ash", [[[0, -0.95], [0.3, -0.45], [0.26, -0.12], [0.5, -0.34], [0.62, 0.2], [0.45, 0.7], [0, 0.92], [-0.45, 0.7], [-0.62, 0.15], [-0.36, -0.25], [-0.2, -0.5], [0, -0.95]], [[0, 0.1], [0.22, 0.5], [0, 0.78], [-0.22, 0.5], [0, 0.1]]]],
    // Land and water
    ["sea swimming flood tidal-wave river lake water-shore beach flowing-water harbour", [wave(-0.3), wave(0.18), wave(0.66)]],
    ["water crying leak washing", [[[0, -0.92], [0.34, -0.26], [0.56, 0.22], [0.4, 0.68], [0, 0.88], [-0.4, 0.68], [-0.56, 0.22], [-0.34, -0.26], [0, -0.92]], [[-0.28, 0.3], [-0.14, 0.56]]]],
    ["mountain cliff climbing height", [[[-1, 0.7], [-0.35, -0.65], [0.06, 0.12], [0.36, -0.25], [1, 0.7], [-1, 0.7]], [[-0.55, -0.24], [-0.4, -0.08], [-0.28, -0.24], [-0.13, -0.24]]]],
    ["volcano", [[[-0.95, 0.85], [-0.3, -0.2], [0.3, -0.2], [0.95, 0.85], [-0.95, 0.85]], [[0, -0.2], [0, -0.85]], ...both([[0.14, -0.2], [0.3, -0.7], [0.55, -0.55]])]],
    ["forest", [pine(0, 0.62, 1.5, 0.42), pine(-0.66, 0.72, 1, 0.3), pine(0.66, 0.72, 1.1, 0.3)]],
    ["tree park countryside wood roots", [round(0, -0.32, 0.58, 9), [[0, 0.92], [0, 0.26], [0, -0.2]], [[0, 0.2], [0.24, -0.14]], [[0, 0.06], [-0.2, -0.24]]]],
    ["flower garden spring-season", [round(0, -0.45, 0.15, 5), ...[0, 72, 144, 216, 288].map((d) => { const p = (r, a) => turn(0, -0.45, r, a - 90, a - 90, 1)[0]; return [p(0.15, d), p(0.42, d - 24), p(0.5, d), p(0.42, d + 24), p(0.15, d)]; }), [[0, 0.05], [0, 0.95]], [[0, 0.7], [0.4, 0.35], [0.34, 0.62], [0, 0.7]]]],
    ["leaf autumn plant grass", [[[-0.75, 0.85], [-0.45, 0.45], [-0.5, -0.1], [-0.1, -0.6], [0.8, -0.85], [0.65, 0], [0.2, 0.42], [-0.45, 0.45]], [[-0.45, 0.45], [0.1, -0.12], [0.5, -0.55]]]],
    ["mushroom", [sym([[0, -0.78], [0.58, -0.5], [0.85, 0], [0.24, 0.05], [0.3, 0.85]]), [[-0.24, 0.05], [0.24, 0.05]], [[-0.3, 0.85], [0.3, 0.85]]]],
    // Creatures
    ["owl", [sym([[0, -0.6], [0.24, -0.6], [0.54, -0.86], [0.62, -0.1], [0.44, 0.6], [0, 0.92]]), ...both(round(0.26, -0.22, 0.19, 6)), [[-0.09, 0.06], [0, 0.26], [0.09, 0.06]]]],
    ["bird crow eagle dove swan flying", [[[1, -0.04], [0.74, -0.22], [0.42, -0.08], [0.1, -0.2], [-0.24, -0.92], [-0.36, -0.14], [-0.96, 0.12], [-0.62, 0.3], [-0.9, 0.58], [-0.2, 0.38], [0.36, 0.32], [0.74, 0.08], [1, -0.04]]]],
    ["cat tiger", [sym([[0, -0.42], [0.28, -0.46], [0.56, -0.9], [0.68, -0.2], [0.56, 0.3], [0.25, 0.62], [0, 0.7]]), ...both([[0.2, -0.04], [0.38, -0.1]]), [[-0.08, 0.24], [0, 0.34], [0.08, 0.24]], ...both([[0.34, 0.26], [0.95, 0.16]]), ...both([[0.34, 0.38], [0.9, 0.48]])]],
    ["dog", [sym([[0, -0.62], [0.36, -0.58], [0.46, -0.1], [0.34, 0.45], [0, 0.74]]), ...both([[0.36, -0.58], [0.72, -0.42], [0.84, 0.12], [0.62, 0.28], [0.46, -0.1]]), ...both([[0.2, -0.16]]), [[-0.13, 0.24], [0.13, 0.24], [0, 0.4], [-0.13, 0.24]]]],
    ["wolf fox", [sym([[0, -0.35], [0.3, -0.45], [0.62, -0.95], [0.72, -0.25], [0.9, 0.1], [0.35, 0.35], [0, 0.88]]), ...both([[0.2, 0], [0.42, -0.1]]), [[-0.12, 0.62], [0, 0.56], [0.12, 0.62]]]],
    ["bear", [sym([[0, -0.55], [0.34, -0.55], [0.42, -0.85], [0.72, -0.82], [0.76, -0.5], [0.62, -0.3], [0.7, 0.15], [0.42, 0.62], [0, 0.76]]), oval(0, 0.3, 0.26, 0.2, 6), ...both([[0.3, -0.12]])]],
    ["rabbit", [sym([[0, -0.1], [0.12, -0.2], [0.12, -0.85], [0.3, -0.95], [0.42, -0.7], [0.36, -0.12], [0.5, 0.2], [0.36, 0.62], [0, 0.8]]), ...both([[0.2, 0.18]]), [[-0.08, 0.42], [0, 0.5], [0.08, 0.42]]]],
    ["mouse hamster", [sym([[0, -0.25], [0.25, -0.25], [0.5, 0.1], [0.3, 0.5], [0, 0.85]]), ...both(round(0.5, -0.5, 0.3, 6)), ...both([[0.2, 0.15]])]],
    ["deer", [sym([[0, -0.15], [0.22, -0.15], [0.3, 0.1], [0.18, 0.65], [0, 0.85]]), ...both([[0.22, -0.15], [0.58, -0.2], [0.3, 0.1]]), ...both([[0.12, -0.15], [0.25, -0.5], [0.6, -0.62], [0.7, -0.95]]), ...both([[0.25, -0.5], [0.2, -0.9]]), ...both([[0.6, -0.62], [0.92, -0.58]])]],
    ["horse donkey zebra", [[[-0.5, 0.9], [-0.35, 0.35], [-0.05, 0], [-0.45, 0.08], [-0.7, 0.24], [-0.86, 0.02], [-0.55, -0.4], [-0.2, -0.68], [-0.06, -0.95], [0.1, -0.68], [0.45, -0.4], [0.62, 0.1], [0.6, 0.9], [-0.5, 0.9]], [[-0.24, -0.38]]]],
    ["fish shark", [[[-0.95, 0], [-0.5, -0.42], [0.06, -0.42], [0.5, 0], [0.06, 0.42], [-0.5, 0.42], [-0.95, 0]], [[0.5, 0], [0.98, -0.44], [0.86, 0], [0.98, 0.44], [0.5, 0]], [[-0.56, -0.08]]]],
    ["whale dolphin sea-creature", [[[-0.95, 0.1], [-0.7, -0.3], [-0.2, -0.42], [0.3, -0.2], [0.62, 0.05], [0.75, -0.25], [0.58, -0.52], [0.85, -0.42], [1, -0.62], [0.95, -0.2], [0.8, 0.15], [0.45, 0.45], [-0.2, 0.55], [-0.75, 0.42], [-0.95, 0.1]], [[-0.62, 0.08]], [[-0.66, -0.92], [-0.42, -0.72], [-0.2, -0.92]], [[-0.42, -0.72], [-0.42, -0.52]]]],
    ["turtle", [[[-0.7, 0.25], [-0.55, -0.2], [-0.15, -0.45], [0.25, -0.4], [0.55, -0.1], [0.62, 0.25], [-0.7, 0.25]], [[0.55, -0.1], [0.85, -0.14], [1, 0.02], [0.9, 0.2], [0.62, 0.25]], [[-0.45, 0.25], [-0.52, 0.55], [-0.25, 0.55], [-0.2, 0.25]], [[0.2, 0.25], [0.25, 0.55], [0.5, 0.55], [0.45, 0.25]], [[-0.32, 0.25], [-0.15, -0.08], [0.2, -0.08], [0.34, 0.25]]]],
    ["snake worm", [[[-0.95, 0.62], [-0.74, 0.3], [-0.45, 0.2], [-0.2, 0.42], [0.05, 0.66], [0.36, 0.62], [0.5, 0.34], [0.36, 0.04], [0.16, -0.24], [0.26, -0.56], [0.56, -0.66], [0.76, -0.5]], [[0.76, -0.5], [0.98, -0.52]], [[0.76, -0.5], [0.9, -0.3]]]],
    ["spider", [round(0, 0.15, 0.28, 6), round(0, -0.27, 0.14, 5), [[0, -0.41], [0, -1]], ...both([[0.14, -0.24], [0.56, -0.5], [0.8, -0.2]]), ...both([[0.25, 0.02], [0.7, -0.08], [0.95, 0.28]]), ...both([[0.26, 0.24], [0.64, 0.32], [0.82, 0.72]]), ...both([[0.16, 0.38], [0.42, 0.6], [0.46, 0.95]])]],
    ["butterfly moth caterpillar changing-shape", [[[0, -0.38], [0, 0.08], [0, 0.6]], ...both([[0, -0.25], [0.36, -0.8], [0.92, -0.76], [0.86, -0.14], [0.4, 0.08], [0, 0.08]]), ...both([[0.4, 0.08], [0.72, 0.44], [0.46, 0.86], [0, 0.3]]), ...both([[0, -0.38], [0.2, -0.92]])]],
    ["snail", [turn(-0.1, 0.05, 0.12, 0, 620, 15, 0.58), [[-0.95, 0.66], [0.55, 0.66], [0.8, 0.35], [0.72, 0]], [[0.8, 0.35], [1, 0.04]]]],
    ["ghost", [[[-0.5, 0.85], [-0.55, -0.2], [-0.35, -0.7], [0, -0.88], [0.35, -0.7], [0.55, -0.2], [0.5, 0.85], [0.25, 0.6], [0, 0.85], [-0.25, 0.6], [-0.5, 0.85]], ...both([[0.18, -0.3]]), round(0, 0.02, 0.1, 4)]],
    // People and the body
    ["man woman friend stranger partner old-love teacher celebrity standing", person],
    ["people crowd group family meeting party dancing twins sibling reunion", [...at(-0.48, 0.05, 0.9, person), ...at(0.48, 0.05, 0.9, person)]],
    ["mother father parents child grandmother grandfather your-son-daughter", [...at(-0.36, 0, 0.98, person), ...at(0.52, 0.36, 0.6, person)]],
    ["falling", [...at(0, 0.1, 0.72, person.map((l) => l.map(([x, y]) => [x, -y]))), ...[-0.62, 0.62].map((X) => [[X, -0.9], [X, -0.5]]), [[0, -0.98], [0, -0.72]]]],
    ["walking running feet following chased", [oval(-0.36, 0.3, 0.2, 0.33, 7), oval(-0.36, 0.82, 0.13, 0.12, 4), oval(0.36, -0.55, 0.2, 0.33, 7), oval(0.36, -0.03, 0.13, 0.12, 4)]],
    ["hands touching holding help waving handshake", [[[-0.35, 0.95], [-0.45, 0.35], [-0.85, -0.08], [-0.7, -0.26], [-0.36, 0.02], [-0.4, -0.7], [-0.21, -0.76], [-0.12, -0.1], [-0.07, -0.93], [0.12, -0.93], [0.14, -0.1], [0.28, -0.8], [0.46, -0.74], [0.38, 0], [0.57, -0.5], [0.73, -0.42], [0.56, 0.35], [0.35, 0.95], [-0.35, 0.95]]]],
    ["eyes watching being-watched", [[[-1, 0], [-0.55, -0.43], [0, -0.58], [0.55, -0.43], [1, 0], [0.55, 0.43], [0, 0.58], [-0.55, 0.43], [-1, 0]], round(0, 0, 0.27, 6), [[0, -0.58], [0, -0.94]], ...both([[0.55, -0.43], [0.74, -0.78]])]],
    ["heart love kissing embrace", [sym([[0, -0.35], [0.28, -0.72], [0.65, -0.72], [0.88, -0.35], [0.7, 0.15], [0, 0.88]])]],
    ["losing-teeth", [sym([[0, -0.55], [0.35, -0.75], [0.65, -0.5], [0.55, 0.05], [0.4, 0.8], [0.2, 0.75], [0, 0.2]])]],
    // Places
    ["house childhood-home cabin abandoned-house", [house, [[-0.2, 0.88], [-0.2, 0.28], [0.2, 0.28], [0.2, 0.88]]]],
    ["church", [[[-0.5, 0.9], [-0.5, 0.05], [0, -0.4], [0.5, 0.05], [0.5, 0.9], [-0.5, 0.9]], [[0, -0.4], [0, -0.74], [0, -0.98]], [[-0.17, -0.74], [0.17, -0.74]], [[-0.15, 0.9], [-0.15, 0.5], [0, 0.35], [0.15, 0.5], [0.15, 0.9]]]],
    ["city street building apartment hotel office", [[[-0.95, 0.85], [-0.95, -0.1], [-0.55, -0.1], [-0.55, -0.7], [-0.15, -0.7], [-0.15, 0.1], [0.15, 0.1], [0.15, -0.45], [0.35, -0.9], [0.55, -0.45], [0.55, 0.25], [0.95, 0.25], [0.95, 0.85], [-0.95, 0.85]], [[-0.35, -0.4]], [[-0.35, 0]], [[0.35, -0.1]], [[0.35, 0.3]], [[-0.75, 0.3]]]],
    ["castle mansion", [sym([[0, -0.55], [0.12, -0.55], [0.12, -0.8], [0.36, -0.8], [0.36, -0.2], [0.6, -0.2], [0.6, -0.48], [0.86, -0.48], [0.86, 0.85], [0, 0.85]]), [[-0.2, 0.85], [-0.2, 0.4], [0, 0.22], [0.2, 0.4], [0.2, 0.85]]]],
    ["tunnel cave hole basement", [[[-0.9, 0.8], [-0.9, 0], [-0.55, -0.6], [0, -0.82], [0.55, -0.6], [0.9, 0], [0.9, 0.8]], [[-0.45, 0.8], [-0.45, 0.25], [-0.25, -0.05], [0, -0.15], [0.25, -0.05], [0.45, 0.25], [0.45, 0.8]], [[-0.9, 0.8], [-0.45, 0.8]], [[0.45, 0.8], [0.9, 0.8]]]],
    ["cemetery funeral someone-who-has-died burying", [[[-0.5, 0.82], [-0.5, -0.4], [-0.3, -0.75], [0, -0.88], [0.3, -0.75], [0.5, -0.4], [0.5, 0.82]], [[-0.9, 0.82], [0.9, 0.82]], [[0, -0.5], [0, 0.25]], [[-0.22, -0.25], [0.22, -0.25]]]],
    ["tent camp", [[[-0.95, 0.75], [0, -0.75], [0.95, 0.75], [-0.95, 0.75]], [[-0.25, 0.75], [0, -0.1], [0.25, 0.75]]]],
    // Ways
    ["road trail crossroads travel", [[[-1, -0.6], [-0.15, -0.6], [0.15, -0.6], [1, -0.6]], [[-0.85, 0.9], [-0.15, -0.6]], [[0.85, 0.9], [0.15, -0.6]], [[0, 0.85], [0, 0.48]], [[0, 0.2], [0, -0.06]], [[0, -0.26], [0, -0.4]]]],
    ["bridge crossing", [[[-1, 0.3], [1, 0.3]], [[-1, 0.05], [-0.5, -0.65], [-0.25, -0.15], [0, 0.02], [0.25, -0.15], [0.5, -0.65], [1, 0.05]], ...both([[0.5, -0.65], [0.5, 0.75]]), ...both([[0.25, -0.15], [0.25, 0.3]]), ...both([[0.78, -0.26], [0.78, 0.3]])]],
    ["stairs escalator", [[[-0.95, 0.85], [-0.55, 0.85], [-0.55, 0.45], [-0.15, 0.45], [-0.15, 0.05], [0.25, 0.05], [0.25, -0.35], [0.65, -0.35], [0.65, -0.75], [0.98, -0.75]]]],
    ["ladder", [[[-0.35, -0.95], [-0.45, 0.95]], [[0.35, -0.95], [0.45, 0.95]], ...[-0.6, -0.2, 0.2, 0.6].map((Y) => [[-0.39 - Y * 0.05, Y], [0.39 + Y * 0.05, Y]])]],
    ["car taxi traffic no-driver", [[[-0.95, 0.35], [-0.9, 0], [-0.52, -0.08], [-0.28, -0.48], [0.3, -0.48], [0.58, -0.06], [0.92, 0.05], [0.95, 0.35], [-0.95, 0.35]], [[-0.52, -0.08], [0.58, -0.06]], round(-0.5, 0.42, 0.2, 6), round(0.52, 0.42, 0.2, 6)]],
    ["bus truck", [box(0, -0.05, 0.95, 0.5), [[-0.95, 0], [0.95, 0]], [[-0.35, -0.55], [-0.35, 0]], [[0.28, -0.55], [0.28, 0]], round(-0.5, 0.5, 0.19, 6), round(0.5, 0.5, 0.19, 6)]],
    ["train station", [[[-0.9, 0.4], [-0.9, -0.65], [-0.28, -0.65], [-0.28, -0.15], [0.42, -0.15], [0.38, -0.55], [0.68, -0.55], [0.64, -0.15], [0.86, -0.1], [0.95, 0.4], [-0.9, 0.4]], box(-0.59, -0.33, 0.17, 0.15), round(-0.55, 0.55, 0.22, 6), round(0.05, 0.6, 0.16, 5), round(0.6, 0.6, 0.16, 5)]],
    ["plane airport", [sym([[0, -0.95], [0.12, -0.7], [0.12, -0.25], [0.95, 0.2], [0.95, 0.38], [0.12, 0.15], [0.1, 0.6], [0.36, 0.82], [0.36, 0.95], [0, 0.86]])]],
    ["boat ship pirate", [[[-0.95, 0.42], [-0.55, 0.88], [0.52, 0.88], [0.95, 0.42], [0, 0.42], [-0.95, 0.42]], [[0, 0.42], [0, -0.96], [0.74, 0.2], [0, 0.2]], [[0, -0.66], [-0.52, 0.2], [0, 0.2]]]],
    ["bicycle motorbike", [round(-0.56, 0.36, 0.38, 8), round(0.56, 0.36, 0.38, 8), [[-0.56, 0.36], [-0.26, -0.24], [0.36, -0.24], [0, 0.36], [-0.56, 0.36]], [[0, 0.36], [-0.32, -0.46]], [[0.56, 0.36], [0.3, -0.5], [0.54, -0.58]], [[-0.48, -0.46], [-0.16, -0.46]]]],
    ["wheel steering tyre", [round(0, 0, 0.88, 10), round(0, 0, 0.18, 5), ...[0, 72, 144, 216, 288].map((d) => turn(0, 0, 0.18, d - 90, d - 90, 1, 0.84))]],
    ["suitcase belongings getting-ready", [box(0, 0.2, 0.85, 0.58), [[-0.28, -0.38], [-0.28, -0.7], [0.28, -0.7], [0.28, -0.38]], ...both([[0.5, -0.38], [0.5, 0.78]])]],
    // Things
    ["door", [[[-0.5, 0.9], [-0.5, -0.45], [-0.32, -0.8], [0, -0.94], [0.32, -0.8], [0.5, -0.45], [0.5, 0.9], [-0.5, 0.9]], [[0.26, 0.14]]]],
    ["opening room gate", [[[0.52, 0.72], [0.52, -0.86], [-0.5, -0.86], [-0.5, 0.72], [0.52, 0.72]], [[-0.5, -0.86], [0.1, -0.6], [0.1, 0.98], [-0.5, 0.72]]]],
    ["window curtain", [box(0, 0, 0.66, 0.88), [[0, -0.88], [0, 0], [0, 0.88]], [[-0.66, 0], [0, 0], [0.66, 0]], [[-0.82, 0.88], [0.82, 0.88]]]],
    ["key", [round(0, -0.55, 0.38, 7), [[0, -0.17], [0, 0.3], [0, 0.62], [0, 0.96], [0.42, 0.96]], [[0, 0.62], [0.36, 0.62]]]],
    ["mirror", [oval(0, -0.3, 0.5, 0.64, 10), [[0, 0.34], [0, 0.95]], [[-0.24, -0.36], [0.06, -0.7]]]],
    ["bed sleeping", [[[-0.95, 0.75], [-0.95, 0.3], [-0.95, -0.55]], [[-0.95, 0.3], [0.95, 0.3], [0.95, 0.75]], [[-0.85, 0.3], [-0.85, 0.02], [-0.42, 0.02], [-0.35, 0.3]], [[-0.35, 0.3], [-0.2, -0.04], [0.8, 0.02], [0.95, 0.3]]]],
    ["chair sitting", [[[-0.45, -0.95], [-0.5, 0.1], [-0.55, 0.9]], [[-0.5, 0.1], [0.45, 0.1], [0.5, 0.9]], [[-0.45, -0.95], [-0.2, -0.9], [-0.22, 0.1]]]],
    ["table", [[[-0.95, -0.1], [0.95, -0.1]], ...both([[0.72, -0.1], [0.78, 0.85]]), [[-0.2, -0.1], [-0.26, -0.5], [0.2, -0.5], [0.14, -0.1]], [[0.2, -0.42], [0.38, -0.34], [0.16, -0.2]]]],
    ["candle lamp", [box(0, 0.45, 0.2, 0.45), [[0, 0], [0, -0.2], [0.17, -0.5], [0, -0.92], [-0.17, -0.5], [0, -0.2]]]],
    ["clock late alarm waiting", [round(0, 0, 0.86, 12), [[0, -0.55], [0, 0], [0.38, 0.22]]]],
    ["book story poem library learning holy-book", [...both([[0, -0.35], [0.45, -0.55], [0.95, -0.4], [0.95, 0.5], [0.45, 0.35], [0, 0.55]]), [[0, -0.35], [0, 0.55]], ...both([[0.22, -0.14], [0.74, -0.2]]), ...both([[0.22, 0.12], [0.74, 0.06]])]],
    ["letter sending", [box(0, 0.05, 0.9, 0.6), [[-0.9, -0.55], [0, 0.15], [0.9, -0.55]]]],
    ["writing pen exam paper", [[[-0.85, 0.9], [-0.72, 0.5], [0.5, -0.78], [0.82, -0.46], [-0.45, 0.78], [-0.85, 0.9]], [[0.3, -0.57], [0.62, -0.26]], [[0.05, 0.9], [0.9, 0.9]]]],
    ["gift birthday christmas", [box(0, 0.45, 0.68, 0.45), box(0, -0.16, 0.8, 0.16), [[0, -0.32], [0, 0], [0, 0.9]], ...both([[0, -0.32], [0.2, -0.75], [0.5, -0.72], [0, -0.32]])]],
    ["box", [[[-0.72, -0.3], [0, -0.66], [0.72, -0.3], [0, 0.06], [-0.72, -0.3], [-0.72, 0.5], [0, 0.9], [0.72, 0.5], [0.72, -0.3]], [[0, 0.06], [0, 0.9]]]],
    ["crown king prince royalty ruler", [[[-0.8, 0.6], [-0.94, -0.42], [-0.42, 0.08], [0, -0.74], [0.42, 0.08], [0.94, -0.42], [0.8, 0.6], [0, 0.6], [-0.8, 0.6]]]],
    ["ring wedding jewellery proposal jewel", [round(0, 0.3, 0.6, 10), [[0, -0.3], [-0.32, -0.66], [-0.16, -0.9], [0.16, -0.9], [0.32, -0.66], [0, -0.3]], [[-0.32, -0.66], [0.32, -0.66]]]],
    ["sword knife fighting war knight", [[[0, -0.98], [0.12, -0.75], [0.12, 0.35], [-0.12, 0.35], [-0.12, -0.75], [0, -0.98]], [[-0.44, 0.35], [-0.12, 0.35]], [[0.12, 0.35], [0.44, 0.35]], [[0, 0.35], [0, 0.92]]]],
    ["bow-arrow pointing straight-line", [[[-0.85, 0.85], [0.85, -0.85]], [[0.3, -0.8], [0.85, -0.85], [0.8, -0.3]], [[-0.85, 0.45], [-0.6, 0.6], [-0.45, 0.85]]]],
    ["umbrella-cover", [[[-0.9, 0], [-0.65, -0.5], [0, -0.8], [0.65, -0.5], [0.9, 0], [0.45, -0.12], [0, 0], [-0.45, -0.12], [-0.9, 0]], [[0, -0.8], [0, 0], [0, 0.75], [0.15, 0.92], [0.3, 0.75]]]],
    ["cup drink coffee", [[[-0.6, -0.3], [-0.5, 0.5], [-0.25, 0.78], [0.25, 0.78], [0.5, 0.5], [0.6, -0.3], [-0.6, -0.3]], [[0.58, -0.12], [0.92, -0.05], [0.86, 0.3], [0.53, 0.36]], ...[-0.2, 0.2].map((X) => [[X, -0.48], [X + 0.1, -0.68], [X, -0.9]])]],
    ["food soup cooking pot plate rice", [[[-0.88, 0], [0.88, 0], [0.62, 0.5], [0.28, 0.75], [-0.28, 0.75], [-0.62, 0.5], [-0.88, 0]], ...[-0.35, 0, 0.35].map((X) => [[X, -0.2], [X + 0.1, -0.42], [X - 0.04, -0.62], [X + 0.06, -0.86]])]],
    ["apple fruit", [sym([[0, -0.35], [0.35, -0.55], [0.7, -0.35], [0.72, 0.2], [0.4, 0.78], [0, 0.7]]), [[0, -0.35], [0.06, -0.62], [0.02, -0.9]], [[0.06, -0.62], [0.35, -0.9], [0.5, -0.7], [0.06, -0.62]]]],
    ["money coin treasure", [round(0, 0, 0.84, 10), round(0, 0, 0.6, 8), [[0, -0.3], [0.2, 0], [0, 0.3], [-0.2, 0], [0, -0.3]]]],
    ["clothes uniform coat", [sym([[0, -0.6], [0.25, -0.8], [0.55, -0.7], [0.95, -0.22], [0.7, 0], [0.5, -0.2], [0.5, 0.85], [0, 0.85]])]],
    ["dress", [sym([[0, -0.5], [0.16, -0.9], [0.34, -0.88], [0.3, -0.45], [0.2, -0.1], [0.68, 0.88], [0, 0.95]]), [[-0.2, -0.1], [0.2, -0.1]]]],
    ["shoes", [[[-0.5, -0.75], [-0.52, 0.6], [0.92, 0.6], [0.86, 0.25], [0.35, 0.05], [0.1, -0.25], [0.1, -0.75], [-0.5, -0.75]], [[-0.52, 0.4], [0.9, 0.42]]]],
    ["hat", [[[-0.95, 0.55], [-0.5, 0.5], [0.5, 0.5], [0.95, 0.55], [0.5, 0.72], [-0.5, 0.72], [-0.95, 0.55]], [[-0.5, 0.5], [-0.42, -0.65], [0, -0.55], [0.42, -0.65], [0.5, 0.5]], [[-0.47, 0.2], [0.47, 0.2]]]],
    ["mask theatre performance", [sym([[0, -0.4], [0.45, -0.55], [0.95, -0.45], [0.85, 0.1], [0.5, 0.4], [0.15, 0.25], [0, 0.05]]), ...both(oval(0.46, -0.1, 0.2, 0.12, 5))]],
    ["phone broken-phone", [box(0, 0, 0.45, 0.95), [[-0.45, -0.68], [0.45, -0.68]], [[-0.45, 0.6], [0.45, 0.6]], [[0, 0.78]]]],
    ["screen television computer internet film", [box(0, -0.2, 0.92, 0.6), [[0, 0.4], [0, 0.8]], [[-0.42, 0.8], [0.42, 0.8]]]],
    ["photograph camera", [[[-0.9, 0.6], [-0.9, -0.4], [-0.4, -0.4], [-0.25, -0.68], [0.25, -0.68], [0.4, -0.4], [0.9, -0.4], [0.9, 0.6], [-0.9, 0.6]], round(0, 0.1, 0.34, 8)]],
    ["music song singing band", [[[-0.45, 0.6], [-0.45, -0.4], [-0.45, -0.72], [0.55, -0.92], [0.55, -0.6], [0.55, 0.4]], [[-0.45, -0.4], [0.55, -0.6]], round(-0.65, 0.62, 0.2, 6), round(0.35, 0.42, 0.2, 6)]],
    ["bell", [sym([[0, -0.75], [0.3, -0.6], [0.42, 0.1], [0.72, 0.55]]), [[-0.72, 0.55], [0.72, 0.55]], [[0, -0.75], [0, -0.95]], round(0, 0.75, 0.13, 5)]],
    ["ball sport team", [round(0, 0, 0.84, 10), ...both([[0.5, -0.67], [0.22, -0.3], [0.22, 0.3], [0.5, 0.67]])]],
    ["balloon", [oval(0, -0.35, 0.5, 0.6, 9), [[0, 0.25], [0.12, 0.5], [-0.08, 0.74], [0.05, 0.98]]]],
    ["kite", [[[0.1, -0.95], [0.6, -0.4], [0, 0.35], [-0.35, -0.5], [0.1, -0.95]], [[0.1, -0.95], [0, 0.35]], [[-0.35, -0.5], [0.6, -0.4]], [[0, 0.35], [-0.25, 0.55], [-0.05, 0.75], [-0.35, 0.95]]]],
    ["cage trapped prison", [sym([[0, -0.85], [0.45, -0.65], [0.62, -0.2], [0.62, 0.85], [0, 0.85]]), [[0, -0.85], [0, 0.85]], ...both([[0.32, -0.72], [0.32, 0.85]]), [[-0.62, -0.2], [0.62, -0.2]]]],
    ["spiral spinning", [turn(0, 0, 0.05, 0, 900, 20, 0.9)]],
  ];
  const drawn = new Map();
  for (const [ids, lines] of list) {
    const stars = [], joins = [], star = ([X, Y]) => { let i = stars.findIndex((o) => Math.hypot(o[0] - X, o[1] - Y) < 0.02); if (i < 0) i = stars.push([X, Y]) - 1; return i; };
    lines.forEach((l) => l.forEach((p, i) => { const b = star(p), a = i ? star(l[i - 1]) : b; if (a !== b) joins.push([a, b]); }));
    const D = { stars, joins };
    ids.split(" ").forEach((id) => drawn.set(id, D));
  }
  return drawn;
})();

// The dream playing. start(words): from a saved dream's words, laid out; place(words): they have moved.
const dreamPlay = (() => {
  const EACH = 1600;   // how long each picture takes, its turning into the next included
  const MELT = 0.35, MID = (1 + MELT) / 2;   // the part of that time when the stars set off; halfway there, the next word lights up
  const LONGEST = 1100;   // how far down the dust rises from
  const clamp = (v) => Math.min(1, Math.max(0, v)), ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
  const rnd = (n) => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
  let glow = null, play = null;
  function glowDot() {
    const c = document.createElement("canvas"), g = c.getContext("2d"), q = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    c.width = c.height = 64;
    q.addColorStop(0, "rgba(255, 226, 160, .9)"); q.addColorStop(0.25, "rgba(240, 200, 120, .3)"); q.addColorStop(1, "rgba(240, 200, 120, 0)");
    g.fillStyle = q; g.fillRect(0, 0, 64, 64);
    return c;
  }
  function dot(x, X, Y, z, a, wide) {
    const q = z * wide;
    x.globalAlpha = clamp(a) * 0.8; x.drawImage(glow, X - q / 2, Y - q / 2, q, q);
    x.globalAlpha = clamp(a); x.beginPath(); x.arc(X, Y, z, 0, 7); x.fill();
  }
  // Which star goes where: each to a near place in the next picture, the ways kept short
  // together. Where the next has more stars some split in two; where it has fewer some join.
  const ways = new Map();
  function way(A, B) {
    if (!ways.has(A)) ways.set(A, new Map());
    const known = ways.get(A);
    if (known.has(B)) return known.get(B);
    const far = (i, j) => (A.stars[i][0] - B.stars[j][0]) ** 2 + (A.stars[i][1] - B.stars[j][1]) ** 2;
    const a = A.stars.length, b = B.stars.length, few = Math.min(a, b), cost = a <= b ? far : (i, j) => far(j, i);   // (the picture with fewer stars chooses)
    const spot = Array.from({ length: Math.max(a, b) }, (_, i) => i);
    for (let pass = 0, better = true; better && pass < 20; pass++) {   // two swap places whenever that's shorter
      better = false;
      for (let i = 0; i < few; i++) for (let k = i + 1; k < spot.length; k++) {
        const was = cost(i, spot[i]) + (k < few ? cost(k, spot[k]) : 0), would = cost(i, spot[k]) + (k < few ? cost(k, spot[i]) : 0);
        if (would < was - 1e-9) { [spot[i], spot[k]] = [spot[k], spot[i]]; better = true; }
      }
    }
    const to = Array(a).fill(-1), from = Array(b).fill(-1), near = (n, d) => { let m = 0; for (let i = 1; i < n; i++) if (d(i) < d(m)) m = i; return m; };
    for (let i = 0; i < few; i++) { const [p, q] = a <= b ? [i, spot[i]] : [spot[i], i]; to[p] = q; from[q] = p; }
    const join = to.map((q) => q < 0), split = from.map((p) => p < 0);
    const w = { join, split, to: to.map((q, i) => q < 0 ? near(b, (j) => far(i, j)) : q), from: from.map((p, j) => p < 0 ? near(a, (i) => far(i, j)) : p) };
    known.set(B, w);
    return w;
  }
  function web(x, D, pts, a) {   // a picture's lines between its stars, wherever those are now
    if (a <= 0) return;
    x.globalAlpha = a * 0.9; x.beginPath();
    D.joins.forEach(([i, j]) => { x.moveTo(...pts[i]); x.lineTo(...pts[j]); });
    x.stroke();
  }
  function light(k) {
    if (play.lit === k) return;
    play.all[play.lit]?.word.classList.remove("lit");
    play.all[k].word.classList.add("lit");
    play.lit = k;
  }
  function draw(t) {
    const { x, W, H, HIGH, SIZE, all } = play, one = all.length === 1, along = play.time / EACH, n = Math.floor(along) % all.length, u = one || calm ? 0.2 : along % 1;
    const from = all[n], to = all[(n + 1) % all.length], A = from.D, B = to.D, now = u < MID ? from : to, s = calm ? 0 : t, big = Math.sqrt(SIZE / 56);   // (a large picture has slightly larger stars)
    const wide = Math.cos(Math.sin(s / 1700) * 0.35), roll = 0.06 * Math.sin(s / 2300), X0 = W / 2, Y0 = HIGH / 2 - 4, at = ([a, b]) => [X0 + (a * wide - b * roll) * SIZE, Y0 + (b + a * roll) * SIZE];
    light(u < MID ? n : (n + 1) % all.length);
    x.clearRect(0, 0, W, H); x.fillStyle = "#fff0cd"; x.strokeStyle = "#f0d49a"; x.lineCap = "round"; x.lineWidth = 1.2 * big;
    if (!calm) for (let i = 0; i < 16; i++) {   // the dust, thinning as one word hands over to the next
      const e = (t / 1700 + i / 16) % 1, low = Math.min(now.y, H - 10), X = now.x + (X0 - now.x) * ease(e) + Math.sin(e * 6 + i) * 9 * Math.sin(e * Math.PI), Y = low + (Y0 + SIZE * 0.8 - low) * e;
      dot(x, X, Y, 0.6 + rnd(i) * 0.6, Math.min(1, e * 6) * Math.min(1, (1 - e) * 4) * 0.85 * (one ? 1 : clamp(Math.abs(u - MID) * 12)), 6);
    }
    const e = A === B ? 0 : ease((u - MELT) / (1 - MELT)), w = way(A, B), mix = (p, q) => at([p[0] + (q[0] - p[0]) * e, p[1] + (q[1] - p[1]) * e]);   // the stars glide to their new places; the old lines stretch along and thin out as the new ones come
    const old = A.stars.map((p, i) => mix(p, B.stars[w.to[i]])), fresh = B.stars.map((q, j) => mix(A.stars[w.from[j]], q));
    web(x, A, old, 1 - ease(e / 0.7)); web(x, B, fresh, ease((e - 0.3) / 0.7));
    old.forEach((p, i) => dot(x, ...p, 1.3 * big, w.join[i] ? 1 - e : 1, 7));
    if (e > 0) fresh.forEach((p, j) => { if (w.split[j]) dot(x, ...p, 1.3 * big, e, 7); });
    x.globalAlpha = 1;
  }
  function go(t) {
    if (!play) return;
    play.going = 0;
    if (!play.sheet.isConnected) { play = null; return; }
    if (!play.seen || document.hidden) return;   // (started again when it's back in sight)
    play.time += Math.min(100, Math.max(0, t - (play.last || t))); play.last = t;
    if (play.W && !document.querySelector(".symbol-over")) draw(t);
    if (!calm) play.going = requestAnimationFrame(go);
  }
  const wake = () => { if (play && !play.going) { play.last = 0; play.going = requestAnimationFrame(go); } };
  document.addEventListener("visibilitychange", wake);
  function place(words) {
    if (!play || play.words !== words || !words.clientWidth) return;
    const r = Math.min(2, devicePixelRatio || 1), W = words.clientWidth, H = Math.min(words.offsetHeight, LONGEST), box = words.getBoundingClientRect(), k = box.width / W || 1;
    play.HIGH = parseFloat(getComputedStyle(words).paddingTop); play.SIZE = Math.min((play.HIGH - 46) / 2, W * 0.4);   // the room over the words (.dream-plays in style.css and wide.css), and the picture's half width
    play.all.forEach((o) => { const b = o.word.getClientRects()[0] || box; o.x = (b.left + b.width / 2 - box.left) / k; o.y = (b.top - box.top) / k; });
    if (play.W !== W || play.H !== H) {
      Object.assign(play, { W, H });
      play.sheet.width = W * r; play.sheet.height = H * r;
      play.sheet.style.width = `${W}px`; play.sheet.style.height = `${H}px`;
      play.x.setTransform(r, 0, 0, r, 0, 0);
    }
    wake();
  }
  function start(words) {
    const all = [...words.querySelectorAll(".dream-gold")].map((word) => ({ word, D: DREAM_DRAWINGS.get(word.dataset.symbol) })).filter((o) => o.D);
    const time = play?.words === words ? play.time : 0;   // (after a change to its symbols it plays on)
    play?.watch.disconnect(); play = null;
    words.classList.toggle("dream-plays", !!all.length);
    if (!all.length) return;
    glow ||= glowDot();
    const sheet = document.createElement("canvas");
    sheet.className = "dream-play"; sheet.setAttribute("aria-hidden", "true");
    words.prepend(sheet);
    const mine = play = { words, all, sheet, x: sheet.getContext("2d"), time, last: 0, lit: -1, seen: true, going: 0, W: 0, H: 0 };
    mine.watch = new IntersectionObserver(([e]) => { mine.seen = e.isIntersecting; if (mine.seen && play === mine) wake(); });
    mine.watch.observe(sheet);
    place(words);
  }
  return { start, place };
})();
