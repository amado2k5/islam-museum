(function () {
  var w = window, d = document, r = d.documentElement, V = "1";
  var IDS = "gates dusk road manuscript astrolabe tiles rooms sands words garden field mosque caravan/*+ids*/".split(" ");
  var LONG = { road: 6, rooms: 6, sands: 6, field: 6, mosque: 6, caravan: 6/*+long*/ };
  function get(s, k) { try { return w[s].getItem(k); } catch (e) { return null; } }
  function put(s, k, v) { try { w[s].setItem(k, v); } catch (e) { /* storage blocked */ } }
  try {
    var q = new URLSearchParams(location.search).get("intro"), forced = q !== null && q !== "0" && q !== "off", pick = null, i, j, t;
    if (q !== null && !forced) return;
    if (w.innerWidth < 300 || w.innerHeight < 400) return;
    // The bare address sends a visitor on to their own language (a language they chose in the header, else the
    // browser's): shell.js does that a moment later, by this same rule, and the intro then plays there, in that language.
    var ua = navigator.userAgent || "", LG = ["en", "ur", "fr", "es", "tr", "id"];
    if (location.pathname === "/" && !/bot|crawl|spider|slurp|preview|lighthouse|headless/i.test(ua)) {
      var ch = get("localStorage", "lang"), lg = ch === "ar" || LG.indexOf(ch) >= 0 ? ch : String(navigator.language || (navigator.languages || [])[0] || "").toLowerCase().split("-")[0];
      if (LG.indexOf(lg) >= 0) return;
    }
    if (forced) pick = IDS.indexOf(q) >= 0 ? q : IDS[parseInt(q, 10) - 1] || null;
    else {
      // Every arrival plays one: a new tab or window, a typed address, a bookmark, an outside link, a refresh. Coming home
      // from another page of the museum, or stepping Back or Forward, does not: that reader is already inside.
      var nav = performance.getEntriesByType && performance.getEntriesByType("navigation")[0], kind = nav ? nav.type : "navigate", inside = false;
      try { inside = kind !== "reload" && !!d.referrer && new URL(d.referrer).origin === location.origin && new URL(d.referrer).pathname !== "/"; } catch (e) { inside = false; }
      if (location.hash || navigator.webdriver || /bot|crawl|spider|slurp|preview|headless/i.test(ua) || inside || kind === "back_forward" ||
        r.dataset.effects === "reduced" || r.dataset.motion === "reduce" || r.dataset.contrast === "high" || r.dataset.view === "tv" ||
        matchMedia("(prefers-reduced-motion: reduce)").matches || matchMedia("(forced-colors: active)").matches) return;
    }
    var saved = (get("localStorage", "museum:intro") || "").split("|"), bag = (saved[1] || "").split(",").filter(function (x) { return IDS.indexOf(x) >= 0; });
    if (pick) bag = bag.filter(function (x) { return x !== pick; });
    else {
      if (!bag.length) {
        bag = IDS.slice();
        for (i = bag.length - 1; i > 0; i--) { j = Math.floor(Math.random() * (i + 1)); t = bag[i]; bag[i] = bag[j]; bag[j] = t; }
        if (bag[0] === saved[0]) bag.push(bag.shift());
      }
      pick = bag.shift();
    }
    put("localStorage", "museum:intro", pick + "|" + bag.join(","));
    r.setAttribute("data-intro", pick);
    if (LONG[pick]) r.style.setProperty("--intro-pages", LONG[pick]);
    var m = w.__mi = { id: pick };
    // An intro starts at its beginning, also after a refresh further down the page; the page's own setting returns when it ends.
    try { if ("scrollRestoration" in history) { m.sr = history.scrollRestoration; history.scrollRestoration = "manual"; } } catch (e) { m.sr = ""; }
    var bail = function () {
      if (w.__mi !== m || m.on) return;
      w.__mi = null; r.removeAttribute("data-intro"); r.style.removeProperty("--intro-pages");
      try { if (m.sr) history.scrollRestoration = m.sr; } catch (e) { /* left as it is */ }
    };
    var l = m.css = d.createElement("link");
    l.rel = "stylesheet"; l.fetchPriority = "high"; l.href = "/shell/intro/intro.css?v=" + V; d.head.appendChild(l);
    ["core", pick].forEach(function (n) { var s = d.createElement("script"); s.src = "/shell/intro/" + n + ".js?v=" + V; s.async = false; s.fetchPriority = "high"; s.onerror = bail; d.head.appendChild(s); });
    setTimeout(bail, 4000);
  } catch (e) { r.removeAttribute("data-intro"); }
})();
