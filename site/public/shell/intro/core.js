/* islam.museum scrolling intros: the engine and the drawing kit shared by the ten scenes.
   Loaded only on a homepage visit that plays an intro (docs/engineering/museum-intro.md). The homepage's own head
   script has already chosen the scene, reserved the scroll length (body::before) and painted a cover; this file builds
   the stage, follows native scrolling, and hands over to the homepage at the end. Nothing is fetched or sent. */
(function () {
  "use strict";
  var w = window, d = document, root = d.documentElement;
  if (w.MuseumIntro) return;
  var NS = "http://www.w3.org/2000/svg", TAU = Math.PI * 2;
  var defs = {}, live = null;

  /* ---------- small maths ---------- */
  function c01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function seg(p, a, b) { return c01((p - a) / (b - a)); }
  function io(t) { return t * t * (3 - 2 * t); }
  function out(t) { return 1 - Math.pow(1 - t, 3); }
  function inn(t) { return t * t * t; }
  function f(n) { return Math.round(n * 10) / 10; }
  // Seeded generator: every drawing is the same on every visit, only the choice of intro changes.
  function rng(seed) {
    var s = (seed >>> 0) || 1;
    return function () { s = (s + 0x6D2B79F5) | 0; var t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }

  /* ---------- colour ---------- */
  var C = {
    night: "#06141c", lapis: "#0a2533", teal: "#113f4e", sea: "#1b4958", aqua: "#2a7b88", turq: "#3fa7a3",
    gold: "#c5a059", goldL: "#e3c27a", goldD: "#8c6d3b", sand: "#e6d5b8", ivory: "#f9f8f6", paper: "#f4f0e8",
    clay: "#9e4a38", rust: "#b27b42", green: "#1c4e40", leaf: "#3d7a5a", ink: "#182629", slate: "#2d3748",
    dusk: "#335c67", rose: "#c9806b", plum: "#3b2a4a", ember: "#e9a36b"
  };
  var WING = { time: "#8c6d3b", place: "#1b4958", people: "#9e4a38", ideas: "#1c4e40", objects: "#b27b42", words: "#2d3748", living: "#2a7b88", today: "#335c67", made: "#c5a059" };
  var rgbCache = {};
  function rgb(h) { var v = rgbCache[h]; if (!v) { var n = parseInt(h.slice(1), 16); v = rgbCache[h] = [n >> 16, (n >> 8) & 255, n & 255]; } return v; }
  function mixv(a, b, t) { var x = rgb(a), y = rgb(b); return [Math.round(lerp(x[0], y[0], t)), Math.round(lerp(x[1], y[1], t)), Math.round(lerp(x[2], y[2], t))]; }
  function mix(a, b, t) { var v = mixv(a, b, c01(t)); return "#" + ((1 << 24) + (v[0] << 16) + (v[1] << 8) + v[2]).toString(16).slice(1); }
  function ramp(stops, t) {
    for (var i = 1; i < stops.length; i++) if (t <= stops[i][0]) return mix(stops[i - 1][1], stops[i][1], (t - stops[i - 1][0]) / (stops[i][0] - stops[i - 1][0]));
    return stops[stops.length - 1][1];
  }

  /* ---------- SVG markup helpers (strings: one innerHTML per layer) ---------- */
  function P(dd, fill, extra) { return '<path d="' + dd + '" fill="' + (fill || "none") + '"' + (extra ? " " + extra : "") + "/>"; }
  function R(x, y, ww, hh, fill, extra) { return '<rect x="' + f(x) + '" y="' + f(y) + '" width="' + f(ww) + '" height="' + f(hh) + '" fill="' + (fill || "none") + '"' + (extra ? " " + extra : "") + "/>"; }
  function Ci(cx, cy, r, fill, extra) { return '<circle cx="' + f(cx) + '" cy="' + f(cy) + '" r="' + f(r) + '" fill="' + (fill || "none") + '"' + (extra ? " " + extra : "") + "/>"; }
  function Ln(x1, y1, x2, y2, col, sw, extra) { return '<line x1="' + f(x1) + '" y1="' + f(y1) + '" x2="' + f(x2) + '" y2="' + f(y2) + '" stroke="' + col + '" stroke-width="' + (sw || 1) + '" stroke-linecap="round"' + (extra ? " " + extra : "") + "/>"; }
  function G(inner, tr, extra) { return "<g" + (tr ? ' transform="' + tr + '"' : "") + (extra ? " " + extra : "") + ">" + inner + "</g>"; }
  function St(col, sw, extra) { return 'stroke="' + col + '" stroke-width="' + sw + '" stroke-linecap="round" stroke-linejoin="round"' + (extra ? " " + extra : ""); }
  function at(x, y, s, r) { return "translate(" + f(x) + " " + f(y) + ")" + (r ? " rotate(" + f(r) + ")" : "") + (s != null && s !== 1 ? " scale(" + (Math.round(s * 1000) / 1000) + ")" : ""); }

  /* ---------- shapes ---------- */
  function star(cx, cy, n, Ro, ri, rot) {
    var s = "", a0 = (rot || 0) - Math.PI / 2, i, a, rad;
    for (i = 0; i < n * 2; i++) { a = a0 + i * Math.PI / n; rad = i % 2 ? ri : Ro; s += (i ? "L" : "M") + f(cx + Math.cos(a) * rad) + " " + f(cy + Math.sin(a) * rad); }
    return s + "Z";
  }
  // The eight-point star made of two squares.
  function khatim(cx, cy, Ro, rot) { return star(cx, cy, 8, Ro, Ro * 0.7654, rot); }
  // Arch opening, closed along the floor at `by`.
  function arch(cx, by, wd, h, kind) {
    var x0 = cx - wd / 2, x1 = cx + wd / 2, ay = by - h, r, sy, rise, s, i, n, a, px, py, cr;
    if (kind === "horseshoe") {
      r = wd * 0.56; sy = ay + r + Math.sqrt(r * r - wd * wd / 4);
      return "M" + f(x0) + " " + f(by) + "V" + f(sy) + "A" + f(r) + " " + f(r) + " 0 1 1 " + f(x1) + " " + f(sy) + "V" + f(by) + "Z";
    }
    if (kind === "round") {
      r = wd / 2; sy = ay + r;
      return "M" + f(x0) + " " + f(by) + "V" + f(sy) + "A" + f(r) + " " + f(r) + " 0 0 1 " + f(x1) + " " + f(sy) + "V" + f(by) + "Z";
    }
    if (kind === "foil") {
      r = wd / 2; sy = ay + r; n = 7; s = "M" + f(x0) + " " + f(by) + "V" + f(sy);
      cr = r * Math.sin(Math.PI / (2 * n)) * 1.04;
      for (i = 1; i <= n; i++) { a = Math.PI - i * Math.PI / n; px = cx + Math.cos(a) * r; py = sy - Math.sin(a) * r; s += "A" + f(cr) + " " + f(cr) + " 0 0 1 " + f(px) + " " + f(py); }
      return s + "V" + f(by) + "Z";
    }
    if (kind === "ogee") {
      rise = Math.min(h * 0.62, wd * 0.95); sy = ay + rise;
      return "M" + f(x0) + " " + f(by) + "V" + f(sy) + "C" + f(x0) + " " + f(sy - rise * 0.52) + " " + f(cx - wd * 0.07) + " " + f(ay + rise * 0.4) + " " + f(cx) + " " + f(ay) +
        "C" + f(cx + wd * 0.07) + " " + f(ay + rise * 0.4) + " " + f(x1) + " " + f(sy - rise * 0.52) + " " + f(x1) + " " + f(sy) + "V" + f(by) + "Z";
    }
    rise = Math.min(h * 0.6, wd * 0.84); sy = ay + rise;
    return "M" + f(x0) + " " + f(by) + "V" + f(sy) + "C" + f(x0) + " " + f(sy - rise * 0.6) + " " + f(cx - wd * 0.2) + " " + f(ay + rise * 0.15) + " " + f(cx) + " " + f(ay) +
      "C" + f(cx + wd * 0.2) + " " + f(ay + rise * 0.15) + " " + f(x1) + " " + f(sy - rise * 0.6) + " " + f(x1) + " " + f(sy) + "V" + f(by) + "Z";
  }
  function dome(cx, by, wd, h, kind) {
    var x0 = cx - wd / 2, x1 = cx + wd / 2, ay = by - h;
    if (kind === "onion") return "M" + f(x0 + wd * 0.06) + " " + f(by) + "C" + f(x0 - wd * 0.14) + " " + f(by - h * 0.42) + " " + f(cx - wd * 0.2) + " " + f(by - h * 0.7) + " " + f(cx) + " " + f(ay) +
      "C" + f(cx + wd * 0.2) + " " + f(by - h * 0.7) + " " + f(x1 + wd * 0.14) + " " + f(by - h * 0.42) + " " + f(x1 - wd * 0.06) + " " + f(by) + "Z";
    if (kind === "point") return "M" + f(x0) + " " + f(by) + "C" + f(x0) + " " + f(by - h * 0.62) + " " + f(cx - wd * 0.16) + " " + f(by - h * 0.9) + " " + f(cx) + " " + f(ay) +
      "C" + f(cx + wd * 0.16) + " " + f(by - h * 0.9) + " " + f(x1) + " " + f(by - h * 0.62) + " " + f(x1) + " " + f(by) + "Z";
    return "M" + f(x0) + " " + f(by) + "C" + f(x0) + " " + f(by - h * 0.78) + " " + f(cx - wd * 0.3) + " " + f(ay) + " " + f(cx) + " " + f(ay) +
      "C" + f(cx + wd * 0.3) + " " + f(ay) + " " + f(x1) + " " + f(by - h * 0.78) + " " + f(x1) + " " + f(by) + "Z";
  }
  // Crescent opening to the right; rotate it with a transform.
  function crescentD(cx, cy, r) {
    var a = 0.96, tx = cx + r * Math.cos(a), dy = r * Math.sin(a), r2 = r * 0.84;
    return "M" + f(tx) + " " + f(cy - dy) + "A" + f(r) + " " + f(r) + " 0 1 0 " + f(tx) + " " + f(cy + dy) + "A" + f(r2) + " " + f(r2) + " 0 1 1 " + f(tx) + " " + f(cy - dy) + "Z";
  }
  function crescent(cx, cy, r, fill, rot) { return P(crescentD(cx, cy, r), fill, 'transform="rotate(' + (rot == null ? -35 : rot) + " " + f(cx) + " " + f(cy) + ')"'); }
  function finial(cx, y, h, fill) { return Ln(cx, y, cx, y - h * 0.62, fill, Math.max(1, h * 0.09)) + Ci(cx, y - h * 0.3, h * 0.1, fill) + crescent(cx, y - h * 0.82, h * 0.2, fill, -90); }
  function minaret(x, by, wd, h, kind, fill) {
    var s = "", t = by - h;
    if (kind === "square") {
      s += R(x - wd / 2, by - h * 0.74, wd, h * 0.74, fill) + R(x - wd * 0.62, by - h * 0.765, wd * 1.24, h * 0.03, fill);
      s += R(x - wd * 0.3, by - h * 0.9, wd * 0.6, h * 0.14, fill) + P(dome(x, by - h * 0.9, wd * 0.62, h * 0.05, "round"), fill) + finial(x, by - h * 0.945, h * 0.07, fill);
      return s;
    }
    if (kind === "spiral") {
      var n = 6, i, y0, y1, w0, w1;
      for (i = 0; i < n; i++) { y0 = by - h * 0.9 * i / n; y1 = by - h * 0.9 * (i + 1) / n; w0 = wd * (1 - i * 0.13); w1 = wd * (1 - (i + 1) * 0.13);
        s += P("M" + f(x - w0 / 2) + " " + f(y0) + "L" + f(x - w1 / 2 - wd * 0.04) + " " + f(y1 + h * 0.012) + "H" + f(x + w1 / 2 + wd * 0.04) + "L" + f(x + w0 / 2) + " " + f(y0) + "Z", fill); }
      return s + R(x - wd * 0.09, t, wd * 0.18, h * 0.1, fill);
    }
    s += P("M" + f(x - wd / 2) + " " + f(by) + "L" + f(x - wd * 0.4) + " " + f(by - h * 0.5) + "H" + f(x + wd * 0.4) + "L" + f(x + wd / 2) + " " + f(by) + "Z", fill);
    s += R(x - wd * 0.72, by - h * 0.52, wd * 1.44, h * 0.022, fill) + R(x - wd * 0.34, by - h * 0.74, wd * 0.68, h * 0.24, fill);
    s += R(x - wd * 0.6, by - h * 0.755, wd * 1.2, h * 0.02, fill) + R(x - wd * 0.26, by - h * 0.86, wd * 0.52, h * 0.12, fill);
    if (kind === "mamluk") s += P(dome(x, by - h * 0.86, wd * 0.7, h * 0.08, "onion"), fill) + finial(x, by - h * 0.935, h * 0.07, fill);
    else s += P("M" + f(x - wd * 0.36) + " " + f(by - h * 0.86) + "L" + f(x) + " " + f(by - h * 0.97) + "L" + f(x + wd * 0.36) + " " + f(by - h * 0.86) + "Z", fill) + finial(x, by - h * 0.965, h * 0.05, fill);
    return s;
  }
  function palm(x, by, h, lean, fill) {
    var tx = x + lean * h * 0.22, ty = by - h, L = h * 0.42, s, i, a, ex, ey;
    s = P("M" + f(x) + " " + f(by) + "Q" + f(x + lean * h * 0.04) + " " + f(by - h * 0.5) + " " + f(tx) + " " + f(ty), "none", St(fill, f(h * 0.04)));
    var ang = [-172, -150, -122, -96, -84, -58, -30, -8];
    for (i = 0; i < ang.length; i++) { a = ang[i] * Math.PI / 180; ex = tx + Math.cos(a) * L; ey = ty + Math.sin(a) * L * 0.55 + L * 0.38;
      s += P("M" + f(tx) + " " + f(ty) + "Q" + f(tx + Math.cos(a) * L * 0.62) + " " + f(ty + Math.sin(a) * L * 0.62 - L * 0.16) + " " + f(ex) + " " + f(ey), "none", St(fill, f(h * 0.03))); }
    return s;
  }
  function cypress(x, by, h, fill) { var wd = h * 0.2; return P("M" + f(x) + " " + f(by - h) + "C" + f(x + wd * 0.9) + " " + f(by - h * 0.55) + " " + f(x + wd * 0.7) + " " + f(by - h * 0.12) + " " + f(x) + " " + f(by) + "C" + f(x - wd * 0.7) + " " + f(by - h * 0.12) + " " + f(x - wd * 0.9) + " " + f(by - h * 0.55) + " " + f(x) + " " + f(by - h) + "Z", fill); }
  function ridge(W, y, amp, seed, base, n) {
    var r = rng(seed), a = r() * TAU, b = r() * TAU, c = r() * TAU, s = "M0 " + f(base), i, x;
    n = n || 56;
    for (i = 0; i <= n; i++) { x = W * i / n; s += "L" + f(x) + " " + f(y + amp * (0.55 * Math.sin(x / W * TAU * 1.1 + a) + 0.3 * Math.sin(x / W * TAU * 2.6 + b) + 0.15 * Math.sin(x / W * TAU * 5.3 + c))); }
    return s + "L" + f(W) + " " + f(base) + "Z";
  }
  function stars(W, H, n, seed, col) {
    var r = rng(seed), s = "", i, big;
    for (i = 0; i < n; i++) { big = r() > 0.86; s += '<circle class="' + (r() > 0.55 ? "mi-tw" : "") + '" cx="' + f(r() * W) + '" cy="' + f(r() * H) + '" r="' + (big ? f(1.6 + r() * 1.3) : f(0.6 + r() * 0.9)) + '" fill="' + (col || C.ivory) + '" opacity="' + f(0.45 + r() * 0.55) + '"/>'; }
    return s;
  }
  function cloud(cx, cy, wd, fill, extra) { var h = wd * 0.26; return P("M" + f(cx - wd / 2) + " " + f(cy) + "a" + f(h * 0.7) + " " + f(h * 0.7) + " 0 0 1 " + f(wd * 0.2) + " " + f(-h * 0.7) + "a" + f(h) + " " + f(h) + " 0 0 1 " + f(wd * 0.36) + " " + f(-h * 0.25) + "a" + f(h * 0.8) + " " + f(h * 0.8) + " 0 0 1 " + f(wd * 0.34) + " " + f(h * 0.4) + "a" + f(h * 0.5) + " " + f(h * 0.5) + " 0 0 1 " + f(wd * 0.1) + " " + f(h * 0.55) + "Z", fill, extra); }
  // Hanging mosque lamp: chain from `top`, body centred at (cx, cy).
  function lamp(cx, top, cy, s, body, glow) {
    return Ln(cx, top, cx, cy - 26 * s, body, Math.max(0.8, 1.4 * s)) + Ci(cx, cy + 2 * s, 34 * s, glow, 'opacity=".22"') + Ci(cx, cy + 2 * s, 17 * s, glow, 'opacity=".45"') +
      P("M" + f(cx - 7 * s) + " " + f(cy - 26 * s) + "h" + f(14 * s) + "l" + f(4 * s) + " " + f(8 * s) + "c" + f(13 * s) + " " + f(8 * s) + " " + f(11 * s) + " " + f(26 * s) + " " + f(-2 * s) + " " + f(34 * s) + "l" + f(4 * s) + " " + f(9 * s) + "h" + f(-26 * s) + "l" + f(4 * s) + " " + f(-9 * s) + "c" + f(-13 * s) + " " + f(-8 * s) + " " + f(-15 * s) + " " + f(-26 * s) + " " + f(-2 * s) + " " + f(-34 * s) + "Z", body) +
      Ci(cx, cy + 2 * s, 5.5 * s, glow);
  }
  // Animals are drawn from the side, facing right, with nobody on them; (x, by) is the ground under the middle, h the height.
  // Each camel leg is its own group ([data-leg] holds its hip x) so a scene can swing it as the caravan walks.
  function camel(x, by, h, fill, cloth, extra) {
    var dark = cloth ? mix(cloth, "#0a0f12", 0.4) : fill;
    function leg(lx) { return '<g data-leg="' + lx + '">' + P("M" + (lx - 3.2) + " -50L" + (lx + 3.2) + " -50L" + (lx + 2) + " -24L" + (lx + 2.6) + " -3L" + (lx + 5.5) + " 0L" + (lx - 3) + " 0L" + (lx - 1.6) + " -24Z", fill) + "</g>"; }
    return G(leg(-24) + leg(22) +
      P("M-36 -52C-38 -66 -26 -72 -18 -70C-12 -92 8 -92 14 -70C24 -70 30 -66 32 -60C40 -62 44 -78 48 -92L44 -96C46 -101 54 -103 60 -99L68 -94C70 -91 68 -88 64 -88L56 -88C54 -72 50 -52 34 -46C20 -40 -22 -40 -36 -52Z", fill) +
      P("M-36 -58C-42 -54 -42 -44 -40 -36", "none", St(fill, 2.2)) +
      (cloth ? P("M-20 -70C-12 -90 8 -90 14 -70L18 -52L-22 -52Z", cloth) + R(-22, -59, 40, 3, "#f1e6cf", 'opacity=".75"') + R(-29, -66, 15, 20, dark, 'rx="3"') + R(12, -66, 15, 20, dark, 'rx="3"') + Ln(-22, -60, -22, -48, dark, 1.4) + Ln(20, -60, 20, -48, dark, 1.4) : "") +
      leg(-30) + leg(28), at(x, by, h / 100), extra);
  }
  function horse(x, by, h, fill, cloth, flip) {
    var dark = cloth ? mix(cloth, "#0a0f12", 0.5) : fill, k = h / 100;
    return G(P("M-27 -46L-31 -24L-27 -2L-22 -2L-25 -24L-19 -46Z", fill) + P("M24 -48L22 -2L27 -2L30 -48Z", fill) +
      P("M-38 -62C-40 -74 -28 -78 -14 -76L12 -76C18 -78 22 -84 30 -98L34 -105L38 -99L52 -84C54 -80 52 -77 48 -77L44 -80L38 -84C36 -74 36 -62 32 -52C20 -44 -24 -44 -34 -50C-38 -54 -38 -58 -38 -62Z", fill) +
      P("M12 -78C18 -84 24 -92 30 -100", "none", St(mix(fill, "#000000", 0.4), 4)) + P("M-38 -66C-52 -62 -52 -40 -48 -24", "none", St(fill, 5)) +
      (cloth ? P("M-14 -77L12 -77L16 -57L-18 -57Z", cloth) + P("M-9 -80Q-1 -87 8 -80L10 -76L-11 -76Z", dark) + Ln(-2, -57, -2, -47, dark, 1.6) + Ci(-2, -44, 2.8, "none", St(dark, 1.4)) + Ln(8, -78, 40, -86, dark, 1) : "") +
      P("M-33 -50L-37 -25L-32 -2L-27 -2L-31 -25L-24 -48Z", fill) + P("M18 -50L17 -2L22 -2L25 -50Z", fill), "translate(" + f(x) + " " + f(by) + ") scale(" + (flip ? -k : k).toFixed(3) + " " + k.toFixed(3) + ")");
  }
  function tent(x, by, wd, fill, trim) {
    var h = wd * 0.6, hw = wd / 2, sx = hw * 0.6, sy = by - h * 0.56;
    return Ln(x - sx, sy, x - hw * 1.28, by, trim, wd * 0.008) + Ln(x + sx, sy, x + hw * 1.28, by, trim, wd * 0.008) +
      P("M" + f(x - hw) + " " + f(by) + "L" + f(x - sx) + " " + f(sy) + "L" + f(x) + " " + f(by - h) + "L" + f(x + sx) + " " + f(sy) + "L" + f(x + hw) + " " + f(by) + "Z", fill) +
      P("M" + f(x - sx) + " " + f(sy) + "L" + f(x) + " " + f(sy + h * 0.1) + "L" + f(x + sx) + " " + f(sy), "none", St(trim, wd * 0.016)) +
      P("M" + f(x) + " " + f(by - h * 0.44) + "L" + f(x + hw * 0.2) + " " + f(by) + "L" + f(x - hw * 0.2) + " " + f(by) + "Z", mix(fill, "#000000", 0.5)) +
      Ln(x, by - h, x, by - h * 1.24, trim, wd * 0.012) + P("M" + f(x) + " " + f(by - h * 1.24) + "l" + f(wd * 0.11) + " " + f(h * 0.05) + "l" + f(-wd * 0.11) + " " + f(h * 0.06) + "Z", trim);
  }
  // A plain standard on a pole: one colour, no lettering and no device.
  function banner(x, by, h, col, pole) {
    var fw = h * 0.44, fh = h * 0.28, ty = by - h; pole = pole || "#2a2019";
    return Ln(x, by, x, ty, pole, h * 0.02) + P("M" + f(x) + " " + f(ty - h * 0.08) + "l" + f(h * 0.022) + " " + f(h * 0.07) + "l" + f(-h * 0.044) + " 0Z", pole) +
      P("M" + f(x) + " " + f(ty + h * 0.02) + "C" + f(x + fw * 0.35) + " " + f(ty - h * 0.03) + " " + f(x + fw * 0.65) + " " + f(ty + h * 0.07) + " " + f(x + fw) + " " + f(ty + h * 0.02) + "L" + f(x + fw * 0.8) + " " + f(ty + h * 0.02 + fh * 0.5) + "L" + f(x + fw) + " " + f(ty + h * 0.02 + fh) +
        "C" + f(x + fw * 0.65) + " " + f(ty + fh + h * 0.07) + " " + f(x + fw * 0.35) + " " + f(ty + fh - h * 0.03) + " " + f(x) + " " + f(ty + fh + h * 0.02) + "Z", col);
  }
  function dhow(cx, cy, s, hull, sail) {
    return G(P("M-70 0C-52 26 40 30 78 -6L60 2C20 12-30 10-70 0Z", hull) + P("M-58 6C-30 22 34 24 66 2 40 30-40 30-58 6Z", hull) + Ln(-6, 6, -2, -92, hull, 3.5) + P("M-2 -92C40 -70 62 -36 70 -8L-40 -4C-20 -34-8 -62-2 -92Z", sail) + Ln(-44, -2, 72, -10, hull, 2.5), at(cx, cy, s));
  }
  // Astrolabe drawn round (0,0); the rete and the rule are separate groups so a scene can turn them.
  function astrolabe(Ro, col, ac, dim) {
    var s = "", i, a, r1, r2;
    s += Ci(0, 0, Ro, "none", St(col, f(Ro * 0.035))) + Ci(0, 0, Ro * 0.9, "none", St(col, f(Ro * 0.012))) + Ci(0, 0, Ro * 0.8, "none", St(col, f(Ro * 0.01)));
    for (i = 0; i < 72; i++) { a = i * TAU / 72; r1 = Ro * (i % 6 ? 0.86 : 0.82); r2 = Ro * 0.9; s += Ln(Math.cos(a) * r1, Math.sin(a) * r1, Math.cos(a) * r2, Math.sin(a) * r2, col, f(Ro * (i % 6 ? 0.006 : 0.012))); }
    for (i = 1; i <= 4; i++) s += Ci(0, Ro * 0.16 * (i - 1) - Ro * 0.02, Ro * (0.74 - i * 0.14), "none", St(dim || col, f(Ro * 0.006), ' opacity=".7"'));
    s += Ln(-Ro * 0.8, 0, Ro * 0.8, 0, dim || col, f(Ro * 0.006)) + Ln(0, -Ro * 0.8, 0, Ro * 0.8, dim || col, f(Ro * 0.006));
    s += P("M" + f(-Ro * 0.2) + " " + f(-Ro * 0.985) + "C" + f(-Ro * 0.16) + " " + f(-Ro * 1.12) + " " + f(-Ro * 0.06) + " " + f(-Ro * 1.1) + " 0 " + f(-Ro * 1.2) + "C" + f(Ro * 0.06) + " " + f(-Ro * 1.1) + " " + f(Ro * 0.16) + " " + f(-Ro * 1.12) + " " + f(Ro * 0.2) + " " + f(-Ro * 0.985) + "Z", col) + Ci(0, -Ro * 1.27, Ro * 0.085, "none", St(col, f(Ro * 0.03)));
    var rete = Ci(0, 0, Ro * 0.78, "none", St(ac, f(Ro * 0.022))) + Ci(0, Ro * 0.24, Ro * 0.5, "none", St(ac, f(Ro * 0.03))) + Ln(-Ro * 0.78, 0, Ro * 0.78, 0, ac, f(Ro * 0.018)) +
      P("M0 " + f(-Ro * 0.78) + "C" + f(Ro * 0.12) + " " + f(-Ro * 0.5) + " " + f(Ro * 0.12) + " " + f(-Ro * 0.35) + " 0 " + f(-Ro * 0.26), "none", St(ac, f(Ro * 0.018)));
    var pt = [[0.52, -0.5], [-0.46, -0.44], [0.66, 0.18], [-0.62, 0.3], [0.2, 0.62], [-0.2, -0.14], [0.36, -0.12], [-0.34, 0.58]];
    for (i = 0; i < pt.length; i++) rete += P("M" + f(pt[i][0] * Ro) + " " + f(pt[i][1] * Ro) + "q" + f(Ro * 0.05) + " " + f(Ro * 0.05) + " " + f(Ro * 0.02) + " " + f(Ro * 0.13) + "q" + f(-Ro * 0.08) + " " + f(-Ro * 0.05) + " " + f(-Ro * 0.02) + " " + f(-Ro * 0.13) + "Z", ac);
    s += '<g data-rete="">' + rete + "</g>";
    s += '<g data-rule="">' + P("M" + f(-Ro * 0.96) + " " + f(-Ro * 0.02) + "L" + f(-Ro * 0.86) + " " + f(-Ro * 0.05) + "H" + f(Ro * 0.86) + "L" + f(Ro * 0.96) + " " + f(Ro * 0.02) + "L" + f(Ro * 0.86) + " " + f(Ro * 0.05) + "H" + f(-Ro * 0.86) + "Z", col) + "</g>";
    return s + Ci(0, 0, Ro * 0.05, ac) + Ci(0, 0, Ro * 0.02, col);
  }
  // Nine wing emblems, each drawn round (0,0) in a box of about 100 units. No figures: objects only.
  function emblem(key, fg, ac) {
    switch (key) {
      case "time": return R(-30, -47, 60, 7, fg, 'rx="2"') + R(-30, 40, 60, 7, fg, 'rx="2"') + P("M-23 -40H23C23 -15 5 -7 5 0C5 7 23 15 23 40H-23C-23 15 -5 7 -5 0C-5 -7 -23 -15 -23 -40Z", "none", St(fg, 3)) +
        P("M-14 -19H14C11 -10 4 -5 0 -2C-4 -5 -11 -10 -14 -19Z", ac) + P("M-18 39C-13 26 -6 21 0 19C6 21 13 26 18 39Z", ac) + Ln(0, -2, 0, 19, ac, 1.5);
      case "place": return Ci(0, 0, 44, "none", St(fg, 2.5)) + P(star(0, 0, 4, 30, 8, Math.PI / 4), ac) + P(star(0, 0, 4, 46, 9, 0), fg) + Ci(0, 0, 4, ac);
      case "people": return P("M0 -34L-22 -4M0 -34L22 -4M-22 -4L-34 28M-22 -4L-12 28M22 -4L12 28M22 -4L34 28", "none", St(fg, 2.5)) + Ci(0, -34, 9, ac) + Ci(-22, -4, 7.5, fg) + Ci(22, -4, 7.5, fg) + Ci(-34, 28, 6, fg) + Ci(-12, 28, 6, fg) + Ci(12, 28, 6, fg) + Ci(34, 28, 6, fg);
      case "ideas": return Ci(0, 4, 38, "none", St(fg, 4)) + Ci(0, 4, 29, "none", St(fg, 1.4)) + Ci(0, 12, 19, "none", St(ac, 2.6)) + Ln(-30, 20, 30, -12, fg, 3) + Ci(0, 4, 3.6, ac) + P("M-9 -33L0 -45L9 -33Z", fg) + Ci(0, -49, 5, "none", St(fg, 2.5));
      case "objects": return P("M-16 44H16L12 37C30 25 30 -1 10 -11C7 -19 7 -27 9 -33L13 -41H-13L-9 -33C-7 -27 -7 -19 -10 -11C-30 -1 -30 25 -12 37Z", fg) + P("M9 -31C34 -31 38 1 24 11", "none", St(fg, 4)) + P("M-22 7C-36 -1 -38 -19 -34 -31", "none", St(fg, 4)) + P("M-23 12Q0 19 23 12", "none", St(ac, 3));
      case "words": return P("M-46 -14C-32 -22 -14 -22 0 -12V34C-14 24 -32 24 -46 32Z", fg) + P("M46 -14C32 -22 14 -22 0 -12V34C14 24 32 24 46 32Z", fg) + P("M-38 -4L-8 0M-38 6L-8 10M-38 16L-8 20M38 6L8 10M38 16L8 20", "none", St(ac, 2)) + P("M34 -50L40 -45L18 -6L10 -2L12 -11Z", ac);
      case "living": return Ln(0, -50, 0, -34, fg, 2) + P("M-8 -34H8L12 -26C26 -18 24 6 10 16L14 28H-14L-10 16C-24 6 -26 -18 -12 -26Z", fg) + Ci(0, -4, 7.5, ac) + P(crescentD(0, 42, 8), ac, 'transform="rotate(-90 0 42)"');
      case "today": return Ci(0, 0, 40, "none", St(fg, 3.5)) + '<ellipse cx="0" cy="0" rx="17" ry="40" fill="none" ' + St(fg, 2) + "/>" + P("M-38 -13H38M-38 13H38M0 -40V40", "none", St(fg, 2)) + Ci(15, -13, 5.5, ac);
      default: return P(khatim(0, 0, 45, 0), fg) + P(khatim(0, 0, 26, Math.PI / 8), ac) + Ci(0, 0, 7, fg);
    }
  }
  // City silhouette along a base line. Returns the walls and, separately, the windows (so a scene can light them).
  function city(W, by, seed, o) {
    var r = rng(seed), x = -40, body = "", win = "", fill = o.fill, lit = o.lit || C.goldL, sc = o.scale || 1, bw, bh, k, i, n, cx, wy;
    function windows(x0, y0, ww, hh) {
      var cols = Math.max(1, Math.floor(ww / (26 * sc))), rows = Math.max(1, Math.floor(hh / (44 * sc))), a, b;
      for (a = 0; a < cols; a++) for (b = 0; b < rows; b++) if (r() > 0.42) win += P(arch(x0 + (a + 0.5) * ww / cols, y0 + (b + 0.75) * hh / rows, 7 * sc, 15 * sc, "round"), lit);
    }
    while (x < W + 40) {
      k = r(); bw = (70 + r() * 110) * sc; bh = (60 + r() * 150) * sc;
      if (k < 0.2) { // domed hall with a minaret
        body += R(x, by - bh, bw, bh, fill) + P(dome(x + bw / 2, by - bh, bw * 0.72, bw * 0.46, r() > 0.5 ? "point" : "onion"), fill) + finial(x + bw / 2, by - bh - bw * 0.44, 26 * sc, fill);
        body += minaret(x + bw + 16 * sc, by, 16 * sc, bh + (150 + r() * 120) * sc, r() > 0.5 ? "pencil" : "mamluk", fill);
        windows(x, by - bh, bw, bh); x += bw + 40 * sc;
      } else if (k < 0.34) { // arcade
        n = 3 + Math.floor(r() * 3); bw = n * 34 * sc; bh = (64 + r() * 30) * sc;
        body += R(x, by - bh, bw, bh, fill);
        for (i = 0; i < n; i++) win += P(arch(x + (i + 0.5) * 34 * sc, by - 4 * sc, 20 * sc, 46 * sc, "pointed"), lit);
        x += bw + 4 * sc;
      } else if (k < 0.44) { // tower
        body += minaret(x + 14 * sc, by, 22 * sc, (220 + r() * 160) * sc, r() > 0.6 ? "square" : "pencil", fill); x += 34 * sc;
      } else { // house, sometimes with a small dome or a stepped parapet
        body += R(x, by - bh, bw, bh, fill);
        if (r() > 0.6) body += P(dome(x + bw * 0.5, by - bh, bw * 0.5, bw * 0.3, "round"), fill);
        else if (r() > 0.5) for (i = 0; i < Math.floor(bw / (18 * sc)); i++) body += R(x + i * 18 * sc, by - bh - 7 * sc, 10 * sc, 8 * sc, fill);
        windows(x, by - bh, bw, bh); x += bw + (r() > 0.7 ? 14 * sc : 0);
      }
    }
    return { body: body, win: win };
  }

  var K = {
    c01: c01, clamp: clamp, lerp: lerp, seg: seg, io: io, out: out, inn: inn, f: f, rng: rng, TAU: TAU,
    C: C, WING: WING, WINGS: ["time", "place", "people", "ideas", "objects", "words", "living", "today", "made"], mix: mix, ramp: ramp,
    P: P, R: R, Ci: Ci, Ln: Ln, G: G, St: St, at: at,
    star: star, khatim: khatim, arch: arch, dome: dome, crescent: crescent, crescentD: crescentD, finial: finial, minaret: minaret, palm: palm, cypress: cypress,
    ridge: ridge, stars: stars, cloud: cloud, lamp: lamp, dhow: dhow, astrolabe: astrolabe, emblem: emblem, city: city, camel: camel, horse: horse, tent: tent, banner: banner
  };

  /* ---------- engine ---------- */
  // How long the homepage still rests at its entrance once the intro has faded from over it: long enough to take in a
  // scroll or two, short enough that the page answers a reader who keeps going.
  var HOLD_MS = 350;
  // How long the reader must be still before the scroll position itself is corrected (see `release` and `collapse`).
  var QUIET_MS = 300;
  // The room kept above the homepage between letting it go and tidying up. It is here, not in the page's own first-paint
  // rules, so that this file works with any copy of the homepage a browser or the CDN still holds.
  var KEPT_CSS = "html[data-intro-kept]{overflow-anchor:none}" +
    'html[data-intro-kept] body::before{content:"";display:block;flex:none;height:var(--intro-kept,0px)}' +
    "@media print{html[data-intro-kept] body::before{display:none!important}}";
  function now() { return w.performance && performance.now ? performance.now() : Date.now(); }
  // An instant move, whatever the page's own `scroll-behavior`. The override is read back before the move because
  // Chromium answers scrollTo(0, 0) from the style it last computed: without that the page glides to its top from
  // wherever the intro ended, and the reader watches the homepage rush past.
  function jumpTo(y) {
    var o = root.style.scrollBehavior; root.style.scrollBehavior = "auto";
    try { void w.getComputedStyle(root).scrollBehavior; } catch (e) { /* the move below is still made */ }
    w.scrollTo(0, y); root.style.scrollBehavior = o;
  }

  function start() {
    var boot = w.__mi;
    if (live || !boot || boot.on || !defs[boot.id]) return;
    if (!d.body) { setTimeout(start, 16); return; }
    if (boot.css && !boot.css.sheet) { boot.css.addEventListener("load", start); boot.css.addEventListener("error", start); return; }
    var dataEl = d.getElementById("museum-intro-data"), data;
    try { data = JSON.parse(dataEl.textContent); } catch (e) { return fail(); }
    var def = defs[boot.id], id = boot.id;
    boot.on = true;

    // The prompt to keep scrolling: a label between two chevrons, and (for scenes that travel sideways) one mark at each edge.
    var CHEV = '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false"><path d="M3 3.2l5 4.6 5-4.6M3 8.4l5 4.6 5-4.6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    var EDGE = '<svg viewBox="0 0 22 34" width="22" height="34" focusable="false"><path d="M3 4l8 13-8 13M11 4l8 13-8 13" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    var st = d.createElement("div");
    st.id = "museum-intro"; st.className = "mi"; st.lang = data.lang; st.dir = data.dir;
    st.setAttribute("role", "region"); st.setAttribute("aria-label", data.ui.label); st.setAttribute("data-scene", id); st.setAttribute("data-cue", def.cue === "side" ? "side" : "down");
    st.innerHTML = '<div class="mi-top"><span class="mi-brand"><img src="/brand/mark-dark-128.webp" width="30" height="30" alt=""><span></span></span><button type="button" class="mi-skip"><span></span><span class="mi-arrow" aria-hidden="true">\u2192</span></button></div>' +
      '<div class="mi-scene" aria-hidden="true"></div><div class="mi-caps"></div><div class="mi-veil" aria-hidden="true"></div>' +
      '<div class="mi-foot"><span class="mi-count" aria-hidden="true"></span><button type="button" class="mi-cue">' + CHEV + "<span></span>" + CHEV + '</button><button type="button" class="mi-skip"><span></span><span class="mi-arrow" aria-hidden="true">\u2193</span></button></div>' +
      '<span class="mi-edge" data-e="a" aria-hidden="true">' + EDGE + '</span><span class="mi-edge" data-e="b" aria-hidden="true">' + EDGE + "</span>" +
      '<div class="mi-bar" aria-hidden="true"><b></b></div>';
    var sceneEl = st.querySelector(".mi-scene"), capsEl = st.querySelector(".mi-caps"), veilEl = st.querySelector(".mi-veil"),
      barEl = st.querySelector(".mi-bar b"), countEl = st.querySelector(".mi-count"), skips = st.querySelectorAll(".mi-skip"), cueEl = st.querySelector(".mi-cue");
    st.querySelector(".mi-brand span").textContent = data.name;
    cueEl.querySelector("span").textContent = data.ui.scroll;
    skips[0].firstChild.textContent = data.ui.skip; skips[1].firstChild.textContent = data.ui.skip;

    var probe = d.createElement("div");
    probe.style.cssText = "position:absolute;top:0;left:0;width:0;height:100vh;visibility:hidden;pointer-events:none";
    st.appendChild(probe);

    var numFmt = null;
    try { numFmt = new Intl.NumberFormat(data.num || data.lang, { useGrouping: false }); } catch (e) { numFmt = null; }
    var bgNow = "", veilNow = -1, toneNow = "", countNow = "";
    var pageBg = "#f4f0e8", pageDark = false;
    try { var cs = w.getComputedStyle(root), pb = cs.getPropertyValue("--bg").trim(); if (/^#[0-9a-f]{6}$/i.test(pb)) { pageBg = pb.toLowerCase(); var pv = rgb(pageBg); pageDark = pv[0] * 0.299 + pv[1] * 0.587 + pv[2] * 0.114 < 128; } } catch (e) { pageBg = "#f4f0e8"; }
    var S = {
      pageBg: pageBg, pageDark: pageDark,
      id: id, W: 1000, H: 1000, u: 1, vw: 0, vh: 0, portrait: false, rtl: data.dir === "rtl", lang: data.lang, data: data, t: (data.t && data.t[id]) || [], wings: data.wings || [], K: K, el: sceneEl, stage: st,
      num: function (n) { return numFmt ? numFmt.format(n) : String(n); },
      bg: function (c) { if (c !== bgNow) { bgNow = c; st.style.background = c; } },
      veil: function (o, c) { o = c01(o); if (c && c !== veilEl._c) { veilEl._c = c; veilEl.style.background = c; } if (Math.abs(o - veilNow) > 0.002) { veilNow = o; veilEl.style.opacity = o.toFixed(3); } },
      tone: function (t) { if (t !== toneNow) { toneNow = t; st.setAttribute("data-tone", t); } },
      count: function (s) { if (s !== countNow) { countNow = s; countEl.textContent = s; } },
      // A layer is a positioned box holding one SVG in design units (1000 units = one viewport height).
      layer: function (o) {
        o = o || {};
        var wu = o.w || S.W, hu = o.h || S.H, el = d.createElement("div"), flat = !!o.flat;
        el.className = "mi-layer" + (flat ? "" : " mi-move") + (o.cls ? " " + o.cls : "");
        el.style.width = (wu * S.u).toFixed(1) + "px"; el.style.height = (hu * S.u).toFixed(1) + "px";
        if (o.html != null) el.innerHTML = '<svg xmlns="' + NS + '" viewBox="0 0 ' + f(wu) + " " + f(hu) + '" preserveAspectRatio="none" focusable="false">' + o.html + "</svg>";
        (o.into || sceneEl).appendChild(el);
        var L = { el: el, svg: el.firstChild, w: wu, h: hu, tr: "", op: -1, vis: true };
        L.t = function (x, y, s, op, rot) {
          var u = S.u, tr;
          if (op == null) op = 1;
          if (op < 0.004) { if (L.vis) { L.vis = false; el.style.visibility = "hidden"; } return L; }
          if (!L.vis) { L.vis = true; el.style.visibility = "visible"; }
          s = s == null ? 1 : s;
          tr = flat ? "translate(" + (x * u).toFixed(2) + "px," + (y * u).toFixed(2) + "px)" : "translate3d(" + (x * u).toFixed(2) + "px," + (y * u).toFixed(2) + "px,0)";
          if (s !== 1) tr += " scale(" + s.toFixed(4) + ")";
          if (rot) tr += " rotate(" + rot.toFixed(2) + "deg)";
          if (tr !== L.tr) { L.tr = tr; el.style.transform = tr; }
          if (Math.abs(op - L.op) > 0.003) { L.op = op; el.style.opacity = op >= 0.997 ? "" : op.toFixed(3); }
          return L;
        };
        // Scale by s so that the layer point (cx, cy) sits at the screen point (ox, oy).
        L.zoom = function (s, cx, cy, ox, oy, op) { return L.t(ox - cx * s, oy - cy * s, s, op); };
        L.q = function (sel) { return el.querySelector(sel); };
        L.qa = function (sel) { return Array.prototype.slice.call(el.querySelectorAll(sel)); };
        return L;
      },
      // A plain HTML box inside the scene, for type that must be shaped by the browser.
      box: function (cls, html) { var el = d.createElement("div"); el.className = cls; if (html) el.innerHTML = html; sceneEl.appendChild(el); return el; }
    };

    var H = 1, R = 0, leftAt = 0, holdEnd = 0, backAt = 0, scrolledAt = 0, kept = -1, cur = 0, target = 0, raf = 0, last = 0, state = "run", collapsed = false, scene = null, caps = [], idle = 0, cueT = 0, coarse = false;
    var keptCss = d.createElement("style"); keptCss.textContent = KEPT_CSS;
    try { coarse = w.matchMedia("(pointer: coarse)").matches; } catch (e) { coarse = false; }

    function measure() {
      var vh = probe.offsetHeight || w.innerHeight, vw = st.clientWidth || w.innerWidth, hh = 0;
      try { hh = parseFloat(w.getComputedStyle(d.body, "::before").height) || 0; } catch (e) { hh = 0; }
      H = hh > vh ? hh : vh * 5;
      // The stretch after the intro during which the homepage stays put under the window (see INTRO_CSS).
      try { R = parseFloat(w.getComputedStyle(root, "::after").height) || 0; } catch (e) { R = 0; }
      var changed = Math.abs(vw - S.vw) > 1 || Math.abs(vh - S.vh) > 1;
      S.vw = vw; S.vh = vh; S.u = vh / 1000; S.W = vw / S.u; S.portrait = vw < vh * 0.82;
      return changed;
    }
    function buildCaps() {
      capsEl.textContent = ""; caps = [];
      var list = typeof def.caps === "function" ? def.caps(S) : def.caps || [];
      list.forEach(function (c) {
        var txt = c.text || S.t[c.i] || [], el = d.createElement("div"), any = false;
        el.className = "mi-cap" + (c.cls ? " " + c.cls : ""); el.setAttribute("data-at", c.at || "mid"); el.setAttribute("data-side", c.side || "center");
        [["mi-kicker", txt[0]], ["mi-title", txt[1]], ["mi-body", txt[2]]].forEach(function (x) { if (x[1]) { var p = d.createElement("p"); p.className = x[0]; p.textContent = x[1]; el.appendChild(p); any = true; } });
        if (!any) return;
        el.style.visibility = "hidden"; capsEl.appendChild(el);
        caps.push({ el: el, a: c.from, b: c.to, o: -1 });
      });
    }
    function drawCaps(p) {
      var i, c, fi, fo, o, FD = 0.028;
      for (i = 0; i < caps.length; i++) {
        c = caps[i]; fi = c.a <= 0 ? 1 : seg(p, c.a, c.a + FD); fo = c.b >= 1 ? 0 : seg(p, c.b - FD, c.b); o = fi * (1 - fo);
        if (Math.abs(o - c.o) < 0.004) continue;
        c.o = o; c.el.style.opacity = o.toFixed(3); c.el.style.visibility = o < 0.01 ? "hidden" : "visible";
        c.el.style.transform = "translate3d(0," + ((1 - fi) * 22 - fo * 22).toFixed(1) + "px,0)";
      }
    }
    function build() {
      sceneEl.textContent = ""; bgNow = ""; veilNow = -1;
      scene = def.build(S) || {};
      buildCaps();
    }
    function render(p) {
      scene.update && scene.update(p, S);
      drawCaps(p);
      barEl.style.transform = "scaleX(" + p.toFixed(4) + ")";
    }
    // The prompt shows at the start and again whenever the reader pauses; it is out of the way while they scroll.
    function cue(on) {
      clearTimeout(cueT);
      if (on) { if (state === "run") st.setAttribute("data-cue-on", ""); return; }
      st.removeAttribute("data-cue-on"); cueT = setTimeout(function () { cue(true); }, 1500);
    }
    function tick(t) {
      raf = 0;
      if (state !== "run") return;
      var dt = Math.min(64, t - last || 16); last = t;
      target = c01(w.scrollY / H);
      cur += (target - cur) * (1 - Math.exp(-dt / (coarse ? 45 : 105)));
      if (Math.abs(target - cur) < 0.0004) cur = target;
      try { render(cur); } catch (e) { return fail(e); }
      if (target >= 0.9995 && cur > 0.985) return leave(false);
      if (cur !== target) raf = w.requestAnimationFrame(tick);
    }
    function wake() { if (!raf && state === "run") { last = now(); raf = w.requestAnimationFrame(tick); } }

    // The homepage already sits under the stage: drop the reserved scroll length and keep the reader where they are.
    // This moves the scroll position, so it is done only while the reader is still (or has asked to skip): a position
    // set while a wheel or a swipe is still running is not kept by every browser, and the reader is then thrown down
    // the page. While they are scrolling, `release` lets the page go instead.
    function collapse() {
      if (collapsed) return;
      collapsed = true; clearTimeout(idle);
      var y = kept >= 0 ? Math.max(0, w.scrollY - kept) : w.scrollY < H ? 0 : Math.max(0, w.scrollY - H - R);
      root.removeAttribute("data-intro"); root.removeAttribute("data-intro-open"); root.removeAttribute("data-intro-kept");
      root.style.removeProperty("--intro-pages"); root.style.removeProperty("--intro-kept");
      if (keptCss.parentNode) keptCss.parentNode.removeChild(keptCss);
      try { if (boot.sr) history.scrollRestoration = boot.sr; } catch (e) { /* left as it is */ }
      jumpTo(y);
      try { w.dispatchEvent(new Event("resize")); } catch (e) { /* older engines: the page still reads its own scroll events */ }
    }
    // Lets the homepage go under a reader who is scrolling, without touching the scroll position: the room above the
    // page becomes exactly what they have scrolled, and the page is no longer stuck, so it moves with their very next
    // scroll. The room is taken away by `collapse` once they are still.
    function keep(y) { kept = Math.max(0, y); root.style.setProperty("--intro-kept", kept.toFixed(2) + "px"); }
    function release() {
      if (collapsed || kept >= 0) return;
      if (!keptCss.parentNode) d.head.appendChild(keptCss);
      keep(Math.min(w.scrollY, H + R));
      root.setAttribute("data-intro-kept", ""); root.removeAttribute("data-intro"); root.removeAttribute("data-intro-open"); root.style.removeProperty("--intro-pages");
    }
    // After the intro the homepage rests at its top while the reader's leftover scrolling runs out. It is let go when
    // they pause (and not before the entrance has had a moment on screen), when they turn back, at the end of the
    // stretch, and in any case a moment after the entrance is in full view (`holdEnd`): a reader who is still scrolling
    // then is asking to go on, and waiting for them to pause would hold them for the whole stretch.
    function due() { if (now() - scrolledAt >= QUIET_MS - 120) collapse(); else { release(); settle(); } }
    function settle() {
      clearTimeout(idle); if (collapsed) return;
      var t = now(), y = w.scrollY;
      if (kept < 0 && (y < backAt || y > H + R - 2 || t >= holdEnd)) release();
      if (kept >= 0) {
        // Let go already. A reader who turns back is kept at the entrance: the room above shrinks with them.
        if (y < kept) keep(y);
        idle = setTimeout(collapse, QUIET_MS);
        return;
      }
      idle = setTimeout(due, Math.min(Math.max(220, leftAt + 700 - t), holdEnd - t));
    }
    function finish() {
      state = "done"; clearTimeout(cueT);
      if (st.parentNode) st.parentNode.removeChild(st);
      d.removeEventListener("keydown", onKey, true); d.removeEventListener("focusin", onFocus, true); w.removeEventListener("resize", onResize); w.removeEventListener("hashchange", onHash);
      if (collapsed) w.removeEventListener("scroll", onScroll); else settle();
      live = null;
      try { w.dispatchEvent(new CustomEvent("museum:intro:end", { detail: { id: id } })); } catch (e) { /* no listeners depend on it */ }
    }
    function leave(fast) {
      if (state !== "run") return;
      state = "leave"; leftAt = now(); st.setAttribute("data-reveal", ""); clearTimeout(cueT);
      var t0 = now(), own = !fast && typeof scene.leave === "function", dur = fast ? 360 : (def.leaveMs || 900);
      holdEnd = leftAt + dur + HOLD_MS; backAt = Math.min(H, w.scrollY) - 2;
      if (own) st.style.background = "transparent";
      if (fast) collapse(); else settle();
      (function step() {
        var t = c01((now() - t0) / dur);
        try { if (own) scene.leave(t, S); else st.style.opacity = (1 - io(t)).toFixed(3); } catch (e) { t = 1; }
        if (t < 1) w.requestAnimationFrame(step); else finish();
      })();
    }
    function fail(e) {
      if (e && w.console) console.warn("museum intro stopped:", e);
      state = "leave"; collapse(); finish();
    }
    function onScroll() { scrolledAt = now(); if (state === "run") { wake(); cue(false); } else settle(); if (collapsed && state === "done") w.removeEventListener("scroll", onScroll); }
    function onKey(e) { if (e.key === "Escape" && state === "run") { e.preventDefault(); leave(true); } }
    function onFocus(e) { if (state === "run" && e.target && e.target.nodeType === 1 && !st.contains(e.target)) leave(true); }
    function onHash() { if (state === "run") leave(true); }
    var rz = 0;
    function onResize() {
      if (state !== "run") return;
      clearTimeout(rz);
      rz = setTimeout(function () {
        if (state !== "run") return;
        var p = cur;
        if (measure()) { try { build(); } catch (e) { return fail(e); } jumpTo(p * H); cur = target = p; try { render(cur); } catch (e2) { return fail(e2); } }
      }, 140);
    }

    live = { skip: function () { leave(true); } };
    d.body.insertBefore(st, d.body.firstChild);
    measure();
    if (w.scrollY >= H - 1) { collapse(); finish(); return; }
    try { build(); cur = target = c01(w.scrollY / H); render(cur); } catch (e) { return fail(e); }
    root.setAttribute("data-intro-open", "");
    skips[0].addEventListener("click", function () { leave(true); }); skips[1].addEventListener("click", function () { leave(true); });
    // Pressing the prompt moves on by most of a screen, with the browser's own scrolling.
    cueEl.addEventListener("click", function () { if (state === "run") w.scrollBy({ top: Math.round(S.vh * 0.85), behavior: "smooth" }); });
    cue(true);
    w.addEventListener("scroll", onScroll, { passive: true }); w.addEventListener("resize", onResize); w.addEventListener("hashchange", onHash);
    d.addEventListener("keydown", onKey, true); d.addEventListener("focusin", onFocus, true);
    // A replay link leaves ?intro= in the address; tidy it so a reload or a shared link is the plain homepage.
    try { var u = new URL(location.href); if (u.searchParams.has("intro")) { u.searchParams.delete("intro"); history.replaceState(history.state, "", u.pathname + u.search + u.hash); } } catch (e) { /* address left as it is */ }
    wake();
  }

  w.MuseumIntro = { kit: K, register: function (id, def) { defs[id] = def; start(); }, skip: function () { if (live) live.skip(); } };
  start();
})();
