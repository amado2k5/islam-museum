/* islam.museum intro "city": a city is founded on a river bank and grows as you scroll.
   Story: empty land, pegs and cords for the plan, the wall and its gate, houses, a mosque, then a market, a bridge and
   gardens; at dusk the lamps are lit and the skyline glows. An invented city; nobody is drawn. */
(function () {
  var MI = window.MuseumIntro; if (!MI) return;
  var K = MI.kit, f = K.f, P = K.P, R = K.R, Ci = K.Ci, Ln = K.Ln, A0 = 0.07, STEP = 0.135, LEN = 0.12, OX = 2200, OY = 1100, GOLD = "#c5a059", LIT = "#ffd98a", WOOD = "#5a3a26";
  var SKY = [[0, "#56527f"], [0.1, "#86b9d6"], [0.72, "#9cc7dc"], [0.8, "#c98a7a"], [0.9, "#232a5c"], [1, "#1b2148"]];
  var LOW = [[0, "#f2b98a"], [0.1, "#f3e3c3"], [0.72, "#f0e6c8"], [0.8, "#f8c27a"], [0.9, "#b0607a"], [1, "#6a4a6a"]];
  // The city's colours by day (a b d stone, w wall, l land, r river, t tile, g green, e edges); dawn and dusk are mixed from them.
  var PAL = { a: "#efe0c2", b: "#dcc59c", d: "#cfa878", w: "#c9a66f", l: "#d8bd8a", r: "#6fb3c0", t: "#2a8a90", g: "#3d7a5a", e: "#a37c4c" };
  // On a tall screen the view moves across the city as it grows: [scroll, zoom, x].
  var CAM = [[0, 2, 30], [0.2, 2, 0], [0.34, 1.75, 0], [0.47, 1.5, -60], [0.56, 1.3, -290], [0.61, 1.3, -290], [0.7, 1.25, 330], [0.745, 1.25, 330], [0.84, 1, 20], [1, 1, 20]];
  function v(k) { return "var(--" + k + ")"; }
  function mer(x0, x1, top, k) { var d = "", q; for (q = x0 + 3; q < x1 - 8; q += 19) d += "M" + f(q) + " " + top + "v-11h11v11Z"; return P(d, v(k)); }
  function glow(x, y, rr) { return Ci(x, y, rr * 3.6, LIT, 'opacity=".3"') + Ci(x, y, rr, "#fff3c9"); }
  function block(x0, top, k, i) { return '<g data-w="' + i + '">' + R(x0, top, 59, 28 - top, v(k)) + mer(x0, x0 + 58, top, k) + Ln(x0, top + 16, x0 + 58, top + 16, v("e"), 1.5, 'opacity=".5"') + "</g>"; }
  function peg(x, y) { return Ln(x, y, x, y - 20, WOOD, 3.5) + P("M" + f(x) + " " + (y - 20) + "l11 4l-11 5Z", "#b5412f"); }
  function stall(x, col) {
    return '<g data-m="">' + P("M" + (x + 4) + " 64V22M" + (x + 42) + " 64V22", "none", K.St(WOOD, 2.5)) + P("M" + (x - 4) + " 27L" + (x + 4) + " 2H" + (x + 42) + "L" + (x + 50) + " 27Z", col) +
      P("M" + (x + 15) + " 27l3 -25h10l3 25Z", "#f1e6cf", 'opacity=".85"') + R(x + 8, 46, 30, 18, v("d")) + Ci(x + 16, 44, 5, "#e0a526") + Ci(x + 30, 44, 5, "#b5412f") + "</g>";
  }
  MI.register("city", {
    caps: function () {
      return [[0, 0.06], [0.078, 0.195], [0.22, 0.455], [0.49, 0.73], [0.762, 0.9], [0.95, 1]].map(function (c, n) { return { i: n, from: c[0], to: c[1], at: n > 4 ? "mid" : "top", cls: n > 4 ? "" : n ? "mi-small mi-scrim" : "mi-scrim" }; });
    },
    build: function (S) {
      var W = S.W, cx = W / 2, bs = Math.min(1, W / 1180), tour = S.portrait, r = K.rng(7421), i, j, x, y, q, w, h, k, s, d = "", pegs = "", hs = ["", ""], win = "", mwin = "", gard = "", lamps = "", ramps = {};
      for (k in PAL) ramps[k] = [[0, K.mix(PAL[k], "#8a5a86", 0.3)], [0.12, PAL[k]], [0.75, PAL[k]], [0.88, K.mix(PAL[k], "#1c2356", 0.68)], [1, K.mix(PAL[k], "#1c2356", 0.68)]];
      // the land, the river that bends round it, a boat at its mooring
      s = R(-2200, 78, 4400, 720, v("r")) + R(300, -2, 290, 84, v("r")) + P("M-2200 0H304C326 6 336 40 346 84H-2200ZM2200 0H586C564 6 554 40 544 84H2200Z", v("l")) + P("M-2200 84H346M544 84H2200", "none", K.St(v("e"), 3, ' opacity=".5"'));
      for (i = 0; i < 30; i++) d += "M" + f(-1500 + r() * 3000) + " " + f(104 + r() * 380) + "h" + f(30 + r() * 70);
      s += P(d, "none", K.St("#ffffff", 2.5, ' opacity=".28"')) + '<g transform="translate(-196 132)"><g class="mi-bob">' + K.dhow(0, 0, 0.8, WOOD, "#f1e6cf") + "</g></g>";
      [-1010, -640, -160, 196, 700, 1080].forEach(function (px, n) { s += K.palm(px, 2, 170 + n % 3 * 26, n % 2 ? 0.3 : -0.3, v("g")); });
      // 1 the plan: pegs and cords on the ground
      for (x = -400, d = "M-400 10H280M-424 50H297"; x <= 280; x += 85) { d += "M" + x + " 10L" + f(x * 1.06) + " 50"; pegs += peg(x, 10) + peg(x * 1.06, 50); }
      s += '<g data-plan="">' + P(d, "none", K.St("#7a4a2a", 3, ' data-cord="" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"')) + '<g data-pegs="">' + pegs + "</g></g>";
      // 3 houses in two rows, on plots that leave room for the mosque and the gate
      for (j = 1; j >= 0; j--) for (x = -1390 - j * 30; x < 292; x += w) {
        w = 56 + r() * 44; h = 98 + r() * 96 + j * 74; q = r(); k = "abd".charAt(r() * 3 | 0);
        if ((x + w > -524 && x < -206) || (!j && x + w > -124 && x < 124)) continue;
        hs[j] += '<g data-h="' + f(r() * 0.7) + '">' + R(x, -h, w + 1, h, v(k)) + (q < 0.3 ? P(K.dome(x + w / 2, -h, w * 0.56, w * 0.32, "round"), v(k)) : q < 0.6 ? mer(x, x + w, -h, k) : R(x + w * 0.2, -h - 22, w * 0.45, 22, v(k))) +
          P("M" + f(x) + " 0V" + f(-h) + "h" + f(w), "none", K.St(v("e"), 1.5, ' opacity=".55"')) + "</g>";
        for (y = -h + 34; y < (j ? -236 : -70); y += 38) for (q = x + 14; q < x + w - 8; q += 24) if (r() > 0.35) win += K.arch(q, y, 9, 18, "round");
      }
      // 4 the mosque: hall, dome and minaret, revealed from the ground up
      s += '<g opacity=".6">' + hs[1] + "</g>" + hs[0] + '<clipPath id="mi-city-m"><rect data-cm="" x="-536" y="0" width="340" height="0"/></clipPath><g clip-path="url(#mi-city-m)">' + K.minaret(-492, 0, 46, 440, "mamluk", v("a")) +
        R(-440, -166, 228, 166, v("a")) + mer(-440, -212, -166, "a") + R(-440, -148, 228, 8, v("t")) + R(-390, -196, 128, 30, v("b")) + P(K.dome(-326, -194, 150, 116, "point"), v("t")) + K.finial(-326, -306, 44, GOLD) + "</g>";
      for (i = 0; i < 5; i++) mwin += K.arch(-410 + i * 42, -84, 16, 44, "pointed") + (i < 4 ? K.arch(-365 + i * 26, -172, 9, 17, "round") : "");
      // 2 the wall, its towers and the gate
      for (i = 0; i < 22; i++) s += block(-174 - i * 58, i % 5 === 4 ? -104 : -62, i % 5 === 4 ? "b" : "w", i);
      s += block(116, -62, "w", 0) + block(174, -62, "w", 1) + block(232, -104, "b", 2) +
        '<g data-gate="">' + R(-116, -186, 50, 214, v("b")) + R(66, -186, 50, 214, v("b")) + mer(-116, -66, -186, "b") + mer(66, 116, -186, "b") + R(-68, -150, 136, 178, v("a")) + mer(-68, 68, -150, "a") +
        R(-68, -136, 136, 10, v("t")) + P(K.khatim(0, -113, 9, 0), GOLD) + P(K.arch(0, 28, 94, 130, "pointed"), "none", K.St(v("e"), 3)) + "</g>";
      win += K.arch(-91, -128, 12, 28, "round") + K.arch(91, -128, 12, 28, "round");
      // 5 the market under its awnings, the bridge with its lamp posts, the gardens on the far bank
      [-292, -236, -180, 124, 178].forEach(function (px, n) { s += stall(px, ["#b5412f", "#2a8a90", GOLD, "#7b3f6a", "#b5633f"][n]); lamps += glow(px + 23, 36, 3); });
      [[330, 17], [407, 4], [483, 4], [560, 17]].forEach(function (b) { gard += Ln(b[0], b[1], b[0], b[1] - 26, v("e"), 2.5); lamps += glow(b[0], b[1] - 28, 3.4); });
      s += '<clipPath id="mi-city-b"><rect data-cb="" x="286" y="-60" width="0" height="160"/></clipPath><g clip-path="url(#mi-city-b)">' +
        P("M290 30Q445 -26 600 30V86H290Z" + K.arch(368, 86, 66, 58, "round") + K.arch(445, 86, 70, 66, "round") + K.arch(522, 86, 66, 58, "round"), v("b"), 'fill-rule="evenodd"') +
        P("M290 30Q445 -26 600 30", "none", K.St(v("e"), 4)) + gard + "</g>";
      for (i = 0, gard = "", x = 640; x < 1560; x += 54 + r() * 30, i++) gard += '<g data-g="' + f(x) + '">' + (i % 3 === 1 ? K.palm(x, 6, 150 + r() * 60, r() - 0.5, v("g")) : K.cypress(x, 6, 120 + r() * 70, v("g"))) + "</g>";
      s += gard + '<g data-g="900">' + R(612, -6, 1590, 34, v("w")) + Ln(612, -6, 2200, -6, v("e"), 2) + "</g>";
      // 6 the lamps and what they light
      lamps += glow(-492, -232, 3) + glow(-492, -336, 3) + P("M-22 98v70M0 104v90M22 98v70M330 100v50M407 100v80M483 100v80M560 100v50", "none", K.St(LIT, 5, ' opacity=".5" stroke-dasharray="12 9"'));
      s += '<g data-l="" opacity="0">' + lamps + "</g>" + P(win, "#6b5038", 'data-win="" opacity="0"') + P(mwin, "#6b5038", 'data-mw="" opacity="0"') + P(K.arch(0, 28, 76, 118, "pointed"), "#4a3626", 'data-door="" opacity="0"');
      var sky = S.layer({ h: 620, html: K.stars(W, 560, 80, 11) + K.crescent(W * 0.8, 150, 30, "#fff6dc", -30) });
      var far = S.layer({ h: 400, html: P(K.ridge(W, 290, 64, 31, 400), "#5f7f8c", 'opacity=".42"') });
      var site = S.layer({ flat: true, w: 2 * OX, h: 1900, html: '<g transform="translate(' + OX + " " + OY + ')">' + s + "</g>" });
      var one = function (sel) { return site.q("[data-" + sel + "]"); }, all = function (sel) { return site.qa("[data-" + sel + "]"); };
      var cord = one("cord"), pegG = one("pegs"), planG = one("plan"), blocks = all("w"), gate = one("gate"), door = one("door"), houses = all("h"), winEl = one("win"), mwEl = one("mw"),
        cm = one("cm"), cb = one("cb"), stalls = all("m"), trees = all("g"), lampG = one("l"), last = [], now = {};
      function set(el, key, val) { var c = el._c || (el._c = {}); if (c[key] !== val) { c[key] = val; el.setAttribute(key, val); } }
      function stage(p, n) { return K.seg(p, A0 + (n - 1) * STEP, A0 + (n - 1) * STEP + LEN); }
      // Stand an element up from its base line `by`; with `x` it grows from that point instead.
      function grow(el, e, by, x) { set(el, "transform", "translate(" + (x || 0) + " " + by + ") scale(" + (x ? e.toFixed(3) : 1) + " " + e.toFixed(3) + ") translate(" + -(x || 0) + " " + -by + ")"); set(el, "opacity", e > 0.01 ? "1" : "0"); }
      return {
        update: function (p) {
          var t, e, n = 0, c, z = K.io(K.seg(p, 0.08, 0.76)), sc = K.lerp(1.45, 1, z), fx = 0, oy, push = K.inn(K.seg(p, 0.93, 1)), a, b;
          S.bg("linear-gradient(" + K.ramp(SKY, p) + " 0%," + K.ramp(LOW, p) + " 68%)");
          sky.t(0, 0, 1, K.seg(p, 0.8, 0.9));
          for (k in ramps) { c = K.ramp(ramps[k], p); if (c !== now[k]) { now[k] = c; site.el.style.setProperty("--" + k, c); } }
          t = stage(p, 1); if (t !== last[1]) { last[1] = t; set(pegG, "opacity", K.seg(t, 0, 0.4).toFixed(2)); set(cord, "stroke-dashoffset", (1 - 0.42 * K.seg(t, 0.3, 1)).toFixed(3)); }
          t = stage(p, 2); if (t !== last[2]) {
            last[2] = t; set(planG, "opacity", (1 - K.seg(t, 0.25, 0.7)).toFixed(2)); grow(gate, K.out(K.seg(t, 0, 0.45)), 28); set(door, "opacity", K.seg(t, 0.3, 0.45).toFixed(2));
            for (j = 0; j < blocks.length; j++) { e = Math.min(+blocks[j].getAttribute("data-w"), 9) / 9 * 0.55 + 0.12; grow(blocks[j], K.out(K.seg(t, e, e + 0.3)), 28); }
          }
          t = stage(p, 3); if (t !== last[3]) {
            last[3] = t; set(winEl, "opacity", K.seg(t, 0.82, 1).toFixed(2));
            for (j = 0; j < houses.length; j++) { e = +houses[j].getAttribute("data-h"); grow(houses[j], K.out(K.seg(t, e, e + 0.3)), 0); }
          }
          t = stage(p, 4); if (t !== last[4]) { last[4] = t; e = K.io(t) * 476; set(cm, "y", f(-e)); set(cm, "height", f(e)); set(mwEl, "opacity", K.seg(t, 0.45, 0.65).toFixed(2)); }
          t = stage(p, 5); if (t !== last[5]) {
            last[5] = t; set(cb, "width", f(318 * K.io(K.seg(t, 0.15, 0.75))));
            for (j = 0; j < stalls.length; j++) grow(stalls[j], K.out(K.seg(t, j * 0.06, j * 0.06 + 0.25)), 64);
            for (j = 0; j < trees.length; j++) grow(trees[j], K.out(K.seg(t, 0.3 + j % 7 * 0.06, 0.6 + j % 7 * 0.06)), 6, +trees[j].getAttribute("data-g"));
          }
          t = K.seg(p, A0 + 5 * STEP + 0.02, A0 + 5 * STEP + 0.1); if (t !== last[6] || p > 0.88) {
            last[6] = t; set(lampG, "opacity", t.toFixed(2)); c = K.mix("#6b5038", LIT, t); set(winEl, "fill", c); set(mwEl, "fill", c);
            set(door, "fill", p > 0.9 ? K.mix(LIT, S.pageBg, K.seg(p, 0.9, 0.94)) : K.mix("#4a3626", LIT, t));
          }
          for (j = 1; j <= 6; j++) if (p >= A0 + (j - 1) * STEP) n = j;
          S.count(n && p < 0.9 ? S.num(n) + " / " + S.num(6) : "");
          if (tour) for (j = 1; j < CAM.length; j++) if (p <= CAM[j][0]) { a = CAM[j - 1]; b = CAM[j]; e = K.io((p - a[0]) / (b[0] - a[0])); sc = K.lerp(a[1], b[1], e); fx = K.lerp(a[2], b[2], e); break; }
          e = K.seg(p, 0.93, 0.97); oy = K.lerp(tour ? 700 : K.lerp(668, 724, z), 520, push);
          site.zoom(sc * K.lerp(1, 8, push) * bs, OX + fx * (1 - e), OY - 34 * e, cx, oy, 1);
          far.zoom(1 + (sc - 1) * 0.25 + push, cx, 400, cx, oy + 3, 1);
          S.veil(K.seg(p, 0.945, 0.99), S.pageBg);
          S.tone(p > 0.96 ? (S.pageDark ? "dark" : "light") : p > 0.07 && p < 0.79 ? "light" : "dark");
        }
      };
    }
  });
})();
