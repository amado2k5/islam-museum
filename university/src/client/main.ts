// Entry point. Pages read without this file; it adds the learner's record, the interactive exercises,
// the explorer's highlighting and the dashboards.
import { load, state, save, onChange } from "./store";
import { loadCatalog, paint, $, $$, lang } from "./model";

import { initNavigation } from "./navigation";

const page = document.documentElement.dataset.page || "";
initNavigation();

function chrome(): void {
  const THEMES = ["light", "dark", "sepia"];
  $<HTMLButtonElement>("[data-theme-toggle]")?.addEventListener("click", () => {
    const cur = state.prefs.theme || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    const next = THEMES[(THEMES.indexOf(cur) + 1) % THEMES.length];
    state.prefs.theme = next; document.documentElement.dataset.theme = next; save(true);
  });
  if (!state.prefs.theme && matchMedia("(prefers-color-scheme: dark)").matches) document.documentElement.dataset.theme = "dark";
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
        const { cat, t, toast } = await import("./model");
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
