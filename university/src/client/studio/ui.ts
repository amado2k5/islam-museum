// The lesson studio's page: one step at a time, one primary action per state, everything usable by keyboard.
// The page reads without this script (every step is in the HTML); this adds the activities, the record, the
// evidence drawer, the offline copy and the checks. The answers to the check (S5) are not in the page: they are
// fetched only after the learner commits.
import * as E from "./engine";
import { t } from "../model";

type Any = any; // eslint-disable-line @typescript-eslint/no-explicit-any
interface Data { meta: { lesson_id: string; lesson_version: string; activity_version: string; source_packet_hash: string; source_packet_version: string; bank_version: string; form: string; locale_content: string }; lang: string; target: string; title: string; availability: E.Availability; steps: { id: E.Step; minutes: number; title: string }[]; entry: Any; s1: Any; s2: Any; s3: Any; practice: Any[]; s4: string[]; form: Any; keyUrl: string; sources: Any[]; next_step: { label: string; href: string }; packUrl: string; mode?: "lesson" | "form" }

const now = (): string => new Date().toISOString();
const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document): T | null => r.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document): T[] => [...r.querySelectorAll<T>(s)];
function h<K extends keyof HTMLElementTagNameMap>(tag: K, attrs: Record<string, string | boolean | number | null | undefined> = {}, ...kids: (Node | string | null | undefined | false)[]): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) { if (v === null || v === undefined || v === false) continue; if (k === "ui") { e.lang = D.lang; e.dir = uiDir(); continue; } if (k === "class") e.className = String(v); else if (k === "text") e.textContent = String(v); else e.setAttribute(k, v === true ? "" : String(v)); }
  for (const k of kids) if (k !== null && k !== undefined && k !== false) e.append(k);
  return e;
}
const uiDir = (): string => (D.lang === "ar" || D.lang === "ur" ? "rtl" : "ltr");
/** Interface text placed inside the English content keeps its own language and direction (B2.7). */
const U = (text: string): HTMLElement => h("span", { ui: true }, text);
const btn = (label: string, cls = "btn", attrs: Record<string, string> = {}): HTMLButtonElement => h("button", { type: "button", class: cls, ui: true, ...attrs }, label);
const tr = (s: string): HTMLElement => h("i", {}, s); // transliteration
const ar = (s: string): HTMLElement => h("bdi", { lang: "ar", dir: "rtl", class: "ar ls-ar" }, s);

let D: Data;
let kv: E.KV;
let store: E.Store;
let rec: E.LessonRecord;
let test: string | null = null;
let keyCache: Record<string, E.KeyEntry> | null = null;
const msgs = (): HTMLElement => $("[data-msgs]")!;

function say(text: string, kind: "info" | "warn" | "error" | "ok" = "info", id?: string): HTMLElement {
  if (id) $(`[data-msg="${id}"]`)?.remove();
  const p = h("p", { class: `ls-msg ls-msg-${kind}`, "data-msg": id || null }, text);
  msgs().append(p);
  return p;
}

function persist(): void {
  store.records[D.meta.lesson_id] = rec;
  if (!E.saveStore(kv, store)) say(t("studio.msg.saveFailed"), "error", "save");
}
function commit(ev: E.Event): boolean {
  try { rec = E.reduce(rec, ev, now()); persist(); paintBar(); return true; }
  catch (e) { say(String((e as Error).message), "error"); return false; }
}
function attempt(a: Partial<E.Attempt> & { item_id: string; attempt_type: E.AttemptType; activity: string }): E.Attempt {
  const full: E.Attempt = { attempt_id: E.localId("at"), lesson_id: D.meta.lesson_id, lesson_version: D.meta.lesson_version, activity_version: D.meta.activity_version, bank_version: null, form: null, outcome: null, selected_answer_id: null, response: null, score: null, max: null, rubric_version: null, rubric_levels: null, scored_by: null, assistance: rec.flags.script_aid ? ["script_aid"] : [], duration_optional: null, committed_at: now(), source_packet_hash: D.meta.source_packet_hash, ...a };
  store = E.addAttempt({ ...store, records: { ...store.records, [D.meta.lesson_id]: rec } }, full, now());
  rec = store.records[D.meta.lesson_id];
  persist();
  return full;
}

// ---------------------------------------------------------------- navigation
function show(step: E.Step, focus = true): void {
  for (const s of $$("[data-step]")) s.hidden = s.dataset.step !== step;
  for (const a of $$<HTMLAnchorElement>("[data-goto]")) { if (a.dataset.goto === step) a.setAttribute("aria-current", "step"); else a.removeAttribute("aria-current"); a.classList.toggle("seen", rec.visited.includes(a.dataset.goto as E.Step)); }
  // Opening the page on S0 is not starting the lesson: only the learner's own action starts it.
  if (!(step === "S0" && rec.progress === "not_started") && (rec.current_activity !== step || !rec.visited.includes(step))) commit({ type: "goto", step });
  if (history.replaceState) history.replaceState(null, "", location.pathname + location.search + "#" + step);
  if (focus) { const hd = $<HTMLElement>(`#h-${step}`); hd?.focus(); hd?.scrollIntoView({ block: "start" }); }
}
function stepNav(step: E.Step): HTMLElement {
  const i = E.STEPS.indexOf(step);
  const nav = h("nav", { class: "ls-stepnav", "aria-label": t("studio.steps") });
  if (i > 0) { const b = btn(t("studio.back")); b.addEventListener("click", () => show(E.STEPS[i - 1])); nav.append(b); }
  if (i < E.STEPS.length - 1) { const b = btn(t("studio.continue"), "btn btn-primary", { "data-next": "" }); b.addEventListener("click", () => show(E.STEPS[i + 1])); nav.append(b); }
  return nav;
}
function paintBar(): void {
  const p = $("[data-progress]"); if (!p) return;
  p.textContent = `${t("studio.progressLabel")}: ${t("studio.progress." + rec.progress)}`;
  p.dataset.progress = rec.progress;
}

// ---------------------------------------------------------------- feedback helpers
function feedback(ok: boolean, text: string, extra?: string | Node | null): HTMLElement {
  const box = h("div", { class: `ls-fb ${ok ? "ls-fb-ok" : "ls-fb-no"}`, role: "status" }, h("b", { ui: true }, ok ? t("studio.correct") : t("studio.notYet")), " ", text);
  if (extra) box.append(h("p", {}, extra));
  return box;
}
/** A single-answer question. `onCommit` runs only after the learner commits an answer. */
/** Each choice item of the form this page carries, with its answer ids: what an imported draft may name (R6-22). */
const formOptions = (): Record<string, string[]> => Object.fromEntries(((D.form?.items ?? []) as Any[]).filter((it) => it.kind === "choice").map((it) => [it.id, (it.options ?? []).map((o: Any) => o.id)]));
/** What the offline manifest must say for this page (R6-23). */
const packExpect = () => ({ target: D.target, locale_ui: D.lang, lesson_id: D.meta.lesson_id });
/** A manifest from the cache is checked like a fetched one: a stale or foreign copy is not used (R6-28, in part). */
async function cachedManifest(): Promise<Any | null> {
  try { const c = await caches.match(D.packUrl); if (!c) return null; const m = await c.json(); return E.checkManifest(m, packExpect()).length ? null : m; } catch { return null; }
}

