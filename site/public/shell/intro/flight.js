/* islam.museum intro "flight": a carrier pigeon's flight, seen from straight above. The bird stays near the middle and the land passes under it.
   Story: it leaves a tower roof; fields, a river, a walled town, the desert and a coast go by, clouds drift between the bird and the
   ground, the day turns to evening; it comes down on a dovecote tower in another city. Down the screen is forward. */
(function () {
  var MI = window.MuseumIntro; if (!MI) return;
  var K = MI.kit, f = K.f, P = K.P, R = K.R, Ci = K.Ci, Ln = K.Ln, G = K.G, BY = 470, Y0 = 440, END = 6180, LIT = "#ffd98a";
  var ROOF = ["#eadfc4", "#dcc7a0", "#cfb48a", "#e6d2ad", "#c9a878"], CROP = ["#8fae5a", "#b9c46a", "#d9c46a", "#7a9e52", "#c9b060", "#9cb86a"];
  var DUSK = [[0, "#ffa040"], [0.62, "#ff9440"], [0.74, "#e2603c"], [0.84, "#5a3478"], [1, "#1c2462"]];
  function ell(x, y, rx, ry, fill, extra) { return '<ellipse cx="' + f(x) + '" cy="' + f(y) + '" rx="' + rx + '" ry="' + ry + '" fill="' + fill + '"' + (extra ? " " + extra : "") + "/>"; }
  // Flat roofs seen from above, some with a courtyard or a small dome, leaving a square free round (ox, oy). Returns [roofs, lights].
  function roofs(r, W, y0, y1, ox, oy, pal) {
    var s = "", lit = "", x, y, w, h, k;
    for (y = y0; y < y1; y += 132) for (x = -50 + (Math.round(y / 132) % 2) * 60; x < W; x += 150) {
      w = 100 + r() * 34; h = 86 + r() * 30; k = r();
      if (Math.abs(x + w / 2 - ox) < 250 && Math.abs(y + h / 2 - oy) < 245) continue;
      s += R(x + 8, y + 10, w, h, "#000000", 'opacity=".15"') + R(x, y, w, h, pal[Math.floor(r() * pal.length)], K.St("#a08660", 1.5));
      if (k < 0.3) s += R(x + w * 0.28, y + h * 0.28, w * 0.44, h * 0.44, "#b39a70") + Ci(x + w / 2, y + h / 2, 9, "#4f8a66");
      else if (k < 0.48) s += Ci(x + w / 2, y + h / 2, 23, k < 0.4 ? "#3fa7a3" : "#c5a059", K.St("#8c6d3b", 2));
      lit += Ci(x + w * 0.2, y + h + 6, 13, LIT, 'opacity=".3"') + Ci(x + w * 0.2, y + h + 6, 4.5, LIT) + (k > 0.5 ? Ci(x + w + 6, y + h * 0.4, 4.5, LIT) : "");
    }
    return [s, lit];
  }
  // A round tower in its square, from above: the first has a flat roof with merlons, the dovecote has rings of pigeon-holes and a dome.
  function tower(x, y, dove) {
    var s = Ci(x, y, 196, "#e2d3b0") + P(K.khatim(x, y, 182, 0), "none", K.St("#c9b488", 3)) + Ci(x + 50, y + 66, 124, "#000000", 'opacity=".22"') + Ci(x, y, 122, dove ? "#efe6d2" : "#b98a5e", K.St("#8c6d3b", 4));
    if (!dove) return s + Ci(x, y, 108, "none", K.St("#8c6d3b", 18, ' stroke-dasharray="17 13.2" stroke-linecap="butt"')) + Ci(x, y, 94, "#dcc49a") + P(K.khatim(x, y, 62, 0), "#c9a878") + P(K.khatim(x, y, 34, Math.PI / 8), "#b98a5e");
    return s + Ci(x, y, 104, "none", K.St("#5a4636", 10, ' stroke-dasharray="1 20.8"')) + Ci(x, y, 85, "none", K.St("#5a4636", 9, ' stroke-dasharray="1 18.07"')) + Ci(x, y, 66, "#2a8a90", K.St("#e3c27a", 4)) + Ci(x - 17, y - 19, 22, "#ffffff", 'opacity=".2"') + Ci(x, y, 7, "#e3c27a");
  }
  // A small sailing boat from above, bow to +x, with its wake.
  function boat(x, y, rot, s) { return G(P("M-62 30Q-42 0 -62 -30M-84 22Q-68 0 -84 -22", "none", K.St("#ffffff", 3, ' opacity=".55"')) + P("M-38 0C-30 -17 20 -17 46 0C20 17 -30 17 -38 0Z", "#5a3c26") + P("M-14 -10L26 0L-14 10Z", "#f6efdc") + Ln(-14, -12, -14, 12, "#3a2616", 2.5), K.at(x, y, s, rot)); }
  // The pigeon from above, head down the screen. `col` draws it in one colour, for its shadow.
  function bird(col) {
    function wing(k) {
      return '<g data-w="' + k * 14 + '">' + P("M0 18C" + 40 * k + " 38 " + 100 * k + " 30 " + 130 * k + " -10C" + 106 * k + " -4 " + 88 * k + " -10 " + 74 * k + " -22C" + 50 * k + " -17 " + 22 * k + " -27 0 -22Z", col || "#d8dce1") +
        (col ? "" : P("M" + 130 * k + " -10C" + 108 * k + " -4 " + 94 * k + " -9 " + 82 * k + " -17L" + 100 * k + " 14Z", "#7d8792") + P("M" + 26 * k + " -13L" + 96 * k + " 0M" + 22 * k + " -2L" + 86 * k + " 12", "none", K.St("#59636e", 5))) + "</g>";
    }
    return P("M-20 -46L-30 -92Q0 -104 30 -92L20 -46Z", col || "#aab2bb") + (col ? "" : P("M-27 -83Q0 -93 27 -83", "none", K.St("#59636e", 6))) + wing(-1) + wing(1) + ell(0, 0, 25, 56, col || "#eceae6") +
      Ci(0, 52, 15, col || "#b9c1ca") + (col ? "" : P("M-17 41Q0 52 17 41L14 30Q0 38 -14 30Z", "#5f8f80") + P("M-4 65L0 77L4 65Z", "#e0a060") + R(-5, -46, 10, 17, "#b5633f", 'rx="3"'));
  }
  function puff(r, w) { var s = "", u = "", i, a, x, y, q; for (i = 0; i < 10; i++) { a = r() * K.TAU; x = w / 2 + Math.cos(a) * w * 0.3 * r(); y = w * 0.3 + Math.sin(a) * w * 0.12 * r(); q = w * (0.11 + r() * 0.1); u += Ci(x + 5, y + 9, q, "#d5dde8"); s += Ci(x, y, q, "#ffffff"); } return u + s; }
  function spin(L, ox, oy, s, rot, cx, cy, op) { var a = rot * Math.PI / 180, c = Math.cos(a), n = Math.sin(a); L.t(ox - s * (cx * c - cy * n), oy - s * (cx * n + cy * c), s, op, rot); }
  // The land in strips, each [top, height, drawing]; a strip's wavy top edge lies over the strip before it.
  var LAND = [
    [0, 1000, function (W, r, cx) { return R(0, 0, W, 1000, "#d3bf98") + roofs(r, W, 0, 1000, cx, Y0, ROOF)[0] + tower(cx, Y0); }],
    [840, 1240, function (W, r, cx) { // fields, a water channel with trees, the road
      var s = P(K.ridge(W, 40, 16, 3, 1240), "#a8b574"), n = Math.max(3, Math.round(W / 190)), cw = W / n, i, j, k, x, y;
      for (j = 0; j < 6; j++) for (i = 0; i < n; i++) {
        x = i * cw + 8 + r() * 10; y = 96 + j * 186 + r() * 14;
        s += P("M" + f(x) + " " + f(y) + "L" + f(x + cw - 18 - r() * 12) + " " + f(y + r() * 14) + "L" + f(x + cw - 16) + " " + f(y + 164 - r() * 10) + "L" + f(x + r() * 12) + " " + f(y + 166) + "Z", CROP[Math.floor(r() * 6)]);
        if (r() > 0.45) for (k = 1; k < 6; k++) s += Ln(x + 10, y + k * 27, x + cw - 28, y + k * 27 + 4, "#000000", 2, 'opacity=".1"');
      }
      s += Ln(0, 630, W, 700, "#3f9aa0", 10) + P("M" + cx + " 30C" + cx + " 500 " + f(W * 0.6) + " 700 " + f(W * 0.6) + " 1240", "none", K.St("#eadcb8", 22));
      for (i = 0; i < n * 4; i++) { x = (i + r()) * W / (n * 4); s += Ci(x + 5, 622 + 70 * x / W, 11, "#000000", 'opacity=".15"') + Ci(x, 614 + 70 * x / W, 9 + r() * 5, i % 3 ? "#4f8a66" : "#3d7a5a"); }
      return s + ell(W * 0.3, 380, 170, 90, "#000000", 'opacity=".08"');
    }],
    [1960, 760, function (W, r) { // the river, boats on it, the bridge
      var s = P(K.ridge(W, 40, 14, 5, 760), "#9fb070"), a = "", b = "", i, c, bx = W * 0.6;
      for (i = 0; i <= 24; i++) { c = 340 + 70 * Math.sin(i / 24 * 5 + 1); a += (i ? "L" : "M") + f(W * i / 24) + " " + f(c - 86 - 14 * Math.sin(i * 0.9)); b = "L" + f(W * i / 24) + " " + f(c + 86 + 14 * Math.cos(i * 0.7)) + b; }
      s += P(a + b + "Z", "#e6d6a8", K.St("#e6d6a8", 28)) + P(a + b + "Z", "#3f9aa0") + P(a, "none", K.St("#bfe6e0", 4, ' opacity=".7"')) + boat(W * 0.2, 372, -14, 1) + boat(W * 0.86, 372, 170, 0.9) + (W > 900 ? boat(W * 0.42, 300, 8, 0.8) : "");
      s += R(bx - 11, 0, 22, 760, "#eadcb8") + R(bx - 15, 150, 46, 290, "#000000", 'opacity=".18"') + R(bx - 23, 150, 46, 290, "#d9c7a3", K.St("#a37c4c", 3));
      for (i = 0; i < 4; i++) s += R(bx - 33, 196 + i * 62, 66, 13, "#b98a5e");
      for (i = 0; i < W / 26; i++) { c = r() * W; a = r() > 0.5 ? 90 + r() * 110 : 500 + r() * 220; if (Math.abs(c - bx) > 40) s += Ci(c + 4, a + 6, 10, "#000000", 'opacity=".14"') + Ci(c, a, 8 + r() * 6, i % 2 ? "#4f8a66" : "#3d7a5a"); }
      return s;
    }],
    [2640, 980, function (W, r, cx) { // a walled town among orchards, then the land dries out
      var RT = Math.min(300, W * 0.4), ty = 440, s = P(K.ridge(W, 40, 14, 7, 980), "#a9b272") + P(K.ridge(W, 800, 30, 8, 980), "#e3c58c"), i, a, x, y, d;
      s += P("M" + f(W * 0.6) + " 0C" + f(W * 0.6) + " 90 " + cx + " 60 " + cx + " 150V780C" + cx + " 880 " + f(W * 0.45) + " 900 " + f(W * 0.45) + " 980", "none", K.St("#eadcb8", 22));
      for (i = 0; i < 46; i++) { x = r() * W; y = 90 + r() * 660; if (Math.abs(x - cx) > 40 && (x - cx) * (x - cx) + (y - ty) * (y - ty) > (RT + 40) * (RT + 40)) s += Ci(x, y, 9 + r() * 6, i % 2 ? "#4f8a66" : "#3d7a5a"); }
      s += Ci(cx + 16, ty + 20, RT + 10, "#000000", 'opacity=".18"') + Ci(cx, ty, RT, "#ead9b4", K.St("#a37c4c", 20));
      for (i = 0; i < 16; i++) { a = i * K.TAU / 16 + 0.2; s += Ci(cx + Math.cos(a) * RT, ty + Math.sin(a) * RT, 19, "#b98a5e", K.St("#8c6d3b", 2)); }
      for (x = -RT; x < RT; x += 58) for (y = -RT; y < RT; y += 58) { d = Math.sqrt((x + 24) * (x + 24) + (y + 24) * (y + 24)); if (d > RT - 54 || d < 110 || Math.abs(x + 24) < 30) { r(); continue; } s += R(cx + x, ty + y, 44 + r() * 8, 44 + r() * 8, ROOF[Math.floor(r() * 5)], K.St("#a08660", 1)); }
      return s + R(cx - 10, ty - RT, 20, 2 * RT, "#dccba4") + R(cx - 16, ty - RT - 16, 32, 32, "#e3c27a", K.St("#8c6d3b", 3)) + R(cx - 16, ty + RT - 16, 32, 32, "#e3c27a", K.St("#8c6d3b", 3)) +
        R(cx - 78, ty - 78, 156, 156, "#d9c7a3", K.St("#a37c4c", 3)) + R(cx - 50, ty - 50, 100, 100, "#2f6b4f") + R(cx - 50, ty - 5, 100, 10, "#3fa7a3") + R(cx - 5, ty - 50, 10, 100, "#3fa7a3") + Ci(cx, ty - 64, 20, "#3fa7a3", K.St("#8c6d3b", 2)) + Ci(cx + 64, ty + 64, 9, "#e3c27a", K.St("#8c6d3b", 2));
    }],
    [3540, 1240, function (W, r) { // the desert: dunes, a caravan track, an oasis
      var s = P(K.ridge(W, 40, 20, 9, 1240), "#e3c58c"), i, ox = W * 0.24, a;
      for (i = 0; i < Math.round(W / 80) + 7; i++) s += G(P("M-100 10Q0 -86 100 10Q0 -30 -100 10Z", "#f3dfae") + P("M-100 10Q0 -30 100 10Q0 12 -100 10Z", "#c7a56e"), K.at(r() * W, 130 + r() * 1040, 0.6 + r() * 1.1, -24 + r() * 48));
      s += P("M" + f(W * 0.45) + " 0C" + f(W * 0.2) + " 320 " + f(W * 0.82) + " 760 " + f(W * 0.5) + " 1240", "none", K.St("#a8854f", 6, ' stroke-dasharray="2 15"')) + ell(ox, 590, 78, 50, "#7fa25e") + ell(ox + 6, 594, 40, 22, "#3fa7a3");
      for (i = 0; i < 7; i++) { a = i * 0.9; s += P(K.star(ox + Math.cos(a) * 62, 590 + Math.sin(a) * 40, 7, 19, 5, a), "#2f6b4f"); }
      return s + ell(W * 0.7, 300, 190, 100, "#000000", 'opacity=".07"') + ell(W * 0.4, 960, 150, 80, "#000000", 'opacity=".07"');
    }],
    [4700, 900, function (W, r) { // the coast: sand, surf, small ships on the water
      var s = P(K.ridge(W, 40, 16, 11, 900), "#ecd6a0") + P(K.ridge(W, 296, 38, 13, 900), "#f8eed6") + P(K.ridge(W, 330, 38, 13, 960), "#6cc4c0", K.St("#ffffff", 6, ' stroke-opacity=".75"')) + P(K.ridge(W, 410, 44, 14, 960), "#2f8f9a", K.St("#ffffff", 2, ' stroke-opacity=".3"')) + P(K.ridge(W, 540, 30, 15, 900), "#237a8a"), i;
      for (i = 0; i < 4; i++) s += boat(W * (0.14 + 0.24 * i) + r() * 40, 520 + r() * 260, (i % 2 ? 150 : -30) + r() * 50, 1.15);
      return s;
    }]
  ];
  MI.register("flight", {
    caps: [{ i: 0, from: 0, to: 0.085, at: "top", cls: "mi-scrim mi-strong" }, { i: 1, from: 0.18, to: 0.36, at: "top", cls: "mi-small mi-scrim mi-strong" }, { i: 2, from: 0.43, to: 0.59, at: "top", cls: "mi-small mi-scrim mi-strong" },
      { i: 3, from: 0.64, to: 0.77, at: "top", cls: "mi-small mi-scrim mi-strong" }, { i: 4, from: 0.83, to: 0.925, at: "top", cls: "mi-small mi-scrim mi-strong" }, { i: 5, from: 0.945, to: 1, at: "mid" }],
    build: function (S) {
      var W = S.W, cx = W / 2, pt = S.portrait, bz = pt ? 0.62 : 0.94, r = K.rng(8128), i, s, t, eveNow = "", wingNow = "";
      S.bg("#d3bf98");
      var segs = LAND.map(function (q) { return { y: q[0], h: q[1], L: S.layer({ h: q[1], html: q[2](W, r, cx) }) }; });
      // the other city: the harbour, the roofs, the dovecote with a few birds on its rim
      t = roofs(r, W, 340, 1300, cx, 660, ["#f4ecd8", "#e9dcc0", "#d9b08a", "#f0e2c4", "#c98f6a"]);
      s = R(0, 0, W, 1300, "#237a8a") + P(K.ridge(W, 252, 20, 17, 1340), "#6cc4c0", K.St("#ffffff", 5, ' stroke-opacity=".7"')) + P(K.ridge(W, 290, 16, 18, 1300), "#d8c8a0");
      for (i = 0; i < 3; i++) s += R(W * (0.2 + 0.3 * i) - 9, 160, 18, 140, "#b98a5e") + boat(W * (0.2 + 0.3 * i) + 36, 196, 90, 0.9);
      s += t[0] + tower(cx, 660, 1);
      for (i = 0; i < 6; i++) s += ell(cx + Math.cos(i * 1.05 + 0.4) * 120, 660 + Math.sin(i * 1.05 + 0.4) * 120, 8, 5.5, "#ffffff", 'transform="rotate(' + f(i * 60 + 113) + " " + f(cx + Math.cos(i * 1.05 + 0.4) * 120) + " " + f(660 + Math.sin(i * 1.05 + 0.4) * 120) + ')"');
      segs.push({ y: 5520, h: 1300, L: S.layer({ h: 1300, html: s }) });
      var clouds = [[1300, 0.16], [1750, 0.62], [2500, 0.3], [3300, 0.72], [3900, 0.1], [4500, 0.56], [5150, 0.34]].map(function (q) { var w = 300 + r() * 180; return { y: q[0], x: q[1] * W - w / 2, k: 1.5, o: 0.93, L: S.layer({ w: w, h: w * 0.6, html: puff(r, w) }) }; });
      // evening: one wash of colour over the land, and the lights of the city above it
      var eve = S.layer({ html: R(0, 0, W, 1000, "currentColor") });
      var lights = S.layer({ h: 1300, html: t[1] + Ci(cx, 660, 30, LIT, 'opacity=".35"') });
      var shade = S.layer({ w: 480, h: 384, html: G(bird("#0a141c"), "translate(240 192) scale(1.6)") }), body = S.layer({ w: 480, h: 384, html: G(bird(), "translate(240 192) scale(1.6)") });
      var wings = shade.qa("[data-w]").concat(body.qa("[data-w]"));
      [[2900, 0.7], [4250, 0.25]].forEach(function (q) { clouds.push({ y: q[0], x: q[1] * W - 380, k: 2.4, o: 0.5, L: S.layer({ w: 760, h: 456, html: puff(r, 760) }) }); });
      return {
        update: function (p) {
          var cam = Y0 + (END - Y0) * K.io(K.seg(p, 0.05, 0.9)), alt = K.io(K.seg(p, 0.03, 0.13)) * (1 - K.io(K.seg(p, 0.82, 0.915))), o, y, c, bx = cx + Math.sin(cam / 620) * W * 0.06 * alt, rot = -Math.cos(cam / 620) * 7 * alt, z = bz * K.lerp(0.7, 1, alt);
          for (i = 0; i < segs.length; i++) { o = segs[i]; y = BY + o.y - cam; if (y > 1000 || y + o.h < 0) o.L.t(0, 0, 1, 0); else o.L.t(0, y, 1, 1); }
          for (i = 0; i < clouds.length; i++) { o = clouds[i]; y = BY + (o.y - cam) * o.k - o.L.h / 2; if (y > 1000 || y + o.L.h < 0) o.L.t(0, 0, 1, 0); else o.L.t(o.x, y, 1, o.o); }
          c = K.ramp(DUSK, p); if (c !== eveNow) { eveNow = c; eve.el.style.color = c; }
          eve.t(0, 0, 1, 0.62 * K.seg(p, 0.5, 0.92));
          y = BY + 5520 - cam; lights.t(0, y, 1, y < 1000 ? K.seg(p, 0.74, 0.88) : 0);
          spin(shade, bx + 10 + 70 * alt, BY + 12 + 100 * alt, z * K.lerp(1, 0.82, alt), rot, 240, 192, 0.24);
          spin(body, bx, BY, z, rot, 240, 192, 1);
          c = K.lerp(0.38, 0.72 + 0.28 * Math.sin(cam / 26), alt).toFixed(2);
          if (c !== wingNow) { wingNow = c; for (i = 0; i < 4; i++) wings[i].setAttribute("transform", "translate(" + wings[i].getAttribute("data-w") + " 4) scale(" + c + " 1)"); }
          S.veil(K.seg(p, 0.925, 0.98), S.pageBg);
          S.tone(p > 0.955 ? (S.pageDark ? "dark" : "light") : p > 0.8 ? "dark" : "light");
        }
      };
    }
  });
})();
