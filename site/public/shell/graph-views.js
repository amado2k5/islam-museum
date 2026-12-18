/* Views of the graph: five ways of drawing what the museum's graph service returns, one per page under
   /<lang>/graph/views/ (markup: site/src/pages/[lang]/graph/views/[view].astro; styles: graph-views.css). A plain
   file, not bundled, loaded by those pages only.

     3d        a record and its neighbours as a cloud you can turn       3d-force-graph (MIT), which carries three.js
     timeline  a scholar's teachers and students along the Hijri years   D3 (ISC)
     matrix    a neighbourhood as a grid of who is tied to whom          D3
     shape     what the graph is made of: kinds, relations, centuries    D3
     galaxy    the best-connected records, all at once                   D3 for the arrangement, Sigma and Graphology (MIT) to draw

   Each page already says, as plain HTML, what its view is for and how to read it, so nothing here is needed to read
   the page. This script asks the graph service (docs/adr/0003; the one address in data-api, /v1/graph/ on the API
   host) and draws. It calls nothing else, sets no cookie and stores nothing on the device; a view's state lives in
   the page address so it can be shared. Under every drawing is the same content as a table.

   If the graph service does not answer, the view stays hidden and the page says so. */
(function () {
  "use strict";
  var root = document.querySelector("[data-graph-view]"), cfgEl = document.getElementById("gv-config");
  if (!root || !cfgEl || !window.fetch || !window.URLSearchParams || !window.AbortController) return;
  var C;
  try { C = JSON.parse(cfgEl.textContent); } catch (e) { return; }
  var T = C.t, LANG = C.lang, RTL = C.dir === "rtl", VIEW = root.getAttribute("data-graph-view");
  var API = String(root.getAttribute("data-api") || "").replace(/\/+$/, "");
  // On a developer's machine a view may be pointed at a local Worker (?api=http://127.0.0.1:8799/v1/graph). Never elsewhere.
  if (/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)) {
    var over = new URLSearchParams(location.search).get("api");
    if (over && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?\/v1\/graph$/.test(over)) API = over;
  }
  if (!/^https?:\/\/[^/]+\/v1\/graph$/.test(API)) return;

  // The same colour for a kind of record as in the workbench.
  var CLASS_COLOR = { person: "#3d7ab8", work: "#b08a3c", group: "#2a9d8f", concept: "#a8916a", place: "#7d8f3a", event: "#6b7fd1", polity: "#a9744f", building: "#9a7a45", period: "#9b6fc0", practice: "#3f9c78", passage: "#5b8a99", object: "#b5654a", question: "#8d6aa8" };
  // Families of relation, as the graph service groups them (workers/graph-api/src/params.js), for the grid's colours.
  var FAMILY = { student_of: "teacher_student", authored: "authored_commented", commentary_on: "authored_commented", translation_of: "authored_commented", issued: "authored_commented", delivered: "authored_commented", composed: "authored_commented", critic_of: "refuted_debated", debated_with: "refuted_debated", responded_to: "refuted_debated", opposed: "refuted_debated", condemned: "refuted_debated", influenced: "influence", relies_on: "influence", agrees_with: "influence", mentions: "cited_in", about: "cited_in", wrote_about: "cited_in", basis_for: "cited_in", rules_on: "cited_in", related_to: "cited_in", born_in: "located_in", died_in: "located_in", buried_in: "located_in", lived_in: "located_in", traveled_to: "located_in", located_in: "located_in", occurred_at: "located_in", made_in: "located_in", child_of: "family", spouse_of: "family", sibling_of: "family", member_of: "affiliation", founder_of: "affiliation", split_from: "affiliation", merged_into: "affiliation" };
  var FAMILY_COLOR = { teacher_student: "#3d7ab8", authored_commented: "#b08a3c", refuted_debated: "#c0604a", influence: "#9b6fc0", cited_in: "#8a8f98", located_in: "#7d8f3a", family: "#2a9d8f", affiliation: "#a9744f", other: "#6b7280" };
  var VENDOR = {
    d3: "/vendor/d3-7.9.2.min.js", fg3d: "/vendor/3d-force-graph-1.80.3.min.js",
    graphology: "/vendor/graphology-0.26.0.umd.min.js", sigma: "/vendor/sigma-4.0.6.min.js",
  };
  var SVGNS = "http://www.w3.org/2000/svg";
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- small helpers ----------
  function q(sel, el) { return (el || root).querySelector(sel); }
  function qa(sel, el) { return Array.prototype.slice.call((el || root).querySelectorAll(sel)); }
  function h(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  // A name may have fallen back to another language than the page: it takes its own direction.
  function auto(tag, cls, text) { var e = h(tag, cls, text); e.dir = "auto"; return e; }
  function s(tag, attrs, text) { var e = document.createElementNS(SVGNS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (text != null) e.textContent = text; return e; }
  function fill(str, vars) { return String(str).replace(/\{([a-z]+)\}/g, function (m, k) { return vars[k] != null ? vars[k] : m; }); }
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function clear(el) { while (el.firstChild) el.removeChild(el.firstChild); }
  function colorOf(cls) { return CLASS_COLOR[cls] || "#8a8a8a"; }
  function classLabel(cls) { return C.classes[cls] || cls; }
  function familyOf(type) { return FAMILY[type] || "other"; }
  function familyLabel(f) { return C.rel[f] || C.rel.other || f; }
  function pageOf(id) { return "/" + LANG + "/" + id + "/"; }
  function num(n) { try { return Number(n).toLocaleString(LANG === "ur" ? "en" : LANG); } catch (e) { return String(n); } }
  // Read on the view itself: it inherits the site's colours and adds its own (graph-views.css), in light and in dark.
  function cssVar(name, fallback) { var v = getComputedStyle(root).getPropertyValue(name); return (v && v.trim()) || fallback; }
  /** A figure in brackets after a name. Isolated, so the brackets keep their side when the text around them runs right to left. */
  function inBrackets(n) { return " \u2066(" + n + ")\u2069"; }
  function link(href, text, cls) { var a = h("a", cls, text); a.href = href; return a; }
  function button(label, fn, cls) { var b = h("button", cls || "gv-mini", label); b.type = "button"; b.addEventListener("click", fn); return b; }

  var statusEl = q("[data-gv-status]"), stage = q("[data-gv-stage]"), card = q("[data-gv-card]"), legend = q("[data-gv-legend]"),
    tools = q("[data-gv-tools]"), tableBox = q("[data-gv-table]"), form = q("[data-gv-form]");
  function say(text, busy) { if (statusEl) statusEl.textContent = text || ""; root.classList.toggle("is-busy", !!busy); }
  // A commit id is Latin letters and digits: inside Arabic or Urdu text it is isolated so it does not reorder its neighbours.
  function stamp(commit) { return commit ? fill(T.graph_from, { commit: "\u2068" + String(commit).slice(0, 12) + "\u2069" }) : ""; }

  // ---------- the graph service ----------
  var inflight = null;
  function api(path, params, keep) {
    var qs = new URLSearchParams();
    for (var k in params) if (params[k] != null && params[k] !== "" && params[k] !== false) qs.set(k, params[k]);
    qs.set("lang", LANG);
    var ctl = new AbortController();
    if (!keep) { if (inflight) inflight.abort(); inflight = ctl; }
    var timer = setTimeout(function () { ctl.abort(); }, 30000);
    return fetch(API + "/" + path + "?" + qs.toString(), { signal: ctl.signal, credentials: "omit", referrerPolicy: "no-referrer" })
      .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, status: r.status, body: j }; }); })
      .then(function (res) { clearTimeout(timer); return res; }, function (err) { clearTimeout(timer); throw err; });
  }
  function failed(res) {
    if (res && res.status === 404) say(T.not_found); else say(T.failed);
  }
  var scripts = {};
  function loadScript(src) {
    if (!scripts[src]) scripts[src] = new Promise(function (ok, no) {
      var el = document.createElement("script"); el.src = src; el.async = false;
      el.onload = ok; el.onerror = function () { delete scripts[src]; no(new Error("script")); };
      document.head.appendChild(el);
    });
    return scripts[src];
  }
  function loadAll(list) { return list.reduce(function (p, src) { return p.then(function () { return loadScript(src); }); }, Promise.resolve()); }

  // ---------- the address holds the view ----------
  var S = { root: "", depth: "", size: "", mentions: "", order: "" };
  function readAddress() {
    var p = new URLSearchParams(location.search);
    for (var k in S) { var v = p.get(k); if (v != null && /^[a-z0-9_/-]{1,220}$/i.test(v)) S[k] = v; }
  }
  function writeAddress() {
    var p = new URLSearchParams(location.search);
    for (var k in S) { if (S[k]) p.set(k, S[k]); else p.delete(k); }
    var qs = p.toString();
    try { history.replaceState(history.state, "", location.pathname + (qs ? "?" + qs : "")); } catch (e) { /* a file:// page */ }
  }

  // ---------- the reading card, the legend, the table, the tools ----------
  function yearsOf(n) {
    var d = n.dates || {};
    return { b: d.birth_ah != null ? d.birth_ah : d.start_ah, d: d.death_ah != null ? d.death_ah : d.end_ah, bce: d.birth_ce != null ? d.birth_ce : d.start_ce, dce: d.death_ce != null ? d.death_ce : d.end_ce, century: d.century_ah };
  }
  function datesLine(n) {
    var y = yearsOf(n), parts = [];
    if (y.b != null || y.d != null) parts.push((y.b != null ? y.b : "?") + "\u2013" + (y.d != null ? y.d : "?") + " " + T.ah);
    if (y.bce != null || y.dce != null) parts.push((y.bce != null ? y.bce : "?") + "\u2013" + (y.dce != null ? y.dce : "?") + " " + T.ce);
    if (!parts.length && y.century != null) parts.push(fill(T.century_n, { n: y.century }));
    return parts.join(" \u00b7 ");
  }
  function showRecord(n, more) {
    if (!card) return;
    clear(card);
    if (!n) { card.appendChild(h("p", "gv-muted", T.card_empty)); return; }
    var head = auto("h2", "gv-h", n.label || n.id);
    card.appendChild(head);
    var kind = h("p", "gv-kind");
    var dot = h("span", "gv-dot"); dot.style.background = colorOf(n.class); kind.appendChild(dot);
    kind.appendChild(document.createTextNode(classLabel(n.class)));
    card.appendChild(kind);
    var dl = datesLine(n); if (dl) card.appendChild(h("p", "gv-dates", dl));
    if (n.degree != null) card.appendChild(h("p", "gv-muted", T.connections + ": " + num(n.degree)));
    if (n.summary) card.appendChild(auto("p", "gv-summary", n.summary.replace(/\s*\{cite:[^}]*\}/g, "")));
    var acts = h("p", "gv-acts");
    if (!n.stub) acts.appendChild(link(pageOf(n.id), T.open_entry, "gv-link"));
    acts.appendChild(link("/" + LANG + "/graph/workbench/?mode=explore&root=" + encodeURIComponent(n.id) + "&depth=1", T.open_workbench, "gv-link"));
    card.appendChild(acts);
    if (more) more(card, n);
  }
  function showRelation(a, e, b) {
    if (!card) return;
    clear(card);
    card.appendChild(h("h2", "gv-h", T.relation));
    var line = h("p", "gv-rel");
    line.appendChild(link(pageOf(a.id), a.label || a.id, "gv-link")); line.lastChild.dir = "auto";
    line.appendChild(h("span", "gv-rel-name", " \u2014 " + (e.label || e.type) + " \u2192 "));
    line.appendChild(link(pageOf(b.id), b.label || b.id, "gv-link")); line.lastChild.dir = "auto";
    card.appendChild(line);
    card.appendChild(h("p", "gv-muted", e.verified ? T.has_source : T.no_source));
    var acts = h("p", "gv-acts");
    acts.appendChild(link("/" + LANG + "/graph/workbench/?mode=trace&from=" + encodeURIComponent(a.id) + "&to=" + encodeURIComponent(b.id), T.open_workbench, "gv-link"));
    card.appendChild(acts);
  }
  function drawLegend(items) {
    if (!legend) return;
    clear(legend);
    items.forEach(function (it) {
      var li = h("span", "gv-legend-item"); var dot = h("span", "gv-dot"); dot.style.background = it.color;
      li.appendChild(dot); li.appendChild(document.createTextNode(it.label + (it.count != null ? inBrackets(num(it.count)) : "")));
      legend.appendChild(li);
    });
  }
  function classLegend(nodes) {
    var by = {}; nodes.forEach(function (n) { by[n.class] = (by[n.class] || 0) + 1; });
    drawLegend(Object.keys(by).sort(function (a, b) { return by[b] - by[a]; }).map(function (c) { return { color: colorOf(c), label: classLabel(c), count: by[c] }; }));
  }
  function table(cols, rows) {
    var t = h("table", "gv-t"), thead = h("thead"), tr = h("tr");
    cols.forEach(function (c) { var th = h("th", null, c); th.scope = "col"; tr.appendChild(th); });
    thead.appendChild(tr); t.appendChild(thead);
    var tb = h("tbody");
    rows.forEach(function (r) { var row = h("tr"); r.forEach(function (cell) { var td = h("td"); if (cell && cell.nodeType) td.appendChild(cell); else td.textContent = cell == null ? "" : cell; row.appendChild(td); }); tb.appendChild(row); });
    t.appendChild(tb);
    return t;
  }
  function nameLink(n) { var a = n.stub ? auto("span", null, n.label || n.id) : link(pageOf(n.id), n.label || n.id); a.dir = "auto"; return a; }
  /** The same content as a table: what a reader who cannot use the drawing reads instead. */
  function drawTable(nodes, edges) {
    if (!tableBox) return;
    var body = q("[data-gv-table-body]", tableBox); clear(body);
    var by = {}; nodes.forEach(function (n) { by[n.id] = n; });
    body.appendChild(h("h3", "gv-h3", T.table_records + inBrackets(num(nodes.length))));
    body.appendChild(table([T.record, T.kind, T.century_head, T.connections], nodes.slice(0, 500).map(function (n) {
      var y = yearsOf(n); return [nameLink(n), classLabel(n.class), y.century != null ? y.century : "", n.degree != null ? num(n.degree) : ""];
    })));
    if (edges && edges.length) {
      body.appendChild(h("h3", "gv-h3", T.table_relations + inBrackets(num(edges.length))));
      body.appendChild(table([T.from, T.relation, T.to], edges.slice(0, 500).map(function (e) {
        var a = by[e.from], b = by[e.to]; return [a ? nameLink(a) : e.from, e.label || e.type, b ? nameLink(b) : e.to];
      })));
    }
    tableBox.hidden = false;
  }
  /** Ways out of a drawing: the same selection as a file, and in Gephi Lite, which opens a GraphML file by its address. */
  function drawTools(answer) {
    if (!tools) return;
    clear(tools);
    if (answer && answer.queryHash) {
      var base = API + "/files/" + answer.queryHash;
      tools.appendChild(h("span", "gv-muted gv-tools-label", T.export + ":"));
      [["graphml", T.export_graphml], ["jsonld", T.export_jsonld], ["csv", T.export_csv]].forEach(function (f) {
        var a = link(base + "." + f[0], f[1], "gv-mini"); a.rel = "noopener"; a.setAttribute("download", "islam-museum-graph." + f[0]); tools.appendChild(a);
      });
      var g = link("https://lite.gephi.org/?file=" + encodeURIComponent(base + ".graphml"), T.gephi, "gv-mini");
      g.target = "_blank"; g.rel = "noopener noreferrer"; g.title = T.gephi_note; tools.appendChild(g);
    }
    if (answer && answer.graph && answer.graph.commit) tools.appendChild(h("span", "gv-commit", stamp(answer.graph.commit)));
    tools.hidden = false;
  }

  // ---------- choosing a record by name ----------
  function picker(onChoose) {
    var input = q("[data-gv-input]"), list = q("[data-gv-suggest]");
    if (!input || !list) return null;
    var timer = null, kinds = input.getAttribute("data-kinds") || "";
    function close() { list.hidden = true; input.setAttribute("aria-expanded", "false"); clear(list); }
    function choose(n) { input.value = n.label || n.id; input.setAttribute("data-id", n.id); close(); if (onChoose) onChoose(n.id); }
    function suggest() {
      var text = input.value.trim(); input.setAttribute("data-id", "");
      if (text.length < 2) { close(); return; }
      api("search", { q: text, limit: 8, nodeTypes: kinds }, true).then(function (res) {
        if (!res.ok || input.value.trim() !== text) return;
        clear(list);
        res.body.results.forEach(function (n) {
          var li = h("li", "gv-option"); li.setAttribute("role", "option"); li.tabIndex = -1;
          li.appendChild(auto("span", "gv-option-name", n.label || n.id));
          li.appendChild(h("span", "gv-option-kind", classLabel(n.class) + (datesLine(n) ? " \u00b7 " + datesLine(n) : "")));
          li.addEventListener("mousedown", function (ev) { ev.preventDefault(); choose(n); });
          li.addEventListener("keydown", function (ev) {
            if (ev.key === "Enter") { ev.preventDefault(); choose(n); }
            else if (ev.key === "ArrowDown" && li.nextSibling) { ev.preventDefault(); li.nextSibling.focus(); }
            else if (ev.key === "ArrowUp") { ev.preventDefault(); (li.previousSibling || input).focus(); }
            else if (ev.key === "Escape") { close(); input.focus(); }
          });
          list.appendChild(li);
        });
        list.hidden = !res.body.results.length; input.setAttribute("aria-expanded", String(!list.hidden));
      }, function () { /* a newer request replaced this one */ });
    }
    input.addEventListener("input", function () { clearTimeout(timer); timer = setTimeout(suggest, 250); });
    input.addEventListener("keydown", function (ev) {
      if (ev.key === "ArrowDown" && !list.hidden && list.firstChild) { ev.preventDefault(); list.firstChild.focus(); }
      else if (ev.key === "Escape") close();
    });
    input.addEventListener("blur", function () { setTimeout(function () { if (!list.contains(document.activeElement)) close(); }, 150); });
    return {
      /** The id the box stands for: the one chosen, an id typed as class/slug, or the first record the name finds. */
      resolve: function () {
        var id = input.getAttribute("data-id"), text = input.value.trim();
        if (id) return Promise.resolve(id);
        if (/^[a-z]+\/[a-z0-9][a-z0-9-]*$/.test(text)) return Promise.resolve(text);
        if (!text) return Promise.resolve("");
        return api("search", { q: text, limit: 1, nodeTypes: kinds }, true).then(function (res) { return res.ok && res.body.results[0] ? res.body.results[0].id : ""; });
      },
      set: function (n) { input.value = n.label || n.id; input.setAttribute("data-id", n.id); },
    };
  }
  function setSelect(sel, value) { var el = q(sel); if (el && value && qa("option", el).some(function (o) { return o.value === value; })) el.value = value; return el; }

  // ============================================================ 3D ============================================================
  function view3d() {
    var pick = picker(), G = null, spin = null, data = null, angle = 0, fitNext = false;
    var depthEl = setSelect("[data-gv-depth]", S.depth);
    function webgl() { try { var c = document.createElement("canvas"); return !!(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl"))); } catch (e) { return false; } }
    function stopSpin() { if (spin) { clearInterval(spin); spin = null; } var b = q("[data-gv-spin]"); if (b) { b.textContent = T.spin; b.setAttribute("aria-pressed", "false"); } }
    function draw(body) {
      data = body;
      var nodes = body.nodes.map(function (n) { return Object.assign({}, n); });
      var ids = {}; nodes.forEach(function (n) { ids[n.id] = n; });
      var links = body.edges.filter(function (e) { return ids[e.from] && ids[e.to]; }).map(function (e) { return { source: e.from, target: e.to, type: e.type, label: e.label, verified: e.verified, edge: e }; });
      classLegend(nodes); drawTable(body.nodes, body.edges); drawTools(body);
      say(fill(T.counts, { nodes: num(nodes.length), edges: num(links.length) }) + (body.truncated ? " \u00b7 " + T.truncated : ""));
      showRecord(ids[body.centre], centreAction);
      if (!webgl()) { stage.appendChild(h("p", "gv-muted gv-pad", T.no_webgl)); if (tableBox) tableBox.open = true; return; }
      return loadAll([VENDOR.fg3d]).then(function () {
        if (!G) {
          clear(stage);
          G = new window.ForceGraph3D(stage, { controlType: "orbit" })
            .backgroundColor("#10151c").showNavInfo(false)
            .nodeLabel(function (n) { return '<span dir="auto">' + esc(n.label || n.id) + "</span>"; })
            .nodeColor(function (n) { return colorOf(n.class); })
            .nodeVal(function (n) { return n.id === data.centre ? 14 : Math.max(1.5, Math.sqrt(n.degree || 1)); })
            .nodeRelSize(3).nodeOpacity(0.95).nodeResolution(14)
            .linkLabel(function (l) { return esc(l.label || l.type); })
            .linkColor(function (l) { return FAMILY_COLOR[familyOf(l.type)]; }).linkOpacity(0.45).linkWidth(0.5)
            .linkDirectionalArrowLength(2.4).linkDirectionalArrowRelPos(1)
            .linkDirectionalParticles(function (l) { return !reduced && l.verified ? 2 : 0; }).linkDirectionalParticleWidth(1.3).linkDirectionalParticleSpeed(0.006)
            .onNodeClick(function (n) {
              stopSpin(); showRecord(n, centreAction);
              var dist = 110, r = 1 + dist / Math.max(1, Math.hypot(n.x, n.y, n.z));
              G.cameraPosition({ x: n.x * r, y: n.y * r, z: n.z * r }, n, reduced ? 0 : 1100);
            })
            .onLinkClick(function (l) { showRelation(l.source, l.edge, l.target); })
            .onBackgroundClick(function () { stopSpin(); })
            .onEngineStop(function () { if (fitNext) { fitNext = false; G.zoomToFit(reduced ? 0 : 700, 70); } });
          // The cloud is opened out before it is first drawn, so the first framing already holds it; then it settles.
          G.warmupTicks(90).cooldownTicks(reduced ? 0 : 160);
          var fit = function () { G.width(stage.clientWidth).height(stage.clientHeight); };
          fit();
          if (window.ResizeObserver) new ResizeObserver(fit).observe(stage); else window.addEventListener("resize", fit);
        }
        fitNext = true;
        G.graphData({ nodes: nodes, links: links });
        // A first framing straight away, so it is never a speck in the middle; the framing after it settles is the one kept.
        setTimeout(function () { if (fitNext && !document.hidden) G.zoomToFit(0, 80); }, 350);
      });
    }
    function centreAction(el, n) {
      if (n.id === S.root) return;
      el.appendChild(button(T.make_centre, function () { S.root = n.id; if (pick) pick.set(n); load(); }, "gv-mini"));
    }
    function load() {
      stopSpin();
      S.depth = depthEl ? depthEl.value : "1";
      writeAddress(); say(T.loading, true);
      return api("neighborhood", { slug: S.root, depth: S.depth, limit: S.depth === "1" ? 120 : 180 }).then(function (res) {
        if (!res.ok) { failed(res); return; }
        if (pick) { var c = res.body.nodes[0]; if (c && c.id === S.root) pick.set(c); }
        return draw(res.body);
      }, function (e) { if (e && e.name === "AbortError") return; say(T.failed); });
    }
    // A page opened in a tab that is not in front draws nothing until it is looked at: frame the cloud then.
    document.addEventListener("visibilitychange", function () { if (!document.hidden && G && fitNext) setTimeout(function () { if (fitNext) G.zoomToFit(0, 80); }, 400); });
    var spinBtn = q("[data-gv-spin]");
    if (spinBtn) {
      if (reduced) spinBtn.hidden = true;
      spinBtn.addEventListener("click", function () {
        if (!G) return;
        if (spin) { stopSpin(); return; }
        var cam = G.cameraPosition(), dist = Math.hypot(cam.x, cam.z) || 400; angle = Math.atan2(cam.x, cam.z);
        spin = setInterval(function () { angle += Math.PI / 900; G.cameraPosition({ x: dist * Math.sin(angle), z: dist * Math.cos(angle) }); }, 30);
        spinBtn.textContent = T.stop; spinBtn.setAttribute("aria-pressed", "true");
      });
    }
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      pick.resolve().then(function (id) { if (!id) { say(T.not_found); return; } S.root = id; load(); });
    });
    if (!S.root) S.root = C.defaults.root;
    return load();
  }

  // ============================================================ timeline ============================================================
  function viewTimeline() {
    var pick = picker(), depthEl = setSelect("[data-gv-depth]", S.depth);
    function draw(body) {
      var d3 = window.d3, by = {}; body.nodes.forEach(function (n) { by[n.id] = n; });
      // Rows from the farthest teachers down to the farthest students, the scholar between them.
      var rows = [], level = {};
      body.teachers.slice().reverse().forEach(function (ids, i) { var lv = -(body.teachers.length - i); ids.forEach(function (id) { level[id] = lv; }); });
      level[body.scholar] = 0;
      body.students.forEach(function (ids, i) { ids.forEach(function (id) { level[id] = i + 1; }); });
      var key = function (n) { var y = yearsOf(n); return y.d != null ? y.d : y.b != null ? y.b + 60 : 99999; };
      Object.keys(level).forEach(function (id) { if (by[id]) rows.push(by[id]); });
      rows.sort(function (a, b) { return level[a.id] - level[b.id] || key(a) - key(b) || String(a.label).localeCompare(String(b.label)); });
      var dated = rows.filter(function (n) { var y = yearsOf(n); return y.b != null || y.d != null; });
      classLegend([]); drawTable(rows, body.edges); drawTools(body);
      clear(stage);
      say(fill(T.counts, { nodes: num(rows.length), edges: num(body.edges.length) }) + (rows.length - dated.length ? " \u00b7 " + fill(T.undated, { n: num(rows.length - dated.length) }) : ""));
      showRecord(by[body.scholar], chooseAction);
      if (!dated.length) { stage.appendChild(h("p", "gv-muted gv-pad", T.none_dated)); if (tableBox) tableBox.open = true; return; }

      var lo = d3.min(dated, function (n) { var y = yearsOf(n); return y.b != null ? y.b : y.d - 10; }), hi = d3.max(dated, function (n) { var y = yearsOf(n); return y.d != null ? y.d : y.b + 10; });
      lo = Math.floor((lo - 15) / 10) * 10; hi = Math.ceil((hi + 15) / 10) * 10;
      var W = Math.max(680, stage.clientWidth || 680), rowH = 28, top = 56, left = 14, right = 14, H = top + rows.length * rowH + 16;
      var x = d3.scaleLinear().domain([lo, hi]).range(RTL ? [W - right, left] : [left, W - right]);
      var svg = s("svg", { viewBox: "0 0 " + W + " " + H, width: W, height: H, role: "img", "aria-label": T.canvas_label, class: "gv-svg" });
      // Two rulers: Hijri years, and the Gregorian years they fall in (a Hijri year is about 0.97 of a solar one).
      var step = hi - lo > 400 ? 100 : hi - lo > 160 ? 50 : hi - lo > 60 ? 20 : 10;
      for (var yv = Math.ceil(lo / step) * step; yv <= hi; yv += step) {
        svg.appendChild(s("line", { x1: x(yv), x2: x(yv), y1: top - 8, y2: H - 8, class: "gv-grid" }));
        svg.appendChild(s("text", { x: x(yv), y: 18, class: "gv-tick", "text-anchor": "middle" }, yv + " " + T.ah));
        svg.appendChild(s("text", { x: x(yv), y: 34, class: "gv-tick gv-tick-2", "text-anchor": "middle" }, Math.round(yv * 0.970224 + 621.57) + " " + T.ce));
      }
      var yOf = {}; rows.forEach(function (n, i) { yOf[n.id] = top + i * rowH + rowH / 2; });
      // Where a tie meets a life: at its end for a teacher, at its start for a student; a life with no year on record
      // has its mark at the edge of the drawing, and its ties meet it there.
      var edgeX = RTL ? W - right - 8 : left + 8;
      var anchor = function (n, late) { var y = yearsOf(n); return y.b == null && y.d == null ? edgeX : x(late ? (y.d != null ? y.d : y.b) : (y.b != null ? y.b : y.d)); };
      // The scholar's own row, and the bands of teachers and students.
      svg.appendChild(s("rect", { x: 0, y: yOf[body.scholar] - rowH / 2, width: W, height: rowH, class: "gv-row-self" }));
      // Curves from teacher to student. student_of is stored (student)->(teacher).
      var linkLayer = s("g", { class: "gv-links" }); svg.appendChild(linkLayer);
      body.edges.forEach(function (e) {
        var st = by[e.from], te = by[e.to]; if (!st || !te || yOf[st.id] == null || yOf[te.id] == null) return;
        var ys = yearsOf(st), yt = yearsOf(te), wrong = yt.b != null && ys.d != null && yt.b > ys.d;
        var x1 = anchor(te, true), y1 = yOf[te.id], x2 = anchor(st, false), y2 = yOf[st.id], mid = (y1 + y2) / 2;
        var p = s("path", { d: "M" + x1 + "," + y1 + " C" + x1 + "," + mid + " " + x2 + "," + mid + " " + x2 + "," + y2, class: "gv-link-line" + (wrong ? " is-wrong" : ""), "data-a": te.id, "data-b": st.id });
        p.appendChild(s("title", {}, (te.label || te.id) + " \u2192 " + (st.label || st.id) + (wrong ? " \u2014 " + T.anachronism : "")));
        linkLayer.appendChild(p);
      });
      rows.forEach(function (n) {
        var y = yearsOf(n), cy = yOf[n.id], g = s("g", { class: "gv-life" + (n.id === body.scholar ? " is-self" : ""), tabindex: "0", role: "button", "data-id": n.id });
        g.appendChild(s("title", {}, (n.label || n.id) + (datesLine(n) ? " \u00b7 " + datesLine(n) : "")));
        var edge;
        if (y.b != null && y.d != null) {
          var xa = Math.min(x(y.b), x(y.d)), w = Math.max(3, Math.abs(x(y.d) - x(y.b)));
          g.appendChild(s("rect", { x: xa, y: cy - 6, width: w, height: 12, rx: 3, class: "gv-bar", fill: colorOf(n.class) }));
          edge = RTL ? xa : xa + w;
        } else if (y.b != null || y.d != null) {
          var px = x(y.d != null ? y.d : y.b);
          g.appendChild(s("path", { d: "M" + px + "," + (cy - 7) + " L" + (px + 6) + "," + cy + " L" + px + "," + (cy + 7) + " L" + (px - 6) + "," + cy + " Z", class: "gv-mark", fill: colorOf(n.class) }));
          edge = RTL ? px - 6 : px + 6;
        } else {
          g.appendChild(s("circle", { cx: edgeX, cy: cy, r: 5, class: "gv-mark gv-mark-none" }));
          edge = RTL ? edgeX - 6 : edgeX + 6;
        }
        var text = s("text", { x: edge + (RTL ? -7 : 7), y: cy + 4, class: "gv-name", "text-anchor": "start", direction: RTL ? "rtl" : "ltr" }, (n.label || n.id) + (y.d != null ? " \u00b7 " + T.died_short + " " + y.d : ""));
        // A name that would run off the far edge is written on the near side of its bar instead.
        var room = RTL ? edge - left : W - right - edge;
        if (room < 190) { text.setAttribute("x", (RTL ? Math.max(x(y.b != null ? y.b : y.d), x(y.d != null ? y.d : y.b)) + 7 : Math.min(x(y.b != null ? y.b : y.d), x(y.d != null ? y.d : y.b)) - 7)); text.setAttribute("text-anchor", "end"); }
        g.appendChild(text);
        var open = function () {
          showRecord(n, chooseAction);
          qa(".gv-link-line", svg).forEach(function (p) { p.classList.toggle("is-on", p.getAttribute("data-a") === n.id || p.getAttribute("data-b") === n.id); });
          qa(".gv-life", svg).forEach(function (o) { o.classList.toggle("is-picked", o === g); });
        };
        g.addEventListener("click", open);
        g.addEventListener("keydown", function (ev) { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); open(); } });
        svg.appendChild(g);
      });
      var wrap = h("div", "gv-scroll"); wrap.appendChild(svg); stage.appendChild(wrap);
      if (RTL) wrap.scrollLeft = 0;
      drawLegend([{ color: colorOf("person"), label: T.legend_life }, { color: "#c0604a", label: T.anachronism }]);
    }
    function chooseAction(el, n) {
      if (n.id === S.root || n.class !== "person") return;
      el.appendChild(button(T.make_centre, function () { S.root = n.id; if (pick) pick.set(n); load(); }, "gv-mini"));
    }
    function load() {
      S.depth = depthEl ? depthEl.value : "2";
      writeAddress(); say(T.loading, true);
      return Promise.all([loadAll([VENDOR.d3]), api("lineage", { scholar: S.root, depth: S.depth, limit: 160 })]).then(function (out) {
        var res = out[1];
        if (!res.ok) { failed(res); return; }
        var c = res.body.nodes.filter(function (n) { return n.id === S.root; })[0]; if (c && pick) pick.set(c);
        draw(res.body);
      }, function (e) { if (e && e.name === "AbortError") return; say(T.failed); });
    }
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      pick.resolve().then(function (id) { if (!id) { say(T.not_found); return; } S.root = id; load(); });
    });
    if (!S.root) S.root = C.defaults.scholar;
    return load();
  }

  // ============================================================ matrix ============================================================
  function viewMatrix() {
    var pick = picker(), orderEl = setSelect("[data-gv-order]", S.order), answer = null;
    function draw() {
      var body = answer, d3 = window.d3, nodes = body.nodes.slice();
      var order = orderEl ? orderEl.value : "kind";
      var cent = function (n) { var c = yearsOf(n).century; return c == null ? 99 : c; };
      var by = { kind: function (a, b) { return String(a.class).localeCompare(String(b.class)) || (b.degree || 0) - (a.degree || 0); },
        degree: function (a, b) { return (b.degree || 0) - (a.degree || 0); },
        century: function (a, b) { return cent(a) - cent(b) || (b.degree || 0) - (a.degree || 0); },
        name: function (a, b) { return String(a.label).localeCompare(String(b.label), LANG); } }[order] || null;
      var centre = nodes.shift(); nodes.sort(by); nodes.unshift(centre);
      var index = {}; nodes.forEach(function (n, i) { index[n.id] = i; });
      var edges = body.edges.filter(function (e) { return index[e.from] != null && index[e.to] != null; });
      var fams = {}; edges.forEach(function (e) { var f = familyOf(e.type); fams[f] = (fams[f] || 0) + 1; });
      drawLegend(Object.keys(fams).sort(function (a, b) { return fams[b] - fams[a]; }).map(function (f) { return { color: FAMILY_COLOR[f], label: familyLabel(f), count: fams[f] }; }));
      drawTable(nodes, edges); drawTools(body);
      say(fill(T.counts, { nodes: num(nodes.length), edges: num(edges.length) }) + (body.truncated ? " \u00b7 " + T.truncated : ""));
      clear(stage);
      var narrow = (stage.clientWidth || 900) < 620, n = nodes.length, labelW = narrow ? 128 : 170, cell = Math.max(14, Math.min(20, Math.floor(((stage.clientWidth || 900) - labelW - 10) / n)));
      var size = n * cell, W = labelW + size + 10, H = labelW + size + 10;
      var svg = s("svg", { viewBox: "0 0 " + W + " " + H, width: W, height: H, role: "img", "aria-label": T.canvas_label, class: "gv-svg gv-matrix" });
      var X = function (i) { return RTL ? W - labelW - (i + 1) * cell : labelW + i * cell; }, Y = function (i) { return labelW + i * cell; };
      var keep = narrow ? 17 : 24, short = function (t) { t = String(t || ""); return t.length > keep ? t.slice(0, keep - 1) + "\u2026" : t; };
      var band = s("g", { class: "gv-bands" }); svg.appendChild(band);
      var rowHi = s("rect", { x: RTL ? 0 : labelW, y: 0, width: size + (RTL ? 0 : 0), height: cell, class: "gv-hi", visibility: "hidden" }), colHi = s("rect", { x: 0, y: labelW, width: cell, height: size, class: "gv-hi", visibility: "hidden" });
      rowHi.setAttribute("x", RTL ? W - labelW - size : labelW); band.appendChild(rowHi); band.appendChild(colHi);
      nodes.forEach(function (node, i) {
        var rl = s("text", { x: RTL ? W - labelW + 6 : labelW - 6, y: Y(i) + cell / 2 + 3.5, class: "gv-mlabel", "text-anchor": "end", direction: RTL ? "rtl" : "ltr", "data-row": i }, short(node.label || node.id));
        if (RTL) rl.setAttribute("text-anchor", "end");
        rl.appendChild(s("title", {}, node.label || node.id));
        rl.style.fill = colorOf(node.class); rl.style.cursor = "pointer";
        rl.addEventListener("click", function () { showRecord(node, centreAction); });
        svg.appendChild(rl);
        var cx = X(i) + cell / 2, cl = s("text", { x: 0, y: 0, class: "gv-mlabel", "text-anchor": RTL ? "end" : "start", direction: RTL ? "rtl" : "ltr", transform: "translate(" + (cx + 3.5) + "," + (labelW - 6) + ") rotate(-90)" }, short(node.label || node.id));
        cl.style.fill = colorOf(node.class);
        svg.appendChild(cl);
        svg.appendChild(s("line", { x1: RTL ? W - labelW - size : labelW, x2: RTL ? W - labelW : labelW + size, y1: Y(i), y2: Y(i), class: "gv-grid" }));
        svg.appendChild(s("line", { x1: X(i) + (RTL ? cell : 0), x2: X(i) + (RTL ? cell : 0), y1: labelW, y2: labelW + size, class: "gv-grid" }));
      });
      var picked = null;
      edges.forEach(function (e) {
        var i = index[e.from], j = index[e.to], a = nodes[i], b = nodes[j];
        var r = s("rect", { x: X(j) + 1, y: Y(i) + 1, width: cell - 2, height: cell - 2, rx: 2, class: "gv-cell", fill: FAMILY_COLOR[familyOf(e.type)], tabindex: "0", role: "button" });
        var words = (a.label || a.id) + " \u2014 " + (e.label || e.type) + " \u2192 " + (b.label || b.id);
        r.appendChild(s("title", {}, words)); r.setAttribute("aria-label", words);
        var over = function () { rowHi.setAttribute("y", Y(i)); rowHi.setAttribute("visibility", "visible"); colHi.setAttribute("x", X(j)); colHi.setAttribute("visibility", "visible"); if (!picked) say(words); };
        var open = function () { picked = r; qa(".gv-cell", svg).forEach(function (o) { o.classList.toggle("is-picked", o === r); }); showRelation(a, e, b); };
        r.addEventListener("mouseenter", over); r.addEventListener("focus", over);
        r.addEventListener("click", open);
        r.addEventListener("keydown", function (ev) { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); open(); } });
        svg.appendChild(r);
      });
      svg.addEventListener("mouseleave", function () { rowHi.setAttribute("visibility", "hidden"); colHi.setAttribute("visibility", "hidden"); });
      var wrap = h("div", "gv-scroll"); wrap.appendChild(svg); stage.appendChild(wrap);
      if (d3 && RTL) wrap.scrollLeft = wrap.scrollWidth;
      showRecord(centre, centreAction);
    }
    function centreAction(el, n) {
      if (n.id === S.root) return;
      el.appendChild(button(T.make_centre, function () { S.root = n.id; if (pick) pick.set(n); load(); }, "gv-mini"));
    }
    function load() {
      writeAddress(); say(T.loading, true);
      return api("neighborhood", { slug: S.root, depth: 1, limit: (stage.clientWidth || 900) < 620 ? 24 : 48, detail: "compact" }).then(function (res) {
        if (!res.ok) { failed(res); return; }
        answer = res.body; var c = answer.nodes[0]; if (c && pick) pick.set(c);
        draw();
      }, function (e) { if (e && e.name === "AbortError") return; say(T.failed); });
    }
    if (orderEl) orderEl.addEventListener("change", function () { S.order = orderEl.value; writeAddress(); if (answer) draw(); });
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      pick.resolve().then(function (id) { if (!id) { say(T.not_found); return; } S.root = id; load(); });
    });
    if (!S.root) S.root = C.defaults.root;
    return load();
  }

  // ============================================================ shape ============================================================
  function viewShape() {
    function draw(body) {
      var d3 = window.d3;
      say(fill(T.shape_counts, { records: num(body.counts.records), classes: num(body.counts.classes), relations: num(body.counts.relations), types: num(body.counts.relation_types) }));
      clear(stage);
      // The kinds of record that carry the relations: the twelve busiest, the rest together.
      var load = {}; body.relations.forEach(function (r) { load[r.from] = (load[r.from] || 0) + r.count; load[r.to] = (load[r.to] || 0) + r.count; });
      var names = body.classes.map(function (c) { return c.class; }).filter(function (c) { return load[c]; }).sort(function (a, b) { return load[b] - load[a]; });
      var top = names.slice(0, 12), at = {}; top.forEach(function (c, i) { at[c] = i; });
      var label = {}; body.classes.forEach(function (c) { label[c.class] = c.label; });
      var M = top.map(function () { return top.map(function () { return 0; }); }), pairs = {};
      body.relations.forEach(function (r) {
        if (at[r.from] == null || at[r.to] == null) return;
        M[at[r.from]][at[r.to]] += r.count;
        var k = at[r.from] + ">" + at[r.to]; (pairs[k] = pairs[k] || []).push(r);
      });
      var size = Math.max(320, Math.min(620, (stage.clientWidth || 620) - 8)), R = size / 2 - 86, r0 = R - 14;
      var svg = s("svg", { viewBox: (-size / 2) + " " + (-size / 2) + " " + size + " " + size, width: size, height: size, role: "img", "aria-label": T.canvas_label, class: "gv-svg gv-chord" });
      var chords = d3.chordDirected().padAngle(0.035).sortSubgroups(d3.descending).sortChords(d3.descending)(M);
      var arc = d3.arc().innerRadius(r0).outerRadius(R), ribbon = d3.ribbonArrow().radius(r0 - 2).padAngle(0.01);
      var ribbons = s("g", { class: "gv-ribbons" }); svg.appendChild(ribbons);
      var describe = function (i, j) {
        clear(card);
        card.appendChild(h("h2", "gv-h", fill(T.between, { a: label[top[i]], b: label[top[j]] })));
        var list = (pairs[i + ">" + j] || []).concat(i === j ? [] : (pairs[j + ">" + i] || [])).sort(function (a, b) { return b.count - a.count; });
        card.appendChild(table([T.from, T.relation, T.to, T.count], list.slice(0, 14).map(function (r) { return [label[r.from], r.label, label[r.to], num(r.count)]; })));
      };
      chords.forEach(function (c) {
        var p = s("path", { d: ribbon(c), class: "gv-ribbon", fill: colorOf(top[c.source.index]), tabindex: "0", role: "button" });
        var words = label[top[c.source.index]] + " \u2192 " + label[top[c.target.index]] + ": " + fill(T.relations_n, { n: num(c.source.value) });
        p.appendChild(s("title", {}, words)); p.setAttribute("aria-label", words);
        var open = function () { qa(".gv-ribbon", svg).forEach(function (o) { o.classList.toggle("is-picked", o === p); }); describe(c.source.index, c.target.index); };
        p.addEventListener("click", open); p.addEventListener("mouseenter", function () { say(words); });
        p.addEventListener("keydown", function (ev) { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); open(); } });
        ribbons.appendChild(p);
      });
      var recordsOf = {}; body.classes.forEach(function (c) { recordsOf[c.class] = c; });
      chords.groups.forEach(function (g) {
        var cls = top[g.index], a = s("path", { d: arc(g), class: "gv-arc", fill: colorOf(cls), tabindex: "0", role: "button" });
        var info = recordsOf[cls], words = label[cls] + ": " + fill(T.records_n, { n: num(info.records) }) + (info.stubs ? ", " + fill(T.stubs_n, { n: num(info.stubs) }) : "");
        a.appendChild(s("title", {}, words)); a.setAttribute("aria-label", words);
        var open = function () {
          clear(card); card.appendChild(h("h2", "gv-h", label[cls]));
          card.appendChild(h("p", "gv-muted", words));
          var rel = body.relations.filter(function (r) { return r.from === cls || r.to === cls; }).slice(0, 14);
          card.appendChild(table([T.from, T.relation, T.to, T.count], rel.map(function (r) { return [label[r.from] || r.from, r.label, label[r.to] || r.to, num(r.count)]; })));
          qa(".gv-ribbon", svg).forEach(function (o, k) { var c = chords[k]; o.classList.toggle("is-dim", c.source.index !== g.index && c.target.index !== g.index); });
        };
        a.addEventListener("click", open); a.addEventListener("mouseenter", function () { say(words); });
        a.addEventListener("keydown", function (ev) { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); open(); } });
        svg.appendChild(a);
        var mid = (g.startAngle + g.endAngle) / 2, lr = R + 8, tx = Math.sin(mid) * lr, ty = -Math.cos(mid) * lr;
        if (g.endAngle - g.startAngle > 0.035) svg.appendChild(s("text", { x: tx, y: ty + 4, class: "gv-clabel", "text-anchor": Math.abs(Math.sin(mid)) < 0.2 ? "middle" : ((Math.sin(mid) > 0) !== RTL ? "start" : "end"), direction: RTL ? "rtl" : "ltr" }, label[cls]));
      });
      svg.addEventListener("mouseleave", function () { qa(".gv-ribbon", svg).forEach(function (o) { o.classList.remove("is-dim"); }); });
      var wrapA = h("div", "gv-shape-chord"); wrapA.appendChild(svg); stage.appendChild(wrapA);

      // Dated records by Hijri century, stacked by kind.
      var cents = d3.range(1, 16), stackKinds = names.concat(body.classes.map(function (c) { return c.class; })).filter(function (c, i, a) { return a.indexOf(c) === i; });
      var totals = {}; body.centuries.forEach(function (c) { totals[c.class] = (totals[c.class] || 0) + c.records; });
      var kinds = Object.keys(totals).sort(function (a, b) { return totals[b] - totals[a]; }).slice(0, 7), other = "__other";
      var rowsC = cents.map(function (c) { var o = { c: c }; kinds.forEach(function (k) { o[k] = 0; }); o[other] = 0; return o; });
      body.centuries.forEach(function (c) { if (c.century_ah < 1 || c.century_ah > 15) return; var o = rowsC[c.century_ah - 1]; if (kinds.indexOf(c.class) >= 0) o[c.class] += c.records; else o[other] += c.records; });
      var keys = kinds.concat([other]), series = d3.stack().keys(keys)(rowsC);
      var bw = Math.max(520, Math.min(900, stage.clientWidth || 720)), bh = 250, m = { t: 14, r: 12, b: 34, l: 12 };
      var xb = d3.scaleBand().domain(cents).range(RTL ? [bw - m.r, m.l] : [m.l, bw - m.r]).padding(0.18);
      var yb = d3.scaleLinear().domain([0, d3.max(rowsC, function (o) { return keys.reduce(function (a, k) { return a + o[k]; }, 0); }) || 1]).nice().range([bh - m.b, m.t]);
      var bars = s("svg", { viewBox: "0 0 " + bw + " " + bh, width: bw, height: bh, role: "img", "aria-label": T.per_century, class: "gv-svg gv-bars" });
      series.forEach(function (layer) {
        layer.forEach(function (d) {
          if (d[1] - d[0] <= 0) return;
          var rect = s("rect", { x: xb(d.data.c), y: yb(d[1]), width: xb.bandwidth(), height: Math.max(0, yb(d[0]) - yb(d[1])), fill: layer.key === other ? "#8a8f98" : colorOf(layer.key) });
          rect.appendChild(s("title", {}, fill(T.century_n, { n: d.data.c }) + " \u00b7 " + (layer.key === other ? T.other : label[layer.key] || layer.key) + ": " + num(d[1] - d[0])));
          bars.appendChild(rect);
        });
      });
      cents.forEach(function (c) {
        var total = keys.reduce(function (a, k) { return a + rowsC[c - 1][k]; }, 0);
        bars.appendChild(s("text", { x: xb(c) + xb.bandwidth() / 2, y: bh - 14, class: "gv-tick", "text-anchor": "middle" }, c));
        if (total) bars.appendChild(s("text", { x: xb(c) + xb.bandwidth() / 2, y: yb(total) - 3, class: "gv-tick gv-tick-2", "text-anchor": "middle" }, num(total)));
      });
      var wrapB = h("div", "gv-shape-bars"); wrapB.appendChild(h("h3", "gv-h3", T.per_century)); var sc = h("div", "gv-scroll"); sc.appendChild(bars); wrapB.appendChild(sc); stage.appendChild(wrapB);
      drawLegend(top.map(function (c) { return { color: colorOf(c), label: label[c], count: recordsOf[c].records }; }));

      // Every kind of relation, and every kind of record, as tables.
      if (tableBox) {
        var tb = q("[data-gv-table-body]", tableBox); clear(tb);
        tb.appendChild(h("h3", "gv-h3", T.kinds + inBrackets(num(body.classes.length))));
        tb.appendChild(table([T.kind, T.table_records, T.wanted], body.classes.map(function (c) { return [c.label, num(c.records), c.stubs ? num(c.stubs) : ""]; })));
        tb.appendChild(h("h3", "gv-h3", T.relation_types + inBrackets(num(body.types.length))));
        tb.appendChild(table([T.relation, T.count], body.types.map(function (t) { return [t.label, num(t.count)]; })));
        tableBox.hidden = false;
      }
      if (tools) { clear(tools); if (body.graph && body.graph.commit) tools.appendChild(h("span", "gv-commit", stamp(body.graph.commit))); tools.hidden = false; }
      clear(card); card.appendChild(h("p", "gv-muted", T.shape_card));
    }
    say(T.loading, true);
    return Promise.all([loadAll([VENDOR.d3]), api("shape", {})]).then(function (out) {
      if (!out[1].ok) { failed(out[1]); return; }
      draw(out[1].body);
    }, function () { say(T.failed); });
  }

  // ============================================================ galaxy ============================================================
  function viewGalaxy() {
    var sizeEl = setSelect("[data-gv-size]", S.size), mentionsEl = q("[data-gv-mentions]"), find = q("[data-gv-find]"), renderer = null, graph = null, answer = null, picked = null, hovered = null;
    if (mentionsEl) mentionsEl.checked = S.mentions === "1";
    function draw(body) {
      answer = body;
      var d3 = window.d3, nodes = body.nodes.map(function (n) { return { id: n.id, n: n }; }), by = {}; nodes.forEach(function (o) { by[o.id] = o; });
      var links = body.edges.map(function (e) { return { source: e.from, target: e.to, type: e.type }; });
      classLegend(body.nodes); drawTools(body);
      drawTable(body.nodes, body.edges.map(function (e) { return { from: e.from, to: e.to, type: e.type, label: body.relations[e.type] || e.type }; }));
      showRecord(null);
      say(fill(T.laying_out, { n: num(nodes.length) }), true);
      var sim = d3.forceSimulation(nodes)
        .force("link", d3.forceLink(links).id(function (d) { return d.id; }).distance(34).strength(0.35))
        .force("charge", d3.forceManyBody().strength(-38).theta(0.95).distanceMax(520))
        .force("x", d3.forceX(0).strength(0.045)).force("y", d3.forceY(0).strength(0.045))
        .stop();
      var total = nodes.length > 2000 ? 140 : 200, done = 0;
      return new Promise(function (ok) {
        (function step() {
          var until = Date.now() + 24;
          while (done < total && Date.now() < until) { sim.tick(); done += 1; }
          // A timer, not an animation frame: a tab that is not in front still finishes the arrangement.
          if (done < total) { setTimeout(step, 0); return; }
          ok();
        })();
      }).then(function () {
        if (renderer) { renderer.kill(); renderer = null; }
        clear(stage);
        var Graph = window.graphology.Graph || window.graphology;
        graph = new Graph({ multi: true, type: "directed" });
        var maxTies = d3.max(body.nodes, function (n) { return n.ties || 1; }) || 1, sz = d3.scaleSqrt().domain([1, maxTies]).range([2.2, 15]);
        nodes.forEach(function (o) { graph.addNode(o.id, { x: o.x, y: -o.y, size: sz(o.n.ties || 1), color: colorOf(o.n.class) }); });
        var edgeColor = cssVar("--gv-edge", "#9aa3ad");
        body.edges.forEach(function (e) { if (graph.hasNode(e.from) && graph.hasNode(e.to)) graph.addEdge(e.from, e.to, { size: 0.6, color: edgeColor }); });
        var Sigma = window.Sigma && window.Sigma.Sigma ? window.Sigma.Sigma : window.Sigma;
        // Sigma draws the points and the lines. The names are drawn here instead, on a layer of our own, with the
        // browser's text drawing: Sigma's own writes a name letter by letter, which leaves Arabic and Urdu unjoined.
        renderer = new Sigma(graph, stage, {
          renderLabels: false, renderEdgeLabels: false, zIndex: true, minCameraRatio: 0.02, maxCameraRatio: 3,
          nodeReducer: function (id, attrs) {
            var out = Object.assign({}, attrs), focus = hovered || picked;
            if (focus && id !== focus && !graph.areNeighbors(id, focus)) { out.color = cssVar("--gv-dim", "#d9d6cf"); out.zIndex = 0; }
            else if (focus) out.zIndex = 2;
            return out;
          },
          edgeReducer: function (id, attrs) {
            var out = Object.assign({}, attrs), focus = hovered || picked;
            if (focus && !graph.hasExtremity(id, focus)) out.hidden = true; else if (focus) { out.color = cssVar("--link", "#1f6f78"); out.size = 1.2; }
            return out;
          },
        });
        var layer = renderer.createCanvas("gvnames"), pen = layer.getContext("2d"), family = getComputedStyle(document.body).fontFamily;
        layer.style.pointerEvents = "none"; layer.style.position = "absolute"; layer.style.left = "0"; layer.style.top = "0";
        var order = body.nodes.map(function (n) { return n.id; });
        var names = function () {
          var dim = renderer.getDimensions(), pr = window.devicePixelRatio || 1, focus = hovered || picked, taken = {}, shown = 0;
          if (layer.width !== Math.round(dim.width * pr) || layer.height !== Math.round(dim.height * pr)) {
            layer.width = Math.round(dim.width * pr); layer.height = Math.round(dim.height * pr);
            layer.style.width = dim.width + "px"; layer.style.height = dim.height + "px";
          }
          pen.setTransform(pr, 0, 0, pr, 0, 0); pen.clearRect(0, 0, dim.width, dim.height);
          pen.font = "13px " + family; pen.textBaseline = "middle"; pen.direction = RTL ? "rtl" : "ltr"; pen.textAlign = "start"; pen.lineJoin = "round";
          var paper = getComputedStyle(stage).backgroundColor || cssVar("--bg", "#f9f8f6"), ink = getComputedStyle(stage).color || cssVar("--fg", "#1a1a1a");
          for (var i = 0; i < order.length && shown < 90; i++) {
            var id = order[i], near = focus && (id === focus || graph.areNeighbors(id, focus));
            if (focus && !near) continue;
            var d = renderer.getNodeDisplayData(id); if (!d) continue;
            var at = renderer.framedGraphToViewport(d);
            if (at.x < -60 || at.y < -12 || at.x > dim.width + 60 || at.y > dim.height + 12) continue;
            var r = Math.max(1.5, Math.min(60, renderer.scaleSize(d.size)));
            if (!near && r < 6.5) continue;
            var cell = Math.round(at.x / 140) + ":" + Math.round(at.y / 22);
            if (taken[cell] && id !== focus) continue;
            taken[cell] = 1; shown += 1;
            var tx = RTL ? at.x - r - 4 : at.x + r + 4, text = by[id].n.label || id;
            pen.lineWidth = 3.5; pen.strokeStyle = paper; pen.strokeText(text, tx, at.y);
            pen.fillStyle = ink; pen.fillText(text, tx, at.y);
            if (id === picked) { pen.beginPath(); pen.arc(at.x, at.y, r + 3, 0, Math.PI * 2); pen.lineWidth = 2; pen.strokeStyle = cssVar("--gold", "#c5a059"); pen.stroke(); }
          }
        };
        renderer.on("afterRender", names);
        names(); // the first drawing is already done when the names are told to follow it
        renderer.on("enterNode", function (ev) { hovered = ev.node; renderer.refresh(); });
        renderer.on("leaveNode", function () { hovered = null; renderer.refresh(); });
        renderer.on("clickNode", function (ev) { pickNode(ev.node, false); });
        renderer.on("clickStage", function () { picked = null; showRecord(null); renderer.refresh(); });
        say(fill(T.counts, { nodes: num(body.counts.nodes), edges: num(body.counts.edges) }) + " \u00b7 " + T.truncated);
        // The names on the map, for the find box.
        var dl = q("[data-gv-names]"); if (dl) { clear(dl); body.nodes.slice(0, 3000).forEach(function (n) { var o = document.createElement("option"); o.value = n.label || n.id; dl.appendChild(o); }); }
        function pickNode(id, fly) {
          picked = id; var o = by[id]; if (!o) return;
          showRecord(o.n);
          if (fly) { var p = renderer.getNodeDisplayData(id); if (p) renderer.getCamera().animate({ x: p.x, y: p.y, ratio: 0.12 }, { duration: reduced ? 0 : 700 }); }
          renderer.refresh();
        }
        viewGalaxy.pick = pickNode;
      });
    }
    function load() {
      S.size = sizeEl ? sizeEl.value : "1000"; S.mentions = mentionsEl && mentionsEl.checked ? "1" : "";
      writeAddress(); say(T.loading, true);
      return Promise.all([loadAll([VENDOR.d3, VENDOR.graphology, VENDOR.sigma]), api("backbone", { limit: S.size, includeMentions: S.mentions ? "true" : "" })]).then(function (out) {
        if (!out[1].ok) { failed(out[1]); return; }
        return draw(out[1].body);
      }, function (e) { if (e && e.name === "AbortError") return; say(T.failed); });
    }
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var text = find ? find.value.trim() : "";
      if (text && answer && viewGalaxy.pick && (!sizeEl || sizeEl.value === S.size) && (!mentionsEl || (mentionsEl.checked ? "1" : "") === S.mentions)) {
        var low = text.toLowerCase(), hit = answer.nodes.filter(function (n) { return String(n.label || "").toLowerCase() === low; })[0] || answer.nodes.filter(function (n) { return String(n.label || "").toLowerCase().indexOf(low) >= 0 || n.id === text; })[0];
        if (hit) viewGalaxy.pick(hit.id, true); else say(T.not_on_map);
        return;
      }
      load();
    });
    return load();
  }

  // ---------- start: only when the graph service answers ----------
  var VIEWS = { "3d": view3d, timeline: viewTimeline, matrix: viewMatrix, shape: viewShape, galaxy: viewGalaxy };
  var offline = document.querySelector("[data-gv-offline]");
  if (!VIEWS[VIEW]) return;
  var ctl = new AbortController(), t0 = setTimeout(function () { ctl.abort(); }, 8000);
  fetch(API + "/health", { signal: ctl.signal, credentials: "omit", referrerPolicy: "no-referrer" })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (health) {
      clearTimeout(t0);
      if (!health || health.status !== "ok") { if (offline) offline.hidden = false; return; }
      root.hidden = false; document.documentElement.classList.add("gv-on");
      readAddress();
      try { var done = VIEWS[VIEW](); if (done && done.catch) done.catch(function () { say(T.failed); }); } catch (e) { say(T.failed); }
    }, function () { clearTimeout(t0); if (offline) offline.hidden = false; });
})();
