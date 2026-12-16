// Questions and cases. The HTML already works without this script (answers and feedback open
// with native <details>); this adds checking, spoken status messages and the evidence note.
// Rules: no timer, no score, no penalty, never a retry loop. An answer given after a hint or
// after "Show me" counts as practice, and the page says so.
import { t, label } from "./i18n.js";

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

/** Write a status message into an activity's live region. `parts` are nodes or [key, args]. */
function say(out, state, verdictKey, ...parts) {
  out.dataset.state = state;
  out.replaceChildren();
  if (verdictKey) { const p = label(verdictKey, undefined, "p"); p.className = "verdict"; out.append(p); }
  for (const part of parts) {
    if (!part) continue;
    if (part instanceof Node) out.append(part);
    else { const p = Array.isArray(part) ? label(part[0], part[1], "p") : Object.assign(document.createElement("p"), { textContent: String(part) }); out.append(p); }
  }
}
/** A copy of a feedback paragraph (already safe HTML from the build), for the live region. */
function copyOf(el) { const p = document.createElement("p"); p.lang = "en"; p.dir = "ltr"; if (el) for (const n of el.childNodes) p.append(n.cloneNode(true)); return p; }
const emit = (el, name, detail) => el.dispatchEvent(new CustomEvent(name, { bubbles: true, detail }));

// ---- choose (and explain) ----------------------------------------------------------------------
function choice(act) {
  const stages = {}; // stage name: { tries, helped, right }
  const stageOf = (form) => (stages[form.dataset.stage] ??= { tries: 0, helped: false, right: false });
  const reason = $(":scope > .act-reason", act);
  const retry = $(":scope > .act-retry", act);

  const finish = (form) => {
    const name = form.dataset.stage;
    if (name === "main" && reason && !reason.classList.contains("is-open")) {
      reason.classList.add("is-open");
      return true; // the reason is the second half of the same answer
    }
    const parts = name === "retry" ? [stages.retry] : [stages.main, reason ? stages.reason : null].filter(Boolean);
    const own = parts.every((s) => s && s.right && !s.helped && s.tries === 0);
    emit(act, "school:answer", { id: act.dataset.id + (name === "retry" ? ":retry" : ""), outcome: act.dataset.outcome || "", evidence: act.dataset.evidence || "", own, app: true });
    if (name !== "retry" && retry) retry.open = retry.open || !own;
    return false;
  };

  for (const form of $$(".act-form", act).filter((f) => f.closest(".act") === act)) {
    const out = $(":scope > .act-out", form);
    const st = stageOf(form);
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const picked = $("input:checked", form);
      if (!picked) return say(out, "note", null, ["fb.chooseFirst"]);
      const opt = picked.closest(".opt");
      const fb = copyOf($(".fb-t", opt));
      if (picked.value === "unsure") {
        const hint = $(".hint", form); if (hint) hint.open = true;
        st.helped = true;
        return say(out, "note", null, fb);
      }
      if (opt.hasAttribute("data-correct")) {
        st.right = true; opt.classList.add("is-right");
        const more = finish(form);
        say(out, "right", "fb.yes", fb, more ? ["fb.reasonNext"] : null);
        if (more) $(".act-q2", reason)?.scrollIntoView({ block: "nearest" });
      } else {
        st.tries++; opt.classList.add("is-tried");
        say(out, "try", "fb.notYet", fb, [st.tries >= 2 ? "fb.simpler" : "fb.tryAgain"]);
        if (st.tries >= 2) { const hint = $(".hint", form); if (hint) hint.open = true; }
      }
    });
    $(".hint", form)?.addEventListener("toggle", (e) => { if (e.target.open && !st.right) st.helped = true; });
    $(".answer", form)?.addEventListener("toggle", (e) => {
      if (!e.target.open || st.right) return;
      st.helped = true; st.right = true;
      const more = finish(form);
      say(out, "shown", null, ["fb.shown"], more ? ["fb.reasonNext"] : null);
    });
  }
}

