/* islam.museum intro "caravan": a line of loaded camels crosses the desert while the day turns round it.
   Story: setting out at dawn, wells and palms by day, a caravanserai at sunset, the stars at night, the city gate at the end.
   The caravan stays in view and the land slides past; nobody is drawn, only the animals, their loads and their lanterns. */
(function () {
  var MI = window.MuseumIntro; if (!MI) return;
  var K = MI.kit, C = K.C, f = K.f, P = K.P, R = K.R, Ci = K.Ci, Ln = K.Ln, GY = 770, N = 6, GAP = 186;
  var SKY = [[0, "#2a2b55"], [0.12, "#8a5a7a"], [0.24, "#7fb2cf"], [0.5, "#8fc0d6"], [0.64, "#e08a4e"], [0.76, "#3a2a5a"], [1, "#081226"]];
  var LOW = [[0, "#c9785e"], [0.12, "#f2b680"], [0.24, "#e8dcc0"], [0.5, "#f0e2c0"], [0.64, "#f6c078"], [0.76, "#b0607a"], [1, "#1b2a4a"]];
  var FAR = [[0, "#6b4a5e"], [0.24, "#dcc096"], [0.5, "#e2c698"], [0.64, "#cf9258"], [0.76, "#5a3a5a"], [1, "#182540"]];
  var MID = [[0, "#573c50"], [0.24, "#d2ae7a"], [0.5, "#d8b47c"], [0.64, "#b8763e"], [0.76, "#48304c"], [1, "#131e34"]];
  var LAND = [[0, "#4a3344"], [0.24, "#c9a66f"], [0.5, "#cfa96c"], [0.64, "#a4673a"], [0.76, "#3a2740"], [1, "#0f192b"]];
  var NEAR = [[0, "#2c1f2c"], [0.24, "#a8834f"], [0.5, "#ad864e"], [0.64, "#7a4a2c"], [0.76, "#261a2c"], [1, "#080e1a"]];
  var BEAST = [[0, "#1c1420"], [0.24, "#3a2a22"], [0.5, "#3a2a22"], [0.64, "#2c1c18"], [0.76, "#140e1a"], [1, "#04070e"]];
  var CLOTH = ["#8c2f2a", "#12506b", "#c5a059", "#2f6b4f", "#7b3f6a", "#b5633f"];
  // A dune line that repeats every W, drawn twice, so the layer can wrap round as the land slides.
  function dunes(W, y, amp, seed, base) {
    var r = K.rng(seed), a = r() * K.TAU, b = r() * K.TAU, c = r() * K.TAU, s = "M0 " + base, i, x, n = 96;
    for (i = 0; i <= n; i++) { x = 2 * W * i / n; s += "L" + f(x) + " " + f(y + amp * (0.55 * Math.sin(x / W * K.TAU + a) + 0.3 * Math.sin(x / W * K.TAU * 2 + b) + 0.15 * Math.sin(x / W * K.TAU * 5 + c))); }
    return s + "L" + f(2 * W) + " " + base + "Z";
  }
  var PLACE = {
    oasis: function () {
      return P("M190 700C300 668 600 668 710 700Z", "#3f6b4a") + K.palm(300, 696, 300, -0.4, "#22301f") + K.palm(390, 700, 380, 0.2, "#1c2a1b") + K.palm(560, 698, 330, 0.5, "#22301f") + K.palm(640, 700, 240, -0.2, "#1c2a1b") +
        R(438, 652, 84, 48, "#a08a6c", K.St("#5a4a3c", 3)) + Ln(446, 652, 446, 590, "#3a2a1c", 5) + Ln(514, 652, 514, 590, "#3a2a1c", 5) + Ln(438, 592, 522, 592, "#3a2a1c", 6) + Ln(480, 594, 480, 630, "#3a2a1c", 1.6) + R(471, 630, 18, 16, "#6b4a32") +
        P("M540 690H640V700H540Z", "#5a4a3c") + P("M546 690H634V694H546Z", "#3fa7a3");
    },
    mesa: function () {
      return P("M120 700L170 520L250 500L300 380L470 360L520 420L640 430L700 560L780 700Z", "#7a4f3a") + P("M300 380L470 360L520 420L500 700L330 700Z", "#000000", 'opacity=".16"') +
        P("M170 520L250 500L300 380L330 700L190 700Z", "#ffffff", 'opacity=".06"') + P("M560 700C560 600 660 600 660 700Z", "#000000", 'opacity=".34"') + P("M300 440H500M270 520H640M230 600H720", "none", K.St("#000000", 3, ' opacity=".12"'));
    },
    // A caravanserai: four walls round a yard, one gate, a tower at each corner.
    khan: function () {
      var s = R(170, 520, 560, 180, "#b08a5e", K.St("#6b4a32", 3)) + R(140, 470, 70, 230, "#a37c4c", K.St("#6b4a32", 3)) + R(690, 470, 70, 230, "#a37c4c", K.St("#6b4a32", 3)), x;
      for (x = 176; x < 720; x += 34) s += P("M" + x + " 520v-14h18v14Z", "#b08a5e", K.St("#6b4a32", 2));
      for (x = 144; x < 200; x += 22) s += P("M" + x + " 470v-12h12v12ZM" + (x + 550) + " 470v-12h12v12Z", "#a37c4c", K.St("#6b4a32", 2));
      s += P(K.arch(450, 700, 96, 150, "pointed"), "#2a1c16") + P(K.arch(450, 700, 122, 170, "pointed"), "none", K.St("#6b4a32", 4));
      for (x = 230; x < 700; x += 62) if (x < 380 || x > 520) s += P(K.arch(x, 610, 20, 38, "pointed"), "#ffd98a", 'data-win=""');
      return s + P(K.arch(175, 560, 18, 34, "pointed") + K.arch(725, 560, 18, 34, "pointed"), "#ffd98a", 'data-win=""');
    },
    city: function (S) {
      var c = K.city(900, 520, 808, { fill: "#8f6f4c", lit: "#ffd98a", scale: 1 }), s = c.body + '<g data-win="">' + c.win + "</g>", x;
      s += R(0, 470, 900, 230, "#b08a5e", K.St("#6b4a32", 3));
      for (x = 4; x < 890; x += 36) s += P("M" + x + " 470v-16h20v16Z", "#b08a5e", K.St("#6b4a32", 2));
      s += R(330, 380, 90, 320, "#a37c4c", K.St("#6b4a32", 3)) + R(580, 380, 90, 320, "#a37c4c", K.St("#6b4a32", 3)) + P("M322 380h106l-12 -26h-82ZM572 380h106l-12 -26h-82Z", "#8f6f4c") +
        R(420, 420, 160, 280, "#b89468", K.St("#6b4a32", 3)) + P(K.arch(500, 700, 150, 250, "pointed"), "none", K.St(C.gold, 6)) + P(K.arch(500, 700, 128, 232, "pointed"), S.pageBg) +
        P(K.khatim(500, 440, 12, 0), C.gold) + P(K.arch(375, 470, 20, 40, "pointed") + K.arch(625, 470, 20, 40, "pointed"), "#ffd98a", 'data-win=""') + K.lamp(375, 560, 610, 0.5, C.gold, "#ffd98a") + K.lamp(625, 560, 610, 0.5, C.gold, "#ffd98a");
      return s;
    }
  };
  MI.register("caravan", {
    cue: "side",
    caps: [{ i: 0, from: 0, to: 0.09, at: "top", cls: "mi-scrim" }, { i: 1, from: 0.22, to: 0.4, at: "top", cls: "mi-small mi-scrim" }, { i: 2, from: 0.6, to: 0.78, at: "top", cls: "mi-small mi-scrim" }, { i: 3, from: 0.87, to: 0.955, at: "top", cls: "mi-small mi-scrim" }],
    build: function (S) {
      var W = S.W, r = K.rng(808), cs = S.portrait ? 1.1 : 1.5, lead = W * (S.portrait ? 0.74 : 0.66), gateAt = W * (S.portrait ? 0.62 : 0.8), X4 = W + 5300, CL = X4 - gateAt, i, s, tufts = "";
      if (S.rtl) S.el.style.transform = "scaleX(-1)";
      var stars = S.layer({ h: 640, html: K.stars(W, 620, 120, 71) });
      var moon = S.layer({ w: 140, h: 140, html: Ci(70, 70, 60, "#fff6dc", 'opacity=".1"') + K.crescent(70, 70, 34, "#fff6dc", -30) });
      var sun = S.layer({ w: 300, h: 300, html: '<defs><radialGradient id="mi-caravan-s"><stop offset="0" stop-color="#fff3c9"/><stop offset=".3" stop-color="#ffd98a" stop-opacity=".75"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient></defs>' + Ci(150, 150, 148, "url(#mi-caravan-s)") + Ci(150, 150, 38, "#fff3c9") });
      var far = S.layer({ w: 2 * W, html: P(dunes(W, 610, 44, 21, 1000), "currentColor") }), mid = S.layer({ w: 2 * W, html: P(dunes(W, 690, 34, 22, 1000), "currentColor") });
      var places = [["oasis", W + 950], ["mesa", W + 2350], ["khan", W + 3750], ["city", X4]].map(function (q) { return { x: q[1], wins: null, L: S.layer({ w: 900, h: 700, html: PLACE[q[0]](S) }) }; });
      places.forEach(function (q) { q.wins = q.L.qa("[data-win]"); });
      for (i = 0; i < 26; i++) { s = r() * W; tufts += P("M" + f(s) + " 34l-7 -16M" + f(s) + " 34l1 -20M" + f(s) + " 34l8 -15M" + f(s + W) + " 34l-7 -16M" + f(s + W) + " 34l1 -20M" + f(s + W) + " 34l8 -15", "none", K.St("#000000", 2, ' opacity=".3"')); }
      var land = S.layer({ w: 2 * W, h: 1000 - GY + 30, html: P(dunes(W, 28, 7, 23, 1000 - GY + 30), "currentColor") + tufts });
      var cam = "", ropes = "", CWID = (N - 1) * GAP + 260;
      for (i = 0; i < N; i++) {
        s = CWID - 120 - i * GAP;
        cam += '<g data-cam="">' + K.camel(s, 250, 100 * cs, "currentColor", CLOTH[i % CLOTH.length]) + (i % 3 === 0 ? Ln(s - 14 * cs, 250 - 70 * cs, s - 14 * cs, 250 - 118 * cs, "#3a2a1c", 2) + '<g data-lan="">' + Ci(s - 14 * cs, 250 - 124 * cs, 26, "#ffd98a", 'opacity=".28"') + "</g>" + R(s - 14 * cs - 5, 250 - 132 * cs, 10, 14, "#ffd98a", K.St("#3a2a1c", 1.5)) : "") + "</g>";
        if (i) ropes += P("M" + f(s + 64 * cs) + " " + f(250 - 90 * cs) + "Q" + f(s + GAP / 2 + 14 * cs) + " " + f(250 - 52 * cs) + " " + f(s + GAP - 36 * cs) + " " + f(250 - 56 * cs), "none", K.St("currentColor", 1.6));
      }
      var train = S.layer({ w: CWID, h: 270, html: ropes + cam }), cams = train.qa("[data-cam]"), legs = cams.map(function (g) { return Array.prototype.slice.call(g.querySelectorAll("[data-leg]")); }), lans = train.qa("[data-lan]");
      var near = S.layer({ w: 2 * W, h: 200, html: P(dunes(W, 70, 30, 24, 200), "currentColor") });
      var door = S.layer({ flat: true, w: 900, h: 700, html: P(K.arch(500, 700, 128, 232, "pointed"), S.pageBg) });
      var col = {};
      function tint(L, k, c) { if (col[k] !== c) { col[k] = c; L.el.style.color = c; } }
      return {
        update: function (p) {
          var T = K.seg(p, 0, 0.9), x = CL * K.io(K.seg(p, 0.04, 0.9)), night = K.seg(T, 0.66, 0.8), walk = x / 30, j, a, q, sx, push = K.inn(K.seg(p, 0.93, 0.995)), g = K.seg(T, 0.6, 0.78);
          S.bg("linear-gradient(" + K.ramp(SKY, T) + " 0%," + K.ramp(LOW, T) + " 62%)");
          stars.t(0, 0, 1, night); moon.t(W * 0.2, S.portrait ? 290 : 150, 1, night);
          a = K.seg(T, 0, 0.7); sun.t(K.lerp(0.1, 0.9, a) * W - 150, 560 - Math.sin(Math.PI * a) * 440 - 150, 1, 1 - K.seg(T, 0.66, 0.72));
          tint(far, "far", K.ramp(FAR, T)); far.t(-((x * 0.1) % W), 0, 1, 1);
          tint(mid, "mid", K.ramp(MID, T)); mid.t(-((x * 0.24) % W), 0, 1, 1);
          for (i = 0; i < places.length; i++) {
            q = places[i]; sx = q.x - x - 450;
            if (sx > W + 20 || sx < -920) { q.L.t(0, 0, 1, 0); continue; }
            q.L.t(sx, GY - 692, 1, 1);
            for (j = 0; j < q.wins.length; j++) if (q.wins[j]._g !== g) { q.wins[j]._g = g; q.wins[j].setAttribute("opacity", (0.12 + 0.88 * g).toFixed(2)); }
          }
          tint(land, "land", K.ramp(LAND, T)); land.t(-(x % W), GY - 30, 1, 1);
          tint(train, "beast", K.ramp(BEAST, T)); train.t(lead - CWID + 120, GY - 244, 1, 1);
          for (i = 0; i < N; i++) {
            cams[i].setAttribute("transform", "translate(0 " + f(Math.sin(walk * 2 + i) * 1.6) + ")");
            for (j = 0; j < 4; j++) { a = Math.sin(walk + i * 0.9 + (j === 0 || j === 1 ? Math.PI : 0)) * 13; legs[i][j].setAttribute("transform", "rotate(" + f(a) + " " + legs[i][j].getAttribute("data-leg") + " -48)"); }
          }
          for (i = 0; i < lans.length; i++) lans[i].setAttribute("opacity", night.toFixed(2));
          tint(near, "near", K.ramp(NEAR, T)); near.t(-((x * 1.6) % W), 860, 1, 1 - push);
          door.zoom(K.lerp(1, 16, push), 500, 590, X4 - x - 450 + 500, GY - 692 + 590, K.seg(p, 0.92, 0.935));
          S.veil(K.seg(p, 0.975, 1), S.pageBg);
          S.tone(p > 0.955 ? (S.pageDark ? "dark" : "light") : T > 0.2 && T < 0.56 ? "light" : "dark");
        }
      };
    }
  });
})();
