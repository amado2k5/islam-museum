/* islam.museum intro "book": how a book was made, as a line of stations along a workbench.
   Story: reeds and rags beaten to pulp; a sheet lifted from the vat and hung to dry; a reed pen and an inkwell; ruled
   lines and a geometric opening page; gold on the border; the gatherings sewn; a cover closed with its flap; the book laid
   on a shelf with the others. The camera stops at each station while it does its work. No lettering anywhere: the page
   carries ruled lines and geometry only. Nobody is drawn. */
(function () {
  var MI = window.MuseumIntro; if (!MI) return;
  var K = MI.kit, f = K.f, P = K.P, R = K.R, Ci = K.Ci, Ln = K.Ln, St = K.St;
  var D = 560, N = 8, P0 = 0.03, P1 = 0.91, PAPER = "#f6efdd", EDGE = "#d5c8a8", INK = "#1d2a33", GOLD = "#c9a23f", WOOD = "#8a6844", DARK = "#553a24", HIDE = "#7a2f2a", HIDES = ["#2f4a3a", "#1f3f5a", "#8a5a2e", "#5a2f4a", "#7a2f2a", "#3d3a36"];
  // A line that draws itself, and an ellipse.
  function line(d, col, sw) { return '<path data-d="" d="' + d + '" fill="none" stroke="' + (col || INK) + '" stroke-width="' + (sw || 2) + '" stroke-linecap="round" stroke-linejoin="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>'; }
  function oval(cx, cy, rx, ry, fill, extra) { return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="' + fill + '"' + (extra ? " " + extra : "") + "/>"; }
  // The page on its board: at the ruling station the ink draws itself; at the gilding station the ink is there and the gold arrives.
  function page(gold) {
    var ink = gold ? function (d, c, w) { return P(d, "none", St(c || INK, w || 2)); } : line, s = R(-172, 246, 344, 462, "#b08a5e", 'rx="8"') + R(-150, 266, 300, 420, PAPER, St(EDGE, 1.5)), y;
    if (gold) s += line("M-134 282H134V670H-134Z", GOLD, 9) + line("M-121 295H121V657H-121Z", GOLD, 2.5) + '<g data-o=".55" opacity="0">' + P(K.star(0, 385, 16, 68, 52, 0), GOLD) + P(K.khatim(0, 385, 36, 0), PAPER) + P(K.khatim(0, 385, 18, Math.PI / 8) + K.khatim(-96, 316, 9, 0) + K.khatim(96, 316, 9, 0) + K.khatim(-96, 454, 9, 0) + K.khatim(96, 454, 9, 0), GOLD) + "</g>" +
      oval(-202, 693, 22, 7, GOLD, 'stroke="' + DARK + '" stroke-width="2"') + Ln(-196, 690, -184, 600, DARK, 4) + Ln(-197, 690, -196, 676, GOLD, 5);
    s += ink("M-112 300H112V470H-112Z") + ink(K.star(0, 385, 16, 68, 52, 0)) + ink(K.khatim(0, 385, 36, 0));
    for (y = 506; y <= 646; y += 28) s += ink("M-112 " + y + "H112", INK, 1.5);
    return s;
  }
  var STATION = [
    function () { // reeds, rags, and the stone trough where the stamper beats them to pulp
      var s = "", i;
      for (i = -4; i <= 4; i++) s += P("M" + (-158 + i * 4) + " 700Q" + (-158 + i * 9) + " 520 " + (-160 + i * 17) + " 336", "none", St(i % 2 ? "#b9a25e" : "#8f9a52", 5)) + oval(-160 + i * 17, 322, 5, 17, "#a8894e", 'transform="rotate(' + i * 5 + " " + (-160 + i * 17) + ' 322)"');
      return s + R(-184, 560, 54, 12, DARK, 'rx="4"') + P("M-108 700c2 -44 34 -62 62 -54c26 -28 76 -8 80 26c18 4 26 16 22 28Z", "#c2cdd0") + P("M-92 700c6 -28 28 -38 48 -30l12 30Z", "#a05a4e") + P("M-34 700c2 -32 32 -44 54 -30l8 30Z", "#5f7f96") +
        R(46, 320, 14, 296, WOOD) + R(204, 320, 14, 296, WOOD) + R(34, 322, 196, 16, DARK, 'rx="3"') + R(34, 470, 196, 12, DARK, 'rx="3"') + P("M38 612h188l-18 88h-152Z", "#b8ad9a", St("#8a7f6c", 2)) + oval(132, 612, 94, 14, "#ece5d2", 'stroke="#8a7f6c" stroke-width="2"');
    },
    function () { // the vat, and the line where the sheets dry
      return Ln(92, 330, 92, 700, WOOD, 8) + Ln(214, 330, 214, 700, WOOD, 8) + Ln(84, 336, 222, 336, DARK, 3) + '<g data-o=".7" opacity="0">' + R(100, 338, 50, 76, PAPER, St(EDGE, 1.5)) + R(156, 338, 50, 76, PAPER, St(EDGE, 1.5)) + R(121, 332, 8, 12, DARK) + R(177, 332, 8, 12, DARK) + "</g>" +
        P("M-196 540h252l-18 160h-216Z", WOOD, St(DARK, 2)) + P("M-150 546l10 152M-104 548l6 150M-36 548l-6 150M10 546l-10 152M-70 548v150", "none", St(DARK, 1.5, ' opacity=".5"')) + P("M-192 584h244M-184 656h228", "none", St("#3a2a1c", 7)) + oval(-70, 540, 126, 15, "#cfe0dc", 'stroke="' + DARK + '" stroke-width="2"');
    },
    function () { // a sloped board with a fresh sheet, an inkwell, a cup of reed pens
      return P("M-36 700l44 -160h196l-44 160Z", "#b08a5e", St(DARK, 2)) + P("M0 682l32 -124h152l-32 124Z", PAPER, St(EDGE, 1.5)) + R(-92, 640, 40, 60, "#b5633f", 'rx="5"') + P("M-84 642l-10 -86M-72 642l2 -100M-62 642l14 -80", "none", St("#a8894e", 5)) +
        P("M-176 700c-16 -42 -2 -74 14 -80h52c16 6 30 38 14 80Z", "#2a7b88", St("#1b4f5a", 2)) + R(-158, 606, 44, 16, "#1b4f5a", 'rx="4"') + oval(-136, 607, 16, 4, INK) + P("M-172 662q36 12 72 0", "none", St("#e3c27a", 3));
    },
    function () { return page(false); },
    function () { return page(true); },
    function () { // five gatherings, spine towards us, and the thread that joins them
      var s = "", i, x, y, d;
      for (i = 0; i < 5; i++) { y = 664 - i * 36; s += R(-150, y, 300, 32, PAPER, St(EDGE, 1.5, ' rx="12"')) + P("M-138 " + (y + 9) + "h276M-140 " + (y + 16) + "h280M-138 " + (y + 23) + "h276", "none", St(EDGE, 1.2)); }
      for (x = -105; x <= 105; x += 70) { d = "M" + x + " 698"; for (i = 0; i < 10; i++) d += "l" + (i % 2 ? -10 : 10) + " -18"; s += line(d, "#a23b2e", 3.5); }
      return s + R(-216, 652, 40, 48, "#a23b2e", 'rx="4"') + R(-222, 646, 52, 8, WOOD) + R(-222, 698, 52, 6, WOOD) + '<g data-o=".05" opacity="0">' + Ln(120, 470, 190, 392, "#8a8f98", 3.5) + P("M105 518C120 480 96 462 124 468", "none", St("#a23b2e", 2)) + "</g>";
    },
    function () { // the binding: a stamped cover, and the flap that folds over from the fore-edge
      var FL = "M0 300H112L176 490L112 680H0Z", s = R(-96, 296, 286, 388, DARK, 'rx="5"') + R(182, 304, 10, 372, PAPER) + R(-90, 300, 270, 380, HIDE, 'rx="4"') + R(-74, 316, 238, 348, "none", St(GOLD, 2.5)) + R(-66, 324, 222, 332, "none", St(GOLD, 1)) +
        P(K.star(45, 490, 16, 64, 50, 0), GOLD) + P(K.khatim(45, 490, 36, 0), HIDE) + P(K.khatim(45, 490, 20, Math.PI / 8) + K.khatim(-52, 338, 12, 0) + K.khatim(142, 338, 12, 0) + K.khatim(-52, 642, 12, 0) + K.khatim(142, 642, 12, 0), GOLD);
      return s + '<g data-flap="" transform="translate(-90 0) scale(-1 1)">' + P(FL, "#c9a877", St(DARK, 2, ' data-in=""')) + '<g data-out="" opacity="0">' + P(FL, "#6a2824", St(GOLD, 2.5)) + P(K.khatim(74, 490, 30, 0), GOLD) + P(K.khatim(74, 490, 17, Math.PI / 8), "#6a2824") + "</g></g>";
    },
    function (wd) { // the shelves: books lie flat in stacks, their spines plain; one place is left on the middle shelf
      var r = K.rng(77), s = R(-142, 348, wd, 364, "#e9dcc0") + R(-142, 340, wd, 14, DARK), row, x, y, i, n, w, h;
      for (row = 0; row < 3; row++) {
        if (row < 2) s += R(-142, 460 + row * 120, wd, 12, WOOD);
        for (x = -130; x < wd - 142; x += 250) {
          y = 460 + row * 120; n = x < 0 && row === 1 ? 2 : 2 + Math.floor(r() * 2);
          for (i = 0; i < n; i++) { w = x < 0 && row === 1 ? 210 : 150 + r() * 70; h = x < 0 && row === 1 ? 36 : 24 + r() * 10; y -= h; s += R(x + 125 - w / 2, y, w, h - 2, HIDES[Math.floor(r() * 6)], 'rx="3"') + R(x + 137 - w / 2, y + 3, 5, h - 8, GOLD) + R(x + 108 + w / 2, y + 3, 5, h - 8, GOLD) + P(K.khatim(x + 125, y + h / 2 - 1, 5, 0), GOLD); }
        }
      }
      for (x = -142; x < wd; x += 250) s += R(x, 348, 12, 352, WOOD);
      return s;
    }
  ];
  MI.register("book", {
    cue: "side",
    caps: function () {
      var c = "mi-small mi-scrim", u = (P1 - P0) / N;
      return [{ i: 0, from: 0, to: 0.05, at: "top", cls: "mi-scrim" }, { i: 1, from: 0.08, to: P0 + 2 * u - 0.012, at: "top", cls: c }, { i: 2, from: P0 + 2 * u + 0.012, to: P0 + 4 * u - 0.012, at: "top", cls: c },
        { i: 3, from: P0 + 4 * u + 0.012, to: P0 + 6 * u - 0.012, at: "top", cls: c }, { i: 4, from: P0 + 6 * u + 0.012, to: 0.925, at: "top", cls: c }, { i: 5, from: 0.945, to: 1, at: "mid" }];
    },
    build: function (S) {
      var W = S.W, ks = S.portrait ? 1 : 1.2, TB = S.portrait ? 740 : 770, TY = TB - 700 * ks, DS = D * ks, AX = W >= 1100 ? W * 0.3 : W / 2, SW = (W - AX) / ks + 300, s = "", i, x;
      // every station is drawn for a bench at y = 700 and set on the real bench line, a little larger on wide screens
      function mk(w, h, html) { return S.layer({ w: w * ks, h: h * ks, html: K.G(html, "scale(" + ks + ")") }); }
      if (S.rtl) S.el.style.transform = "scaleX(-1)";
      S.bg("linear-gradient(#f6eedc 0%,#eadcbe 100%)"); S.tone("light");
      // the wall: arched windows with a plain lattice; it slides more slowly than the bench
      for (i = 0; i < 2; i++) { x = (i + 0.5) * W; s += P(K.arch(x, 600, 190, 330, "pointed"), "#cfe6ea", St("#c9b28a", 8)) + P("M" + f(x - 95) + " 360h190M" + f(x - 95) + " 440h190M" + f(x - 95) + " 520h190M" + f(x - 48) + " 290v310M" + f(x) + " 270v330M" + f(x + 48) + " 290v310", "none", St("#c9b28a", 4)); }
      var wall = S.layer({ w: 2 * W, html: s });
      s = R(0, 0, 2 * W, 26, "#b08a5e") + R(0, 26, 2 * W, 280, "#8a6844") + R(0, 26, 2 * W, 8, DARK, 'opacity=".35"');
      for (x = 0; x < 2 * W; x += W / Math.ceil(W / 280)) s += R(x, 34, 4, 270, DARK, 'opacity=".3"') + Ci(x + W / Math.ceil(W / 280) / 2, 110, 9, "#c9a23f");
      var bench = S.layer({ w: 2 * W, h: 306, html: s });
      // things that move on their own layers: the stamper, the paper mould, the pen, and the finished book
      var stamper = mk(60, 280, R(22, 0, 16, 230, WOOD) + R(4, 222, 52, 58, DARK, 'rx="6"') + R(4, 262, 52, 8, "#3a3a3a"));
      var mould = mk(240, 170, P("M40 170v22M120 170v34M190 170v18", "none", St("#9fc4c0", 3)) + R(0, 0, 240, 170, "#a37c4c", St(DARK, 2)) + R(14, 14, 212, 142, "#efe9d8") + P("M60 14v142M120 14v142M180 14v142", "none", St("#a37c4c", 1.5, ' opacity=".4"')));
      var st = STATION.map(function (fn, k) {
        var L = mk(k === 7 ? SW + 230 : 460, 1000, K.G(fn(SW), "translate(230 0)"));
        return { L: L, t: -1, d: L.qa("[data-d]"), o: L.qa("[data-o]") };
      });
      var flap = st[6].L.q("[data-flap]"), fin = st[6].L.q("[data-in]"), fout = st[6].L.q("[data-out]"), side = 0;
      var pen = mk(200, 200, P("M6 194L20 160L150 20L176 46L40 180Z", "#a8894e") + P("M6 194L20 160L40 180Z", INK) + P("M150 20L164 6L190 32L176 46Z", DARK));
      var tome = mk(220, 42, R(0, 0, 220, 40, HIDE, 'rx="3"') + R(12, 3, 5, 32, GOLD) + R(203, 3, 5, 32, GOLD) + P(K.khatim(110, 20, 7, 0), GOLD));
      return {
        update: function (p) {
          var u = K.seg(p, P0, P1) * N, k = Math.min(N - 1, Math.floor(u)), loc = u - k, cam = DS * (k + (k < N - 1 ? K.io(K.seg(loc, 0.72, 1)) : 0)), ox = AX - cam, q, j, t, n, e, v;
          wall.t(-((cam * 0.5) % W), TB - 730, 1, 1); bench.t(-(cam % W), TB, 1, 1);
          for (i = 0; i < N; i++) {
            q = st[i]; x = i * DS + ox - 230 * ks;
            if (x > W + 20 || x + q.L.w < -20) { q.L.t(0, 0, 1, 0); continue; }
            q.L.t(x, TY, 1, 1);
            t = i < k ? 1 : i > k ? 0 : K.seg(loc, 0.04, 0.7);
            if (t === q.t) continue;
            q.t = t; n = q.d.length;
            for (j = 0; j < n; j++) q.d[j].setAttribute("stroke-dashoffset", (1 - K.seg(t, j / n, (j + 1) / n)).toFixed(3));
            for (j = 0; j < q.o.length; j++) q.o[j].setAttribute("opacity", K.seg(t, +q.o[j].getAttribute("data-o"), +q.o[j].getAttribute("data-o") + 0.25).toFixed(2));
            if (i === 6) { e = K.lerp(-1, 1, K.io(K.seg(t, 0.1, 0.9))); flap.setAttribute("transform", "translate(-90 0) scale(" + e.toFixed(3) + " 1)"); v = e > 0 ? 1 : 0; if (v !== side) { side = v; fin.setAttribute("opacity", 1 - v); fout.setAttribute("opacity", v); } }
          }
          // the stamper rises and falls with the scroll; the mould lifts its sheet out of the vat; the pen dips, then crosses to the page
          x = ox + 102 * ks; if (x < -80) stamper.t(0, 0, 1, 0); else stamper.t(x, TY + ks * (326 - 96 * Math.abs(Math.sin(p * 150)) * (1 - K.seg(p, 0.15, 0.2))), 1, 1);
          x = DS + ox - 190 * ks; if (x > W || x < -300) mould.t(0, 0, 1, 0); else mould.t(x, TY + ks * K.lerp(562, 346, K.io(K.seg(st[1].t, 0.05, 0.6))), 1, 1);
          x = 2 * DS + ox; t = st[2].t; e = K.io(K.seg(t, 0.35, 0.85));
          if (x > W + 200 || x < -300) pen.t(0, 0, 1, 0); else pen.t(x + ks * (K.lerp(-136, 44, e) - 6), TY + ks * (K.lerp(604, 596, e) + 16 * Math.sin(Math.PI * K.seg(t, 0.05, 0.3)) - 90 * Math.sin(Math.PI * e) - 194), 1, 1);
          x = 7 * DS + ox; t = st[7].t; e = K.out(K.seg(t, 0.1, 0.8));
          tome.t(x + ks * K.lerp(-330, -115, e), TY + ks * K.lerp(330, 468, e), 1, K.seg(t, 0.08, 0.2));
          S.veil(K.seg(p, 0.935, 0.99), S.pageBg);
          S.tone(p > 0.96 && S.pageDark ? "dark" : "light");
        }
      };
    }
  });
})();
