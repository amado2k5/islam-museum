// The page. It asks the engine (engine.js, same folder) and draws what comes back. The question is kept after the # of
// the address, which a browser never sends to a server; what the browser fetches are pieces of the index.
import { createEngine } from "./engine/engine.js";
import { EXAMPLES } from "./examples.js";
import { honour } from "./honour.js";

const $ = (id) => document.getElementById(id), base = new URL(".", import.meta.url);
const el = (tag, props = {}, ...kids) => { const n = document.createElement(tag); for (const [k, v] of Object.entries(props)) if (v !== undefined && v !== false) k === "class" ? (n.className = v) : k === "on" ? n.addEventListener("click", v) : n.setAttribute(k, v === true ? "" : v); n.append(...kids.filter((k) => k !== null && k !== undefined && k !== false)); return n; };
const get = async (p) => { const r = await fetch(new URL(`i/${p}`, base)); if (!r.ok) throw new Error(`${p}: ${r.status}`); return r; };
const kept = new Map(), keep = (p, read) => { if (!kept.has(p)) { if (kept.size > 400) kept.delete(kept.keys().next().value); kept.set(p, read().catch((e) => { kept.delete(p); throw e; })); } return kept.get(p); };
const engine = createEngine({ json: (p) => keep(p, async () => (await get(p)).json()), bytes: (p) => keep(p, async () => new Uint8Array(await (await get(p)).arrayBuffer())) });

