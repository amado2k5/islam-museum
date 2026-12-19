// Landing page: shows a random featured entry in each wing card (the HTML carries the pool's first entry, so no-JS readers
// still get one), and fills "Last updated" from the deploy stamp written by deploy.yml (hidden when the file is missing).
interface Feat { h: string; l: string; s: string }

const poolEl = document.querySelector<HTMLScriptElement>("script[data-feat-pool]");
if (poolEl) {
  const pools: Record<string, Feat[]> = JSON.parse(poolEl.textContent || "{}");
  // The entries shown belong to this history entry. A reader who follows a link and comes Back finds the same ones, so
  // nothing above their place changes height: a different title used to move the page by one to four lines of text
  // when the browser had to rebuild it (19 December 2026). A new visit or a refresh draws again, like the entrance's
  // story (museum-arrival.ts). The state is merged, never replaced: other homepage scripts keep their own fields in it.
  const plain = (value: unknown): value is Record<string, unknown> => value != null && typeof value === "object" && !Array.isArray(value);
  const traversal = (performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined)?.type === "back_forward";
  let kept: Record<string, unknown> = {};
  try { const saved = traversal ? history.state?.museumFeatured : null; if (plain(saved)) kept = saved; } catch { /* history state is optional */ }
  const shown: Record<string, string> = {};
  document.querySelectorAll<HTMLAnchorElement>("a[data-feat]").forEach((a) => {
    const wing = a.dataset.feat ?? "", pool = pools[wing] ?? [];
    if (pool.length < 2) return;
    const x = pool.find((entry) => entry.h === kept[wing]) ?? pool[Math.floor(Math.random() * pool.length)];
    shown[wing] = x.h;
    a.href = x.h;
    a.querySelector(".feat-l bdi")!.textContent = x.l;
    a.querySelector(".feat-s")!.textContent = x.s;
  });
  const save = (always: boolean) => {
    try {
      const state = history.state;
      if (state != null && !plain(state)) return;
      if (!always && plain(state?.museumFeatured)) return;
      history.replaceState({ ...(state ?? {}), museumFeatured: shown }, "");
    } catch { /* The links stay native when history state is unavailable. */ }
  };
  save(true);
  // A fragment link of the homepage makes a new entry with no state of its own; it shows the same page.
  addEventListener("hashchange", () => save(false));
}

const stamp = document.querySelector<HTMLElement>("[data-last-updated]");
if (stamp) {
  fetch("/api/v1/meta/deploy.json").then((r) => (r.ok ? r.json() : null)).then((d: { deployed_at?: string } | null) => {
    const t = d?.deployed_at ? new Date(d.deployed_at) : null;
    if (!t || isNaN(t.getTime())) return;
    const when = new Intl.DateTimeFormat(stamp.dataset.locale, { dateStyle: "long", timeStyle: "short", hourCycle: "h23", timeZone: "UTC" }).format(t);
    const time = document.createElement("time");
    time.dateTime = t.toISOString();
    time.textContent = (stamp.dataset.tpl ?? "{date}").replace("{date}", when);
    stamp.replaceChildren(time);
    stamp.hidden = false;
  }).catch(() => {});
}
