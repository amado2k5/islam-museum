/* islam.museum intro "garden": seen from straight above. Start inside one star-shaped basin and rise until the garden,
   the courtyard and the whole round city are in view. Story: one detail, the garden round it, the city round that. */
(function () {
  var MI = window.MuseumIntro; if (!MI) return;
  var K = MI.kit, C = K.C, f = K.f, O = 1500;
  function world() {
    var r = K.rng(3030), s = "", i, j, gx, gy, x, y, dd, w, h, k, a, ROOF = ["#d9c19a", "#c9a878", "#e6d2ad", "#b98a5e", "#cfb48a"];
    s += K.P("M-1500 -980C-1250 -380 -1470 260 -1330 1500", "none", K.St("#3f9aa0", 80)) + K.P("M-1500 -980C-1250 -380 -1470 260 -1330 1500", "none", K.St("#8fd0cc", 6, ' opacity=".6"'));
    for (i = 0; i < 26; i++) { a = r() * K.TAU; dd = 1330 + r() * 320; s += K.Ci(Math.cos(a) * dd, Math.sin(a) * dd, 12 + r() * 12, "#4f8a66", 'opacity=".8"'); }
    s += K.Ci(0, 0, 1268, "none", K.St("#3f9aa0", 18, ' opacity=".85"')) + K.Ci(0, 0, 1200, "#ead9b4");
    for (gx = -15; gx <= 15; gx++) for (gy = -15; gy <= 15; gy++) {
      x = gx * 78; y = gy * 78; dd = Math.sqrt(x * x + y * y);
      if (dd < 470 || dd > 1130 || Math.abs(x) < 50 || Math.abs(y) < 50 || r() < 0.07) { r(); continue; }
      w = 54 + r() * 14; h = 54 + r() * 14; k = r();
      if (k < 0.07) s += K.R(x - w / 2, y - h / 2, w, h, "#4f8a66") + K.Ci(x, y, 9, "#2f6b4f");
      else { s += K.R(x - w / 2, y - h / 2, w, h, ROOF[Math.floor(r() * ROOF.length)]); if (k > 0.9) s += K.Ci(x, y, 16, k > 0.95 ? "#3fa7a3" : "#c5a059", K.St("#8c6d3b", 2)); }
    }
    s += K.Ci(0, 0, 1200, "none", K.St("#a37c4c", 30));
    for (i = 0; i < 36; i++) { a = i * K.TAU / 36 + 0.087; s += K.Ci(Math.cos(a) * 1200, Math.sin(a) * 1200, 24, "#a37c4c"); }
    [[0, -1200], [1200, 0], [0, 1200], [-1200, 0]].forEach(function (g, n) { s += K.R(g[0] - (n % 2 ? 30 : 46), g[1] - (n % 2 ? 46 : 30), n % 2 ? 60 : 92, n % 2 ? 92 : 60, "#e3c27a", K.St("#8c6d3b", 4)); });
    s += K.Ci(0, 0, 440, "#e6d5b8", K.St("#a37c4c", 10));
    // the courtyard building: a ring of roofs with small domes, four iwans, four corner minarets
    s += K.P("M-300 -300H300V300H-300ZM-244 -244V244H244V-244Z", "#d9c7a3", 'fill-rule="evenodd" stroke="#a37c4c" stroke-width="4"');
    for (i = -4; i <= 4; i++) { if (i === 0) continue; [[i * 62, -272], [i * 62, 272], [-272, i * 62], [272, i * 62]].forEach(function (q) { s += K.Ci(q[0], q[1], 14, "#c5a059", K.St("#8c6d3b", 2)); }); }
    [[0, -272, 120, 50], [0, 272, 120, 50], [-272, 0, 50, 120], [272, 0, 50, 120]].forEach(function (q) { s += K.R(q[0] - q[2] / 2, q[1] - q[3] / 2, q[2], q[3], "#b98a5e", K.St("#8c6d3b", 2)); });
    [[-300, -300], [300, -300], [300, 300], [-300, 300]].forEach(function (q) { s += K.Ci(q[0], q[1], 20, "#e3c27a", K.St("#8c6d3b", 3)); });
    // the four-part garden
    s += K.R(-244, -244, 488, 488, "#e9dcc0");
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (q) {
      var x0 = q[0] > 0 ? 26 : -230, y0 = q[1] > 0 ? 26 : -230;
      s += K.R(x0, y0, 204, 204, "#2f6b4f", 'rx="6"');
      for (i = 0; i < 3; i++) for (j = 0; j < 3; j++) s += K.Ci(x0 + 36 + i * 66, y0 + 36 + j * 66, 21, "#1c4e40") + K.Ci(x0 + 31 + i * 66, y0 + 31 + j * 66, 8, "#3d7a5a");
    });
    s += K.R(-244, -8, 488, 16, "#3fa7a3") + K.R(-8, -244, 16, 488, "#3fa7a3") + K.R(-244, -2, 488, 4, "#bfe6e0", 'opacity=".6"') + K.R(-2, -244, 4, 488, "#bfe6e0", 'opacity=".6"');
    s += K.R(-48, -48, 96, 96, "#f1e6cf", K.St("#c5a059", 2));
    [[-36, -36], [36, -36], [36, 36], [-36, 36]].forEach(function (q) { s += K.P(K.khatim(q[0], q[1], 7, 0), "none", K.St("#c5a059", 0.8)); });
    s += K.P(K.khatim(0, 0, 30, 0), "#2a8a90", K.St("#f9f8f6", 1.6)) + K.P(K.khatim(0, 0, 19, Math.PI / 8), "#3fa7a3") + K.Ci(0, 0, 13, "none", K.St("#f9f8f6", 0.7, ' opacity=".7"')) + K.Ci(0, 0, 8, "none", K.St("#f9f8f6", 0.7, ' opacity=".8"')) + K.Ci(0, 0, 3.4, "#f9f8f6");
    return s;
  }
  MI.register("garden", {
    caps: [{ i: 0, from: 0, to: 0.14, at: "low", cls: "mi-scrim mi-strong" }, { i: 1, from: 0.3, to: 0.5, at: "low", cls: "mi-scrim mi-strong" }, { i: 2, from: 0.62, to: 0.84, at: "low", cls: "mi-scrim mi-strong" }, { i: 3, from: 0.945, to: 1, at: "mid" }],
    build: function (S) {
      var W = S.W, cx = W / 2, s0 = 11, s1 = Math.min(W, 1000) * 0.47 / 1290, lastA = "";
      S.bg("#d8bd8a");
      var L = S.layer({ flat: true, w: 2 * O, h: 2 * O, html: '<g data-w="">' + world() + "</g>" }), g = L.q("[data-w]");
      return {
        update: function (p) {
          var e = K.io(K.seg(p, 0.05, 0.87)), s = s0 * Math.pow(s1 / s0, e), a = "translate(" + O + " " + O + ") rotate(" + f((1 - e) * -38) + ")";
          if (a !== lastA) { lastA = a; g.setAttribute("transform", a); }
          L.zoom(s, O, O, cx, 500, 1);
          S.veil(K.seg(p, 0.92, 0.985), S.pageBg);
          S.tone(p > 0.95 && S.pageDark ? "dark" : "light");
        }
      };
    }
  });
})();