function choiceQ(name: string, prompt: string, options: { id: string; text: string }[], seed: string, onCommit: (sel: string, area: HTMLElement) => void): HTMLElement {
  const order = E.seededOrder(options.map((o) => o.id), seed);
  const fs = h("fieldset", { class: "ls-q" }, h("legend", {}, prompt));
  for (const id of order) { const o = options.find((x) => x.id === id)!; fs.append(h("label", { class: "ls-opt" }, h("input", { type: "radio", name, value: o.id }), h("span", {}, o.text))); }
  const area = h("div", { class: "ls-fbarea" });
  const go = btn(t("studio.check"));
  go.addEventListener("click", () => {
    const sel = $<HTMLInputElement>(`input[name="${name}"]:checked`, fs);
    if (!sel) { area.replaceChildren(h("p", { class: "ls-msg ls-msg-warn", role: "status", ui: true }, t("studio.msg.noResponse"))); return; }
    for (const i of $$<HTMLInputElement>("input", fs)) i.disabled = true;
    go.hidden = true;
    onCommit(sel.value, area);
  });
  const wrap = h("div", { class: "ls-qwrap" }, fs, go, area);
  return wrap;
}

// ---------------------------------------------------------------- S0
function initS0(): void {
  const s = $("[data-step=S0]")!;
  const start = $<HTMLButtonElement>("[data-start]", s)!;
  if (rec.entry.choice) { const r = $<HTMLInputElement>(`input[name=entry][value="${rec.entry.choice}"]`, s); if (r) r.checked = true; $<HTMLTextAreaElement>("textarea[name=reason]", s)!.value = rec.entry.reason; }
  if (rec.progress !== "not_started") start.textContent = t("studio.resume");
  start.addEventListener("click", () => {
    const choice = $<HTMLInputElement>("input[name=entry]:checked", s)?.value;
    const reason = $<HTMLTextAreaElement>("textarea[name=reason]", s)!.value;
    if (choice && (choice !== rec.entry.choice || reason !== rec.entry.reason)) { commit({ type: "entry", choice, reason }); attempt({ attempt_type: "entry", activity: "S0", item_id: "entry", selected_answer_id: choice, response: reason || null }); }
    const first = rec.progress === "not_started";
    commit({ type: "start" });
    show(first || rec.current_activity === "S0" ? "S1" : rec.current_activity);
  });
}

// ---------------------------------------------------------------- S1
/**
 * An ordering activity, by buttons only (never drag-only): each row has Move up and Move down, the list is announced
 * after each move, and Check compares the order with the key in the page (practice, not assessment).
 */
function orderQ(o: Any, itemId: string, activity: string, onDone?: (ok: boolean) => void): HTMLElement {
  const wrap = h("div", { class: "ls-order" });
  const cur: string[] = (o.items as Any[]).map((x) => x.id);
  const text = (id: string): string => o.items.find((x: Any) => x.id === id).text;
  const list = h("ol", { class: "ls-order-list" });
  const live = h("p", { class: "sr-only", "aria-live": "polite" });
  const area = h("div", { class: "ls-fbarea" });
  let locked = false;
  const paint = (focusId?: string, dir?: string): void => {
    list.replaceChildren(...cur.map((id, i) => {
      const up = btn(t("studio.moveUp"), "btn ls-mv", { "aria-label": `${t("studio.moveUp")}: ${text(id)}` }) as HTMLButtonElement;
      const down = btn(t("studio.moveDown"), "btn ls-mv", { "aria-label": `${t("studio.moveDown")}: ${text(id)}` }) as HTMLButtonElement;
      up.disabled = locked || i === 0; down.disabled = locked || i === cur.length - 1;
      up.addEventListener("click", () => { [cur[i - 1], cur[i]] = [cur[i], cur[i - 1]]; paint(id, "up"); });
      down.addEventListener("click", () => { [cur[i + 1], cur[i]] = [cur[i], cur[i + 1]]; paint(id, "down"); });
      return h("li", { "data-id": id }, h("span", { class: "ls-order-text" }, text(id)), h("span", { class: "ls-toolrow" }, up, down));
    }));
    if (focusId) {
      const row = $(`li[data-id="${focusId}"]`, list);
      const b = row ? $$<HTMLButtonElement>("button", row).find((x) => !x.disabled && x.textContent === t(dir === "up" ? "studio.moveUp" : "studio.moveDown")) ?? $$<HTMLButtonElement>("button", row).find((x) => !x.disabled) : null;
      b?.focus();
      live.textContent = t("studio.orderNow", { x: cur.map((id, i) => `${i + 1}. ${text(id)}`).join("; ") });
    }
  };
  const check = btn(t("studio.check"));
  check.addEventListener("click", () => {
    const ok = cur.join() === (o.answer as string[]).join();
    attempt({ attempt_type: "practice", activity, item_id: itemId, response: cur.join(","), score: ok ? 1 : 0, max: 1, scored_by: "automatic" });
    locked = true; paint(); check.hidden = true;
    const again = btn(t("studio.tryAgain")); again.addEventListener("click", () => { locked = false; check.hidden = false; area.replaceChildren(); paint(); });
    area.replaceChildren(feedback(ok, o.explain, ok ? null : (o.answer as string[]).map((id, i) => `${i + 1}. ${text(id)}`).join("; ")), ok ? "" : again);
    onDone?.(ok);
  });
  paint();
  wrap.append(list, live, h("p", { class: "ls-toolrow" }, check), area);
  return wrap;
}

function initS1(): void {
  const s = $("[data-step=S1]")!;
  if (D.s1.kind === "explore") {
    const act = $("[data-order]", s);
    if (act && D.s1.order) { $(".ls-order-static", act)?.remove(); act.append(orderQ(D.s1.order, "S1-order", "S1")); }
    s.append(stepNav("S1"));
    return;
  }
  const lay = $("[data-layers]", s)!;
  const root: string[] = D.s1.root || ["s", "l", "m"];
  const words = D.s1.words as { id: string; ar: string; tr: string; pattern: string; kind: string; gloss: string }[];
  const tabs = h("div", { class: "ls-wordbtns", role: "group", "aria-label": t("studio.chooseWord") });
  const view = h("div", { class: "ls-layer", "aria-live": "polite" });
  const draw = (w: (typeof words)[number]): void => {
    let k = 0; const cells: HTMLElement[] = [];
    for (const ch of w.pattern) { if (ch === "C") cells.push(h("span", { class: "ls-cell ls-root" }, root[k++] || "?")); else cells.push(h("span", { class: "ls-cell ls-pat" }, ch)); }
    view.replaceChildren(h("p", { class: "ls-layer-ar" }, ar(w.ar), " ", tr(w.tr)), h("p", { class: "ls-cells", "aria-hidden": "true" }, ...cells),
      h("p", { class: "ls-layer-text", ui: true }, t("studio.layerText", { word: w.tr, pattern: w.pattern, root: root.join("-") })), h("p", {}, h("b", {}, w.kind), ": ", w.gloss));
    for (const b of $$("button", tabs)) b.setAttribute("aria-pressed", String(b.dataset.w === w.id));
  };
  for (const w of words) { const b = btn(w.tr, "btn ls-wbtn", { "data-w": w.id, "aria-pressed": "false" }); b.prepend(ar(w.ar), " "); b.addEventListener("click", () => draw(w)); tabs.append(b); }
  lay.append(tabs, view); draw(words[0]);
  // Three-letter activity: buttons in a row, chosen in order, never drag-only.
  const L = D.s1.letters; const act = $("[data-letters]", s)!;
  const picked: string[] = [];
  const shown = h("p", { class: "ls-picked", "aria-live": "polite", ui: true }, t("studio.picked", { x: "-" }));
  const row = h("div", { class: "ls-letters", role: "group", "aria-label": L.prompt });
  const area = h("div", { class: "ls-fbarea" });
  const refresh = (): void => { shown.textContent = t("studio.picked", { x: picked.join("-") || "-" }); };
  L.choices.forEach((c: string, i: number) => { const b = btn(c, "btn ls-letter", { "data-i": String(i) }); b.addEventListener("click", () => { if (picked.length < 3) { picked.push(c); refresh(); } }); row.append(b); });
  const undo = btn(t("studio.undo")); undo.addEventListener("click", () => { picked.pop(); refresh(); });
  const check = btn(t("studio.check"));
  check.addEventListener("click", () => {
    if (picked.length < 3) { area.replaceChildren(h("p", { class: "ls-msg ls-msg-warn", role: "status", ui: true }, t("studio.msg.pickThree"))); return; }
    const ok = picked.join() === L.answer.join();
    attempt({ attempt_type: "practice", activity: "S1", item_id: "S1-letters", response: picked.join("-"), score: ok ? 1 : 0, max: 1, scored_by: "automatic" });
    const again = btn(t("studio.tryAgain")); again.addEventListener("click", () => { picked.length = 0; refresh(); area.replaceChildren(); });
    area.replaceChildren(feedback(ok, L.explain), ok ? "" : again);
  });
  act.append(row, shown, h("p", { class: "ls-toolrow" }, undo, check), area);
  s.append(stepNav("S1"));
}

