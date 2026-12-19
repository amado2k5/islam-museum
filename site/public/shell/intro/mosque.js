/* islam.museum intro "mosque": a mosque goes up one level at a time as you scroll.
   Story: level ground, then foundation, columns, arches, walls, dome and minarets; the lamps are lit, the door opens: come in.
   An invented building in a plain style, not a portrait of any real one. */
(function () {
  var MI = window.MuseumIntro; if (!MI) return;
  var K = MI.kit, C = K.C, f = K.f, P = K.P, R = K.R, Ln = K.Ln, GY = 850, A0 = 0.06, STEP = 0.14, LEN = 0.125;
  var STONE = "#e6d5b8", SHADE = "#cdb892", EDGE = "#a37c4c", WOOD = "#6b4a32", TEAL = "#2a8a90", GOLD = "#c5a059";
  var SKY = [[0, "#3a3458"], [0.1, "#d99a7a"], [0.24, "#9cc7dc"], [0.72, "#a4cbdc"], [0.86, "#e39a5e"], [1, "#1b2148"]];
  var LOW = [[0, "#c98a6a"], [0.1, "#f6d3a0"], [0.24, "#e8eedc"], [0.72, "#f0e6c8"], [0.86, "#f8cf8a"], [1, "#6a4a6a"]];
  MI.register("mosque", {
    caps: function () {
      var list = [{ i: 0, from: 0, to: A0 - 0.004, at: "top", cls: "mi-scrim" }], k;
      for (k = 1; k <= 6; k++) list.push({ i: k, from: A0 + (k - 1) * STEP + 0.006, to: A0 + (k - 1) * STEP + 0.118, at: "top", cls: "mi-small mi-scrim" });
      list.push({ i: 7, from: 0.95, to: 1, at: "mid" });
      return list;
    },
    build: function (S) {
      var W = S.W, cx = W / 2, MX = S.portrait ? 404 : 446, bs = Math.min(1, (W - 24) / (2 * MX + 76)), i, x, s = "", cols = "", arcs = "", holes = "", wall = "", found = "", r = K.rng(5150);
      // 1 foundation: a platform of stone blocks
      for (i = 0; i < 14; i++) found += '<g data-f="">' + R(-378 + i * 54, -28, 54, 28, i % 2 ? STONE : "#d2bb90", K.St(EDGE, 2.5)) + R(-378 + i * 54, -6, 54, 6, EDGE, 'opacity=".45"') + "</g>";
      // 2 columns (eight), 3 arches (seven bays; the middle one is the door)
      for (i = 0; i < 8; i++) { x = -350 + i * 100; cols += '<g data-c="">' + R(x - 11, -200, 22, 172, STONE, K.St(EDGE, 1.5)) + R(x - 16, -40, 32, 12, SHADE, K.St(EDGE, 1.5)) + R(x - 17, -212, 34, 14, SHADE, K.St(EDGE, 1.5)) + "</g>"; }
      for (i = 0; i < 7; i++) { x = -300 + i * 100; holes += K.arch(x, -28, 78, 238, "pointed"); arcs += P(K.arch(x, -28, 78, 238, "pointed"), "none", K.St(EDGE, 4, ' data-a="" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"')); }
      // 4 walls: four courses and a row of merlons
      for (i = 0; i < 4; i++) {
        wall += '<g data-w="">' + R(-362, -320 - i * 20, 724, 20, i % 2 ? STONE : SHADE);
        for (x = -362 + (i % 2 ? 30 : 60); x < 362; x += 60) wall += Ln(x, -320 - i * 20, x, -300 - i * 20, EDGE, 1.2, 'opacity=".55"');
        wall += "</g>";
      }
      wall += '<g data-w="">'; for (x = -362; x < 350; x += 36) wall += P("M" + x + " -380v-14l9 -8l9 8v14Z", STONE, K.St(EDGE, 1)); wall += "</g>";
      function minaret(mx, id) {
        return '<clipPath id="mi-mosque-' + id + '"><rect data-clip="" x="' + (mx - 60) + '" y="0" width="120" height="0"/></clipPath><g clip-path="url(#mi-mosque-' + id + ')">' + K.minaret(mx, 0, 58, 640, "mamluk", STONE) +
          R(mx - 30, -20, 60, 20, SHADE) + Ln(mx - 22, -180, mx + 22, -180, EDGE, 2) + Ln(mx - 20, -360, mx + 20, -360, EDGE, 2) + "</g>";
      }
      s += '<defs><clipPath id="mi-mosque-d"><rect data-clip="" x="-150" y="-380" width="300" height="0"/></clipPath></defs>';
      s += K.palm(-640, 0, 230, -0.3, "#3a4a36") + K.palm(650, 0, 260, 0.35, "#3a4a36") + K.palm(-720, 0, 170, 0.2, "#3a4a36");
      s += minaret(-MX, "l") + minaret(MX, "r");
      s += '<g data-dome="" clip-path="url(#mi-mosque-d)">' + R(-112, -436, 224, 58, STONE, K.St(EDGE, 1.5)) + P(K.arch(-66, -388, 22, 36, "round") + K.arch(-22, -388, 22, 36, "round") + K.arch(22, -388, 22, 36, "round") + K.arch(66, -388, 22, 36, "round"), "#3f5a66", 'data-lit=""') +
        P(K.dome(0, -436, 232, 176, "point"), TEAL) + P("M0 -612C-30 -560 -40 -500 -42 -436M0 -612C30 -560 40 -500 42 -436M0 -612V-436", "none", K.St("#e3c27a", 2, ' opacity=".7"')) + P("M-116 -436H116", "none", K.St(GOLD, 6)) + K.finial(0, -610, 62, GOLD) + "</g>";
      s += '<g data-arc="">' + P("M-362 -300H362V-28H-362Z" + holes, STONE, 'fill-rule="evenodd"') + P("M-362 -300H362", "none", K.St(EDGE, 2)) + "</g>";
      s += found + cols + arcs + wall;
      // finishing: the tile band, the lit windows and lamps, the door
      s += '<g data-fin="" opacity="0">' + R(-362, -320, 724, 20, "#12506b"); for (x = -340; x < 350; x += 40) s += P(K.khatim(x, -310, 7, 0), "#e3c27a");
      for (i = 0; i < 7; i++) if (i !== 3) s += K.lamp(-300 + i * 100, -262, -196, 0.5, GOLD, "#ffd98a");
      s += "</g>";
      s += '<g data-door="">' + P(K.arch(0, -28, 78, 238, "pointed"), S.pageBg) + '<g data-leaf="l">' + R(-39, -210, 39, 182, WOOD, K.St("#3a2a1c", 1.5)) + P(K.khatim(-20, -120, 9, 0), GOLD) + '</g><g data-leaf="r">' + R(0, -210, 39, 182, WOOD, K.St("#3a2a1c", 1.5)) + P(K.khatim(20, -120, 9, 0), GOLD) + "</g></g>";
      // the builders' scaffold and hoist: poles, planks and a rope with its stone
      s += '<g data-scaf="" opacity="0">' + P("M-392 0V-420M392 0V-420M-392 -150H-362M362 -150H392M-392 -290H-362M362 -290H392M-392 -410H392", "none", K.St(WOOD, 4)) + P("M250 -410L290 -470L330 -410M290 -470V-500", "none", K.St(WOOD, 5)) +
        '<g data-load="">' + Ln(290, -470, 290, -330, "#3a2a1c", 1.5) + R(272, -330, 36, 24, SHADE, K.St(EDGE, 1.5)) + "</g></g>";
      var sky = S.layer({ h: 700, html: K.stars(W, 640, 90, 61) });
      var land = S.layer({ h: 700, html: R(0, 0, W, 700, "#c9a66f") + P(K.ridge(W, 26, 8, 12, 700), "#b8935a") }), Y0 = S.portrait ? 720 : 660, Y1 = S.portrait ? 620 : 540;
      var site = S.layer({ flat: true, html: '<g transform="translate(' + f(cx) + " " + GY + ") scale(" + bs.toFixed(3) + ')">' + s + "</g>" });
      var q = function (sel) { return site.qa(sel); }, fo = q("[data-f]"), co = q("[data-c]"), ar = q("[data-a]"), wa = q("[data-w]"), clips = q("[data-clip]"), arcEl = site.q("[data-arc]"), fin = site.q("[data-fin]"), scaf = site.q("[data-scaf]"),
        load = site.q("[data-load]"), door = site.q("[data-door]"), leaves = q("[data-leaf]"), lit = site.q("[data-lit]"), last = {};
      function set(el, k, v) { if (el.getAttribute(k) !== v) el.setAttribute(k, v); }
      function stage(p, k) { return K.seg(p, A0 + (k - 1) * STEP, A0 + (k - 1) * STEP + LEN); }
      return {
        update: function (p) {
          var t, e, k, n = 0, z = K.io(K.seg(p, 0.1, 0.8)), sc, fy, open = K.io(K.seg(p, 0.925, 0.955)), push = K.inn(K.seg(p, 0.95, 1));
          S.bg("linear-gradient(" + K.ramp(SKY, p) + " 0%," + K.ramp(LOW, p) + " 70%)");
          sky.t(0, 0, 1, K.seg(p, 0.86, 0.94));
          t = stage(p, 1); for (i = 0; i < fo.length; i++) { e = K.out(K.seg(t, i / 14 * 0.6, i / 14 * 0.6 + 0.4)); set(fo[i], "transform", "translate(" + f((i % 2 ? 1 : -1) * 260 * (1 - e)) + " " + f(60 * (1 - e)) + ")"); set(fo[i], "opacity", e.toFixed(2)); }
          t = stage(p, 2); for (i = 0; i < co.length; i++) { e = K.out(K.seg(t, Math.abs(i - 3.5) / 3.5 * 0.5, Math.abs(i - 3.5) / 3.5 * 0.5 + 0.5)); set(co[i], "transform", "translate(0 -28) scale(1 " + e.toFixed(3) + ") translate(0 28)"); set(co[i], "opacity", e > 0.01 ? "1" : "0"); }
          t = stage(p, 3); for (i = 0; i < ar.length; i++) { e = K.io(K.seg(t, i / 7 * 0.4, i / 7 * 0.4 + 0.4)); set(ar[i], "stroke-dashoffset", (1 - e).toFixed(3)); }
          set(arcEl, "opacity", K.seg(t, 0.6, 1).toFixed(2)); set(door, "opacity", K.seg(t, 0.7, 1).toFixed(2));
          t = stage(p, 4); for (i = 0; i < wa.length; i++) { e = K.out(K.seg(t, i / 5 * 0.7, i / 5 * 0.7 + 0.3)); set(wa[i], "transform", "translate(0 " + f(-46 * (1 - e)) + ")"); set(wa[i], "opacity", e.toFixed(2)); }
          e = K.io(stage(p, 5)); set(clips[0], "y", f(-380 - 300 * e)); set(clips[0], "height", f(300 * e));
          e = K.io(stage(p, 6)); for (i = 1; i < 3; i++) { set(clips[i], "y", f(-720 * e)); set(clips[i], "height", f(720 * e)); }
          set(scaf, "opacity", (K.seg(p, 0.16, 0.21) * (1 - K.seg(p, 0.86, 0.91))).toFixed(2));
          set(load, "transform", "translate(0 " + f(-60 + 60 * Math.sin(p * 46)) + ")");
          e = K.seg(p, 0.885, 0.93); set(fin, "opacity", e.toFixed(2)); set(lit, "fill", K.mix("#3f5a66", "#ffd98a", e));
          set(leaves[0], "transform", "translate(-39 0) scale(" + (1 - open).toFixed(3) + " 1) translate(39 0)"); set(leaves[1], "transform", "translate(39 0) scale(" + (1 - open).toFixed(3) + " 1) translate(-39 0)");
          for (k = 1; k <= 6; k++) if (p >= A0 + (k - 1) * STEP) n = k;
          S.count(n && p < 0.9 ? S.num(n) + " / " + S.num(6) : "");
          sc = K.lerp(S.portrait ? 2.1 : 1.6, 1, z) * K.lerp(1, 15, push); fy = K.lerp(K.lerp(-70, -330, z), -130, push) * bs;
          site.zoom(sc, cx, GY + fy, cx, K.lerp(K.lerp(Y0, Y1, z), 500, push), 1);
          land.zoom(sc, cx, 0, cx, K.lerp(K.lerp(Y0, Y1, z), 500, push) - fy * sc, 1);
          S.veil(K.seg(p, 0.975, 1), S.pageBg);
          S.tone(p > 0.96 ? (S.pageDark ? "dark" : "light") : p > 0.1 && p < 0.82 ? "light" : "dark");
        }
      };
    }
  });
})();
