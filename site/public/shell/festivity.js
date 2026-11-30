/* Festivity themes (docs/site/festivities.md). A plain file, so editing it never rewrites the pages.
   The page carries its candidates in <script type="application/json" data-festivity-config>:
     { "always": false, "items": [{ "slug", "theme", "day", "start", "end", "auto" }] }   (the front page)
     { "always": true, "items": [one festivity] }                                        (a festivity's own page)
     { "hub": true, "items": [...] }                                                      (the Festivities and Themes Browser)
   Front page: a theme with "auto" (status live or scheduled) is switched on only while the visitor's local date is inside
   its window (start..end, inclusive), so the museum returns to its usual look by itself when the window closes. Any theme,
   past ones included, can be opened on purpose with ?festivity=<slug> (the browser's "See it on the front page");
   ?festivity=off shows the plain page. The same choice is made before the first paint by a few inline lines in
   FestivityFront.astro (html.fest-on, data-fest-slug), so the banner's room never makes the page jump; this file loads the
   theme's stylesheet, draws the frame and opens the note. Festivity page: the theme is always on, no note.
   Hub: each card moves to "showing now", "coming" or "earlier" by the same dates.
   Nothing leaves the browser: no request but the theme's stylesheet, no cookie; the note is remembered for this visit only
   (sessionStorage). Without JavaScript the front page stays as usual and the festivity pages keep their theme. */
(function () {
  var cfgEl = document.querySelector("script[data-festivity-config]");
  if (!cfgEl) return;
  var cfg;
  try { cfg = JSON.parse(cfgEl.textContent || "{}"); } catch (e) { return; }
  var items = cfg.items || [];
  if (!items.length) return;

  var pad = function (n) { return (n < 10 ? "0" : "") + n; };
  var iso = function (d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); };
  var now = new Date();
  var today = iso(now);
  var force = null;
  try { force = new URLSearchParams(location.search).get("festivity"); } catch (e) {}

  if (cfg.hub) { hub(); return; }

  var item = null;
  if (cfg.always) item = items[0];
  else if (force === "off") item = null;
  else if (force) item = items.filter(function (i) { return i.slug === force; })[0] || null;
  else item = items.filter(function (i) { return i.auto !== false && i.start <= today && today <= i.end; })[0] || null;

  // The Festivities and Themes Browser: put each card where today's date says it belongs (the build grouped by status).
  function hub() {
    var cards = document.querySelectorAll("[data-fest-card]");
    for (var i = 0; i < cards.length; i++) {
      var c = cards[i];
      var start = c.getAttribute("data-start"), end = c.getAttribute("data-end"), archived = c.getAttribute("data-status") === "archived";
      var group = archived || today > end ? "past" : today < start ? "upcoming" : "now";
      var list = document.querySelector('[data-fest-group="' + group + '"] ul');
      if (list && c.parentNode !== list) list.appendChild(c);
    }
    var groups = document.querySelectorAll("[data-fest-group]");
    for (var g = 0; g < groups.length; g++) {
      var n = groups[g].querySelectorAll("[data-fest-card]").length;
      var empty = groups[g].querySelector("[data-fest-empty]");
      if (empty) empty.hidden = n > 0;
      groups[g].hidden = n === 0 && !empty;
    }
  }

  var drop = function (sel) { var els = document.querySelectorAll(sel); for (var i = 0; i < els.length; i++) els[i].parentNode.removeChild(els[i]); };
  if (!item) { drop("[data-fest-bar]"); drop("[data-fest-ov]"); return; }

  var root = document.documentElement;
  var reduce = false;
  try { reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches || root.getAttribute("data-motion") === "reduce"; } catch (e) {}

  function frame() {
    if (document.querySelector(".fest-frame")) return;
    var f = document.createElement("div");
    f.className = "fest-frame";
    f.setAttribute("aria-hidden", "true");
    f.innerHTML = "<i></i><i></i><i></i><i></i>";
    document.body.appendChild(f);
  }

  function banner() {
    // the banner is already in place (fixed at the top, its room reserved by the page's CSS); keep only this festivity's
    var others = document.querySelectorAll("[data-fest-bar]");
    for (var i = 0; i < others.length; i++) if (others[i].getAttribute("data-fest-bar") !== item.slug) others[i].parentNode.removeChild(others[i]);
  }

  function whenLine(ov) {
    var el = ov.querySelector("[data-fest-when]");
    if (!el || !item.day) return;
    var d = item.day.split("-");
    var day = new Date(+d[0], +d[1] - 1, +d[2]);
    var eve = new Date(day.getTime()); eve.setDate(eve.getDate() - 1);
    var key = today === item.day ? "today" : today === iso(eve) ? "tomorrow" : today < item.day ? "before" : "after";
    var txt = el.getAttribute("data-" + key);
    if (txt) el.textContent = txt;
  }

  function note() {
    var ov = document.querySelector('[data-fest-ov="' + item.slug + '"]');
    var all = document.querySelectorAll("[data-fest-ov]");
    for (var i = 0; i < all.length; i++) if (all[i] !== ov) all[i].parentNode.removeChild(all[i]);
    if (!ov || cfg.always || item.auto === false || typeof ov.showModal !== "function") return;
    var key = "fest:seen:" + item.slug;
    var seen = false;
    try { seen = sessionStorage.getItem(key) === "1"; } catch (e) {}
    if (seen && force !== item.slug) return;
    whenLine(ov);

    var timer = null;
    var IDLE = 60000;
    var close = function () {
      if (!ov.open) return;
      if (reduce) { ov.close(); return; }
      ov.classList.add("closing");
      setTimeout(function () { ov.classList.remove("closing"); if (ov.open) ov.close(); }, 450);
    };
    var arm = function () { clearTimeout(timer); timer = setTimeout(close, IDLE); };
    var evs = ["pointermove", "pointerdown", "keydown", "wheel", "touchstart", "scroll"];
    for (var j = 0; j < evs.length; j++) ov.addEventListener(evs[j], arm, { passive: true, capture: true });
    ov.addEventListener("close", function () {
      clearTimeout(timer);
      try { sessionStorage.setItem(key, "1"); } catch (e) {}
      root.classList.remove("fest-ov-open");
    });
    var btns = ov.querySelectorAll("[data-fest-close]");
    for (var k = 0; k < btns.length; k++) btns[k].addEventListener("click", function (e) { e.preventDefault(); close(); });
    // a click on the dark surround (outside the panel) closes it too
    ov.addEventListener("click", function (e) { if (e.target === ov) close(); });

    root.classList.add("fest-ov-open");
    ov.showModal();
    var first = ov.querySelector("[data-fest-first]");
    if (first) first.focus();
    arm();
  }

  function apply() {
    root.setAttribute("data-festivity", item.theme);
    frame();
    if (!cfg.always) { banner(); note(); }
  }

  // the layer and the theme's tokens: inlined on the front page for a theme in its window, linked otherwise
  if (document.querySelector("style[data-fest-css]")) { apply(); return; }
  var pending = 0;
  ["base", item.theme].forEach(function (name) {
    var href = "/shell/festivity/" + name + ".css";
    if (document.querySelector('link[href="' + href + '"]')) return;
    pending++;
    var link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = href;
    link.onload = function () { if (--pending === 0) apply(); };
    link.onerror = function () { drop("[data-fest-ov]"); };
    document.head.appendChild(link);
  });
  if (pending === 0) apply();
})();