// ---------------------------------------------------------------- evidence: panel, drawer, missing sources
const narrow = (): boolean => matchMedia("(max-width: 899px)").matches;
let opener: HTMLElement | null = null;
function openEvidence(id: string | null, from: HTMLElement): void {
  if (id && !D.sources.some((s) => s.id === id)) { say(t("studio.msg.missingSource", { id }), "error", "missing"); return; }
  if (narrow()) {
    const dlg = $<HTMLDialogElement>("[data-drawer]")!; const body = $("[data-drawer-body]", dlg)!;
    body.replaceChildren(...$$(".ls-evidence .ls-src").map((n) => { const c = n.cloneNode(true) as HTMLElement; c.id = "d-" + c.id; return c; }));
    opener = from;
    if (typeof dlg.showModal === "function") dlg.showModal(); else dlg.setAttribute("open", "");
    $<HTMLElement>("[data-drawer-close]", dlg)?.focus();
    if (id) { const c = $<HTMLElement>(`#d-src-${CSS.escape(id)}`, dlg); c?.classList.add("ls-hl"); c?.scrollIntoView({ block: "start" }); }
  } else {
    const aside = $<HTMLElement>("#ls-evidence")!; aside.hidden = false; $("[data-evidence]")?.setAttribute("aria-expanded", "true");
    if (id) { const c = $<HTMLElement>(`#src-${CSS.escape(id)}`, aside); if (c) { $$(".ls-hl", aside).forEach((x) => x.classList.remove("ls-hl")); c.classList.add("ls-hl"); c.tabIndex = -1; c.scrollIntoView({ block: "nearest" }); c.focus({ preventScroll: true }); } }
  }
}
function initDrawer(): void {
  const dlg = $<HTMLDialogElement>("[data-drawer]"); if (!dlg) return;
  const close = (): void => { if (dlg.open) dlg.close(); };
  $("[data-drawer-close]", dlg)?.addEventListener("click", close);
  dlg.addEventListener("close", () => { opener?.focus(); opener = null; });
  // Keep focus inside the drawer while it is open (the native modal does most of this; this covers Tab at the ends).
  dlg.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { e.preventDefault(); close(); return; }
    if (e.key !== "Tab") return;
    const f = $$<HTMLElement>("button, a[href], input, select, textarea, [tabindex]:not([tabindex='-1'])", dlg).filter((x) => !x.hidden);
    if (!f.length) return;
    if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
  });
  const ev = $<HTMLButtonElement>("[data-evidence]")!;
  ev.addEventListener("click", () => {
    if (narrow()) { openEvidence(null, ev); return; }
    const aside = $<HTMLElement>("#ls-evidence")!; aside.hidden = !aside.hidden; ev.setAttribute("aria-expanded", String(!aside.hidden));
  });
}

// ---------------------------------------------------------------- S2
function initS2(): void {
  const s = $("[data-step=S2]")!; const S2 = D.s2;
  const srcId = test === "missing-source" ? "fixture-missing" : S2.source;
  const showBtn = $<HTMLAnchorElement>("[data-show-evidence]", s)!;
  const act = $("[data-s2]", s)!;
  const src = D.sources.find((x) => x.id === srcId);
  showBtn.addEventListener("click", (e) => { e.preventDefault(); openEvidence(srcId, showBtn); if (src) part1.hidden = false; });
  if (!src) {
    // A missing source is shown as a failure, never as an empty citation box, and the activity stops.
    act.append(h("div", { class: "ls-fail", role: "alert", ui: true }, h("b", {}, t("studio.missingTitle")), " ", t("studio.msg.missingSource", { id: srcId })));
    s.append(stepNav("S2")); return;
  }
  const part1 = h("div", { class: "ls-part", hidden: true });
  part1.append(h("h3", { ui: true }, t("studio.s2pick")));
  const fs = h("fieldset", { class: "ls-q" }, h("legend", { ui: true }, t("studio.s2pickLegend")));
  for (const id of S2.entries) { const en = src.entries.find((x: Any) => x.id === id); fs.append(h("label", { class: "ls-opt" }, h("input", { type: "checkbox", value: id }), h("span", {}, en.ar ? ar(en.ar) : "", en.ar ? " " : "", en.form ? tr(en.form) : "", en.form ? " " : "", `(${en.label})`, en.count !== undefined && en.count !== null ? `, ${en.count}` : "", ": ", h("small", {}, en.locator)))); }
  const a1 = h("div", { class: "ls-fbarea" }); const c1 = btn(t("studio.check"));
  const part2 = h("div", { class: "ls-part", hidden: true });
  c1.addEventListener("click", () => {
    const sel = $$<HTMLInputElement>("input:checked", fs).map((i) => i.value).sort();
    if (!sel.length) { a1.replaceChildren(h("p", { class: "ls-msg ls-msg-warn", role: "status", ui: true }, t("studio.msg.noResponse"))); return; }
    const ok = sel.join() === [...S2.correct_entry].sort().join();
    attempt({ attempt_type: "source", activity: "S2", item_id: "S2-entry", response: sel.join(","), score: ok ? 1 : 0, max: 1, scored_by: "automatic" });
    const again = btn(t("studio.tryAgain")); again.addEventListener("click", () => { for (const i of $$<HTMLInputElement>("input", fs)) { i.disabled = false; i.checked = false; } c1.hidden = false; a1.replaceChildren(); });
    for (const i of $$<HTMLInputElement>("input", fs)) i.disabled = true; c1.hidden = true;
    a1.replaceChildren(feedback(ok, S2.explain_entry, S2.explain_scope), ok ? "" : again); part2.hidden = false;
  });
  part1.append(fs, c1, a1);
  // Part 2: label the relation between each claim and the record.
  part2.append(h("h3", { ui: true }, t("studio.s2judge")), h("p", { class: "muted", ui: true }, t("studio.s2judgeLede")));
  const rel = S2.relations as { id: string; label: string; hint: string }[];
  part2.append(h("details", { class: "ls-rels" }, h("summary", { ui: true }, t("studio.relationsKey")), h("dl", {}, ...rel.flatMap((r) => [h("dt", { class: `ls-rel ls-rel-${r.id}` }, r.label), h("dd", {}, r.hint)]))));
  const rows = (S2.judge as Any[]).map((j) => { const sel = h("select", { "aria-label": `${t("studio.relation")}: ${j.claim}` }, h("option", { value: "" }, "…"), ...rel.map((r) => h("option", { value: r.id }, r.label))); const out = h("div", { class: "ls-fbarea" }); part2.append(h("div", { class: "ls-judge" }, h("p", { class: "ls-claim ls-claim-s" }, j.claim), h("label", {}, U(t("studio.relation")), " ", sel), out)); return { j, sel, out }; });
  const c2 = btn(t("studio.check")); const a2 = h("div", { class: "ls-fbarea" });
  c2.addEventListener("click", () => {
    if (rows.some((r) => !r.sel.value)) { a2.replaceChildren(h("p", { class: "ls-msg ls-msg-warn", role: "status", ui: true }, t("studio.msg.answerAll"))); return; }
    let good = 0;
    for (const r of rows) { const ok = r.sel.value === r.j.answer; if (ok) good++; attempt({ attempt_type: "source", activity: "S2", item_id: `S2-${r.j.id}`, selected_answer_id: r.sel.value, score: ok ? 1 : 0, max: 1, scored_by: "automatic" }); r.out.replaceChildren(feedback(ok, r.j.why, ok ? null : U(t("studio.relationWas", { r: rel.find((x) => x.id === r.j.answer)!.label })))); r.sel.disabled = true; }
    c2.hidden = true; a2.replaceChildren(h("p", { role: "status", ui: true }, t("studio.scoreLine", { n: good, of: rows.length })));
  });
  part2.append(c2, a2);
  act.append(part1, part2);
  s.append(stepNav("S2"));
}

