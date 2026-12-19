// Settings, memory controls, the menu-language switch, the continue card, practice, search,
// My work and the unit-check note. Each part starts only when its markup is on the page.
import { t, label, applyUi, setUi } from "./i18n.js";
import * as store from "./store.js";
import { outcomeState, nextDue, dueNow, today, addAttempt } from "./evidence.js";

const C = __SCHOOL__;
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids.filter((k) => k !== null && k !== undefined)); return n; };
let outlinePromise = null;
const outline = () => (outlinePromise ??= fetch(C.outline).then((r) => r.json()));

// ---- menu language ----------------------------------------------------------------------------
export function initLanguage() {
  const keep = $("[data-ui-remember]");
  if (keep) {
    keep.checked = !!store.rememberedUi();
    keep.addEventListener("change", () => store.rememberUi(keep.checked ? window.__school.ui : ""));
  }
  document.addEventListener("click", async (e) => {
    const a = e.target.closest("a[data-ui-choice]");
    if (a) {
      e.preventDefault();
      if (await setUi(a.dataset.uiChoice)) { if (keep?.checked || store.getMode() === "local") store.rememberUi(a.dataset.uiChoice); a.focus(); }
      return;
    }
    // A menu language chosen for this visit travels with the links, so nothing has to be stored.
    const link = e.target.closest("a[href]");
    const s = window.__school;
    if (!link || s.from !== "explicit" || store.rememberedUi() === s.ui || link.origin !== location.origin || link.hasAttribute("download")) return;
    const u = new URL(link.href);
    if (!u.searchParams.has("ui")) { u.searchParams.set("ui", s.ui); link.href = u.href; }
  }, true);
}

// ---- appearance that came with the visit ------------------------------------------------------
// With no memory chosen, an appearance that came from the museum lasts for the visit without being stored
// (ui.js reads what is handed on here, before the page paints).
const HAND = "look-5c:"; // the same words as HANDED in ui.js
/** The tab's name is emptied, if this school gave it. It holds an appearance only while a link is followed. */
const letGo = () => { try { if (window.name.startsWith(HAND)) window.name = ""; } catch { /* the tab keeps its name */ } };
/** This page's entry in the tab's history notes the visit's appearance, or stops noting it. */
function noteLook(look) {
  try {
    const now = history.state && typeof history.state === "object" ? history.state : null;
    if (((now && now.look) || "") === look) return;
    const next = { ...now };
    if (look) next.look = look; else delete next.look;
    history.replaceState(Object.keys(next).length ? next : null, "");
  } catch { /* the entry stays as it is */ }
}
/** The visit's appearance ends here: nothing hands it on and this page's entry forgets it. */
function endVisitAppearance() {
  const s = window.__school;
  s.theme = ""; s.carried = "";
  letGo(); noteLook("");
}
/**
 * The first-paint script (ui.js) has already applied an appearance that came with the visit: the museum's,
 * taken on this page or handed on by the school page before it. Here it joins what the page holds, so that
 * a memory already chosen saves it as the school's own setting, and a memory chosen later keeps it. With no
 * memory nothing is written to storage, and the appearance goes on to the next school page with the link.
 */
export function initAppearance() {
  const s = window.__school, look = s.carried || s.theme;
  if (look) store.update((st) => { const set = { ...(st.set ?? {}) }; if (look === "system") delete set.theme; else set.theme = look; st.set = set; });
  const visiting = () => (s.theme && store.getMode() === "none" ? s.theme : "");
  // Heard last, on the window, so that the link's address is final and a click another part of the page
  // has answered itself is known. A link followed in this tab gives the tab a name for the length of the
  // step. A link opened in a new tab carries the fragment the museum's links carry, taken off again at once.
  const follow = (e) => {
    if (e.defaultPrevented) return letGo();
    if (e.type === "auxclick" && e.button !== 1) return;
    const now = visiting(), link = now ? e.target.closest?.("a[href]") : null;
    if (!link || link.origin !== location.origin || link.hasAttribute("download")) return;
    if (link.pathname === location.pathname && link.search === location.search && link.href.includes("#")) return; // a place on this page
    const here = e.type === "click" && !(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) && (!link.target || link.target === "_self");
    if (here) { if (!window.name) window.name = HAND + now; return; }
    if (link.hash) return; // it has a place of its own to go to: the new tab opens in the device's setting
    const plain = link.getAttribute("href");
    link.hash = `theme=${now}`;
    setTimeout(() => link.setAttribute("href", plain), 0);
  };
  window.addEventListener("click", follow);
  window.addEventListener("auxclick", follow);
  // A reader still on this page was not taken anywhere: the name is not left on the tab for another site.
  for (const type of ["pointerdown", "keydown"]) window.addEventListener(type, letGo, true);
  window.addEventListener("pageshow", (e) => { if (e.persisted) letGo(); });
  // A step of a lesson, or a place on the page, makes an entry of its own in the tab's history: it notes the
  // appearance as this page's first entry did, so that a reload or Back there brings it back too.
  const note = () => { const now = visiting(); if (now) noteLook(now); };
  window.addEventListener("hashchange", note);
  window.addEventListener("popstate", note);
  document.addEventListener("school:step", note);
  // "Clear this browser" forgets the visit's appearance too.
  document.addEventListener("school:cleared", endVisitAppearance);
}

