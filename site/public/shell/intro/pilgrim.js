/* islam.museum intro "pilgrim": an old pilgrim road and its stations, walked straight ahead from one dawn to the next.
   Story: the road sets out across the desert; milestones, a well, a cistern, a small fort, a rest-house; the mountains close in;
   lanterns mark the way by night; at dawn the road comes over a pass above a valley town of lights.
   Nobody is drawn and no real place is shown: the road is the character, a pale line with its markers. */
(function () {
  var MI = window.MuseumIntro; if (!MI) return;
  var K = MI.kit, f = K.f, P = K.P, R = K.R, Ci = K.Ci, Ln = K.Ln, HZ = 540, F = 600, CH = 180, RW = 70, END = 6600, Q = 2.2, LIT = "#ffd98a", WOOD = "#3a2a1c", A = "var(--a)", B = "var(--b)", D = "var(--d)", PM = "var(--p)";
  var SKY = [[0, "#2b2d5c"], [0.08, "#8a5f80"], [0.18, "#86b8d4"], [0.45, "#8fc0d6"], [0.58, "#e08a4e"], [0.68, "#2a2350"], [0.8, "#0a1228"], [0.87, "#2e2a5c"], [1, "#b9788a"]];
  var LOW = [[0, "#d98a66"], [0.08, "#f4c088"], [0.18, "#e8dcc0"], [0.45, "#f0e2c0"], [0.58, "#f6c078"], [0.68, "#a05a72"], [0.8, "#1b2a4a"], [0.87, "#b0607a"], [1, "#f6cf9a"]];
  var LAND = [[0, "#5e4450"], [0.08, "#8f6a52"], [0.18, "#c9a66f"], [0.45, "#cfa96c"], [0.58, "#a4673a"], [0.68, "#3a2740"], [0.8, "#101a2c"], [0.87, "#231d34"], [1, "#4a3444"]];
  var PATH = [[0, "#d0b8ae"], [0.08, "#e6cfa8"], [0.18, "#f3e6c8"], [0.45, "#f6ead0"], [0.58, "#f0c090"], [0.68, "#8f7890"], [0.8, "#5a6684"], [0.87, "#8f7f96"], [1, "#dcbcaa"]];
  var MNT = [[0, "#3a2a44"], [0.08, "#7a5a5c"], [0.18, "#a8927a"], [0.45, "#9c8468"], [0.58, "#7a4a3a"], [0.68, "#2b2038"], [0.8, "#0b1220"], [0.87, "#1c1a30"], [1, "#3a2c40"]];
  var STONE = [[0, "#967278"], [0.08, "#b8926e"], [0.18, "#dcc096"], [0.45, "#dcc096"], [0.58, "#c9905a"], [0.68, "#5a4468"], [0.8, "#27314e"], [0.87, "#3a3152"], [1, "#5a4560"]];
  // The road bends gently and runs straight into the pass at the end.
  function cv(z) { return (300 * Math.sin(z / 1100) + 140 * Math.sin(z / 470 + 1.3)) * (1 - K.seg(z, END - 800, END - 100)); }
  function ell(x, y, rx, ry, fill, extra) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="' + fill + '"' + (extra ? " " + extra : "") + "/>"; }
  var BOX = { stone: [60, 84], well: [250, 114], pool: [330, 90], fort: [380, 214], khan: [480, 300], palm: [300, 262], rock: [220, 96], crag: [310, 390], cliff: [520, 720], lamp: [150, 176] };
  // Each is drawn on the right of the road, round the middle of its base. The stone colours (--a, --b, --d), the palm green (--p)
  // and the lantern light (--l) are set on the scene as the day turns.
  var DRAW = {
    stone: function () { return P("M-13 0L-10 -62Q0 -78 10 -62L13 0Z", A) + P("M2 -73Q9 -70 10 -62L13 0H2Z", "#000000", 'opacity=".2"') + R(-18, -7, 36, 7, B) + Ci(24, -5, 6, B) + Ci(-25, -4, 5, B); },
    well: function () { return R(-44, -38, 88, 38, A, K.St(D, 3)) + Ln(-36, -38, -36, -106, WOOD, 5) + Ln(36, -38, 36, -106, WOOD, 5) + Ln(-46, -104, 46, -104, WOOD, 6) + Ln(0, -102, 0, -62, WOOD, 1.6) + R(-9, -62, 18, 16, "#6b4a32") + P("M56 -14H118V0H56Z", B) + R(61, -14, 52, 4, "#3fa7a3"); },
    // A round cistern, seen a little from above: the stone rim, the water, the steps down to it.
    pool: function () { return ell(0, -36, 160, 34, A, K.St(D, 3)) + ell(0, -33, 136, 24, "#2f8f96") + ell(-34, -38, 62, 6, "#bfe6e0", 'opacity=".5"') + P("M-36 -10H36L50 0H-50Z", B) + R(118, -60, 38, 32, B, K.St(D, 2)); },
    fort: function () {
      var s = R(-136, -140, 272, 140, A, K.St(D, 3)) + R(-178, -186, 58, 186, B, K.St(D, 3)) + R(120, -186, 58, 186, B, K.St(D, 3)), x;
      for (x = -130; x < 120; x += 30) s += R(x, -152, 16, 12, A, K.St(D, 2));
      for (x = -176; x < -126; x += 22) s += R(x, -198, 12, 12, B, K.St(D, 2)) + R(x + 298, -198, 12, 12, B, K.St(D, 2));
      return s + P(K.arch(0, 0, 62, 104, "pointed"), D) + P(K.arch(-149, -112, 12, 26, "pointed") + K.arch(149, -112, 12, 26, "pointed"), D);
    },
    // The rest-house: a gate, a row of arches, and the far side of its courtyard showing over the wall.
    khan: function () {
      var s = K.palm(110, -120, 170, 0.3, PM) + R(-196, -178, 392, 60, B, K.St(D, 2)), x;
      for (x = -172; x < 180; x += 43) s += P(K.arch(x, -124, 22, 40, "pointed"), D);
      s += R(-230, -124, 460, 124, A, K.St(D, 3)) + R(-62, -166, 124, 166, A, K.St(D, 3));
      for (x = -226; x < 220; x += 30) if (x < -76 || x > 56) s += R(x, -135, 16, 11, A, K.St(D, 2));
      for (x = -196; x < 200; x += 49) if (x < -70 || x > 66) s += P(K.arch(x, -14, 26, 62, "pointed"), D);
      return s + P(K.arch(0, 0, 72, 126, "pointed"), D) + P(K.arch(0, 0, 46, 98, "pointed"), LIT, 'opacity=".6"') + Ci(-46, -100, 16, LIT, 'opacity=".25"') + Ci(46, -100, 16, LIT, 'opacity=".25"') + Ci(-46, -100, 5, LIT) + Ci(46, -100, 5, LIT);
    },
    palm: function (r) { return K.palm(0, 0, 236, r - 0.5, PM); },
    rock: function (r) { return P("M-104 0L-74 -46L-22 -66L32 -" + f(44 + r * 30) + "L84 -32L104 0Z", B) + P("M-22 -66L32 -" + f(44 + r * 30) + "L84 -32L104 0H10Z", "#000000", 'opacity=".2"'); },
    crag: function () { return P("M-150 0L-124 -150L-74 -214L-44 -330L8 -384L50 -300L92 -276L122 -140L150 0Z", B) + P("M8 -384L50 -300L92 -276L122 -140L150 0H30L-10 -200Z", "#000000", 'opacity=".24"') + P("M-74 -214L-44 -330L8 -384L-10 -200L-40 -100Z", "#ffffff", 'opacity=".06"'); },
    // One wall of the pass, its inner edge to the left.
    cliff: function () { return P("M-260 0L-232 -130L-250 -262L-196 -340L-212 -476L-150 -566L-124 -720H260V0Z", B) + P("M-196 -340L-212 -476L-150 -566L-124 -720H20L-60 -420L-90 0H-180Z", "#000000", 'opacity=".22"') + P("M-232 -130L-250 -262L-196 -340L-180 0H-260Z", "#ffffff", 'opacity=".05"') + P("M-150 -566L-60 -420L-124 -720ZM-250 -262L-120 -200L-196 -340Z", "#ffffff", 'opacity=".05"') + P("M-40 -520L60 -470M-110 -250L30 -200M-20 -90L140 -60", "none", K.St("#000000", 5, ' opacity=".16"')); },
    // A lantern on a post, hung on the road's side.
    lamp: function () { return '<g opacity="var(--l)">' + ell(0, -2, 62, 9, LIT, 'opacity=".2"') + Ci(-22, -124, 62, "url(#mi-pilgrim-l)") + "</g>" + Ln(0, 0, 0, -120, D, 5) + P("M0 -120Q0 -142 -22 -142V-134", "none", K.St(D, 4)) + R(-29, -134, 14, 20, D) + R(-29, -134, 14, 20, LIT, 'opacity="var(--l)"'); }
  };
  var PLAN = [
    ["stone", 520, 100], ["palm", 760, -230], ["palm", 900, -340], ["rock", 700, 360], ["stone", 1120, -100], ["well", 1250, 170], ["palm", 1380, 430], ["rock", 1520, -420],
    ["stone", 1720, 100], ["pool", 1980, -150], ["palm", 1900, -520], ["palm", 2090, -470], ["rock", 2200, 330], ["stone", 2320, -100],
    ["fort", 2850, 180], ["stone", 2920, -100], ["well", 3350, -170], ["palm", 3300, 380], ["stone", 3520, 100],
    ["khan", 3980, -150], ["palm", 3900, 260], ["palm", 4060, 350], ["stone", 4120, 100], ["rock", 4300, 300],
    ["crag", 4480, -330], ["crag", 4640, 300], ["stone", 4720, -100], ["crag", 5150, 380], ["crag", 5420, -400], ["stone", 5320, 100], ["crag", 5760, 330], ["crag", 6040, -340], ["stone", 5920, -100],
    ["cliff", END + 420, 280], ["cliff", END + 420, -280]
  ];
  MI.register("pilgrim", {
    caps: [{ i: 0, from: 0, to: 0.085, at: "top", cls: "mi-scrim" }, { i: 1, from: 0.14, to: 0.3, at: "top", cls: "mi-small mi-scrim" }, { i: 2, from: 0.34, to: 0.54, at: "top", cls: "mi-small mi-scrim" },
      { i: 3, from: 0.67, to: 0.81, at: "top", cls: "mi-small mi-scrim" }, { i: 4, from: 0.85, to: 0.925, at: "top", cls: "mi-small mi-scrim" }, { i: 5, from: 0.945, to: 1, at: "mid" }],
    build: function (S) {
      var W = S.W, cx = W / 2, pt = S.portrait, xs = K.clamp(W / 1150, 0.42, 1), os = pt ? 0.78 : 1, vs = K.clamp(W / 1700, 0.46, 0.9), g = K.clamp(W * 0.13, 110, 210), r = K.rng(1447), i, s, x, plan = PLAN.slice(), DS = [], col = {};
      for (i = 0; i < 12; i++) plan.push(["lamp", 4900 + i * 130, i % 2 ? 84 : -84]);
      for (i = 0; i < 19; i++) DS.push(105 * Math.pow(1.3, i));
      function tint(L, k, c) { if (col[k] !== c) { col[k] = c; L.el.style.color = c; } }
      var stars = S.layer({ h: 560, html: K.stars(W, 520, 110, 29) });
      var moon = S.layer({ w: 140, h: 140, html: Ci(70, 70, 60, "#fff6dc", 'opacity=".1"') + K.crescent(70, 70, 34, "#fff6dc", -30) });
      var sun = S.layer({ w: 300, h: 300, html: '<defs><radialGradient id="mi-pilgrim-s"><stop offset="0" stop-color="#fff3c9"/><stop offset=".3" stop-color="#ffd98a" stop-opacity=".75"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient></defs>' + Ci(150, 150, 148, "url(#mi-pilgrim-s)") + Ci(150, 150, 38, "#fff3c9") });
      var far = S.layer({ h: 120, html: P(K.ridge(W, 70, 22, 9, 120), "currentColor", 'opacity=".55"') });
      // The range ahead: two massifs with the pass between them. It grows as the road nears it.
      function massif(k, pts) {
        var a = "M" + (1000 + k * g) + " 600", b = "", j, x0, x1;
        for (j = 0; j < pts.length; j++) { x1 = 1000 + k * (g + pts[j][0]); a += "L" + x1 + " " + pts[j][1]; if (j && (pts[j][1] > pts[j - 1][1]) === (k > 0)) b += "M" + x0 + " " + pts[j - 1][1] + "L" + x1 + " " + pts[j][1] + "V600H" + x0 + "Z"; x0 = x1; }
        return P(a + "V600Z", "currentColor") + P(b, "#000000", 'opacity=".2"');
      }
      var mnt = S.layer({ w: 2000, h: 600, html: massif(-1, [[0, 520], [40, 370], [70, 340], [120, 150], [150, 205], [190, 90], [240, 235], [300, 190], [350, 290], [420, 235], [500, 345], [580, 305], [680, 405], [790, 445]]) +
        massif(1, [[0, 520], [50, 385], [90, 300], [130, 325], [190, 130], [230, 185], [280, 70], [340, 225], [400, 170], [460, 295], [540, 250], [640, 365], [720, 335], [790, 455]]) });
      var land = S.layer({ h: 1000 - HZ + 82, html: '<defs><linearGradient id="mi-pilgrim-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient><radialGradient id="mi-pilgrim-l"><stop offset="0" stop-color="#ffd98a" stop-opacity=".8"/><stop offset=".35" stop-color="#ffd98a" stop-opacity=".3"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient></defs>' + R(0, 0, W, 1000 - HZ + 82, "currentColor") + R(0, 0, W, 1000 - HZ + 82, "url(#mi-pilgrim-g)") });
      var ground = S.layer({ flat: true, html: '<path data-r="" fill="currentColor"/><path data-e="" fill="currentColor" ' + K.St("#000000", 1, ' stroke-opacity=".35"') + "/>" }), road = ground.q("[data-r]"), edge = ground.q("[data-e]");
      // The valley beyond the pass: hills, a town of lights and towers, and the road going down to it.
      var c = K.city(640, 300, 733, { fill: "#2a2444", lit: LIT, scale: 0.5 });
      for (s = "", i = 0; i < 46; i++) { x = 60 + r() * 880; s += Ci(x, 306 + r() * (70 - Math.abs(x - 500) / 7), 1.6 + r() * 1.6, LIT, 'opacity="' + f(0.5 + r() * 0.5) + '"'); }
      var valley = S.layer({ w: 1000, h: 410, html: P(K.ridge(1000, 250, 26, 12, 302), "#4a3a60") + P("M0 302H1000C900 362 700 396 500 400C300 396 100 362 0 302Z", "#1f1b33", K.St("#6a5068", 3)) + K.G(c.body + c.win, "translate(180 0)") + s + P("M500 400C466 372 540 352 502 330C484 318 506 308 500 300", "none", K.St("#cdb7b4", 5, ' opacity=".75"')) });
      var objs = plan.sort(function (a, b) { return b[1] - a[1]; }).map(function (q) {
        var b = BOX[q[0]], k = q[0] === "cliff" ? 1.4 : Q;
        return { z: q[1], c: cv(q[1]), X: q[2], bw: b[0], bh: b[1], k: k, n: q[0] === "cliff" ? 300 : 140, L: S.layer({ w: b[0] * k, h: b[1] * k, html: K.G(DRAW[q[0]](r()), "translate(" + f(b[0] * k / 2) + " " + f(b[1] * k) + ") scale(" + (q[2] < 0 ? -k : k) + " " + k + ")") }) };
      });
      function prop(k, v) { if (col[k] !== v) { col[k] = v; S.el.style.setProperty(k, v); } }
      var roadNow = "";
      return {
        update: function (p) {
          var cam = END * K.seg(p, 0.05, 0.9), hz = HZ - 76 * K.io(K.seg(p, 0.8, 0.92)), c0 = cv(cam), bob = Math.sin(cam / 46) * 2, a = "", b = "", e = "", d, s, o, y, hw, j, k, t;
          S.bg("linear-gradient(" + K.ramp(SKY, p) + " 0%," + K.ramp(LOW, p) + " " + f(hz / 10) + "%)");
          t = K.ramp(STONE, Math.round(p * 300) / 300); prop("--a", t); prop("--b", K.mix(t, "#000000", 0.25)); t = K.mix(t, "#000000", 0.6); prop("--d", t); prop("--p", K.mix("#2c3c24", t, K.seg(p, 0.56, 0.68) * 0.7)); prop("--l", K.seg(p, 0.55, 0.66).toFixed(2));
          t = K.seg(p, 0.66, 0.73) * (1 - K.seg(p, 0.84, 0.9)); stars.t(0, 0, 1, t); moon.t(W * 0.16, pt ? 330 : 150, 1, t);
          if (p < 0.7) { t = K.seg(p, 0, 0.64); sun.t(K.lerp(0.78, 0.2, t) * W - 150, hz + 30 - Math.sin(Math.PI * (0.06 + 0.94 * t)) * 430 - 150, 1, 1); }
          else sun.t(cx - 150, hz - 150 + 80 * (1 - K.seg(p, 0.86, 0.95)), 1, K.seg(p, 0.86, 0.9));
          t = K.ramp(MNT, p); tint(far, "far", t); far.t(0, hz - 84, 1, 1);
          tint(mnt, "mnt", t); mnt.zoom(K.lerp(0.3, 1, K.io(K.seg(p, 0.08, 0.9))), 1000, 600, cx, hz + 4, 1);
          tint(land, "land", K.ramp(LAND, p)); land.t(0, hz - 1, 1, 1);
          for (j = 0; j < DS.length; j++) { d = DS[j]; s = F / d; x = cx + (cv(cam + d) - c0) * xs * s; y = f(hz + CH * s); hw = RW * xs * s; a += (j ? "L" : "M") + f(x - hw) + " " + y; b = "L" + f(x + hw) + " " + y + b; }
          a += "L" + f(cx) + " " + f(hz) + b + "Z";
          // small stones along both edges of the road
          for (k = Math.ceil((cam + 130) / 110); k * 110 < cam + 2400; k++) {
            d = k * 110 - cam; s = F / d; x = cx + (cv(k * 110) - c0) * xs * s; y = hz + CH * s; hw = (RW + 14) * xs * s; t = Math.max(1.2, 5 * s * xs);
            e += "M" + f(x - hw - t) + " " + f(y) + "l" + f(t) + " " + f(-t * 0.8) + "l" + f(t) + " " + f(t * 0.8) + "zM" + f(x + hw - t) + " " + f(y) + "l" + f(t) + " " + f(-t * 0.8) + "l" + f(t) + " " + f(t * 0.8) + "z";
          }
          if (a !== roadNow) { roadNow = a; road.setAttribute("d", a); edge.setAttribute("d", e); }
          tint(ground, "path", K.ramp(PATH, p));
          d = END + 1500 - cam; valley.zoom(vs * 1500 / d, 500, 300, cx - c0 * xs * F / d, hz + 2, K.seg(p, 0.74, 0.82));
          for (i = 0; i < objs.length; i++) {
            o = objs[i]; d = o.z - cam;
            if (d < o.n || d > 3600) { o.L.t(0, 0, 1, 0); continue; }
            s = F / d; x = cx + (o.c - c0 + o.X) * xs * s;
            o.L.t(o.X > 0 ? x : x - o.bw * s * os, hz + CH * s + bob * s * 0.3 - o.bh * s * os, s * os / o.k, K.seg(d, 3600, 2800) * K.seg(d, o.n, o.n + 90));
          }
          S.veil(K.seg(p, 0.93, 0.99), S.pageBg);
          S.tone(p > 0.955 ? (S.pageDark ? "dark" : "light") : p > 0.16 && p < 0.565 ? "light" : "dark");
        }
      };
    }
  });
})();
