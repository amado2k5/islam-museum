/* islam.museum intro "manuscript": a reed pen draws one line that becomes a map, an instrument and a building, then the
   whole page. Story: a blank page, the first line, three drawings under three arches, the page complete, come in.
   The page carries no lettering at all: only ruled lines and geometry. */
(function () {
  var MI = window.MuseumIntro; if (!MI) return;
  var K = MI.kit, C = K.C, f = K.f, INK = "#1d3a4a", GOLD = "#b8862f", PW = 1500, PH = 1000, PY = 560, PX = [300, 750, 1200];
  function circ(cx, cy, r) { return "M" + f(cx + r) + " " + f(cy) + "A" + f(r) + " " + f(r) + " 0 1 1 " + f(cx - r) + " " + f(cy) + "A" + f(r) + " " + f(r) + " 0 1 1 " + f(cx + r) + " " + f(cy); }
  function line(d, col, sw) { return '<path data-d="" d="' + d + '" fill="none" stroke="' + (col || INK) + '" stroke-width="' + (sw || 3) + '" stroke-linecap="round" stroke-linejoin="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>'; }
  var NICHE = K.arch(0, 215, 330, 440, "pointed");
  var PANELS = [
    { // a map: two coasts, a route, three cities, a compass
      lines: [line(NICHE, INK, 3.5), line("M-140 -70C-100 -112 -66 -48 -24 -80S44 -122 76 -70S122 -40 140 -92"), line("M-140 70C-104 38 -72 92 -30 60S32 30 62 82S112 100 140 62"),
        line("M-112 128Q-40 -6 18 26T118 -112", GOLD, 3.5), line(K.khatim(-112, 128, 11, 0), GOLD, 2.5), line(K.khatim(18, 26, 11, 0), GOLD, 2.5), line(K.khatim(118, -112, 11, 0), GOLD, 2.5), line(K.star(-96, -128, 4, 26, 6, 0), INK, 2.5)],
      wash: K.P("M-140 -70C-100 -112 -66 -48 -24 -80S44 -122 76 -70S122 -40 140 -92V62C112 100 62 82 62 82S32 30 -30 60S-104 38 -140 70Z", "#3fa7a3", 'opacity=".2"') + K.P(K.khatim(-112, 128, 9, 0), GOLD) + K.P(K.khatim(18, 26, 9, 0), GOLD) + K.P(K.khatim(118, -112, 9, 0), GOLD)
    },
    { // an astrolabe
      lines: [line(NICHE, INK, 3.5), line(circ(0, 20, 122), INK, 4), line(circ(0, 20, 100), INK, 2), line(circ(0, 46, 60), GOLD, 3.5), line("M-100 20H100M0 -80V120", INK, 2), line("M-96 78L96 -38", INK, 4),
        line("M-22 -100L0 -134L22 -100", INK, 3.5), line(circ(0, -148, 12), INK, 3), line("M48 -34q10 12 4 30q-16 -12 -4 -30M-62 -18q10 12 4 30q-16 -12 -4 -30M30 84q10 12 4 30q-16 -12 -4 -30", GOLD, 2.5)],
      wash: K.Ci(0, 20, 100, GOLD, 'opacity=".14"') + K.Ci(0, 20, 7, GOLD)
    },
    { // a building: hall, dome, two minarets, a door
      lines: [line(NICHE, INK, 3.5), line("M-140 150H140", INK, 4), line("M-92 150V10H92V150"), line(K.dome(0, 10, 150, 112, "point")), line("M0 -102V-132", INK, 3), line(circ(0, -140, 7), GOLD, 2.5),
        line("M-128 150V-70H-108V150M-134 -70H-102M-128 -70L-118 -112L-108 -70"), line("M128 150V-70H108V150M134 -70H102M128 -70L118 -112L108 -70"), line(K.arch(0, 150, 50, 92, "pointed"), GOLD, 3.5), line("M-62 60V100M62 60V100M-62 60q0 -14 0 0", INK, 2.5)],
      wash: K.P(K.dome(0, 10, 150, 112, "point"), "#3fa7a3", 'opacity=".28"') + K.P(K.arch(0, 150, 50, 92, "pointed"), GOLD, 'opacity=".75"')
    }
  ];
  MI.register("manuscript", {
    caps: function (S) {
      var wide = S.W >= 1250, at = wide ? "mid" : "low", side = wide ? "start" : "center", cls = wide ? "mi-small mi-side" : "mi-small mi-scrim";
      return [{ i: 0, from: 0, to: 0.075, at: wide ? "mid" : "top", side: side, cls: wide ? "mi-side" : "" }, { i: 1, from: 0.1, to: 0.3, at: at, side: side, cls: cls }, { i: 2, from: 0.36, to: 0.56, at: at, side: side, cls: cls },
        { i: 3, from: 0.62, to: 0.8, at: at, side: side, cls: cls }, { i: 4, from: 0.86, to: 1, at: "low", cls: "mi-small mi-scrim" }];
    },
    build: function (S) {
      var W = S.W, Z = Math.min(W * 0.8 / 360, 1.3), ZA = Math.min(W * 0.94 / PW, 0.86), SY = S.portrait ? 430 : 500, html, i;
      S.bg("radial-gradient(ellipse at 50% 45%,#f8f1df 0%,#ecdcb8 100%)"); S.tone("light");
      S.stage.style.setProperty("--mi-side-x", (0.04 * S.vw).toFixed(0) + "px");
      S.stage.style.setProperty("--mi-side-w", Math.max(180, ((W - 360 * Z) / 2 - 50) * S.u - 0.04 * S.vw).toFixed(0) + "px");
      html = '<g data-g="3">' + line("M40 40H1460V960H40Z", GOLD, 5) + line("M62 62H1438V938H62Z", INK, 2) + line(K.star(750, 190, 16, 96, 72, 0), GOLD, 4) + line(K.khatim(750, 190, 56, 0), INK, 3) + line(circ(750, 190, 22), GOLD, 3) +
        line(K.khatim(110, 110, 26, 0) + K.khatim(1390, 110, 26, 0) + K.khatim(110, 890, 26, 0) + K.khatim(1390, 890, 26, 0), GOLD, 2.5) + line("M150 880H1350M150 902H1350", INK, 2) + "</g>" +
        '<g data-w="3" opacity="0">' + K.P(K.star(750, 190, 16, 96, 72, 0), "#e3c27a", 'opacity=".55"') + K.P(K.khatim(750, 190, 56, 0), "#f8f1df") + K.Ci(750, 190, 22, GOLD) + "</g>";
      for (i = 0; i < 3; i++) html += '<g data-p="' + i + '" transform="translate(' + PX[i] + " " + PY + ')"><g data-w="' + i + '" opacity="0">' + PANELS[i].wash + '</g><g data-g="' + i + '">' + PANELS[i].lines.join("") + "</g></g>";
      var page = S.layer({ flat: true, w: PW, h: PH, html: html });
      var pen = S.layer({ w: 200, h: 200, html: K.P("M6 194L20 160L150 20L176 46L40 180Z", "#6b4a2a") + K.P("M6 194L20 160L40 180Z", INK) + K.P("M150 20L164 6L190 32L176 46Z", GOLD) });
      var groups = [], wash = [], pan = [0, 1, 2].map(function (k) { return { el: page.q('[data-p="' + k + '"]'), o: 1 }; });
      for (i = 0; i < 4; i++) {
        var paths = page.qa('[data-g="' + i + '"] path'), tot = 0, acc = 0, g = [];
        paths.forEach(function (el) { var len = 1; try { len = el.getTotalLength() || 1; } catch (e) { len = 1; } g.push({ el: el, len: len, off: 1 }); tot += len; });
        g.forEach(function (x) { x.a = acc / tot; acc += x.len; x.b = acc / tot; });
        groups.push(g); wash.push({ el: page.q('[data-w="' + i + '"]'), o: 0 });
      }
      var SPAN = [[0.012, 0.29], [0.34, 0.555], [0.6, 0.795], [0.83, 0.92]];
      // Camera stops: scale and the page point held at the screen's focus.
      function cam(p) {
        var a = [Z, PX[0], PY], b = [Z, PX[1], PY], c = [Z, PX[2], PY], d = [ZA, 750, 510], e = [ZA * 7, 750, 190], from, to, t;
        if (p < 0.3) return a;
        if (p < 0.345) { from = a; to = b; t = K.seg(p, 0.3, 0.345); } else if (p < 0.56) return b;
        else if (p < 0.605) { from = b; to = c; t = K.seg(p, 0.56, 0.605); } else if (p < 0.8) return c;
        else if (p < 0.86) { from = c; to = d; t = K.seg(p, 0.8, 0.86); } else if (p < 0.93) return d;
        else { from = d; to = e; t = K.inn(K.seg(p, 0.93, 1)); return [K.lerp(from[0], to[0], t), K.lerp(from[1], to[1], t), K.lerp(from[2], to[2], t)]; }
        t = K.io(t); return [K.lerp(from[0], to[0], t), K.lerp(from[1], to[1], t), K.lerp(from[2], to[2], t)];
      }
      return {
        update: function (p) {
          var c = cam(p), sx = W / 2, tip = null, gi, g, t, j, x, off, o, pt;
          page.zoom(c[0], c[1], c[2], sx, SY, 1);
          // Only the panel being drawn is in view; the others wait until the whole page is shown.
          for (j = 0; j < 3; j++) { o = Math.max(K.seg(p, 0.8, 0.86), 1 - K.seg(Math.abs(c[1] - PX[j]), 110, 300)); if (Math.abs(o - pan[j].o) > 0.004) { pan[j].o = o; pan[j].el.setAttribute("opacity", o.toFixed(3)); } }
          for (gi = 0; gi < 4; gi++) {
            g = groups[gi]; t = K.seg(p, SPAN[gi][0], SPAN[gi][1]);
            for (j = 0; j < g.length; j++) {
              x = g[j]; off = 1 - K.seg(t, x.a, x.b);
              if (Math.abs(off - x.off) > 0.0008) { x.off = off; x.el.setAttribute("stroke-dashoffset", off.toFixed(4)); }
              if (off > 0 && off < 1 && gi < 3) { try { pt = x.el.getPointAtLength((1 - off) * x.len); tip = [PX[gi] + pt.x, PY + pt.y]; } catch (e) { tip = null; } }
            }
            o = K.seg(p, SPAN[gi][1] - 0.02, SPAN[gi][1] + 0.03);
            if (Math.abs(o - wash[gi].o) > 0.004) { wash[gi].o = o; wash[gi].el.setAttribute("opacity", o.toFixed(3)); }
          }
          if (tip) pen.t(sx + (tip[0] - c[1]) * c[0] - 6, SY + (tip[1] - c[2]) * c[0] - 194, 1, 1); else pen.t(0, 0, 1, 0);
          S.veil(K.seg(p, 0.95, 0.995), S.pageBg);
          S.tone(p > 0.97 && S.pageDark ? "dark" : "light");
        }
      };
    }
  });
})();
