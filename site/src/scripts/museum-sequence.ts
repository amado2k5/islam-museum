// Native fragment navigation creates its own history entries. Keep the visible
// entrance selections on each entry without intercepting links, scroll or history.
const sequence = document.querySelector(".museum-sequence");
if (sequence) {
  const saveSelections = () => {
    try {
      const state = history.state;
      if (state != null && (typeof state !== "object" || Array.isArray(state))) return;
      const saved = state ?? {};
      const additions: Record<string, unknown> = {};
      const has = (key: string) => Object.prototype.hasOwnProperty.call(saved, key);
      if (!has("museumArrivalSubject")) {
        const value = document.querySelector('[data-arrival-subject][aria-pressed="true"]')?.getAttribute("data-arrival-subject");
        const index = Number(value);
        if (value != null && Number.isInteger(index) && index >= 0) additions.museumArrivalSubject = index;
      }
      if (!has("museumDiscovery")) {
        const story = document.querySelector("[data-discovery-link]")?.getAttribute("href");
        const explorer = document.querySelector("[data-discovery-explorer]")?.getAttribute("href");
        if (story) additions.museumDiscovery = { story, explorer: explorer || undefined };
      }
      if (Object.keys(additions).length) history.replaceState({ ...saved, ...additions }, "");
    } catch { /* Links remain native when history state is unavailable. */ }
  };
  // Existing state wins if this module arrives before the selection owners have
  // restored their DOM. Each owner still updates its own key when readers act.
  saveSelections();
  addEventListener("hashchange", saveSelections);
}
