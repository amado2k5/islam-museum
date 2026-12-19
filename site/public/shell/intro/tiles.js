/* islam.museum intro "tiles": scattered clay pieces find their places, take their glaze, and turn out to be one wall.
   Story: loose pieces in the dark, each one settles, the colour arrives, step back to see the whole arch, come in. */
(function () {
  var MI = window.MuseumIntro; if (!MI) return;
  var K = MI.kit, C = K.C, f = K.f;
  // The cross that fills the gap between four eight-point stars on a square lattice of spacing a.
  function crossD(a, k) {
    var h = a / 2, R = h, r = R * 0.7654, s = "", cs = [[h, -h, 180], [h, h, 270], [-h, h, 0], [-h, -h, 90]], i, j, ang, rad;
    for (i = 0; i < 4; i++) for (j = 0; j < 4; j++) { ang = (cs[i][2] - j * 22.5) * Math.PI / 180; rad = j % 2 ? r : R; s += (s ? "L" : "M") + f((cs[i][0] + Math.cos(ang) * rad) * k) + " " + f((cs[i][1] + Math.sin(ang) * rad) * k); }
    return s + "Z";
  }
  MI.register("tiles", {
    caps: [{ i: 0, from: 0, to: 0.16, at: "mid", cls: "mi-scrim" }, { i: 1, from: 0.3, to: 0.52, at: "mid", cls: "mi-small mi-scrim mi-strong" }, { i: 2, from: 0.76, to: 0.9, at: "low", cls: "mi-small mi-scrim mi-strong" }, { i: 3, from: 0.95, to: 1, at: "mid" }],
    build: function (S) {
      var W = S.W, cx = W / 2, cy = 500, a = S.portrait ? 150 : 230, R = a / 2, r = K.rng(606), AW = Math.min(0.62 * W, 640) * 2, AH = 1560, OX = W, OY = 1000;
      var cols = Math.ceil(Math.max(W, AW) / a / 2) + 1, rows = Math.ceil(AH / a / 2) + 1, i, j, x, y, loose = "", glazed = "", pieces = [];
      var starD = K.khatim(0, 0, R * 0.965, 0), inD = K.khatim(0, 0, R * 0.5, Math.PI / 8), crD = crossD(a, 0.955), diaD = K.star(0, 0, 4, R * 0.34, R * 0.13, 0);
      function add(px, py, isStar, par) {
        var fill = isStar ? (par ? "#12506b" : "#2a8a90") : "#f1e6cf";
        glazed += K.G(K.P(isStar ? starD : crD, fill) + (isStar ? K.P(inD, "#e3c27a") + K.Ci(0, 0, R * 0.14, fill) : K.P(diaD, "#3fa7a3")), "translate(" + f(px) + " " + f(py) + ")");
        if (px < -a || px > W + a || py < -a || py > 1000 + a) return;
        var dd = Math.min(1, Math.sqrt((px - cx) * (px - cx) + (py - cy) * (py - cy)) / (Math.max(W, 1000) * 0.62));
        pieces.push({ x: px, y: py, x0: cx + (r() - 0.5) * W * 1.5, y0: cy + (r() - 0.5) * 1500, rot: (r() - 0.5) * 420, s0: 0.45 + r() * 0.85, d: dd * 0.8 + r() * 0.2, e: -1 });
        loose += '<g data-t="">' + K.P(isStar ? starD : crD, isStar ? (par ? "#b5633f" : "#a85a3a") : "#cf9264") + K.P(isStar ? inD : diaD, isStar ? "#8f4a30" : "#b5633f") + "</g>";
      }
      for (i = -cols; i <= cols; i++) for (j = -rows; j <= rows; j++) { add(cx + i * a, cy + j * a, true, (i + j) & 1); if (i < cols && j < rows) add(cx + (i + 0.5) * a, cy + (j + 0.5) * a, false, 0); }
      S.bg("radial-gradient(circle at 50% 50%,#12303f 0%,#07141f 80%)");
      var loo = S.layer({ flat: true, html: loose }), gl = S.layer({ flat: true, html: glazed });
      var X = OX + cx, hole = K.arch(X, OY + cy + AH / 2, AW, AH, "pointed");
      var frame = S.layer({ flat: true, w: 3 * W, h: 3000, html: K.P("M0 0H" + f(3 * W) + "V3000H0Z" + hole, "#07141f", 'fill-rule="evenodd"') + K.P(hole, "none", K.St(C.gold, 12)) + K.P(K.arch(X, OY + cy + AH / 2, AW + 90, AH + 60, "pointed"), "none", K.St(C.gold, 3.5, ' opacity=".55"')) +
        K.P(K.khatim(X - AW / 2 - 130, OY + cy - AH / 2 + 150, 70, 0), C.gold) + K.P(K.khatim(X + AW / 2 + 130, OY + cy - AH / 2 + 150, 70, 0), C.gold) });
      var els = loo.qa("[data-t]"), n = pieces.length;
      return {
        update: function (p) {
          var k, q, t, e, s = K.lerp(1, 0.5, K.io(K.seg(p, 0.72, 0.9))), g = K.seg(p, 0.58, 0.72);
          if (g < 1) for (k = 0; k < n; k++) {
            q = pieces[k]; t = K.seg(p, 0.05 + q.d * 0.36, 0.25 + q.d * 0.36); e = K.out(t);
            if (e === q.e) continue;
            q.e = e;
            els[k].setAttribute("transform", "translate(" + f(K.lerp(q.x0, q.x, e)) + " " + f(K.lerp(q.y0, q.y, e)) + ") rotate(" + f(q.rot * (1 - e)) + ") scale(" + K.lerp(q.s0, 1, e).toFixed(3) + ")");
          }
          loo.zoom(s, cx, cy, cx, cy, g >= 1 ? 0 : 1); gl.zoom(s, cx, cy, cx, cy, g);
          frame.zoom(s, X, OY + cy, cx, cy, K.seg(p, 0.72, 0.8));
          S.veil(K.seg(p, 0.925, 0.985), S.pageBg);
          S.tone(p > 0.95 && !S.pageDark ? "light" : "dark");
        }
      };
    }
  });
})();
