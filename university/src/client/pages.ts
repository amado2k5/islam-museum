// Behaviour of the programme-level pages: pathways and the plan, the catalogue, the glossary, search,
// the progress dashboard and the review session.
import { state, save, exportData, importData, resetAll } from "./store";
import { cat, t, title, lang, $, $$, esc, paint, pct, coursePct, lessonState, dueCards, grade, toast, type Mastery } from "./model";

// ---- the plan (à la carte) and following a specialization
/** Put the plan's courses in an order that respects prerequisites; report prerequisites the plan leaves out. */
function orderPlan(codes: string[]): { order: string[]; missing: string[] } {
  const inPlan = new Set(codes), missing = new Set<string>(), order: string[] = [], seen = new Set<string>();
  const visit = (c: string): void => { if (seen.has(c)) return; seen.add(c); for (const r of cat.courses[c]?.r || []) { if (inPlan.has(r)) visit(r); else if (coursePct(r) < 0.999) missing.add(r); } order.push(c); };
  for (const c of [...codes].sort((a, b) => (cat.courses[a]?.s || 0) - (cat.courses[b]?.s || 0) || a.localeCompare(b))) if (cat.courses[c]) visit(c);
  return { order, missing: [...missing].sort() };
}
function drawPlan(): void {
  const box = $("[data-plan]"); if (!box) return;
  const { order, missing } = orderPlan(state.plan);
  const list = $("[data-plan-list]", box)!, empty = $("[data-plan-empty]", box)!, miss = $("[data-plan-missing]", box)!, count = $("[data-plan-count]", box)!;
  empty.hidden = order.length > 0;
  const hours = order.reduce((a, c) => a + (cat.courses[c]?.h || 0), 0);
  count.textContent = order.length ? t("js.planCount", { n: order.length, h: hours }) : "";
  list.innerHTML = order.map((c) => { const k = cat.courses[c]; return `<li class="st-${k.st}"><a href="/${lang}/courses/${c}/"><b>${c}</b> ${esc(title(k.t))}</a><span class="bar"><i style="width:${Math.round(coursePct(c) * 100)}%"></i></span><button type="button" data-plan-del="${c}" aria-label="${esc(t("path.remove"))}">×</button></li>`; }).join("");
  miss.hidden = !missing.length;
  miss.innerHTML = missing.length ? `${esc(t("path.planMissing"))} ${missing.map((c) => `<a href="/${lang}/courses/${c}/">${c}</a>`).join(", ")} <button type="button" class="btn btn-s" data-plan-fill>${esc(t("path.planAddMissing"))}</button>` : "";
  for (const b of $$<HTMLButtonElement>("[data-plan-del]", list)) b.addEventListener("click", () => { state.plan = state.plan.filter((x) => x !== b.dataset.planDel); save(); });
  $<HTMLButtonElement>("[data-plan-fill]", miss)?.addEventListener("click", () => { state.plan = [...new Set([...state.plan, ...missing])]; save(); });
  drawPace();
}
function drawPace(): void {
  const pl = $("[data-planner]"); if (!pl) return;
  const pace = state.prefs.pace || 10;
  const inp = $<HTMLInputElement>("[data-pace]", pl)!; inp.value = String(pace);
  $("[data-pace-out]", pl)!.textContent = String(pace);
  const res = $("[data-pace-result]", pl)!;
  res.textContent = res.dataset.tpl!.replace("{h}", String(pace)).replace("{y}", (4800 / pace / 52).toFixed(1)).replace("{w}", String(Math.ceil(80 / pace)));
  const planHours = state.plan.reduce((a, c) => a + (cat.courses[c]?.h || 0), 0);
  const pr = $("[data-plan-result]", pl)!; pr.hidden = !planHours;
  pr.textContent = pr.dataset.tpl!.replace("{n}", String(state.plan.length)).replace("{h}", String(planHours)).replace("{w}", String(Math.ceil(planHours / pace)));
  const bars = $("[data-pace-bars]", pl)!;
  const rows: [string, number][] = [1, 2, 3, 4, 5].map((y) => [`${t("unit.year")} ${y}`, 960] as [string, number]);
  const maxW = 960 / 2;
  bars.innerHTML = rows.map(([label, hrs], i) => { const w = hrs / pace; return `<div class="pb st-${["arabic", "quran", "hadith", "law", "history"][i]}"><span>${esc(label)}</span><span class="bar"><i style="--w:${Math.min(100, (w / maxW) * 100)}%;width:${Math.min(100, (w / maxW) * 100)}%"></i></span><b>${Math.ceil(w)} ${esc(t("unit.weeks"))}</b></div>`; }).join("");
}
export function initPathways(): void {
  const draw = (): void => {
    for (const b of $$<HTMLButtonElement>("[data-follow]")) { const on = state.prefs.track === b.dataset.follow; b.textContent = on ? "✓ " + b.dataset.on : b.dataset.off || ""; b.setAttribute("aria-pressed", String(on)); b.closest(".track")?.classList.toggle("following", on); }
    for (const b of $$<HTMLButtonElement>("[data-plan-toggle]")) { const on = state.plan.includes(b.dataset.planToggle!); b.textContent = on ? "✓ " + b.dataset.on : b.dataset.off || ""; b.setAttribute("aria-pressed", String(on)); }
    drawPlan();
  };
  for (const b of $$<HTMLButtonElement>("[data-follow]")) b.addEventListener("click", () => { if (state.prefs.track === b.dataset.follow) delete state.prefs.track; else state.prefs.track = b.dataset.follow; save(); });
  for (const b of $$<HTMLButtonElement>("[data-plan-toggle]")) b.addEventListener("click", () => { const c = b.dataset.planToggle!; state.plan = state.plan.includes(c) ? state.plan.filter((x) => x !== c) : [...state.plan, c]; save(); });
  for (const b of $$<HTMLButtonElement>("[data-plan-add]")) b.addEventListener("click", () => { state.plan = [...new Set([...state.plan, ...b.dataset.planAdd!.split(",")])]; save(); toast(t("js.planCount", { n: state.plan.length, h: state.plan.reduce((a, c) => a + (cat.courses[c]?.h || 0), 0) })); });
  $<HTMLInputElement>("[data-pace]")?.addEventListener("input", (e) => { state.prefs.pace = Number((e.target as HTMLInputElement).value); save(true); drawPace(); });
  return void (draw(), document.addEventListener("oie:change", draw));
}