// ---- the museum's text: [[id|label]] is a link to a card
const SEG = { question: "questions", exhibit: "exhibits" };
const cardUrl = (id) => { const [c, s] = id.split("/"); if (c === "theory") return `https://theory.islam.museum/${/^[a-z]\d\d$/.test(s) ? "steps/" : ""}${s}/`; return `https://islam.museum/en/${SEG[c] ?? c}/${s}/`; };
function rich(text, state) {
  const out = []; let at = 0;
  for (const m of text.matchAll(/\[\[([^\]|]+)\|([^\]]*)\]\]/g)) { out.push(honour(text.slice(at, m.index), state, m[2])); out.push(el("a", { href: cardUrl(m[1]) }, m[2])); at = m.index + m[0].length; }
  out.push(honour(text.slice(at), state, ""));
  return out;
}
const KIND = { "islam.museum": "Museum", "university.islam.museum": "University", "school.islam.museum": "School", "theory.islam.museum": "Theory" };
const source = (c) => el("a", { class: "from", href: c.url }, el("span", { class: `site s-${KIND[c.site].toLowerCase()}` }, KIND[c.site]), el("span", { class: "name" }, c.label), el("span", { class: "url" }, c.url.replace(/^https:\/\//, "")));
const cites = (list) => { const l = list.filter((c, i) => list.findIndex((x) => x.title === c.title && x.at === c.at) === i); return l.length ? el("p", { class: "cites" }, `Source${l.length > 1 ? "s" : ""}: `, l.map((c) => (c.at ? `${c.title} (${c.at})` : c.title)).join("; ")) : null; };

function passage(p, lead) {
  const state = { done: false, other: p.card.otherProphet }, body = el("p", { class: "text" });
  p.sentences.forEach((s, i) => { if (i) body.append(" "); const r = rich(s, state); i === p.key && p.sentences.length > 1 && lead ? body.append(el("mark", {}, ...r)) : body.append(...r); });
  return el("article", { class: lead ? "lead" : "also" }, p.asks && el("p", { class: "asks" }, p.asks), body, source(p.card), cites(p.cites));
}
const chip = (q) => el("button", { type: "button", class: "chip", on: () => go(q) }, q);
const TITLE = { high: "Answer", good: "Answer", partial: "The closest passages found", parts: "No single page answers all of this. These cover its parts", none: "The museum does not have an answer to this" };

/** A new GitHub issue, filled in. Nothing is sent until the reader opens it and presses GitHub's own button. */
const report = (q = "", r) => `https://github.com/amado2k5/islam-museum/issues/new?${new URLSearchParams({ title: q ? `Ask: ${q}` : "Ask islam.museum: ", body: `${q ? `**Question:** ${q}\n**Page:** https://ask.islam.museum/#${new URLSearchParams({ q })}\n**It showed:** ${TITLE[r.confidence]}${r.passages[0] ? `, first ${r.passages[0].card.url}` : ""}\n\n` : ""}**What is wrong, or missing?**\n\n\n**Screenshot (optional):** paste it here, or drag the picture into this box.\n` })}`;
const reportLine = (q, r) => el("p", { class: "report" }, el("a", { href: report(q, r), target: "_blank", rel: "noopener" }, "Report a problem with this answer"), " Opens GitHub with your question filled in. You need a free account, and the report is public. You can add a screenshot there.");

function draw(r) {
  const box = $("answer"), kids = [];
  if (r.notes.includes("crisis")) {
    kids.push(el("h2", {}, "Please talk to someone now"), el("p", { class: "big" }, "If you may hurt yourself, call your local emergency number, or tell someone near you right away. You do not have to carry this alone."), el("p", {}, "Free helplines in many countries are listed at ", el("a", { href: "https://findahelpline.com/" }, "findahelpline.com"), ". In the United States and Canada, call or text 988."));
    box.replaceChildren(...kids); return;
  }
  kids.push(el("p", { class: "youasked" }, r.question), el("h2", {}, TITLE[r.confidence]));
  if (r.confidence === "none") {
    const near = r.cards.length ? r.cards : r.passages.map((p) => ({ ...p.card })).slice(0, 4);
    if (near.length) kids.push(el("p", {}, "These cards are the nearest it has."), el("ul", { class: "cards" }, ...near.map((c) => el("li", {}, source(c)))));
    kids.push(el("p", { class: "tip" }, "It helps to use a full name, or to ask one thing at a time."));
  } else {
    const facts = r.facts.map((f) => el("article", { class: "lead fact" }, el("p", { class: "big" }, ...rich(f.text, { done: false, other: f.card.otherProphet })), source(f.card)));
    const [first, ...rest] = r.passages;
    kids.push(...facts); if (first && !facts.length) kids.push(passage(first, true));
    const others = facts.length ? r.passages.slice(0, 4) : rest.slice(0, 4);
    // a question in several steps: each step, and the card it was read from
    if (r.steps?.length) kids.push(el("h3", {}, facts.length ? "How the answer was reached" : "What the records do say, step by step"), el("ol", { class: "chain" }, ...r.steps.map((s) => el("li", {}, el("p", {}, ...rich(s.text, { done: false, other: s.card.otherProphet })), source(s.card)))));
    if (r.notes.includes("ruling")) kids.push(el("p", { class: "note" }, "This reports what the sources say. It is not a ruling for your own case; for that, ask a qualified scholar."));
    if (others.length) kids.push(el("h3", {}, "More from the four sites"), el("div", { class: "grid" }, ...others.map((p) => passage(p, false))));
    const alt = r.cards.filter((c) => !c.picked && ![r.facts[0]?.card.id, first?.card.id].includes(c.id)).slice(0, 4);
    if (r.notes.includes("others") && alt.length) kids.push(el("h3", {}, "Did you mean someone else?"), el("ul", { class: "cards" }, ...alt.map((c) => el("li", {}, source(c)))));
  }
  if (r.followups.length) kids.push(el("h3", {}, "Ask next"), el("div", { class: "chips" }, ...r.followups.map(chip)));
  kids.push(reportLine(r.question, r));
  box.replaceChildren(...kids);
}

let turn = 0;
async function run(q) {
  const mine = ++turn, box = $("answer");
  document.body.classList.add("asked"); box.hidden = false; box.setAttribute("aria-busy", "true"); box.classList.add("busy"); $("status").textContent = "Looking through the four sites";
  if (!box.childElementCount) box.replaceChildren(el("p", { class: "youasked" }, q), el("p", { class: "wait" }, "Looking through the four sites"));
  try {
    const r = await engine.ask(q); if (mine !== turn) return;
    draw(r); document.title = `${q} | Ask islam.museum`; $("status").textContent = TITLE[r.confidence]; box.focus({ preventScroll: true });
    if (box.getBoundingClientRect().top > innerHeight * 0.6) box.scrollIntoView({ block: "start" });
  } catch {
    if (mine !== turn) return;
    box.replaceChildren(el("h2", {}, "The answer could not be loaded"), el("p", {}, "Part of the index did not arrive. Check your connection and ask again."), el("div", { class: "chips" }, chip(q))); $("status").textContent = "The answer could not be loaded";
  }
  box.removeAttribute("aria-busy"); box.classList.remove("busy");
}
const fromHash = () => { try { return new URLSearchParams(location.hash.slice(1)).get("q")?.slice(0, 300).trim() ?? ""; } catch { return ""; } };
function go(q) { const h = `#${new URLSearchParams({ q })}`; if (location.hash === h) run(q); else location.hash = h; }
function show() { const q = fromHash(); if (q) { $("q").value = q; run(q); } else { turn++; $("answer").hidden = true; $("answer").replaceChildren(); document.body.classList.remove("asked"); $("q").value = ""; document.title = "Ask islam.museum"; } }
addEventListener("hashchange", show);
$("form").addEventListener("submit", (e) => { e.preventDefault(); const q = $("q").value.trim(); if (q) go(q); else $("q").focus(); });

// ---- the examples: rows of questions drifting past, each a button. A reader who asked for stillness gets a still list.
{
  const still = matchMedia("(prefers-reduced-motion: reduce)"), rows = $("rows"), n = Math.ceil(EXAMPLES.length / 3);
  for (let r = 0; r < 3; r++) {
    const list = EXAMPLES.slice(r * n, (r + 1) * n), set = (copy) => el("ul", copy ? { "aria-hidden": "true" } : {}, ...list.map((q) => { const li = el("li", {}, chip(q)); if (copy) li.firstChild.tabIndex = -1; return li; }));
    rows.append(el("div", { class: "row" }, el("div", { class: "drift" }, set(false), set(true))));
  }
  $("examples").hidden = false;
  const pause = $("pause"), set = (p) => { document.body.classList.toggle("paused", p); pause.setAttribute("aria-pressed", String(p)); };
  pause.addEventListener("click", () => set(!document.body.classList.contains("paused")));
  // the question box types an example of its own while nobody is using it
  const box = $("q"), idle = "Type your question"; let k = 0, i = 0, wait = 8;
  setInterval(() => {
    if (still.matches || document.hidden || document.body.matches(".paused, .asked") || box.value || document.activeElement === box) { if (box.placeholder !== idle) box.placeholder = idle; i = 0; wait = 8; return; }
    if (wait > 0) { wait--; return; }
    const q = EXAMPLES[k % EXAMPLES.length]; i++; box.placeholder = q.slice(0, i);
    if (i >= q.length) { k += 5; i = 0; wait = 40; }
  }, 55);
}
for (const b of document.querySelectorAll("[data-copy]")) { const said = b.textContent, from = $(b.dataset.copy); b.addEventListener("click", async () => { try { await navigator.clipboard.writeText(from.textContent); b.textContent = "Copied"; $("status").textContent = "Copied"; } catch { getSelection().selectAllChildren(from); } setTimeout(() => { b.textContent = said; $("status").textContent = ""; }, 2500); }); }
$("q").addEventListener("focus", () => engine.open().catch(() => {}), { once: true });
show();
