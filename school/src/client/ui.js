// Runs in the head before the page paints: picks the menu language, sets the direction of the
// page chrome, applies saved reading settings and the appearance, and starts loading the dictionary.
// Small on purpose. It reads storage but never writes it.
import { pickLocale } from "./locale.js";

const C = __SCHOOL__;
const de = document.documentElement;
de.classList.add("js");

let explicit = "", remembered = "", settings = null, memory = false;
try { explicit = new URLSearchParams(location.search).get("ui") || ""; } catch { /* no query */ }
try {
  const parse = (raw) => { const v = raw ? JSON.parse(raw) : null; return v && v.v === 1 ? v : null; };
  const local = parse(localStorage.getItem("school.v1")), tab = parse(sessionStorage.getItem("school.v1"));
  remembered = (local && local.ui) || "";
  settings = (local && local.keep ? local.set : tab && tab.set) || null;
  memory = !!((local && local.keep) || tab);
} catch { /* storage blocked: the school works without it */ }

const langs = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language];
const pick = pickLocale({ explicit, remembered, languages: langs, supported: C.locales });
de.dataset.ui = pick.locale;
de.dataset.uiDir = C.rtl.includes(pick.locale) ? "rtl" : "ltr";
if (settings) for (const k of ["size", "spacing", "quiet", "lowdata", "motion", "classroom"]) if (settings[k]) de.dataset[k] = settings[k] === true ? "" : String(settings[k]);

// Appearance. A visitor who opens the school on its own gets the saved choice, and otherwise the device's.
//
// A visitor who follows the museum's link arrives with the museum's appearance in the fragment (#theme=):
// the school is another site and cannot read the museum's choice. It is taken only when this page would
// otherwise open in the opposite of it (dark for light, or light for dark); the museum's White is always
// taken. A school that already agrees keeps its own choice. The fragment is then taken out of the address.
//
// Where a memory is chosen, the appearance taken is saved with the other settings (panels.js). Where none
// is, it lasts for the visit without being stored. A school link that is followed hands it to the next
// page: in the tab's name, which that page empties before it paints, or in the fragment for a link opened
// in a new tab (panels.js). Each page also notes it on its own entry in the tab's history, which brings it
// back on a reload or on Back. Nothing is written to storage, sent anywhere or left in an address.
const LOOKS = ["system", "light", "dark", "white"], OWN = ["light", "dark", "white"];
const HANDED = /^look-5c:(light|dark|white)$/; // the same words as HAND in panels.js
const deviceDark = matchMedia("(prefers-color-scheme: dark)").matches;
const isDark = (look) => look === "dark" || (look === "system" && deviceDark);
let theme = OWN.includes(settings?.theme) ? settings.theme : "system";
let visit = "", carried = "";
try {
  const handed = HANDED.exec(window.name), entry = history.state && typeof history.state === "object" ? history.state : null;
  if (handed) window.name = "";
  const noted = entry && OWN.includes(entry.look) ? entry.look : "";
  if (!memory && (handed || noted)) theme = visit = handed ? handed[1] : noted;
  const brought = (/^#theme=([a-z]+)$/.exec(location.hash) || [])[1] || "", arrived = LOOKS.includes(brought);
  if (arrived && (brought === "white" ? theme !== "white" : isDark(brought) !== isDark(theme))) {
    theme = carried = brought;
    if (!memory) visit = brought === "system" ? "" : brought;
  }
  if (arrived || noted !== visit) {
    const next = { ...entry };
    if (visit) next.look = visit; else delete next.look;
    history.replaceState(Object.keys(next).length ? next : null, "", arrived ? location.pathname + location.search : location.href);
  }
} catch { /* a tab or an address that cannot be read or changed: the saved choice stands */ }
de.dataset.themeChoice = theme;
de.dataset.theme = theme === "system" ? (deviceDark ? "dark" : "light") : theme;

// `theme` is the appearance held for the visit ("" when none is); `carried` is the one taken from the
// museum on this page ("" when none was).
const S = (window.__school = { ui: pick.locale, from: pick.from, dict: null, ready: Promise.resolve(), theme: visit, carried });
if (pick.locale !== "en" && C.dicts[pick.locale]) {
  // Interface words stay hidden for a moment so English does not flash before the translation.
  de.setAttribute("data-ui-pending", "");
  S.ready = fetch(C.dicts[pick.locale]).then((r) => (r.ok ? r.json() : null)).then((d) => { S.dict = d; }).catch(() => { S.dict = null; });
  setTimeout(() => de.removeAttribute("data-ui-pending"), 1500);
}
