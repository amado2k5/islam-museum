import type { JourneyRecord } from "../lib/museum-journey";

const root = document.querySelector<HTMLElement>("[data-journey]");
if (root && !root.dataset.ready) {
  root.dataset.ready = "true";
  const rooms = root.querySelector<HTMLElement>("[data-journey-rooms]")!;
  const controls = root.querySelector<HTMLElement>("[data-journey-controls]")!;
  const more = root.querySelector<HTMLButtonElement>("[data-journey-more]")!;
  const auto = { checked: true };
  const status = root.querySelector<HTMLElement>("[data-journey-status]")!;
  const copy = JSON.parse(root.querySelector("[data-journey-copy]")!.textContent!) as Record<string, string>;
  const lang = root.dataset.lang!, locale = root.dataset.locale!;
  const number = (value: number) => value.toLocaleString(locale);
  const format = (key: string, n: number) => copy[key].replace("{n}", number(n));
  const mix = (value: number) => { value = Math.imul(value ^ (value >>> 16), 2246822507); value = Math.imul(value ^ (value >>> 13), 3266489909); return (value ^ (value >>> 16)) >>> 0; };
  const seedBytes = new Uint32Array(1);
  if (globalThis.crypto?.getRandomValues) crypto.getRandomValues(seedBytes); else seedBytes[0] = Math.random() * 0xffffffff;
  let seed = seedBytes[0], count = 1, busy = false, printing = false, pointerScroll = false, armed = false;
  let restoring = false, journeyEnded = false;
  const end = root.querySelector<HTMLButtonElement>("[data-journey-end]")!;
  const resources = document.querySelector<HTMLDetailsElement>("#museum-journey-resources");
  let intentEpoch = 0;
  const cache = new Map<number, JourneyRecord[]>();
  const recent = [...rooms.querySelectorAll<HTMLAnchorElement>(".journey-card h4 a[href]")].map(link => link.getAttribute("href")!);
  const explorers = [...document.querySelectorAll<HTMLElement>("#explore .xcard")].map(card => ({ h: card.querySelector<HTMLAnchorElement>("a[href]")?.getAttribute("href") ?? "", l: card.querySelector("h3")?.textContent?.trim() ?? "", s: card.querySelector(".body > p")?.textContent?.trim() ?? "" })).filter(card => card.h.startsWith(`/${lang}/`) && card.l);
  const connection = (navigator as Navigator & { connection?: EventTarget & { saveData?: boolean } }).connection;
  const media = ["(prefers-reduced-motion: reduce)", "(prefers-contrast: more)", "(forced-colors: active)"].map(query => typeof matchMedia === "function" ? matchMedia(query) : null);
  const reduced = () => media.some(query => !query || query.matches) || connection?.saveData || document.documentElement.dataset.motion === "reduce" || document.documentElement.dataset.effects === "reduced" || document.documentElement.dataset.contrast === "high" || document.documentElement.dataset.view === "tv";
  const atFooter = () => location.hash.startsWith("#footer") || location.hash === "#museum-footer";
  let requestController: AbortController | undefined;
  const cancelPending = () => { pointerScroll = false; armed = false; intentEpoch++; requestController?.abort(); };
  const pauseAutomatic = () => { auto.checked = false; cancelPending(); };
  const save = () => {
    if (restoring) return;
    try {
      const state = history.state;
      if (state != null && (typeof state !== "object" || Array.isArray(state))) return;
      const focusedLink = document.activeElement instanceof HTMLAnchorElement && rooms.contains(document.activeElement) ? document.activeElement : null;
      const visible = focusedLink?.closest<HTMLElement>("[data-journey-room]") ?? [...rooms.children].find(room => { const rect = room.getBoundingClientRect(); return rect.top < innerHeight && rect.bottom > 0; });
      const anchor = visible ? { index: (visible as HTMLElement).dataset.journeyRoom, top: (focusedLink ?? visible).getBoundingClientRect().top, href: focusedLink?.getAttribute("href") ?? null } : null;
      history.replaceState({ ...state, museumJourney: { seed, count, automatic: auto.checked, y: scrollY, anchor } }, "");
    } catch { /* Browsing remains usable with unavailable history state. */ }
  };
  const valid = (record: JourneyRecord) => record && typeof record.h === "string" && record.h.startsWith(`/${lang}/`) && record.h.endsWith("/") && !/[\\?#]/.test(record.h) && [record.l, record.s, record.k].every(v => typeof v === "string") && record.l.length <= 2000 && record.s.length <= 2000 && ["ar", "en", "ur", "fr", "es", "tr", "id"].includes(record.lg) && ["ar", "en", "ur", "fr", "es", "tr", "id"].includes(record.sg);
  const loadBucket = async (bucket: number) => {
    if (cache.has(bucket)) { const records = cache.get(bucket)!; cache.delete(bucket); cache.set(bucket, records); return records; }
    const controller = new AbortController(), timeout = setTimeout(() => controller.abort(), 20000);
    requestController = controller;
    try {
      const response = await fetch(`/${lang}/wander/rooms/${bucket}.json`, { signal: controller.signal });
      if (!response.ok) throw new Error("Discovery room unavailable");
      const data = await response.json();
      if (data.version !== 1 || !Array.isArray(data.records)) throw new Error("Invalid room data");
      const records = data.records.filter(valid);
      cache.set(bucket, records);
      while (cache.size > 4) cache.delete(cache.keys().next().value!);
      return records;
    } finally { clearTimeout(timeout); if (requestController === controller) requestController = undefined; }
  };
  const element = <K extends keyof HTMLElementTagNameMap>(tag: K, className: string, text?: string) => {
    const node = document.createElement(tag); node.className = className; if (text != null) node.textContent = text; return node;
  };
  const actionLink = (label: string, href: string) => {
    const link = element("a", "journey-open ui", label), arrow = element("span", "flip", "→");
    link.href = href; arrow.setAttribute("aria-hidden", "true"); link.append(arrow); return link;
  };
  // Measure only our append/next-paint work. This is responsiveness protection,
  // not a processor benchmark, memory estimate or persistent visitor profile.
  const renderSamples: boolean[] = [];
  const measureAppend = (started: number) => {
    const work = performance.now() - started;
    if (restoring || document.hidden) return;
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (document.hidden || restoring) return;
      renderSamples.push(work > 50 || performance.now() - started > 150);
      if (renderSamples.length > 3) renderSamples.shift();
      if (renderSamples.length === 3 && renderSamples.every(Boolean)) { pauseAutomatic(); save(); }
    }));
  };
  const header = document.querySelector<HTMLElement>("header.site");
  let depthFrame = 0;
  const measureDepth = () => {
    depthFrame = 0;
    const available = innerHeight - (header?.offsetHeight ?? 0);
    for (const room of rooms.querySelectorAll<HTMLElement>("[data-journey-room]")) {
      if (innerWidth >= 1101 && innerHeight >= 650 && room.offsetHeight <= available) room.dataset.journeyDepth = "fit";
      else delete room.dataset.journeyDepth;
    }
  };
  const scheduleDepth = () => { if (!depthFrame) depthFrame = requestAnimationFrame(measureDepth); };
  const depthObserver = typeof ResizeObserver === "function" && globalThis.CSS?.supports?.("animation-timeline: view()") ? new ResizeObserver(scheduleDepth) : null;
  const observeRoom = (room: Element) => { if (depthObserver) { depthObserver.observe(room); scheduleDepth(); } };
  for (const room of rooms.children) observeRoom(room);
  if (header) depthObserver?.observe(header);
  addEventListener("resize", scheduleDepth, { passive: true });
  document.fonts?.ready?.then(scheduleDepth);
  document.fonts?.addEventListener?.("loadingdone", scheduleDepth);
  const card = (record: JourneyRecord, lead: boolean) => {
    const li = element("li", "journey-card" + (lead ? " journey-card-lead" : ""));
    li.append(element("p", "journey-kind ui", record.k));
    const heading = element("h4", ""), link = element("a", "", record.l); link.href = record.h; link.lang = record.lg; link.dir = "auto"; heading.append(link);
    const excerpt = element("p", "journey-excerpt", record.s); excerpt.lang = record.sg; excerpt.dir = "auto";
    const open = actionLink(copy.read, record.h);
    li.append(heading, excerpt, open); return li;
  };
  let firstRoomReady: Promise<void> = Promise.resolve();
  const refreshFirstRoom = async () => {
    const epoch = intentEpoch;
    try {
      const pool = await loadBucket(mix(seed) % 512);
      if (epoch !== intentEpoch || printing) return;
      const selected = pool.map((record, i) => ({ record, rank: mix(seed + i) })).sort((a, b) => a.rank - b.rank).slice(0, 3);
      const list = rooms.querySelector("[data-journey-room=\"0\"] .journey-cards");
      if (list && selected.length === 3) { list.replaceChildren(...selected.map(({ record }, i) => card(record, i === 0))); recent.splice(0, recent.length, ...selected.map(({ record }) => record.h)); scheduleDepth(); }
    } catch { /* Keep the complete server-rendered room if the request fails. */ }
  };
  const append = async (manual = false) => {
    if (busy || printing) return false;
    const epoch = intentEpoch, focusBefore = document.activeElement;
    busy = true; more.setAttribute("aria-disabled", "true"); if (manual) status.textContent = copy.loading;
    try {
      await firstRoomReady;
      let selected: JourneyRecord[] = [];
      for (let attempt = 0; attempt < 8 && selected.length < 3; attempt++) {
        const pool = await loadBucket(mix(seed + count * 977 + attempt) % 512);
        if (printing || intentEpoch !== epoch || (!manual && !restoring && !auto.checked)) return false;
        const sorted = pool.map((record, i) => ({ record, rank: mix(seed + count * 65537 + i) })).sort((a, b) => a.rank - b.rank);
        for (const { record } of sorted) {
          if (selected.some(r => r.h === record.h) || recent.includes(record.h)) continue;
          selected.push(record); if (selected.length === 3) break;
        }
      }
      if (!selected.length) throw new Error("Empty discovery room");
      if (printing || intentEpoch !== epoch || (!manual && !restoring && !auto.checked)) return false;
      const renderStarted = performance.now();
      const room = element("section", "journey-room"), heading = element("h3", "journey-room-label ui", format("chapter", count + 1));
      room.dataset.journeyRoom = String(count); heading.id = `journey-room-${count}-title`; room.setAttribute("aria-labelledby", heading.id);
      room.dataset.journeyComposition = ["gallery", "archive", "courtyard"][mix(seed + count * 31) % 3];
      const portal = element("span", "journey-portal"); portal.setAttribute("aria-hidden", "true");
      const list = element("ul", "journey-cards"); list.setAttribute("role", "list");
      selected.forEach((record, i) => { list.append(card(record, i === 0)); recent.push(record.h); });
      while (recent.length > 192) recent.shift();
      const explorer = explorers.map((entry, i) => ({ entry, rank: mix(seed + i * 31) })).sort((a, b) => a.rank - b.rank)[(count - 1) % explorers.length]?.entry;
      if (explorer) {
        const li = element("li", "journey-card journey-card-explorer"), h = element("h4", ""), a = element("a", "", explorer.l); a.href = explorer.h; h.append(a);
        const open = actionLink(copy.explore, explorer.h);
        li.append(element("p", "journey-kind ui", copy.directory), h, element("p", "journey-excerpt", explorer.s), open); list.append(li);
      }
      room.append(portal, heading, list); rooms.append(room); observeRoom(room); count++; if (!restoring) save();
      if (manual && document.activeElement === focusBefore) { heading.tabIndex = -1; heading.focus(); }
      if (manual) status.textContent = format("loaded", selected.length + (explorer ? 1 : 0));
      measureAppend(renderStarted); return true;
    } catch {
      if (printing || intentEpoch !== epoch) return false;
      auto.checked = false; status.textContent = copy.error; return false;
    } finally { busy = false; more.removeAttribute("aria-disabled"); if (intentEpoch !== epoch) status.textContent = ""; }
  };
  auto.checked = true; controls.hidden = false;
  more.addEventListener("click", () => { journeyEnded = false; end.setAttribute("aria-expanded", "false"); if (resources) { resources.open = false; root.before(resources); } pointerScroll = false; void append(true); });
  end.addEventListener("click", () => { journeyEnded = true; pauseAutomatic(); end.setAttribute("aria-expanded", "true"); if (resources) { root.after(resources); resources.open = true; const summary = resources.querySelector("summary"); summary?.focus(); resources.scrollIntoView({ block: "start", behavior: "instant" }); } save(); });
  addEventListener("keydown", cancelPending, { passive: true });
  const preferencesChanged = () => { if (reduced()) { pauseAutomatic(); save(); } scheduleDepth(); };
  new MutationObserver(preferencesChanged).observe(document.documentElement, { attributes: true, attributeFilter: ["data-motion", "data-effects", "data-contrast", "data-view"] });
  for (const query of media) { if (query?.addEventListener) query.addEventListener("change", preferencesChanged); else query?.addListener?.(preferencesChanged); }
  connection?.addEventListener?.("change", preferencesChanged);
  const maybeAppend = () => {
    const box = controls.getBoundingClientRect();
    if (box.top < innerHeight + 240 && box.bottom > 0 && armed && pointerScroll && auto.checked && !restoring && !controls.contains(document.activeElement) && !document.activeElement?.closest("footer,.foot,[role=contentinfo]")) {
      armed = false; void append();
    }
  };
  const pageGesture = (target: EventTarget | null) => {
    if (!(target instanceof Element) || target.closest("header.site, dialog, [role=dialog], [data-page-tools], input, textarea, select, [contenteditable]")) return false;
    for (let parent: Element | null = target; parent && parent !== document.body; parent = parent.parentElement) {
      if (parent.scrollHeight > parent.clientHeight + 1 && /^(auto|scroll)$/.test(getComputedStyle(parent).overflowY)) return false;
    }
    return true;
  };
  const scrollIntent = () => { if (journeyEnded) return; auto.checked = true; pointerScroll = true; armed = true; requestAnimationFrame(maybeAppend); };
  addEventListener("wheel", event => { if (restoring) cancelPending(); if (event.deltaY > 0 && pageGesture(event.target)) scrollIntent(); }, { passive: true });
  addEventListener("pointerdown", () => { if (restoring) cancelPending(); }, { passive: true });
  let touchY = 0;
  addEventListener("touchstart", event => { if (restoring) cancelPending(); touchY = event.touches[0]?.clientY ?? 0; }, { passive: true });
  addEventListener("touchmove", event => { const y = event.touches[0]?.clientY ?? touchY; if (y < touchY && pageGesture(event.target)) scrollIntent(); touchY = y; }, { passive: true });
  // At most one batch per deliberate approach. Never keep filling a stationary viewport.
  if (typeof IntersectionObserver === "function") {
    new IntersectionObserver(entries => {
      if (entries.some(e => e.isIntersecting)) maybeAppend();
    }, { rootMargin: "0px 0px 240px 0px" }).observe(controls);
  } else auto.checked = false;
  const exitToLandmark = () => {
    const id = location.hash.slice(1), target = id && document.getElementById(id);
    if (target && !root.contains(target)) cancelPending();
    if (atFooter()) auto.checked = false;
    save();
  };
  addEventListener("hashchange", exitToLandmark);
  root.addEventListener("click", event => { if ((event.target as Element)?.closest("a[href]")) save(); });
  addEventListener("pagehide", () => { cancelPending(); save(); });
  addEventListener("beforeprint", () => { printing = true; cancelPending(); });
  addEventListener("afterprint", () => { printing = false; status.textContent = ""; });
  const navigation = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
  const saved = history.state?.museumJourney;
  if (atFooter()) auto.checked = false;
  if (navigation?.type === "back_forward" && Number.isInteger(saved?.seed) && Number.isSafeInteger(saved?.count) && saved.count >= 1) {
    seed = saved.seed >>> 0; auto.checked = !atFooter(); restoring = true;
    root.classList.add("journey-restoring");
    firstRoomReady = refreshFirstRoom();
    const restoreEpoch = intentEpoch;
    void (async () => {
      try {
        await firstRoomReady;
        while (count < saved.count && intentEpoch === restoreEpoch) { if (!await append()) break; await new Promise(resolve => requestAnimationFrame(resolve)); }
        await document.fonts?.ready;
        if (document.readyState !== "complete") await new Promise(resolve => addEventListener("load", resolve, { once: true }));
        // Cold Back has no remembered content-visibility sizes. Measure real
        // rooms before enabling skipped rendering, or the anchor can drift.
        for (const room of rooms.querySelectorAll<HTMLElement>("[data-journey-room]")) room.style.containIntrinsicBlockSize = `auto ${room.offsetHeight}px`;
        root.classList.remove("journey-restoring");
        const room = saved.anchor && [...rooms.children].find(room => (room as HTMLElement).dataset.journeyRoom === saved.anchor.index);
        const anchor = room && (saved.anchor.href ? [...room.querySelectorAll<HTMLAnchorElement>("a[href]")].find(link => link.getAttribute("href") === saved.anchor.href) ?? room : room);
        let stable = 0, previous = "";
        for (let attempt = 0; attempt < 20 && intentEpoch === restoreEpoch; attempt++) {
          const y = anchor && Number.isFinite(saved.anchor.top) ? scrollY + anchor.getBoundingClientRect().top - saved.anchor.top : saved.y;
          if (Number.isFinite(y)) window.scrollTo({ top: y, behavior: "instant" });
          await new Promise(resolve => setTimeout(resolve, 75));
          const geometry = [document.documentElement.scrollHeight, anchor?.getBoundingClientRect().top, anchor?.getBoundingClientRect().height].join(":");
          stable = geometry === previous ? stable + 1 : 0; previous = geometry;
          if (stable >= 4) break;
        }
      } finally { root.classList.remove("journey-restoring"); restoring = false; save(); }
    })();
  } else {
    // The first room is far below the fold: ask for its records once the page has loaded (the homepage speed budget).
    firstRoomReady = (document.readyState === "complete" ? Promise.resolve() : new Promise<void>(resolve => addEventListener("load", () => resolve(), { once: true }))).then(refreshFirstRoom);
    save();
  }
}
