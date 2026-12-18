// The entrance samples only the bounded, localized pools already compiled by the
// museum. No model, analytics, remote corpus request, timer, or automatic carousel.
interface Discovery { h: string; l: string; s: string; g: string; lg: string; k: string }
interface Explorer { h: string; l: string; s: string }
const entrance = document.querySelector<HTMLElement>("[data-arrival]");
const raw = entrance?.querySelector("[data-discovery-pool]")?.textContent;
if (entrance && raw) {
  const parsed = JSON.parse(raw) as { discoveries: Discovery[]; explorers: Explorer[] };
  // A record can belong to several wings; a shuffled deck must still contain it once.
  const discoveries = [...new Map(parsed.discoveries.map(story => [story.h, story])).values()];
  const explorers = parsed.explorers;
  const title = entrance.querySelector<HTMLElement>("[data-discovery-title]")!;
  const summary = entrance.querySelector<HTMLElement>("[data-discovery-summary]")!;
  const kind = entrance.querySelector<HTMLElement>("[data-discovery-kind]")!;
  const read = entrance.querySelector<HTMLAnchorElement>("[data-discovery-link]")!;
  const explorer = entrance.querySelector<HTMLAnchorElement>("[data-discovery-explorer]");
  const previous = entrance.querySelector<HTMLButtonElement>("[data-discovery-previous]")!;
  const next = entrance.querySelector<HTMLButtonElement>("[data-discovery-next]")!;
  const status = entrance.querySelector<HTMLElement>("[data-discovery-status]")!;
  const content = entrance.querySelector<HTMLElement>("[data-discovery-content]")!;
  const storageKey = `museum:last-discovery:${document.documentElement.lang}`;
  const history: { story: Discovery; explorer?: Explorer }[] = [];
  let cursor = -1, deck: Discovery[] = [];
  let last = "", lastExplorer = "";
  try { last = sessionStorage.getItem(storageKey) || ""; lastExplorer = sessionStorage.getItem(`${storageKey}:explorer`) || ""; } catch { /* storage is optional */ }
  const shuffle = <T,>(items: T[]) => {
    const result = [...items];
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  };
  const paint = (announce: boolean) => {
    const current = history[cursor], story = current.story;
    const a = title.querySelector("a")!;
    a.href = story.h;
    a.querySelector("bdi")!.textContent = story.l;
    read.href = story.h;
    summary.textContent = story.s;
    kind.textContent = story.k;
    for (const element of [title, summary]) {
      element.lang = element === title ? story.lg : story.g;
      element.dir = ["ar", "ur"].includes(element.lang) ? "rtl" : "ltr";
    }
    if (explorer && current.explorer) {
      explorer.href = current.explorer.h;
      // Keep the decorative arrow and its bidi behavior separate from the label.
      explorer.firstChild!.textContent = current.explorer.l;
    }
    // Keep keyboard focus when the visitor reaches the first discovery. The
    // guarded handler makes this unavailable action inert without blurring it.
    previous.setAttribute("aria-disabled", String(cursor === 0));
    if (announce) status.textContent = `${story.k}: ${story.l}`;
    try { sessionStorage.setItem(storageKey, story.h); sessionStorage.setItem(`${storageKey}:explorer`, current.explorer?.h || ""); } catch { /* private browsing still works */ }
    // A history entry remembers its own selection even when a browser cannot keep
    // the document in its back/forward cache. This adds no URL or history entry.
    try {
      const state = window.history.state;
      if (state == null || (typeof state === "object" && !Array.isArray(state))) window.history.replaceState({ ...state, museumDiscovery: { story: story.h, explorer: current.explorer?.h } }, "");
    } catch { /* sandboxed or storage-restricted contexts retain working links */ }
    const root = document.documentElement;
    if (announce && root.dataset.effects !== "reduced" && root.dataset.motion !== "reduce" && !matchMedia("(prefers-reduced-motion: reduce)").matches && content.animate) {
      content.getAnimations?.().forEach(animation => animation.cancel());
      content.animate([{ opacity: .35, transform: "translateY(4px)" }, { opacity: 1, transform: "translateY(0)" }], { duration: 180, easing: "ease-out" });
    }
  };
  const advance = (announce: boolean) => {
    if (cursor < history.length - 1) { cursor++; paint(announce); return; }
    if (!deck.length) {
      deck = shuffle(discoveries);
      // The first item of a new visit/deck cannot immediately repeat the last.
      if (deck.length > 1 && deck[deck.length - 1].h === last) [deck[0], deck[deck.length - 1]] = [deck[deck.length - 1], deck[0]];
    }
    const story = deck.pop();
    if (!story) return;
    last = story.h;
    const choices = explorers.length > 1 ? explorers.filter(item => item.h !== lastExplorer) : explorers;
    // The explorer is a separate invitation. It stays steady while this button
    // changes the story, and gets a fresh selection on the next homepage visit.
    const currentExplorer = history[cursor]?.explorer || (choices.length ? choices[Math.floor(Math.random() * choices.length)] : undefined);
    lastExplorer = currentExplorer?.h || "";
    history.push({ story, explorer: currentExplorer });
    if (history.length > 100) history.shift();
    cursor = history.length - 1;
    paint(announce);
  };
  if (discoveries.length > 1) {
    entrance.querySelector<HTMLElement>("[data-discovery-controls]")!.hidden = false;
    next.addEventListener("click", () => advance(true));
    previous.addEventListener("click", () => { if (cursor > 0) { cursor--; paint(true); } });
    addEventListener("popstate", event => {
      const saved = event.state?.museumDiscovery;
      const story = saved && discoveries.find(item => item.h === saved.story);
      if (!story) return;
      const existing = history.findIndex(item => item.story.h === story.h && item.explorer?.h === saved.explorer);
      if (existing >= 0) cursor = existing;
      else {
        history.push({ story, explorer: explorers.find(item => item.h === saved.explorer) || explorers[0] });
        if (history.length > 100) history.shift();
        cursor = history.length - 1;
      }
      paint(false);
    });
    const traversal = (performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined)?.type === "back_forward";
    const saved = traversal ? window.history.state?.museumDiscovery : null;
    const restored = saved && discoveries.find(story => story.h === saved.story);
    if (restored) {
      history.push({ story: restored, explorer: explorers.find(item => item.h === saved.explorer) || explorers[0] });
      cursor = 0;
      last = restored.h;
      lastExplorer = history[0].explorer?.h || "";
      paint(false);
    } else {
      // Do not swap a real server-rendered link under a visitor who already
      // focused or pressed it while a delayed module was downloading.
      const desk = entrance.querySelector(".arrival-desk");
      if (desk?.contains(document.activeElement) || desk?.matches(":active")) {
        const initial = discoveries.find(story => story.h === read.getAttribute("href"));
        if (initial) { history.push({ story: initial, explorer: explorers[0] }); cursor = 0; last = initial.h; lastExplorer = explorers[0]?.h || ""; paint(false); }
      } else advance(false);
    }
  }
}
