// Entity pages: the reading-progress rule, the "more opinions" disclosure and the two links to the Living Archive
// workbench. A plain file loaded by EntityLayout.astro from /shell/entity.js, so an edit here is one upload, not a
// rewrite of every entity page (docs/engineering/16-deploy-churn-proposal.md).

// Reading progress: a gold rule across the top, grown by scroll (inner-pages spec §4C). Nothing shows without scrolling room.
(function () {
  var bar = document.querySelector(".reading-progress"); if (!bar) return;
  var fill = bar.firstElementChild, ticking = false;
  var set = function () {
    ticking = false;
    var h = document.documentElement, max = h.scrollHeight - h.clientHeight;
    var p = max > 0 ? Math.min(1, Math.max(0, h.scrollTop / max)) : 0;
    bar.style.setProperty("--p", p.toFixed(4));
  };
  addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(set); } }, { passive: true });
  set();
})();

// Deep depth opens the "more opinions" list; without JS the native disclosure still works.
(function () {
  var art = document.getElementById("entity-article"), more = document.getElementById("more-opinions"); if (!art || !more) return;
  var sync = function () { if (art.dataset.depth === "deep") more.open = true; };
  sync();
  new MutationObserver(sync).observe(art, { attributes: true, attributeFilter: ["data-depth"] });
})();

// The Living Archive workbench (/<lang>/graph/workbench/), one step from a record: "Trace lineage and connections"
// beside the chip that opens the graph explorer, and "See the scholars behind these positions" under the opinions of
// a record whose positions name people. They are written here and not in the layout so that switching them on is one
// upload and not a rewrite of every record page (docs/delegation/neo4j-graph-api-proposal.md section 4). This script
// asks the graph service nothing: it writes two links, and the workbench itself says so when the service is away or
// does not hold the record yet. The words are those of i18n/<lang>.yaml (workbench.trace_bar,
// workbench.viewpoints_network), held to them by scripts/entity-links.test.ts; a page reads the same without them.
(function () {
  var WORDS = {
    ar: ["تتبَّع السند والروابط", "انظر العلماء أصحاب هذه الأقوال"],
    en: ["Trace lineage and connections", "See the scholars behind these positions"],
    ur: ["نسب علم اور روابط کا سراغ لگائیں", "ان اقوال کے پیچھے علما کو دیکھیں"],
    fr: ["Tracer la filiation et les connexions", "Voir les savants derrière ces positions"],
    es: ["Trazar linaje y conexiones", "Ver a los sabios detrás de estas posiciones"],
    tr: ["Silsileyi ve bağlantıları izle", "Bu görüşlerin ardındaki âlimleri gör"],
    id: ["Telusuri silsilah dan hubungan", "Lihat para ulama di balik pendapat ini"]
  };
  var lang = document.documentElement.lang, words = WORDS[lang], mark = document.querySelector("[data-tour-add]");
  var id = mark && mark.getAttribute("data-tour-add");
  if (!words || !id || !/^[a-z]+\/[a-z0-9][a-z0-9-]*$/.test(id)) return;
  var chip = function (text, query) {
    var a = document.createElement("a"), arrow = document.createElement("span");
    a.className = "chip"; a.rel = "nofollow"; a.href = "/" + lang + "/graph/workbench/" + query; a.style.border = "1px solid var(--gold)";
    arrow.className = "flip"; arrow.setAttribute("aria-hidden", "true"); arrow.textContent = "\u2192";
    a.appendChild(document.createTextNode(text + " ")); a.appendChild(arrow);
    return a;
  };
  // Beside the chip that opens the record in the graph explorer: a record with no relation has neither.
  var graph = document.querySelector('a.chip[href*="/graph/?from="]'), row = graph && graph.parentNode;
  if (row) {
    row.style.display = "flex"; row.style.flexWrap = "wrap"; row.style.gap = "8px";
    row.appendChild(chip(words[0], "?mode=explore&root=" + id));
  }
  // Under the opinions, when they are the record's own (a panel carries its position's id; the graph holds those and
  // not the ones a prose file states) and at least one of them names a person as holding it.
  var opinions = document.querySelector("section.opinions");
  if (opinions && opinions.querySelector('.panel[id^="op-"] a.chip[href*="/person/"]')) {
    var p = document.createElement("p"); p.className = "ui no-print"; p.style.margin = "12px 0 0";
    p.appendChild(chip(words[1], "?mode=viewpoints&topic=" + id));
    opinions.appendChild(p);
  }
})();
