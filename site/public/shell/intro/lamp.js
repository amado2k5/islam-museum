/* islam.museum intro "lamp": one glass lamp is lit in a dark hall, and the light is passed from arch to arch.
   Story: darkness and one lamp, its light finds the first arch, the lamps down the arcade catch one after another,
   the whole hall stands lit, then the far door opens and daylight fills everything.
   An invented hall, seen straight down its middle; nobody is in it. */
(function () {
  var MI = window.MuseumIntro; if (!MI) return;
  var K = MI.kit, f = K.f, P = K.P, R = K.R, Ci = K.Ci, St = K.St, VY = 540, FY = 900, N = 6, RATIO = 1.45, S0 = 0.85, SW = S0 / Math.pow(RATIO, N);
  var STONE = "#dcc9a2", CREAM = "#f3e7cb", RED = "#a8472f", TEAL = "#12506b", GOLD = "#c5a059", GOLDL = "#e3c27a", GLOW = "#ffd98a", FLOOR = "#a8875c", RUG = "#8c2f2a";
  function dim(c, t) { return K.mix(c, "#17111c", t); }
  function quad(cx, hw, far) { var y2 = VY + (FY - VY) * far; return "M" + f(cx - hw) + " " + FY + "H" + f(cx + hw) + "L" + f(cx + hw * far) + " " + f(y2) + "H" + f(cx - hw * far) + "Z"; }
  function glow(id, c, a, b) { return '<defs><radialGradient id="mi-lamp-' + id + '"><stop offset="0" stop-color="' + c + '" stop-opacity="' + a + '"/><stop offset=".3" stop-color="' + c + '" stop-opacity="' + b + '"/><stop offset="1" stop-color="' + c + '" stop-opacity="0"/></radialGradient></defs>'; }
  // One cross-wall of the hall at full size: the middle arch (and a side arch each way when there is room), its own
  // stretch of floor in front of it, and the lamp that hangs in the arch. Farther walls are the same drawing, dimmer.
  function frame(W, cx, OW, sw, k) {
    var t = k * 0.075, hw = W * 0.76, xs = OW / 2 + 70 + sw / 2, holes = K.arch(cx, FY, OW, FY - 130, "pointed") + (sw ? K.arch(cx - xs, FY, sw, 540, "pointed") + K.arch(cx + xs, FY, sw, 540, "pointed") : ""),
      rise = Math.min((FY - 130) * 0.6, OW * 0.84), sy = 130 + rise, CW = OW * 0.27, d = "", x, y, s;
    s = P(quad(cx, hw * 0.9, 1.56), dim(FLOOR, t)) + P(quad(cx, CW, 1.56), dim(RUG, t)) + P(quad(cx, CW * 0.84, 1.56), "none", St(dim(GOLD, t), 4)) + '<ellipse cx="' + f(cx) + '" cy="' + (FY + 60) + '" rx="' + f(CW * 1.5) + '" ry="48" fill="' + GLOW + '" opacity=".15"/>';
    s += '<clipPath id="mi-lamp-c' + k + '"><path clip-rule="evenodd" d="M' + f(cx - hw) + " -100H" + f(cx + hw) + "V" + FY + "H" + f(cx - hw) + "Z" + holes + '"/></clipPath><g clip-path="url(#mi-lamp-c' + k + ')">' + R(cx - hw, -100, 2 * hw, FY + 100, dim(STONE, t));
    for (y = 124; y < FY; y += 62) d += "M" + f(cx - hw) + " " + y + "h" + f(2 * hw);
    s += P(d, "none", 'stroke="' + dim("#b89f76", t) + '" stroke-width="2.5"') + R(cx - hw, 30, 2 * hw, 56, dim(GOLD, t)) + R(cx - hw, 36, 2 * hw, 44, dim(TEAL, t));
    for (d = "", x = 48; x < hw; x += 96) d += K.khatim(cx + x, 58, 13, 0) + K.khatim(cx - x, 58, 13, 0);
    s += P(d, dim(GOLDL, t)) + P(K.khatim(cx - OW * 0.43, 200, 40, 0) + K.khatim(cx + OW * 0.43, 200, 40, 0), dim(TEAL, t), St(dim(GOLD, t), 4)) + P(K.khatim(cx - OW * 0.43, 200, 18, 0.39) + K.khatim(cx + OW * 0.43, 200, 18, 0.39), dim(GOLDL, t)) + "</g>";
    // banded stone round each opening: a pale stroke, a dashed red one over it
    d = holes.replace(/Z/g, "");
    s += P(d, "none", 'stroke="' + dim(CREAM, t) + '" stroke-width="54"') + P(d, "none", 'stroke="' + dim(RED, t) + '" stroke-width="54" stroke-dasharray="45 45"') + P(d, "none", 'stroke="' + dim("#8c6d3b", t) + '" stroke-width="3"');
    s += R(cx - OW / 2 - 44, sy - 12, 88, 22, dim("#8c6d3b", t)) + R(cx + OW / 2 - 44, sy - 12, 88, 22, dim("#8c6d3b", t));
    // past the first arch the lamps hang in pairs, so the two rows run together toward the far door
    if (k) [-1, 1].forEach(function (g) { x = cx + g * OW / 4; y = 265 + 0.228 * rise; s += Ci(x, y + 4, 105, GLOW, 'opacity=".1"') + K.lamp(x, y - 112, y, 1.5, GOLD, GLOW); });
    return s;
  }
  MI.register("lamp", {
    caps: [{ i: 0, from: 0, to: 0.1, at: "low" }, { i: 1, from: 0.2, to: 0.52, at: "low", cls: "mi-small mi-scrim" }, { i: 2, from: 0.6, to: 0.76, at: "low", cls: "mi-small mi-scrim" }, { i: 3, from: 0.8, to: 0.9, at: "low", cls: "mi-small mi-scrim" }, { i: 4, from: 0.955, to: 1, at: "mid" }],
    build: function (S) {
      var W = S.W, cx = W / 2, pt = S.portrait, OW = pt ? 0.8 * W : Math.min(0.62 * W, 1000), room = 0.6 * W - OW / 2 - 110, sw = room >= 160 ? Math.min(300, room) : 0, dw = pt ? 400 : 760, DAY = S.pageDark ? "#fff3d6" : S.pageBg;
      var ZE = Math.max(1.06 * W / (dw * SW), 1080 / (640 * SW)) / 1.25, door = "M" + f(cx - dw / 2) + " " + FY + "V230Q" + f(cx) + " 110 " + f(cx + dw / 2) + " 230V" + FY + "Z", frames = [], i, q, last = {};
      S.bg("#07060a");
      // the far wall and its door, drawn sharp because the view ends inside the doorway
      var end = S.layer({ flat: true, html: '<g transform="translate(' + f(cx) + " " + VY + ") scale(" + SW.toFixed(5) + ") translate(" + f(-cx) + " " + -VY + ')"><g data-w="" opacity="0">' + P(quad(cx, OW * 0.8, 1.56), dim(FLOOR, 0.45)) + P(quad(cx, OW * 0.27, 1.56), dim(RUG, 0.45)) +
        R(cx - OW * 0.8, -100, OW * 1.6, FY + 100, dim(STONE, 0.42)) + R(cx - OW * 0.8, 30, OW * 1.6, 56, dim(TEAL, 0.4)) + P(door, "none", St(dim(GOLD, 0.2), 30)) + "</g>" + P(door, DAY) +
        '<clipPath id="mi-lamp-d"><path d="' + door + '"/></clipPath><g clip-path="url(#mi-lamp-d)">' + [-1, 1].map(function (g) { return '<g data-l="">' + R(g < 0 ? cx - dw / 2 : cx, 100, dw / 2, FY - 100, "#0d0909") + P(K.khatim(cx + g * dw / 4, 520, dw * 0.13, 0), "none", St("#3a2618", 10)) + "</g>"; }).join("") + "</g></g>" });
      var wallEl = end.q("[data-w]"), leaves = end.qa("[data-l]");
      for (i = N - 1; i >= 0; i--) { q = K.clamp(S0 / Math.pow(RATIO, i) * 1.3, 0.12, 1); frames[i] = { s: S0 / Math.pow(RATIO, i), q: q, L: S.layer({ w: W * q, h: 1000 * q, html: '<g transform="scale(' + q.toFixed(4) + ')">' + frame(W, cx, OW, sw, i) + "</g>" }) }; }
      var beam = S.layer({ h: 1200, html: '<defs><linearGradient id="mi-lamp-b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + DAY + '" stop-opacity=".8"/><stop offset=".25" stop-color="#ffe6b0" stop-opacity=".4"/><stop offset="1" stop-color="#ffe6b0" stop-opacity=".06"/></linearGradient></defs>' +
        P("M" + f(cx - dw / 2 * SW) + " " + f(VY + (FY - VY) * SW) + "h" + f(dw * SW) + "L" + f(cx + dw * 0.95) + " " + (VY + (FY - VY) * 1.7) + "H" + f(cx - dw * 0.95) + "Z", "url(#mi-lamp-b)") });
      var bloom = S.layer({ w: 400, h: 400, html: glow("o", DAY, 0.9, 0.3) + Ci(200, 200, 200, "url(#mi-lamp-o)") });
      var halo = S.layer({ w: 600, h: 600, html: glow("h", GLOW, 0.5, 0.14) + Ci(300, 300, 300, "url(#mi-lamp-h)") });
      var first = S.layer({ w: 400, h: 600, html: K.lamp(200, 260, 420, 2.1, GOLD, GLOW) });
      var shade = S.layer({ w: 600, h: 600, html: '<defs><radialGradient id="mi-lamp-s"><stop offset=".2" stop-color="#000" stop-opacity="0"/><stop offset=".55" stop-color="#000" stop-opacity=".8"/><stop offset="1" stop-color="#000" stop-opacity=".94"/></radialGradient></defs>' + R(0, 0, 600, 600, "url(#mi-lamp-s)") });
      function set(el, k, v) { if (last[k] !== v) { last[k] = v; el.setAttribute(k === "w" ? "opacity" : "transform", v); } }
      return {
        update: function (p) {
          var zoom = K.inn(K.seg(p, 0.84, 0.968)), Z = (1 + 0.25 * K.seg(p, 0.08, 0.8)) * Math.pow(ZE, zoom), vy = K.lerp(VY, 506, zoom), open = K.io(K.seg(p, 0.76, 0.87)), ly = vy + (312 - VY) * S0 * Z, F, sc, lit, pass, o;
          for (i = 0; i < N; i++) {
            F = frames[i]; sc = F.s * Z; lit = i ? K.seg(p, 0.07 + i * 0.09, 0.14 + i * 0.09) : K.seg(p, 0.05, 0.13); pass = 1 - K.seg(sc, 1.5, 2.4);
            F.L.zoom(sc / F.q, cx * F.q, VY * F.q, cx, vy, lit * pass);
            if (!i) { first.zoom(sc, 200, 420, cx, ly, pass); halo.zoom(sc * (0.6 + 0.9 * K.seg(p, 0, 0.1)), 300, 300, cx, ly + 6 * sc, pass * (0.55 + 0.45 * K.seg(p, 0, 0.1))); }
          }
          set(wallEl, "w", K.seg(p, 0.6, 0.68).toFixed(2));
          o = (0.97 * (1 - open)).toFixed(3);
          set(leaves[0], "l0", "translate(" + f(cx - dw / 2) + " 0) scale(" + o + " 1) translate(" + f(dw / 2 - cx) + " 0)"); set(leaves[1], "l1", "translate(" + f(cx + dw / 2) + " 0) scale(" + o + " 1) translate(" + f(-cx - dw / 2) + " 0)");
          end.zoom(Z, cx, VY, cx, vy, 1);
          beam.zoom(Z, cx, VY, cx, vy, open * 0.9 * (1 - K.seg(zoom, 0.3, 0.7)));
          bloom.zoom(Z * (0.22 + 0.5 * open), 200, 200, cx, vy + (560 - VY) * SW * Z, (0.12 + 0.88 * open) * (1 - K.seg(zoom, 0.5, 0.9)));
          shade.zoom(Math.max(W, 1000) / 230, 300, 300, cx, ly + 40, 0.92 * (1 - 0.55 * K.seg(p, 0.1, 0.58)) * (1 - K.seg(p, 0.6, 0.72)));
          S.veil(K.seg(p, 0.93, 0.98), S.pageBg);
          S.tone(p > 0.945 ? (S.pageDark ? "dark" : "light") : "dark");
        }
      };
    }
  });
})();
