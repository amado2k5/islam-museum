/* islam.museum intro "gates": walk inward through nine arches, one for each wing, toward the light at the far end.
   Story: closed doors at night, the doors part, nine gates pass one by one, the light takes over, come in. */
(function () {
  var MI = window.MuseumIntro; if (!MI) return;
  var K = MI.kit, C = K.C, f = K.f, N = 9, LIGHT = "#f6ecd2";
  var KINDS = ["pointed", "horseshoe", "ogee", "foil", "round", "pointed", "horseshoe", "ogee", "pointed"];
  var A0 = 0.07, A1 = 0.95, CAM0 = -1, CAM1 = 8.62;
  function passAt(i) { return A0 + (i - CAM0) / (CAM1 - CAM0) * (A1 - A0); }
  MI.register("gates", {
    caps: function (S) {
      var list = [{ i: 0, from: 0, to: 0.07, at: "mid" }], wide = S.W >= 1250, i;
      for (i = 0; i < N; i++) list.push({ text: ["", S.wings[i].t, S.wings[i].b], from: i ? passAt(i - 1) + 0.004 : 0.078, to: passAt(i) - (wide ? 0.036 : 0.008), at: wide ? "mid" : "low", side: wide ? "start" : "center", cls: wide ? "mi-small mi-side" : "mi-small mi-scrim" });
      list.push({ i: 1, from: 0.94, to: 1, at: "mid" });
      return list;
    },
    build: function (S) {
      var W = S.W, cx = W / 2, AY = 560, FY = 900, aw = Math.min(W * 0.52, 440), ah = 640, OX = W, OY = 1000, X = OX + cx, top = OY + FY - ah;
      var gates = [], lamps = [], i;
      S.bg(LIGHT);
      S.stage.style.setProperty("--mi-side-x", (0.04 * S.vw).toFixed(0) + "px");
      S.stage.style.setProperty("--mi-side-w", Math.max(180, ((W - aw) / 2 - 64) * S.u - 0.04 * S.vw).toFixed(0) + "px");
      var far = S.layer({ flat: true, html:
        '<defs><radialGradient id="mi-gates-far"><stop offset="0" stop-color="#fffaf0"/><stop offset=".5" stop-color="#f5dfa6"/><stop offset="1" stop-color="' + LIGHT + '" stop-opacity="0"/></radialGradient></defs>' +
        K.R(-W, -1000, 3 * W, 3000, LIGHT) + K.Ci(cx, AY, 520, "url(#mi-gates-far)") + K.P(K.khatim(cx, AY, 150, 0), C.gold) + K.P(K.khatim(cx, AY, 98, Math.PI / 8), LIGHT) + K.P(K.khatim(cx, AY, 46, 0), C.gold) });
      function wall(i) {
        var k = S.wings[i] ? S.wings[i].k : K.WINGS[i], base = K.WING[k] || C.teal, col = K.mix(base, "#0a0f12", k === "made" ? 0.55 : 0.4), dark = K.mix(col, C.night, 0.62), kind = KINDS[i];
        var hole = K.arch(X, OY + FY, aw, ah, kind), inner = K.arch(X, OY + AY + (FY - AY) * 0.9, aw * 0.9, ah * 0.9, kind), s = "";
        s += K.P(hole + inner, dark, 'fill-rule="evenodd"');
        s += K.P("M0 0H" + f(3 * W) + "V3000H0Z" + hole, col, 'fill-rule="evenodd"');
        s += K.R(0, OY + FY + 12, 3 * W, 2000 - FY, dark, 'opacity=".5"');
        s += K.R(0, OY + FY, X - aw / 2, 12, C.gold, 'opacity=".4"') + K.R(X + aw / 2, OY + FY, 3 * W - X - aw / 2, 12, C.gold, 'opacity=".4"');
        s += K.P(hole, "none", K.St(C.gold, 5)) + K.P(K.arch(X, OY + FY, aw + 46, ah + 28, kind), "none", K.St(C.gold, 1.6, ' opacity=".55"'));
        [-1, 1].forEach(function (sg) { var rx = X + sg * (aw * 0.5 + 64), ry = top + 78; s += K.P(K.khatim(rx, ry, 36, 0), C.gold, 'opacity=".85"') + K.P(K.khatim(rx, ry, 21, Math.PI / 8), col); });
        s += K.Ci(X, top - 98, 66, K.mix(base, C.lapis, 0.22), K.St(C.gold, 4)) + K.G(K.emblem(k, C.ivory, C.goldL), K.at(X, top - 98, 0.9));
        return s;
      }
      function lampHtml(side) { return K.lamp(cx + side * aw * 0.2, -3000, 330, 1.5, C.goldD, "#ffe9a8"); }
      function leaf(side) {
        var x0 = side < 0 ? X - aw / 2 : X, wd = aw / 2, col = K.mix(C.goldD, C.night, 0.58), s = K.R(x0, top, wd, ah, col) + K.R(x0 + 12, top + 12, wd - 24, ah - 24, "none", K.St(C.gold, 2, ' opacity=".7"')), r, c;
        for (r = 0; r < 4; r++) for (c = 0; c < 2; c++) s += K.P(K.khatim(x0 + wd * (0.3 + c * 0.4), top + ah * (0.34 + r * 0.17), wd * 0.13, 0), "none", K.St(C.gold, 1.6, ' opacity=".75"'));
        s += K.Ci(side < 0 ? x0 + wd - 26 : x0 + 26, top + ah * 0.62, 13, "none", K.St(C.goldL, 4));
        return "<g>" + s + "</g>";
      }
      var doorL, doorR, gL, gR;
      for (i = N - 1; i >= 0; i--) {
        if (i === 0) { doorL = S.layer({ flat: true, w: 3 * W, h: 3000, html: leaf(-1) }); doorR = S.layer({ flat: true, w: 3 * W, h: 3000, html: leaf(1) }); }
        else if (i % 2 === 0) lamps.push({ z: i - 0.5, L: S.layer({ flat: true, html: lampHtml(i % 4 ? 1 : -1) }) });
        gates[i] = S.layer({ flat: true, w: 3 * W, h: 3000, html: wall(i) });
      }
      gL = doorL.q("g"); gR = doorR.q("g");
      var lim = Math.max(1.3 * W / aw, 2.4), openNow = -1;
      return {
        update: function (p) {
          var cam = K.lerp(CAM0, CAM1, K.seg(p, A0, A1)), near = -1, dd, s, open, j;
          for (i = 0; i < N; i++) {
            dd = i - cam; s = dd > 0.03 ? 1 / dd : 99;
            if (s > lim) { gates[i].t(0, 0, 1, 0); continue; }
            if (near < 0) near = i;
            gates[i].zoom(s, X, OY + AY, cx, AY, 1);
          }
          for (j = 0; j < lamps.length; j++) { dd = lamps[j].z - cam; s = dd > 0.05 ? 1 / dd : 99; if (s > 7) lamps[j].L.t(0, 0, 1, 0); else lamps[j].L.zoom(s, cx, AY, cx, AY, 1); }
          dd = N + 0.3 - cam; far.zoom(1 / dd, cx, AY, cx, AY, 1);
          open = K.io(K.seg(p, 0.018, 0.085)); dd = -cam; s = dd > 0.03 ? 1 / dd : 99;
          if (s > lim || open >= 1) { doorL.t(0, 0, 1, 0); doorR.t(0, 0, 1, 0); }
          else {
            doorL.zoom(s, X, OY + AY, cx, AY, 1); doorR.zoom(s, X, OY + AY, cx, AY, 1);
            if (open !== openNow) { openNow = open; gL.setAttribute("transform", "translate(" + f(-open * aw * 0.52) + " 0)"); gR.setAttribute("transform", "translate(" + f(open * aw * 0.52) + " 0)"); }
          }
          S.count(p > A0 && near >= 0 ? S.num(near + 1) + " / " + S.num(N) : "");
          S.veil(K.seg(p, 0.9, 0.965), LIGHT);
          S.tone(p > 0.925 ? "light" : "dark");
        }
      };
    }
  });
})();
