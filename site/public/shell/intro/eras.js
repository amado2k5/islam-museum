/* islam.museum intro "eras": one street, redrawn in six ways of building as a line of time sweeps across it.
   Story: a hall on palm trunks, then brick and a spiral tower, striped stone and keel arches, a great dome with pencil
   minarets, white marble under bulbous domes, a quiet hall of concrete and glass; the last sweep brings in the page.
   The styles are told by form only: no names, no dates, nobody in the street. Behind the line is the later age. */
(function () {
  var MI = window.MuseumIntro; if (!MI) return;
  var K = MI.kit, f = K.f, P = K.P, R = K.R, Ci = K.Ci, St = K.St, GY = 800, N = 6, A0 = 0.07, STEP = 0.16, D = 0.115, GOLD = "#c5a059";
  function rep(n, fn) { var s = "", i; for (i = 0; i < n; i++) s += fn(i); return s; }
  // Each age: sky (top, low), where the sun stands, the ground, the houses (two walls, trim, openings, window arch, roof, height) and its monument.
  var ERA = [
    { sky: ["#b9b4c8", "#fbe3c0"], sun: [0.14, 640], g: "#d6b584", a: "#c9a070", b: "#b88f62", r: "#8a6a44", e: "#5e4634", h: 96, v: 60, tree: 0, draw: function () {
      return K.palm(-190, -120, 250, -0.3, "#4a6a48") + K.palm(210, -120, 220, 0.4, "#4a6a48") + R(-238, -150, 476, 150, "#c9a070") + P("M-238 -150h476", "none", St("#a07a4c", 6)) + R(-206, -206, 412, 206, "#5e4634") +
        P(rep(8, function (i) { return "M" + (-186 + i * 53) + " 0V-206"; }), "none", 'stroke="#a8824e" stroke-width="15" stroke-dasharray="11 3"') + R(-218, -224, 436, 22, "#8a6a3e") +
        P(rep(28, function (i) { return "M" + (-214 + i * 16) + " -202l-4 13"; }), "none", St("#6b4f2a", 3));
    } },
    { sky: ["#a9c9dc", "#f6e7c6"], sun: [0.28, 470], g: "#d8b27a", a: "#cf955f", b: "#be8450", r: "#a56b40", e: "#5a3a26", win: "pointed", h: 110, v: 80, tree: 0, draw: function () {
      return K.minaret(0, -120, 164, 380, "spiral", "#d9a26c") + P("M0 -500L82 -120H0Z", "#000000", 'opacity=".12"') +
        P(rep(6, function (i) { return "M" + f(-82 + i * 10.6) + " " + (-120 - i * 57) + "L" + f(72 - i * 10.6) + " " + (-172 - i * 57); }), "none", St("#b9824e", 3)) + R(-238, -196, 476, 196, "#cf955f") +
        rep(6, function (i) { var x = -238 + i * 87.6; return R(x, -206, 38, 206, "#be8450") + P(K.dome(x + 19, -206, 38, 12, "round"), "#be8450"); }) +
        P(rep(8, function (i) { return "M-238 " + (-22 * i - 18) + "h476"; }), "none", St("#a56b40", 1, ' opacity=".5"')) +
        P(K.arch(0, 0, 40, 112, "pointed") + rep(4, function (i) { return K.arch((i - (i < 2 ? 2 : 1)) * 87.6, -96, 18, 40, "pointed"); }), "#5a3a26");
    } },
    { sky: ["#8fc0dc", "#f3ead0"], sun: [0.42, 330], g: "#dccba6", a: "#ecd9b0", b: "#dcc59c", r: "#b5694a", e: "#6b3a2c", win: "ogee", h: 130, v: 90, tree: 1, draw: function () {
      var A = "#ecd9b0", B = "#b5694a", C = "#8e4c38", L = "#f6ead0";
      return K.minaret(-188, 0, 46, 500, "mamluk", A) + R(-211, -330, 46, 12, B) + R(-205, -420, 34, 9, B) + R(52, -306, 150, 50, A) + P(K.dome(127, -304, 132, 150, "point"), "#e2cfa6", St("#b89a6a", 2)) +
        P(K.dome(127, -304, 84, 150, "point") + K.dome(127, -304, 36, 150, "point"), "none", St("#b89a6a", 1.5)) + K.finial(127, -450, 40, "#8c6d3b") +
        rep(13, function (i) { return R(-222, -260 + i * 20, 444, 21, i % 2 ? B : A); }) + P(rep(20, function (i) { return "M" + (-220 + i * 22) + " -260l11 -17l11 17Z"; }), A) +
        P(K.arch(-110, 0, 116, 240, "ogee"), C, St(L, 5)) + P(K.arch(-110, 0, 62, 124, "ogee"), "#3a2418") + P(K.khatim(-110, -160, 15, 0), L) +
        rep(3, function (i) { var x = 40 + i * 68; return P(K.arch(x, -64, 40, 104, "ogee"), C, St(L, 3)) + Ci(x, -208, 13, C, St(L, 3)); });
    } },
    { sky: ["#7fb6d9", "#eef0e0"], sun: [0.56, 240], g: "#d2d3c8", a: "#ece6d8", b: "#dcd2bc", r: "#b5634a", e: "#5d7480", win: "round", roof: 1, h: 130, v: 80, tree: 1, draw: function () {
      var G1 = "#e4e0d4", LEAD = "#8c9ca6", DK = "#5d7480";
      return K.minaret(-222, 0, 30, 500, "pencil", G1) + K.minaret(222, 0, 30, 500, "pencil", G1) + P("M-233 -430l11 -55l11 55ZM211 -430l11 -55l11 55Z" + K.dome(-118, -180, 176, 96, "round") + K.dome(118, -180, 176, 96, "round"), LEAD) +
        R(-124, -262, 248, 84, G1) + P(K.dome(0, -262, 232, 150, "round"), LEAD) + K.finial(0, -408, 40, GOLD) + R(-206, -180, 412, 180, G1) + P("M-206 -180h412M-124 -262h248", "none", St("#b9b4a4", 3)) +
        P(rep(7, function (i) { return K.arch(-90 + i * 30, -228, 12, 24, "round"); }) + rep(18, function (i) { return i % 9 === 4 ? "" : K.arch(-176 + (i % 9) * 44, i < 9 ? -104 : -30, 20, 46, "round"); }) + K.arch(0, 0, 54, 132, "pointed"), DK);
    } },
    { sky: ["#8ab0cf", "#f6dcb4"], sun: [0.72, 330], g: "#cf9a7c", a: "#cf8a72", b: "#bd7058", r: "#f7f2e9", e: "#6b3028", win: "foil", roof: 2, h: 130, v: 90, tree: 1, draw: function () {
      var M = "#f7f2e9", SH = "#d6cbb8";
      function chh(x, y, k) { return P(K.dome(x, y - 30 * k, 46 * k, 34 * k, "onion"), M, St(SH, 1.5)) + R(x - 26 * k, y - 32 * k, 52 * k, 5 * k, SH) + P("M" + (x - 18 * k) + " " + y + "v" + -28 * k + "m" + 18 * k + " 0v" + 28 * k + "m" + 18 * k + " 0v" + -28 * k, "none", St(SH, 4 * k)); }
      return R(-238, -38, 476, 38, "#b8664c") + P("M-238 -38h476", "none", St("#8c4a36", 3)) +
        [[0, 150, 168, -274], [-140, 96, 108, -236], [140, 96, 108, -236]].map(function (q) { return R(q[0] - q[1] * 0.42, q[3] - 4, q[1] * 0.84, 44, M, St(SH, 1.5)) + P(K.dome(q[0], q[3], q[1], q[2], "onion"), M, St(SH, 2)) + K.finial(q[0], q[3] - q[2] + 4, 40, GOLD); }).join("") +
        R(-222, -236, 444, 198, M, St(SH, 2)) + chh(-222, -236, 1) + chh(222, -236, 1) + R(-70, -262, 140, 224, M, St(SH, 2)) + chh(-70, -262, 0.7) + chh(70, -262, 0.7) +
        P(K.arch(0, -38, 104, 196, "pointed") + rep(4, function (i) { return K.arch((i < 2 ? -1 : 1) * (106 + (i % 2) * 74), -38, 50, 130, "pointed"); }), SH) + P(K.arch(0, -38, 58, 116, "pointed"), "#8a7a6c");
    } },
    { sky: ["#6faedb", "#e9f1ee"], sun: [0.86, 470], g: "#c8cbc6", a: "#e6e4de", b: "#d3d6d4", r: "#b4b2aa", e: "#86b8cc", h: 170, v: 130, tree: 2, draw: function () {
      var CON = "#e6e4de", GL = "#86b8cc", DK = "#b4b2aa";
      return R(178, -480, 24, 480, CON, St(DK, 1.5)) + R(185, -452, 10, 150, GL) + K.finial(190, -480, 36, DK) + P(K.dome(-40, -214, 300, 74, "round"), "#f4f3ee", St(DK, 2)) + R(-222, -214, 366, 214, CON, St(DK, 2)) +
        R(-196, -184, 220, 184, GL) + P(rep(6, function (i) { return "M" + (-165 + i * 31.5) + " -184V0"; }) + "M-196 -122h220M-196 -61h220", "none", St(CON, 3)) +
        P(rep(12, function (i) { return K.khatim(47 + (i % 3) * 37, -176 + (i / 3 | 0) * 46, 14, 0); }), "#c6c3ba") + R(-146, -92, 120, 9, DK) + R(-120, -83, 68, 83, "#4f7686");
    } }
  ];
  // The same plots in every age; only the way of building changes.
  function houses(W, cx, half, o) {
    var r = K.rng(977), s = "", x = -30, w, h, t, y, q;
    for (; x < W + 30; x += w) {
      w = 84 + r() * 60; h = o.h + r() * o.v; t = r();
      if (x + w > cx - half && x < cx + half) continue;
      s += R(x, -h, w + 1, h, t > 0.5 ? o.a : o.b) + (o.roof === 1 ? P("M" + f(x - 5) + " " + f(-h) + "L" + f(x + w / 2) + " " + f(-h - 30) + "L" + f(x + w + 5) + " " + f(-h) + "Z", o.r) : o.roof && t > 0.5 ? P(K.dome(x + w / 2, -h, w * 0.5, w * 0.36, "onion"), o.r) : R(x - 2, -h - 6, w + 5, 7, o.r));
      for (y = -h + 56; y < -20; y += 66) for (q = x + 24; q < x + w - 14; q += 36) s += o.win ? P(K.arch(q, y, 17, 36, o.win), o.e) : R(q - 10, y - 34, 20, 34, o.e);
    }
    [cx - half - 64, cx + half + 96].forEach(function (tx, j) { s += o.tree === 1 ? K.cypress(tx, 0, 220 - j * 30, "#2f5a44") : o.tree ? R(tx - 4, -90, 8, 90, "#6b4a32") + Ci(tx, -120, 52, "#5a9a6a") : K.palm(tx, 0, 240 - j * 30, j - 0.5, "#3f6a48"); });
    return s;
  }
  MI.register("eras", {
    caps: [{ i: 0, from: 0, to: 0.06, at: "top", cls: "mi-scrim" }, { i: 1, from: 0.085, to: 0.215, at: "top", cls: "mi-small mi-scrim" }, { i: 2, from: 0.39, to: 0.525, at: "top", cls: "mi-small mi-scrim" },
      { i: 3, from: 0.7, to: 0.845, at: "top", cls: "mi-small mi-scrim" }, { i: 4, from: 0.95, to: 1, at: "mid" }],
    build: function (S) {
      var W = S.W, cx = W / 2, ms = S.portrait ? Math.min(1, W / 490) : 1.15, half = 262 * ms, eras = [], i, o, wrap, html;
      if (S.rtl) S.el.style.transform = "scaleX(-1)";
      S.bg("#e9e2d0");
      for (i = 0; i < N; i++) {
        o = ERA[i];
        html = '<defs><linearGradient id="mi-eras-s' + i + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + o.sky[0] + '"/><stop offset="1" stop-color="' + o.sky[1] + '"/></linearGradient></defs>' +
          R(0, 0, W, GY + 2, "url(#mi-eras-s" + i + ")") + Ci(W * o.sun[0], o.sun[1], 80, "#fff6d8", 'opacity=".28"') + Ci(W * o.sun[0], o.sun[1], 36, "#fff6d8") + P(K.ridge(W, GY - 130, 50, 5, GY), "#aebdb6", 'opacity=".6"') +
          R(0, GY, W, 1000 - GY, o.g) + P("M0 " + GY + "H" + f(W) + "M0 " + (GY + 64) + "H" + f(W) + "M0 " + (GY + 140) + "H" + f(W), "none", St("#000000", 2.5, ' opacity=".1"')) +
          (i === 5 ? P("M0 " + (GY + 102) + "H" + f(W), "none", 'stroke="#ffffff" stroke-width="7" stroke-dasharray="54 46" opacity=".8"') : "") +
          K.G((W > 2 * half + 60 ? houses(W, cx, half, o) : "") + K.G(o.draw(), "translate(" + f(cx) + " 0) scale(" + ms.toFixed(3) + ")"), "translate(0 " + GY + ")");
        // A later age lies on the earlier one inside a window that opens from the edge: two moves, nothing repainted.
        if (i) { wrap = S.layer({}); wrap.el.style.overflow = "hidden"; }
        eras.push({ w: i ? wrap : null, L: S.layer({ into: i ? wrap.el : null, html: html }) });
      }
      var page = S.layer({ html: R(0, 0, W, 1000, S.pageBg) });
      var line = S.layer({ w: 80, html: '<defs><linearGradient id="mi-eras-l"><stop offset="0" stop-color="#fff3d0" stop-opacity="0"/><stop offset=".5" stop-color="#fff3d0" stop-opacity=".75"/><stop offset="1" stop-color="#fff3d0" stop-opacity="0"/></linearGradient></defs>' +
        R(0, 0, 80, 1000, "url(#mi-eras-l)") + R(38, 0, 4, 1000, GOLD) + P(K.khatim(40, 500, 22, 0), GOLD, St("#fff3d0", 2.5)) });
      return {
        update: function (p) {
          var k, t, a, X, cur = 0, lx = -200;
          for (k = 1; k < N; k++) {
            a = A0 + (k - 1) * STEP; t = K.seg(p, a, a + D);
            if (t > 0) cur = k;
            if (t <= 0 || (k < N - 1 && p >= a + STEP + D)) { eras[k].w.t(0, 0, 1, 0); eras[k].L.t(0, 0, 1, 0); continue; }
            X = t * (W + 80) - 40; if (t < 1) lx = X;
            X = Math.min(W, X); eras[k].w.t(X - W, 0, 1, 1); eras[k].L.t(W - X, 0, 1, 1);
          }
          eras[0].L.t(0, 0, 1, p >= A0 + D ? 0 : 1);
          t = K.seg(p, 0.9, 0.975); X = t * (W + 80) - 40; if (t > 0 && t < 1) lx = X;
          page.t(Math.min(W, X) - W, 0, 1, t > 0 ? 1 : 0);
          line.t(lx - 40, 0, 1, lx > -100 ? 1 : 0);
          S.count(p < 0.9 ? S.num(cur + 1) + " / " + S.num(N) : "");
          S.veil(K.seg(p, 0.945, 0.99), S.pageBg);
          S.tone(p > 0.93 && S.pageDark ? "dark" : "light");
        }
      };
    }
  });
})();