// ---- catalogue and glossary filters
export function initCatalogue(): void {
  const box = $("[data-filters]"); if (!box) return;
  const find = $<HTMLInputElement>("[data-find]", box)!;
  const strands = new Set<string>(), kinds = new Set<string>();
  const run = (): void => {
    const q = find.value.trim().toLowerCase();
    for (const c of $$(".cc[data-course]")) { const ok = (!strands.size || strands.has(c.dataset.strand!)) && (!kinds.size || kinds.has(c.dataset.kind!)) && (!q || c.textContent!.toLowerCase().includes(q)); c.classList.toggle("dim", !ok); }
    for (const g of $$(".cat-group")) g.classList.toggle("empty", !$(".cc:not(.dim)", g));
  };
  find.addEventListener("input", run);
  for (const b of $$<HTMLButtonElement>("[data-f-strand], [data-f-kind]", box)) b.addEventListener("click", () => { const set = b.dataset.fStrand ? strands : kinds; const v = b.dataset.fStrand || b.dataset.fKind!; if (set.has(v)) set.delete(v); else set.add(v); b.setAttribute("aria-pressed", String(set.has(v))); run(); });
}
export function initGlossary(): void {
  const f = $<HTMLInputElement>("[data-gloss-find]"); if (!f) return;
  f.addEventListener("input", () => { const q = fold(f.value); for (const r of $$(".gl .gl-row")) r.hidden = !!q && !fold(r.textContent || "").includes(q); for (const s of $$(".gl")) s.hidden = !$(".gl-row:not([hidden])", s); });
}