// ---------------------------------------------------------------- S3
function initS3(): void {
  const s = $("[data-step=S3]")!; const C = D.s3.choose;
  const after = $$("[data-after]", s); after.forEach((x) => (x.hidden = true));
  $("[data-s3choose]", s)!.append(choiceQ("s3", C.prompt, C.options, rec.lesson_id + "S3", (sel, area) => {
    const o = C.options.find((x: Any) => x.id === sel); const ok = !!o.correct;
    attempt({ attempt_type: "practice", activity: "S3", item_id: "S3-choose", selected_answer_id: sel, score: ok ? 1 : 0, max: 1, scored_by: "automatic" });
    area.replaceChildren(feedback(ok, o.why, ok ? null : C.options.find((x: Any) => x.correct).why));
    after.forEach((x) => (x.hidden = false));
  }));
  s.append(stepNav("S3"));
}

// ---------------------------------------------------------------- S4 practice
function practiceDone(id: string): void { commit({ type: "practice_done", activity: id, required: D.s4 }); }
function remedyBlock(p: Any): HTMLElement {
  const box = h("div", { class: "ls-remedy" });
  box.append(choiceQ(`rem-${p.id}-${Date.now()}`, p.remedy.prompt, p.remedy.options, p.id + "rem" + Date.now(), (sel, area) => {
    const o = p.remedy.options.find((x: Any) => x.id === sel); const ok = !!o.correct;
    attempt({ attempt_type: "practice", activity: "S4", item_id: `${p.id}-remedy`, selected_answer_id: sel, score: ok ? 1 : 0, max: 1, scored_by: "automatic" });
    area.replaceChildren(feedback(ok, p.remedy.explain, ok ? null : o.why));
  }));
  return box;
}
function after(p: Any, area: HTMLElement, ok: boolean, text: string, extra: string | Node | null, retry: () => void): void {
  const row = h("p", { class: "ls-toolrow" });
  if (!ok) { const again = btn(t("studio.tryAgain")); again.addEventListener("click", retry); row.append(again); }
  if (p.remedy) { const more = btn(t("studio.anotherExample")); more.addEventListener("click", () => { more.disabled = true; area.append(remedyBlock(p)); }); row.append(more); }
  area.replaceChildren(feedback(ok, text, extra), row);
  practiceDone(p.id);
}
function practiceCard(p: Any, i: number): HTMLElement {
  const card = h("section", { class: "ls-pcard", "aria-labelledby": `p-${p.id}` }, h("h3", { id: `p-${p.id}` }, `${i + 1}. ${p.title}`));
  const area = h("div", { class: "ls-fbarea" });
  const skip = btn(t("studio.skip"), "btn ls-skip");
  skip.addEventListener("click", () => { attempt({ attempt_type: "practice", activity: "S4", item_id: p.id, response: "skipped" }); practiceDone(p.id); skip.disabled = true; area.replaceChildren(h("p", { role: "status", ui: true }, t("studio.skipped"))); });
  if (p.kind === "match") {
    const roots: string[] = p.roots;
    const fs = h("fieldset", { class: "ls-q" }, h("legend", {}, p.prompt));
    const sels = (p.pairs as Any[]).map((pr) => { const s = h("select", { "aria-label": `${pr.left}: ${t("studio.root")}` }, h("option", { value: "" }, "…"), ...roots.map((r) => h("option", { value: r }, r))); fs.append(h("label", { class: "ls-matchrow" }, h("span", {}, ar(pr.left_ar), " ", tr(pr.left)), s)); return { pr, s }; });
    const go = btn(t("studio.check"));
    const reset = (): void => { for (const x of sels) { x.s.disabled = false; x.s.value = ""; x.s.classList.remove("right", "wrong"); } go.hidden = false; area.replaceChildren(); };
    go.addEventListener("click", () => {
      if (sels.some((x) => !x.s.value)) { area.replaceChildren(h("p", { class: "ls-msg ls-msg-warn", role: "status", ui: true }, t("studio.msg.answerAll"))); return; }
      let good = 0; for (const x of sels) { const ok = x.s.value === x.pr.right; if (ok) good++; x.s.classList.add(ok ? "right" : "wrong"); x.s.disabled = true; }
      attempt({ attempt_type: "practice", activity: "S4", item_id: p.id, response: sels.map((x) => `${x.pr.id}:${x.s.value}`).join(","), score: good, max: sels.length, scored_by: "automatic" });
      go.hidden = true;
      after(p, area, good === sels.length, p.explain, good === sels.length ? null : h("span", {}, U(t("studio.scoreLine", { n: good, of: sels.length })), " ", sels.filter((x) => x.s.value !== x.pr.right).map((x) => `${x.pr.left}: ${x.pr.right}`).join("; ")), reset);
    });
    card.append(fs, h("p", { class: "ls-toolrow" }, go, skip), area);
  } else if (p.kind === "order") {
    const holder = h("div");
    const mount = (): void => { holder.replaceChildren(h("p", {}, p.prompt), orderQ(p, p.id, "S4", (ok) => after(p, area, ok, p.explain, null, mount))); };
    mount();
    card.append(holder, h("p", { class: "ls-toolrow" }, skip), area);
  } else if (p.kind === "choice") {
    const holder = h("div");
    const mount = (): void => holder.replaceChildren(choiceQ(`p-${p.id}-${Date.now()}`, p.prompt, p.options, p.id + Date.now(), (sel, a) => {
      const o = p.options.find((x: Any) => x.id === sel); const ok = !!o.correct;
      attempt({ attempt_type: "practice", activity: "S4", item_id: p.id, selected_answer_id: sel, score: ok ? 1 : 0, max: 1, scored_by: "automatic" });
      after(p, a, ok, ok ? o.why : p.explain, ok ? null : o.why, mount);
    }));
    mount();
    card.append(holder, h("p", { class: "ls-toolrow" }, skip), area);
  } else {
    // A rewrite: the learner writes first; the model and the rubric appear only after the attempt is committed,
    // and the learner's own rating is labelled as self-rated. No automatic credit.
    const ta = h("textarea", { rows: 4, "aria-label": p.prompt, maxlength: 2000 });
    const go = btn(t("studio.commitWriting"));
    go.addEventListener("click", () => {
      if (ta.value.trim().length < (p.min_chars || 1)) { area.replaceChildren(h("p", { class: "ls-msg ls-msg-warn", role: "status", ui: true }, t("studio.msg.writeMore"))); return; }
      ta.readOnly = true; go.hidden = true;
      const at = attempt({ attempt_type: "practice", activity: "S4", item_id: p.id, response: ta.value.trim() });
      const checks = (p.rubric as string[]).map((r, k) => h("label", { class: "ls-opt" }, h("input", { type: "checkbox", value: String(k) }), h("span", {}, r)));
      const rate = btn(t("studio.saveSelfRating"));
      const out = h("p", { role: "status", ui: true });
      rate.addEventListener("click", () => { const n = $$<HTMLInputElement>("input:checked", area).length; out.textContent = t("studio.selfRated", { n, of: checks.length }); rate.disabled = true; void at; });
      area.replaceChildren(h("div", { class: "ls-model" }, h("p", { class: "ls-k", ui: true }, t("studio.model")), h("p", {}, p.model)), h("fieldset", { class: "ls-q" }, h("legend", { ui: true }, t("studio.selfCheck")), ...checks), rate, out);
      practiceDone(p.id);
    });
    card.append(h("p", {}, p.prompt), ta, h("p", { class: "ls-toolrow" }, go, skip), area);
  }
  return card;
}
function initS4(): void {
  const s = $("[data-step=S4]")!;
  const list = $("[data-practice]", s)!;
  const holder = h("div", { class: "ls-practice" }, ...D.practice.filter((p) => D.s4.includes(p.id)).map(practiceCard));
  list.replaceWith(holder);
  s.append(h("p", { class: "muted", ui: true }, t("studio.practiceNoCredit")), stepNav("S4"));
}

