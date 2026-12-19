/* islam.museum intro "field": a walk straight ahead across a field of battle, from the camp before dawn to the quiet after.
   Story: the camp, the standards and horses on the plain, the field itself, then stillness under the mountain.
   Nobody is drawn and no battle is named: tents, plain standards, horses without riders, arms on their stands, and the land. */
(function () {
  var MI = window.MuseumIntro; if (!MI) return;
  var K = MI.kit, C = K.C, f = K.f, P = K.P, Ci = K.Ci, Ln = K.Ln, HZ = 548, F = 600, CH = 172, Q = 2.4, END = 5560;
  var INK = "#231b15", STEEL = "#cfd6d8", WOOD = "#3a2a1c", GOLD = "#c5a059";
  var SKY = [[0, "#0b1a2b"], [0.14, "#27345a"], [0.26, "#c98f6a"], [0.42, "#9cc0cf"], [0.7, "#a9c6cf"], [0.84, "#d99a62"], [1, "#4b3148"]];
  var LOW = [[0, "#1f2a44"], [0.14, "#7d5d6c"], [0.26, "#f0c890"], [0.42, "#e6dcc0"], [0.7, "#ead9b4"], [0.84, "#f0b872"], [1, "#a8684f"]];
  var LAND = [[0, "#1a1c22"], [0.14, "#3b3340"], [0.26, "#a8814f"], [0.42, "#c9a66f"], [0.7, "#c9a66f"], [0.84, "#b0783f"], [1, "#4a3340"]];
  var MNT = [[0, "#10141d"], [0.14, "#2a2a40"], [0.26, "#7a5a4c"], [0.42, "#8f7a66"], [0.7, "#8f7a66"], [0.84, "#7a4a3a"], [1, "#2b2030"]];
  function spear(x, top, lean) { return Ln(x, 0, x + lean, -top, WOOD, 3) + P("M0 -17l5 15l-10 0Z", STEEL, 'transform="translate(' + f(x + lean) + " " + f(-top) + ") rotate(" + f(Math.atan2(lean, top) * 57.3) + ')"'); }
  function shield(x, y, r, col) { return Ci(x, y, r, col, K.St("#8c6d3b", f(r * 0.14))) + Ci(x, y, r * 0.62, "none", K.St("#000000", f(r * 0.06), ' opacity=".22"')) + Ci(x, y, r * 0.26, STEEL); }
  function sword(x, lean) { return K.G(Ln(0, 0, 0, -64, STEEL, 5) + Ln(-11, -50, 11, -50, GOLD, 4.5) + Ln(0, -51, 0, -66, WOOD, 5.5) + Ci(0, -70, 4, GOLD), "translate(" + x + " 0) rotate(" + lean + ")"); }
  function arrow(x, lean) { return K.G(Ln(0, 0, 0, -44, WOOD, 1.8) + P("M-4 -50L0 -40L4 -50M-4 -45L0 -35L4 -45", "none", K.St("#f1e6cf", 1.6)), "translate(" + x + " 0) rotate(" + lean + ")"); }
  var BOX = { tent: [330, 200], banner: [260, 290], horse: [190, 170], rack: [160, 200], stand: [150, 190], swords: [170, 90], arrows: [150, 70], fire: [240, 150], rock: [210, 90], palm: [330, 290], helmet: [80, 50], dust: [560, 170] };
  var DRAW = {
    tent: function (r) { return K.tent(0, 0, 230, r > 0.5 ? "#3b2f2a" : "#5a4636", r > 0.5 ? "#b5633f" : GOLD); },
    banner: function (r) { return K.G(K.banner(0, 0, 250, ["#14151a", "#f1e6cf", "#2f6b4f", "#8c2f2a"][Math.floor(r * 4)], WOOD), "rotate(" + f((r - 0.5) * 9) + ")"); },
    horse: function (r) { var i = Math.floor(r * 4); return K.horse(0, 0, 150, ["#2a2019", "#4a3324", "#6b4a32", "#1c1a1a"][i], ["#8c2f2a", "#12506b", "#c5a059", "#2f6b4f"][i], r > 0.5); },
    rack: function () { return spear(-32, 166, 34) + spear(32, 166, -34) + spear(0, 178, 0) + shield(-42, -30, 28, "#8c2f2a") + shield(40, -28, 26, "#12506b"); },
    // Mail coat, helmet and cloak on a wooden stand: how the gear looked, with nobody inside it.
    stand: function () {
      return Ln(0, 0, 0, -126, WOOD, 5) + Ln(-34, -100, 34, -100, WOOD, 5) + Ln(-18, 0, 18, 0, WOOD, 5) +
        P("M-36 -102L36 -102L28 -40L-28 -40Z", "#7d8a8f") + P("M-33 -88H33M-31 -74H31M-30 -60H30M-29 -48H29", "none", K.St("#4f5b60", 1.6, ' stroke-dasharray="3 3"')) +
        P("M-36 -102C-50 -74 -44 -40 -52 -8L-34 -12C-32 -44 -30 -72 -26 -100Z", "#8c2f2a") +
        P("M-15 -126Q0 -160 15 -126Z", STEEL) + Ln(0, -128, 0, -112, STEEL, 3) + Ln(0, -156, 0, -166, STEEL, 2.4) + P("M-15 -126L-17 -110L17 -110L15 -126Z", "#4f5b60") + shield(40, -24, 24, "#2f6b4f");
    },
    swords: function () { return P("M-72 0a72 8 0 1 0 144 0a72 8 0 1 0-144 0", "#000000", 'opacity=".14"') + sword(-18, -10) + sword(16, 15) + P("M30 -6a30 9 0 1 0 60 0a30 9 0 1 0-60 0", "#12506b", K.St("#8c6d3b", 3)) + P("M52 -8a8 3 0 1 0 16 0a8 3 0 1 0-16 0", STEEL); },
    arrows: function (r) { return arrow(-44, -24 + r * 10) + arrow(-12, 12) + arrow(16, -8) + arrow(46, 22 + r * 8); },
    fire: function () { return '<defs><radialGradient id="mi-field-f"><stop offset="0" stop-color="#ffb347" stop-opacity=".75"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/></radialGradient></defs>' + Ci(0, -30, 110, "url(#mi-field-f)") + P("M-34 0a34 7 0 1 0 68 0a34 7 0 1 0-68 0", "#1c1a1a") + P("M-14 -4Q-2 -34 4 -12Q10 -30 16 -4Z", "#ff9d3c") + P("M-6 -4Q0 -20 6 -4Z", "#ffe08a") + Ln(-24, -2, 14, -12, WOOD, 4) + Ln(24, -2, -14, -12, WOOD, 4); },
    rock: function (r) { return P("M-100 0L-70 -44L-20 -62L30 -" + f(40 + r * 30) + "L80 -30L100 0Z", "#5a4a3c") + P("M-20 -62L30 -" + f(40 + r * 30) + "L80 -30L100 0L10 0Z", "#000000", 'opacity=".2"'); },
    palm: function (r) { return K.palm(0, 0, 250, r - 0.5, INK); },
    helmet: function () { return P("M-18 0Q0 -40 18 0Z", STEEL) + Ln(0, -30, 0, -40, STEEL, 2.4) + P("M-20 0H20", "none", K.St("#4f5b60", 4)); },
    dust: function () { return K.cloud(0, -40, 520, "#ead9b4", 'opacity=".24"'); }
  };
  var PLAN = [
    ["tent", 900, -330], ["tent", 1050, 360], ["tent", 1300, -560], ["tent", 1480, 300], ["tent", 1700, -250], ["tent", 1850, 520], ["fire", 1180, -90], ["rack", 1120, 170], ["rack", 1600, -420],
    ["stand", 1380, -130], ["stand", 1760, 180], ["horse", 1240, 560], ["horse", 1560, -640], ["banner", 1960, -140], ["palm", 1000, 760], ["palm", 1680, -820],
    ["banner", 2250, 230], ["banner", 2450, -260], ["banner", 2650, 380], ["banner", 2850, -400], ["banner", 3050, 200], ["banner", 3250, -220], ["horse", 2350, -520], ["horse", 2600, -150],
    ["horse", 2900, 560], ["horse", 3150, 130], ["horse", 3350, -560], ["rack", 2750, -640], ["rack", 3300, 420], ["rock", 2500, 720], ["rock", 3100, -760],
    ["swords", 3700, -170], ["swords", 3950, 210], ["swords", 4250, -330], ["swords", 4500, 140], ["swords", 4750, -150], ["arrows", 3800, 330], ["arrows", 4050, -420], ["arrows", 4150, 120],
    ["arrows", 4400, -560], ["arrows", 4650, 420], ["arrows", 4850, 260], ["helmet", 3900, -60], ["helmet", 4350, 300], ["helmet", 4700, -380], ["horse", 4100, -620], ["horse", 4600, 640],
    ["banner", 3850, -520], ["banner", 4450, 480], ["dust", 3900, -250], ["dust", 4300, 280], ["dust", 4700, -120], ["rock", 4200, 760], ["rock", 4800, -700],
    ["rock", 5300, -300], ["rock", 5600, 420], ["palm", 5750, -640], ["banner", 6150, 110]
  ];
  MI.register("field", {
    caps: [{ i: 0, from: 0, to: 0.085, at: "top", cls: "mi-scrim" }, { i: 1, from: 0.15, to: 0.3, at: "top", cls: "mi-small mi-scrim" }, { i: 2, from: 0.4, to: 0.56, at: "top", cls: "mi-small mi-scrim" }, { i: 3, from: 0.66, to: 0.84, at: "top", cls: "mi-small mi-scrim" }, { i: 4, from: 0.945, to: 1, at: "mid" }],
    build: function (S) {
      var W = S.W, cx = W / 2, xs = K.clamp(W / 1150, 0.42, 1), r = K.rng(4141), i, o, b;
      var stars = S.layer({ h: 540, html: K.stars(W, 520, 90, 33) });
      var sun = S.layer({ w: 260, h: 260, html: '<defs><radialGradient id="mi-field-s"><stop offset="0" stop-color="#fff3c9"/><stop offset=".35" stop-color="#ffd98a" stop-opacity=".7"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient></defs>' + Ci(130, 130, 128, "url(#mi-field-s)") + Ci(130, 130, 34, "#fff3c9") });
      var m = function (a, y) { return f(W * a) + " " + y; };
      var mnt = S.layer({ h: 600, html: P(K.ridge(W, 452, 34, 5, 600), "currentColor", 'opacity=".5"') +
        P("M" + m(0.06, 600) + "L" + m(0.2, 430) + "L" + m(0.3, 470) + "L" + m(0.42, 250) + "L" + m(0.5, 330) + "L" + m(0.58, 180) + "L" + m(0.68, 360) + "L" + m(0.77, 310) + "L" + m(0.95, 600) + "Z", "currentColor") +
        P("M" + m(0.42, 250) + "L" + m(0.5, 330) + "L" + m(0.47, 600) + "L" + m(0.4, 600) + "ZM" + m(0.58, 180) + "L" + m(0.68, 360) + "L" + m(0.64, 600) + "L" + m(0.56, 600) + "ZM" + m(0.77, 310) + "L" + m(0.95, 600) + "L" + m(0.75, 600) + "Z", "#000000", 'opacity=".2"') +
        P("M" + m(0.42, 250) + "L" + m(0.4, 600) + "L" + m(0.31, 600) + "ZM" + m(0.58, 180) + "L" + m(0.56, 600) + "L" + m(0.5, 600) + "Z", "#ffffff", 'opacity=".07"') });
      var land = S.layer({ h: 1000 - HZ + 2, html: '<defs><linearGradient id="mi-field-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".34"/></linearGradient></defs>' + K.R(0, 0, W, 1000 - HZ + 2, "currentColor") + K.R(0, 0, W, 1000 - HZ + 2, "url(#mi-field-g)") });
      var marks = [], mk = "";
      for (i = 0; i < 46; i++) { marks.push({ z: 350 + r() * 5950, X: (r() - 0.5) * 2000, on: true }); mk += '<ellipse data-m="" rx="' + f(10 + r() * 16) + '" ry="' + f(2.4 + r() * 2) + '" fill="#000000" opacity=".17"/>'; }
      var ground = S.layer({ flat: true, html: mk }), mel = ground.qa("[data-m]");
      var objs = PLAN.slice().sort(function (a, c) { return c[1] - a[1]; }).map(function (q) {
        b = BOX[q[0]];
        return { z: q[1], X: q[2] * xs, bw: b[0], bh: b[1], L: S.layer({ w: b[0] * Q, h: b[1] * Q, html: K.G(DRAW[q[0]](r()), "translate(" + f(b[0] * Q / 2) + " " + f(b[1] * Q) + ") scale(" + Q + ")") }) };
      });
      var col = { land: "", mnt: "" };
      return {
        update: function (p) {
          var cam = END * K.seg(p, 0.05, 0.9), d, s, c, day = Math.sin(Math.PI * K.seg(p, 0.1, 0.97)), bob = Math.sin(cam / 46) * 2.2;
          S.bg("linear-gradient(" + K.ramp(SKY, p) + " 0%," + K.ramp(LOW, p) + " 55%)");
          stars.t(0, 0, 1, 1 - K.seg(p, 0.06, 0.2));
          sun.t(K.lerp(0.2, 0.8, p) * W - 130, HZ + 60 - day * 420 - 130, 1, K.seg(p, 0.1, 0.2));
          c = K.ramp(MNT, p); if (c !== col.mnt) { col.mnt = c; mnt.el.style.color = c; }
          mnt.zoom(1 + 0.2 * p, cx, 600, cx, HZ + 4, 1);
          c = K.ramp(LAND, p); if (c !== col.land) { col.land = c; land.el.style.color = c; }
          land.t(0, HZ - 1, 1, 1);
          for (i = 0; i < marks.length; i++) {
            o = marks[i]; d = o.z - cam;
            if (d < 170 || d > 3000) { if (o.on) { o.on = false; mel[i].setAttribute("opacity", "0"); } continue; }
            if (!o.on) { o.on = true; mel[i].setAttribute("opacity", ".17"); }
            s = F / d; mel[i].setAttribute("transform", "translate(" + f(cx + o.X * xs * s) + " " + f(HZ + CH * s + bob * s * 0.3) + ") scale(" + s.toFixed(3) + ")");
          }
          for (i = 0; i < objs.length; i++) {
            o = objs[i]; d = o.z - cam;
            if (d < 140 || d > 3600) { o.L.t(0, 0, 1, 0); continue; }
            s = F / d;
            o.L.t(cx + o.X * s - o.bw * s / 2, HZ + CH * s + bob * s * 0.3 - o.bh * s, s / Q, K.seg(d, 3600, 2700) * K.seg(d, 140, 230));
          }
          S.veil(K.seg(p, 0.925, 0.985), S.pageBg);
          S.tone(p > 0.95 ? (S.pageDark ? "dark" : "light") : p > 0.24 && p < 0.8 ? "light" : "dark");
        }
      };
    }
  });
})();
