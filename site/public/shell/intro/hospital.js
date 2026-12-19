/* islam.museum intro "hospital": a hospital of the classical Islamic world, shown by its rooms and its things.
   Story: in through the gate to a courtyard with a fountain and trees; a garden of herbs; the pharmacy with its jars, a
   mortar and scales; a ward of clean beds under arches; a corner for books; then the courtyard again at night, the lamps
   lit. Nobody is drawn: no patients, no staff, nothing in use. The jars carry blank labels and the open book only ruled
   lines. An invented building in a plain style, not a portrait of any real one. */
(function () {
  var MI = window.MuseumIntro; if (!MI) return;
  var K = MI.kit, f = K.f, P = K.P, R = K.R, Ci = K.Ci, Ln = K.Ln, St = K.St, FY = 800, HW = 0.022, A = [0.16, 0.3, 0.42, 0.56, 0.7, 0.85];
  var WALL = "#efe4cc", SHADE = "#e2d3b2", EDGE = "#c9b28a", TEAL = "#2a7b88", DEEP = "#44707c", GOLD = "#c5a059", WOOD = "#7a5636", DARK = "#553a24", WATER = "#3fa7b4", LINEN = "#fbf8f0", GREEN = "#4f8a5e", LIT = "#ffd98a", SKY = "#cfe6ea";
  var HIDES = ["#7a2f2a", "#2f4a3a", "#1f3f5a", "#8a5a2e", "#5a2f4a"];
  MI.register("hospital", {
    caps: [{ i: 0, from: 0, to: 0.065, at: "top", cls: "mi-scrim" }, { i: 1, from: 0.175, to: 0.4, at: "top", cls: "mi-small mi-scrim" }, { i: 2, from: 0.445, to: 0.54, at: "top", cls: "mi-small mi-scrim" },
      { i: 3, from: 0.585, to: 0.81, at: "top", cls: "mi-small mi-scrim" }, { i: 4, from: 0.868, to: 0.925, at: "top", cls: "mi-small mi-scrim" }, { i: 5, from: 0.95, to: 1, at: "mid" }],
    build: function (S) {
      var W = S.W, cx = W / 2, M = Math.round(W * 0.25), i;
      // fn(x, j) at every `pitch` across the width, counted from the middle
      function each(pitch, fn, skip, far) { var n = Math.ceil((cx + (far || 0)) / pitch) + 1, s = "", j; for (j = -n; j <= n; j++) if (!skip || j) s += fn(cx + j * pitch, j); return s; }
      function floor(col) { var s = R(0, FY, W, 200, col), j; for (j = -13; j <= 13; j++) s += Ln(cx + j * 70, FY, cx + j * 190, 1000, "#000", 1.5, 'opacity=".1"'); return s + P("M0 " + (FY + 56) + "H" + f(W) + "M0 " + (FY + 136) + "H" + f(W), "none", St("#000", 1.5, ' opacity=".08"')); }
      function lattice(x, top, by, hw) { return P("M" + f(x) + " " + top + "V" + by + "M" + f(x - hw) + " " + (by - 90) + "h" + 2 * hw + "M" + f(x - hw) + " " + (by - 45) + "h" + 2 * hw, "none", St(EDGE, 3)); }
      function gate() {
        var hole = K.arch(cx, FY, 190, 370, "pointed"), rim = K.arch(cx, FY, 290, 500, "pointed").slice(0, -1), s = K.cypress(cx - 262, FY, 670, "#3d6a4c") + K.cypress(cx + 262, FY, 670, "#3d6a4c"), y;
        s += P("M" + -M + " 340H" + f(W + M) + "V" + FY + "H" + -M + "Z" + hole, "#ead9b6", 'fill-rule="evenodd"') + each(46, function (x) { return R(x - 14, 316, 28, 26, "#ead9b6"); }, 0, M);
        for (y = 400; y < FY; y += 100) s += R(-M, y, cx - 210 + M, 50, "#d9b99a", 'opacity=".55"') + R(cx + 210, y, cx - 210 + M, 50, "#d9b99a", 'opacity=".55"');
        s += P("M" + f(cx - 210) + " 210h420V" + FY + "h-420Z" + hole, "#f3e7cc", 'fill-rule="evenodd" stroke="' + EDGE + '" stroke-width="3"') + P(rim, "none", St("#f8efd9", 30)) + P(rim, "none", 'stroke="#c98a6b" stroke-width="30" stroke-dasharray="34 34"') + P(hole, "none", St(GOLD, 6)) + R(cx - 196, 226, 392, 38, TEAL);
        for (y = -4; y <= 4; y++) s += P(K.khatim(cx + y * 44, 245, 12, 0), "#e3c27a") + R(cx + y * 46 - 14, 186, 28, 26, "#f3e7cc", St(EDGE, 2));
        [-1, 1].forEach(function (k) { var x = cx + k * 340; s += P(K.arch(x, 660, 96, 190, "pointed"), DEEP, St(EDGE, 6)) + lattice(x, 478, 660, 48); });
        return s + R(-M, FY, W + 2 * M, 500, "#d9c7a3") + R(cx - 140, FY, 280, 14, WALL) + P("M" + -M + " " + (FY + 70) + "H" + f(W + M), "none", St("#000", 1.5, ' opacity=".1"'));
      }
      // The courtyard. With `lit` it draws only what shows after dark: the sky, the glowing openings, the lamps, and the
      // trees and the fountain as dark shapes in front of them.
      function court(lit) {
        var c = lit ? ["#1b2b3c", "#1b2b3c", "#22364a", "#22364a", "#2a4560", "#35607a", "#8fb0c8", "#1b2b3c"] : ["#2f5a44", DARK, GREEN, "#e9954a", "#e4d2aa", WATER, "#e9f8f8", EDGE],
          s = each(200, function (x) { return P(K.arch(x, FY, 100, 300, "pointed"), lit ? LIT : DEEP) + R(x - 15, 384, 30, 44, lit ? LIT : DEEP, 'rx="15"') + (lit ? K.lamp(x, 500, 566, 0.5, GOLD, "#fff3c9") : ""); }, true) +
            P(K.arch(cx, FY, 236, 440, "pointed"), lit ? "#f3c264" : "#365c66", lit ? "" : St(GOLD, 6)) + (lit ? K.lamp(cx, 362, 480, 0.9, GOLD, "#fff3c9") : "");
        s = lit ? K.stars(W, 300, 70, 9) + K.crescent(cx + Math.min(cx - 56, 430), 106, 26, "#fff6dc", -30) + s
          : R(0, 330, W, 480, WALL) + R(0, 330, W, 24, TEAL) + each(46, function (x) { return R(x - 14, 306, 28, 26, WALL); }) + R(cx - 150, 270, 300, 540, "#f3e7cc", St(EDGE, 3)) + s + floor("#eadcbe") + R(cx - 10, 834, 20, 166, WATER);
        [-1, 1].forEach(function (k) {
          var x = cx + k * 460;
          s += K.cypress(cx + k * 206, FY + 4, 350, c[0]) + Ln(x, FY + 4, x, 700, c[1], 9) + Ci(x, 650, 66, c[2]) + Ci(x - 24, 640, 7, c[3]) + Ci(x + 20, 668, 7, c[3]) + Ci(x + 8, 620, 7, c[3]) + Ci(x - 34, 676, 7, c[3]);
        });
        return s + P("M" + f(cx) + " 716V640M" + f(cx) + " 648C" + f(cx - 30) + " 628 " + f(cx - 52) + " 664 " + f(cx - 50) + " 706M" + f(cx) + " 648C" + f(cx + 30) + " 628 " + f(cx + 52) + " 664 " + f(cx + 50) + " 706", "none", St(c[6], 5)) +
          R(cx - 9, 730, 18, 62, c[4], St(c[7], 2)) + P("M" + f(cx - 64) + " 708h128q-10 26 -64 26t-64 -26Z", c[4], St(c[7], 2)) + R(cx - 124, 790, 248, 46, c[4], St(c[7], 3, ' rx="8"')) + R(cx - 114, 790, 228, 9, c[5]);
      }
      function garden() {
        var COL = ["#7d5fa8", "#e9c94a", "#f7f3e8", "#c96a7a"], s = R(0, 0, W, 1000, SKY) + each(150, function (x, j) { return K.cypress(x + 40, 440, 170 + (j * j * 37) % 70, "#6fa585"); }) + R(0, 410, W, 110, WALL) + R(0, 410, W, 14, TEAL) + R(0, 520, W, 480, "#e6d7b0") + R(cx - 9, 520, 18, 480, WATER) + Ci(cx, 650, 36, WATER, St(EDGE, 7)), r;
        for (r = 0; r < 3; r++) s += each(240, function (x, j) {
          var bx = x + (j < 0 ? 100 : 140), y = 540 + r * 120, k = (j * 3 + r * 5 + 40) % 7, h = 40 + (k % 3) * 10, t = R(bx - 105, y, 210, 98, "#9a7a58", St(EDGE, 5, ' rx="10"')), q, px;
          for (q = 0; q < 5; q++) { px = bx - 76 + q * 38; t += P("M" + f(px) + " " + (y + 88) + "v-" + h + "m0 " + (h - 14) + "q-14 -4 -17 -19m17 12q14 -4 17 -19", "none", St(k % 2 ? "#356b47" : "#4f8a5e", 4.5)) + Ci(px, y + 84 - h, 9, COL[k & 3]); }
          return t;
        });
        return s;
      }
      function pharmacy() {
        var s = R(0, 0, W, 1000, WALL) + floor("#d9c7a3"), r, c;
        for (r = 0; r < 3; r++) s += R(0, 352 + r * 116, W, 10, WOOD) + each(94, function (x, j) {
          var k = (j + r + 40) & 3;
          return K.G(P("M-27 0h54c3 -17 -7 -31 -5 -48c2 -9 1 -13 -7 -18h-30c-8 5 -9 9 -7 18c2 17 -8 31 -5 48Z", ["#f6f1e4", TEAL, "#f6f1e4", "#1f4f7a"][k], St("#b9a27a", 1.5)) + R(-17, -77, 34, 11, "#b5633f", 'rx="3"') + (k & 1 ? "" : P("M-26 -8h52M-22 -58h44", "none", St("#1f4f7a", 3))) +
            R(-14, -45, 28, 23, "#efe6d0", St("#b9a27a", 1.2, ' rx="3"')), "translate(" + f(x + (r % 2) * 47) + " " + (352 + r * 116) + ")");
        });
        s += R(cx - 340, 668, 680, 142, WOOD) + R(cx - 360, 654, 720, 18, "#a5835e");
        for (r = 0; r < 2; r++) for (c = 0; c < 8; c++) s += R(cx - 330 + c * 83, 684 + r * 62, 75, 52, "#8a6844", St(DARK, 1.5)) + Ci(cx - 292 + c * 83, 710 + r * 62, 5, GOLD);
        // on the counter: a mortar with its pestle at rest, two flasks, and the scales level
        return s + K.G(Ln(10, -70, 46, -132, "#8c6d3b", 10) + P("M-44 -66H44L32 0H-32Z", "#b08d57") + R(-50, -74, 100, 11, GOLD, 'rx="3"'), "translate(" + f(cx - 150) + " 654)") + Ci(cx - 34, 632, 17, "#9fd0cc", 'opacity=".85"') + R(cx - 39, 596, 10, 22, "#9fd0cc") + Ci(cx + 6, 636, 14, "#d9b06a", 'opacity=".85"') + R(cx + 2, 606, 8, 18, "#d9b06a") +
          K.G(P("M-32 0h64l-10 -13h-44Z", "#8c6d3b") + P("M0 -12V-190M-80 -178H80", "none", St("#8c6d3b", 6)) + Ci(0, -192, 8, GOLD) + P("M-80 -178l-22 72M-80 -178l22 72M80 -178l-22 72M80 -178l22 72", "none", St("#8c6d3b", 1.5)) + P("M-106 -106q26 24 52 0ZM54 -106q26 24 52 0Z", GOLD), "translate(" + f(cx + 126) + " 654)");
      }
      function ward() {
        return R(0, 0, W, 1000, "#f3ead6") + floor("#e6d7b6") + each(330, function (x) {
          return P(K.arch(x, FY, 286, 500, "pointed"), "#ebdfc4", St(EDGE, 6)) + P(K.arch(x, 570, 96, 180, "pointed"), SKY, St(EDGE, 5)) + lattice(x, 396, 570, 48) + K.lamp(x + 165, 0, 340, 0.7, GOLD, LIT) +
            R(x + 150, 748, 30, 56, WOOD) + R(x + 141, 740, 48, 10, DARK, 'rx="3"') + P("M" + f(x + 157) + " 740q-11 -15 0 -32h16q11 17 0 32Z", TEAL) +
            R(x - 130, 660, 14, 144, WOOD, 'rx="5"') + R(x + 114, 716, 12, 88, WOOD, 'rx="4"') + R(x - 122, 742, 244, 20, WOOD, 'rx="4"') + R(x - 114, 708, 228, 38, LINEN, St("#d9cfba", 1.5, ' rx="12"')) + R(x - 108, 690, 76, 28, LINEN, St("#d9cfba", 1.5, ' rx="13"')) + R(x + 34, 698, 74, 20, TEAL, 'rx="6"') + R(x + 34, 706, 74, 4, GOLD, 'opacity=".7"');
        });
      }
      function library() {
        var s = R(0, 0, W, 1000, WALL) + floor("#d9c7a3") + P(K.arch(cx, 610, 180, 330, "pointed"), SKY, St(EDGE, 8)) + lattice(cx, 290, 610, 90) + each(226, function (x, j) {
          var t = P(K.arch(x, 700, 176, 430, "pointed"), SHADE, St(EDGE, 5)), r, b, w;
          for (r = 0; r < 3; r++) { t += R(x - 88, 448 + r * 126, 176, 8, WOOD); for (b = 0; b < 2 + (j + r + 40) % 2; b++) { w = 96 + ((j + 40) * 7 + r * 5 + b * 11) % 40; t += R(x - w / 2, 426 + r * 126 - b * 22, w, 20, HIDES[(j + 40 + r * 2 + b) % 5], 'rx="3"') + R(x - w / 2 + 8, 429 + r * 126 - b * 22, 4, 14, GOLD); } }
          return t;
        }, true);
        // a rug, a cushion, and a folding stand with an open book: ruled lines, no words
        return s + R(cx - 250, 848, 500, 104, "#8f2d2a", St(GOLD, 3, ' rx="8"')) + R(cx - 232, 862, 464, 76, "none", St("#e3c27a", 1.5)) + R(cx + 118, 800, 104, 46, TEAL, 'rx="20"') + P("M" + f(cx - 76) + " 846L" + f(cx + 46) + " 690M" + f(cx + 76) + " 846L" + f(cx - 46) + " 690", "none", St(WOOD, 13)) +
          P("M" + f(cx) + " 704l-96 -30v-22l96 30l96 -30v22Z", "#f6efdd", St(EDGE, 2)) + P("M" + f(cx - 84) + " 664l72 22m-72 -14l72 22M" + f(cx + 84) + " 664l-72 22m72 -14l-72 22M" + f(cx) + " 682v22", "none", St("#8a7f6c", 1.5));
      }
      var rooms = [library, ward, pharmacy, garden, court].map(function (fn) { return S.layer({ html: fn() }); }).reverse();
      var dusk = S.layer({ html: R(0, 0, W, 1000, "#0a1630") }), lights = S.layer({ html: court(true) }), front = S.layer({ flat: true, html: gate() });
      return {
        update: function (p) {
          var g = K.seg(p, 0.07, 0.165), gs = 0.72 * Math.pow(12.5, K.io(g)), ay = 640 + 45 * (1 - K.io(g)), night = K.seg(p, 0.815, 0.85), back = K.seg(p, 0.845, 0.875), a, b, L;
          S.bg("linear-gradient(" + K.mix("#9ccbe0", "#0b1730", night) + " 0%," + K.mix("#eef2e0", "#27365a", night) + " 72%)");
          if (g >= 1) front.t(0, 0, 1, 0); else front.zoom(gs, cx, 640, cx, ay, 1 - K.seg(g, 0.7, 1));
          for (i = 0; i < 5; i++) {
            L = rooms[i]; a = i ? K.seg(p, A[i] - HW, A[i] + HW) : 1; b = i < 4 ? K.seg(p, A[i + 1] - HW, A[i + 1] + HW) : back >= 1 ? 1 : 0;
            if (!i && g < 1) L.zoom(Math.min(1, 0.46 * Math.pow(gs / 0.72, 0.4)), cx, 640, cx, ay, 1);
            else if (!i && back > 0) L.zoom(K.lerp(1.06, 1, K.io(back)), cx, 600, cx, 600, back);
            else if (a <= 0 || b >= 1) L.t(0, 0, 1, 0);
            else L.zoom(K.lerp(0.88, 1, K.out(a)) * (1 + 0.05 * K.seg(p, A[i], A[i + 1])) * K.lerp(1, 1.45, K.inn(b)), cx, 600, cx, 600, 1 - K.seg(b, 0.3, 1));
          }
          dusk.t(0, 0, 1, 0.62 * night);
          lights.zoom(K.lerp(1.06, 1, K.io(back)), cx, 600, cx, 600, K.seg(p, 0.862, 0.9));
          S.veil(K.seg(p, 0.925, 0.975), S.pageBg);
          S.tone(p > 0.945 ? (S.pageDark ? "dark" : "light") : p > 0.835 ? "dark" : "light");
        }
      };
    }
  });
})();
