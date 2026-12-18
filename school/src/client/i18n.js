// Interface text in the browser. English is built into this script; another menu language is one
// JSON file. A key missing from a translation falls back to English.
const EN = __EN__;
const C = __SCHOOL__;
const S = () => window.__school;

/** The message for `key` in the active menu language. */
export function t(key, args) {
  const dict = S().dict;
  let msg = (dict && dict[key]) ?? EN[key] ?? key;
  if (msg && typeof msg === "object") {
    let form = "other";
    try { form = new Intl.PluralRules(dict && dict[key] ? S().ui : "en").select(Number(args?.n ?? 0)); } catch { /* keep "other" */ }
    msg = msg[form] ?? msg.other;
  }
  return String(msg).replace(/\{([a-z]+)\}/g, (m, k) => (args && k in args ? String(args[k]) : m));
}

const ATTRS = ["aria-label", "placeholder", "title", "data-copied", "data-cancelled", "data-unavailable", "data-manual", "data-saved", "data-enter", "data-exit"];
const argsOf = (el) => { try { return el.dataset.i18nArgs ? JSON.parse(el.dataset.i18nArgs) : undefined; } catch { return undefined; } };

/** Put the active menu language into every marked element under `root`. Safe to call again. */
export function applyUi(root = document) {
  const loc = S().ui, rtl = C.rtl.includes(loc), dir = rtl ? "rtl" : "ltr";
  for (const el of root.querySelectorAll("[data-i18n]")) {
    el.textContent = t(el.dataset.i18n, argsOf(el));
    // Outside the page chrome the surrounding text is English, so each label carries its own language.
    if (!el.closest("[data-chrome]")) { el.lang = loc; el.dir = dir; }
  }
  for (const attr of ATTRS) for (const el of root.querySelectorAll(`[data-i18n-${attr}]`)) el.setAttribute(attr, t(el.getAttribute(`data-i18n-${attr}`), argsOf(el)));
  for (const el of root.querySelectorAll("[data-chrome]")) { el.lang = loc; el.dir = dir; }
  // Return links go to the museum in the same menu language (it publishes the same seven).
  for (const a of root.querySelectorAll("a[data-museum]")) a.href = `https://islam.museum/${loc}/`;
  for (const a of root.querySelectorAll("a[data-ui-choice]")) { if (a.dataset.uiChoice === loc) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); }
  for (const el of root.querySelectorAll("[data-ui-unreviewed]")) el.hidden = loc === "en" || C.reviewed.includes(loc);
  for (const menu of root.querySelectorAll("[data-page-tools]")) menu.dispatchEvent(new Event("page-tools:labels"));
  document.documentElement.removeAttribute("data-ui-pending");
}

/** A span that keeps itself translated: use for text this script adds to the page. */
export function label(key, args, tag = "span") {
  const el = document.createElement(tag);
  el.dataset.i18n = key;
  if (args) el.dataset.i18nArgs = JSON.stringify(args);
  el.textContent = t(key, args);
  const loc = S().ui;
  if (loc !== "en") { el.lang = loc; el.dir = C.rtl.includes(loc) ? "rtl" : "ltr"; }
  return el;
}

/** Change the menu language in place: same page, same step, same answers, same scroll position. */
export async function setUi(loc) {
  if (!C.locales.includes(loc)) return false;
  const s = S();
  if (loc === "en") s.dict = null;
  else if (C.dicts[loc]) {
    try { const r = await fetch(C.dicts[loc]); if (!r.ok) throw new Error(String(r.status)); s.dict = await r.json(); } catch { return false; }
  } else s.dict = null;
  s.ui = loc; s.from = "explicit";
  const de = document.documentElement;
  de.dataset.ui = loc; de.dataset.uiDir = C.rtl.includes(loc) ? "rtl" : "ltr";
  applyUi(document);
  const u = new URL(location.href); u.searchParams.set("ui", loc);
  history.replaceState(history.state, "", u);
  document.dispatchEvent(new CustomEvent("school:ui", { detail: { ui: loc } }));
  return true;
}