// ---------------------------------------------------------------- the form runner (S5, and forms A, B, D)
interface Run { form: string; status: "none" | "draft" | "submitted"; draft: E.Draft | null; submitted_at: string | null; self_rated: boolean }
interface RunCtl { get(): Run; save(r: Run): void; submit(): void; selfScore(): void; feedbackOk(): boolean }

async function loadKey(url: string): Promise<Record<string, E.KeyEntry> | null> {
  if (keyCache) return keyCache;
  if (test === "offline") return null;
  try { const r = await fetch(url, { cache: "no-cache" }); if (!r.ok) return null; const k = await r.json(); if (k.bank_version !== D.form.bank_version) return null; keyCache = k.key; return keyCache; } catch { return null; }
}

function formRunner(root: HTMLElement, F: Any, keyUrl: string, ctl: RunCtl): void {
  const items = F.items as E.PublicItem[];
  const paint = (): void => {
    const run = ctl.get();
    root.replaceChildren();
    if (run.status === "submitted") { void paintSubmitted(); return; }
    const draft: E.Draft = run.draft || { order: {}, answers: {}, written: {}, started_at: now() };
    for (const it of items) if (it.kind === "choice" && !draft.order[it.id]) draft.order[it.id] = E.seededOrder(it.options!.map((o) => o.id), `${F.form}${it.id}${draft.started_at}`);
    const keep = (): void => ctl.save({ ...run, status: "draft", draft: structuredClone(draft) });
    root.append(h("p", { class: "ls-note", ui: true }, t("studio.formNote", { form: F.form, v: F.bank_version })));
    items.forEach((it, n) => {
      const fs = h("fieldset", { class: "ls-q ls-item", id: `item-${it.id}` }, h("legend", {}, h("span", { class: "ls-qn" }, `${n + 1}.`), " ", it.prompt));
      for (const c of it.cards || []) { const cd = F.cards[c]; fs.append(h("div", { class: "ls-fcard" }, h("p", { class: "ls-k", ui: true }, t("studio.fictionalCard")), h("p", {}, h("b", {}, cd.title), `, ${cd.version}, ${cd.locator}: “${cd.text}”`))); }
      if (it.kind === "choice") {
        for (const id of draft.order[it.id]) { const o = it.options!.find((x) => x.id === id)!; const inp = h("input", { type: "radio", name: `f-${F.form}-${it.id}`, value: o.id }) as HTMLInputElement; inp.checked = draft.answers[it.id] === o.id; inp.addEventListener("change", () => { draft.answers[it.id] = o.id; keep(); }); fs.append(h("label", { class: "ls-opt" }, inp, h("span", {}, o.text))); }
      } else {
        const ta = h("textarea", { rows: 5, "aria-label": it.prompt, maxlength: 4000 }) as HTMLTextAreaElement; ta.value = draft.written[it.id] || "";
        ta.addEventListener("input", () => { draft.written[it.id] = ta.value; keep(); });
        const rb = F.rubrics[it.rubric!]; fs.append(ta, h("details", { class: "ls-rubric" }, h("summary", { ui: true }, t("studio.rubricShow")), h("ul", {}, ...rb.dims.map((d: Any) => h("li", {}, d.label)))));
      }
      root.append(fs);
    });
    const review = btn(t("studio.review"), "btn btn-primary");
    review.addEventListener("click", () => { keep(); paintReview(draft); });
    root.append(h("p", { class: "ls-cta" }, review));
  };
  const paintReview = (draft: E.Draft): void => {
    root.replaceChildren(h("h3", { tabindex: -1, id: `rv-${F.form}`, ui: true }, t("studio.reviewTitle")));
    const missing: string[] = [];
    const ol = h("ol", { class: "ls-review" });
    for (const it of items) {
      let ans: string;
      if (it.kind === "choice") { const id = draft.answers[it.id]; ans = id ? it.options!.find((o) => o.id === id)!.text : ""; } else ans = (draft.written[it.id] || "").trim();
      if (!ans) missing.push(it.id);
      ol.append(h("li", {}, h("p", {}, it.prompt), h("p", { class: ans ? "ls-ans" : "ls-ans ls-unans" }, ans || U(t("studio.unanswered")))));
    }
    const back = btn(t("studio.changeAnswers")); back.addEventListener("click", paint);
    const go = btn(t("studio.commit"), "btn btn-primary");
    const area = h("div", { class: "ls-fbarea" });
    go.addEventListener("click", () => {
      if (missing.length && !go.dataset.sure) {
        go.dataset.sure = "1"; go.textContent = t("studio.commitAnyway");
        area.replaceChildren(h("p", { class: "ls-msg ls-msg-warn", role: "alert", ui: true }, t("studio.msg.unanswered", { n: missing.length })));
        return;
      }
      ctl.submit();
      for (const it of items) attempt({ attempt_type: "assessment", activity: "S5", item_id: it.id, bank_version: F.bank_version, form: F.form, outcome: it.outcome, selected_answer_id: it.kind === "choice" ? draft.answers[it.id] ?? null : null, response: it.kind === "written" ? (draft.written[it.id] || "").trim() || null : null, rubric_version: it.kind === "written" ? F.rubrics[it.rubric!].version : null, max: it.kind === "written" ? F.rubrics[it.rubric!].max : 1 });
      void paintSubmitted();
    });
    root.append(ol, area, h("p", { class: "ls-toolrow" }, back, go));
    $<HTMLElement>(`#rv-${F.form}`, root)?.focus();
  };
  const paintSubmitted = async (): Promise<void> => {
    const mine = store.attempts.filter((a) => a.attempt_type === "assessment" && a.form === F.form && a.lesson_id === D.meta.lesson_id);
    const latest = new Map<string, E.Attempt>(); for (const a of mine) latest.set(a.item_id, a);
    root.replaceChildren(h("p", { class: "ls-msg ls-msg-ok", role: "status", ui: true }, t("studio.submitted")));
    if (!ctl.feedbackOk()) { root.append(h("p", { class: "ls-note", ui: true }, t("studio.feedbackWithheld"))); return; }
    const key = await loadKey(keyUrl);
    if (!key) {
      const retry = btn(t("studio.retry")); retry.addEventListener("click", () => void paintSubmitted());
      root.append(h("p", { class: "ls-msg ls-msg-warn", role: "alert", ui: true }, t("studio.msg.keyOffline")), retry); return;
    }
    // Score what was committed. A committed score is never changed afterwards.
    for (const it of items) { const a = latest.get(it.id); if (a && it.kind === "choice" && a.score === null) { a.score = E.scoreObjective(key[it.id], a.selected_answer_id); a.scored_by = "automatic"; } }
    persist();
    const written: Record<string, number[] | undefined> = {}; for (const it of items) { const a = latest.get(it.id); if (a?.rubric_levels) written[it.id] = a.rubric_levels; }
    const score = E.scoreForm(items, key, Object.fromEntries(items.map((it) => [it.id, latest.get(it.id)?.selected_answer_id ?? null])), written, F.rubrics, "self");
    const list = h("ol", { class: "ls-review" });
    for (const it of items) {
      const a = latest.get(it.id); const li = h("li", {}, h("p", {}, it.prompt));
      if (it.kind === "choice") {
        const fb = E.feedbackFor(true, key[it.id], a?.selected_answer_id ?? null)!;
        const mineT: string | Node = (a?.selected_answer_id ? it.options!.find((o) => o.id === a.selected_answer_id)?.text : null) || U(t("studio.unanswered"));
        const right = it.options!.find((o) => o.id === fb.correctId)?.text || "";
        li.append(h("p", { class: "ls-ans" }, U(t("studio.yourAnswer") + ":"), " ", mineT), feedback(fb.correct, fb.explain, fb.correct ? null : h("span", {}, U(t("studio.keyed") + ":"), ` ${right}${fb.why ? ". " + fb.why : ""}`)));
      } else {
        const rb: E.Rubric = F.rubrics[it.rubric!];
        li.append(h("p", { class: "ls-ans" }, U(t("studio.yourAnswer") + ":"), " ", a?.response || U(t("studio.unanswered"))), h("div", { class: "ls-model" }, h("p", { class: "ls-k", ui: true }, t("studio.model")), h("p", {}, key[it.id].model || "")));
        if (a?.rubric_levels) li.append(h("p", { role: "status", ui: true }, t("studio.selfRatedScore", { n: E.scoreWritten(rb, a.rubric_levels), of: rb.max })));
        else if (a?.response) {
          const fs = h("fieldset", { class: "ls-q ls-rate" }, h("legend", { ui: true }, t("studio.selfRateLegend")));
          rb.dims.forEach((d, k) => { const row = h("div", { class: "ls-raterow" }, h("p", {}, h("b", {}, d.label))); d.levels.forEach((lv, n) => row.append(h("label", { class: "ls-opt" }, h("input", { type: "radio", name: `rate-${it.id}-${k}`, value: String(n) }), h("span", {}, `${n}: ${lv}`)))); fs.append(row); });
          const save = btn(t("studio.saveSelfRating"));
          const out = h("div", { class: "ls-fbarea" });
          save.addEventListener("click", () => {
            const lv = rb.dims.map((_, k) => $<HTMLInputElement>(`input[name="rate-${it.id}-${k}"]:checked`, fs)?.value);
            if (lv.some((x) => x === undefined)) { out.replaceChildren(h("p", { class: "ls-msg ls-msg-warn", role: "status", ui: true }, t("studio.msg.answerAll"))); return; }
            a.rubric_levels = lv.map(Number); a.score = E.scoreWritten(rb, a.rubric_levels); a.scored_by = "self"; persist(); ctl.selfScore(); void paintSubmitted();
          });
          li.append(fs, save, out);
        }
      }
      list.append(li);
    }
    const sum = h("div", { class: "ls-scores", ui: true }, h("h3", {}, t("studio.scoresTitle")),
      h("p", {}, t("studio.objectiveScore", { n: score.objective, of: score.objectiveMax })),
      h("p", {}, score.written === null ? t("studio.writtenNotRated", { of: score.writtenMax }) : t("studio.writtenScore", { n: score.written, of: score.writtenMax })),
      h("p", {}, t("studio.byOutcome")), h("ul", {}, ...Object.entries(score.byOutcome).map(([o, v]) => h("li", {}, `${o}: ${v.score}/${v.max}`))),
      h("p", { class: "muted" }, t("studio.noMastery")));
    root.append(list, sum);
  };
  paint();
}

