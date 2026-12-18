// The shelf is built in the visitor’s language. Only annotations and camera
// measurements live alongside this viewer, keyed to the source photographs.
import studies from "./inspection.json";
const catalogue = JSON.parse(document.querySelector("#catalogue-data").textContent);
const { t, lang, photos } = catalogue;
const { frames } = studies;
const records = new Map(catalogue.index.map((row) => [row.slug, row]));
const objects = studies.objects.map((study) => {
  const record = records.get(study.slug);
  return {
    ...study,
    arabic: record.arabic,
    accession: record.accession,
    title: lang === "en" ? study.title : record.name,
    summary: lang === "en" ? study.summary : record.summary || study.summary,
    category: lang === "en" ? study.category : catalogue.labels[record.section].title,
  };
});
const imageURL = (name, type = "") => (type ? photos[name].preview : photos[name].original);
const objectURL = (slug) => records.get(slug).href;
// Clip only the displayed photograph. All coordinates use a 900-unit-high camera frame.
function mountWindows() {
  const svgNS = "http://www.w3.org/2000/svg";
  for (const [name, frame] of Object.entries(frames)) {
    const clip = document.createElementNS(svgNS, "clipPath"),
      path = document.createElementNS(svgNS, "path");
    clip.id = "mat-" + name;
    clip.setAttribute("clipPathUnits", "objectBoundingBox");
    path.setAttribute("d", frame.path);
    path.setAttribute("transform", "scale(" + 1 / frame.width + " " + 1 / 900 + ")");
    path.setAttribute("clip-rule", "evenodd");
    clip.append(path);
    document.querySelector("#mats").append(clip);
  }
}

("use strict");
const $ = (s) => document.querySelector(s),
  $$ = (s) => Array.from(document.querySelectorAll(s));
const icons = {
  search: '<circle cx="10.5" cy="10.5" r="7.25"/><path d="m16 16 5.5 5.5"/>',
  book: '<path d="M12 6C9 4 6 3 2 4v15c4-1 7 0 10 2 3-2 6-3 10-2V4c-4-1-7 0-10 2v15"/>',
  save: '<path class="bookmark" d="M5 21V4q0-1.5 1.5-1.5h11Q19 2.5 19 4v17L12 16z"/>',
  expand: '<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>',
  contract: '<path d="M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5"/>',
  flip: '<path d="M9 4H6a2 2 0 0 0-2 2v3m16 0V6a2 2 0 0 0-2-2h-3M4 15v3q0 2 2 2h3m6 0h3q2 0 2-2v-3M12 2v20M1 12q1 3 7 3M23 12q-1 3-7 3"/>',
  plus: '<path d="M4.5 12h15M12 4.5v15"/>',
  minus: '<path d="M4.5 12h15"/>',
  reset: '<path d="M3.7 9a8.4 8.4 0 1 1 .6 7M3.5 3.7V9h5.3"/>',
  aim: '<circle cx="12" cy="12" r="7.8"/><circle cx="12" cy="12" r="2.6"/><path d="M2 12h2.2M12 2v2.2M19.8 12H22M12 19.8V22"/>',
  document: '<path d="M5 3q0-1 1-1h8l5 5v14q0 1-1 1H6q-1 0-1-1zM14 2v6h5M9 12h6M9 16h6"/>',
  next: '<path d="m9 5 7 7-7 7"/>',
  prev: '<path d="m15 5-7 7 7 7"/>',
  close: '<path d="M6 6l12 12M6 18 18 6"/>',
  calendar:
    '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7.5 3v4M16.5 3v4M3 10h18M7 14h1m3.5 0h1m3.5 0h1M7 17h1m3.5 0h1"/>',
  origin: '<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0z"/><circle cx="12" cy="10" r="2.75"/>',
  material: '<path d="m2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5"/>',
  size: '<path d="M2 16 16 2l6 6L8 22zM6 12l2.5 2.5M9 9l1.6 1.6M12 6l2.5 2.5M15 3l1.6 1.6"/>',
  check:
    '<circle cx="12" cy="12" r="10" fill="currentColor" stroke="none"/><path d="m7.8 12 3 3 5.5-6" stroke="white" stroke-width="2"/>',
};
const ico = (name, cls = "") =>
  '<svg aria-hidden="true" class="icon ' + cls + '" viewBox="0 0 24 24">' + icons[name] + "</svg>";
$$("i[data-icon]").forEach((el) => (el.outerHTML = ico(el.dataset.icon)));
mountWindows();
const stage = $("#stage"),
  surface = $("#surface"),
  picture = $("#photo"),
  visual = $("#visual"),
  markerBox = $("#markers"),
  dialog = $("#dialog");
const reduced = () => document.documentElement.dataset.motion === "reduce" ||
  document.documentElement.dataset.effects === "reduced" ||
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
const smallScreen = () => window.matchMedia("(max-width:860px)").matches;
const clipOK = window.CSS?.supports("clip-path", "url(#mat-astrolabe)") && window.SVGClipPathElement;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const wrap = (n, l) => ((n % l) + l) % l;
const announce = (t) => ($("#announcement").textContent = t);
const clipFor = (name) => (clipOK ? "url(#mat-" + name + ")" : "none");
function motion(element, from, to, duration = 280) {
  if (!reduced() && element.animate)
    element.animate([from, to], { duration, easing: "cubic-bezier(.2,.7,.25,1)" });
}
let saved = new Set(),
  local = true;
