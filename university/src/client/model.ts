// What the learner's record means: percentages, mastery states, due cards. All derived, nothing stored twice.
import { state, today, addDays, save, type CardRec } from "./store";

/** A name in the interface languages; English is always there. */
export type Names = { en: string } & Record<string, string | undefined>;
export interface Course { k: string; y: number; s: number; st: string; h: number; t: Names; r: string[]; cc: string[]; tr: string | null; ei: number | null; sp: number; l: [string, number, number][] }
export interface Catalog { v: string; courses: Record<string, Course>; slots: { c: string; s: number; y: number; k: string; st: string; ei: number | null }[]; tracks: { id: string; p: string; t: Names; c: string[]; f: string[]; a: string[] }[]; strands: { id: string; t: Names }[] }
export type Mastery = "not_started" | "learning" | "practiced" | "demonstrated" | "retained" | "needs_review";

export let cat: Catalog = { v: "", courses: {}, slots: [], tracks: [], strands: [] };
let T: Record<string, string> = {};
export const lang = document.documentElement.lang || "en";
export const t = (key: string, vars?: Record<string, string | number>): string => { const s = T[key] ?? key; return vars ? s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m)) : s; };
export const title = (o: Names | undefined): string => (o ? o[lang] || o.en : "");
export const $ = <E extends Element = HTMLElement>(sel: string, root: ParentNode = document): E | null => root.querySelector<E>(sel);
export const $$ = <E extends Element = HTMLElement>(sel: string, root: ParentNode = document): E[] => [...root.querySelectorAll<E>(sel)];
export const esc = (s: string): string => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export async function loadCatalog(): Promise<void> {
  try { T = JSON.parse($("#i18n")?.textContent || "{}"); } catch { T = {}; }
  try { cat = await (await fetch("/assets/data/catalog.json")).json(); } catch { /* offline with no copy: pages still read */ }
}

// ---- spaced review: seven boxes, growing gaps
export const GAP = [0, 1, 3, 7, 14, 30, 90];
export function cardsOf(key: string): [string, CardRec][] { const p = key + "#"; return Object.entries(state.cards).filter(([k]) => k.startsWith(p)); }
export function dueCards(): string[] { const now = today(); return Object.entries(state.cards).filter(([, c]) => c.due <= now).sort((a, b) => a[1].due.localeCompare(b[1].due)).map(([k]) => k); }
export function grade(key: string, g: number): void {
  const c = state.cards[key]; if (!c) return;
  c.n++;
  if (g === 0) { c.b = 0; c.l++; c.due = today(); }
  else { c.b = Math.min(6, Math.max(1, c.b + (g === 1 ? 0 : g === 2 ? 1 : 2))); c.due = addDays(today(), GAP[c.b]); }
  save();
}
export function addCards(key: string, n: number): number {
  let added = 0;
  for (let i = 0; i < n; i++) { const k = `${key}#${i}`; if (!state.cards[k]) { state.cards[k] = { b: 1, due: addDays(today(), 1), n: 0, l: 0 }; added++; } }
  return added;
}

// ---- mastery
export function lessonState(key: string): Mastery {
  const r = state.lessons[key];
  if (!r) return "not_started";
  if (!r.d) return "learning";
  const cs = cardsOf(key);
  if (!cs.length) return "practiced";
  const now = today();
  let min = 9;
  for (const [, c] of cs) { if (c.b === 0 && c.n > 0) return "needs_review"; if (c.due < addDays(now, -Math.max(2, GAP[c.b]))) return "needs_review"; min = Math.min(min, c.n ? c.b : 1); }
  return min >= 4 ? "retained" : min >= 2 ? "demonstrated" : "practiced";
}
const DONE = new Set<Mastery>(["practiced", "demonstrated", "retained", "needs_review"]);
export const lessonDone = (key: string): boolean => !!state.lessons[key]?.d;

export function coursePct(code: string): number {
  const c = cat.courses[code]; if (!c || !c.l.length) return 0;
  let done = 0, total = 0;
  for (const [id, min] of c.l) { total += min; if (lessonDone(`${code}/${id}`)) done += min; }
  return total ? done / total : 0;
}
export function courseState(code: string): Mastery {
  const c = cat.courses[code]; if (!c || !c.l.length) return "not_started";
  const ss = c.l.map(([id]) => lessonState(`${code}/${id}`));
  if (ss.every((s) => s === "not_started")) return "not_started";
  if (ss.some((s) => s === "needs_review")) return "needs_review";
  if (!ss.every((s) => DONE.has(s))) return "learning";
  return ss.every((s) => s === "retained") ? "retained" : ss.every((s) => s === "retained" || s === "demonstrated") ? "demonstrated" : "practiced";
}
export function modulePct(code: string, n: number): number {
  const c = cat.courses[code]; if (!c) return 0;
  const ls = c.l.filter(([id]) => +id.slice(0, 2) === n);
  return ls.length ? ls.filter(([id]) => lessonDone(`${code}/${id}`)).length / ls.length : 0;
}
/** The course that fills an elective place, given the specialization the learner follows. */
export function slotCourse(slot: string): string | null {
  const s = cat.slots.find((x) => x.c === slot); const tr = cat.tracks.find((x) => x.id === state.prefs.track);
  return s && s.ei && tr ? tr.c[s.ei - 1] : null;
}
const slotPct = (s: { c: string; k: string }): number => (s.k === "elective" ? ((c) => (c ? coursePct(c) : 0))(slotCourse(s.c)) : coursePct(s.c));
const mean = (xs: number[]): number => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
export function pct(key: string): number {
  const [kind, id] = [key.slice(0, key.indexOf(":")), key.slice(key.indexOf(":") + 1)];
  if (key === "programme") return mean(cat.slots.map(slotPct));
  if (kind === "course") return coursePct(id);
  if (kind === "slot") { const c = slotCourse(id); return c ? coursePct(c) : 0; }
  if (kind === "module") { const [code, n] = id.split("/"); return modulePct(code, +n); }
  if (kind === "year") return mean(cat.slots.filter((s) => s.y === +id).map(slotPct));
  if (kind === "semester") return mean(cat.slots.filter((s) => s.s === +id).map(slotPct));
  if (kind === "strand") return mean(cat.slots.filter((s) => s.st === id).map(slotPct));
  if (kind === "track") { const tr = cat.tracks.find((x) => x.id === id); return tr ? mean([...tr.f, ...tr.a, ...tr.c].map(coursePct)) : 0; }
  return 0;
}
export function streak(): number {
  let n = 0; let d = today();
  if (!state.days[d]) d = addDays(d, -1);
  while (state.days[d]) { n++; d = addDays(d, -1); }
  return n;
}
export const secondsStudied = (): number => Object.values(state.days).reduce((a, b) => a + b, 0);
export const lessonsDone = (): number => Object.values(state.lessons).filter((r) => r.d).length;

