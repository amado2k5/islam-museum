/* islam.museum intro "astrolabe": start close on one instrument, step back until it is one light among many, and watch
   the lights join. Story: a detail, the whole object, the night sky, the links between the stars, one eight-point star. */
(function () {
  var MI = window.MuseumIntro; if (!MI) return;
  var K = MI.kit, C = K.C, f = K.f, NODES = 16, R0 = 300;
  MI.register("astrolabe", {
    caps: function (S) {
      var wide = S.W >= 1250;
      return [{ i: 0, from: 0, to: 0.26, at: wide ? "mid" : "low", side: wide ? "start" : "center", cls: wide ? "mi-side" : "mi-scrim" }, { i: 1, from: 0.33, to: 0.5, at: wide ? "mid" : "top", side: wide ? "start" : "center", cls: wide ? "mi-side" : "" },
        { i: 2, from: 0.56, to: 0.8, at: "low", cls: "mi-small mi-scrim" }, { i: 3, from: 0.945, to: 1, at: "mid" }];
    },
    build: function (S) {
      var W = S.W, cx = W / 2, cy = 500, r = K.rng(404), i, a, rad, RS = Math.min(300, W * 0.36), nodes = [], edges = [], html = "", lines = "", dots = "";
      S.bg("radial-gradient(circle at 50% 46%,#143f58 0%,#0a2533 45%,#06141c 100%)");
      S.stage.style.setProperty("--mi-side-x", (0.04 * S.vw).toFixed(0) + "px"); S.stage.style.setProperty("--mi-side-w", Math.max(200, 0.3 * S.vw).toFixed(0) + "px");
      var sky = S.layer({ html: K.stars(W, 1000, Math.round(W / 7), 808) });
      var inst = S.layer({ flat: true, w: 800, h: 900, html: K.G(K.astrolabe(R0, "#d9b46a", "#f3dfa8", "#8c6d3b"), "translate(400 480)") });
      var rete = inst.q("[data-rete]"), rule = inst.q("[data-rule]");
      for (i = 0; i < NODES; i++) {
        a = -Math.PI / 2 + i * Math.PI / 8; rad = i % 2 ? RS * 0.7654 : RS;
        nodes.push({ x0: cx + (r() - 0.5) * W * 0.92, y0: 90 + r() * 800, x1: cx + Math.cos(a) * rad, y1: cy + Math.sin(a) * rad });
      }
      for (i = 0; i < NODES; i++) { edges.push([i, (i + 5) % NODES]); if (i % 2) edges.push([i, (i + 9) % NODES]); }
      for (i = 0; i < edges.length; i++) lines += '<line data-e="" stroke="#e3c27a" stroke-width="1.6" stroke-linecap="round" opacity=".55"/>';
      for (i = 0; i < NODES; i++) lines += '<line data-o="" stroke="#f3dfa8" stroke-width="3" stroke-linecap="round"/>';
      for (i = 0; i < NODES; i++) dots += '<g data-n=""><circle r="15" fill="#ffe9a8" opacity=".18"/><circle r="5.5" fill="#fff6dc"/></g>';
      var net = S.layer({ flat: true, html: '<g data-eg="">' + lines + "</g>" + dots });
      var eEls = net.qa("[data-e]"), oEls = net.qa("[data-o]"), nEls = net.qa("[data-n]"), eg = net.q("[data-eg]");
      var fill = S.layer({ flat: true, html: K.P(K.khatim(cx, cy, RS, 0), S.pageBg) });
      var lastK = -1;
      function place(k) {
        var j, n, m, e;
        for (j = 0; j < NODES; j++) { n = nodes[j]; n.x = K.lerp(n.x0, n.x1, k); n.y = K.lerp(n.y0, n.y1, k); nEls[j].setAttribute("transform", "translate(" + f(n.x) + " " + f(n.y) + ")"); }
        for (j = 0; j < edges.length; j++) { n = nodes[edges[j][0]]; m = nodes[edges[j][1]]; e = eEls[j]; e.setAttribute("x1", f(n.x)); e.setAttribute("y1", f(n.y)); e.setAttribute("x2", f(m.x)); e.setAttribute("y2", f(m.y)); }
        for (j = 0; j < NODES; j++) { n = nodes[j]; m = nodes[(j + 1) % NODES]; e = oEls[j]; e.setAttribute("x1", f(n.x)); e.setAttribute("y1", f(n.y)); e.setAttribute("x2", f(m.x)); e.setAttribute("y2", f(m.y)); }
      }
      return {
        update: function (p) {
          var zo = K.io(K.seg(p, 0.27, 0.5)), sh = K.io(K.seg(p, 0.5, 0.74)), s = K.lerp(3.1, Math.min(0.84, W / 860), zo) * K.lerp(1, 0.24, sh), fx = K.lerp(400 + 196, 400, zo), fy = K.lerp(480 - 120, 480, zo), k, j, o, e;
          inst.zoom(s, fx, fy, cx, K.lerp(K.lerp(500, 540, zo), cy, sh), 1 - K.seg(p, 0.84, 0.93));
          rete.setAttribute("transform", "rotate(" + f(p * 250) + ")"); rule.setAttribute("transform", "rotate(" + f(62 - p * 210) + ")");
          sky.t(0, 0, 1, 0.25 + 0.75 * K.seg(p, 0.4, 0.7));
          k = K.io(K.seg(p, 0.8, 0.93));
          if (k !== lastK) { lastK = k; place(k); }
          o = K.seg(p, 0.5, 0.62);
          net.t(0, 0, 1, o);
          e = K.seg(p, 0.56, 0.72) * (1 - K.seg(p, 0.82, 0.9));
          eg.setAttribute("opacity", "1");
          for (j = 0; j < eEls.length; j++) eEls[j].setAttribute("opacity", (0.55 * K.seg(e, j / eEls.length * 0.7, j / eEls.length * 0.7 + 0.3)).toFixed(3));
          o = K.seg(p, 0.86, 0.935);
          for (j = 0; j < NODES; j++) oEls[j].setAttribute("opacity", K.seg(o, j / NODES * 0.6, j / NODES * 0.6 + 0.4).toFixed(3));
          fill.zoom(K.lerp(1, 14, K.inn(K.seg(p, 0.94, 1))), cx, cy, cx, cy, K.seg(p, 0.925, 0.955));
          S.tone(p > 0.94 && !S.pageDark ? "light" : "dark");
        }
      };
    }
  });
})();
