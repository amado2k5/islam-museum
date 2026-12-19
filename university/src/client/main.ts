// Entry point. Pages read without this file; it adds the learner's record, the interactive exercises,
// the explorer's highlighting and the dashboards.
import { load, state, save, onChange } from "./store";
import { loadCatalog, paint, $, $$, lang, cat, t, toast } from "./model";

import { initNavigation } from "./navigation";
import { arriving } from "./appearance";
import "../../../shared/page-tools/runtime.js";

const page = document.documentElement.dataset.page || "";
initNavigation();

// Keep anchor jumps clear of the sticky header and, on course and lesson pages, the sticky bar under it.
// Its height varies with the language and the viewport, so measure the real elements instead of assuming 60px.
function setScrollOffset(): void {
  const top = document.querySelector<HTMLElement>(".top");
  if (!top) return;
  const secondary = document.querySelector<HTMLElement>(".jump, .st-bar, .ls-bar");
  const set = (): void => {
    const subH = secondary && getComputedStyle(secondary).position === "sticky" ? secondary.getBoundingClientRect().height : 0;
    document.documentElement.style.setProperty("--anchor-offset", `calc(${Math.round(top.getBoundingClientRect().height + subH)}px + 1rem)`);
  };
  set();
  if ("ResizeObserver" in window) {
    const ro = new ResizeObserver(set);
    ro.observe(top);
    if (secondary) ro.observe(secondary);
  }
  addEventListener("resize", set);
  document.fonts?.ready.then(set).catch(() => {});
}
setScrollOffset();

function chrome(): void {
  const THEMES = ["system", "light", "dark", "white", "sepia"];
  const scheme = matchMedia("(prefers-color-scheme: dark)");
  const picker = $<HTMLSelectElement>("[data-theme-select]");
  // The museum's appearance came with the link that was followed here. The first-paint script has shown it
  // and tidied the address; here it becomes the reader's saved choice, by the same rule.
  const brought = arriving(state.prefs.theme, (window as { __oieLook?: unknown }).__oieLook, scheme.matches);
  if (brought) { state.prefs.theme = brought; save(true); }
  const applyTheme = (): void => {
    const choice = THEMES.includes(state.prefs.theme || "") ? state.prefs.theme! : "system";
    document.documentElement.dataset.theme = choice === "system" ? (scheme.matches ? "dark" : "light") : choice;
    if (picker) picker.value = choice;
  };
  picker?.addEventListener("change", () => {
    if (!THEMES.includes(picker.value)) return;
    state.prefs.theme = picker.value; applyTheme(); save(true);
  });
  const systemThemeChanged = (): void => { if (!state.prefs.theme || state.prefs.theme === "system") applyTheme(); };
  if (typeof scheme.addEventListener === "function") scheme.addEventListener("change", systemThemeChanged);
  else scheme.addListener?.(systemThemeChanged);
  applyTheme();
  for (const d of $$<HTMLDetailsElement>("details.menu")) document.addEventListener("click", (e) => { if (!d.contains(e.target as Node)) d.open = false; });
  if (page !== "root" && page !== "notfound" && state.prefs.lang !== lang) { state.prefs.lang = lang; save(true); }
}

async function boot(): Promise<void> {
  await Promise.all([load(), loadCatalog()]);
  chrome();
  onChange(() => { paint(); document.dispatchEvent(new Event("oie:change")); });
  if (page === "lesson") (await import("./lesson")).initLesson();
  if (page === "explore") (await import("./explorer")).initExplorer();
  if (page === "studio") (await import("./studio/ui")).initStudio();
  const P = await import("./pages");
  if (page === "home") P.initHome();
  if (page === "pathways" || page === "course") P.initPathways();
  if (page === "courses") P.initCatalogue();
  if (page === "glossary") P.initGlossary();
  if (page === "search") await P.initSearch();
  if (page === "progress") P.initProgress();
  if (page === "review") await P.initReview();
  if (page === "labs") { const el = $("[data-lab]"); if (el) { try { const labs = await import("./labs/index"); await labs.mount(el.dataset.lab!, el); } catch (e) { el.textContent = String(e); } } }
  paint();
  if (page === "course") {
    const btn = $<HTMLButtonElement>("[data-offline]");
    if (btn && "serviceWorker" in navigator && "caches" in window) {
      btn.hidden = false;
      btn.addEventListener("click", async () => {
        const code = btn.dataset.offline!; const c = cat.courses[code]; if (!c) return;
        btn.disabled = true; btn.textContent = t("js.saving") + "…";
        const urls = [`/${lang}/courses/${code}/`, ...c.l.filter((l) => l[2]).map((l) => `/${lang}/courses/${code}/${l[0]}/`)];
        let saved = 0, quota = false;
        btn.setAttribute("aria-live", "polite");
        try {
          const registration = await navigator.serviceWorker.register("/sw.js");
          if (!registration.active) await navigator.serviceWorker.ready;
          const cache = await caches.open("oie-pages");
          const response = await fetch("/assets/course-files.json", { cache: "no-store" });
          if (!response.ok) throw new Error("Missing course assets");
          const files: string[] = await response.json();
          await cache.addAll(files.map(file => new Request(file, { cache: "no-store" })));
          for (const url of urls) {
            try {
              await cache.add(new Request(url, { cache: "no-store" }));
              if (await cache.match(url)) saved++;
            } catch (error) {
              if (error instanceof DOMException && error.name === "QuotaExceededError") throw error;
            }
            btn.textContent = `${t("js.saving")} ${saved}/${urls.length}`;
          }
        } catch (error) {
          quota = error instanceof DOMException && error.name === "QuotaExceededError";
        } finally {
          const complete = saved === urls.length;
          btn.disabled = complete;
          btn.textContent = complete ? "✓ " + t("js.offlineReady") :
            quota ? t("js.offlineSpace") : t("js.offlineRetry", { n: saved, m: urls.length });
          toast(btn.textContent);
        }
      });
    }
  }
  // The studio's offline copy needs the worker on the local preview host too (localhost is a secure context).
  if ("serviceWorker" in navigator && (location.protocol === "https:" || (page === "studio" && window.isSecureContext))) navigator.serviceWorker.register("/sw.js").catch(() => { /* offline use is optional */ });
}
void boot();