/** The next lesson to open: the last one if unfinished, else the first unfinished written lesson in programme order. */
export function resume(): { href: string; label: string; started: boolean } | null {
  const started = Object.keys(state.lessons).length > 0;
  const hrefOf = (key: string) => `/${lang}/courses/${key}/`;
  if (state.last && !lessonDone(state.last) && state.lessons[state.last]) return { href: hrefOf(state.last), label: state.lessons[state.last].t || state.last, started };
  const order = [...new Set([...state.plan, ...(state.last ? [state.last.split("/")[0]] : []), ...cat.slots.map((s) => (s.k === "elective" ? slotCourse(s.c) || "" : s.c)).filter(Boolean)])];
  for (const code of order) { const c = cat.courses[code]; if (!c) continue; for (const [id, , w] of c.l) if (w && !lessonDone(`${code}/${id}`)) return { href: hrefOf(`${code}/${id}`), label: `${code} ${id.replace("-", ".").replace(/\b0/g, "")}`, started }; }
  return null;
}

/** Fill every ring, bar, percentage, state pill and lesson dot on the page from the record. */
export function paint(root: ParentNode = document): void {
  for (const el of $$<SVGCircleElement>("[data-ring]", root)) { const p = Math.round(pct(el.dataset.ring!) * 100); el.setAttribute("stroke-dasharray", `${p} 100`); }
  for (const el of $$("[data-pct]", root)) el.textContent = `${Math.round(pct(el.dataset.pct!) * 100)}%`;
  for (const el of $$("[data-bar]", root)) el.style.width = `${Math.round(pct(el.dataset.bar!) * 100)}%`;
  for (const el of $$("[data-state]", root)) {
    const k = el.dataset.state!; const id = k.slice(k.indexOf(":") + 1);
    const s = k.startsWith("lesson:") ? lessonState(id) : k.startsWith("slot:") ? ((c) => (c ? courseState(c) : "not_started"))(slotCourse(id)) : courseState(id);
    if (s === "not_started") { el.textContent = ""; el.removeAttribute("data-ms"); } else { el.textContent = t("state." + s); el.dataset.ms = s; }
  }
  for (const el of $$("[data-lesson]", root)) el.dataset.ms = lessonState(el.dataset.lesson!);
  for (const el of $$("[data-dot], [data-wv], [data-chip], [data-code]", root)) { const code = el.dataset.dot || el.dataset.wv || el.dataset.chip || el.dataset.code!; const p = coursePct(code); el.classList.toggle("done", p >= 0.999); el.classList.toggle("part", p > 0 && p < 0.999); }
  const due = dueCards().length;
  for (const el of $$("[data-due]", root)) { el.hidden = !due; el.textContent = String(due); }
  for (const el of $$("[data-num]", root)) { const k = el.dataset.num; el.textContent = String(k === "done" ? lessonsDone() : k === "due" ? due : k === "streak" ? streak() : k === "hours" ? Math.round(secondsStudied() / 360) / 10 : 0); }
  const r = resume();
  for (const a of $$<HTMLAnchorElement>("[data-resume]", root)) { if (r) { a.href = r.href; if (r.started) a.firstChild!.textContent = t("js.resumeAt", { t: r.label }) + " "; } }
  // Elective places show the course of the specialization the learner follows.
  for (const el of $$<HTMLAnchorElement>("[data-slot]", root)) { const code = slotCourse(el.dataset.slot!); const c = code ? cat.courses[code] : null; if (c && code) { el.href = `/${lang}/courses/${code}/`; const b = $("b", el); const s = $(".cc-title, span:not(.cc-top):not(.cc-state)", el); if (b) b.textContent = code; if (s) s.textContent = title(c.t); el.dataset.code = code; } }
}

export function toast(msg: string): void {
  const el = document.createElement("div"); el.className = "toast"; el.setAttribute("role", "status"); el.textContent = msg; document.body.append(el);
  setTimeout(() => el.remove(), 2600);
}
