/* Save learning progress to a file and load it on another device. The file is built and read in this browser; nothing
   is sent anywhere. Loaded by the passport page and the courses home, next to <ProgressBackup/>.
   Only the keys listed below are written or read: preferences (theme, language, typeface, accessibility) stay out.
   Loading adds to what is already here and never removes it. A loaded file is untrusted: see clean(). */
(function () {
  var FORMAT = "islam.museum/progress", VERSION = 1, MAX = 2000000;
  // how each key is stored: map and list are JSON, num is a number, text is a plain string, pw is a pathway position,
  // last is the lesson to resume
  var EXACT = {
    "courses:done": "map", "courses:last": "last", "edu-passport": "map", "edu-srs": "map", "edu-shelf": "list",
    "kids-bee-score": "num", "kids-quest-stars": "list", "kids-kindness": "list", "kids-mosque-parts": "list",
    "kids-mosque-name": "text", "kids-eras-visited": "list", "kids-journal": "list", "museum.hunt": "num", "grand-tour": "map"
  };
  var PREFIX = {
    "kids-retell-": "map", "edu-study:": "text", "edu-practice:": "text", "edu-quiz:": "text", "edu-retell:": "map",
    "edu-dilemma:": "text", "edu-detective:": "text", "pw:": "pw", "cards-challenge-": "map"
  };
  var own = function (o, k) { return Object.prototype.hasOwnProperty.call(o, k); };
  var kindOf = function (key) {
    if (own(EXACT, key)) return EXACT[key];
    for (var p in PREFIX) if (key.indexOf(p) === 0 && key.length > p.length) return PREFIX[p];
    return null;
  };
  var isMap = function (v) { return !!v && typeof v === "object" && !Array.isArray(v); };
  var parse = function (s) { try { return JSON.parse(s); } catch (e) { return undefined; } };
  // a path on this site: one leading slash, no spaces, control characters or backslashes a browser would rewrite
  var local = function (h) { return typeof h === "string" && /^\/(?!\/)[!-\[\]-￿]*$/.test(h); };

  // the incoming string if it has the shape its key needs, else null
  var clean = function (kind, s) {
    if (typeof s !== "string") return null;
    if (kind === "text") return s;
    if (kind === "pw") return s === "done" || /^\d{1,4}$/.test(s) ? s : null;
    var v = parse(s);
    if (kind === "num") return typeof v === "number" && isFinite(v) && v >= 0 ? s : null;
    if (kind === "list") return Array.isArray(v) ? s : null;
    if (!isMap(v)) return null;
    if (kind === "last") {
      if (!local(v.href) || typeof v.course !== "string" || typeof v.lesson !== "string") return null;
      if (v.nextHref && !local(v.nextHref)) return null;
    }
    return s;
  };

  var union = function (a, b) {
    var seen = {}, out = [];
    a.concat(b).forEach(function (x) { var k = "=" + JSON.stringify(x); if (!seen[k]) { seen[k] = true; out.push(x); } });
    return out;
  };
  // two versions of one value: keep everything from both; where they cannot both be kept, the newer or larger one
  var join = function (a, b) {
    if (Array.isArray(a) && Array.isArray(b)) return union(a, b);
    if (isMap(a) && isMap(b)) {
      // one draft or one review card is kept whole, so its text is never paired with the other's date
      if (typeof a.text === "string") return (b.ts || b.at || 0) > (a.ts || a.at || 0) ? b : a;
      if (typeof a.due === "string") return String(b.due) > a.due ? b : a;
      var out = {};
      [a, b].forEach(function (o) {
        Object.keys(o).forEach(function (k) {
          if (k === "__proto__") return;
          out[k] = own(out, k) ? join(out[k], o[k]) : o[k];
        });
      });
      return out;
    }
    if (typeof a === "number" && typeof b === "number") return Math.max(a, b);
    if (typeof a === "boolean" && typeof b === "boolean") return a || b;
    return a;
  };
  var merge = function (kind, have, got) {
    if (have === null || clean(kind, have) === null) return got;
    if (kind === "text" || kind === "last") return have;
    if (kind === "pw") return have === "done" || got === "done" ? "done" : String(Math.max(+have, +got));
    return JSON.stringify(join(parse(have), parse(got)));
  };

  var collect = function (store) {
    var data = {};
    for (var i = 0; i < store.length; i++) {
      var k = store.key(i);
      if (k && kindOf(k)) data[k] = store.getItem(k);
    }
    return { format: FORMAT, version: VERSION, saved: new Date().toISOString().slice(0, 10), data: data };
  };
  // returns how many entries were taken from the file; -1 when the text is not a progress file
  var apply = function (store, text) {
    if (typeof text !== "string" || text.length > MAX) return -1;
    var f = parse(text);
    if (!isMap(f) || f.format !== FORMAT || f.version !== VERSION || !isMap(f.data)) return -1;
    var writes = [];
    Object.keys(f.data).forEach(function (k) {
      var kind = kindOf(k), got = kind && clean(kind, f.data[k]);
      if (got === null) return;
      writes.push([k, merge(kind, store.getItem(k), got)]);
    });
    writes.forEach(function (w) { store.setItem(w[0], w[1]); });
    return writes.length;
  };

  globalThis.museumProgress = { collect: collect, apply: apply, MAX: MAX };

  var root = typeof document !== "undefined" && document.querySelector("[data-backup]");
  if (!root) return;
  var $ = function (s) { return root.querySelector(s); };
  var save = $("[data-backup-save]"), load = $("[data-backup-load]"), file = $("[data-backup-file]");
  var again = $("[data-backup-reload]"), msg = $("[data-backup-msg]");
  var say = function (name) { msg.textContent = root.getAttribute("data-msg-" + name); };
  root.hidden = false;
  save.addEventListener("click", function () {
    try {
      var out = collect(window.localStorage);
      if (!Object.keys(out.data).length) return say("empty");
      var a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([JSON.stringify(out, null, 1)], { type: "application/json" }));
      a.download = "islam-museum-progress-" + out.saved + ".json";
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 10000);
      say("saved");
    } catch (e) { say("failed"); }
  });
  load.addEventListener("click", function () { file.click(); });
  file.addEventListener("change", function () {
    var f = file.files && file.files[0];
    file.value = ""; // the same file can be chosen again
    if (!f) return;
    again.hidden = true;
    if (f.size > MAX) return say("bad");
    f.text().then(function (text) {
      var n = apply(window.localStorage, text);
      if (n < 0) return say("bad");
      if (n === 0) return say("empty");
      say("loaded");
      again.hidden = false;
    }).catch(function () { say("failed"); });
  });
  again.addEventListener("click", function () { window.location.reload(); });
})();
