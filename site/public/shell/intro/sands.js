/* islam.museum intro "sands": one grain leaves the hourglass and falls through fifteen Hijri centuries to the present.
   Story: the hourglass turns, a grain falls, each century passes with something it left behind, the grain lands on today. */
(function () {
  var MI = window.MuseumIntro; if (!MI) return;
  var K = MI.kit, C = K.C, f = K.f, N = 15, SP = 350, Y0 = 1180, GYS = 470;
  var BG = [[0, "#07141f"], [0.2, "#0f2f44"], [0.4, "#1b4958"], [0.58, "#3d5a5c"], [0.72, "#8a6a4a"], [0.86, "#c9a66f"], [1, "#e6d5b8"]];
  var BG2 = [[0, "#0a2533"], [0.2, "#143f58"], [0.4, "#215868"], [0.58, "#4f6a64"], [0.72, "#a07a52"], [0.86, "#d8b880"], [1, "#efe0c0"]];
  var INK = [[0, "#f9f8f6"], [0.64, "#f9f8f6"], [0.76, "#182629"], [1, "#182629"]];
  var EMB = ["living", "words", "made", "ideas", "place", "objects", "people", "words", "made", "place", "objects", "ideas", "living", "people", "today"];
  MI.register("sands", {
    caps: [{ i: 0, from: 0, to: 0.085, at: "low" }, { i: 1, from: 0.885, to: 0.965, at: "top" }],
    build: function (S) {
      var W = S.W, cx = W / 2, yEnd = Y0 + (N - 1) * SP, cam1 = yEnd - GYS, ms = Math.min(1, W / 780), LW = Math.min(W, 900), i, r = K.rng(1501), dust = "";
      for (i = 0; i < 90; i++) dust += K.Ci(r() * W, r() * 1400, 1 + r() * 2.6, "#e3c27a", 'opacity="' + f(0.15 + r() * 0.4) + '"');
      var dA = S.layer({ h: 1400, html: dust }), dB = S.layer({ h: 1400, html: dust });
      var spine = S.layer({ flat: true, w: 60, h: yEnd + 400, html: K.Ln(30, 560, 30, yEnd + 300, "#e3c27a", 3, 'opacity=".55"') });
      var glass = S.layer({ w: 500, h: 500, html: K.Ci(250, 250, 236, "#e3c27a", 'opacity=".07"') + K.G(K.emblem("time", "#f9f8f6", "#e3c27a"), "translate(250 250) scale(4)") });
      var marks = [];
      for (i = 0; i < N; i++) {
        var side = i % 2 ? 1 : -1, m = LW / 2, base = K.WING[EMB[i]], html;
        html = K.Ln(m, 150, m + side * 96 * ms, 150, "#e3c27a", 3) + K.P(K.khatim(m, 150, 15, 0), "#e3c27a") +
          K.Ci(m + side * 186 * ms, 150, 84 * ms, K.mix(base, "#0a0f12", 0.25), K.St("#e3c27a", 3.5)) + K.G(K.emblem(EMB[i], "#f9f8f6", "#e3c27a"), K.at(m + side * 186 * ms, 150, 1.02 * ms)) +
          '<text x="' + f(m - side * 170 * ms) + '" y="' + f(150 + 68 * ms) + '" text-anchor="middle" font-size="' + f(188 * ms) + '" font-weight="700" fill="currentColor" opacity=".92">' + S.num(i + 1) + "</text>";
        marks.push(S.layer({ w: LW, h: 300, html: html }));
      }
      var dune = S.layer({ h: 900, html: K.P(K.ridge(W, 330, 46, 77, 900), "#d8bd8a") + K.P(K.ridge(W, 380, 60, 91, 900), "#c9a66f") + K.P("M" + f(cx - 120) + " 392Q" + f(cx) + " 250 " + f(cx + 120) + " 392Z", "#e3c27a") });
      var grain = S.layer({ w: 160, h: 160, html: '<defs><radialGradient id="mi-sands-g"><stop offset="0" stop-color="#fff6dc"/><stop offset=".3" stop-color="#ffd98a" stop-opacity=".85"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient></defs>' + K.Ci(80, 80, 78, "url(#mi-sands-g)") + K.Ci(80, 80, 8, "#fff6dc") });
      var rise = S.layer({ h: 2600, html: K.P(K.ridge(W, 150, 60, 177, 2600), S.pageBg) + K.P(K.ridge(W, 118, 70, 191, 400), S.pageBg, 'opacity=".45"') });
      var inkNow = "";
      return {
        update: function (p) {
          var cam = cam1 * K.seg(p, 0.07, 0.88), y, k, c = K.ramp(INK, p), dy;
          S.bg("linear-gradient(" + K.ramp(BG, p) + "," + K.ramp(BG2, p) + ")");
          dy = (cam * 1.45) % 1400; dA.t(0, -dy, 1, 1); dB.t(0, 1400 - dy, 1, 1);
          spine.t(cx - 30, -cam, 1, K.seg(p, 0.05, 0.1));
          y = 110 - cam; if (y < -520) glass.t(0, 0, 1, 0); else glass.t(cx - 250, y, 1, 1);
          for (i = 0; i < N; i++) {
            y = Y0 + i * SP - cam - 150;
            if (y > 1040 || y < -340) { marks[i].t(0, 0, 1, 0); continue; }
            if (c !== inkNow || !marks[i].inked) { marks[i].inked = true; marks[i].el.style.color = c; }
            marks[i].t(cx - LW / 2, y, 1, (K.seg(y, 1040, 820) * 0.55 + 0.45 * K.seg(y, 700, 430)) * (i < N - 1 ? 1 - K.seg(p, 0.86, 0.895) : 1));
          }
          inkNow = c;
          y = yEnd + 90 - cam; if (y > 1040) dune.t(0, 0, 1, 0); else dune.t(0, y, 1, 1);
          grain.t(cx - 80, K.lerp(360, GYS, K.io(K.seg(p, 0.01, 0.075))) + 300 * K.io(K.seg(p, 0.88, 0.925)) - 80, 1, 1 - K.seg(p, 0.93, 0.95));
          rise.t(0, K.lerp(1010, -260, K.io(K.seg(p, 0.925, 0.985))), 1, 1);
          k = K.clamp(Math.round((cam + GYS - Y0) / SP) + 1, 1, N);
          S.count(p > 0.07 ? S.num(k) + " / " + S.num(N) : "");
          S.tone(p > 0.955 ? (S.pageDark ? "dark" : "light") : p > 0.68 ? "light" : "dark");
        }
      };
    }
  });
})();
