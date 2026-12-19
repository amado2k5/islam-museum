/* islam.museum intro "qanat": how a qanat brings water, as a cut through the ground. The view travels with the water.
   Story: snow on a mountain; meltwater sinks into the rock; a gently sloping tunnel carries it under a line of shafts;
   it comes out at a village, into a channel and a cistern, and the gardens and fields turn green.
   The water is the character: a bright thread. Nobody is drawn; the windlasses stand at the shaft heads on their own. */
(function () {
  var MI = window.MuseumIntro; if (!MI) return;
  var K = MI.kit, f = K.f, P = K.P, R = K.R, Ci = K.Ci, Ln = K.Ln, G = K.G;
  var XS = 800, XM = 1500, GAP = 440, XO = XM + 9 * GAP, SO = 1498, TW = 900, NT = 8, DARK = "#463222", WOOD = "#3a2a1c", AQ = "#3fb9c8", LIT = "#ffd98a", EDGE = K.St("#8c6d3b", 2.5);
  var SEEP = [[800, 462], [880, 560], [930, 700], [1040, 790], [1090, 930], [1210, 1010], [1270, 1150], [1390, 1230], [1500, 1320]];
  // The ground's surface (with a bank where the tunnel comes out), the tunnel's floor, and the water's own line:
  // down a crack in the rock, along the tunnel, out into the channel.
  function surf(x) { return x < XM ? 700 - 0.34 * (XM - x) : x < XO ? 700 + (SO - 770) * (x - XM) / (XO - XM) : SO; }
  function tun(x) { return 1320 + (SO - 1320) * (x - XM) / (XO - XM); }
  function wy(x) { var i = 1; if (x >= XO) return SO + 4; if (x >= XM) return tun(x); while (i < SEEP.length - 1 && SEEP[i][0] < x) i++; return K.lerp(SEEP[i - 1][1], SEEP[i][1], K.c01((x - SEEP[i - 1][0]) / (SEEP[i][0] - SEEP[i - 1][0]))); }
  function line(x0, x1, fn, step) { var s = "", x; for (x = x0; x < x1; x += step) s += "L" + f(x) + " " + f(fn(x)); return s + "L" + f(x1) + " " + f(fn(x1)); }
  function ell(x, y, rx, ry, fill, extra) { return '<ellipse cx="' + f(x) + '" cy="' + f(y) + '" rx="' + f(rx) + '" ry="' + f(ry) + '" fill="' + fill + '"' + (extra ? " " + extra : "") + "/>"; }
  var seep = "M" + SEEP.map(function (q) { return q[0] + " " + q[1]; }).join("L");
  // One strip of the ground, cut open: the layers of earth, pebbles, and whatever of the tunnel, the shafts and the lamps falls in it.
  function tile(i, top, bot, r) {
    var x0 = i * TW - 2, x1 = x0 + TW + 4, s, k, x, y, a, b;
    function band(dy, col, k) { return P("M" + x0 + " " + bot + line(x0, x1, function (x) { return surf(x) + dy + (dy ? 16 * Math.sin(x / 170 + k) : 0); }, 30) + "L" + x1 + " " + bot + "Z", col); }
    s = band(0, "#c9a66f", 0) + band(64, "#b98f5e", 1) + band(250, "#a67c50", 3) + band(520, "#8f6a46", 5) + band(840, "#7a5a3e", 7);
    for (k = 0; k < 36; k++) { x = x0 + r() * TW; y = surf(x) + 30 + r() * 900; if (y < bot - 10 && Math.abs(y - wy(x)) > 70) s += ell(x, y, 5 + r() * 12, 3 + r() * 6, k % 3 ? "#000000" : "#ffffff", 'opacity=".12"'); }
    for (k = 0; k < 7; k++) { x = x0 + r() * TW; y = surf(x); s += P("M" + f(x) + " " + f(y) + "l-5 -12M" + f(x) + " " + f(y) + "l1 -15M" + f(x) + " " + f(y) + "l6 -11", "none", K.St("#7a8250", 2)); }
    if (i === 0) s += P("M240 " + f(surf(240)) + line(240, XS, function (x) { return surf(x) - 2; }, 80), "none", K.St(AQ, 6)) + P("M240 " + f(surf(240)) + line(240, XS, function (x) { return surf(x) - 2; }, 80), "none", K.St("#e6feff", 2));
    if (i === 1) { // the water-bearing layer under the mountain's foot, and the crack that leads down to it
      s += ell(1250, 1345, 520, 105, "#4f97a4", 'opacity=".38"');
      for (k = 0; k < 40; k++) s += Ci(800 + r() * 900, 1280 + r() * 130, 2 + r() * 3, "#bfeef2", 'opacity=".5"');
      s += P(seep, "none", K.St("#5a422c", 10, ' opacity=".5"'));
    }
    a = Math.max(x0, XM - 24); b = Math.min(x1, XO + 30);
    if (a < b) s += P("M" + a + " " + f(tun(a) + 9) + line(a, b, function (x) { return tun(x) - 46 - 4 * Math.sin(x / 37); }, 20) + "L" + b + " " + f(tun(b) + 9) + "Z", DARK);
    for (k = 0; k < 9; k++) {
      x = XM + k * GAP; if (x < x0 || x >= x1) continue;
      y = surf(x); b = Math.min(y + 80 + (k * 97) % 240, tun(x) - 60);
      s += R(x - 16, y - 6, 32, tun(x) - y - 30, DARK) + P("M" + (x - 82) + " " + f(surf(x - 82)) + "Q" + (x - 44) + " " + f(y - 42) + " " + (x - 16) + " " + f(y - 5) + "V" + f(y + 16) + "L" + (x - 82) + " " + f(surf(x - 82) + 12) + "ZM" + (x + 82) + " " + f(surf(x + 82)) + "Q" + (x + 44) + " " + f(y - 30) + " " + (x + 16) + " " + f(y - 5) + "V" + f(y + 16) + "L" + (x + 82) + " " + f(surf(x + 82) + 12) + "Z", "#dfc594") +
        Ln(x - 25, y - 8, x - 25, y - 74, WOOD, 5) + Ln(x + 25, y - 6, x + 25, y - 74, WOOD, 5) + Ln(x - 32, y - 70, x + 32, y - 70, WOOD, 8) + Ln(x, y - 68, x, b, "#e6d5b8", 1.6) + R(x - 9, b, 18, 17, "#8a5a36", K.St(WOOD, 1.5));
    }
    for (x = XM + 660; x < XO; x += 880) if (x >= x0 && x < x1) s += Ci(x, tun(x) - 34, 20, LIT, 'opacity=".3"') + P("M" + (x - 9) + " " + f(tun(x) - 26) + "h18l-4 7h-10Z", "#b27b42") + P("M" + x + " " + f(tun(x) - 42) + "q5 8 0 15q-5 -7 0 -15Z", LIT);
    if (i > 3 && i < 7) for (k = 0; k < 2; k++) { x = x0 + 150 + k * 420 + r() * 80; if (Math.abs((x - XM) % GAP - GAP / 2) < 110 && x < XO - 60) s += K.palm(x, surf(x) + 4, 130 + r() * 50, r() - 0.5, "#2f4a34"); }
    return G(s, "translate(" + -i * TW + " " + -top + ")");
  }
  // The water lying in one strip of the tunnel.
  function water(i, top) {
    var a = Math.max(i * TW - 2, XM - 14), b = Math.min((i + 1) * TW + 2, XO + 40), d = line(a, b, function (x) { return tun(x) - 13 - 2 * Math.sin(x / 23); }, 16);
    return G((i === 1 ? P(seep, "none", K.St(AQ, 9)) + P(seep, "none", K.St("#e6feff", 3)) : "") + P("M" + a + " " + f(tun(a) + 9) + d + "L" + b + " " + f(tun(b) + 9) + "Z", AQ) + P("M" + d.slice(1), "none", K.St("#e6feff", 3)), "translate(" + -i * TW + " " + -top + ")");
  }
  // What grows at the village, drawn round the tunnel's mouth at (0, 0): dry and dusty, or (wet) watered and green.
  function veg(w) {
    var c1 = w ? "#9cba62" : "#dcc79c", c2 = w ? "#6f9a4c" : "#cdb486", c3 = w ? "#3d7a5a" : "#a59c70", s, x, i;
    s = G(P(K.ridge(1760, 110, 44, 21, 304), c1) + P(K.ridge(1760, 168, 30, 22, 304), c2) + P(K.ridge(1760, 214, 24, 23, 304), c1) + P(K.ridge(1760, 262, 16, 24, 304), c2), "translate(60 -302)");
    s += R(34, -2, 444, 10, w ? AQ : "#bda57e") + R(702, -2, 1100, 9, w ? AQ : "#bda57e") + R(490, 0, 200, 142, "#7d6a52") + (w ? R(490, 40, 200, 102, "#2f9aa8") + R(490, 40, 200, 5, "#c8f6f8") : "");
    for (i = 0; i < 6; i++) { x = 778 + i * 58;
      s += i % 3 === 1 ? K.cypress(x, 0, 150, w ? "#1c4e40" : "#8d8a66") : Ln(x, 0, x, -52, WOOD, 6) + Ci(x, -70, 30, c3) + Ci(x - 19, -54, 21, c3) + Ci(x + 20, -56, 21, c3) + (w ? Ci(x - 12, -62, 4, "#e9a36b") + Ci(x + 14, -74, 4, "#e9a36b") + Ci(x + 4, -50, 4, "#e9a36b") : ""); }
    for (x = 1290; x < 1800; x += 24) s += w ? P("M" + x + " 0q-7 -14 -11 -17M" + x + " 0q7 -14 11 -17M" + x + " 0v-23", "none", K.St("#4f8a3a", 3)) : P("M" + (x - 9) + " 0q9 -8 18 0Z", "#b9986a");
    if (w) for (x = 50; x < 470; x += 34) s += P("M" + x + " -2l-5 -11M" + x + " -2l1 -14M" + x + " -2l6 -10", "none", K.St("#4f8a3a", 2.5));
    return G(s, "translate(120 430)");
  }
  // What is built there: the tunnel's mouth, houses of mud brick, the cistern under its dome, the garden wall.
  function village() {
    function house(x, w, h, dome) { return R(x, -h, w, h, "#dcc7a0", EDGE) + (dome ? P(K.dome(x + w / 2, -h, w * 0.62, w * 0.34, "round"), "#e6d5b8", EDGE) : R(x - 4, -h - 8, w + 8, 8, "#cdb48a", EDGE)) + P(K.arch(x + w * 0.3, 0, 18, 38, "pointed"), "#6b4a32") + R(x + w * 0.62, -h * 0.66, 14, 18, "#6b4a32"); }
    function vent(x, h) { return R(x, -h, 32, h, "#d3bc92", EDGE) + P("M" + (x + 8) + " " + (10 - h) + "v26M" + (x + 16) + " " + (10 - h) + "v26M" + (x + 24) + " " + (10 - h) + "v26", "none", K.St("#6b4a32", 3)) + R(x - 4, -h - 7, 40, 7, "#cdb48a", EDGE); }
    return G(K.palm(74, 0, 170, -0.3, "#2f4a34") + K.palm(726, 0, 180, 0.3, "#2f4a34") + P(K.arch(12, 9, 72, 76, "pointed"), "#d9c7a3", EDGE) + P(K.arch(12, 9, 44, 56, "pointed"), DARK) +
      house(128, 108, 96, 1) + vent(250, 170) + house(240, 92, 72) + house(336, 120, 108, 1) + house(1120, 104, 86) + house(1212, 84, 66, 1) +
      vent(452, 150) + vent(696, 150) + P("M478 0V154H702V0H690V142H490V0Z", "#cdb892", EDGE) + P(K.dome(590, 0, 236, 128, "round"), "#e6d5b8", EDGE) + P(K.arch(590, 0, 30, 54, "pointed"), "#6b4a32") + R(581, -138, 18, 12, "#cdb48a", EDGE) +
      R(752, -26, 346, 26, "#e3d2ac", EDGE) + P(K.arch(1070, 0, 20, 36, "pointed"), "#6b4a32"), "translate(120 430)");
  }
  MI.register("qanat", {
    cue: "side",
    caps: [{ i: 0, from: 0, to: 0.07, at: "low", cls: "mi-scrim" }, { i: 1, from: 0.1, to: 0.22, at: "top", cls: "mi-small mi-scrim" }, { i: 2, from: 0.29, to: 0.45, at: "top", cls: "mi-small mi-scrim" },
      { i: 3, from: 0.52, to: 0.68, at: "top", cls: "mi-small mi-scrim" }, { i: 4, from: 0.8, to: 0.925, at: "top", cls: "mi-small mi-scrim" }, { i: 5, from: 0.945, to: 1, at: "mid" }],
    build: function (S) {
      var W = S.W, pt = S.portrait, ax = W * (pt ? 0.5 : 0.42), ms = pt ? 0.6 : 0.85, FIN = pt ? 700 : 640, r = K.rng(1177), i, s, tiles = [], wat = [], wNow = -1;
      if (S.rtl) S.el.style.transform = "scaleX(-1)";
      S.bg("linear-gradient(#79b6d8,#e0f0ee 72%)");
      for (s = "", i = 0; i < 7; i++) s += K.cloud((i + r() * 0.5) * (W + 700) / 7, 120 + r() * 240, 170 + r() * 150, "#ffffff", 'opacity=".85"');
      var sky = S.layer({ w: W + 700, h: 420, html: s });
      // the mountain behind: rock, snow, and the melt running down
      var peak = S.layer({ w: 1300, h: 800, html: P("M0 800L160 560L300 600L470 300L560 360L700 60L820 250L900 200L1080 520L1160 480L1300 800Z", "#8f8ca8") + P("M700 60L820 250L900 200L1080 520L1160 480L1300 800H780L690 420Z", "#000000", 'opacity=".14"') +
        P("M700 60L613 246L650 228L672 290L706 242L742 300L772 240L800 268L820 250ZM470 300L424 382L452 368L474 412L500 372L522 384L516 330ZM900 200L872 232L900 262L928 252L950 290Z", "#f6f8fc") +
        P("M690 292C676 420 724 540 650 800M756 302C790 430 756 570 826 800M474 412C460 520 500 640 470 800", "none", K.St("#c8eef4", 3, ' opacity=".85"')) });
      var hills = S.layer({ w: W + 1000, h: 300, html: P(K.ridge(W + 1000, 90, 44, 51, 300), "#aab6c4") + P(K.ridge(W + 1000, 150, 36, 52, 300), "#b9b8a6") });
      for (i = 0; i < NT; i++) { s = surf(i * TW) - 10; tiles.push({ x: i * TW, y: s, L: S.layer({ w: TW, h: wy(Math.min((i + 2) * TW, NT * TW)) + 540 - s, html: tile(i, s, wy(Math.min((i + 2) * TW, NT * TW)) + 540, r) }) }); }
      var dry = S.layer({ w: 1920, h: 580, html: veg(0) });
      // Everything the water has reached is drawn inside one box that is clipped at the head of the water.
      var wet = S.box("", ""); wet.style.cssText = "position:absolute;left:0;top:0;height:100%;overflow:hidden;pointer-events:none;-webkit-mask-image:linear-gradient(90deg,#000 calc(100% - 70px),transparent);mask-image:linear-gradient(90deg,#000 calc(100% - 70px),transparent)";
      var green = S.layer({ into: wet, w: 1920, h: 580, html: veg(1) });
      for (i = 1; i < 7; i++) { s = wy(i * TW) - 30; wat.push({ x: i * TW, y: s, L: S.layer({ into: wet, w: TW, h: wy((i + 1) * TW) - s + 30, html: water(i, s) }) }); }
      var town = S.layer({ w: 1920, h: 580, html: village() });
      var drop = S.layer({ w: 120, h: 120, html: '<defs><radialGradient id="mi-qanat-d"><stop offset="0" stop-color="#ffffff"/><stop offset=".25" stop-color="#bff6fa" stop-opacity=".9"/><stop offset="1" stop-color="#7fe3ea" stop-opacity="0"/></radialGradient></defs>' + Ci(60, 60, 58, "url(#mi-qanat-d)") });
      var all = tiles.concat(wat, [dry, green, town].map(function (L) { return { x: XO - 120, y: SO - 430, L: L }; }));
      return {
        update: function (p) {
          var hx = K.lerp(XS, XM, K.seg(p, 0.06, 0.2)) + (XO - XM) * K.seg(p, 0.2, 0.8) + 2100 * K.seg(p, 0.8, 0.92), cx = Math.min(hx, XO) + FIN * K.io(K.seg(p, 0.8, 0.92)), cy = wy(cx),
            ay = K.lerp(K.lerp(540, 600, K.io(K.seg(p, 0.06, 0.2))), 720, K.io(K.seg(p, 0.74, 0.9))), dx = ax - cx, dy = ay - cy, v;
          sky.t(-(cx - XS) * 0.1, -(cy - 462) * 0.1, 1, 1);
          v = W * (pt ? 0.3 : 0.36) - 700 * ms - (cx - XS) * 0.3; if (v < -1300 * ms) peak.t(0, 0, 1, 0); else peak.t(v, 660 - 800 * ms - (cy - 462) * 0.3, ms, 1);
          hills.t(-(cx - XS) * 0.15, dy + surf(cx + W - ax) - 190, 1, 1);
          for (i = 0; i < all.length; i++) { v = all[i].x + dx; if (v > W || v + all[i].L.w < 0) all[i].L.t(0, 0, 1, 0); else all[i].L.t(v, all[i].y + dy, 1, 1); }
          v = Math.round(K.clamp(ax + hx - cx, 0, W + 80) * S.u) + 30; if (v !== wNow) { wNow = v; wet.style.width = v + "px"; }
          drop.t(ax + hx - cx - 60, ay + wy(hx) - cy - 60, 1, K.seg(p, 0.045, 0.065) * (1 - K.seg(p, 0.86, 0.9)));
          S.veil(K.seg(p, 0.93, 0.99), S.pageBg);
          S.tone(p > 0.955 ? (S.pageDark ? "dark" : "light") : p > 0.075 && p < 0.49 ? "dark" : "light");
        }
      };
    }
  });
})();
