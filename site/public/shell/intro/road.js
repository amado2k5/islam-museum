/* islam.museum intro "road": a sideways journey east, from Córdoba to Java, with the day turning as the road goes on.
   Story: night in the west, a lantern on the road, eight cities each in its own light, a sea crossing by dhow, arrival. */
(function () {
  var MI = window.MuseumIntro; if (!MI) return;
  var K = MI.kit, C = K.C, f = K.f, CC = "currentColor", IV = "#efe3c8", CLAY = "#a5452f", TURQ = "#3fa7a3", GOLD = "#e3c27a", N = 8, GY = 770;
  var SKY_T = [[0, "#07141f"], [0.14, "#1d2550"], [0.3, "#6a5a8c"], [0.45, "#8fb4c9"], [0.6, "#bfd9d6"], [0.75, "#9fd0cf"], [0.9, "#f0b27a"], [1, "#e58c6c"]];
  var SKY_B = [[0, "#12304a"], [0.14, "#5a4a7a"], [0.3, "#f0a878"], [0.45, "#f6dcb0"], [0.6, "#f3ead2"], [0.75, "#e9f0df"], [0.9, "#f8d8a0"], [1, "#f3c08a"]];
  var BODY = [[0, "#1d4560"], [0.14, "#2a2f5a"], [0.3, "#3a2f55"], [0.45, "#5a4636"], [0.6, "#6b5338"], [0.75, "#274a55"], [0.9, "#4a2f3a"], [1, "#3a2433"]];
  var LAND = [[0, "#0a1a26"], [0.14, "#1a1c36"], [0.3, "#4a3a55"], [0.45, "#b08a5a"], [0.6, "#c9a66f"], [0.75, "#b79a68"], [0.9, "#9a6a4c"], [1, "#7a4c40"]];
  var HILL = [[0, "#10293a"], [0.14, "#33345c"], [0.3, "#9a7896"], [0.45, "#c9b79a"], [0.6, "#d9ccae"], [0.75, "#a9cdc4"], [0.9, "#d99a7a"], [1, "#b8788a"]];
  var FORE = [[0, "#040c12"], [0.3, "#1c1830"], [0.45, "#3a2c22"], [0.75, "#12303a"], [1, "#24141f"]];

  function arcade(x, by, s) { // Córdoba
    var m = K.minaret(x + 262 * s, by, 74 * s, 480 * s, "square", CC) + K.R(x - 250 * s, by - 330 * s, 440 * s, 36 * s, CC) + K.R(x - 250 * s, by - 296 * s, 440 * s, 296 * s, CC, 'opacity=".4"'), i, ax, r = 40 * s, d;
    for (i = 0; i < 5; i++) {
      ax = x - 250 * s + (i + 0.5) * 88 * s;
      d = "M" + f(ax - r) + " " + f(by - 196 * s) + "A" + f(r) + " " + f(r) + " 0 0 1 " + f(ax + r) + " " + f(by - 196 * s);
      m += K.P(d, "none", K.St(IV, f(13 * s))) + K.P(d, "none", 'stroke="' + CLAY + '" stroke-width="' + f(13 * s) + '" stroke-dasharray="' + f(9 * s) + " " + f(9 * s) + '"');
      d = "M" + f(ax - r * 0.86) + " " + f(by - 112 * s) + "A" + f(r) + " " + f(r) + " 0 1 1 " + f(ax + r * 0.86) + " " + f(by - 112 * s);
      m += K.P(d, "none", K.St(IV, f(13 * s))) + K.P(d, "none", 'stroke="' + CLAY + '" stroke-width="' + f(13 * s) + '" stroke-dasharray="' + f(9 * s) + " " + f(9 * s) + '"');
    }
    for (i = 0; i <= 5; i++) m += K.R(x - 250 * s + i * 88 * s - 5 * s, by - 112 * s, 10 * s, 112 * s, CC) + K.R(x - 250 * s + i * 88 * s - 7 * s, by - 300 * s, 14 * s, 106 * s, CC);
    return m;
  }
  function mudMosque(x, by, s) { // Timbuktu
    var m = K.R(x - 270 * s, by - 150 * s, 540 * s, 150 * s, CC), i, y, hw;
    for (i = 0; i < 9; i++) m += K.P("M" + f(x - 262 * s + i * 62 * s) + " " + f(by - 149 * s) + "l" + f(14 * s) + " " + f(-48 * s) + "l" + f(14 * s) + " " + f(48 * s) + "Z", CC);
    m += K.P("M" + f(x - 74 * s) + " " + f(by) + "L" + f(x - 34 * s) + " " + f(by - 430 * s) + "L" + f(x) + " " + f(by - 486 * s) + "L" + f(x + 34 * s) + " " + f(by - 430 * s) + "L" + f(x + 74 * s) + " " + f(by) + "Z", CC);
    m += K.P("M" + f(x - 232 * s) + " " + f(by) + "L" + f(x - 208 * s) + " " + f(by - 250 * s) + "L" + f(x - 190 * s) + " " + f(by - 282 * s) + "L" + f(x - 172 * s) + " " + f(by - 250 * s) + "L" + f(x - 148 * s) + " " + f(by) + "Z", CC);
    for (i = 0; i < 6; i++) { y = by - 150 * s - i * 50 * s; hw = (74 - 40 * (by - y) / (430 * s)) * s; m += K.Ln(x - hw - 20 * s, y, x - hw + 6 * s, y, IV, f(3.5 * s)) + K.Ln(x + hw - 6 * s, y, x + hw + 20 * s, y, IV, f(3.5 * s)); }
    return m + K.P(K.arch(x + 150 * s, by, 46 * s, 96 * s, "pointed"), GOLD, 'opacity=".85"');
  }
  function cairo(x, by, s) {
    var m = K.R(x - 280 * s, by - 170 * s, 560 * s, 170 * s, CC), i;
    for (i = 0; i < 20; i++) m += K.R(x - 280 * s + i * 28 * s, by - 184 * s, 16 * s, 15 * s, CC);
    m += K.R(x - 172 * s, by - 204 * s, 224 * s, 36 * s, CC) + K.P(K.dome(x - 60 * s, by - 204 * s, 220 * s, 206 * s, "point"), CC) + K.finial(x - 60 * s, by - 406 * s, 46 * s, CC);
    m += K.P("M" + f(x - 150 * s) + " " + f(by - 250 * s) + "l" + f(30 * s) + " " + f(-34 * s) + "l" + f(30 * s) + " " + f(34 * s) + "l" + f(30 * s) + " " + f(-34 * s) + "l" + f(30 * s) + " " + f(34 * s) + "l" + f(30 * s) + " " + f(-34 * s) + "l" + f(30 * s) + " " + f(34 * s), "none", K.St(GOLD, f(4 * s), ' opacity=".8"'));
    m += K.minaret(x + 176 * s, by, 46 * s, 570 * s, "mamluk", CC) + K.minaret(x - 236 * s, by, 38 * s, 450 * s, "mamluk", CC);
    m += K.P(K.arch(x + 60 * s, by, 74 * s, 136 * s, "pointed"), GOLD, 'opacity=".9"') + K.palm(x - 350 * s, by, 250 * s, 0.4, CC);
    return m;
  }
  function domes(x, by, s) { // Istanbul
    var m = K.R(x - 300 * s, by - 150 * s, 600 * s, 150 * s, CC) + K.R(x - 204 * s, by - 232 * s, 408 * s, 84 * s, CC), i;
    m += K.P(K.dome(x - 172 * s, by - 232 * s, 200 * s, 92 * s, "round"), CC) + K.P(K.dome(x + 172 * s, by - 232 * s, 200 * s, 92 * s, "round"), CC);
    m += K.R(x - 124 * s, by - 284 * s, 248 * s, 54 * s, CC) + K.P(K.dome(x, by - 284 * s, 264 * s, 152 * s, "round"), CC) + K.finial(x, by - 432 * s, 50 * s, CC);
    for (i = 0; i < 6; i++) m += K.P(K.dome(x - 260 * s + i * 104 * s, by - 150 * s, 84 * s, 42 * s, "round"), CC);
    for (i = -4; i <= 4; i++) m += K.P(K.arch(x + i * 26 * s, by - 240 * s, 12 * s, 32 * s, "round"), GOLD, 'opacity=".9"');
    m += K.minaret(x - 344 * s, by, 26 * s, 610 * s, "pencil", CC) + K.minaret(x + 344 * s, by, 26 * s, 610 * s, "pencil", CC) + K.minaret(x - 420 * s, by, 22 * s, 480 * s, "pencil", CC) + K.minaret(x + 420 * s, by, 22 * s, 480 * s, "pencil", CC);
    return m;
  }
  function spiral(x, by, s) { // Samarra
    var m = K.R(x - 310 * s, by - 96 * s, 620 * s, 96 * s, CC), i, y0;
    for (i = 0; i < 8; i++) m += K.R(x - 304 * s + i * 82 * s, by - 118 * s, 36 * s, 118 * s, CC);
    m += K.minaret(x, by, 300 * s, 500 * s, "spiral", CC);
    for (i = 0; i < 6; i++) { y0 = by - 450 * s * i / 6; m += K.Ln(x - 150 * s * (1 - i * 0.13), y0 - 6 * s, x + 150 * s * (1 - (i + 1) * 0.13), y0 - 70 * s, IV, f(3 * s), 'opacity=".55"'); }
    return m;
  }
  function registan(x, by, s) { // Samarkand
    var m = K.R(x - 300 * s, by - 210 * s, 600 * s, 210 * s, CC) + K.R(x - 134 * s, by - 430 * s, 268 * s, 430 * s, CC) + K.R(x - 134 * s, by - 430 * s, 268 * s, 26 * s, TURQ), i, j;
    m += K.P(K.arch(x, by, 176 * s, 336 * s, "pointed"), "#1d5f7a") + K.P(K.arch(x, by, 176 * s, 336 * s, "pointed"), "none", K.St(TURQ, f(6 * s))) + K.P(K.arch(x, by, 70 * s, 130 * s, "pointed"), GOLD, 'opacity=".9"');
    for (i = 0; i < 2; i++) for (j = 0; j < 2; j++) m += K.P(K.arch(x + (i ? 1 : -1) * 218 * s, by - 16 * s - j * 100 * s, 78 * s, 84 * s, "pointed"), TURQ, 'opacity=".75"');
    [-1, 1].forEach(function (g) { var mx = x + g * 334 * s; m += K.R(mx - 18 * s, by - 480 * s, 36 * s, 480 * s, CC) + K.P("M" + f(mx - 18 * s) + " " + f(by - 480 * s) + "l" + f(-10 * s) + " " + f(-26 * s) + "h" + f(56 * s) + "l" + f(-10 * s) + " " + f(26 * s) + "Z", CC) + K.R(mx - 18 * s, by - 380 * s, 36 * s, 16 * s, TURQ) + K.R(mx - 18 * s, by - 200 * s, 36 * s, 16 * s, TURQ); });
    m += K.R(x + 150 * s, by - 340 * s, 104 * s, 132 * s, CC) + K.P(K.dome(x + 202 * s, by - 340 * s, 150 * s, 150 * s, "onion"), TURQ);
    for (i = -2; i <= 2; i++) m += K.P("M" + f(x + 202 * s + i * 20 * s) + " " + f(by - 344 * s) + "Q" + f(x + 202 * s + i * 34 * s) + " " + f(by - 420 * s) + " " + f(x + 202 * s) + " " + f(by - 488 * s), "none", K.St("#1d5f7a", f(3 * s)));
    return m;
  }
  function tower(x, by, s) { // Delhi
    var m = K.P("M" + f(x - 56 * s) + " " + f(by) + "L" + f(x - 22 * s) + " " + f(by - 570 * s) + "H" + f(x + 22 * s) + "L" + f(x + 56 * s) + " " + f(by) + "Z", CC), i, h, hw;
    [0.3, 0.52, 0.72, 0.88].forEach(function (k) { h = 570 * s * k; hw = (56 - 34 * k) * s; m += K.R(x - hw - 9 * s, by - h, 2 * hw + 18 * s, 13 * s, IV); });
    for (i = -2; i <= 2; i++) m += K.Ln(x + i * 16 * s, by - 6 * s, x + i * 7 * s, by - 560 * s, IV, f(1.6 * s), 'opacity=".35"');
    m += K.P("M" + f(x - 340 * s) + " " + f(by) + "V" + f(by - 240 * s) + "H" + f(x - 110 * s) + "V" + f(by) + "Z" + K.arch(x - 225 * s, by, 90 * s, 190 * s, "ogee"), CC, 'fill-rule="evenodd"');
    m += K.P(K.arch(x - 225 * s, by, 90 * s, 190 * s, "ogee"), "none", K.St(IV, f(4 * s), ' opacity=".7"'));
    m += K.R(x + 130 * s, by - 26 * s, 190 * s, 26 * s, CC) + K.R(x + 140 * s, by - 150 * s, 170 * s, 16 * s, CC) + K.P(K.dome(x + 225 * s, by - 150 * s, 130 * s, 110 * s, "onion"), CC) + K.finial(x + 225 * s, by - 256 * s, 34 * s, CC);
    for (i = 0; i < 4; i++) m += K.R(x + 146 * s + i * 50 * s, by - 136 * s, 9 * s, 112 * s, CC);
    return m;
  }
  function tiered(x, by, s) { // Java
    var m = K.R(x - 236 * s, by - 40 * s, 472 * s, 40 * s, CC), i;
    for (i = 0; i < 5; i++) m += K.R(x - 204 * s + i * 100 * s, by - 152 * s, 14 * s, 114 * s, CC);
    m += K.P("M" + f(x - 276 * s) + " " + f(by - 150 * s) + "L" + f(x - 190 * s) + " " + f(by - 252 * s) + "H" + f(x + 190 * s) + "L" + f(x + 276 * s) + " " + f(by - 150 * s) + "Z", CC);
    m += K.R(x - 150 * s, by - 266 * s, 300 * s, 16 * s, CC, 'opacity=".7"') + K.P("M" + f(x - 186 * s) + " " + f(by - 264 * s) + "L" + f(x - 122 * s) + " " + f(by - 352 * s) + "H" + f(x + 122 * s) + "L" + f(x + 186 * s) + " " + f(by - 264 * s) + "Z", CC);
    m += K.R(x - 90 * s, by - 366 * s, 180 * s, 16 * s, CC, 'opacity=".7"') + K.P("M" + f(x - 116 * s) + " " + f(by - 364 * s) + "L" + f(x) + " " + f(by - 474 * s) + "L" + f(x + 116 * s) + " " + f(by - 364 * s) + "Z", CC) + K.finial(x, by - 470 * s, 40 * s, CC);
    m += K.P(K.arch(x, by - 40 * s, 60 * s, 100 * s, "round"), GOLD, 'opacity=".85"');
    return m + K.palm(x - 330 * s, by, 330 * s, 0.5, CC) + K.palm(x + 320 * s, by, 380 * s, -0.5, CC) + K.palm(x + 390 * s, by, 250 * s, 0.3, CC);
  }
  var DRAW = [arcade, mudMosque, cairo, domes, spiral, registan, tower, tiered];

  MI.register("road", {
    cue: "side",
    caps: [{ i: 0, from: 0, to: 0.085, at: "top", side: "start" }, { i: 1, from: 0.925, to: 1, at: "mid" }],
    build: function (S) {
      var W = S.W, ls = S.portrait ? 0.56 : W < 1300 ? 0.82 : 1, SP = 820 * ls, LW = 980 * ls, X0 = W * (S.portrait ? 0.5 : 0.62), xs = [], i;
      for (i = 0; i < N; i++) xs.push(X0 + (i < 7 ? i : 8) * SP);
      var cam1 = xs[N - 1] - W / 2, sea0 = xs[6] + SP * 0.5, sea1 = xs[7] - SP * 0.55, TX = W * 0.26;
      if (S.rtl) S.el.style.transform = "scaleX(-1)";
      var flip = S.rtl ? " scale(-1 1)" : "";
      var stars = S.layer({ html: K.stars(W, 560, Math.round(W / 11), 5) });
      var hills = S.layer({ w: W + cam1 * 0.2 + 200, html: K.P(K.ridge(W + cam1 * 0.2 + 200, 700, 70, 13, 1000, 90), CC) + K.P(K.ridge(W + cam1 * 0.2 + 200, 760, 40, 29, 1000, 90), CC, 'opacity=".6"') });
      var ground = S.layer({ html: K.R(0, GY, W, 1000 - GY, CC) + K.R(0, GY, W, 6, "#000", 'opacity=".12"') });
      var stations = [];
      for (i = 0; i < N; i++) stations.push(S.layer({ w: LW, html: DRAW[i](LW / 2, GY, ls) +
        K.P("M" + f(LW / 2 - SP / 2) + " " + (GY + 62) + "H" + f(LW / 2 + SP / 2), "none", 'stroke="' + GOLD + '" stroke-width="4" stroke-dasharray="14 20" opacity=".8"') + K.P(K.khatim(LW / 2, GY + 62, 20, 0), GOLD) +
        '<text transform="translate(' + f(LW / 2) + " " + (GY + 136) + ")" + flip + '" text-anchor="middle" font-size="' + f(S.portrait ? 34 : 38) + '" font-weight="600" fill="#f9f8f6" stroke="#0a1a26" stroke-width="6" stroke-linejoin="round" paint-order="stroke">' + (S.data.cities[i] || "").replace(/[<&]/g, "") + "</text>" }));
      var seaW = sea1 - sea0, waves = "", j;
      for (j = 0; j < 5; j++) waves += K.P("M0 " + (GY + 30 + j * 34) + "q20 -12 40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0", "none", K.St("#bfe6e0", 2.5, ' opacity=".5"'));
      var sea = S.layer({ w: seaW, html: K.R(0, GY - 4, seaW, 1000 - GY + 4, "#1f6f7a") + K.R(0, GY - 4, seaW, 60, "#2a8a90", 'opacity=".7"') + waves });
      var boat = S.layer({ w: 260, h: 260, html: K.G(K.dhow(130, 200, 1.25, "#3a2416", IV), "", 'class="mi-bob"') });
      var lantern = S.layer({ w: 160, h: 160, html: '<defs><radialGradient id="mi-road-l"><stop offset="0" stop-color="#fff3cf"/><stop offset=".3" stop-color="#ffd98a" stop-opacity=".8"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient></defs>' + K.Ci(80, 80, 78, "url(#mi-road-l)") + K.Ci(80, 80, 9, "#fff6dc") });
      var props = [];
      for (i = 0; i < 6; i++) props.push({ x: (X0 + (i + 0.5) * SP) * 1.6, L: S.layer({ w: 520, h: 1100, html: i % 2 ?
        K.palm(150, 1090, 520, -0.5, CC) + K.palm(330, 1090, 380, 0.4, CC) :
        K.palm(120, 1090, 600, 0.5, CC) + K.palm(270, 1090, 430, -0.4, CC) + K.palm(410, 1090, 320, 0.3, CC) }) });
      var end = S.layer({ w: W + 600, html: K.P("M150 -20C-30 260 -30 760 150 1020H" + f(W + 600) + "V-20Z", S.pageBg) + K.P("M110 -20C-70 260 -70 760 110 1020", "none", K.St(C.gold, 5)) });
      var cols = [[hills, HILL], [ground, LAND], [stations, BODY], [props, FORE]];
      function paint(L, c) { if (L.col !== c) { L.col = c; L.el.style.color = c; } }
      return {
        update: function (p) {
          var cam = cam1 * K.seg(p, 0.05, 0.9), near = 0, best = 1e9, x, c, atSea, bx;
          S.bg("linear-gradient(" + K.ramp(SKY_T, p) + "," + K.ramp(SKY_B, p) + " 82%)");
          stars.t(0, 0, 1, 1 - K.seg(p, 0.08, 0.26));
          paint(hills, K.ramp(HILL, p)); hills.t(-cam * 0.2, 0, 1, 1);
          paint(ground, K.ramp(LAND, p));
          c = K.ramp(BODY, p);
          for (i = 0; i < N; i++) {
            x = xs[i] - cam - LW / 2;
            if (x > W + 40 || x < -LW - 40) { stations[i].t(0, 0, 1, 0); continue; }
            paint(stations[i], c); stations[i].t(x, 0, 1, 1);
            if (Math.abs(xs[i] - cam - W / 2) < best) { best = Math.abs(xs[i] - cam - W / 2); near = i; }
          }
          x = sea0 - cam; if (x > W + 20 || x < -seaW - 20) sea.t(0, 0, 1, 0); else sea.t(x, 0, 1, 1);
          atSea = K.seg(cam + TX, sea0 - 60, sea0 + 60) * (1 - K.seg(cam + TX, sea1 - 60, sea1 + 60));
          bx = K.clamp(cam + TX, sea0 + 110, sea1 - 110) - cam;
          if (bx > W + 200 || bx < -300) boat.t(0, 0, 1, 0); else boat.t(bx - 130, GY - 190, 1, 1);
          lantern.t(TX - 80, GY + 62 - 80, 1, (1 - atSea) * (1 - K.seg(p, 0.9, 0.94)));
          c = K.ramp(FORE, p);
          for (i = 0; i < props.length; i++) { x = props[i].x - cam * 1.6 - 260; if (x > W + 40 || x < -560) { props[i].L.t(0, 0, 1, 0); continue; } paint(props[i].L, c); props[i].L.t(x, -60, 1, 1); }
          end.t(K.lerp(W + 40, -160, K.io(K.seg(p, 0.9, 0.975))), 0, 1, 1);
          S.count(p > 0.04 && p < 0.92 ? S.num(near + 1) + " / " + S.num(N) : "");
          S.tone((p > 0.36 && p < 0.88) || (p > 0.93 && !S.pageDark) ? "light" : "dark");
        }
      };
    }
  });
})();