// ---- search
const fold = (s: string): string => s.toLowerCase().normalize("NFKD").replace(/[̀-ًͯ-ٰٟـ]/g, "").replace(/[آأإٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/[’'`ʿʾ]/g, "");
export async function initSearch(): Promise<void> {
  const box = $("[data-search]"); if (!box) return;
  const q = $<HTMLInputElement>("[data-q]", box)!, out = $("[data-results]", box)!;
  let idx: { k: string; u: string; c: string; h: string; a: string; x: string; w?: number; f?: string; n?: string }[] = [];
  try { idx = await (await fetch("/assets/data/search.json")).json(); } catch { /* no index */ }
  // A course is also found, and shown, by its name in the page's language.
  for (const e of idx) { const n = e.k === "c" ? title(cat.courses[e.c]?.t) : ""; e.n = n && n !== e.h && n !== e.a ? n : ""; e.f = fold(`${e.c} ${e.h} ${e.a} ${e.x} ${e.n}`); }
  const kind: Record<string, string> = { c: t("unit.course"), m: t("unit.module"), l: t("unit.lesson"), t: t("nav.glossary") };
  const rank: Record<string, number> = { c: 0, l: 1, m: 2, t: 3 };
  const run = (): void => {
    const words = fold(q.value).split(/\s+/).filter(Boolean);
    const url = new URL(location.href);
    if (words.length) url.searchParams.set("q", q.value);
    else url.searchParams.delete("q");
    history.replaceState(history.state, "", url);
    if (!words.length) { out.replaceChildren(); return; }
    const hits = idx.filter((e) => words.every((w) => e.f!.includes(w))).sort((a, b) => (fold(b.h).startsWith(words[0]) ? 1 : 0) - (fold(a.h).startsWith(words[0]) ? 1 : 0) || rank[a.k] - rank[b.k]).slice(0, 60);
    out.innerHTML = hits.length ? hits.map((e) => `<li><a href="/${lang}/${e.u}"><span class="r-k">${esc(kind[e.k])}<br>${e.c}</span><span><b>${esc(e.n || e.h)}</b>${e.a ? ` <span class="ar" lang="ar" dir="rtl">${esc(e.a)}</span>` : ""}<small>${esc(e.x)}</small></span></a></li>`).join("") : `<li class="muted">${esc(t("js.noResults"))}</li>`;
  };
  q.addEventListener("input", run);
  const init = new URLSearchParams(location.search).get("q"); if (!q.value && init) q.value = init;
  if (q.value) run();
}

// ---- the dashboard
export function initProgress(): void {
  const dash = $("[data-dash]"); if (!dash) return;
  const ORDER: Mastery[] = ["retained", "demonstrated", "practiced", "learning", "needs_review", "not_started"];
  const draw = (): void => {
    const counts: Record<string, number> = { not_started: 0, learning: 0, practiced: 0, demonstrated: 0, retained: 0, needs_review: 0 };
    for (const s of cat.slots) { const code = s.k === "elective" ? (cat.tracks.find((x) => x.id === state.prefs.track)?.c[(s.ei || 1) - 1] || "") : s.c; const c = cat.courses[code]; if (!c) continue; for (const [id] of c.l) counts[lessonState(`${code}/${id}`)]++; }
    const total = Object.values(counts).reduce((a, b) => a + b, 0) || 1;
    $("[data-statebar]", dash)!.innerHTML = ORDER.map((s) => `<i class="ms-${s}" style="flex:${counts[s]}" title="${esc(t("state." + s))}: ${counts[s]}"></i>`).join("");
    for (const el of $$("[data-statecount]", dash)) el.textContent = `${counts[el.dataset.statecount!]} (${Math.round((counts[el.dataset.statecount!] / total) * 100)}%)`;
    const recent = Object.entries(state.lessons).filter(([, r]) => r.o).sort((a, b) => (b[1].d || b[1].o || "").localeCompare(a[1].d || a[1].o || "")).slice(0, 12);
    if (recent.length) $("[data-recent]", dash)!.innerHTML = recent.map(([k, r]) => `<li data-ms="${lessonState(k)}"><a href="/${lang}/courses/${k}/" data-ms="${lessonState(k)}"><i class="ms"></i><span>${esc(r.t || k)}</span><small>${esc(r.d || r.o || "")}</small></a></li>`).join("");
    const recs: string[] = [];
    for (let y = 1; y <= 5; y++) if (pct("year:" + y) >= 0.999) recs.push(`<div class="rec-card"><b>${esc(t("unit.year"))} ${y}</b><span>100%</span></div>`);
    for (const [code, c] of Object.entries(cat.courses)) if (c.l.length && coursePct(code) >= 0.999) recs.push(`<div class="rec-card st-${c.st}"><i class="sw"></i><b>${code}</b><span>${esc(title(c.t))}</span><small class="muted">${c.h} ${esc(t("unit.h"))}</small></div>`);
    $("[data-records]", dash)!.innerHTML = recs.join("") || `<p class="muted">${esc(t("progress.empty"))}</p>`;
  };
  draw(); document.addEventListener("oie:change", draw);
  $<HTMLButtonElement>("[data-export]", dash)?.addEventListener("click", exportData);
  $<HTMLInputElement>("[data-import]", dash)?.addEventListener("change", async (e) => { const f = (e.target as HTMLInputElement).files?.[0]; if (f) toast((await importData(f)) ? t("js.imported") : t("js.importBad")); });
  $<HTMLButtonElement>("[data-reset]", dash)?.addEventListener("click", () => { if (confirm(t("js.confirmReset"))) resetAll(); });
}

// ---- review session
export async function initReview(): Promise<void> {
  const box = $("[data-review]"); if (!box) return;
  const none = $("[data-review-none]", box)!, card = $("[data-review-card]", box)!, qEl = $("[data-rc-q]", box)!, aEl = $("[data-rc-a]", box)!, from = $("[data-rc-from]", box)!, left = $("[data-review-left]", box)!, show = $<HTMLButtonElement>("[data-rc-show]", box)!, grades = $("[data-rc-grade]", box)!;
  const cache = new Map<string, { q: string; a: string }[]>();
  // A card's text lives in its lesson page; fetch the page once and read the cards from it.
  async function cardsFor(lesson: string): Promise<{ q: string; a: string }[]> {
    if (cache.has(lesson)) return cache.get(lesson)!;
    let list: { q: string; a: string }[] = [];
    try { const html = await (await fetch(`/${lang}/courses/${lesson}/`)).text(); const m = /<div class="cards" data-cards><script type="application\/json">([\s\S]*?)<\/script>/.exec(html); if (m) list = JSON.parse(m[1]); } catch { /* offline and not saved */ }
    cache.set(lesson, list); return list;
  }
  let queue = dueCards(), reviewed = 0, current: string | null = null;
  async function next(): Promise<void> {
    while (queue.length) {
      const k = queue.shift()!; const [lesson, i] = k.split("#"); const c = (await cardsFor(lesson))[+i];
      if (!c) continue;
      current = k; qEl.innerHTML = c.q; aEl.innerHTML = c.a; aEl.hidden = true; grades.hidden = true; show.hidden = false;
      from.textContent = state.lessons[lesson]?.t || lesson; left.textContent = t("review.left", { n: queue.length + 1 });
      none.hidden = true; card.hidden = false; show.focus();
      return;
    }
    current = null; card.hidden = true; none.hidden = false;
    if (reviewed) none.textContent = t("review.done", { n: reviewed });
  }
  show.addEventListener("click", () => { aEl.hidden = false; grades.hidden = false; show.hidden = true; ($("[data-grade='2']", grades) as HTMLElement).focus(); });
  for (const b of $$<HTMLButtonElement>("[data-grade]", grades)) b.addEventListener("click", () => { if (!current) return; const g = Number(b.dataset.grade); grade(current, g); reviewed++; if (g === 0) queue.push(current); void next(); });
  document.addEventListener("keydown", (e) => { if (card.hidden || e.target instanceof HTMLInputElement) return; if (!show.hidden && (e.key === " " || e.key === "Enter")) { e.preventDefault(); show.click(); } else if (show.hidden && ["1", "2", "3", "4"].includes(e.key)) ($(`[data-grade='${+e.key - 1}']`, grades) as HTMLElement)?.click(); });
  await next();
}

export function initHome(): void {
  const y = $("[data-yours]"); if (!y) return;
  const line = $("[data-yours-line]", y)!;
  const draw = (): void => { const started = Object.keys(state.lessons).length > 0; if (started) line.textContent = `${Math.round(pct("programme") * 1000) / 10}% · ${t("nav.progress")}`; paint(); };
  draw();
}
