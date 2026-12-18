/* The Living Archive: the research workbench on /<lang>/graph/workbench/ (markup: site/src/pages/[lang]/graph/workbench/index.astro;
   styles: workbench.css). A plain file, not bundled, loaded by that page only.

   The page already holds, as plain HTML, what the workbench is for and the curated exhibits with links to their records,
   so nothing here is needed to read it. This script asks the museum's graph service (docs/adr/0003, the one address in
   data-api, /v1/graph/ on the API host) for neighbourhoods, connections, a term's surroundings and recorded positions,
   and draws them four ways: a network, a chain of evidence, a map of journeys and a table. It calls nothing else, sets
   no cookie and stores nothing on the device; the view's state lives in the page address so it can be shared.

   If the graph service does not answer, the workbench stays hidden and the page says so: the Connections explorer
   (/<lang>/graph/) works from static files without it. */
(function () {
  "use strict";
  var root = document.querySelector("[data-workbench]"), cfgEl = document.getElementById("wb-config");
  if (!root || !cfgEl || !window.fetch || !window.URLSearchParams || !window.AbortController) return;
  var C;
  try { C = JSON.parse(cfgEl.textContent); } catch (e) { return; }
  var T = C.t, LANG = C.lang, RTL = C.dir === "rtl", API = String(root.getAttribute("data-api") || "").replace(/\/+$/, "");
  // On a developer's machine the workbench may be pointed at a local Worker (?api=http://127.0.0.1:8799/v1/graph). Never elsewhere.
  if (/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)) {
    var over = new URLSearchParams(location.search).get("api");
    if (over && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?\/v1\/graph$/.test(over)) API = over;
  }
  if (!/^https?:\/\/[^/]+\/v1\/graph$/.test(API)) return;

  // One colour per kind of record, each chosen to stand out from both the ivory and the lapis page background.
  var CLASS_COLOR = { person: "#3d7ab8", work: "#b08a3c", group: "#2a9d8f", concept: "#a8916a", place: "#7d8f3a", event: "#6b7fd1", polity: "#a9744f", building: "#9a7a45", period: "#9b6fc0", practice: "#3f9c78", passage: "#5b8a99", perspective: "#c0604a" };
  var REL_GROUPS = ["teacher_student", "authored_commented", "refuted_debated", "influence", "cited_in", "located_in", "family", "affiliation"];
  var PLACE_TYPES = { born_in: 1, lived_in: 1, traveled_to: 1, died_in: 1, buried_in: 1 };
  var VENDOR = ["/vendor/cytoscape-3.35.0.min.js", "/vendor/cytoscape-dagre-4.1.0.min.js", "/vendor/layout-base-2.0.1.js", "/vendor/cose-base-2.2.0.js", "/vendor/cytoscape-fcose-2.2.0.js"];

  // ---------- small helpers ----------
  function q(sel, el) { return (el || root).querySelector(sel); }
  function qa(sel, el) { return Array.prototype.slice.call((el || root).querySelectorAll(sel)); }
  function h(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  // A name or a summary may have fallen back to another language than the page: it takes its own direction.
  function auto(tag, cls, text) { var e = h(tag, cls, text); e.dir = "auto"; return e; }
  function svg(tag, attrs) { var e = document.createElementNS("http://www.w3.org/2000/svg", tag); for (var k in attrs) e.setAttribute(k, attrs[k]); return e; }
  function fill(s, vars) { return String(s).replace(/\{([a-z]+)\}/g, function (m, k) { return vars[k] != null ? vars[k] : m; }); }
  // A commit id is Latin letters and digits: inside Arabic or Urdu text it is isolated so it does not reorder its neighbours.
  function stamp() { return G.commit ? fill(T.graph_from, { commit: "\u2068" + G.commit.slice(0, 12) + "\u2069" }) : ""; }
  function colorOf(cls) { return CLASS_COLOR[cls] || "#8a8a8a"; }
  function classLabel(cls) { return C.classes[cls] || cls; }
  function clear(el) { while (el.firstChild) el.removeChild(el.firstChild); }
  function pageOf(id) { return "/" + LANG + "/" + id + "/"; }

  var statusEl = q("[data-wb-status]"), inspector = q("[data-wb-inspector]"), canvasEl = q("[data-wb-canvas]");
  function say(text, busy) { statusEl.textContent = text || ""; root.classList.toggle("is-busy", !!busy); }

  // ---------- the graph service ----------
  var inflight = null;
  function api(path, params, keep) {
    var qs = new URLSearchParams();
    for (var k in params) if (params[k] != null && params[k] !== "" && params[k] !== false) qs.set(k, params[k]);
    qs.set("lang", LANG);
    var ctl = new AbortController();
    if (!keep) { if (inflight) inflight.abort(); inflight = ctl; }
    var timer = setTimeout(function () { ctl.abort(); }, 25000);
    return fetch(API + "/" + path + "?" + qs.toString(), { signal: ctl.signal, credentials: "omit", referrerPolicy: "no-referrer" })
      .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, status: r.status, body: j }; }); })
      .finally(function () { clearTimeout(timer); });
  }
  function exportUrl(format, part) {
    var ids = visibleNodes().filter(function (n) { return n.class !== "perspective"; }).map(function (n) { return n.id; }).slice(0, 200);
    var qs = new URLSearchParams({ slugs: ids.join(","), format: format, lang: LANG });
    if (part) qs.set("part", part);
    return API + "/export?" + qs.toString();
  }

  // ---------- state, kept in the page address ----------
  var S = {
    mode: "explore", root: "", depth: 2, from: "", to: "", hops: 5, pm: "shortest", verified: false, term: "", topic: "",
    view: "network", layout: "force", rels: [], classesOff: [], cmin: null, cmax: null, undated: true, hidden: [],
  };
  var G = { nodes: [], edges: [], paths: [], citations: {}, strength: null, truncated: false, commit: null, positions: null };
  var pinned = {}, cy = null, vendorReady = null, selected = null;

  function readAddress() {
    var p = new URLSearchParams(location.search), v;
    var str = function (k, ok) { v = p.get(k); return v && (!ok || ok.test(v)) ? v : null; };
    var num = function (k, lo, hi) { v = parseInt(p.get(k), 10); return v >= lo && v <= hi ? v : null; };
    var ID = /^[a-z]+\/[a-z0-9][a-z0-9-]*$/;
    S.mode = str("mode", /^(explore|trace|term|viewpoints)$/) || (p.get("from") && p.get("to") ? "trace" : p.get("topic") ? "viewpoints" : p.get("term") ? "term" : "explore");
    S.root = str("root", ID) || ""; S.from = str("from", ID) || ""; S.to = str("to", ID) || ""; S.term = str("term", ID) || ""; S.topic = str("topic", ID) || "";
    S.depth = num("depth", 1, 3) || 2; S.hops = num("hops", 1, 6) || 5;
    S.pm = str("pm", /^(shortest|all_shortest|scholarly_chain)$/) || "shortest"; S.verified = p.get("v") === "1";
    S.view = str("view", /^(network|chain|map|table)$/) || "network"; S.layout = str("layout", /^(tree|force|rings)$/) || "force";
    S.rels = (p.get("rel") || "").split(",").filter(function (r) { return REL_GROUPS.indexOf(r) >= 0; });
    S.classesOff = (p.get("off") || "").split(",").filter(function (c) { return /^[a-z]+$/.test(c); });
    S.cmin = num("cmin", 1, 16); S.cmax = num("cmax", 1, 16); S.undated = p.get("undated") !== "0";
    S.hidden = (p.get("hidden") || "").split(",").filter(function (x) { return ID.test(x); }).slice(0, 80);
  }
  function writeAddress() {
    var p = new URLSearchParams(), keep = new URLSearchParams(location.search).get("api");
    if (keep) p.set("api", keep);
    p.set("mode", S.mode);
    if (S.mode === "explore") { if (S.root) p.set("root", S.root); p.set("depth", S.depth); }
    if (S.mode === "trace") { if (S.from) p.set("from", S.from); if (S.to) p.set("to", S.to); p.set("hops", S.hops); p.set("pm", S.pm); if (S.verified) p.set("v", "1"); }
    if (S.mode === "term" && S.term) p.set("term", S.term);
    if (S.mode === "viewpoints" && S.topic) p.set("topic", S.topic);
    if (S.view !== "network") p.set("view", S.view);
    if (S.layout !== "force") p.set("layout", S.layout);
    if (S.rels.length) p.set("rel", S.rels.join(","));
    if (S.classesOff.length) p.set("off", S.classesOff.join(","));
    if (S.cmin) p.set("cmin", S.cmin); if (S.cmax) p.set("cmax", S.cmax); if (!S.undated) p.set("undated", "0");
    if (S.hidden.length) p.set("hidden", S.hidden.join(","));
    history.replaceState(history.state, "", location.pathname + "?" + p.toString() + location.hash);
  }

  // ---------- what is shown: the loaded graph, less what the filters and the visitor hid ----------
  function nodeShown(n) {
    if (S.hidden.indexOf(n.id) >= 0) return false;
    if (n.hop === 0 || n.class === "perspective") return true;
    if (S.classesOff.indexOf(n.class) >= 0) return false;
    var c = n.dates && n.dates.century_ah;
    if (c == null) return S.undated || (!S.cmin && !S.cmax);
    return (!S.cmin || c >= S.cmin) && (!S.cmax || c <= S.cmax);
  }
  function visibleNodes() { return G.nodes.filter(nodeShown); }
  function visibleEdges() {
    var ok = {}; visibleNodes().forEach(function (n) { ok[n.id] = 1; });
    return G.edges.filter(function (e) { return ok[e.from] && ok[e.to]; });
  }
  function nodeById(id) { for (var i = 0; i < G.nodes.length; i++) if (G.nodes[i].id === id) return G.nodes[i]; return null; }

  // ---------- loading ----------
  function nameBoxes() {
    qa("[data-wb-input]").forEach(function (input) { var id = input.getAttribute("data-id"), n = id && nodeById(id); if (n && n.label && (input.value === id || !input.value)) input.value = n.label; });
  }
  function setGraph(nodes, edges, extra) {
    G.nodes = nodes; G.edges = edges; G.paths = (extra && extra.paths) || []; G.citations = (extra && extra.citations) || {};
    G.strength = (extra && extra.strength) || null; G.truncated = !!(extra && extra.truncated); G.positions = (extra && extra.positions) || null;
    selected = null; nameBoxes(); renderAll(true);
  }
  function fail(res) {
    setGraph([], [], {});
    if (res && res.status === 404) say(T.not_found); else if (res && res.body && res.body.error && res.status === 400) say(res.body.error.message); else say(T.failed);
  }
  function load() {
    writeAddress(); syncForm();
    var rel = S.rels.length ? S.rels.join(",") : null;
    if (S.mode === "explore") {
      if (!S.root) { setGraph([], [], {}); say(""); return; }
      say(T.loading, true);
      api("neighborhood", { slug: S.root, depth: S.depth, limit: 120, relTypes: rel }).then(function (r) {
        if (!r.ok) return fail(r);
        G.commit = r.body.graph.commit;
        setGraph(r.body.nodes, r.body.edges, { citations: r.body.citations, truncated: r.body.truncated });
      }).catch(function (e) { if (e.name !== "AbortError") fail(); });
    } else if (S.mode === "trace") {
      if (!S.from || !S.to) { setGraph([], [], {}); say(""); return; }
      say(T.loading, true);
      api("path", { from: S.from, to: S.to, maxHops: S.hops, mode: S.pm, excludeUnverified: S.verified ? "true" : null, relTypes: rel }).then(function (r) {
        if (!r.ok) return fail(r);
        G.commit = r.body.graph.commit;
        var nodes = r.body.nodes.map(function (n) { n.hop = n.id === S.from ? 0 : 1; return n; });
        setGraph(nodes, r.body.edges, { citations: r.body.citations, paths: r.body.paths, strength: r.body.strength });
        if (!r.body.found) say(fill(T.no_path, { n: S.hops }));
      }).catch(function (e) { if (e.name !== "AbortError") fail(); });
    } else if (S.mode === "term") {
      if (!S.term) { setGraph([], [], {}); say(""); return; }
      say(T.loading, true);
      api("lexicon-bridge", { termSlug: S.term, depth: 2, limit: 120 }).then(function (r) {
        if (!r.ok) return fail(r);
        G.commit = r.body.graph.commit;
        setGraph(r.body.nodes, r.body.edges, { citations: r.body.citations, truncated: r.body.truncated });
      }).catch(function (e) { if (e.name !== "AbortError") fail(); });
    } else {
      if (!S.topic) { setGraph([], [], {}); say(""); return; }
      say(T.loading, true);
      api("viewpoints", { topicSlug: S.topic }).then(function (r) {
        if (!r.ok) return fail(r);
        G.commit = r.body.graph.commit;
        // A position is drawn as a node of its own between the topic and the people named as holding it.
        var topic = r.body.topic; topic.hop = 0;
        var nodes = [topic], edges = [], seen = {}; seen[topic.id] = 1;
        r.body.perspectives.forEach(function (x) {
          nodes.push({ id: x.id, class: "perspective", hop: 1, label: x.stance || (x.tradition || "") + " " + x.position, label_lang: x.stance_lang, summary: x.summary, summary_lang: x.summary_lang, tradition: x.tradition, standing: x.standing, sources: x.sources, position: x.position });
          edges.push({ from: topic.id, to: x.id, type: "has_perspective", label: T.viewpoints_title, sources: x.sources, verified: true });
          x.holders.forEach(function (hh) {
            if (!seen[hh.person.id]) { seen[hh.person.id] = 1; hh.person.hop = 2; nodes.push(hh.person); }
            edges.push({ from: x.id, to: hh.person.id, type: "has_holder", label: T.holders, sources: x.sources, verified: true });
          });
        });
        setGraph(nodes, edges, { citations: r.body.citations, positions: r.body.perspectives });
      }).catch(function (e) { if (e.name !== "AbortError") fail(); });
    }
  }
  // One more hop around a record: its neighbours join the graph where it stands; nothing already placed moves.
  function expand(id) {
    say(T.loading, true);
    api("neighborhood", { slug: id, depth: 1, limit: 40, relTypes: S.rels.length ? S.rels.join(",") : null }, true).then(function (r) {
      if (!r.ok) { say(T.failed); return; }
      var have = {}, added = [], base = nodeById(id);
      G.nodes.forEach(function (n) { have[n.id] = 1; });
      r.body.nodes.forEach(function (n) { if (!have[n.id]) { n.hop = (base ? base.hop : 0) + 1; n.near = id; G.nodes.push(n); added.push(n); } });
      var key = function (e) { return e.from + "|" + e.type + "|" + e.to; }, seen = {};
      G.edges.forEach(function (e) { seen[key(e)] = 1; });
      r.body.edges.forEach(function (e) { if (!seen[key(e)]) G.edges.push(e); });
      for (var s in r.body.citations) G.citations[s] = r.body.citations[s];
      renderAll(false, added);
    }).catch(function () { say(T.failed); });
  }

  // ---------- the network (Cytoscape) ----------
  function loadVendor() {
    if (vendorReady) return vendorReady;
    vendorReady = VENDOR.reduce(function (chain, src) {
      return chain.then(function () {
        return new Promise(function (ok, no) { var s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
      });
    }, Promise.resolve()).then(function () {
      if (window.cytoscapeDagre) window.cytoscape.use(window.cytoscapeDagre);
      if (window.cytoscapeFcose) window.cytoscape.use(window.cytoscapeFcose);
    });
    return vendorReady;
  }
  function cssVar(name, fallback) { var v = getComputedStyle(document.documentElement).getPropertyValue(name).trim(); return v || fallback; }
  function layoutOptions() {
    var many = visibleNodes().length > 80;
    if (S.layout === "tree") return { name: "dagre", rankDir: RTL ? "RL" : "LR", nodeSep: 16, rankSep: 170, animate: false, fit: true, padding: 30 };
    if (S.layout === "rings") return { name: "concentric", concentric: function (n) { return 10 - (n.data("hop") || 0); }, levelWidth: function () { return 1; }, minNodeSpacing: 26, animate: false, fit: true, padding: 30 };
    return { name: window.cytoscapeFcose ? "fcose" : "cose", quality: many ? "draft" : "default", animate: false, randomize: true, nodeRepulsion: 9000, idealEdgeLength: 90, fit: true, padding: 30 };
  }
  // In the tree the names sit beside the dots, on the side the tree grows towards; elsewhere, under them.
  function runLayout() {
    if (!cy) return;
    var tree = S.layout === "tree";
    cy.style().selector("node").style({ "text-valign": tree ? "center" : "bottom", "text-halign": tree ? (RTL ? "left" : "right") : "center", "text-margin-x": tree ? (RTL ? -6 : 6) : 0, "text-margin-y": tree ? 0 : 4 }).update();
    cy.resize();
    var l = cy.layout(layoutOptions());
    l.one("layoutstop", function () { cy.fit(undefined, 30); if (cy.zoom() > 1.4) { cy.zoom(1.4); cy.center(); } });
    l.run();
  }
  function elements() {
    var els = [];
    visibleNodes().forEach(function (n) {
      els.push({ group: "nodes", data: { id: n.id, label: n.label || n.id, cls: n.class, hop: n.hop || 0, color: colorOf(n.class), size: n.hop === 0 ? 34 : n.class === "perspective" ? 26 : 20 + Math.min(12, Math.sqrt(n.degree || 1)) } });
    });
    visibleEdges().forEach(function (e, i) { els.push({ group: "edges", data: { id: "e" + i + "|" + e.from + "|" + e.type + "|" + e.to, source: e.from, target: e.to, label: e.label || e.type, type: e.type, weak: e.verified ? 0 : 1 } }); });
    return els;
  }
  function drawNetwork(fresh, added) {
    if (S.view !== "network") return;
    if (!visibleNodes().length) { if (cy) { cy.destroy(); cy = null; } return; }
    loadVendor().then(function () {
      var fg = cssVar("--fg", "#1a1a1a"), line = cssVar("--muted", "#4a4a4a"), bg = cssVar("--bg", "#f9f8f6");
      var keep = {};
      if (cy && !fresh) cy.nodes().forEach(function (n) { keep[n.id()] = n.position(); });
      if (cy) cy.destroy();
      cy = window.cytoscape({
        container: canvasEl, elements: elements(), wheelSensitivity: 0.25, minZoom: 0.15, maxZoom: 3,
        style: [
          { selector: "node", style: { "background-color": "data(color)", width: "data(size)", height: "data(size)", label: "data(label)", color: fg, "font-size": 12, "font-family": getComputedStyle(document.body).fontFamily, "text-wrap": "ellipsis", "text-max-width": 150, "text-valign": "bottom", "text-margin-y": 4, "text-background-color": bg, "text-background-opacity": 0.8, "text-background-padding": 2 } },
          { selector: "node", style: { "border-width": 1, "border-color": fg, "border-opacity": 0.35 } },
          { selector: "node[hop = 0]", style: { "border-width": 3, "border-color": "#c5a059", "border-opacity": 1, "font-weight": "bold", "font-size": 14 } },
          { selector: "node[cls = 'perspective']", style: { shape: "round-rectangle", "text-max-width": 190 } },
          { selector: "edge", style: { width: 1.4, "line-color": line, "target-arrow-color": line, "target-arrow-shape": "triangle", "arrow-scale": 0.8, "curve-style": "bezier", opacity: 0.55 } },
          { selector: "edge[weak = 1]", style: { "line-style": "dashed" } },
          { selector: "edge:selected, edge.near", style: { label: "data(label)", "font-size": 10, color: fg, "text-background-color": bg, "text-background-opacity": 0.9, "text-background-padding": 2, "text-rotation": "autorotate", opacity: 1, width: 2.4, "line-color": "#c5a059", "target-arrow-color": "#c5a059" } },
          { selector: "node:selected", style: { "border-width": 3, "border-color": "#c5a059" } },
          { selector: ".faded", style: { opacity: 0.18 } },
        ],
      });
      var placed = Object.keys(keep).length > 0;
      if (placed) {
        // Records already on the canvas stay where they are; new ones fan out around the record they came from.
        var groups = {};
        cy.nodes().forEach(function (n) {
          if (keep[n.id()]) { n.position(keep[n.id()]); return; }
          var gn = nodeById(n.id()), near = gn && gn.near && keep[gn.near] ? gn.near : null;
          (groups[near || ""] = groups[near || ""] || []).push(n);
        });
        Object.keys(groups).forEach(function (near) {
          var c = near ? keep[near] : { x: 0, y: 0 }, list = groups[near], r = 90 + list.length * 4;
          list.forEach(function (n, i) { var a = (2 * Math.PI * i) / list.length; n.position({ x: c.x + r * Math.cos(a), y: c.y + r * Math.sin(a) }); });
        });
        cy.fit(undefined, 30);
      } else {
        runLayout();
      }
      Object.keys(pinned).forEach(function (id) { var n = cy.getElementById(id); if (n.length) n.lock(); });
      cy.on("tap", "node", function (ev) { select({ node: ev.target.id() }); });
      cy.on("tap", "edge", function (ev) { var d = ev.target.data(); select({ edge: [d.source, d.type, d.target] }); });
      cy.on("tap", function (ev) { if (ev.target === cy) { select(null); hideMenu(); } });
      cy.on("dbltap", "node", function (ev) { if (ev.target.data("cls") !== "perspective") expand(ev.target.id()); });
      cy.on("cxttap", "node", function (ev) { var p = ev.renderedPosition, box = canvasEl.getBoundingClientRect(); showMenu(ev.target.id(), box.left + p.x, box.top + p.y); });
      if (added && added.length) say(fill(T.counts, { nodes: visibleNodes().length, edges: visibleEdges().length }));
      markSelection();
    }).catch(function () { say(T.failed); });
  }
  function markSelection() {
    if (!cy) return;
    cy.elements().removeClass("faded near"); cy.elements().unselect();
    if (!selected) return;
    if (selected.node) {
      var n = cy.getElementById(selected.node);
      if (!n.length) return;
      n.select(); var hood = n.closedNeighborhood();
      cy.elements().not(hood).addClass("faded"); hood.edges().addClass("near");
    } else if (selected.edge) {
      cy.edges().forEach(function (e) { var d = e.data(); if (d.source === selected.edge[0] && d.type === selected.edge[1] && d.target === selected.edge[2]) e.select(); });
    }
  }

  // ---------- the reading panel ----------
  function citationList(ids) {
    var ul = h("ul", "wb-cites");
    (ids || []).forEach(function (id) {
      var c = G.citations[id], li = h("li");
      if (c && c.url) { var a = auto("a", "", c.reference || c.label || id); a.href = c.url; a.rel = "noopener"; li.appendChild(a); } else li.appendChild(auto("span", "", c ? c.reference || c.label || id : id));
      var rec = h("a", "wb-cite-id", id); rec.href = pageOf(id); li.appendChild(document.createTextNode(" ")); li.appendChild(rec);
      ul.appendChild(li);
    });
    return ul;
  }
  function datesLine(n) {
    var d = n.dates || {}, parts = [];
    var pair = function (ah, ce) { var x = []; if (ah != null) x.push(ah + " " + T.ah); if (ce != null) x.push(ce + " " + T.ce); return x.join(" / "); };
    var a = pair(d.birth_ah != null ? d.birth_ah : d.start_ah, d.birth_ce != null ? d.birth_ce : d.start_ce), b = pair(d.death_ah != null ? d.death_ah : d.end_ah, d.death_ce != null ? d.death_ce : d.end_ce);
    if (a) parts.push(a); if (b && b !== a) parts.push(b);
    return parts.join(" – ");
  }
  function plainCitation(n) {
    var url = n.url || location.origin + pageOf(n.id);
    return (n.label || n.id) + ". islam.museum. " + url + (G.commit ? " (" + stamp() + ")" : "");
  }
  function actionButton(label, fn) { var b = h("button", "wb-act", label); b.type = "button"; b.addEventListener("click", fn); return b; }
  function actionsFor(id) {
    var n = nodeById(id), box = h("div", "wb-actions");
    if (!n || n.class === "perspective") return box;
    box.appendChild(actionButton(T.expand, function () { expand(id); }));
    box.appendChild(actionButton(T.set_root, function () { S.mode = "explore"; S.root = id; S.hidden = []; load(); }));
    box.appendChild(actionButton(pinned[id] ? T.unpin : T.pin, function () { if (pinned[id]) { delete pinned[id]; if (cy) cy.getElementById(id).unlock(); } else { pinned[id] = 1; if (cy) cy.getElementById(id).lock(); } renderInspector(); }));
    if (n.hop !== 0) {
      box.appendChild(actionButton(T.hide, function () { hide([id]); }));
      box.appendChild(actionButton(T.prune, function () { hide(branchOf(id)); }));
    }
    box.appendChild(actionButton(T.path_from, function () { S.mode = "trace"; S.from = id; S.to = ""; syncForm(); writeAddress(); var to = q("[data-wb-input='to']"); if (to) to.focus(); }));
    box.appendChild(actionButton(T.copy_citation, function (ev) { copy(plainCitation(n), ev.currentTarget); }));
    return box;
  }
  // A record's branch: the record and whatever is reachable from it without passing back through the centre.
  function branchOf(id) {
    var centre = (G.nodes.filter(function (n) { return n.hop === 0; })[0] || {}).id, seen = {}, stack = [id], out = [];
    seen[centre] = 1; seen[id] = 1;
    // only records that hang from this one (one hop farther from the centre) go with it
    var hopOf = {}; G.nodes.forEach(function (n) { hopOf[n.id] = n.hop || 0; });
    while (stack.length) {
      var cur = stack.pop(); out.push(cur);
      G.edges.forEach(function (e) {
        var other = e.from === cur ? e.to : e.to === cur ? e.from : null;
        if (other && !seen[other] && hopOf[other] > hopOf[cur]) { seen[other] = 1; stack.push(other); }
      });
    }
    return out;
  }
  function hide(ids) {
    ids.forEach(function (id) { if (S.hidden.indexOf(id) < 0) S.hidden.push(id); });
    if (selected && selected.node && S.hidden.indexOf(selected.node) >= 0) selected = null;
    writeAddress(); renderAll(false);
  }
  function copy(text, btn) {
    var done = function () { if (btn) { var old = btn.textContent; btn.textContent = T.copied; setTimeout(function () { btn.textContent = old; }, 1600); } };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, function () {});
  }
  function renderInspector() {
    clear(inspector);
    inspector.appendChild(h("h2", "wb-h", T.inspector));
    if (!selected) { inspector.appendChild(h("p", "wb-muted", T.inspector_empty)); return; }
    if (selected.node) {
      var n = nodeById(selected.node);
      if (!n) return;
      var badge = h("p", "wb-badges"); var chip = h("span", "wb-chip", n.class === "perspective" ? T.viewpoints_title : classLabel(n.class)); chip.style.borderColor = colorOf(n.class); badge.appendChild(chip);
      if (n.dates && n.dates.century_ah) badge.appendChild(h("span", "wb-chip", fill(T.century_n, { n: n.dates.century_ah })));
      if (n.tradition) badge.appendChild(h("span", "wb-chip", T.tradition + ": " + n.tradition));
      (n.madhhab || []).forEach(function (m) { var g = nodeById(m); badge.appendChild(h("span", "wb-chip", g ? g.label : m.split("/")[1])); });
      if (n.stub) badge.appendChild(h("span", "wb-chip", T.stub));
      inspector.appendChild(badge);
      inspector.appendChild(auto("h3", "wb-title", n.label || n.id));
      if (n.label_ar && n.label_ar !== n.label) { var ar = h("p", "wb-alt", n.label_ar); ar.lang = "ar"; ar.dir = "rtl"; inspector.appendChild(ar); }
      var dl = datesLine(n);
      if (dl) { var dp = h("p", "wb-dates", dl); if (n.dates && n.dates.ah_derived) dp.title = T.ah_derived; inspector.appendChild(dp); }
      if (n.summary) { var sp = auto("p", "wb-summary", n.summary.replace(/\s*\{cite:[^}]*\}/g, "")); if (n.summary_lang) sp.lang = n.summary_lang; inspector.appendChild(sp); }
      if (n.class === "perspective") inspector.appendChild(h("p", "wb-muted", T.viewpoints_note));
      if (n.degree != null) inspector.appendChild(h("p", "wb-muted", T.degree + ": " + n.degree));
      if (!n.stub && n.class !== "perspective") { var open = h("a", "wb-open", T.open_entry + (RTL ? " ←" : " →")); open.href = pageOf(n.id); inspector.appendChild(open); }
      if (n.sources && n.sources.length) { inspector.appendChild(h("h4", "wb-h4", T.sources)); inspector.appendChild(citationList(n.sources)); }
      inspector.appendChild(h("h4", "wb-h4", T.actions)); inspector.appendChild(actionsFor(n.id));
    } else {
      var k = selected.edge, e = G.edges.filter(function (x) { return x.from === k[0] && x.type === k[1] && x.to === k[2]; })[0];
      if (!e) return;
      var a = nodeById(e.from), b = nodeById(e.to);
      var line = h("p", "wb-edge-line");
      var la = auto("button", "wb-link", a ? a.label : e.from); la.type = "button"; la.addEventListener("click", function () { select({ node: e.from }); });
      var lb = auto("button", "wb-link", b ? b.label : e.to); lb.type = "button"; lb.addEventListener("click", function () { select({ node: e.to }); });
      line.appendChild(la); line.appendChild(h("span", "wb-rel", " " + (e.label || e.type) + " ")); line.appendChild(lb);
      inspector.appendChild(line);
      if (e.role) inspector.appendChild(auto("p", "wb-summary", e.role));
      if (e.note) inspector.appendChild(auto("p", "wb-muted", e.note));
      inspector.appendChild(h("h4", "wb-h4", T.sources));
      if (e.sources && e.sources.length) inspector.appendChild(citationList(e.sources)); else inspector.appendChild(h("p", "wb-muted", T.no_sources));
    }
  }
  function select(sel) { selected = sel; hideMenu(); renderInspector(); markSelection(); if (sel && window.matchMedia("(max-width: 900px)").matches) openDrawer("right"); }

  // ---------- the record's menu (right click, long press, or the Actions list in the reading panel) ----------
  var menu = q("[data-wb-menu]");
  function showMenu(id, x, y) {
    clear(menu);
    var n = nodeById(id); if (!n) return;
    menu.appendChild(auto("p", "wb-menu-title", n.label || id));
    var acts = actionsFor(id); qa("button", acts).forEach(function (b) { b.setAttribute("role", "menuitem"); b.addEventListener("click", hideMenu); });
    menu.appendChild(acts);
    menu.hidden = false;
    var w = menu.offsetWidth, hgt = menu.offsetHeight;
    menu.style.left = Math.max(8, Math.min(x, window.innerWidth - w - 8)) + "px";
    menu.style.top = Math.max(8, Math.min(y, window.innerHeight - hgt - 8)) + "px";
    var first = q("button", menu); if (first) first.focus();
  }
  function hideMenu() { if (menu) menu.hidden = true; }
  document.addEventListener("keydown", function (ev) { if (ev.key === "Escape") { hideMenu(); closeDrawers(); } });

  // ---------- chain of evidence ----------
  function stepCard(from, label, to, edge, index) {
    var card = h("li", "wb-step");
    if (index != null) card.appendChild(h("span", "wb-step-n", fill(T.step, { n: index })));
    var a = nodeById(from), b = nodeById(to);
    var line = h("p", "wb-edge-line");
    var la = auto("a", "wb-step-name", a ? a.label : from); if (a && !a.stub && a.class !== "perspective") la.href = pageOf(from);
    var lb = auto("a", "wb-step-name", b ? b.label : to); if (b && !b.stub && b.class !== "perspective") lb.href = pageOf(to);
    line.appendChild(la); line.appendChild(h("span", "wb-rel", " — " + label + " " + (RTL ? "←" : "→") + " ")); line.appendChild(lb);
    card.appendChild(line);
    if (edge && edge.role) card.appendChild(auto("p", "wb-muted", edge.role));
    var src = (edge && edge.sources) || [];
    if (src.length) card.appendChild(citationList(src)); else card.appendChild(h("p", "wb-muted", T.no_sources));
    return card;
  }
  function drawChain() {
    var box = q("[data-wb-view='chain']"); clear(box);
    if (S.view !== "chain") return;
    if (G.positions) {
      box.appendChild(h("p", "wb-muted", T.viewpoints_note));
      var ol = h("ol", "wb-steps");
      G.positions.forEach(function (x) {
        var li = h("li", "wb-step");
        li.appendChild(h("span", "wb-step-n", (x.tradition || "") + (x.standing ? " · " + x.standing : "")));
        if (x.stance) li.appendChild(auto("p", "wb-step-name", x.stance));
        if (x.summary) li.appendChild(auto("p", "wb-summary", x.summary.replace(/\s*\{cite:[^}]*\}/g, "")));
        if (x.holders.length) { var hp = h("p", "wb-muted", T.holders + ": "); x.holders.forEach(function (hh, i) { var a = auto("a", "", hh.person.label); a.href = pageOf(hh.person.id); if (i) hp.appendChild(document.createTextNode(RTL ? "، " : ", ")); hp.appendChild(a); }); li.appendChild(hp); }
        li.appendChild(citationList(x.sources)); ol.appendChild(li);
      });
      box.appendChild(ol); return;
    }
    if (G.paths.length) {
      if (G.strength) box.appendChild(h("p", "wb-muted", G.strength === "direct" ? T.strength_direct : T.strength_mention));
      G.paths.forEach(function (p) {
        box.appendChild(h("h3", "wb-h4", fill(T.path_found, { n: p.hops })));
        var ol = h("ol", "wb-steps");
        p.steps.forEach(function (s) { ol.appendChild(stepCard(s.from, s.label, s.to, s, s.step)); });
        box.appendChild(ol);
      });
      return;
    }
    // No road asked for: the centre's own links, each as a placard.
    var centre = G.nodes.filter(function (n) { return n.hop === 0; })[0];
    if (!centre) return;
    var list = h("ol", "wb-steps");
    visibleEdges().filter(function (e) { return e.from === centre.id || e.to === centre.id; }).forEach(function (e) {
      var out = e.from === centre.id;
      list.appendChild(stepCard(centre.id, out ? e.label : e.inverse_label || e.label, out ? e.to : e.from, e, null));
    });
    box.appendChild(list);
  }

  // ---------- journeys on the map ----------
  function drawMap() {
    var box = q("[data-wb-view='map']"), layer = q("[data-wb-map-layer]"), none = q("[data-wb-map-none]"), frame = q("[data-wb-map]");
    if (!layer || S.view !== "map") return;
    clear(layer);
    var X = function (lon) { return ((lon + 180) / 360) * 1000; }, Y = function (lat) { return ((90 - lat) / 180) * 500; };
    var pts = visibleNodes().filter(function (n) { return n.coordinates && n.coordinates.length === 2; });
    none.hidden = pts.length > 0; frame.hidden = pts.length === 0;
    if (!pts.length) return;
    var at = {}; pts.forEach(function (n) { at[n.id] = [X(n.coordinates[1]), Y(n.coordinates[0])]; });
    var minx = 1000, maxx = 0, miny = 500, maxy = 0;
    pts.forEach(function (n) { var p = at[n.id]; minx = Math.min(minx, p[0]); maxx = Math.max(maxx, p[0]); miny = Math.min(miny, p[1]); maxy = Math.max(maxy, p[1]); });
    var w = Math.max(160, maxx - minx + 80), hh = Math.max(80, maxy - miny + 60);
    if (w / hh > 2) hh = w / 2; else w = hh * 2;
    var cx = (minx + maxx) / 2, cyy = (miny + maxy) / 2, k = w / 1000;
    frame.setAttribute("viewBox", [Math.max(0, cx - w / 2), Math.max(0, cyy - hh / 2), w, hh].join(" "));
    // A person's places, joined in the order of a life: birth, residence, travel, death.
    var order = { born_in: 0, lived_in: 1, traveled_to: 2, died_in: 3, buried_in: 4 }, byPerson = {};
    visibleEdges().forEach(function (e) { if (PLACE_TYPES[e.type] && at[e.to]) (byPerson[e.from] = byPerson[e.from] || []).push(e); });
    Object.keys(byPerson).forEach(function (pid) {
      var stops = byPerson[pid].sort(function (a, b) { return order[a.type] - order[b.type]; });
      for (var i = 0; i < stops.length - 1; i++) {
        var a = at[stops[i].to], b = at[stops[i + 1].to];
        if (a[0] === b[0] && a[1] === b[1]) continue;
        var mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2 - Math.hypot(b[0] - a[0], b[1] - a[1]) * 0.18;
        var arc = svg("path", { d: "M" + a[0] + "," + a[1] + " Q" + mx + "," + my + " " + b[0] + "," + b[1], class: "wb-arc", "stroke-width": 1.2 * k * 3 });
        var person = nodeById(pid); var title = svg("title", {}); title.textContent = (person ? person.label : pid) + ": " + stops[i].label + " → " + stops[i + 1].label; arc.appendChild(title);
        layer.appendChild(arc);
      }
    });
    pts.forEach(function (n) {
      var p = at[n.id], g = svg("g", { class: "wb-pt", tabindex: 0, role: "button" });
      var dot = svg("circle", { cx: p[0], cy: p[1], r: 4 * k * 3, fill: colorOf(n.class) });
      var label = svg("text", { x: p[0] + 6 * k * 3, y: p[1] + 3 * k * 3, "font-size": 11 * k * 3 }); label.textContent = n.label || n.id;
      g.appendChild(dot); g.appendChild(label);
      g.addEventListener("click", function () { select({ node: n.id }); });
      g.addEventListener("keydown", function (ev) { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); select({ node: n.id }); } });
      layer.appendChild(g);
    });
    void box;
  }

  // ---------- the table ----------
  var sortBy = { records: ["label", 1], links: ["from", 1] };
  function table(kind, cols, rows) {
    var wrap = h("div", "wb-table-wrap"), t = h("table", "wb-table"), head = h("tr"), thead = h("thead"), tbody = h("tbody");
    cols.forEach(function (c) {
      var th = h("th"), b = h("button", "wb-sort", c.label); b.type = "button"; th.scope = "col";
      var cur = sortBy[kind]; th.setAttribute("aria-sort", cur[0] === c.key ? (cur[1] > 0 ? "ascending" : "descending") : "none");
      b.addEventListener("click", function () { sortBy[kind] = [c.key, cur[0] === c.key ? -cur[1] : 1]; drawTable(); });
      th.appendChild(b); head.appendChild(th);
    });
    var key = sortBy[kind][0], dir = sortBy[kind][1];
    rows.sort(function (a, b) { var x = a[key], y = b[key]; if (x == null) return 1; if (y == null) return -1; return (typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y), LANG)) * dir; });
    rows.forEach(function (r) {
      var tr = h("tr");
      cols.forEach(function (c) { var td = h("td"); td.dir = "auto"; if (c.cell) c.cell(td, r); else td.textContent = r[c.key] == null ? "" : r[c.key]; tr.appendChild(td); });
      tbody.appendChild(tr);
    });
    thead.appendChild(head); t.appendChild(thead); t.appendChild(tbody); wrap.appendChild(t); return wrap;
  }
  function drawTable() {
    var box = q("[data-wb-view='table']"); clear(box);
    if (S.view !== "table") return;
    var link = function (idKey, labelKey) { return function (td, r) { var n = nodeById(r[idKey]); var b = auto("button", "wb-link", r[labelKey]); b.type = "button"; b.addEventListener("click", function () { select({ node: r[idKey] }); }); td.appendChild(b); void n; }; };
    box.appendChild(h("h3", "wb-h4", T.table_records));
    box.appendChild(table("records", [
      { key: "label", label: T.table_record, cell: link("id", "label") }, { key: "kind", label: T.table_kind },
      { key: "century", label: T.table_century }, { key: "degree", label: T.table_degree },
    ], visibleNodes().map(function (n) { return { id: n.id, label: n.label || n.id, kind: n.class === "perspective" ? T.viewpoints_title : classLabel(n.class), century: n.dates ? n.dates.century_ah : null, degree: n.degree }; })));
    box.appendChild(h("h3", "wb-h4", T.table_links));
    box.appendChild(table("links", [
      { key: "from", label: T.table_from, cell: link("fromId", "from") }, { key: "relation", label: T.table_relation },
      { key: "to", label: T.table_to, cell: link("toId", "to") },
      { key: "sources", label: T.table_sources, cell: function (td, r) { td.appendChild(r.edge.sources && r.edge.sources.length ? citationList(r.edge.sources) : h("span", "wb-muted", "–")); } },
    ], visibleEdges().map(function (e) { var a = nodeById(e.from), b = nodeById(e.to); return { fromId: e.from, toId: e.to, from: a ? a.label : e.from, relation: e.label || e.type, to: b ? b.label : e.to, sources: (e.sources || []).length, edge: e }; })));
  }

  // ---------- filters ----------
  function drawFilters() {
    // kinds of record present, each a toggle
    var chips = q("[data-wb-classes]"); clear(chips);
    var counts = {}; G.nodes.forEach(function (n) { if (n.class !== "perspective") counts[n.class] = (counts[n.class] || 0) + 1; });
    Object.keys(counts).sort(function (a, b) { return counts[b] - counts[a]; }).forEach(function (cls) {
      var on = S.classesOff.indexOf(cls) < 0, b = h("button", "wb-chipbtn"); b.type = "button"; b.setAttribute("aria-pressed", on ? "true" : "false");
      var sw = h("span", "wb-swatch"); sw.style.background = colorOf(cls); b.appendChild(sw); b.appendChild(h("span", "", classLabel(cls) + " " + counts[cls]));
      b.addEventListener("click", function () { var i = S.classesOff.indexOf(cls); if (i >= 0) S.classesOff.splice(i, 1); else S.classesOff.push(cls); writeAddress(); renderAll(false); });
      chips.appendChild(b);
    });
    // centuries: a histogram of what is loaded, and the two ends of the span
    var hist = q("[data-wb-hist]"); clear(hist);
    var by = {}, lo = 99, hi = 0, max = 1;
    G.nodes.forEach(function (n) { var c = n.dates && n.dates.century_ah; if (c) { by[c] = (by[c] || 0) + 1; lo = Math.min(lo, c); hi = Math.max(hi, c); max = Math.max(max, by[c]); } });
    var minIn = q("[data-wb-cmin]"), maxIn = q("[data-wb-cmax]"), span = q("[data-wb-cspan]");
    if (hi < lo) { lo = 1; hi = 15; }
    hist.setAttribute("viewBox", "0 0 " + (hi - lo + 1) * 14 + " 40");
    for (var c = lo; c <= hi; c++) {
      var v = by[c] || 0, bh = v ? Math.max(2, (v / max) * 36) : 0, inside = (!S.cmin || c >= S.cmin) && (!S.cmax || c <= S.cmax);
      var x = RTL ? (hi - c) * 14 : (c - lo) * 14;
      var bar = svg("rect", { x: x + 1, y: 40 - bh, width: 12, height: bh, class: inside ? "wb-bar" : "wb-bar wb-bar-off" });
      var tt = svg("title", {}); tt.textContent = fill(T.century_n, { n: c }) + ": " + v; bar.appendChild(tt); hist.appendChild(bar);
    }
    [minIn, maxIn].forEach(function (el) { el.min = lo; el.max = hi; });
    minIn.value = S.cmin || lo; maxIn.value = S.cmax || hi;
    span.textContent = fill(T.century_span, { from: minIn.value, to: maxIn.value });
    q("[data-wb-undated]").checked = S.undated;
    qa("[data-wb-rel]").forEach(function (b) { b.setAttribute("aria-pressed", S.rels.indexOf(b.getAttribute("data-wb-rel")) >= 0 ? "true" : "false"); });
    qa("[data-wb-setview]").forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-wb-setview") === S.view ? "true" : "false"); });
    qa("[data-wb-setlayout]").forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-wb-setlayout") === S.layout ? "true" : "false"); });
    q("[data-wb-layouts]").hidden = S.view !== "network";
    var hiddenBtn = q("[data-wb-showhidden]"); hiddenBtn.hidden = !S.hidden.length; hiddenBtn.textContent = fill(T.show_hidden, { n: S.hidden.length });
  }

  function renderAll(fresh, added) {
    qa("[data-wb-view]").forEach(function (v) { v.hidden = v.getAttribute("data-wb-view") !== S.view; });
    drawFilters(); drawNetwork(fresh, added); drawChain(); drawMap(); drawTable(); renderInspector();
    var n = visibleNodes().length, e = visibleEdges().length;
    if (n) say(fill(T.counts, { nodes: n, edges: e }) + (G.truncated ? " " + T.truncated : "") + (S.mode === "trace" && G.strength ? " · " + (G.strength === "mention" ? T.strength_mention : T.strength_direct) : ""));
    q("[data-wb-tools]").hidden = !n;
    var stampEl = q("[data-wb-commit]"); if (stampEl) stampEl.textContent = stamp();
  }

  // ---------- the form: what to look for ----------
  var form = q("[data-wb-form]");
  function syncForm() {
    qa("[data-wb-mode]").forEach(function (r) { r.checked = r.value === S.mode; });
    qa("[data-wb-when]").forEach(function (el) { el.hidden = el.getAttribute("data-wb-when").split(" ").indexOf(S.mode) < 0; });
    [["root", S.root], ["from", S.from], ["to", S.to], ["term", S.term]].forEach(function (pair) {
      var input = q("[data-wb-input='" + pair[0] + "']"); if (!input) return;
      if (input.getAttribute("data-id") !== pair[1]) { input.setAttribute("data-id", pair[1]); var n = nodeById(pair[1]); input.value = n ? n.label : pair[1]; }
    });
    q("[data-wb-depth]").value = S.depth; q("[data-wb-hops]").value = S.hops; q("[data-wb-pm]").value = S.pm; q("[data-wb-verified]").checked = S.verified;
  }
  // A box takes a name: the graph service suggests records, and the choice carries the record's id.
  qa("[data-wb-input]").forEach(function (input) {
    var list = q("[data-wb-suggest='" + input.getAttribute("data-wb-input") + "']"), timer = null, seq = 0;
    var close = function () { list.hidden = true; input.setAttribute("aria-expanded", "false"); };
    var choose = function (r) { input.value = r.label; input.setAttribute("data-id", r.id); close(); };
    input.addEventListener("input", function () {
      input.setAttribute("data-id", "");
      clearTimeout(timer);
      var text = input.value.trim();
      if (text.length < 2) { close(); return; }
      timer = setTimeout(function () {
        var mine = ++seq, only = input.getAttribute("data-wb-input") === "term" ? "concept,work" : null;
        api("search", { q: text, limit: 8, nodeTypes: only }, true).then(function (r) {
          if (mine !== seq || !r.ok) return;
          clear(list);
          r.body.results.forEach(function (x) {
            var li = h("li"); li.setAttribute("role", "option"); li.tabIndex = -1;
            li.appendChild(auto("span", "wb-sg-name", x.label)); li.appendChild(h("span", "wb-sg-kind", " " + classLabel(x.class) + (x.dates && x.dates.century_ah ? " · " + fill(T.century_n, { n: x.dates.century_ah }) : "")));
            li.addEventListener("mousedown", function (ev) { ev.preventDefault(); choose(x); });
            li.addEventListener("keydown", function (ev) { if (ev.key === "Enter") { ev.preventDefault(); choose(x); input.focus(); } if (ev.key === "ArrowDown" && li.nextSibling) li.nextSibling.focus(); if (ev.key === "ArrowUp") (li.previousSibling || input).focus(); });
            list.appendChild(li);
          });
          list.hidden = !r.body.results.length; input.setAttribute("aria-expanded", list.hidden ? "false" : "true");
        }).catch(function () {});
      }, 250);
    });
    input.addEventListener("keydown", function (ev) { if (ev.key === "ArrowDown" && !list.hidden && list.firstChild) { ev.preventDefault(); list.firstChild.focus(); } if (ev.key === "Escape") close(); });
    input.addEventListener("blur", function () { setTimeout(function () { if (!list.contains(document.activeElement)) close(); }, 150); });
  });
  // What a box holds when the form is sent: the id of the chosen record, or an id typed as it is.
  function idOf(name) {
    var input = q("[data-wb-input='" + name + "']"); if (!input) return "";
    var id = input.getAttribute("data-id"); if (id) return id;
    var typed = input.value.trim().toLowerCase(); return /^[a-z]+\/[a-z0-9][a-z0-9-]*$/.test(typed) ? typed : "";
  }
  function resolve(name) {
    var id = idOf(name); if (id) return Promise.resolve(id);
    var input = q("[data-wb-input='" + name + "']"), text = input ? input.value.trim() : "";
    if (!text) return Promise.resolve("");
    return api("search", { q: text, limit: 1, nodeTypes: name === "term" ? "concept,work" : null }, true).then(function (r) { return r.ok && r.body.results.length ? r.body.results[0].id : ""; }).catch(function () { return ""; });
  }
  qa("[data-wb-mode]").forEach(function (r) { r.addEventListener("change", function () { S.mode = r.value; syncForm(); }); });
  form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    S.depth = parseInt(q("[data-wb-depth]").value, 10) || 2; S.hops = parseInt(q("[data-wb-hops]").value, 10) || 5; S.pm = q("[data-wb-pm]").value; S.verified = q("[data-wb-verified]").checked;
    S.hidden = [];
    var need = S.mode === "explore" ? ["root"] : S.mode === "trace" ? ["from", "to"] : S.mode === "term" ? ["term"] : [];
    Promise.all(need.map(resolve)).then(function (ids) {
      if (ids.some(function (x) { return !x; })) { say(T.not_found); return; }
      need.forEach(function (k, i) { S[k] = ids[i]; });
      load();
    });
  });

  // ---------- presets: the curated exhibits ----------
  // The exhibits are offered twice: as buttons above the workbench and beside each exhibit in the static list below it.
  function openPreset(name, quiet) {
      var p = C.presets[name]; if (!p) return;
      S.hidden = []; S.classesOff = []; S.cmin = S.cmax = null; S.undated = true;
      S.rels = p.rels || []; S.layout = p.layout || "force"; S.view = "network"; S.mode = "explore"; S.root = p.seeds[0]; S.depth = 1;
      writeAddress(); syncForm(); say(T.loading, true);
      // An exhibit is several records at once: each one's neighbourhood, merged.
      Promise.all(p.seeds.map(function (id) { return api("neighborhood", { slug: id, depth: 1, limit: p.limit || 30, relTypes: S.rels.length ? S.rels.join(",") : null, nodeTypes: p.classes || null }, true).catch(function () { return null; }); })).then(function (all) {
        var nodes = [], edges = [], have = {}, seen = {}, cites = {};
        all.forEach(function (r) {
          if (!r || !r.ok) return;
          G.commit = r.body.graph.commit;
          r.body.nodes.forEach(function (n) { if (have[n.id]) { if (n.hop === 0) have[n.id].hop = 0; return; } have[n.id] = n; nodes.push(n); });
          r.body.edges.forEach(function (e) { var k = e.from + "|" + e.type + "|" + e.to; if (!seen[k]) { seen[k] = 1; edges.push(e); } });
          for (var s in r.body.citations) cites[s] = r.body.citations[s];
        });
        if (!nodes.length) { fail(); return; }
        setGraph(nodes, edges, { citations: cites });
        if (!quiet) root.scrollIntoView({ block: "start", behavior: "smooth" });
      });
  }
  qa("[data-wb-preset]", document).forEach(function (b) { b.addEventListener("click", function () { openPreset(b.getAttribute("data-wb-preset"), false); }); });

  // ---------- the left panel's controls ----------
  qa("[data-wb-rel]").forEach(function (b) { b.addEventListener("click", function () { var r = b.getAttribute("data-wb-rel"), i = S.rels.indexOf(r); if (i >= 0) S.rels.splice(i, 1); else S.rels.push(r); load(); }); });
  qa("[data-wb-setview]").forEach(function (b) { b.addEventListener("click", function () { S.view = b.getAttribute("data-wb-setview"); writeAddress(); renderAll(false); }); });
  qa("[data-wb-setlayout]").forEach(function (b) { b.addEventListener("click", function () { S.layout = b.getAttribute("data-wb-setlayout"); writeAddress(); drawFilters(); runLayout(); }); });
  ["cmin", "cmax"].forEach(function (k) {
    q("[data-wb-" + k + "]").addEventListener("input", function (ev) {
      var a = parseInt(q("[data-wb-cmin]").value, 10), b = parseInt(q("[data-wb-cmax]").value, 10);
      if (a > b) { if (k === "cmin") b = a; else a = b; }
      S.cmin = a <= parseInt(ev.target.min, 10) ? null : a; S.cmax = b >= parseInt(ev.target.max, 10) ? null : b;
      writeAddress(); renderAll(false);
    });
  });
  q("[data-wb-undated]").addEventListener("change", function (ev) { S.undated = ev.target.checked; writeAddress(); renderAll(false); });
  q("[data-wb-showhidden]").addEventListener("click", function () { S.hidden = []; writeAddress(); renderAll(false); });
  q("[data-wb-reset]").addEventListener("click", function () { history.replaceState(history.state, "", location.pathname); readAddress(); pinned = {}; load(); });
  q("[data-wb-share]").addEventListener("click", function (ev) { copy(location.href, ev.currentTarget); });

  // ---------- drawers on a narrow screen ----------
  function openDrawer(side) { root.classList.remove("show-left", "show-right"); root.classList.add("show-" + side); }
  function closeDrawers() { root.classList.remove("show-left", "show-right"); }
  qa("[data-wb-open]").forEach(function (b) { b.addEventListener("click", function () { var side = b.getAttribute("data-wb-open"); if (root.classList.contains("show-" + side)) closeDrawers(); else openDrawer(side); }); });
  qa("[data-wb-close]").forEach(function (b) { b.addEventListener("click", closeDrawers); });

  // ---------- export ----------
  function download(name, href) { var a = document.createElement("a"); a.href = href; a.download = name; document.body.appendChild(a); a.click(); a.remove(); }
  function footerLines() { return [T.watermark, location.href.length > 160 ? location.origin + location.pathname : location.href, stamp()].filter(Boolean); }
  function exportPng() {
    if (!cy) return;
    var img = new Image(), lines = footerLines(), bg = cssVar("--bg", "#f9f8f6"), fg = cssVar("--fg", "#1a1a1a");
    img.onload = function () {
      var pad = 24, lh = 22, c = document.createElement("canvas"); c.width = Math.max(img.width, 900) + pad * 2; c.height = img.height + pad * 2 + lines.length * lh + 10;
      var g = c.getContext("2d"); g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, (c.width - img.width) / 2, pad);
      g.fillStyle = fg; g.font = "15px " + getComputedStyle(document.body).fontFamily; g.direction = "ltr"; g.textAlign = "left";
      lines.forEach(function (t, i) { g.fillText(t, pad, img.height + pad * 2 + lh * i + 8, c.width - pad * 2); });
      download("islam-museum-graph.png", c.toDataURL("image/png"));
    };
    img.src = cy.png({ full: true, scale: 2, bg: bg, maxWidth: 4000, maxHeight: 4000 });
  }
  function exportSvg() {
    if (!cy) return;
    var esc = function (s) { return String(s).replace(/[<>&"]/g, function (ch) { return { "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;" }[ch]; }); };
    var bb = cy.elements().boundingBox(), pad = 40, lines = footerLines(), w = bb.w + pad * 2, hgt = bb.h + pad * 2 + lines.length * 18 + 10;
    var X = function (x) { return (x - bb.x1 + pad).toFixed(1); }, Y = function (y) { return (y - bb.y1 + pad).toFixed(1); };
    var out = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w.toFixed(0) + " " + hgt.toFixed(0) + '" font-family="sans-serif">', '<rect width="100%" height="100%" fill="' + cssVar("--bg", "#f9f8f6") + '"/>'];
    cy.edges().forEach(function (e) { var a = e.source().position(), b = e.target().position(); out.push('<line x1="' + X(a.x) + '" y1="' + Y(a.y) + '" x2="' + X(b.x) + '" y2="' + Y(b.y) + '" stroke="#4a4a4a" stroke-opacity="0.55"' + (e.data("weak") ? ' stroke-dasharray="4 3"' : "") + "><title>" + esc(e.data("label")) + "</title></line>"); });
    cy.nodes().forEach(function (n) { var p = n.position(), r = n.data("size") / 2; out.push('<circle cx="' + X(p.x) + '" cy="' + Y(p.y) + '" r="' + r.toFixed(1) + '" fill="' + n.data("color") + '"/>', '<text x="' + X(p.x) + '" y="' + (parseFloat(Y(p.y)) + r + 13).toFixed(1) + '" font-size="12" text-anchor="middle" fill="' + cssVar("--fg", "#1a1a1a") + '">' + esc(n.data("label")) + "</text>"); });
    lines.forEach(function (t, i) { out.push('<text x="' + pad + '" y="' + (bb.h + pad * 2 + 14 + i * 18).toFixed(0) + '" font-size="12" fill="' + cssVar("--fg", "#1a1a1a") + '" direction="ltr">' + esc(t) + "</text>"); });
    out.push("</svg>");
    download("islam-museum-graph.svg", URL.createObjectURL(new Blob([out.join("\n")], { type: "image/svg+xml" })));
  }
  qa("[data-wb-export]").forEach(function (b) {
    b.addEventListener("click", function () {
      var f = b.getAttribute("data-wb-export");
      if (f === "png") exportPng(); else if (f === "svg") exportSvg(); else window.open(exportUrl(f), "_blank", "noopener");
    });
  });

  // ---------- start: only when the graph service answers ----------
  var offline = document.querySelector("[data-wb-offline]");
  var ctl = new AbortController(), t0 = setTimeout(function () { ctl.abort(); }, 8000);
  fetch(API + "/health", { signal: ctl.signal, credentials: "omit", referrerPolicy: "no-referrer" }).then(function (r) { return r.ok ? r.json() : Promise.reject(); }).then(function (hc) {
    clearTimeout(t0);
    if (!hc || hc.status !== "ok") throw new Error("not ok");
    G.commit = hc.graph && hc.graph.commit;
    root.hidden = false; document.documentElement.classList.add("wb-on");
    readAddress(); syncForm();
    // An address that asks for nothing opens the first exhibit, so the canvas is never an empty box.
    var asks = S.root || (S.from && S.to) || S.term || S.topic, first = Object.keys(C.presets)[0];
    if (asks || !first) load(); else openPreset(first, true);
  }).catch(function () { clearTimeout(t0); if (offline) offline.hidden = false; });
})();
