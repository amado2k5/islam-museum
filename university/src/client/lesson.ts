// The lesson studio: panels, focus mode, text size, section progress, notes, time on task, completion.
import { state, save, today } from "./store";
import { t, $, $$, paint, addCards, toast } from "./model";
import { hydrateExercises, exerciseTally } from "./exercises";

import { revealLink } from "./navigation";

interface LessonData { course: string; id: string; key: string; title: string; module: number; minutes: number; exercises: { id: string; type: string; section: string }[]; cards: number; prev: string | null; next: string | null; courseTitle: string }

export function initLesson(): void {
  const studio = $(".studio[data-studio]");
  const raw = $("#lesson-data")?.textContent;
  if (!studio || !raw) return;
  const L: LessonData = JSON.parse(raw);
  const rec = (state.lessons[L.key] ??= {});
  if (!rec.o) rec.o = today();
  rec.t = `${L.course} ${L.module}.${+L.id.slice(3)} ${L.title}`;
  state.last = L.key;
  save(true);

  // Panels. On a wide screen both are open unless the learner closed them; on a narrow one they open on demand.
  const wide = matchMedia("(min-width: 1281px)");
  const apply = (): void => { studio.classList.toggle("no-left", state.prefs.left === false); studio.classList.toggle("no-right", state.prefs.right === false); };
  apply();
  let citation: HTMLAnchorElement | null = null;
  for (const b of $$<HTMLButtonElement>("[data-toggle]")) b.addEventListener("click", () => {
    const side = b.dataset.toggle as "left" | "right";
    const overlay = side === "right" ? !wide.matches : !matchMedia("(min-width: 901px)").matches;
    const showing = studio.classList.contains("show-" + side);
    studio.classList.remove("show-left", "show-right");
    citation = null;
    if (showing) return;
    if (overlay) { studio.classList.add("show-" + side); return; }
    state.prefs[side] = state.prefs[side] === false; save(true); apply();
  });
  studio.addEventListener("click", e => {
    const el = e.target as Element;
    if (!el.closest("[data-toggle]") && el.closest(".st-main, .lo a")) studio.classList.remove("show-left", "show-right");
  });
  document.addEventListener("keydown", e => {
    if (e.key !== "Escape") return;
    if (citation && (studio.classList.contains("show-right") || $(".st-right")?.contains(document.activeElement))) {
      citation.focus({ preventScroll: true });
    }
    citation = null;
    studio.classList.remove("show-left", "show-right");
  });

  // Focus: the lesson alone, as large as the screen allows.
  const focusBtn = $<HTMLButtonElement>("[data-focus]");
  const setFocus = (on: boolean): void => { document.documentElement.classList.toggle("focus", on); studio.classList.toggle("no-left", on || state.prefs.left === false); studio.classList.toggle("no-right", on || state.prefs.right === false); focusBtn?.setAttribute("aria-pressed", String(on)); };
  focusBtn?.addEventListener("click", async () => {
    const on = !document.documentElement.classList.contains("focus");
    setFocus(on);
    try { if (on && !document.fullscreenElement) await document.documentElement.requestFullscreen(); else if (!on && document.fullscreenElement) await document.exitFullscreen(); } catch { /* full screen is optional */ }
  });
  document.addEventListener("fullscreenchange", () => { if (!document.fullscreenElement) setFocus(false); });

  for (const b of $$<HTMLButtonElement>("[data-size]")) b.addEventListener("click", () => { const cur = state.prefs.size || 19; const next = Math.min(28, Math.max(15, cur + Number(b.dataset.size))); state.prefs.size = next; document.documentElement.style.setProperty("--read-size", next + "px"); save(true); });

  // Tabs of the right panel.
  for (const tab of $$<HTMLButtonElement>(".tabs [data-tab]")) tab.addEventListener("click", () => { for (const x of $$(".tabs [data-tab]")) x.setAttribute("aria-selected", String(x === tab)); for (const p of $$("[data-pane]")) p.hidden = p.dataset.pane !== tab.dataset.tab; });
  const notes = $<HTMLTextAreaElement>("[data-notes]");
  if (notes) { notes.value = state.notes[L.key] || ""; notes.addEventListener("input", () => { if (notes.value.trim()) state.notes[L.key] = notes.value; else delete state.notes[L.key]; save(true); const s = $("[data-notes-saved]"); if (s) s.textContent = t("js.saved"); }); }
  const tf = $<HTMLInputElement>("[data-terms-find]");
  tf?.addEventListener("input", () => { const q = tf.value.toLowerCase(); for (const r of $$(".st-right .gl-row")) r.hidden = !!q && !r.textContent!.toLowerCase().includes(q); });
  // Both lists are rendered in the same order. Resolve by the native fragment so
  // older saved lessons work too. Leave modified clicks and unknown targets native.
  const panel = $(".st-right");
  const sourcesTab = $<HTMLButtonElement>(".tabs [data-tab='sources']");
  const sourceIds = $$("#s-sources .sources > li").map(item => item.id);
  const entries = $$(".st-right [data-pane='sources'] .sources > li");
  for (const link of $$<HTMLAnchorElement>("a.cite")) link.addEventListener("click", event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const entry = entries[sourceIds.indexOf(link.hash.slice(1))];
    if (!panel || !sourcesTab || !entry) return;
    event.preventDefault();
    event.stopPropagation();
    citation = link;
    sourcesTab.click();
    studio.classList.remove("show-left");
    if (!wide.matches || studio.classList.contains("no-right")) studio.classList.add("show-right");
    for (const item of entries) item.classList.toggle("cited", item === entry);
    entry.tabIndex = -1;
    entry.focus({ preventScroll: true });
    // Never let an ancestor scroll into view and pull the lesson away from the citation.
    panel.scrollTop += entry.getBoundingClientRect().top - panel.getBoundingClientRect().top - 16;
  });

  // Which section is on screen, and which have been read.
  const seen = new Set<string>();
  const steps = new Map($$<HTMLAnchorElement>(".step[data-step]").map((a) => [a.dataset.step!, a]));
  const outline = new Map($$<HTMLAnchorElement>(".lo a[data-step]").map((a) => [a.dataset.step!, a]));
  const sections = $$(".ls[data-section]");
  const positionKey = "oie:reading:" + location.pathname;
  // Offer a deliberate return. Never override a deep link, history position or manual scroll.
  try {
    const last = localStorage.getItem(positionKey);
    const link = last && steps.get(last);
    if (link && !location.hash) {
      const resume = document.createElement("a");
      resume.href = link.hash;
      resume.className = "btn";
      resume.textContent = t("js.resumeAt", { t: link.textContent || last });
      $(".lh")?.append(resume);
    }
  } catch { /* storage may be disabled */ }
  let current = "", scheduled = false;
  function updateSection() {
    scheduled = false;
    const edge = ($(".st-bar")?.getBoundingClientRect().bottom || 0) + 32;
    const active = sections.filter(s => s.getBoundingClientRect().top <= edge).pop();
    const key = active?.dataset.section || "";
    if (current === key) return;
    current = key;
    if (key) seen.add(key);
    for (const group of [steps, outline]) for (const [id, link] of group) {
      link.classList.toggle("now", id === key);
      if (id === key) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    }
    for (const [id, link] of steps) link.classList.toggle("seen", seen.has(id));
    const link = steps.get(key);
    if (link) revealLink(link);
  }
  function schedule() {
    if (!scheduled) { scheduled = true; requestAnimationFrame(updateSection); }
  }
  function remember() {
    try { if (current) localStorage.setItem(positionKey, current); } catch { /* optional */ }
  }
  document.addEventListener("scroll", schedule, { passive: true, capture: true });
  window.addEventListener("resize", schedule);
  window.addEventListener("pagehide", remember);
  document.addEventListener("visibilitychange", () => { if (document.hidden) remember(); });
  schedule();

  // Exercises and the count in the bar.
  const ids = L.exercises.map((e) => e.id);
  const count = $("[data-ex-count]");
  const tally = (): void => { const n = exerciseTally(L.key, ids); if (count) count.textContent = t("js.exDone", { n: n.done, m: n.total }); };
  hydrateExercises(L.key, () => { tally(); });
  tally();

  // Completion: the learner decides; the cards then join the review.
  const done = $<HTMLButtonElement>("[data-done]");
  const drawDone = (): void => { if (!done) return; const on = !!rec.d; done.textContent = on ? "✓ " + done.dataset.on : done.dataset.off || ""; done.setAttribute("aria-pressed", String(on)); };
  done?.addEventListener("click", () => {
    if (rec.d) { delete rec.d; save(); drawDone(); paint(); return; }
    rec.d = today();
    const added = addCards(L.key, L.cards);
    save(); drawDone(); paint();
    toast(added ? t("js.addedCards", { n: added }) : t("js.lessonDone"));
  });
  drawDone();

  // Time on task: counted only while the page is visible and the learner is active.
  let last = Date.now(), idle = 0;
  const bump = (): void => { idle = 0; };
  for (const ev of ["scroll", "keydown", "pointerdown", "pointermove"]) addEventListener(ev, bump, { passive: true });
  setInterval(() => {
    const now = Date.now(); const dt = Math.min(30, Math.round((now - last) / 1000)); last = now;
    if (document.visibilityState !== "visible" || ++idle > 12) return; // two minutes without input
    state.days[today()] = (state.days[today()] || 0) + dt; rec.s = (rec.s || 0) + dt; save(true);
  }, 10000);

  // Keyboard: [ and ] for the previous and next lesson.
  document.addEventListener("keydown", (e) => { if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLSelectElement || e.ctrlKey || e.metaKey || e.altKey) return; if (e.key === "]" && L.next) location.href = L.next; if (e.key === "[" && L.prev) location.href = L.prev; });
}