// ---- sort --------------------------------------------------------------------------------------
function sort(act) {
  const form = $(".act-form", act), out = $(":scope > .act-out", form);
  let tries = 0, helped = false;
  $(".hint", form)?.addEventListener("toggle", (e) => { if (e.target.open) helped = true; });
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const items = $$(".sort-item", form);
    if (items.some((it) => !$("input:checked", it))) return say(out, "note", null, ["fb.chooseFirst"]);
    let right = 0, firstWrong = null;
    for (const it of items) {
      const ok = it.dataset.answer.split(" ").includes($("input:checked", it).value);
      it.classList.toggle("is-right", ok); it.classList.toggle("is-look", !ok);
      const note = $(".item-out", it); note.hidden = true; note.replaceChildren();
      if (ok) right++; else firstWrong ??= it;
    }
    if (!firstWrong) {
      for (const it of items) { const note = $(".item-out", it); note.replaceChildren(...copyOf($(".fb-t", it)).childNodes); note.hidden = false; }
      say(out, "right", "fb.yes", ["fb.sortAll"]);
      emit(act, "school:answer", { id: act.dataset.id, outcome: act.dataset.outcome || "", evidence: act.dataset.evidence || "", own: tries === 0 && !helped, app: true });
    } else {
      tries++;
      // Show the first disputed item only, so the others are still the learner's to work out.
      const note = $(".item-out", firstWrong); note.replaceChildren(...copyOf($(".fb-t", firstWrong)).childNodes); note.hidden = false;
      const which = document.createElement("p"); which.lang = "en"; which.append(label("fb.sortFirst"), " ", $("legend", firstWrong).textContent);
      say(out, "try", "fb.notYet", ["fb.sortScore", { right, total: items.length }], which);
    }
  });
}

// ---- order -------------------------------------------------------------------------------------
function order(act) {
  const form = $(".act-form", act), out = $(":scope > .act-out", form), list = $(".order-list", form);
  const orders = JSON.parse(act.dataset.orders);
  let tries = 0, helped = false;
  const refresh = () => { const items = $$(".order-item", list); items.forEach((li, i) => { $('[data-move="up"]', li).disabled = i === 0; $('[data-move="down"]', li).disabled = i === items.length - 1; }); };
  refresh();
  list.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-move]"); if (!btn) return;
    const li = btn.closest(".order-item"); const up = btn.dataset.move === "up";
    const other = up ? li.previousElementSibling : li.nextElementSibling; if (!other) return;
    if (up) list.insertBefore(li, other); else list.insertBefore(other, li);
    refresh();
    const items = $$(".order-item", list);
    // Keep the keyboard on the item that moved, on whichever arrow can still be used.
    (btn.disabled ? $(`[data-move="${up ? "down" : "up"}"]`, li) : btn).focus();
    say(out, "note", null, ["fb.moved", { n: items.indexOf(li) + 1, total: items.length }]);
  });
  for (const sel of [".hint", ".answer"]) $(sel, form)?.addEventListener("toggle", (e) => { if (e.target.open) helped = true; });
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const items = $$(".order-item", list); const now = items.map((li) => li.dataset.item);
    items.forEach((li) => li.classList.remove("is-look"));
    if (orders.some((o) => o.join("|") === now.join("|"))) {
      say(out, "right", "fb.orderRight", copyOf($(".answer p", form)));
      emit(act, "school:answer", { id: act.dataset.id, outcome: act.dataset.outcome || "", evidence: act.dataset.evidence || "", own: tries === 0 && !helped, app: true });
    } else {
      tries++;
      // Compare with the accepted order that agrees for longest, and point at the first difference.
      const firstDiff = (o) => { const i = o.findIndex((id, k) => id !== now[k]); return i === -1 ? o.length : i; };
      const at = Math.max(...orders.map(firstDiff));
      items[at]?.classList.add("is-look");
      say(out, "try", "fb.notYet", ["fb.orderFirst", { n: at + 1 }]);
    }
  });
}

// ---- branching case, inspect ---------------------------------------------------------------------
function caseStudy(act) {
  for (const d of $$(":scope > .branches > .branch > details", act)) d.addEventListener("toggle", () => { if (d.open) d.parentElement.classList.add("is-seen"); });
  for (const a of $$(".branch-back a", act)) a.addEventListener("click", (e) => { e.preventDefault(); for (const d of $$(":scope > .branches > .branch > details", act)) d.open = false; const q = $(".act-q", act); q.focus(); q.scrollIntoView({ block: "start" }); });
}
function inspect(act) {
  const clues = $$(".clues details", act);
  const count = Object.assign(document.createElement("p"), { className: "clue-count" }); count.setAttribute("role", "status");
  act.append(count);
  const seen = new Set();
  for (const d of clues) d.addEventListener("toggle", () => { if (d.open) seen.add(d); count.replaceChildren(label("fb.clues", { n: seen.size, total: clues.length })); });
}

const KINDS = { choice, sort, order, case: caseStudy, inspect };

export function initActivities(root = document) {
  for (const act of $$(".act[data-act]", root)) { const fn = KINDS[act.dataset.act]; if (fn && !act.dataset.ready) { act.dataset.ready = "1"; fn(act); } }
}
export { t };
