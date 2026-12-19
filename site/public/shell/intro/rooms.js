/* islam.museum intro "rooms": one arch stays still while nine rooms slide past behind it, each wing in its own colour.
   Story: nine wings named, each room wipes in with its object and its number, then the arch itself opens: come in. */
(function () {
  var MI = window.MuseumIntro; if (!MI) return;
  var K = MI.kit, C = K.C, f = K.f, N = 9, A0 = 0.07, ST = (0.9 - A0) / N;
  MI.register("rooms", {
    cue: "side",
    caps: function (S) {
      var wide = S.W >= 1250, at = wide ? "mid" : "low", side = wide ? "start" : "center", list = [{ i: 0, from: 0, to: A0 - 0.012, at: at, side: side, cls: wide ? "mi-side" : "mi-scrim" }], i;
      for (i = 0; i < N; i++) list.push({ text: ["", S.wings[i].t, S.wings[i].b], from: A0 + i * ST + 0.003, to: A0 + (i + 1) * ST - 0.027, at: at, side: side, cls: wide ? "mi-small mi-side" : "mi-small mi-scrim" });
      list.push({ i: 1, from: 0.955, to: 1, at: "mid" });
      return list;
    },
    build: function (S) {
      var W = S.W, wide = W >= 1250, ax = wide ? W * (S.rtl ? 0.44 : 0.56) : W / 2, aw = Math.min(W * 0.6, 430), ah = 610, by = S.portrait ? 720 : 830, ac = by - ah * 0.46, dir = S.rtl ? -1 : 1, i, r = K.rng(909);
      S.stage.style.setProperty("--mi-side-x", (0.04 * S.vw).toFixed(0) + "px");
      S.stage.style.setProperty("--mi-side-w", Math.max(190, (Math.min(ax, W - ax) - aw / 2 - 70) * S.u - 0.04 * S.vw).toFixed(0) + "px");
      var rooms = [], marks = [], cols = [];
      for (i = 0; i < N; i++) {
        var k = S.wings[i] ? S.wings[i].k : K.WINGS[i], col = K.mix(K.WING[k] || C.teal, "#0a0f12", k === "made" ? 0.5 : 0.34), lite = K.mix(col, "#ffffff", 0.5), html = K.R(0, 0, W, 1000, col), j;
        cols.push(col);
        for (j = 0; j < 7; j++) html += K.P(K.khatim(r() * W, r() * 1000, 30 + r() * 120, r()), j % 2 ? lite : "none", j % 2 ? 'opacity=".07"' : K.St(lite, 2, ' opacity=".16"'));
        html += '<text x="' + f(ax) + '" y="' + f(by - 40) + '" text-anchor="middle" font-size="' + f(ah * 1.12) + '" font-weight="700" fill="' + lite + '" opacity=".1">' + S.num(i + 1) + "</text>";
        rooms.push(S.layer({ html: html }));
      }
      var hole = K.arch(ax, by, aw, ah, "pointed");
      S.layer({ html: K.P(hole, "#ffffff", 'opacity=".06"') + K.P(hole, "none", K.St(C.goldL, 5)) + K.P(K.arch(ax, by, aw + 46, ah + 28, "pointed"), "none", K.St(C.goldL, 1.6, ' opacity=".6"')) + K.R(ax - aw / 2 - 60, by, aw + 120, 8, C.goldL) + K.R(ax - aw / 2 - 30, by + 18, aw + 60, 4, C.goldL, 'opacity=".5"') });
      for (i = 0; i < N; i++) marks.push(S.layer({ w: 400, h: 400, html: K.G(K.emblem(S.wings[i] ? S.wings[i].k : K.WINGS[i], "#f9f8f6", "#e3c27a"), "translate(200 200) scale(" + (aw / 150).toFixed(2) + ")") }));
      var index = null, items = [], on = -1;
      if (wide) { index = S.box("mi-index"); S.wings.forEach(function (x) { var sp = document.createElement("span"); sp.textContent = x.t; index.appendChild(sp); items.push(sp); }); }
      var door = S.layer({ flat: true, html: K.P(hole, S.pageBg) });
      return {
        update: function (p) {
          var v = (p - A0) / ST, n = K.clamp(Math.floor(v), 0, N - 1), q = p < A0 ? 0 : Math.min(N - 1, n + K.io(K.seg(v - n, 0.7, 1))), dd, o, cur = Math.round(q);
          for (i = 0; i < N; i++) {
            dd = i - q;
            if (dd >= 1 || dd <= -1) { rooms[i].t(0, 0, 1, 0); marks[i].t(0, 0, 1, 0); continue; }
            rooms[i].t(dd * W * dir, 0, 1, 1);
            o = 1 - Math.abs(dd); marks[i].zoom(0.84 + 0.16 * o, 200, 200, ax + dd * 60 * dir, ac, K.io(o));
          }
          S.bg(cols[cur]);
          if (index && cur !== on) { if (on >= 0) items[on].removeAttribute("data-on"); on = cur; items[on].setAttribute("data-on", ""); }
          S.count(S.num(cur + 1) + " / " + S.num(N));
          door.zoom(K.lerp(1, 9, K.inn(K.seg(p, 0.925, 0.995))), ax, ac, ax, ac, K.seg(p, 0.9, 0.93));
          S.veil(K.seg(p, 0.975, 1), S.pageBg);
          S.tone(p > 0.955 && !S.pageDark ? "light" : "dark");
        }
      };
    }
  });
})();
