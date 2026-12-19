/* islam.museum intro "potter": one pot, from a lump of clay to a lustre-painted vessel in a museum niche.
   Story: clay on a wheel that spins with the scroll; the profile rises into a tall vase; it dries in the light; the kiln
   glows; glaze and a painted band of stars appear; the finished vessel stands in a niche. No hands and nobody at the
   wheel: the wheel and the pot only. An invented vessel in a plain style, not a copy of a real one. */
(function () {
  var MI = window.MuseumIntro; if (!MI) return;
  var K = MI.kit, f = K.f, P = K.P, R = K.R, Ci = K.Ci, Ln = K.Ln, St = K.St, BY = 720;
  var VASE = "M-52 0H52C52 -8 46 -10 46 -18C46 -60 112 -110 112 -190C112 -262 40 -290 36 -340C34 -372 52 -396 56 -420H-56C-52 -396 -34 -372 -36 -340C-40 -290 -112 -262 -112 -190C-112 -110 -46 -60 -46 -18C-46 -10 -52 -8 -52 0Z";
  var WOOD = "#7a5636", DARK = "#553a24", BRICK = "#9a5a3c", LUSTRE = "#a8742a", COBALT = "#1f4f7a", WET = "#7d6452", DRY = "#d2b898", BISQUE = "#c98a5e";
  var CLAY = [[0, WET], [0.36, WET], [0.46, DRY], [0.5, DRY], [0.57, "#ff8a3c"], [0.6, "#ffd27a"], [0.66, BISQUE], [1, BISQUE]];
  var TOP = [[0, "#f5ecda"], [0.45, "#f5ecda"], [0.5, "#2b1d1a"], [0.64, "#2b1d1a"], [0.69, "#f5ecda"], [0.81, "#f5ecda"], [0.865, "#f1ece0"]], LOW = [[0, "#e6d6b4"], [0.45, "#e6d6b4"], [0.5, "#130b0a"], [0.64, "#130b0a"], [0.69, "#e6d6b4"], [0.81, "#e6d6b4"], [0.865, "#ddd4c0"]];
  // The pot round its foot at (150, 440): a lump, then the vase with its throwing rings, its glaze and its painted bands.
  function pot() {
    var band = P("M-120 -226H120M-120 -160H120", "none", St(LUSTRE, 4)) + P("M-70 -340H70M-70 -404H70M-70 -12H70", "none", St(COBALT, 5)), z = "M-100 -262", x;
    for (x = -100; x <= 100; x += 40) band += P(K.khatim(x, -193, 17, 0), LUSTRE) + Ci(x + 20, -193, 4.5, COBALT) + P("M" + (x + 20) + " -28q-17 -44 0 -92q17 48 0 92Z", "none", St(LUSTRE, 3));
    for (x = -90; x <= 100; x += 10) z += "L" + x + " " + (x % 20 ? -278 : -262);
    band += P(z, "none", St(COBALT, 3)) + P(K.star(0, -372, 4, 20, 7, 0) + K.star(-40, -372, 4, 14, 5, 0) + K.star(40, -372, 4, 14, 5, 0), LUSTRE);
    return '<defs><clipPath id="mi-potter-b"><path d="' + VASE + '"/></clipPath><clipPath id="mi-potter-s"><rect data-sweep="" x="-130" y="-430" width="0" height="430"/></clipPath>' +
      '<linearGradient id="mi-potter-sh"><stop offset="0" stop-color="#fff" stop-opacity=".3"/><stop offset=".42" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".32"/></linearGradient></defs>' +
      '<g transform="translate(150 440)">' + P("M-98 0C-104 -62 -62 -104 0 -104C62 -104 104 -62 98 0Z", "currentColor", 'data-lump=""') + '<g data-body="" opacity="0">' + P(VASE, "currentColor") +
      '<g data-glaze="" opacity="0" clip-path="url(#mi-potter-b)">' + R(-130, -430, 260, 430, "#f4ecdc") + '<g clip-path="url(#mi-potter-s)">' + band + "</g></g>" +
      P("M-110 -190q110 28 220 0M-90 -120q90 22 180 0M-74 -250q74 18 148 0M-44 -330q44 10 88 0M-64 -60q64 16 128 0M-50 -396q50 10 100 0", "none", St("#000", 2.5, ' data-rings="" opacity=".16" clip-path="url(#mi-potter-b)"')) +
      P(VASE, "url(#mi-potter-sh)") + P("M-80 -252q-17 58 2 116", "none", St("#fff", 9, ' data-shine="" opacity="0"')) + "</g></g>";
  }
  // The wheel, seen from the side: the head at (350, 40), a shaft, the heavy flywheel below. The two discs are groups that turn.
  function wheel() {
    var sp = "", i;
    for (i = 0; i < 3; i++) sp += Ln(-190, 0, 190, 0, DARK, 16, 'transform="rotate(' + i * 60 + ')"');
    return R(52, 62, 28, 400, WOOD) + R(620, 62, 28, 400, WOOD) + P("M150 215v22a200 42 0 0 0 400 0v-22Z", DARK) +
      '<g data-spin="translate(350 215) scale(1 .21)">' + Ci(0, 0, 200, "#8a6844") + sp + Ci(0, 0, 193, "none", St(DARK, 14)) + Ci(0, 0, 30, DARK) + "</g>" +
      R(338, 60, 24, 158, "#3a2a1c") + R(36, 62, 628, 24, WOOD) + R(36, 80, 628, 6, DARK, 'opacity=".45"') + P("M200 40v14a150 33 0 0 0 300 0v-14Z", DARK) +
      '<g data-spin="translate(350 40) scale(1 .22)">' + Ci(0, 0, 150, "#a5835e") + Ci(0, 0, 118, "none", St(WET, 6, ' opacity=".45"')) + P("M36 -40q52 14 70 62M-96 28q-8 -56 36 -86M-30 96q50 20 96 -12", "none", St(WET, 14, ' opacity=".5"')) + "</g>";
  }
  function kiln(W) {
    var cx = W / 2, t = "", x, y;
    for (y = 330; y < 1000; y += 32) { t += "M" + f(cx - 290) + " " + y + "h580"; for (x = (y / 32) % 2 ? 0 : 32; x < 580; x += 64) t += "M" + f(cx - 290 + x) + " " + y + "v32"; }
    return R(cx - 44, 70, 88, 60, BRICK) + R(cx - 54, 62, 108, 14, "#7a432c") + P(K.dome(cx, 332, 580, 216, "round"), BRICK) + R(cx - 290, 330, 580, 680, BRICK) + P(t, "none", 'stroke="#000" stroke-width="2" opacity=".2"') +
      P(K.arch(cx, 790, 424, 524, "pointed"), "#6e3b28") + P(K.arch(cx, 790, 376, 492, "pointed"), "#1d0f0c") + R(cx - 188, 780, 376, 16, "#4a2a20") + P(K.arch(cx, 990, 262, 172, "round"), "#6e3b28") + P(K.arch(cx, 990, 222, 150, "round"), "#150a08");
  }
  function niche(W) {
    var cx = W / 2, s = '<defs><radialGradient id="mi-potter-l"><stop offset="0" stop-color="#fffdf4" stop-opacity=".95"/><stop offset="1" stop-color="#fffdf4" stop-opacity="0"/></radialGradient></defs>';
    function alcove(x, wd, h) { return P(K.arch(x, 762, wd + 26, h + 20, "pointed"), "#cfc4ab") + P(K.arch(x, 762, wd, h, "pointed"), "#ddd3bd"); }
    if (W > 1000) [-1, 1].forEach(function (k) {
      var x = cx + k * Math.min(470, W * 0.3);
      s += alcove(x, 240, 330) + R(x - 140, 762, 280, 14, "#fbf7ee") +
        (k < 0 ? P("M-84 -72H84C78 -32 42 -12 14 -10V-2H28V0H-28V-2H-14V-10C-42 -12 -78 -32 -84 -72Z", "#2a8a90", 'transform="translate(' + f(x) + ' 762)"') + Ln(x - 76, 704, x + 76, 704, "#e3c27a", 3)
          : K.G(P(VASE, COBALT) + P("M40 -330C120 -330 140 -200 104 -150", "none", St(COBALT, 14)) + P("M-108 -190H108", "none", St("#e3c27a", 8)), K.at(x, 762, 0.5)));
    });
    return s + alcove(cx, 420, 540) + Ci(cx, 530, 290, "url(#mi-potter-l)") + R(cx - 150, 764, 300, 240, "#f3eee2") + R(cx - 172, 752, 344, 18, "#fdfaf2") + '<ellipse cx="' + f(cx) + '" cy="756" rx="70" ry="7" fill="#000" opacity=".16"/>';
  }
  MI.register("potter", {
    caps: function (S) {
      var wide = S.W >= 1400, a = wide ? { at: "mid", side: "start", cls: "mi-small mi-side" } : { at: "top", cls: "mi-small mi-scrim" };
      function cap(i, from, to, big) { return { i: i, from: from, to: to, at: a.at, side: a.side, cls: big ? a.cls.replace("mi-small ", "") : a.cls }; }
      return [cap(0, 0, 0.06, 1), cap(1, 0.09, 0.33), cap(2, 0.38, 0.62), cap(3, 0.67, 0.8), { i: 4, from: 0.83, to: 0.925, at: "top", cls: "mi-small mi-scrim" }, { i: 5, from: 0.945, to: 1, at: "mid" }];
    },
    build: function (S) {
      var W = S.W, cx = W / 2, s, i, x, col = "";
      S.stage.style.setProperty("--mi-side-x", (0.05 * S.vw).toFixed(0) + "px"); S.stage.style.setProperty("--mi-side-w", Math.max(200, (cx - 320) * S.u - 0.05 * S.vw).toFixed(0) + "px");
      // the workshop: a floor, and on wide screens a shelf of pots drying on each side
      s = R(0, 905, W, 95, "#a98557") + R(0, 905, W, 6, "#8a6844");
      if (W >= 1400) [-1, 1].forEach(function (k) {
        x = cx + k * Math.min(520, W * 0.32);
        s += R(x - 170, 236, 340, 14, WOOD) + P("M" + (x - 130) + " 250l-16 40M" + (x + 130) + " 250l16 40", "none", St(DARK, 6));
        for (i = -1; i <= 1; i++) s += K.G(P(VASE, [WET, DRY, BISQUE][(i + 1 + (k > 0 ? 1 : 0)) % 3]), K.at(x + i * 104, 236, 0.2 + ((i + 2) % 3) * 0.04));
      });
      var shop = S.layer({ html: s });
      var wh = S.layer({ flat: true, w: 700, h: 460, html: wheel() }), spins = wh.qa("[data-spin]");
      var oven = S.layer({ html: kiln(W) });
      var flame = S.layer({ w: 200, h: 150, html: P("M22 150C2 104 40 92 30 46C62 78 66 112 58 150ZM74 150C56 96 102 70 92 8C134 60 138 106 122 150ZM138 150C128 110 160 100 156 60C186 92 188 120 178 150Z", "#ff7a1e") + P("M40 150C32 122 48 112 44 88C60 108 62 128 56 150ZM86 150C76 112 104 96 100 62C122 98 124 124 114 150ZM148 150C144 126 160 120 158 98C172 116 174 132 168 150Z", "#ffd76a") });
      var hall = S.layer({ html: niche(W) });
      var jar = S.layer({ flat: true, w: 300, h: 460, html: pot() }), lump = jar.q("[data-lump]"), body = jar.q("[data-body]"), glaze = jar.q("[data-glaze]"), rings = jar.q("[data-rings]"), shine = jar.q("[data-shine]"), sweep = jar.q("[data-sweep]");
      var glow = S.layer({ w: 700, h: 700, html: '<defs><radialGradient id="mi-potter-g"><stop offset="0" stop-color="#ffd27a" stop-opacity=".9"/><stop offset=".5" stop-color="#ff7a1e" stop-opacity=".45"/><stop offset="1" stop-color="#ff5a10" stop-opacity="0"/></radialGradient></defs>' + Ci(350, 350, 350, "url(#mi-potter-g)") });
      var beam = S.layer({ html: P("M" + f(cx - 560) + " 0h250L" + f(cx + 200) + " 1000h-470Z", "#fff1b8") });
      function set(el, k, v) { if (el["_" + k] !== v) { el["_" + k] = v; el.setAttribute(k, v); } }
      return {
        update: function (p) {
          var th = K.io(K.seg(p, 0.07, 0.36)), q = K.seg(p, 0, 0.4), a = 3600 * (2 * q - q * q) + 400 * K.io(K.seg(p, 0.7, 0.81)), k1 = K.io(K.seg(p, 0.45, 0.5)) - K.io(K.seg(p, 0.64, 0.7)), k3 = K.io(K.seg(p, 0.81, 0.87)),
            won = K.clamp(1 - K.seg(p, 0.45, 0.49) + K.seg(p, 0.66, 0.7) * (1 - K.seg(p, 0.81, 0.85)), 0, 1), heat = K.seg(p, 0.5, 0.58) * (1 - K.seg(p, 0.61, 0.66)), c = K.ramp(CLAY, p), v;
          S.bg("linear-gradient(" + K.ramp(TOP, p) + "," + K.ramp(LOW, p) + ")");
          shop.t(0, 0, 1, won); wh.t(cx - 350, BY - 40, 1, won);
          if (won > 0) for (i = 0; i < 2; i++) set(spins[i], "transform", spins[i].getAttribute("data-spin") + " rotate(" + f(a) + ")");
          oven.t(0, 0, 1, K.seg(p, 0.46, 0.5) * (1 - K.seg(p, 0.64, 0.69)));
          flame.zoom(0.9 + 0.12 * Math.sin(p * 900), 100, 150, cx, 990, K.seg(p, 0.48, 0.52) * (1 - K.seg(p, 0.6, 0.65)));
          hall.t(0, 0, 1, K.seg(p, 0.81, 0.865));
          if (c !== col) { col = c; jar.el.style.color = c; }
          set(lump, "opacity", (1 - K.seg(p, 0.08, 0.13)).toFixed(2)); set(body, "opacity", K.seg(p, 0.075, 0.11).toFixed(2));
          set(body, "transform", "translate(" + f(Math.sin(a / 57.3) * 1.6 * (1 - K.seg(p, 0.34, 0.4))) + " 0) scale(" + K.lerp(0.9, 1, th).toFixed(3) + " " + K.lerp(0.24, 1, th).toFixed(3) + ")");
          set(rings, "opacity", (0.16 * (1 - K.seg(p, 0.38, 0.46))).toFixed(2)); set(glaze, "opacity", K.seg(p, 0.69, 0.735).toFixed(2));
          set(sweep, "width", String(Math.round(260 * K.io(K.seg(p, 0.73, 0.81))))); set(shine, "opacity", (0.75 * K.seg(p, 0.74, 0.82)).toFixed(2));
          jar.zoom(0.95 - 0.15 * k1 - 0.07 * k3, 150, 440, cx, BY + 52 * k1 + 30 * k3, 1);
          v = 0.6 + 0.08 * Math.sin(p * 700); glow.zoom(1, 350, 350, cx, 640, heat * v);
          beam.t(0, 0, 1, 0.5 * K.seg(p, 0.37, 0.42) * (1 - K.seg(p, 0.45, 0.49)));
          S.veil(K.seg(p, 0.93, 0.99), S.pageBg);
          S.tone(p > 0.96 ? (S.pageDark ? "dark" : "light") : p > 0.475 && p < 0.665 ? "dark" : "light");
        }
      };
    }
  });
})();