// ---- reading settings ---------------------------------------------------------------------------
const TOGGLES = ["spacing", "quiet", "lowdata", "motion", "classroom"];
export function initSettings() {
  const de = document.documentElement;
  const cur = () => ({ theme: de.dataset.themeChoice || "system", size: de.dataset.size || "a", ...Object.fromEntries(TOGGLES.map((k) => [k, k in de.dataset])) });
  const set = (k, v) => {
    if (k === "theme") {
      if (!["system", "light", "dark", "white"].includes(v)) return;
      de.dataset.themeChoice = v;
      de.dataset.theme = v === "system" ? (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light") : v;
      // The learner's own choice ends an appearance that came from the museum. Like every setting it then
      // lasts for this page, unless a memory is chosen.
      endVisitAppearance();
    }
    else if (k === "size") { if (v === "a") delete de.dataset.size; else de.dataset.size = v; }
    else if (k === "motion") { if (v) de.dataset.motion = "reduce"; else delete de.dataset.motion; }
    else if (v) de.dataset[k] = ""; else delete de.dataset[k];
    store.update((s) => { const c = cur(); s.set = { ...(c.theme !== "system" ? { theme: c.theme } : {}), ...(c.size !== "a" ? { size: c.size } : {}), ...Object.fromEntries(TOGGLES.filter((x) => c[x]).map((x) => [x, x === "motion" ? "reduce" : true])) }; });
    for (const m of $$("[data-settings-mount]")) sync(m);
  };
  const sync = (mount) => { const c = cur(); for (const i of $$("input", mount)) { if (i.type === "radio") i.checked = i.value === (i.name.startsWith("set-theme-") ? c.theme : c.size); else i.checked = !!c[i.name.replace(/^set-/, "")]; } };
  $$("[data-settings-mount]").forEach((mount, n) => {
    const form = el("form", { className: "settings" });
    const size = el("fieldset", {}, el("legend", {}, label("settings.size")));
    const seg = el("div", { className: "seg" });
    for (const [v, key] of [["a", "settings.sizeA"], ["b", "settings.sizeB"], ["c", "settings.sizeC"]]) seg.append(el("label", {}, el("input", { type: "radio", name: `set-size-${n}`, value: v }), label(key)));
    size.append(seg); form.append(size);
    const appearance = el("fieldset", {}, el("legend", {}, label("settings.theme")));
    const choices = el("div", { className: "seg" });
    for (const v of ["system", "light", "dark", "white"]) choices.append(el("label", {}, el("input", { type: "radio", name: `set-theme-${n}`, value: v }), label(`settings.theme${v[0].toUpperCase()}${v.slice(1)}`)));
    appearance.append(choices); form.append(appearance);
    for (const k of TOGGLES) form.append(el("label", { className: "switch" }, el("input", { type: "checkbox", name: `set-${k}` }), label(`settings.${k}`)));
    form.append(label("settings.note", undefined, "p"));
    form.lastElementChild.className = "note";
    form.addEventListener("change", (e) => { const i = e.target; if (i.type === "radio") set(i.name.startsWith("set-theme-") ? "theme" : "size", i.value); else set(i.name.replace(/^set-/, ""), i.checked); });
    form.addEventListener("submit", (e) => e.preventDefault());
    mount.replaceChildren(form); sync(mount);
  });
  const scheme = matchMedia("(prefers-color-scheme: dark)");
  const systemThemeChanged = () => { if ((de.dataset.themeChoice || "system") === "system") de.dataset.theme = scheme.matches ? "dark" : "light"; };
  if (typeof scheme.addEventListener === "function") scheme.addEventListener("change", systemThemeChanged);
  else scheme.addListener?.(systemThemeChanged);
  // Clearing optional memory also removes an appearance choice; it does not write a new record.
  document.addEventListener("school:cleared", () => {
    de.dataset.themeChoice = "system"; de.dataset.theme = scheme.matches ? "dark" : "light";
    for (const m of $$("[data-settings-mount]")) sync(m);
  });
  for (const a of $$("[data-open-settings]")) a.addEventListener("click", () => {}); // plain link to Help: works without scripts too
}

// ---- memory controls ------------------------------------------------------------------------------
export function initMemory() {
  const box = $("[data-memory]"); if (!box) return;
  const stateEl = $("[data-memory-state]", box);
  const show = (key) => {
    stateEl.replaceChildren(label(key ?? (store.isBlocked() ? "memory.blocked" : { none: "memory.stateNone", local: "memory.stateLocal", session: "memory.stateSession" }[store.getMode()])));
    for (const b of $$("[data-memory-set]", box)) b.setAttribute("aria-pressed", String(b.dataset.memorySet === store.getMode()));
  };
  show();
  for (const b of $$("[data-memory-set]", box)) b.addEventListener("click", () => { store.setMode(b.dataset.memorySet); show(); renderWork(); });
  const dlg = $("#clear-confirm");
  $("[data-memory-clear]", box).addEventListener("click", () => dlg.showModal());
  dlg.addEventListener("close", async () => { if (dlg.returnValue !== "yes") return; await store.clearAll(); const keep = $("[data-ui-remember]"); if (keep) keep.checked = false; show("memory.cleared"); renderWork(); document.dispatchEvent(new CustomEvent("school:cleared")); });
}

// ---- my work ----------------------------------------------------------------------------------------
function lessonState(s, id, outcome) {
  const o = outcomeState(s.out[outcome]);
  if (o === "later" || o === "apply" || o === "explain") return o;
  if (s.done[id]) return o === "practice" ? "practice" : "finished";
  return s.seen[id] ? "visited" : "none";
}
export function renderWork() {
  const root = $("[data-progress]"); if (!root) return;
  const s = store.get();
  for (const unit of $$("[data-work-unit]", root)) {
    const rows = $$("[data-work-lesson]", unit); let done = 0;
    for (const li of rows) {
      const st = lessonState(s, li.dataset.workLesson, li.dataset.outcome);
      if (s.done[li.dataset.workLesson]) done++;
      const tag = $("[data-state]", li); tag.dataset.s = st; tag.replaceChildren(label(`state.${st}`));
      $(".can", li).hidden = !["explain", "apply", "later"].includes(st);
    }
    $("[data-work-line]", unit).replaceChildren(label("work.unitLine", { done, total: rows.length }));
  }
}

// ---- continue card (home, course and, with several courses, practice) ------------------------------
// The two below are used only by a school with several courses. The button names the course, because
// unit numbers repeat from course to course; review cards are on their own course's practice page, so
// "Quick review" goes to the course whose card has waited longest.
const courseName = (data, lesson) => [el("span", { lang: "en", dir: "ltr", textContent: data.courses.find((c) => c.lessons.includes(lesson)).s }), " · "];
function reviewPage(data) {
  const [first] = dueNow(store.get().due, today(), 1);
  return data.courses.find((c) => c.lessons.some((l) => l.r.includes(first)))?.p ?? C.practice;
}
export async function initContinue() {
  const boxes = $$("[data-continue]"); const at = store.get().at;
  if (!boxes.length || !at || document.documentElement.hasAttribute("data-classroom")) return;
  let data; try { data = await outline(); } catch { return; }
  const lesson = data.courses.flatMap((c) => c.lessons).find((l) => l.id === at.l); if (!lesson) return;
  const unit = data.courses.flatMap((c) => c.units).find((u) => u.id === lesson.unit);
  const due = dueNow(store.get().due, today(), 99).length;
  for (const box of boxes) {
    const title = el("span", { lang: "en", dir: "ltr", textContent: lesson.t });
    const a = el("a", { className: "btn btn-main", href: `${lesson.u}${at.s && at.s !== "finish" ? `#${at.s}` : ""}` }, label("continue.label"), " · ", ...(__MANY__ ? courseName(data, lesson) : []), ...(unit ? [label("unit.n", { n: unit.n }), " · "] : []), title);
    const row = el("p", { className: "actions" }, a);
    if (due) row.append(el("a", { className: "btn", href: __MANY__ ? reviewPage(data) : C.practice }, label("continue.review")));
    box.replaceChildren(row); box.hidden = false;
    const start = box.parentElement.querySelector("[data-start]"); if (start) start.classList.remove("btn-main");
  }
}

// ---- practice ---------------------------------------------------------------------------------------
export function initPractice() {
  const quick = $("[data-quick]"); if (!quick) return;
  const list = $("[data-quick-list]", quick), sub = $("[data-quick-sub]", quick);
  const pool = $$("[data-recall-pool] > .rc");
  const used = new Set();
  const rate = (li, rating) => {
    const id = li.dataset.recall, day = today();
    store.update((s) => { const n = nextDue(s.due[id], rating, day); if (n) s.due[id] = n; else delete s.due[id]; });
    li.classList.add("is-rated");
    $(".rc-ask", li).replaceWith(Object.assign(label(store.getMode() === "none" ? "practice.ratedNoSave" : "practice.rated"), { className: "rc-ask" }));
  };
  document.addEventListener("click", (e) => { const b = e.target.closest("[data-rate]"); if (b) rate(b.closest(".rc"), b.dataset.rate); });
  const deal = () => {
    // A course's practice page holds that course's cards only: count and deal only what it can show.
    const due = dueNow(store.get().due, today(), 99).filter(__MANY__ ? (id) => !used.has(id) && pool.some((li) => li.dataset.recall === id) : (id) => !used.has(id));
    let picks = due.slice(0, 3).map((id) => pool.find((li) => li.dataset.recall === id)).filter(Boolean);
    if (due.length) sub.replaceChildren(label("practice.quickDue", { n: due.length }));
    if (picks.length < 3) {
      // With nothing due (or nothing saved), offer any three. Finished lessons come first.
      const done = store.get().done;
      const rest = pool.filter((li) => !used.has(li.dataset.recall) && !picks.includes(li));
      const order = rest.map((li) => [li, (done[li.dataset.lesson] ? 0 : 1) + Math.random()]).sort((a, b) => a[1] - b[1]).map((x) => x[0]);
      picks = picks.concat(order.slice(0, 3 - picks.length));
    }
    list.replaceChildren(...picks.map((li) => { used.add(li.dataset.recall); const c = li.cloneNode(true); $("details", c).open = false; return c; }));
    $("[data-quick-more]", quick).hidden = used.size >= pool.length;
  };
  deal();
  $("[data-quick-more]", quick).addEventListener("click", () => { deal(); $("summary", list)?.focus(); });
}

// ---- search -----------------------------------------------------------------------------------------
export function initSearch() {
  const box = $("[data-search]"); if (!box) return;
  const input = $("input", box), out = $("[data-search-out]", box), results = $("[data-search-results]", box), clear = $("[data-search-clear]", box);
  let index = null, timer = 0;
  const norm = (s) => s.toLowerCase().normalize("NFKD").replace(/[̀-ͯ‘’'`]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
  const run = async () => {
    const q = norm(input.value); clear.hidden = !input.value;
    if (q.length < 2) { results.replaceChildren(); out.replaceChildren(); return; }
    try { index ??= await fetch(C.search).then((r) => r.json()); } catch { return; }
    const tokens = q.split(" ").filter(Boolean).map((tok) => { const group = index.aliases.find((g) => g.includes(tok)); return group ?? [tok]; });
    const scored = [];
    for (const it of index.items) {
      const title = norm(it.t), words = ` ${it.w} `;
      let score = 0;
      const all = tokens.every((alts) => alts.some((a) => { if (` ${title} `.includes(` ${a}`)) { score += 3; return true; } if (words.includes(` ${a}`)) { score += 1; return true; } return false; }));
      if (all) scored.push([score + (it.k === "lesson" ? 0.5 : 0), it]);
    }
    scored.sort((a, b) => b[0] - a[0]);
    const top = scored.slice(0, 12).map(([, it]) => el("li", {}, el("a", { href: it.u }, Object.assign(label(`explore.kind.${it.k}`), { className: "sr-k" }), el("span", { className: "sr-t", lang: "en", dir: "ltr", textContent: it.t }), it.x ? el("span", { className: "sr-x", lang: "en", dir: "ltr", textContent: it.x }) : null)));
    results.replaceChildren(...top);
    out.replaceChildren(scored.length ? label("explore.results", { n: scored.length }) : label("explore.none"));
  };
  input.addEventListener("input", () => { clearTimeout(timer); timer = setTimeout(run, 150); });
  clear.addEventListener("click", () => { input.value = ""; run(); input.focus(); });
}

// ---- unit check: what the five answers show -----------------------------------------------------------
export function initCheck() {
  const page = $("article.check[data-check]"); if (!page) return;
  const out = $("[data-check-out]", page); const items = $$(".check-item", page); const seen = new Map();
  page.addEventListener("school:answer", (e) => {
    const d = e.detail; const li = e.target.closest(".check-item"); if (!li || seen.has(li)) return;
    seen.set(li, d.own);
    if (d.outcome) store.update((s) => { s.out[d.outcome] = addAttempt(s.out[d.outcome], { context: d.id, own: d.own, app: li.dataset.kind === "apply", day: today() }); });
    const own = [...seen.values()].filter(Boolean).length, helped = seen.size - own;
    out.replaceChildren(label("fb.checkScore", { own, total: items.length }), ...(helped ? [" ", label("fb.checkHelp", { n: helped })] : []));
    if (seen.size === items.length && store.getMode() !== "none") store.update((s) => { s.checks[page.dataset.check] = today(); });
  });
}

export function initPrint() { document.addEventListener("click", (e) => { if (e.target.closest("[data-print]")) window.print(); }); }
export { t, applyUi };
