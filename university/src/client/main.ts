// Entry point. Pages read without this file; it adds the learner's record, the interactive exercises,
// the explorer's highlighting and the dashboards.
import { load, state, save, onChange } from "./store";
import { loadCatalog, paint, $, $$, lang } from "./model";

const page = document.documentElement.dataset.page || "";

// Keep anchor jumps clear of the sticky header and, on course and lesson pages, the sticky bar under it.
// Its height varies with the language and the viewport, so measure the real elements instead of assuming 60px.
function setScrollOffset(): void {
  const top = document.querySelector<HTMLElement>(".top");
  if (!top) return;
  const secondary = document.querySelector<HTMLElement>(".jump, .st-bar, .ls-bar");
  const set = (): void => {
    const subH = secondary && getComputedStyle(secondary).position === "sticky" ? secondary.getBoundingClientRect().height : 0;
    document.documentElement.style.scrollPaddingTop = `calc(${Math.round(top.getBoundingClientRect().height + subH)}px + 1rem)`;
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
  const THEMES = ["light", "dark", "sepia"];
  $<HTMLButtonElement>("[data-theme-toggle]")?.addEventListener("click", () => {
    const cur = state.prefs.theme || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    const next = THEMES[(THEMES.indexOf(cur) + 1) % THEMES.length];
    state.prefs.theme = next; document.documentElement.dataset.theme = next; save(true);
  });
  if (!state.prefs.theme && matchMedia("(prefers-color-scheme: dark)").matches) document.documentElement.dataset.theme = "dark";
  const nav = $("#nav"), tog = $<HTMLButtonElement>(".nav-toggle");
  tog?.addEventListener("click", () => { const on = !nav!.classList.contains("open"); nav!.classList.toggle("open", on); tog.setAttribute("aria-expanded", String(on)); });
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
        const cache = await caches.open("oie-pages");
        let n = 0; for (const u of urls) { try { await cache.add(u); n++; } catch { /* skip */ } btn.textContent = `${t("js.saving")} ${n}/${urls.length}`; }
        btn.textContent = "✓ " + t("js.offlineReady"); toast(t("js.offlineReady"));
      });
    }
  }
  // The studio's offline copy needs the worker on the local preview host too (localhost is a secure context).
  if ("serviceWorker" in navigator && (location.protocol === "https:" || (page === "studio" && window.isSecureContext))) navigator.serviceWorker.register("/sw.js").catch(() => { /* offline use is optional */ });
}
void boot();
