// Runs in the head before the page paints: picks the menu language, sets the direction of the
// page chrome, applies saved reading settings and starts loading the dictionary. Small on purpose.
// It reads storage but never writes it.
import { pickLocale } from "./locale.js";

const C = __SCHOOL__;
const de = document.documentElement;
de.classList.add("js");

let explicit = "", remembered = "", settings = null;
try { explicit = new URLSearchParams(location.search).get("ui") || ""; } catch { /* no query */ }
try {
  const parse = (raw) => { const v = raw ? JSON.parse(raw) : null; return v && v.v === 1 ? v : null; };
  const local = parse(localStorage.getItem("school.v1")), tab = parse(sessionStorage.getItem("school.v1"));
  remembered = (local && local.ui) || "";
  settings = (local && local.keep ? local.set : tab && tab.set) || null;
} catch { /* storage blocked: the school works without it */ }

const langs = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language];
const pick = pickLocale({ explicit, remembered, languages: langs, supported: C.locales });
de.dataset.ui = pick.locale;
de.dataset.uiDir = C.rtl.includes(pick.locale) ? "rtl" : "ltr";
if (settings) for (const k of ["size", "spacing", "quiet", "lowdata", "motion", "classroom"]) if (settings[k]) de.dataset[k] = settings[k] === true ? "" : String(settings[k]);

const theme = ["light", "dark", "white"].includes(settings?.theme) ? settings.theme : "system";
de.dataset.themeChoice = theme;
de.dataset.theme = theme === "system" ? (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light") : theme;

const S = (window.__school = { ui: pick.locale, from: pick.from, dict: null, ready: Promise.resolve() });
if (pick.locale !== "en" && C.dicts[pick.locale]) {
  // Interface words stay hidden for a moment so English does not flash before the translation.
  de.setAttribute("data-ui-pending", "");
  S.ready = fetch(C.dicts[pick.locale]).then((r) => (r.ok ? r.json() : null)).then((d) => { S.dict = d; }).catch(() => { S.dict = null; });
  setTimeout(() => de.removeAttribute("data-ui-pending"), 1500);
}