try {
  saved = new Set(
    JSON.parse(localStorage.getItem("gallery-saved-v1") || "[]").filter((id) =>
      objects.some((o) => o.id === id),
    ),
  );
} catch {
  local = false;
}
let index = 0,
  work = objects[0],
  view = work.id,
  active = -1,
  showPins = true,
  expanded = false,
  seq = 0,
  backFocus = null;
let frame = frames[view],
  points = work.views[view],
  pins = [];
let width = 0,
  height = 0,
  base = 1,
  ox = 0,
  oy = 0,
  cx = 0,
  cy = 0,
  k = 1,
  dx = 0,
  dy = 0,
  animation = 0,
  requestedZoom = 1;
let limit = 8,
  originalFailed = false,
  highRes = false,
  fullRequested = false,
  navigatorOn = true;
let requestOriginal = () => {};
const saveImageData = () => {
  const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  return !!connection?.saveData || /(^|-)2g$/.test(connection?.effectiveType || "");
};
const navMap = $("#map"),
  original = $("#actual"),
  options = $("#zoom-options"),
  amount = $("#amount");
function nativeScale() {
  return frame.originalHeight / (900 * base * (window.devicePixelRatio || 1));
}
function setLevels() {
  const actual = nativeScale();
  original.disabled = highRes ? actual < 1 : fullRequested || originalFailed;
  original.textContent = highRes
    ? actual >= 1
      ? t.actual + " · " + Math.round(actual * 100) + "%"
      : t.fit
    : originalFailed
      ? t.preview
      : fullRequested ? t.loading : t.actual;
  limit = Math.max(8, actual);
}
function setOptions(isOpen) {
  options.hidden = !isOpen;
  amount.setAttribute("aria-expanded", String(isOpen));
}
amount.onclick = () => {
  setLevels();
  setOptions(options.hidden);
};
document.addEventListener("click", (e) => {
  if (!options.hidden && !options.contains(e.target) && e.target !== amount) setOptions(false);
});
document.addEventListener("focusin", (e) => {
  if (!options.hidden && !options.contains(e.target) && e.target !== amount) setOptions(false);
});
function optionDone() {
  setOptions(false);
  amount.focus({ preventScroll: true });
}
$$("[data-scale]").forEach(
  (b) =>
    (b.onclick = () => {
      optionDone();
      if (b.dataset.scale === "1") $("#reset").click();
      else zoom(+b.dataset.scale);
    }),
);
original.onclick = () => {
  optionDone();
  if (highRes) zoom(nativeScale());
  else requestOriginal(true);
};
$("#map-switch").onclick = (e) => {
  navigatorOn = !navigatorOn;
  e.currentTarget.setAttribute("aria-pressed", navigatorOn);
  optionDone();
  draw();
};
function placeMap(x, y, s) {
  navMap.hidden = !navigatorOn || k < 1.65 || active >= 0;
  if (navMap.hidden) return;
  const [a, b, c, d] = frame.bounds;
  const left = clamp((-x / s - a) / (c - a), 0, 1),
    right = clamp(((width - x) / s - a) / (c - a), 0, 1);
  const top = clamp((-y / s - b) / (d - b), 0, 1),
    bottom = clamp(((height - y) / s - b) / (d - b), 0, 1);
  const win = navMap.querySelector("span");
  Object.assign(win.style, {
    left: left * 100 + "%",
    top: top * 100 + "%",
    width: 100 * (right - left) + "%",
    height: 100 * (bottom - top) + "%",
  });
}
navMap.onclick = (e) => {
  const rect = navMap.getBoundingClientRect(),
    [a, b, c, d] = frame.bounds;
  const x = e.detail ? (e.clientX - rect.left) / rect.width : 0.5,
    y = e.detail ? (e.clientY - rect.top) / rect.height : 0.5;
  moveTo(k, base * k * (ox - a - x * (c - a)), base * k * (oy - b - y * (d - b)) + height / 2 - cy);
};
function thumb(o) {
  const f = frames[o.id],
    [l, topEdge, r, b] = f.bounds,
    h = Math.min((84 * 900) / (b - topEdge), (92 * 900) / (r - l));
  return `<span class="mini"><img loading="lazy" alt="" src="${imageURL(o.id, "-small")}" style="height:${h}%;top:${50 - (h * (b + topEdge)) / 1800}%;left:50%;transform:translateX(${(-(r + l) / 2 / f.width) * 100}%);clip-path:${clipFor(o.id)}"></span>`;
}
function tile(o, i, inside = false) {
  return `<button class="tile" data-id="${i}" aria-label="${esc(o.title.replace("\n", " "))}, ${o.date}">${thumb(o)}<span class="tile-text" lang="en"><strong>${esc(o.name)}</strong><small>${o.period} · ${o.date}</small></span>${inside ? ico("next") : ico("check", "chosen")}</button>`;
}
function updateRail() {
  const start = index - (index % 3),
    rail = $("#collection");
  if (rail.dataset.start !== String(start)) {
    const moved = rail.contains(document.activeElement);
    rail.dataset.start = start;
    rail.innerHTML = objects
      .slice(start, start + 3)
      .map((o, i) => tile(o, i + start))
      .join("");
    if (moved) rail.querySelector('[data-id="' + index + '"]').focus({ preventScroll: true });
    motion(rail, { transform: "translateY(4px)" }, { transform: "translateY(0)" });
  }
  $$("#collection .tile").forEach((b) => b.setAttribute("aria-current", String(+b.dataset.id === index)));
}
$("#collection").onclick = (e) => {
  const b = e.target.closest("[data-id]");
  if (b) showObject(+b.dataset.id);
};
function updateSaved() {
  const selected = saved.has(work.id),
    b = $("#bookmark");
  b.setAttribute("aria-pressed", selected);
  b.title = selected ? t.remove : t.save;
  b.setAttribute("aria-label", b.title);
  $("#save-count").textContent = saved.size;
  $("#save-count").hidden = !saved.size;
  $("#saved").setAttribute("aria-label", t.saved + ", " + saved.size);
}
$("#bookmark").onclick = () => {
  const selected = saved.has(work.id);
  if (selected) saved.delete(work.id);
  else saved.add(work.id);
  try {
    localStorage.setItem("gallery-saved-v1", JSON.stringify([...saved]));
  } catch {
    local = false;
  }
  updateSaved();
  announce(selected ? t.remove : local ? t.local : t.session);
};
function renderInfo() {
  $("#category").textContent = work.category;
  $("#inspection-heading").textContent = work.title;
  $("#title").textContent = work.title;
  $("#title").classList.toggle("long", work.title.length > 23 && !work.title.includes("\n"));
  $("#arabic").textContent = work.arabic;
  $("#arabic").hidden = lang === "ar" || !work.arabic;
  $("#description").textContent = work.summary;
  $("#facts").innerHTML = work.facts
    .map(
      (value, i) =>
        `<div><dt>${ico(["calendar", "origin", "material", "size"][i])}${[t.date, t.origin, t.material, t.size][i]}</dt><dd lang="en" dir="auto">${esc(value)}</dd></div>`,
    )
    .join("");
  updateRail();
  document.title = work.title.replace("\n", " ") + " · " + catalogue.title + " · islam.museum";
  updateSaved();
}
function showObject(next, animate = true) {
  if (active >= 0) clearDetail(false);
  index = wrap(next, objects.length);
  work = objects[index];
  renderInfo();
  loadView(work.id, animate);
  if (animate && !restoring) syncURL(false);
  if (animate) {
    motion($("#info"), { opacity: 0.15, transform: "translateY(8px)" }, { opacity: 1, transform: "none" });
    announce(index + 1 + " / " + objects.length + ". " + work.title.replace("\n", " "));
    if (!expanded && stage.getBoundingClientRect().top < 0)
      stage.scrollIntoView({ block: "start", behavior: reduced() ? "instant" : "smooth" });
  }
}
function loadView(id, animate = true) {
  stopAnimation();
  const current = ++seq;
  view = id;
  frame = frames[id];
  highRes = false;
  fullRequested = false;
  originalFailed = false;

  const [a, b, c, d] = frame.bounds;
  navMap.style.aspectRatio = c - a + " / " + (d - b);
  const mapPhoto = navMap.querySelector("img");
  mapPhoto.src = imageURL(id, "-small");
  Object.assign(mapPhoto.style, {
    width: (frame.width / (c - a)) * 100 + "%",
    height: (900 / (d - b)) * 100 + "%",
    left: (-100 * a) / (c - a) + "%",
    top: (-100 * b) / (d - b) + "%",
    clipPath: clipFor(id),
  });
  points = work.views[id];
  active = -1;
  dx = dy = 0;
  k = requestedZoom = 1;
  const flip = $("#flip"),
    back = id === "reverse";
  flip.hidden = work.photography.length < 2;
  flip.title = back ? t.front : t.back;
  flip.setAttribute("aria-label", flip.title);
  flip.querySelector("span").textContent = back ? t.front : t.back;
  const status = $("#fallback");
  status.hidden = true;
  picture.alt = frame.alt;
  picture.style.clipPath = clipFor(id);
  picture.style.width = frame.width + "px";
  picture.style.height = "900px";
  picture.style.visibility = "hidden";
  picture.src = imageURL(id, "-preview");
  function reveal() {
    if (seq !== current || picture.style.visibility === "visible") return;
    picture.style.visibility = "visible";
    status.hidden = true;
    if (animate) motion(visual, { opacity: 0.15 }, { opacity: 1 }, 320);
  }
  picture.onload = reveal;
  picture.onerror = () => {
    if (current !== seq) return;
    if (picture.src !== imageURL(id)) {
      picture.src = imageURL(id);
      return;
    }
    status.hidden = false;
    status.innerHTML =
      t.missing + " · " + external("https://www.metmuseum.org/art/collection/search/" + work.ref, "The Met");
  };
  if (picture.complete && picture.naturalWidth) reveal();
  // Data-saving connections retain the preview until a deliberate zoom or
  // original-size request. Object navigation alone does not fetch the large file.
  requestOriginal = (showActual = false) => {
    if (fullRequested || highRes || originalFailed) return;
    fullRequested = true;
    setLevels();
    const full = new Image();
    full.onload = () => {
      if (seq === current) {
        frame.originalHeight = full.naturalHeight;
        highRes = true;
        setLevels();
        picture.src = full.src;
        reveal();
        if (showActual) zoom(nativeScale());
      }
    };
    full.onerror = () => {
      if (seq === current) {
        originalFailed = true;
        setLevels();
        announce(t.preview);
      }
    };
    full.src = imageURL(id);
  };
  if (!saveImageData()) requestOriginal();
  markerBox.innerHTML = points
    .map(
      (p, i) =>
        `<button class="pin" aria-label="${t.detail} ${i + 1}, ${p.label}" data-label="${p.label}"><span>${i + 1}</span></button>`,
    )
    .join("");
  pins = $$(".pin");
  pins.forEach((button, i) => (button.onclick = () => selectDetail(i, button)));
  measure();
  draw();
}
function measure() {
  width = stage.clientWidth;
  height = stage.clientHeight;
  const [l, topEdge, r, b] = frame.bounds;
  const upper = width < 540 && height >= 410 ? 58 : Math.min(44, height * 0.059);
  const lower = width < 540 || height <= 420 ? 77 : Math.min(110, Math.max(85, height * 0.145));
  const old = base || 1;
  base = Math.min(
    (width - (width < 560 ? 40 : 80)) / (r - l),
    Math.max(112, height - upper - lower) / (b - topEdge),
  );
  if (!clipOK) base = Math.min((height - upper - lower) / 900, (width - 32) / frame.width);
  ox = clipOK ? (l + r) * 0.5 : frame.width * 0.5;
  oy = clipOK ? (topEdge + b) * 0.5 : 450;
  cx = width / 2;
  cy = (height + upper - lower) / 2;
  dx *= base / old;
  dy *= base / old;
  setLevels();
}
function constrain() {
  if (k <= 1.00001) {
    dx = dy = 0;
    return;
  }
  const [l, topEdge, r, b] = frame.bounds;
  const mx = (base * k * (r - l)) / 2,
    my = (base * k * (b - topEdge)) / 2;
  const room = Math.min(1, (k - 1) * 2);
  dx = clamp(dx, -mx * room, mx * room);
  dy = clamp(dy, -my * room, my * room);
}
function draw() {
  constrain();
  const s = k * base,
    x = cx + dx - ox * s,
    y = cy + dy - oy * s;
  picture.style.transform = `translate(${x}px,${y}px) scale(${s})`;
  const [l, topEdge, r, b] = frame.bounds,
    shadow = $("#shadow");
  shadow.style.width = (r - l) * s * 1.2 + "px";
  shadow.style.height = (b - topEdge) * s * 0.072 + "px";
  shadow.style.transform = `translate(${x + (l - 0.1 * (r - l)) * s}px,${y + (b - 0.034 * (b - topEdge)) * s}px)`;
  shadow.style.opacity = clipOK && k < 1.1 ? 1 : 0;
  surface.classList.toggle("zoomed", k > 1.001);
  amount.textContent = Math.round(100 * k) + "%";
  amount.setAttribute("aria-label", t.zoom + ", " + amount.textContent);
  placeMap(x, y, s);
  $("#less").setAttribute("aria-disabled", k <= 1.001);
  $("#more").setAttribute("aria-disabled", k >= limit - 0.001);
  $("#spots").setAttribute("aria-pressed", String(showPins && active < 0));
  markerBox.hidden = !showPins || active >= 0;
  if (!markerBox.hidden)
    pins.forEach((button, i) => {
      const X = x + s * points[i].x,
        Y = y + s * points[i].y;
      button.hidden =
        k > 1.001 &&
        (X < 22 ||
          X > width - 22 ||
          Y < 22 ||
          Y > height - 22 ||
          (Y < 75 && (X < 170 || X > width - 82)) ||
          (Y > height - 82 &&
            Math.abs(X - width / 2) < (view === "astrolabe" || view === "reverse" ? 200 : 133)));
      button.style.transform = `translate(${X}px,${Y}px)`;
    });
}
function stopAnimation() {
  cancelAnimationFrame(animation);
  animation = 0;
  requestedZoom = k;
}
function moveTo(z, a, b, smooth = true) {
  if (z > 1) requestOriginal();
  stopAnimation();
  requestedZoom = z;
  const start = performance.now(),
    before = [k, dx, dy];
  function run(now) {
    const n = smooth && !reduced() ? clamp((now - start) / 385, 0, 1) : 1,
      v = 1 - (1 - n) ** 3;
    k = before[0] + (z - before[0]) * v;
    dx = before[1] + (a - before[1]) * v;
    dy = before[2] + (b - before[2]) * v;
    draw();
    if (n < 1) animation = requestAnimationFrame(run);
    else animation = 0;
  }
  run(start);
}
let zoomNotice;
function zoom(z, X = cx, Y = cy, smooth = true) {
  const target = clamp(z, 1, limit),
    ratio = target / k;
  moveTo(target, (X - cx) * (1 - ratio) + dx * ratio, (Y - cy) * (1 - ratio) + dy * ratio, smooth);
  clearTimeout(zoomNotice);
  zoomNotice = setTimeout(() => announce(Math.round(k * 100) + "%"), 460);
}
function fit(smooth = true) {
  moveTo(1, 0, 0, smooth);
}
function focusPoint(smooth = true) {
  const p = points[active],
    z = p.zoom;
  moveTo(z, (ox - p.x) * base * z, (oy - p.y) * base * z + (height / 2 - cy) - 5, smooth);
}
function resized() {
  if (!stage.clientWidth || (stage.clientWidth === width && stage.clientHeight === height)) return;
  stopAnimation();
  measure();
  if (active >= 0) focusPoint(false);
  else draw();
}
if (window.ResizeObserver) new ResizeObserver(resized).observe(stage);
window.addEventListener("resize", resized);
function noteHTML() {
  const p = points[active],
    quantity = points.length;
  return `<div class="inner">
   <div class="note-top"><button class="return" lang="en">${ico("prev")}${esc(work.name)}</button><button class="circle end" aria-label="${t.close}">${ico("close")}</button></div>
   <span class="eyebrow">${t.detail} ${active + 1} / ${quantity}</span>
   <h2 lang="en" tabindex="-1">${p.label}</h2>
   <p lang="en" class="note-text">${p.text}</p>
   <div class="note-actions">
    <button class="circle earlier" title="${t.earlier}" aria-label="${t.earlier}">${ico("prev")}</button>
    <div class="step-dots">${points.map((q, i) => `<button data-point="${i}" aria-label="${t.detail} ${i + 1}" aria-current="${i === active}"></button>`).join("")}</div>
    <button class="circle later" title="${t.later}" aria-label="${t.later}">${ico("next")}</button>
   </div>
   <div class="detail-list" lang="en">${points.map((q, i) => `<button data-point="${i}" aria-current="${i === active}"><span>${i + 1}</span>${q.label}${ico(i === active ? "aim" : "next")}</button>`).join("")}</div>
  </div>`;
}
function renderNote() {
  const open = active >= 0;
  $("main").classList.toggle("inspecting", open);
  stage.classList.toggle("has-note", open);
  $("#inspection-heading").hidden = !open && !expanded;
  $("#info").hidden = open;
  $("#note").hidden = !open || expanded;
  $("#largeNote").hidden = !open || !expanded;
  $("#note").innerHTML = "";
  $("#largeNote").innerHTML = "";
  if (!open) return;
  const box = expanded ? $("#largeNote") : $("#note");
  box.innerHTML = noteHTML();
  box.scrollTop = 0;
  box.querySelector(".earlier").onclick = () => selectDetail(active - 1, null, ".earlier");
  box.querySelector(".later").onclick = () => selectDetail(active + 1, null, ".later");
  box
    .querySelectorAll("[data-point]")
    .forEach(
      (b) =>
        (b.onclick = () =>
          selectDetail(
            +b.dataset.point,
            null,
            (b.parentNode.className === "step-dots" ? ".step-dots" : ".detail-list") +
              ' [data-point="' +
              b.dataset.point +
              '"]',
          )),
    );
  box.querySelector(".end").onclick = box.querySelector(".return").onclick = () => clearDetail();
  return box;
}
function selectDetail(i, trigger, focus = "h2") {
  if (trigger) backFocus = trigger;
  active = wrap(i, points.length);
  const box = renderNote();
  measure();
  focusPoint();
  box.querySelector(focus).focus({ preventScroll: true });
  motion(box.querySelector(".note-text"), { opacity: 0.25 }, { opacity: 1 });
  if (
    !expanded &&
    (smallScreen() || stage.getBoundingClientRect().top < 0) &&
    Math.abs(stage.getBoundingClientRect().top) > 1
  )
    stage.scrollIntoView({ block: "start", behavior: reduced() ? "instant" : "smooth" });
  announce(points[active].label + ". " + points[active].text);
}
function clearDetail(returnFocus = true) {
  active = -1;
  renderNote();
  measure();
  fit(returnFocus);
  if (returnFocus) {
    const el = backFocus;
    backFocus = null;
    if (el && el.isConnected && !expanded && !smallScreen() && el === $("#explore"))
      el.focus({ preventScroll: true });
    else if (el && pins.includes(el) && showPins) {
      fit(false);
      el.focus({ preventScroll: true });
    } else surface.focus({ preventScroll: true });
    if (!expanded && smallScreen()) stage.scrollIntoView({ block: "start" });
  }
}
function toggleLarge() {
  expanded = !expanded;
  document.body.classList.toggle("expanded", expanded);
  for (const el of [$("header"), $("#about"), $("#rail"), ...$$(".skip")]) el.inert = expanded;
  const b = $("#expand");
  b.innerHTML = ico(expanded ? "contract" : "expand");
  b.title = expanded ? t.exit + " (Esc)" : t.expand + " (F)";
  b.setAttribute("aria-label", expanded ? t.exit : t.expand);
  renderNote();
  stopAnimation();
  measure();
  if (active >= 0) focusPoint(false);
  else draw();
  b.focus({ preventScroll: true });
}
$("#explore").onclick = (e) => selectDetail(0, e.currentTarget);
$("#expand").onclick = toggleLarge;
$("#spots").onclick = () => {
  if (active >= 0) {
    showPins = true;
    clearDetail(false);
  } else showPins = !showPins;
  draw();
};
$("#flip").onclick = () => {
  if (active >= 0) clearDetail(false);
  loadView(view === "astrolabe" ? "reverse" : "astrolabe");
  announce(frame.alt);
};
$("#less").onclick = () => zoom(requestedZoom / 1.5);
$("#more").onclick = () => zoom(requestedZoom * 1.5);
$("#reset").onclick = () => {
  if (active >= 0) clearDetail(false);
  else fit();
  announce(t.fit + ", 100%");
};
$("#prev").onclick = () => showObject(index - 1);
$("#next").onclick = () => showObject(index + 1);