function initS5(): void {
  const s = $("[data-step=S5]")!;
  const ctl: RunCtl = {
    get: () => ({ form: rec.assessment.form, status: rec.assessment.status, draft: rec.assessment.draft, submitted_at: rec.assessment.submitted_at, self_rated: rec.assessment.self_rated }),
    save: (r) => { if (r.draft) commit({ type: "assessment_draft", draft: r.draft }); },
    submit: () => { commit({ type: "assessment_submit" }); },
    selfScore: () => { commit({ type: "self_score" }); },
    feedbackOk: () => true,
  };
  formRunner($("[data-form]", s)!, D.form, D.keyUrl, ctl);
  s.append(stepNav("S5"));
}

// ---------------------------------------------------------------- S6: note and summary
function initS6(): void {
  const s = $("[data-step=S6]")!; const box = $("[data-note]", s)!;
  const srcSel = h("select", { required: true }, h("option", { value: "" }, "…"), ...D.sources.map((x) => h("option", { value: x.id }, `${x.title} [${t("studio.av." + x.availability)}]`))) as HTMLSelectElement;
  const claim = h("textarea", { rows: 3, maxlength: 2000, required: true }) as HTMLTextAreaElement;
  const loc = h("input", { type: "text", maxlength: 400, required: true }) as HTMLInputElement;
  const rel = h("select", { required: true }, h("option", { value: "" }, "…"), ...(D.s2.relations as Any[]).map((r) => h("option", { value: r.id }, r.label))) as HTMLSelectElement;
  const lim = h("textarea", { rows: 2, maxlength: 2000, required: true }) as HTMLTextAreaElement;
  const ver = h("output", {}, "-");
  srcSel.addEventListener("change", () => { ver.textContent = D.sources.find((x) => x.id === srcSel.value)?.version || "-"; });
  let asked = false;
  const ask = btn(t("studio.whatNot"));
  const askOut = h("div", { class: "ls-fbarea" });
  ask.addEventListener("click", () => { asked = true; askOut.replaceChildren(h("ul", { class: "ls-notlist", ui: true }, ...["notTime", "notScope", "notWho", "notTranslation", "notIndependent"].map((k) => h("li", {}, t("studio." + k))))); });
  const field = (label: string, el: HTMLElement, id: string): HTMLElement => { el.id = id; return h("p", { class: "ls-field" }, h("label", { for: id, ui: true }, label), el); };
  const out = h("div", { class: "ls-fbarea" });
  const save = btn(t("studio.saveNote"), "btn btn-primary");
  save.addEventListener("click", () => {
    if (!claim.value.trim() || !srcSel.value || !loc.value.trim() || !rel.value || !lim.value.trim()) { out.replaceChildren(h("p", { class: "ls-msg ls-msg-warn", role: "alert", ui: true }, t("studio.msg.noteFields"))); return; }
    const src = D.sources.find((x) => x.id === srcSel.value)!;
    const note: E.Note = { id: E.localId("note"), claim: claim.value.trim(), source_id: src.id, locator: loc.value.trim(), relation: rel.value as E.Relation, limitation: lim.value.trim(), version: src.version.slice(0, 80), asked_what_not_proved: asked, created_at: now() };
    commit({ type: "note", note });
    for (const x of [claim, loc, lim]) x.value = ""; srcSel.value = ""; rel.value = ""; asked = false; askOut.replaceChildren();
    out.replaceChildren(h("p", { class: "ls-msg ls-msg-ok", role: "status", ui: true }, t("studio.noteSaved")));
    paintSummary();
  });
  box.append(h("div", { class: "ls-noteform" }, field(t("studio.noteClaim"), claim, "n-claim"), field(t("studio.noteSource"), srcSel, "n-src"), field(t("studio.locator"), loc, "n-loc"), field(t("studio.relation"), rel, "n-rel"), field(t("studio.noteLimit"), lim, "n-lim"), h("p", { class: "ls-field" }, U(t("studio.version") + ":"), ver), h("p", { class: "ls-toolrow" }, ask), askOut, h("p", { class: "ls-cta" }, save), out));
  paintSummary();
  s.append(stepNav("S6"));
}
function paintSummary(): void {
  const box = $("[data-summary]"); if (!box) return;
  const mine = store.attempts.filter((a) => a.lesson_id === D.meta.lesson_id);
  const prac = mine.filter((a) => a.attempt_type === "practice" || a.attempt_type === "source");
  const ass = mine.filter((a) => a.attempt_type === "assessment" && a.form === rec.assessment.form);
  const obj = ass.filter((a) => a.selected_answer_id !== null || (a.response === null && a.rubric_version === null));
  const objScore = obj.reduce((x, a) => x + (a.score || 0), 0);
  const wr = ass.filter((a) => a.rubric_version);
  const entry = D.entry.cards.find((c: Any) => c.id === rec.entry.choice);
  box.replaceChildren(h("h3", { ui: true }, t("studio.summary")),
    h("ul", { class: "ls-sumlist" },
      h("li", {}, U(t("studio.sumEntry", { x: entry ? entry.title : t("studio.unanswered") })), " ", h("span", { class: "muted" }, D.entry.explain)),
      h("li", { ui: true }, t("studio.sumPractice", { n: rec.practice_done.length, of: D.s4.length, a: prac.length })),
      h("li", { ui: true }, rec.assessment.status === "submitted" ? t("studio.sumAssessed", { n: objScore, of: obj.length }) + " " + (wr.some((a) => a.scored_by === "self") ? t("studio.sumWrittenSelf", { n: wr.reduce((x, a) => x + (a.score || 0), 0), of: wr.reduce((x, a) => x + (a.max || 0), 0) }) : t("studio.sumWrittenNot")) : t("studio.sumNotAssessed")),
      h("li", { ui: true }, t("studio.sumNotes", { n: rec.notes.length })),
      rec.revisit ? h("li", { ui: true }, t("studio.sumRevisit", { a: rec.revisit.day1, b: rec.revisit.day7 })) : null),
    h("p", { class: "muted", ui: true }, t("studio.noMastery")),
    rec.notes.length ? h("ol", { class: "ls-notes" }, ...rec.notes.map((n) => h("li", {}, h("p", {}, n.claim), h("p", { class: "muted" }, `${n.source_id}, ${n.locator}; ${(D.s2.relations as Any[]).find((r) => r.id === n.relation)?.label}; `, U(t("studio.noteLimit") + ":"), ` ${n.limitation} (${n.version})`)))) : "",
    h("p", {}, h("a", { class: "btn", href: D.next_step.href }, U(t("studio.next") + ":"), " ", D.next_step.label)));
}

