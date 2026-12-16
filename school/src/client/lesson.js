// One step at a time, with a visible count, Back and Next, a contents list and a working browser
// Back button. Every step is in the HTML, so without this script the lesson is one long page.
import { t, label } from "./i18n.js";
import * as store from "./store.js";
import { addAttempt, today } from "./evidence.js";

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

export function initLesson() {
  const lesson = $("article.lesson[data-lesson]");
  if (!lesson) return;
  const id = lesson.dataset.lesson, outcome = lesson.dataset.outcome;
  const steps = $$(":scope > .step", lesson);
  const bar = $(".lesson-bar"), count = $("[data-step-count]", bar), nextBtn = $('[data-lb="next"]', bar);
  const contents = $("#lesson-contents"), help = $("#lesson-help");
  let current = null;
  const attempts = { tried: false, own: false };

  const stepFor = (hash) => {
    const target = hash && document.getElementById(decodeURIComponent(hash.replace(/^#/, "")));
    return target ? target.closest(".step") : null;
  };
  const markContents = () => {
    for (const a of $$("[data-go]", document).filter((x) => x.closest(".contents-list"))) {
      const is = a.dataset.go === current.id;
      if (is) a.setAttribute("aria-current", "step"); else a.removeAttribute("aria-current");
    }
  };

  function show(step, { push = false, focus = false, target = null } = {}) {
    if (!step) return;
    current = step;
    for (const s of steps) s.classList.toggle("is-current", s === step);
    const n = steps.indexOf(step) + 1, real = steps.length - 1; // the last "step" is the finish panel
    const last = step.id === "finish";
    count.replaceChildren(last ? label("lesson.endShort") : label("lesson.stepOf", { n, total: real }));
    nextBtn.firstElementChild.replaceWith(label(last ? "lesson.nextLesson" : "lesson.next"));
    for (const a of $$(`.contents-list [data-go="${step.id}"]`)) a.classList.add("is-done");
    markContents();
    if (push && location.hash !== `#${step.id}`) history.pushState({ step: step.id }, "", `#${step.id}`);
    if (focus) {
      const el = target ?? $("h2", step);
      if (el && !el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
      el?.focus({ preventScroll: true });
      const top = (target ?? (step === steps[0] ? lesson : step)).getBoundingClientRect().top + window.scrollY - 12;
      window.scrollTo({ top: Math.max(0, top), behavior: "instant" });
    }
    store.update((s) => { s.at = { l: id, s: step.id }; s.seen[id] = 1; });
    if (last) finished();
    document.dispatchEvent(new CustomEvent("school:step", { detail: { step: step.id } }));
  }

  function finished() {
    const note = $("[data-evidence-note]", lesson);
    note.replaceChildren(label(attempts.own ? "fb.ownWork" : attempts.tried ? "fb.withHelp" : "fb.notTried", undefined, "p"));
    record();
    if (store.getMode() === "none") {
      if (!store.isBlocked() && !$("[data-memory-ask]", lesson)) {
        const ask = document.createElement("div"); ask.dataset.memoryAsk = ""; ask.className = "evidence-note";
        const row = document.createElement("p"); row.className = "btn-row";
        for (const [m, key] of [["local", "memory.remember"], ["session", "memory.without"]]) {
          const b = document.createElement("button"); b.type = "button"; b.className = "btn btn-small"; b.append(label(key));
          b.addEventListener("click", () => { const now = store.setMode(m); ask.replaceChildren(label(now === "local" ? "memory.stateLocal" : now === "session" ? "memory.stateSession" : "memory.blocked", undefined, "p")); });
          row.append(b, " ");
        }
        ask.append(label("memory.ask", undefined, "p"), row);
        note.after(ask);
      }
    }
  }
  // A lesson is "finished" when the learner reached the end and tried the last task (or looked at its answer).
  function record() {
    const day = today();
    store.update((s) => {
      s.seen[id] = 1; s.at = { l: id, s: "finish" };
      if (attempts.tried && !s.done[id]) { s.done[id] = day; for (const r of (lesson.dataset.recall || "").split(" ").filter(Boolean)) if (!s.due[r]) s.due[r] = [day + 1, 0]; }
    });
  }

  lesson.addEventListener("school:answer", (e) => {
    const d = e.detail;
    if (d.evidence !== "independent") return;
    attempts.tried = true; attempts.own = attempts.own || d.own;
    if (d.outcome) store.update((s) => { s.out[d.outcome] = addAttempt(s.out[d.outcome], { context: d.id, own: d.own, app: d.app, day: today() }); });
    if (current?.id === "finish") finished();
  });

  // Start in step mode. The saved place is used only when the address names no step.
  lesson.dataset.mode = "steps";
  const saved = store.get().at;
  const start = stepFor(location.hash) ?? (saved && saved.l === id ? document.getElementById(saved.s) : null) ?? steps[0];
  const hashTarget = location.hash ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null;
  show(start.closest(".step") ?? steps[0], { focus: !!location.hash, target: hashTarget && !hashTarget.classList.contains("step") ? hashTarget : null });

  const go = (stepId, opts = {}) => { const step = document.getElementById(stepId); if (step) show(step, { push: true, focus: true, ...opts }); };
  document.addEventListener("click", (e) => {
    const el = e.target.closest("[data-go]");
    if (!el) return;
    e.preventDefault();
    if (contents.open) contents.close();
    go(el.dataset.go);
  });
  window.addEventListener("popstate", () => { const step = stepFor(location.hash) ?? steps[0]; const tgt = location.hash ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null; show(step, { focus: true, target: tgt && !tgt.classList.contains("step") ? tgt : null }); });
  // A link to something inside another step (for example "Back to the choices") opens that step first.
  window.addEventListener("hashchange", () => { const step = stepFor(location.hash); if (step && step !== current) show(step, { focus: true, target: document.getElementById(decodeURIComponent(location.hash.slice(1))) }); });

  nextBtn.addEventListener("click", () => {
    const i = steps.indexOf(current);
    if (i < steps.length - 1) return go(steps[i + 1].id);
    const next = $('.next-choices a[rel="next"]', lesson) ?? $(".next-choices a", lesson);
    if (next) next.click();
  });
  $('[data-lb="contents"]', bar).addEventListener("click", () => { contents.showModal(); ($('[aria-current="step"]', contents) ?? $("a", contents))?.focus(); });
  $('[data-lb="help"]', bar).addEventListener("click", () => help.showModal());
  for (const d of [contents, help]) d.addEventListener("click", (e) => { if (e.target === d) d.close(); }); // a tap outside closes it
  $("[data-all-steps]", contents).addEventListener("change", (e) => {
    lesson.dataset.mode = e.target.checked ? "all" : "steps";
    if (!e.target.checked) show(current);
  });
}
export { t };