// Pointer coordinates always live in the viewer, including after touch rotation.
const contacts = new Map();
function relative(e) {
  const rect = surface.getBoundingClientRect();
  return { x: e.clientX - rect.left, y: e.clientY - rect.top };
}
function pair() {
  const [a, b] = contacts.values();
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)) };
}
let startPoint,
  dragged = false,
  gesture = false;
function pointerDown(e) {
  if (e.button !== 0 || contacts.size >= 2) return;
  stopAnimation();
  const p = relative(e);
  if (!contacts.size) {
    startPoint = p;
    gesture = dragged = false;
    setOptions(false);
  }
  contacts.set(e.pointerId, p);
  if (contacts.size === 2) gesture = true;
  surface.setPointerCapture?.(e.pointerId);
  if (k > 1) surface.classList.add("moving");
}
function pointerMove(e) {
  if (!contacts.has(e.pointerId)) return;
  const last = contacts.get(e.pointerId),
    p = relative(e);
  if (contacts.size === 2) {
    const a = pair();
    contacts.set(e.pointerId, p);
    const b = pair();
    const z = clamp((k * b.d) / a.d, 1, limit),
      r = z / k;
    dx = b.x - cx - (a.x - cx - dx) * r;
    dy = b.y - cy - (a.y - cy - dy) * r;
    if (z > 1) requestOriginal();
    requestedZoom = k = z;
    draw();
  } else {
    contacts.set(e.pointerId, p);
    if (Math.hypot(p.x - startPoint.x, p.y - startPoint.y) > 5) dragged = true;
    if (dragged && k > 1) {
      dx += p.x - last.x;
      dy += p.y - last.y;
      draw();
    }
  }
}
function pointerEnd(e) {
  if (!contacts.delete(e.pointerId)) return;
  if (contacts.size) return;
  surface.classList.remove("moving");
  if (gesture || e.type !== "pointerup") return;
  const p = relative(e),
    moveX = p.x - startPoint.x;
  if (!dragged && Math.hypot(moveX, p.y - startPoint.y) < 6) zoom(k < 1.01 ? 2.35 : 1, p.x, p.y);
  else if (k <= 1 && Math.abs(moveX) > 70 && Math.abs(moveX) > Math.abs(p.y - startPoint.y) * 1.3)
    showObject(index + (moveX < 0 ? 1 : -1));
}
if (window.PointerEvent) {
  surface.onpointerdown = pointerDown;
  surface.onpointermove = pointerMove;
  surface.onpointerup = surface.onpointercancel = surface.onlostpointercapture = pointerEnd;
} else {
  surface.onclick = (e) => {
    const point = relative(e);
    zoom(k > 1 ? 1 : 2.35, point.x, point.y);
  };
}
surface.addEventListener(
  "wheel",
  (e) => {
    if (
      !e.deltaY ||
      e.metaKey ||
      (!e.ctrlKey &&
        !expanded &&
        k <= 1 &&
        (smallScreen() || document.documentElement.scrollHeight > window.innerHeight + 2))
    )
      return;
    e.preventDefault();
    const p = relative(e);
    zoom(
      k * Math.exp(clamp(-e.deltaY * (e.deltaMode ? 16 : 1) * (e.ctrlKey ? 0.01 : 0.002), -0.43, 0.43)),
      p.x,
      p.y,
      false,
    );
  },
  { passive: false },
);
document.addEventListener("keydown", (e) => {
  if (dialog.hasAttribute("open")) {
    if (e.key === "Escape") {
      e.preventDefault();
      closeModal();
    }
    return;
  }
  if (e.altKey || e.ctrlKey || e.metaKey || inCatalogue ||
      e.target.closest('input, textarea, select, [contenteditable="true"], [data-page-tools]')) return;
  const code = e.key.toLowerCase();
  if (code === "escape") {
    if (!options.hidden) optionDone();
    else if (expanded) toggleLarge();
    else if (active >= 0) clearDetail();
    else fit();
  } else if (code === "f") toggleLarge();
  else if (code === "h") $("#spots").click();
  else if (code === "+" || code === "=") zoom(requestedZoom * 1.5);
  else if (code === "-") zoom(requestedZoom / 1.5);
  else if (code === "0") $("#reset").click();
  else if (code.startsWith("arrow")) {
    const x = code === "arrowleft" ? 1 : code === "arrowright" ? -1 : 0;
    const y = code === "arrowup" ? 1 : code === "arrowdown" ? -1 : 0;
    if (e.shiftKey && x && active >= 0) selectDetail(active - x);
    else if (requestedZoom > 1) {
      stopAnimation();
      dx += x * width * 0.12;
      dy += y * height * 0.12;
      draw();
    } else if (x) showObject(index - x);
    else return;
  } else return;
  e.preventDefault();
});
function external(href, label) {
  return `<a href="${href}" target="_blank" rel="noopener noreferrer">${label}<span class="sr"> ↗</span></a>`;
}
let lastFocus;
function modal(title, content) {
  lastFocus = document.activeElement;
  $("#dialog-body").innerHTML =
    `<span class="eyebrow">${t.gallery}</span><h2 id="dialog-header">${title}</h2>${content}`;
  document.body.classList.add("modal-on");
  if (dialog.showModal) dialog.showModal();
  else {
    dialog.setAttribute("open", "");
    dialog.style.cssText =
      "position:fixed;inset:0;margin:auto;overflow:auto;z-index:20;box-shadow:0 0 0 100vw #061d2ceb";
  }
  dialog.scrollTop = 0;
  $("#dismiss").focus();
}
function closeModal() {
  if (dialog.close) dialog.close();
  else dialog.removeAttribute("open");
  document.body.classList.remove("modal-on");
  lastFocus?.focus({ preventScroll: true });
}
$("#dismiss").onclick = closeModal;
dialog.oncancel = (e) => {
  e.preventDefault();
  closeModal();
};
dialog.onclick = (e) => {
  const r = dialog.getBoundingClientRect();
  if (
    e.target === dialog &&
    (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
  )
    closeModal();
};
$("#help").onclick = () =>
  modal(
    t.guide,
    lang !== "en"
      ? `<p class="modal-text" dir="auto">${t.guideText}</p>`
      : `<div class="modal-text">
 <h3>Browse the collection</h3><p>Open Catalogue to search every record. Choose With close-ups to see just the objects in the gallery. Select Inspect, then return to Catalogue to pick up your search.</p>
 <h3>Find the details</h3>
 <p>Choose a numbered marker to centre the photograph on a detail. Use the next and previous controls to follow the annotations. Hide the markers with Hotspots or press H.</p>
 <h3>Inspect the surface</h3>
 <p>Tap the image to enlarge a spot and tap again to fit. Use the zoom buttons, a mouse wheel or a two-finger pinch for finer control. Drag to move around the enlarged image. At 100% the whole object fits in the viewer.</p>
 <p style="margin-top:10px">Select the zoom percentage for presets. Original pixels maps a pixel in the source image to a screen pixel. While exploring freely at higher magnification, select a spot in the navigator to centre it. You can turn the navigator off in the same menu.</p>
 <h3>Change the view</h3>
 <p>Expand the viewer with the corner icon or F. On the astrolabe, choose View back to see the sighting bar. Open Object record for full photographs and credits.</p>
 <h3>Use the keyboard</h3>
 <p>Tab between controls and press Enter to select. Use + and − to zoom, then the arrow keys to pan. At 100%, Left and Right change objects. Shift with Left or Right changes guided details. Press 0 to reset or Escape to leave a view.</p>
 </div>`,
  );
$("#record").onclick = () =>
  modal(
    t.objectRecord,
    `<div class="record-body" lang="en">
 <h3>${esc(work.official)}</h3><p class="number">The Metropolitan Museum of Art, New York · ${esc(work.accession)}</p>
 <p class="credit">${esc(work.credit)}</p><p>${esc(work.technique)}</p>
 <h3>${t.objectRecord}</h3>
 <div>${external("https://www.metmuseum.org/art/collection/search/" + work.ref, "The Met · " + work.ref)}</div>
 <div>${external(objectURL(work.slug), "islam.museum · " + t.record)}</div>
 ${work.reading ? "<div>" + external(work.reading[1], work.reading[0]) + "</div>" : ""}
 <h3>${t.photo}</h3>
 <p class="credit">The Metropolitan Museum of Art, New York · ${external("https://www.metmuseum.org/hubs/open-access", "Open Access (CC0)")}. The gallery frames each object against a dark background. Open the original photograph to see the complete frame.</p>
 ${work.photography.map(([id, side, photo]) => `<div>${external(imageURL(id), (side === "Back" ? t.back : t.front) + " · " + photo)}</div>`).join("")}
 </div>`,
  );
$("#saved").onclick = () => {
  const tiles = objects.map((o, i) => (saved.has(o.id) ? tile(o, i, true) : "")).join("");
  modal(
    t.saved,
    `<p class="modal-text" dir="auto">${t.savedHint} ${local ? t.local : t.session}</p>${tiles}`,
  );
  $$("#dialog-body .tile").forEach(
    (button) =>
      (button.onclick = () => {
        closeModal();
        inspect(+button.dataset.id);
      }),
  );
};

// The complete shelf stays available. Inspection is one view of a record.
const shelf = $("#library"),
  search = $("#query"),
  family = $("#family"),
  only = $("#only"),
  rows = $("#entries");
const perPage = 24;
const norm = (s) =>
  String(s ?? "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f\u064b-\u065f\u0640]/g, "")
    .toLowerCase()
    .replace(/[أإآ]/g, "ا")
    .replace(/ى/g, "ي");
const bySlug = new Map(objects.map((o, i) => [o.slug, i]));
const cards = catalogue.index
  .map((r) => {
    const inspectIndex = bySlug.get(r.slug),
      o = objects[inspectIndex];
    const section = catalogue.labels[r.section]?.title || r.section;
    return {
      ...r,
      inspectIndex,
      sectionName: section,
      query: norm(
        [
          r.name,
          r.arabic,
          r.accession,
          r.institution,
          r.slug,
          section,
          r.summary,
          o?.name,
          o?.title,
          o?.category,
          o?.period,
          o?.date,
          o?.facts?.join(" "),
        ].join(" "),
      ),
    };
  })
  .sort(
    (a, b) => (a.inspectIndex ?? Infinity) - (b.inspectIndex ?? Infinity) || a.name.localeCompare(b.name),
  );
const esc = (s) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (x) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[x],
  );
let page = 1,
  pageTotal = 1,
  inCatalogue = false,
  restoring = false,
  lastY = 0,
  returnId = null;
const gallery = $("#gallery"),
  galleryTab = $("#galleryMode"),
  catalogueTab = $("#catalogueMode");
galleryTab.querySelector("span").textContent = objects.length;
catalogueTab.querySelector("span").textContent = cards.length;
$("#library-copy").textContent =
  lang === "en"
    ? `Search ${cards.length} records or inspect ${objects.length} objects in high resolution.${cards.some((c) => c.review === "draft") ? " Draft labels refer to the museum records." : ""}`
    : t.desc;
family.add(new Option(t.all, ""));
for (const [key, { title }] of Object.entries(catalogue.labels)) {
  const n = cards.filter((r) => r.section === key).length;
  if (n) family.add(new Option(title + " (" + n + ")", key));
}
function renderCatalogue() {
  const terms = norm(search.value.trim()).split(/\s+/);
  const filtered = cards.filter(
    (r) =>
      (!only.checked || r.inspectIndex !== undefined) &&
      (!family.value || r.section === family.value) &&
      terms.every((t) => r.query.includes(t)),
  );
  pageTotal = Math.max(1, Math.ceil(filtered.length / perPage));
  page = clamp(page, 1, pageTotal);
  const from = (page - 1) * perPage;
  $("#result-count").textContent = filtered.length
    ? `${from + 1}–${Math.min(filtered.length, from + perPage)} / ${filtered.length}`
    : t.empty;
  $("#clear").hidden = !search.value && !family.value && !only.checked;
  $("#page-label").textContent = `${page} / ${pageTotal}`;
  $(".pages").hidden = pageTotal === 1;
  $("#older").disabled = page === 1;
  $("#newer").disabled = page === pageTotal;
  rows.innerHTML = filtered
    .slice(from, from + perPage)
    .map((r) => {
      const o = objects[r.inspectIndex];
      const image = o ? thumb(o) : "";
      const label = `${image}<span class="entry-label"><small>${esc(r.sectionName)}${r.review === "draft" ? " · " + t.draft : ""}</small><strong dir="auto">${esc(r.name)}</strong><span dir="auto">${esc(o && lang === "en" ? o.facts[1] + " · " + o.date : r.institution || r.accession || r.arabic)}</span></span>`;
      const link = `<a href="${esc(r.href || objectURL(r.slug))}" aria-label="${t.record} · ${esc(r.name)}">${t.record}</a>`;
      return `<li class="entry${o ? " ready" : ""}">${label}<span class="entry-actions">${link}${o ? `<button class="inspect" data-id="${r.inspectIndex}" aria-label="${t.inspect} · ${esc(r.name)}">${ico("aim")}${t.inspect}</button>` : ""}</span></li>`;
    })
    .join("");
}
function syncURL(push) {
  const url = new URL(location.href);
  url.searchParams.delete("view");
  url.searchParams.delete("object");
  if (inCatalogue) url.searchParams.set("view", "catalogue");
  else if (work.id !== objects[0].id || returnId != null) url.searchParams.set("object", work.slug);
  try {
    history[push ? "pushState" : "replaceState"]({ gallery: true }, "", url);
  } catch {}
}
function changeView(catalog, focus = true) {
  inCatalogue = catalog;
  gallery.hidden = catalog;
  shelf.hidden = !catalog;
  for (const [b, on] of [
    [catalogueTab, catalog],
    [galleryTab, !catalog],
  ]) {
    if (on) b.setAttribute("aria-current", "page");
    else b.removeAttribute("aria-current");
  }
  $$(".skip")[0].textContent = catalog ? t.search : t.objectRecord;
  $$(".skip")[0].href = catalog ? "#query" : "#about";
  $$(".skip")[1].hidden = catalog;
  if (catalog) {
    announce("");
    document.title = t.catalog + " · " + catalogue.title + " · islam.museum";
    renderCatalogue();
    const button = returnId == null ? null : rows.querySelector('[data-id="' + returnId + '"]');
    if (focus) (button || $("#library-title")).focus({ preventScroll: true });
    window.scrollTo(0, lastY);
  } else {
    document.title = work.title.replace("\n", " ") + " · " + catalogue.title + " · islam.museum";
    resized();
    window.scrollTo(0, 0);
    if (focus) surface.focus({ preventScroll: true });
  }
}
function inspect(i) {
  const was = inCatalogue;
  if (was) {
    lastY = window.scrollY;
    returnId = i;
    changeView(false);
  }
  restoring = true;
  showObject(i);
  restoring = false;
  syncURL(was);
  surface.focus({ preventScroll: true });
}
function restore() {
  const params = new URLSearchParams(location.search),
    selected = bySlug.get(params.get("object"));
  restoring = true;
  if (expanded) toggleLarge();
  if (dialog.open) closeModal();
  if (!inCatalogue || params.get("view") !== "catalogue") {
    changeView(false, false);
    showObject(selected ?? 0, false);
  }
  if (params.get("view") === "catalogue") changeView(true, false);
  restoring = false;
}
function filterChanged() {
  page = 1;
  lastY = 0;
  returnId = null;
  renderCatalogue();
}
search.oninput = family.onchange = only.onchange = filterChanged;
$("#clear").onclick = () => {
  search.value = "";
  family.value = "";
  only.checked = false;
  filterChanged();
  search.focus();
};
function turn(n) {
  page += n;
  lastY = 0;
  returnId = null;
  renderCatalogue();
  $("#library-title").focus({ preventScroll: true });
  window.scrollTo(0, 0);
}
$("#older").onclick = () => turn(-1);
$("#newer").onclick = () => turn(1);
rows.onclick = (e) => {
  const b = e.target.closest("[data-id]");
  if (b) inspect(+b.dataset.id);
};
catalogueTab.onclick = () => {
  if (inCatalogue) {
    search.focus();
    return;
  }
  changeView(true);
  syncURL(true);
};
galleryTab.onclick = () => {
  if (!inCatalogue) return;
  lastY = window.scrollY;
  changeView(false);
  syncURL(true);
};
window.addEventListener("popstate", restore);
restore();