// ---------------------------------------------------------------- record tools
function download(name: string, text: string, type: string): void {
  const a = h("a", { download: name, href: URL.createObjectURL(new Blob([text], { type })) }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
function initTools(): void {
  const tools = $("[data-tools]")!; tools.hidden = false;
  const day = new Date().toISOString().slice(0, 10);
  $("[data-export-json]", tools)!.addEventListener("click", () => download(`open-islamic-education-studio-${day}.json`, E.exportJson(store, now()), "application/json"));
  $("[data-export-text]", tools)!.addEventListener("click", () => download(`open-islamic-education-studio-${day}.txt`, E.exportText(store, (k) => t("studio.label." + k)), "text/plain"));
  const imp = $<HTMLInputElement>("[data-import]", tools)!;
  const importText = (text: string): void => {
    const res = E.parseImport(text, [D.meta.lesson_id], formOptions());
    if (!res.ok) { const p = say(t("studio.msg.importBad"), "error", "import"); p.append(h("ul", {}, ...res.errors.slice(0, 8).map((x) => h("li", {}, x)))); return; }
    store = E.mergeStores(store, res.store); rec = store.records[D.meta.lesson_id] || rec; persist(); say(t("studio.msg.imported"), "ok", "import"); setTimeout(() => location.reload(), 600);
  };
  imp.addEventListener("change", async () => { const f = imp.files?.[0]; if (!f) return; if (f.size > E.MAX_IMPORT_BYTES) { say(t("studio.msg.importBad"), "error", "import"); return; } importText(await f.text()); imp.value = ""; });
  const del = $<HTMLButtonElement>("[data-delete]", tools)!;
  del.addEventListener("click", () => {
    if (!del.dataset.sure) { del.dataset.sure = "1"; del.textContent = t("studio.deleteSure"); say(t("studio.msg.deleteWarn"), "warn", "delete"); return; }
    E.deleteStore(kv); store = E.emptyStore(); rec = E.newRecord(D.meta, D.lang, now()); say(t("studio.msg.deleted"), "ok", "delete"); del.textContent = t("studio.delete"); delete del.dataset.sure; setTimeout(() => location.assign(location.pathname), 800);
  });
  if (test === "invalid-import") importText(JSON.stringify({ app: E.APP, kind: E.KIND, schema: 1, store: { v: 1, records: { "ISL101-01-01": { lesson_id: "ISL101-01-01", progress: "human_scored", current_activity: "S9" } }, attempts: [{ attempt_id: "x" }] } }));
  initPack(tools);
}

// ---------------------------------------------------------------- offline copy
async function initPack(tools: HTMLElement): Promise<void> {
  const st = $("[data-pack-state]", tools)!; const get = $<HTMLButtonElement>("[data-pack-get]", tools)!; const del = $<HTMLButtonElement>("[data-pack-del]", tools)!;
  const KEY = `oie-studio-pack-${D.meta.lesson_id}-${D.lang}`;
  if (!("caches" in window) || !("serviceWorker" in navigator) || !window.isSecureContext) { st.textContent = t("studio.pack.unsupported"); get.disabled = del.disabled = true; return; }
  const saved = (): { version: string; done: number; total: number; error?: string; bytes?: number; pack?: string } | null => { try { return JSON.parse(kv.get(KEY) || "null"); } catch { return null; } };
  const offline = test === "offline" || !navigator.onLine;
  let manifest: E.PackManifest | null = null;
  const fetchManifest = async (): Promise<E.PackManifest | null> => {
    if (offline) { return cachedManifest(); }
    try { const r = await fetch(D.packUrl, { cache: "no-store" }); if (!r.ok) return null; const m = await r.json(); return E.checkManifest(m, packExpect()).length ? null : m; } catch { return cachedManifest(); }
  };
  const paint = (): void => {
    const s = E.packState(saved(), manifest?.version || saved()?.version || "");
    const mb = manifest ? (manifest.bytes / 1048576).toFixed(2) : "?";
    get.textContent = t(s.status === "partial" ? "studio.pack.resume" : s.status === "stale" ? "studio.pack.update" : "studio.download", { mb });
    del.hidden = s.status === "none";
    st.textContent = s.status === "none" ? (offline ? t("studio.pack.offlineNone") : t("studio.pack.none", { mb })) : s.status === "partial" ? t("studio.pack.partial", { n: s.done, of: s.total, e: s.error }) : s.status === "stale" ? t("studio.pack.stale") : t("studio.pack.ready", { mb: (s.bytes / 1048576).toFixed(2), v: s.version });
    if (offline && s.status === "none") say(t("studio.msg.offlineNotSaved"), "warn", "offline");
  };
  manifest = await fetchManifest(); paint();
  get.addEventListener("click", async () => {
    if (offline) { say(t("studio.msg.offlineNoDownload"), "warn", "offline"); return; }
    manifest = await fetchManifest(); if (!manifest) { say(t("studio.msg.manifestBad"), "error", "pack"); return; }
    const m = manifest; const name = `${m.pack}-${m.version}`; get.disabled = true;
    let done = 0;
    try {
      const cache = await caches.open(name);
      for (const f of m.files) {
        if (test === "interrupted" && done === 3) throw new Error(t("studio.pack.simulated"));
        const have = await cache.match(f.path);
        if (have && (await E.sha256Hex(await have.clone().arrayBuffer())) === f.sha256) { done++; continue; }
        const r = await fetch(f.path, { cache: "no-store" }); if (!r.ok) throw new Error(`${f.path}: HTTP ${r.status}`);
        const buf = await r.arrayBuffer();
        if ((await E.sha256Hex(buf)) !== f.sha256) throw new Error(t("studio.pack.corrupt", { f: f.path }));
        await cache.put(f.path, new Response(buf, { headers: { "content-type": r.headers.get("content-type") || "application/octet-stream" } }));
        done++; st.textContent = t("studio.pack.progress", { n: done, of: m.files.length });
      }
      await cache.put(D.packUrl, new Response(JSON.stringify(m), { headers: { "content-type": "application/json" } }));
      for (const k of await caches.keys()) if (k.startsWith(m.pack + "-") && k !== name) await caches.delete(k);
      kv.set(KEY, JSON.stringify({ version: m.version, done, total: m.files.length, bytes: m.bytes, pack: name }));
      rec.offline_manifest_version = m.version; persist();
      say(t("studio.pack.done"), "ok", "pack");
    } catch (e) {
      const quota = (e as DOMException)?.name === "QuotaExceededError";
      kv.set(KEY, JSON.stringify({ version: m.version, done, total: m.files.length, error: quota ? t("studio.pack.quota") : String((e as Error).message || e), pack: name }));
      say(quota ? t("studio.pack.quota") : t("studio.pack.failed"), "error", "pack");
    }
    get.disabled = false; paint();
  });
  del.addEventListener("click", async () => { for (const k of await caches.keys()) if (k.startsWith(`oie-studio-${D.target}-${D.meta.lesson_id.toLowerCase()}-${D.lang}`)) await caches.delete(k); kv.remove(KEY); rec.offline_manifest_version = null; persist(); say(t("studio.pack.removed"), "ok", "pack"); paint(); });
}

// ---------------------------------------------------------------- start
function supported(): boolean {
  return test !== "unsupported" && typeof structuredClone === "function" && typeof fetch === "function" && typeof HTMLDialogElement !== "undefined" && !!window.CSS?.escape;
}

export function initStudio(): void {
  const el = $("#studio-data"); if (!el) return;
  D = JSON.parse(el.textContent || "{}");
  test = D.target === "preview" ? new URLSearchParams(location.search).get("state") : null;
  if (!supported()) { say(t("studio.msg.unsupported"), "warn", "unsupported"); return; }
  $("[data-nojs]")?.setAttribute("hidden", "");
  // A test state runs in memory, so it never touches the learner's saved record.
  kv = test ? E.memoryKV() : E.browserKV();
  if (test) say(t("studio.msg.testState", { s: t("studio.state." + test) }), "info", "test");
  if (!kv.persistent && !test) say(t("studio.msg.noStorage"), "warn", "storage");
  if (test === "no-storage") say(t("studio.msg.noStorage"), "warn", "storage");
  const loaded = E.loadStore(kv, [D.meta.lesson_id]);
  store = loaded.store;
  if (loaded.problem) say(t("studio.msg.storeBad"), "error", "store");
  rec = store.records[D.meta.lesson_id] || E.newRecord(D.meta, D.lang, now());
  if (test === "obsolete") { rec = E.reduce(E.reduce(rec, { type: "start" }, now()), { type: "note", note: { id: "note-old", claim: "(test) a note made under an older version", source_id: "fixture-wlc", locator: "-", relation: "paraphrase", limitation: "-", version: "-", asked_what_not_proved: false, created_at: now() } }, now()); rec.lesson_version = "0.0.9"; }
  if (rec.locale_ui !== D.lang) rec.locale_ui = D.lang;
  if (E.isStale(rec, D.meta)) {
    const p = say(t("studio.msg.obsolete", { old: rec.lesson_version, now: D.meta.lesson_version }), "warn", "version");
    const up = btn(t("studio.update")); up.addEventListener("click", () => { commit({ type: "version", meta: D.meta }); p.remove(); say(t("studio.msg.updated"), "ok", "version"); });
    p.append(" ", up);
  }
  if (test === "pending-rights") setTimeout(() => openEvidence("qac-slm", $("[data-evidence]")!), 50);
  $("[data-lsbar]")!.hidden = false;
  document.documentElement.classList.add("ls-js");
  for (const a of $$<HTMLAnchorElement>("[data-goto]")) a.addEventListener("click", (e) => { e.preventDefault(); show(a.dataset.goto as E.Step); });
  $("[data-exit]")!.addEventListener("click", () => { commit({ type: "pause" }); say(t("studio.msg.paused"), "ok", "exit").append(" ", h("a", { href: `/${D.lang}/courses/ISL101/` }, t("studio.leave"))); });
  const tm = $<HTMLButtonElement>("[data-textmode]")!;
  const setTM = (on: boolean): void => { document.documentElement.classList.toggle("ls-text", on); tm.setAttribute("aria-pressed", String(on)); };
  setTM(rec.flags.text_mode); tm.addEventListener("click", () => { commit({ type: "flag", key: "text_mode", value: !rec.flags.text_mode }); setTM(rec.flags.text_mode); });
  if (narrow()) { $<HTMLElement>("#ls-evidence")!.hidden = true; $("[data-evidence]")!.setAttribute("aria-expanded", "false"); }
  initDrawer(); initS0(); initS1(); initS2(); initS3(); initS4(); initS5(); initS6(); initTools();
  paintBar();
  if (rec.progress === "paused") say(t("studio.msg.resumeHint"), "info", "resume");
  const fromHash = location.hash.slice(1) as E.Step;
  show(E.STEPS.includes(fromHash) ? fromHash : rec.progress === "not_started" ? "S0" : rec.current_activity, false);
}
