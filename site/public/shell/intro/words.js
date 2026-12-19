/* islam.museum intro "words": the names of the nine wings cross the screen in opposite directions, objects drift
   between them, and at the end the names settle into one list. Story: one name, many words in motion, order, come in.
   The rows are real text in the page's language, shaped by the browser; nothing is drawn as lettering. */
(function () {
  var MI = window.MuseumIntro; if (!MI) return;
  var K = MI.kit, C = K.C, f = K.f, ROWS = 5;
  MI.register("words", {
    caps: [{ i: 0, from: 0, to: 0.1, at: "mid" }, { i: 1, from: 0.18, to: 0.36, at: "mid", cls: "mi-small mi-scrim mi-strong" }, { i: 2, from: 0.42, to: 0.58, at: "mid", cls: "mi-small mi-scrim mi-strong" }, { i: 3, from: 0.62, to: 0.76, at: "mid", cls: "mi-small mi-scrim mi-strong" }],
    build: function (S) {
      var W = S.W, names = S.wings.map(function (x) { return x.t; }), r = K.rng(2112), rows = [], floats = [], i, j, el, txt;
      S.bg("linear-gradient(160deg,#081c28 0%,#0f3a4a 55%,#1b4958 100%)");
      function floater(i) {
        var k = S.wings[i] ? S.wings[i].k : K.WINGS[i], sc = 0.8 + r() * 0.9;
        return { x: (0.06 + 0.88 * ((i * 0.37 + r() * 0.2) % 1)) * W, y0: 260 + i * 250 + r() * 160, sp: 0.75 + r() * 0.9, sc: sc, rot: (r() - 0.5) * 30,
          L: S.layer({ w: 200, h: 200, html: K.Ci(100, 100, 82, K.mix(K.WING[k], "#0a0f12", 0.2), K.St("#e3c27a", 3.5)) + K.G(K.emblem(k, "#f9f8f6", "#e3c27a"), "translate(100 100)") }) };
      }
      for (i = 0; i < 9; i += 2) floats.push(floater(i));
      for (i = 0; i < ROWS; i++) {
        txt = [];
        for (j = 0; j < 27; j++) txt.push(names[(j + i * 2) % names.length]);
        el = S.box("mi-row"); el.setAttribute("data-k", String(i)); el.textContent = txt.join("  \u00b7  "); el.style.top = (9 + i * 17.5) + "%";
        rows.push({ el: el, dir: (i % 2 ? 1 : -1) * (S.rtl ? -1 : 1), sp: 60 + ((i * 37) % 50), x: "" });
      }
      for (i = 1; i < 9; i += 2) floats.push(floater(i));
      var list = S.box("mi-list"), items = [];
      names.forEach(function (n) { var sp = document.createElement("span"); sp.textContent = n; list.appendChild(sp); items.push({ el: sp, t: -1 }); });
      return {
        update: function (p) {
          var o = K.seg(p, 0.04, 0.14) * (1 - K.seg(p, 0.76, 0.86)), x, t, q;
          for (i = 0; i < ROWS; i++) {
            q = rows[i]; x = ((q.dir > 0 ? -150 : -10) + q.dir * p * q.sp).toFixed(2);
            if (x !== q.x) { q.x = x; q.el.style.transform = "translate3d(" + x + "vw,0,0)"; }
            q.el.style.opacity = (o * (i === 4 ? 0.5 : 1)).toFixed(3);
          }
          for (i = 0; i < floats.length; i++) { q = floats[i]; q.L.t(q.x - 100, q.y0 - p * q.sp * 1500, q.sc, K.seg(p, 0.03, 0.1) * (1 - K.seg(p, 0.8, 0.88)), q.rot + p * 40 * (i % 2 ? 1 : -1)); }
          for (i = 0; i < items.length; i++) {
            q = items[i]; t = K.out(K.seg(p, 0.79 + i * 0.011, 0.87 + i * 0.011));
            if (t === q.t) continue;
            q.t = t; q.el.style.opacity = t.toFixed(3); q.el.style.transform = "translate3d(" + ((1 - t) * (i % 2 ? 26 : -26)).toFixed(2) + "vw,0,0)";
          }
          S.veil(K.seg(p, 0.945, 0.995), S.pageBg);
          S.tone(p > 0.97 && !S.pageDark ? "light" : "dark");
        }
      };
    }
  });
})();
