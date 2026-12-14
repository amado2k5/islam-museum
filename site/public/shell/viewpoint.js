// Remembers the last viewpoint on this device only (localStorage; nothing is sent anywhere). Loaded on the landing page and
// the viewpoint pages only. Every storage access is wrapped: the pages work fully without this script or without storage.
(function () {
  var K = "museum.viewpoint";
  function get() { try { return window.localStorage.getItem(K); } catch (e) { return null; } }
  function set(v) { try { window.localStorage.setItem(K, v); } catch (e) { /* storage blocked: nothing to do */ } }
  function clear() { try { window.localStorage.removeItem(K); } catch (e) { /* ignore */ } }
  var cards = document.querySelector("[data-vp-cards]");
  var page = document.querySelector("[data-viewpoint]");
  var keys = ((cards || page || {}).getAttribute ? (cards || page).getAttribute("data-vp-keys") || "" : "").split(",");
  var statusEl = document.querySelector("[data-vp-status]");
  function nameOf(k) {
    var a = document.querySelector('[data-vp="' + k + '"]');
    return a ? a.getAttribute("data-name") : k;
  }
  // The most recent step is a per-tab shortcut, never a claim of completion.
  var resume = document.querySelector("[data-vp-resume]");
  var steps = document.querySelectorAll("[data-vp-step]");
  var stepKey = K + ".step";
  steps.forEach(function (a) {
    a.addEventListener("click", function (event) {
      if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      try { sessionStorage.setItem(stepKey, page.dataset.viewpoint + "/" + a.dataset.vpStep); } catch (e) {}
    });
  });
  function paint() {
    if (resume) {
      resume.hidden = true;
      var saved;
      try { saved = sessionStorage.getItem(stepKey); } catch (e) {}
      steps.forEach(function (a) {
        if (saved !== page.dataset.viewpoint + "/" + a.dataset.vpStep) return;
        resume.href = a.href;
        resume.querySelector("span").textContent = a.textContent;
        resume.hidden = false;
      });
    }
    var cur = get();
    if (keys.indexOf(cur) < 0) cur = null;
    var all = document.querySelectorAll("[data-vp]");
    for (var i = 0; i < all.length; i++) {
      var on = cur && all[i].getAttribute("data-vp") === cur && cards;
      all[i].classList.toggle("is-last", !!on);
      if (on) all[i].setAttribute("aria-current", "true"); else all[i].removeAttribute("aria-current");
    }
    if (statusEl) {
      var txt = statusEl.querySelector("[data-vp-text]");
      if (cur && txt) { txt.textContent = (statusEl.getAttribute("data-tpl") || "{name}").replace("{name}", nameOf(cur)); statusEl.hidden = false; }
      else statusEl.hidden = true;
    }
  }
  if (page) set(page.getAttribute("data-viewpoint"));
  // A remote can move through the visual grid. Tab and Enter keep their native behaviour.
  if (cards) cards.addEventListener("keydown", function (event) {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    var key = event.key;
    if (!/^Arrow(Up|Down|Left|Right)$/.test(key)) return;
    var doors = Array.from(cards.querySelectorAll(".vp"));
    var index = doors.indexOf(event.target);
    if (index < 0) return;
    var cols = getComputedStyle(cards.querySelector(".vps-grid")).gridTemplateColumns.split(" ").length;
    var horizontal = key === "ArrowLeft" || key === "ArrowRight";
    var delta = horizontal ? (key === "ArrowRight" ? 1 : -1) : (key === "ArrowDown" ? cols : -cols);
    if (horizontal && getComputedStyle(cards).direction === "rtl") delta *= -1;
    var next = index + delta;
    if (!doors[next] || (horizontal && Math.floor(index / cols) !== Math.floor(next / cols))) return;
    event.preventDefault();
    doors[next].focus();
  });
  var reset = document.querySelectorAll("[data-vp-reset]");
  for (var j = 0; j < reset.length; j++) reset[j].addEventListener("click", function () { clear(); try { sessionStorage.removeItem(stepKey); } catch (e) {} paint(); });
  window.addEventListener("pageshow", paint);
  window.addEventListener("storage", paint);
  paint();
})();
