/* islam.museum intro "loom": a carpet is woven row by row as you scroll.
   Story: bare warp threads on an upright loom; the shuttle crosses and the rows rise from the bottom; the finished carpet
   comes off the loom and is laid on a floor; pull back to see it under the arches of a room. The design is stars, a
   medallion and borders only: no lettering, no figures. The room is drawn as old paintings draw one: floor from above,
   wall from the front. */
(function () {
  var MI = window.MuseumIntro; if (!MI) return;
  var K = MI.kit, f = K.f, P = K.P, R = K.R, Ci = K.Ci, Ln = K.Ln, St = K.St;
  var CW = 400, CH = 640, N = 40, ROW = 16, CYF = 690, KF = 0.68, RED = "#8f2d2a", NAVY = "#16324f", GOLD = "#d4a94e", CREAM = "#f1e6cf", TEAL = "#2a7b88", WOOD = "#7a5636", DARK = "#553a24";
  var DYES = [RED, "#1f4f7a", GOLD, TEAL, "#2f6b4f", "#7b3f6a"];
  // The warp threads, then the carpet behind a clip that rises one row of knots at a time.
  function carpet() {
    var s = R(0, 0, CW, CH, RED) + R(8, 8, CW - 16, CH - 16, NAVY) + R(42, 42, CW - 84, CH - 84, GOLD) + R(50, 50, 300, 540, RED), t = "", i, j, x, y;
    for (i = 0; i < 9; i++) { x = 44 + i * 39; s += P(K.khatim(x, 25, 10, 0) + K.khatim(x, CH - 25, 10, 0), i % 2 ? CREAM : GOLD); }
    for (i = 1; i < 15; i++) { y = 25 + i * 42.14; s += P(K.khatim(25, y, 10, 0) + K.khatim(CW - 25, y, 10, 0), i % 2 ? GOLD : CREAM); }
    s += '<g clip-path="url(#mi-loom-f)">';
    [[50, 50], [350, 50], [50, 590], [350, 590]].forEach(function (q) { s += P(K.star(q[0], q[1], 16, 112, 88, 0), NAVY, St(GOLD, 2.5)) + P(K.khatim(q[0], q[1], 62, 0), TEAL) + P(K.khatim(q[0], q[1], 34, Math.PI / 8), CREAM); });
    for (i = -2; i <= 2; i++) for (j = -4; j <= 4; j++) { x = i * 58 + (j % 2 ? 29 : 0); y = j * 58; if (x * x + y * y > 21000 && Math.abs(x) < 140 && (150 - Math.abs(x)) * (150 - Math.abs(x)) + (270 - Math.abs(y)) * (270 - Math.abs(y)) > 16500) s += P(K.khatim(200 + x, 320 + y, 8, 0), GOLD) + Ci(200 + x, 320 + y, 2.5, RED); }
    s += "</g>" + P(K.star(200, 320, 16, 124, 98, 0), NAVY, St(GOLD, 3)) + P(K.star(200, 320, 8, 96, 60, 0), CREAM) + P(K.khatim(200, 320, 52, Math.PI / 8), TEAL) + P(K.khatim(200, 320, 26, 0), GOLD) + Ci(200, 320, 8, RED);
    [-1, 1].forEach(function (k) { s += P(K.khatim(200, 320 + k * 160, 22, 0), NAVY, St(GOLD, 2)) + P(K.star(200, 320 + k * 198, 4, 15, 6, 0), GOLD); });
    for (y = 2; y < CH; y += 4) t += "M0 " + y + "h" + CW;
    s += P(t, "none", 'stroke="#000" opacity=".1"');
    t = ""; for (x = 4; x < CW; x += 7) t += "M" + x + " -18V0M" + x + " " + CH + "v18";
    s += P(t, "none", St(CREAM, 2));
    t = ""; for (x = 4; x < CW; x += 8) t += "M" + x + " -30V" + (CH + 30);
    return '<defs><clipPath id="mi-loom-c"><rect data-clip="" x="-2" y="' + CH + '" width="' + (CW + 4) + '" height="0"/></clipPath><clipPath id="mi-loom-f"><rect x="50" y="50" width="300" height="540"/></clipPath></defs>' +
      P(t, "none", 'data-warp="" stroke="#d9c8a4" stroke-width="2"') + '<g clip-path="url(#mi-loom-c)">' + s + "</g>";
  }
  // The frame in front: two uprights, the two beams, and balls of dyed wool hanging from the top one. Carpet origin at (60, 70).
  function frame() {
    var s = "", i, x, y;
    [-38, CW + 8].forEach(function (q) { s += R(q, -66, 30, 782, WOOD) + R(q + 22, -66, 8, 782, DARK, 'opacity=".45"') + R(q - 24, 712, 78, 18, DARK, 'rx="4"'); });
    s += R(-54, -42, CW + 108, 26, DARK, 'rx="10"') + R(-54, CH + 16, CW + 108, 26, DARK, 'rx="10"') + R(-54, -36, CW + 108, 5, "#8a6844", 'opacity=".6"') + R(-54, CH + 22, CW + 108, 5, "#8a6844", 'opacity=".6"');
    for (i = 0; i < 7; i++) { x = 26 + i * 58; y = 16 + (i * 37) % 44; s += Ln(x, -16, x, y, "#8a7a60", 1.5) + Ci(x, y + 13, 14, DYES[i % 6]) + P("M" + (x - 12) + " " + (y + 9) + "q12 8 24 0M" + (x - 13) + " " + (y + 17) + "q13 8 26 0", "none", St("#ffffff", 1.5, ' opacity=".35"')); }
    return K.G(s, "translate(60 70)");
  }
  MI.register("loom", {
    caps: function (S) {
      var wide = S.W >= 1500, a = wide ? { at: "mid", side: "start", cls: "mi-small mi-side" } : { at: "top", cls: "mi-small mi-scrim" };
      function cap(i, from, to, o) { return { i: i, from: from, to: to, at: o.at, side: o.side, cls: o.cls }; }
      return [cap(0, 0, 0.065, wide ? { at: "mid", side: "start", cls: "mi-side" } : { at: "top", cls: "mi-scrim" }), cap(1, 0.1, 0.3, a), cap(2, 0.36, 0.58, a), cap(3, 0.64, 0.79, { at: "top", cls: "mi-small mi-scrim" }), cap(4, 0.83, 0.925, { at: "top", cls: "mi-small mi-scrim" }), cap(5, 0.95, 1, { at: "mid" })];
    },
    build: function (S) {
      var W = S.W, cx = W / 2, wide = W >= 1500, ks = wide ? 1 : Math.min(0.78, (W - 16) / 520), TY = wide ? 150 : 335, LX = cx - CW / 2 * ks, z0 = ks / KF, cy0 = TY + CH / 2 * ks, sd = Math.max(366, W * (wide ? 0.27 : 0.33)), s = "", i, x, rows = -1, ends = "", warpO = "";
      S.bg("linear-gradient(#f5ecda 0%,#eadcbe 84%,#a98557 84%,#96744a 100%)"); S.tone("light");
      S.stage.style.setProperty("--mi-side-x", (0.05 * S.vw).toFixed(0) + "px"); S.stage.style.setProperty("--mi-side-w", Math.max(200, (cx - 270) * S.u - 0.05 * S.vw).toFixed(0) + "px");
      // the workshop: a basket of wool on each side of the loom and, where there is room, skeins of dyed wool on a rail
      if (W > 980) [-1, 1].forEach(function (k) {
        var mx = cx + k * sd;
        if (wide) s += Ln(mx - 120, 168, mx + 120, 168, DARK, 7);
        for (i = 0; wide && i < 3; i++) { x = mx + (i - 1) * 78; s += P("M" + x + " 168c-28 40 -26 156 0 196c26 -40 28 -156 0 -196Z", DYES[(i + (k > 0 ? 3 : 0)) % 6]) + R(x - 14, 256, 28, 9, CREAM, 'opacity=".8"') + P("M" + (x - 7) + " 200q-8 60 0 130", "none", St("#ffffff", 2, ' opacity=".25"')); }
        s += Ci(mx - 42, 768, 24, DYES[k > 0 ? 0 : 3]) + Ci(mx + 2, 760, 27, DYES[k > 0 ? 2 : 1]) + Ci(mx + 44, 770, 22, DYES[k > 0 ? 4 : 5]) + P("M" + (mx - 78) + " 778h156l-16 74h-124Z", "#b98a5e", St(DARK, 2)) + P("M" + (mx - 72) + " 800h144M" + (mx - 67) + " 824h134", "none", St(DARK, 1.5, ' opacity=".5"'));
      });
      var shop = S.layer({ html: s });
      // the room: three arches onto a garden, a tiled floor seen from above, and the carpet's shadow where it will lie
      s = '<defs><pattern id="mi-loom-t" width="120" height="120" patternUnits="userSpaceOnUse">' + R(0, 0, 120, 120, "#ecdfc4") + R(0, 0, 60, 60, "#e2d3b2") + R(60, 60, 60, 60, "#e2d3b2") + P(K.khatim(60, 60, 10, 0) + K.khatim(0, 0, 10, 0) + K.khatim(120, 120, 10, 0) + K.khatim(0, 120, 10, 0) + K.khatim(120, 0, 10, 0), "#c2a878") + "</pattern></defs>" +
        R(-W, -400, 3 * W, 800, "#f3ead4") + R(-W, 400, 3 * W, 1000, "url(#mi-loom-t)");
      for (i = -1; i <= 1; i++) {
        x = cx + i * Math.max(400, W * 0.3);
        s += P("M" + (x - 130) + " 410h260l60 250h-380Z", "#fffaf0", 'opacity=".45"') + P(K.arch(x, 400, 270, 340, "pointed"), "#bfe0e6") + K.cypress(x - 70, 400, 210, "#3d6a4c") + K.cypress(x + 76, 400, 160, "#4f8a66") + P(K.arch(x, 400, 270, 340, "pointed"), "none", St("#c5a059", 7)) + K.lamp(x, 66, 190, 0.8, "#c5a059", "#ffd98a") + P(K.khatim(x + Math.max(400, W * 0.3) / 2, 150, 20, 0), TEAL);
      }
      s += R(-W, 392, 3 * W, 18, TEAL) + R(cx - CW * KF / 2 - 4, CYF - CH * KF / 2 + 6, CW * KF + 16, CH * KF + 16, "#3a2a1c", 'opacity=".18" rx="6"');
      var room = S.layer({ html: s });
      var rug = S.layer({ w: CW, h: CH, html: carpet() }), clip = rug.q("[data-clip]"), warp = rug.q("[data-warp]");
      var loom = S.layer({ w: 520, h: 800, html: frame() });
      var shuttle = S.layer({ w: 80, h: 26, html: P("M0 13Q12 0 40 0Q68 0 80 13Q68 26 40 26Q12 26 0 13Z", "#a37c4c", St(DARK, 2)) + R(24, 8, 32, 10, RED, 'rx="5"') });
      return {
        update: function (p) {
          var t = K.seg(p, 0.07, 0.62) * N, n = Math.min(N, Math.floor(t)), fr = n >= N ? 0 : K.io(t - n), off = K.seg(p, 0.62, 0.66), e1 = K.io(K.seg(p, 0.63, 0.71)), e2 = K.io(K.seg(p, 0.67, 0.88)), z = K.lerp(z0, 1, e2), cy = K.lerp(cy0, CYF, e2), ro = K.seg(p, 0.64, 0.72), v;
          // the clip rises a whole row at a time; when the last row is in, it opens to show the fringe and the warp is cut away
          v = n + "/" + off.toFixed(1);
          if (v !== ends) { ends = v; clip.setAttribute("y", f(CH - n * ROW - 20 * off)); clip.setAttribute("height", f(n * ROW + 40 * off)); }
          v = (1 - off).toFixed(1); if (v !== warpO) { warpO = v; warp.setAttribute("opacity", v); }
          shop.t(0, 0, 1, ro >= 1 ? 0 : 1);
          room.zoom(z, cx, CYF, cx, cy, ro);
          rug.zoom(KF * z, CW / 2, CH / 2, cx, cy, 1);
          loom.t(LX - 60 * ks, TY - 70 * ks - 320 * e1, ks, 1 - e1);
          shuttle.t(LX + ks * (-34 + (n % 2 ? 1 - fr : fr) * (CW - 12)), TY + ks * (CH - n * ROW - 13), ks, 1 - K.seg(p, 0.62, 0.64));
          S.veil(K.seg(p, 0.925, 0.98), S.pageBg);
          S.tone(p > 0.96 && S.pageDark ? "dark" : "light");
        }
      };
    }
  });
})();
