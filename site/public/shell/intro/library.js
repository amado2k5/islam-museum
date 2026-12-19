/* islam.museum intro "library": one lamp is lowered through a great library, floor after floor, down to one open book.
   Story: a lamp in the dark, shelves of bound books, a table of instruments, a reading desk; the blank page becomes the homepage.
   Nobody is drawn and nothing is lettered: plain spines with gold bands, ruled lines and one geometric figure. */
(function () {
  var MI = window.MuseumIntro; if (!MI) return;
  var K = MI.kit, f = K.f, P = K.P, R = K.R, Ci = K.Ci, Ln = K.Ln, St = K.St, FH = 500, LY = 440, BY = 2390, CAM = BY - 640;
  var WALL = "#bfa67c", WOOD = "#6b4a32", DARK = "#3a2618", NICHE = "#22160f", GOLD = "#c5a059", GOLDL = "#e3c27a", TILE = "#123a46", NIGHT = "#0c2430";
  var BOOK = ["#8c2f2a", "#12506b", "#2f6b4f", "#7b3f6a", "#b5633f", "#1b4958", "#a8873f", "#4a3324"];
  function row(x0, x1, y, step, r) { var s = "", x; for (x = x0; x <= x1; x += step) s += K.khatim(x, y, r, 0); return s; }
  // One floor of the shelf wall, seen straight on: arched cases of three shelves and a carved beam under them.
  // `A` is half the width of the plain recess left in the middle (0 for none).
  function floor(W, BW, seed, A) {
    var r = K.rng(seed), cx = W / 2, n = Math.ceil(W / 2 / BW) + 1, nw = BW - 50, h2 = nw / 2, cols = BOOK.map(function () { return ""; }), band = "", edge = "", s = R(0, 0, W, FH, WALL), i, j, t, x, bx, by, w, h, k, c;
    for (i = -n; i <= n; i++) {
      bx = cx + i * BW;
      s += Ln(bx + BW / 2, 40, bx + BW / 2, 440, GOLD, 1.5, 'opacity=".55"') + P(K.khatim(bx + BW / 2, 150, 9, 0), GOLD);
      if (A && Math.abs(bx - cx) < A + h2) continue;
      s += P(K.arch(bx, 450, nw, 420, "pointed"), NICHE) + R(bx - h2, 194, nw, 5, WOOD);
      edge += K.arch(bx, 450, nw, 420, "pointed") + K.khatim(bx, 108, 15, 0);
      for (t = 0; t < 3; t++) cols[(i + n + t) % 8] += "M" + f(bx - 26 + t * 3) + " " + f(194 - t * 12) + "h" + (52 - t * 6) + "v-11h-" + (52 - t * 6) + "Z";
      for (j = 0; j < 3; j++) {
        by = 446 - j * 84; x = bx - h2 + 4; s += R(bx - h2, by, nw, 5, WOOD);
        while (x < bx + h2 - 18) {
          k = r(); c = Math.floor(r() * 8);
          if (k < 0.1) { x += 8 + r() * 16; continue; }
          if (k < 0.2 && x < bx + h2 - 56) { for (t = 0; t < 2 + Math.floor(k * 100) % 3; t++) cols[(c + t) % 8] += "M" + f(x + t * 2) + " " + f(by - t * 12) + "h46v-11h-46Z"; x += 54; continue; }
          w = 10 + r() * 9; h = 44 + r() * 30;
          cols[c] += "M" + f(x) + " " + by + "v" + f(-h) + "h" + f(w) + "v" + f(h) + "Z";
          band += "M" + f(x) + " " + f(by - h * 0.8) + "h" + f(w) + "M" + f(x) + " " + f(by - h * 0.2) + "h" + f(w);
          x += w + 1.5;
        }
      }
    }
    for (c = 0; c < 8; c++) s += P(cols[c], BOOK[c]);
    return s + P(band, "none", 'stroke="' + GOLDL + '" stroke-width="2.4"') + P(edge, "none", St(GOLD, 2.2)) + R(0, 450, W, 50, WOOD) + R(0, 450, W, 6, DARK) + P(row(cx % 50, W, 478, 50, 9), GOLD, 'opacity=".85"');
  }
  // The plain tiled recess in the middle of the two lowest floors.
  function recess(cx, A) { return P(K.arch(cx, 450, 2 * A, 430, "pointed"), TILE, St(GOLD, 4)) + P(row(cx - A + 45, cx + A - 40, 330, 70, 8) + row(cx - A + 80, cx + A - 60, 400, 70, 8), GOLD, 'opacity=".5"'); }
  function table() {
    var s = R(-240, -124, 480, 16, "#8a5f3c", 'rx="3"') + R(-220, -108, 440, 26, WOOD) + R(-214, -82, 18, 82, WOOD) + R(196, -82, 18, 82, WOOD) + R(-200, -34, 400, 8, DARK) + P("M-60 -124h120v52l-60 22l-60 -22Z", "#8c2f2a", St(GOLD, 2));
    // an astrolabe hung in its frame, a star globe in its ring, a pile of books and rolled sheets between them
    s += P("M-190 -124V-306H-70V-124", "none", St(WOOD, 7)) + Ln(-130, -306, -130, -272, GOLD, 1.6) + K.G(K.astrolabe(48, GOLD, GOLDL, "#8c6d3b"), K.at(-130, -208));
    s += P("M70 -124L84 -180M180 -124L166 -180M96 -124H154", "none", St(GOLD, 5)) + Ci(125, -214, 56, "#1b4958", St(GOLD, 3)) + Ci(125, -214, 64, "none", St(GOLDL, 3)) +
      '<ellipse cx="125" cy="-214" rx="24" ry="56" fill="none" stroke="' + GOLD + '" stroke-width="1.2"/><ellipse cx="125" cy="-214" rx="56" ry="15" fill="none" stroke="' + GOLD + '" stroke-width="1.2" transform="rotate(-23 125 -214)"/>' +
      P(K.star(104, -236, 4, 5, 2, 0) + K.star(148, -228, 4, 4, 1.6, 0) + K.star(136, -190, 4, 5, 2, 0) + K.star(98, -196, 4, 3.5, 1.4, 0), GOLDL) + '<ellipse cx="125" cy="-182" rx="74" ry="9" fill="none" stroke="' + GOLD + '" stroke-width="5"/>';
    return s + R(-34, -137, 70, 12, BOOK[1], 'rx="2"') + R(-30, -150, 62, 12, BOOK[4], 'rx="2"') + R(-26, -162, 56, 11, BOOK[2], 'rx="2"') + R(-14, -172, 60, 9, "#efe6d2", 'rx="4.5"') + Ci(46, -167.5, 4.5, "none", St("#b8a67e", 1.5));
  }
  // The ground floor: a reading desk in the middle, a folding book stand on one side, ink and reed pens on the other.
  function ground(W, cx, fs) {
    var s = R(0, 450, W, 160, "#17414d") + R(0, 450, W, 8, GOLD) + R(0, 602, W, 8, GOLD) + P(row(cx % 110, W, 530, 110, 30), "none", St(GOLD, 2, ' opacity=".7"')) + R(0, 610, W, 390, "#2c1f18");
    s += P("M" + f(cx - 440 * fs) + " 650H" + f(cx + 440 * fs) + "L" + f(cx + 560 * fs) + " 1000H" + f(cx - 560 * fs) + "Z", "#7a2a26") + P("M" + f(cx - 420 * fs) + " 672H" + f(cx + 420 * fs), "none", St(GOLD, 4, ' opacity=".8"')) + P(row(cx - 390 * fs, cx + 390 * fs, 716, 65 * fs, 13), GOLD, 'opacity=".7"');
    return s + K.G(
      P("M-150 0L-128 -190H128L150 0Z", WOOD) + P("M-150 0L-128 -190H-104L-118 0Z", "#000000", 'opacity=".22"') + R(-166, -200, 332, 14, "#8a5f3c", 'rx="3"') + R(-84, -160, 168, 130, "none", St(GOLD, 2)) + P(K.khatim(0, -95, 50, 0), "#12506b", St(GOLD, 2)) + P(K.khatim(0, -95, 24, Math.PI / 8), GOLD) +
      Ln(-334, 0, -244, -104, WOOD, 11) + Ln(-230, 0, -320, -104, WOOD, 11) + R(-328, -124, 92, 17, BOOK[0], 'rx="3"') + P("M-318 -124v17M-248 -124v17", "none", St(GOLDL, 2.4)) +
      R(214, -64, 130, 12, "#8a5f3c", 'rx="3"') + R(224, -52, 12, 52, WOOD) + R(322, -52, 12, 52, WOOD) + P("M240 -64c-12 -6 -12 -26 2 -30h22c14 4 14 24 2 30Z", GOLD) + R(244, -100, 18, 7, GOLDL, 'rx="2"') +
      P("M296 -66L288 -138M304 -66L306 -150M312 -66L326 -134", "none", St("#d9b47a", 3.5)) + P("M284 -150l4 12l4 -11ZM302 -162l4 12l4 -12ZM324 -146l2 12l5 -10Z", NICHE) + R(286, -98, 36, 34, "#1b4958", St(GOLD, 2, ' rx="3"')), K.at(cx, 610, fs));
  }
  MI.register("library", {
    caps: [{ i: 0, from: 0, to: 0.1, at: "top" }, { i: 1, from: 0.16, to: 0.38, at: "top", cls: "mi-small mi-scrim" }, { i: 2, from: 0.43, to: 0.565, at: "top", cls: "mi-small mi-scrim" }, { i: 3, from: 0.72, to: 0.87, at: "top", cls: "mi-small mi-scrim" }, { i: 4, from: 0.945, to: 1, at: "mid" }],
    build: function (S) {
      var W = S.W, cx = W / 2, BW = S.portrait ? 210 : 250, A = S.portrait ? 190 : 1.5 * BW - 25, fs = K.clamp(W / 700, 0.7, 1.15), VW = Math.min(W - 30, 1100), PX = cx + 91 * fs, CREAM = S.pageDark ? "#efe6d2" : S.pageBg, pgNow = CREAM, i, s;
      S.bg("#0a0806");
      s = '<defs><clipPath id="mi-library-v"><path d="' + K.arch(cx, 560, VW, 520, "pointed") + '"/></clipPath></defs>' + R(0, 0, W, 560, NIGHT) + P(K.arch(cx, 560, VW, 520, "pointed"), TILE, St(GOLD, 5)) + '<g clip-path="url(#mi-library-v)">';
      for (i = 0; i < 7; i++) s += P(row(cx - 600 + (i % 2) * 40, cx + 600, 70 + i * 68, 80, i % 2 ? 7 : 12), GOLDL, 'opacity="' + (i % 2 ? 0.5 : 0.85) + '"');
      s += "</g>" + P(K.arch(cx, 560, VW - 70, 480, "pointed"), "none", St(GOLD, 1.5, ' opacity=".7"')) + R(0, 536, W, 24, WOOD) + R(0, 536, W, 5, DARK);
      var parts = [[0, 560, s], [560, FH, floor(W, BW, 11, 0)], [1060, FH, floor(W, BW, 23, 0) + P("M" + f(cx + BW - 46) + " 450L" + f(cx + BW - 6) + " 70M" + f(cx + BW + 4) + " 450L" + f(cx + BW + 44) + " 70", "none", St("#a37c4c", 6)) +
        P([0, 1, 2, 3, 4, 5, 6].map(function (q) { return "M" + f(cx + BW - 41 + q * 5.6) + " " + (400 - q * 53) + "h50"; }).join(""), "none", St("#a37c4c", 5))],
        [1560, FH, floor(W, BW, 37, A) + recess(cx, A) + P(K.arch(cx, 262, 96, 170, "pointed"), "#0a1a33", St(GOLD, 3)) + K.crescent(cx + 4, 170, 17, "#fff6dc", -30) + Ci(cx - 22, 214, 2.2, "#fff6dc") + Ci(cx + 24, 226, 1.6, "#fff6dc") + K.G(table(), K.at(cx, 450, fs))],
        [2060, 1000, floor(W, BW, 51, A) + recess(cx, A) + ground(W, cx, fs)]].map(function (q) { return { y: q[0], h: q[1], L: S.layer({ h: q[1], html: q[2] }) }; });
      var book = S.layer({ flat: true, w: 420, h: 260, html: R(12, 30, 396, 214, "#12506b", St(GOLD, 2, ' rx="8"')) + P("M210 234C170 218 96 218 22 230V46C96 32 170 32 210 50ZM210 234C250 218 324 218 398 230V46C324 32 250 32 210 50Z", "#cdbf9e") +
        P("M210 226C170 210 96 210 28 221V38C96 24 170 24 210 42Z", CREAM, 'data-pg=""') + P("M210 226C250 210 324 210 392 221V38C324 24 250 24 210 42Z", CREAM, 'data-pg=""') +
        P("M50 62q70 -9 140 5M50 82q70 -9 140 5M50 102q70 -9 140 5M50 122q70 -9 140 5", "none", St("#b8a67e", 1.3)) + Ci(120, 172, 28, "none", St("#9e4a38", 1.4)) + P(K.khatim(120, 172, 28, 0), "none", St("#1b4958", 1.4)) +
        Ln(210, 44, 210, 228, "#000000", 3, 'opacity=".16"') + P("M216 226v24l5 -6l5 6v-24Z", "#8c2f2a") });
      var pages = book.qa("[data-pg]");
      var dark = S.layer({ w: 600, h: 600, html: '<defs><radialGradient id="mi-library-d" gradientUnits="userSpaceOnUse" cx="300" cy="300" r="300"><stop offset="0" stop-color="#ffcf7a" stop-opacity=".2"/><stop offset=".08" stop-color="#e09a4a" stop-opacity=".06"/><stop offset=".2" stop-color="#140c06" stop-opacity=".5"/><stop offset=".34" stop-color="#080604" stop-opacity=".9"/><stop offset=".52" stop-color="#080604" stop-opacity=".96"/><stop offset="1" stop-color="#080604" stop-opacity=".96"/></radialGradient></defs>' + R(-700, 0, 2000, 600, "url(#mi-library-d)") });
      var lamp = S.layer({ w: 200, h: 1000, html: K.lamp(100, 0, 900, 1.45, GOLD, "#ffd98a") });
      return {
        update: function (p) {
          var cam = CAM * K.io(K.seg(p, 0.05, 0.8)), push = K.inn(K.seg(p, 0.87, 0.957)), z = K.lerp(1, 16, push), ox = K.lerp(PX, cx, push), oy = K.lerp(BY - cam, 500, push), q, c;
          for (i = 0; i < parts.length; i++) {
            q = parts[i];
            if (q.y - cam > 1000 || q.y + q.h - cam < 0) q.L.t(0, 0, 1, 0); else q.L.zoom(z, PX, BY - q.y, ox, oy, 1);
          }
          book.zoom(fs * z, 301, 130, ox, oy, K.seg(cam, CAM - 1100, CAM - 1000));
          dark.zoom(K.lerp(3.5, 7.5, K.io(K.seg(p, 0.02, 0.8))) + push * 30, 300, 300, cx, LY + 60, 1 - K.seg(p, 0.88, 0.94));
          lamp.zoom(z, 100, 900, ox + (cx - PX) * z, oy + (LY - BY + cam) * z, 1);
          c = K.mix(CREAM, S.pageBg, K.seg(p, 0.89, 0.94));
          if (c !== pgNow) { pgNow = c; pages[0].setAttribute("fill", c); pages[1].setAttribute("fill", c); }
          S.veil(K.seg(p, 0.94, 0.99), S.pageBg);
          S.tone(p > 0.935 ? (S.pageDark ? "dark" : "light") : "dark");
        }
      };
    }
  });
})();
