/* islam.museum intro "market": a walk down a covered market street toward the bright doorway at its far end.
   Story: the dim arcade, stalls on both sides (spices, carpets, pots and brass, cloth, lamps), shafts of light from the
   roof with dust in them, then the doorway, which becomes the page. Nobody is drawn: only the goods set out for the day. */
(function () {
  var MI = window.MuseumIntro; if (!MI) return;
  var K = MI.kit, f = K.f, P = K.P, R = K.R, Ci = K.Ci, Ln = K.Ln, St = K.St, N = 7, AY = 540, FY = 900, AH = 660, LIGHT = "#fff3d2", GOLD = "#c5a059", GLOW = "#ffd98a", WOOD = "#4a3324";
  var CLOTH = ["#8c2f2a", "#12506b", "#c5a059", "#2f6b4f", "#7b3f6a", "#b5633f"];
  function rep(n, fn) { var s = "", i; for (i = 0; i < n; i++) s += fn(i); return s; }
  function sack(x, y, c) { return P("M" + (x - 30) + " " + y + "q-8 -34 4 -58h52q12 24 4 58Z", "#c9a877") + P("M" + (x - 26) + " " + (y - 58) + "L" + x + " " + (y - 112) + "L" + (x + 26) + " " + (y - 58) + "q-26 12 -52 0Z", c); }
  function jar(x, y, k, c) { return P("M-12 0C-36 -22 -28 -58 -9 -66L-13 -84H13L9 -66C28 -58 36 -22 12 0Z", c, 'transform="translate(' + x + " " + y + ") scale(" + k + ')"'); }
  function tray(x, y) { return Ci(x, y, 46, "#d9a84a", St("#a37c2c", 3)) + Ci(x, y, 30, "none", St("#a37c2c", 2)) + P(K.khatim(x, y, 14, 0), "#a37c2c"); }
  function roll(x, h, c) { return R(x - 17, -h, 34, h, c, 'rx="9"') + P("M" + (x - 17) + " " + f(-h * 0.7) + "h34m-34 " + f(h * 0.4) + "h34", "none", St("#f1e6cf", 4, ' opacity=".7"')); }
  // Five kinds of stall, drawn for the right-hand side from its inner edge outward; the floor is y = 0.
  var STALL = [
    function () { return R(14, -78, 240, 78, WOOD) + sack(64, -78, "#8a5a2b") + sack(128, -78, "#d9d2b0") + sack(192, -78, "#6b2a3a") + sack(40, 0, "#e0a526") + sack(100, 0, "#b5412f") + sack(160, 0, "#7a8a3a") + sack(220, 0, "#d9772b"); },
    function () {
      return R(24, -420, 176, 280, "#8c2f2a") + R(36, -408, 152, 256, "none", St("#e3c27a", 4)) + P(K.khatim(112, -280, 46, 0), "#12506b", St("#e3c27a", 3)) + P(K.khatim(112, -280, 20, Math.PI / 8), "#e3c27a") +
        roll(226, 300, "#12506b") + roll(254, 236, "#2f6b4f") + rep(4, function (j) { return R(30 + j * 7, -24 * (j + 1), 150 - j * 14, 22, CLOTH[(j + 2) % 6], 'rx="5"'); });
    },
    function () {
      return Ln(10, -150, 250, -150, WOOD, 9) + Ln(10, -280, 250, -280, WOOD, 9) + jar(50, -155, 1, "#2a8a90") + jar(112, -155, 0.8, "#e9dcc0") + jar(170, -155, 1.1, "#b5633f") + jar(226, -155, 0.8, "#2f5f9a") + tray(74, -356) + tray(182, -350) +
        rep(3, function (j) { return P("M" + (36 + j * 66) + " -312h52q-4 26 -26 26t-26 -26Z", ["#2f5f9a", "#b5633f", "#2a8a90"][j]); }) + jar(60, 0, 1.7, "#b5633f") + jar(150, 0, 1.4, "#2a8a90") + jar(224, 0, 1.2, "#e9dcc0");
    },
    function () {
      return Ln(0, -420, 256, -420, WOOD, 7) + rep(5, function (j) { return P("M" + (10 + j * 48) + " -420h44v" + (224 + j % 3 * 30) + "q-22 20 -44 0Z", CLOTH[(j * 5 + 1) % 6]); }) + R(8, -84, 246, 84, WOOD) +
        rep(4, function (j) { return R(24 + j * 12, -108 - j * 24, 200 - j * 30, 22, CLOTH[(j + 3) % 6], 'rx="11"'); });
    },
    function () {
      return Ln(0, -430, 256, -430, WOOD, 7) + K.lamp(46, -430, -320, 1, GOLD, GLOW) + K.lamp(112, -430, -230, 1.35, GOLD, GLOW) + K.lamp(180, -430, -330, 0.9, GOLD, GLOW) + K.lamp(228, -430, -240, 1.1, GOLD, GLOW) +
        R(20, -70, 220, 70, WOOD) + K.lamp(76, -128, -100, 1, GOLD, GLOW) + K.lamp(176, -128, -100, 1, GOLD, GLOW);
    }
  ];
  MI.register("market", {
    caps: [{ i: 0, from: 0, to: 0.07, at: "top", cls: "mi-scrim" }, { i: 1, from: 0.16, to: 0.34, at: "top", cls: "mi-small mi-scrim" }, { i: 2, from: 0.44, to: 0.6, at: "top", cls: "mi-small mi-scrim" },
      { i: 3, from: 0.72, to: 0.88, at: "top", cls: "mi-small mi-scrim" }, { i: 4, from: 0.95, to: 1, at: "mid" }],
    build: function (S) {
      var W = S.W, cx = W / 2, aw = S.portrait ? W * 0.78 : Math.min(W * 0.58, 1000), a = aw / 2, OX = W, OY = 1000, X = OX + cx, top = OY + FY - AH, rise = Math.min(AH * 0.6, aw * 0.84),
        k = K.clamp(a / 310, 0.78, 1.12), e0 = a * (S.portrait ? 0.3 : 0.4), L = [], i;
      S.bg(LIGHT);
      var far = S.layer({ flat: true, html: '<defs><radialGradient id="mi-market-g"><stop offset="0" stop-color="#fffaf0"/><stop offset=".55" stop-color="#ffe9b0" stop-opacity=".7"/><stop offset="1" stop-color="#ffe9b0" stop-opacity="0"/></radialGradient></defs>' +
        R(-W, -1000, 3 * W, 3000, "#dcbf90") + R(-W, FY, 3 * W, 1200, "#c9a878") + Ci(cx, FY - AH * 0.4, AH * 0.72, "url(#mi-market-g)") + P(K.arch(cx, FY, aw * 0.5, AH * 0.72, "pointed"), LIGHT, St(GOLD, 6)) + P(K.khatim(cx, FY - AH * 0.82, 26, 0), GOLD) +
        K.lamp(cx - aw * 0.38, FY - AH, FY - AH * 0.56, 1.2, GOLD, GLOW) + K.lamp(cx + aw * 0.38, FY - AH, FY - AH * 0.56, 1.2, GOLD, GLOW) +
        P("M" + f(cx - aw * 0.25) + " " + FY + "L" + f(cx - aw * 0.7) + " " + (FY + 500) + "H" + f(cx + aw * 0.7) + "L" + f(cx + aw * 0.25) + " " + FY + "Z", LIGHT, 'opacity=".5"') });
      // One bay of the street: the cross arch with its striped stones, the floor in front, and a lamp or an awning slung across.
      function wall(n) {
        var t = n / (N - 1), col = K.mix("#5e4130", "#cba274", t), dark = K.mix(col, "#1c120c", 0.42), hole = K.arch(X, OY + FY, aw, AH, "pointed"), y = top + rise * 0.42, b = a * 0.7, s;
        s = P(hole + K.arch(X, OY + AY + (FY - AY) * 0.92, aw * 0.92, AH * 0.92, "pointed"), dark, 'fill-rule="evenodd"') + P("M0 0H" + f(3 * W) + "V3000H0Z" + hole, col, 'fill-rule="evenodd"') +
          R(0, OY + FY, 3 * W, 2000, K.mix("#473326", "#b9966c", t)) + P("M0 " + (OY + FY) + "H" + f(3 * W), "none", St(dark, 5)) + P(hole.slice(0, -1), "none", St("#8e4c38", 16)) +
          P(hole.slice(0, -1), "none", 'stroke="#ecd9b0" stroke-width="16" stroke-dasharray="30 30"');
        if (n % 2) s += P("M" + f(X - b) + " " + f(y) + "Q" + f(X) + " " + f(y + 80) + " " + f(X + b) + " " + f(y) + "v22Q" + f(X) + " " + f(y + 112) + " " + f(X - b) + " " + f(y + 22) + "Z", CLOTH[n % 6], 'opacity=".92"');
        else s += K.lamp(X, top, top + 190, 1.5, GOLD, GLOW);
        if (!S.portrait) [-1, 1].forEach(function (sg) { var nx = X + sg * (a + 220); s += P(K.arch(nx, OY + FY, 240, 460, "pointed"), dark) + K.lamp(nx, OY + FY - 460, OY + FY - 310, 1.1, GOLD, GLOW); });
        return s;
      }
      function stalls(n) {
        return [1, -1].map(function (sg) {
          return K.G(P("M-14 -476H268V-442H-14Z", CLOTH[(n + (sg > 0 ? 0 : 3)) % 6]) + P("M-6 -442H262", "none", 'stroke="' + CLOTH[(n + (sg > 0 ? 0 : 3)) % 6] + '" stroke-width="20" stroke-dasharray="0.1 23" stroke-linecap="round"') +
            STALL[(n * 2 + (sg > 0 ? 0 : 3)) % 5](), "translate(" + f(X + sg * e0) + " " + (OY + FY) + ") scale(" + f(sg * k) + " " + f(k) + ")");
        }).join("");
      }
      // A shaft of light from an opening in the roof, with dust turning in it.
      function shaft(n) {
        var r = K.rng(60 + n), t, s = '<defs><linearGradient id="mi-market-b' + n + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0c0" stop-opacity=".62"/><stop offset="1" stop-color="#fff0c0" stop-opacity=".12"/></linearGradient></defs>' +
          P("M-50 " + (40 - AH) + "h110L" + f(a * 0.9) + " 0H" + f(a * 0.25) + "Z", "url(#mi-market-b" + n + ")") + '<ellipse cx="' + f(a * 0.58) + '" cy="6" rx="' + f(a * 0.36) + '" ry="16" fill="#fff0c0" opacity=".4"/>';
        s += rep(18, function () { t = r(); return Ci(K.lerp(0, a * 0.55, t) + (r() - 0.5) * 90, K.lerp(60 - AH, -20, t), 2 + r() * 3, "#fff6d8", 'class="mi-tw"'); });
        return K.G(s, "translate(" + f(X) + " " + (OY + FY) + ") scale(" + (n % 4 === 1 ? 1 : -1) + " 1)");
      }
      function add(z, lo, hi, html) { L.push({ z: z, lo: lo, hi: hi, L: S.layer({ flat: true, w: 3 * W, h: 3000, html: html }) }); }
      for (i = N - 1; i >= 0; i--) {
        if (i < N - 1) { if (i % 2) add(i + 0.75, 1.7, 3, shaft(i)); add(i + 0.5, 2.4, 3.6, stalls(i)); }
        add(i, 1.8, 2.7, wall(i));
      }
      return {
        update: function (p) {
          var cam = K.lerp(-1, N - 0.62, K.seg(p, 0.04, 0.96)), j, o, d, s;
          for (j = 0; j < L.length; j++) {
            o = L[j]; d = o.z - cam; s = d > 0.05 ? 1 / d : 99;
            if (s > o.hi) o.L.t(0, 0, 1, 0); else o.L.zoom(s, X, OY + AY, cx, AY, 1 - K.seg(s, o.lo, o.hi));
          }
          far.zoom(1 / (N - 0.4 - cam), cx, AY, cx, AY, 1);
          S.veil(K.seg(p, 0.93, 0.985), S.pageBg);
          S.tone(p > 0.95 ? (S.pageDark ? "dark" : "light") : p > 0.76 ? "light" : "dark");
        }
      };
    }
  });
})();
