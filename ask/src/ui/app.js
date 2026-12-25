// The page. It asks the engine (engine.js, same folder) and draws what comes back. The question is kept after the # of
// the address, which a browser never sends to a server; what the browser fetches are pieces of the index.
//
// The page is made once in each of the seven languages (tools/site.mjs). A question is answered in the language it is
// written in, whatever the page's own: the words around the answer (text/<lang>.js), the rules for reading the question
// (engine/lang/<lang>.js) and the index (i/, i/<lang>/) are fetched when they are first needed.
import { createEngine, urlOf } from "./engine/engine.js";
import { RTL, languageOf } from "./engine/lang/list.js";
import { honour } from "./honour.js";
import { remoteEmbed, waker } from "./engine/deep.js";

const $ = (id) => document.getElementById(id), base = new URL(".", import.meta.url);
const el = (tag, props = {}, ...kids) => { const n = document.createElement(tag); for (const [k, v] of Object.entries(props)) if (v !== undefined && v !== false) k === "class" ? (n.className = v) : k === "on" ? n.addEventListener("click", v) : n.setAttribute(k, v === true ? "" : v); n.append(...kids.filter((k) => k !== null && k !== undefined && k !== false)); return n; };
const get = async (p) => { const r = await fetch(new URL(`i/${p}`, base)); if (!r.ok) throw new Error(`${p}: ${r.status}`); return r; };
const kept = new Map(), keep = (p, read) => { if (!kept.has(p)) { if (kept.size > 400) kept.delete(kept.keys().next().value); kept.set(p, read().catch((e) => { kept.delete(p); throw e; })); } return kept.get(p); };
// An English question's numbers from the model's server, where the release has them (engine/deep.js falls back if not).
let waitingOnModel = 0;
const post = (body, signal) => fetch("/embed", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body), signal });
const embed = remoteEmbed(async (q, signal) => {
  waitingOnModel++;
  try { const r = await post({ q, r: base.pathname.split("/")[2] }, signal); if (!r.ok) throw new Error(`/embed: ${r.status}`); return (await r.json()).v; } finally { waitingOnModel--; }
});
const HERE = document.documentElement.lang, once = (make) => { const had = new Map(); return (l) => { if (!had.has(l)) had.set(l, make(l).catch((e) => { had.delete(l); throw e; })); return had.get(l); }; };
const textOf = once(async (l) => (await import(`./text/${l}.js`)).default);
const engineOf = once(async (l) => { const dir = l === "en" ? "" : `${l}/`, pack = (await import(`./engine/lang/${l}.js`)).default; return createEngine({ pack, embed: l === "en" ? embed : undefined, json: (p) => keep(dir + p, async () => (await get(dir + p)).json()), bytes: (p) => keep(dir + p, async () => new Uint8Array(await (await get(dir + p)).arrayBuffer())) }); });
const P = await textOf(HERE); // the page's own words
let T = P, lang = HERE; // those of the answer on show
const speak = (node, l) => { node.lang = l; node.dir = RTL.includes(l) ? "rtl" : "ltr"; return node; };

// ---- the museum's text: [[id|label]] is a link to a card
function rich(text, state, l = lang) {
  const out = []; let at = 0;
  for (const m of text.matchAll(/\[\[([^\]|]+)\|([^\]]*)\]\]/g)) { out.push(honour(text.slice(at, m.index), state, m[2], l)); out.push(el("a", { href: urlOf(m[1], l) }, m[2])); at = m.index + m[0].length; }
  out.push(honour(text.slice(at), state, "", l));
  return out;
}
const KIND = { "islam.museum": "museum", "university.islam.museum": "university", "school.islam.museum": "school", "theory.islam.museum": "theory" };
const source = (c) => el("a", { class: "from", href: c.url }, el("span", { class: `site s-${KIND[c.site]}` }, T[KIND[c.site]]), el("span", { class: "name", dir: "auto" }, c.label), el("span", { class: "url", dir: "ltr" }, c.url.replace(/^https:\/\//, "")));
const cites = (list) => { const l = list.filter((c, i) => list.findIndex((x) => x.title === c.title && x.at === c.at) === i); return l.length ? el("p", { class: "cites" }, `${l.length > 1 ? T.sources : T.source}: `, ...l.flatMap((c, i) => [i ? "; " : null, el("bdi", {}, c.at ? `${c.title} (${c.at})` : c.title)])) : null; };

function passage(p, lead, l = lang) {
  const state = { done: false, other: p.card.otherProphet }, body = el("p", { class: "text" });
  p.sentences.forEach((s, i) => { if (i) body.append(" "); const r = rich(s, state, l); i === p.key && p.sentences.length > 1 && lead ? body.append(el("mark", {}, ...r)) : body.append(...r); });
  return el("article", { class: lead ? "lead" : "also" }, p.asks && el("p", { class: "asks" }, p.asks), body, source(p.card), cites(p.cites));
}
const chip = (q) => el("button", { type: "button", class: "chip", dir: "auto", on: () => go(q) }, q);
const title = (r) => ({ high: T.answer, good: T.answer }[r.confidence] ?? T[r.confidence]);

/** A new GitHub issue, filled in. Nothing is sent until the reader opens it and presses GitHub's own button. */
const report = (q, r) => `https://github.com/amado2k5/islam-museum/issues/new?${new URLSearchParams({ title: `Ask: ${q}`, body: `**${T.r_q}** ${q}\n**${T.r_page}** ${location.origin}${location.pathname}#${new URLSearchParams({ q })}\n**${T.r_showed}** ${title(r)}${r.passages[0] ? ` ${r.passages[0].card.url}` : ""}\n\n**${T.r_wrong}**\n\n\n**${T.r_shot}** ${T.r_shothow}\n` })}`;
const reportLine = (q, r) => el("p", { class: "report" }, el("a", { href: report(q, r), target: "_blank", rel: "noopener" }, T.rep), ` ${T.repnote}`);

/** Nothing in this language on the card the question means: its English text, said to be so. */
async function untranslated(r, engine) {
  const card = r.facts[0]?.card ?? r.cards.find((c) => c.picked); if (!card || (await engine.read(card.id))?.passages.length) return null;
  const en = await (await engineOf("en")).read(card.id); if (!en?.passages.length) return null;
  return [el("h3", {}, T.untranslated), speak(el("div", { class: "grid" }, ...en.passages.slice(0, 2).map((p) => passage({ ...p, card: en.card, sentences: [p.text], key: -1 }, false, "en"))), "en")];
}
/** The school, and most of the university, is written in English only: the subject is looked up there when the reader asks for it. */
function englishToo(r) {
  const subject = (r.facts[0]?.card ?? r.cards.find((c) => c.picked) ?? r.passages[0]?.card)?.english; if (!subject) return null;
  const mine = turn, place = el("div", {}), button = el("button", { type: "button", class: "chip", on: async () => {
    button.disabled = true; let list = [];
    try { list = (await (await engineOf("en")).ask(subject)).passages; } catch { button.disabled = false; return; }
    if (mine !== turn) return;
    const other = list.filter((p) => ["university.islam.museum", "school.islam.museum"].includes(p.card.site)), show = [...other, ...list.filter((p) => !other.includes(p))].slice(0, 4);
    place.replaceChildren(el("h3", {}, show.length ? T.englishhead : T.englishnone), speak(el("div", { class: "grid" }, ...show.map((p) => passage(p, false, "en"))), "en")); button.parentNode.hidden = true;
  } }, T.english);
  return [el("p", { class: "english" }, button, " ", T.englishnote), place];
}

function draw(r, extra) {
  const box = $("answer"), kids = [];
  if (r.notes.includes("crisis")) {
    kids.push(el("h2", {}, T.crisis), el("p", { class: "big" }, T.crisis1), el("p", {}, T.crisis2.split("{link}")[0], el("a", { href: "https://findahelpline.com/", dir: "ltr" }, "findahelpline.com"), T.crisis2.split("{link}")[1]));
    box.replaceChildren(...kids); return;
  }
  kids.push(el("p", { class: "youasked", dir: "auto" }, r.question), el("h2", {}, title(r)));
  if (r.confidence === "none") {
    const near = r.cards.length ? r.cards : r.passages.map((p) => ({ ...p.card })).slice(0, 4);
    if (near.length) kids.push(el("p", {}, T.near), el("ul", { class: "cards" }, ...near.map((c) => el("li", {}, source(c)))));
    if (extra) kids.push(...extra);
    kids.push(el("p", { class: "tip" }, T.tip));
  } else {
    const facts = r.facts.map((f) => el("article", { class: "lead fact" }, el("p", { class: "big" }, ...rich(f.text, { done: false, other: f.card.otherProphet })), source(f.card)));
    const [first, ...rest] = r.passages;
    kids.push(...facts); if (first && !facts.length) kids.push(passage(first, true));
    const others = facts.length ? r.passages.slice(0, 4) : rest.slice(0, 4);
    // a question in several steps: each step, and the card it was read from
    if (r.steps?.length) kids.push(el("h3", {}, facts.length ? T.reached : T.stepby), el("ol", { class: "chain" }, ...r.steps.map((s) => el("li", {}, el("p", {}, ...rich(s.text, { done: false, other: s.card.otherProphet })), source(s.card)))));
    if (r.notes.includes("ruling")) kids.push(el("p", { class: "note" }, T.ruling));
    if (extra) kids.push(...extra);
    if (others.length) kids.push(el("h3", {}, T.more), el("div", { class: "grid" }, ...others.map((p) => passage(p, false))));
    const alt = r.cards.filter((c) => !c.picked && ![r.facts[0]?.card.id, first?.card.id].includes(c.id)).slice(0, 4);
    if (r.notes.includes("others") && alt.length) kids.push(el("h3", {}, T.others), el("ul", { class: "cards" }, ...alt.map((c) => el("li", {}, source(c)))));
  }
  if (r.followups.length) kids.push(el("h3", {}, T.next), el("div", { class: "chips" }, ...r.followups.map(chip)));
  if (lang !== "en") kids.push(...(englishToo(r) ?? []));
  kids.push(reportLine(r.question, r));
  box.replaceChildren(...kids);
}

let turn = 0;
async function run(q) {
  const mine = ++turn, box = $("answer"), to = languageOf(q, HERE);
  document.body.classList.add("asked"); box.hidden = false; box.setAttribute("aria-busy", "true"); box.classList.add("busy"); $("status").textContent = P.wait;
  if (!box.childElementCount) box.replaceChildren(el("p", { class: "youasked", dir: "auto" }, q), el("p", { class: "wait" }, P.wait));
  // a line of its own while waiting, above an earlier answer too; it says more if the model is slow to wake
  const waiting = (text) => { if (mine !== turn) return; let w = box.querySelector(":scope > .wait"); if (!w) box.prepend((w = el("p", { class: "wait" }))); w.textContent = text; $("status").textContent = text; };
  waiting(P.wait);
  const timers = [[1200, P.waking], [6000, P.slow]].map(([ms, text]) => setTimeout(() => { if (waitingOnModel) waiting(text); }, ms));
  try {
    const [words, engine] = await Promise.all([textOf(to), engineOf(to)]), r = await engine.ask(q), before = T; T = words;
    const extra = to === "en" || r.notes.includes("crisis") ? null : await untranslated(r, engine).catch(() => null); if (mine !== turn) { T = before; return; }
    lang = to; speak(box, to); draw(r, extra); document.title = `${q} | ${T.name}`; speak($("status"), to).textContent = title(r); box.focus({ preventScroll: true });
    if (box.getBoundingClientRect().top > innerHeight * 0.6) box.scrollIntoView({ block: "start" });
  } catch {
    if (mine !== turn) return;
    speak(box, HERE).replaceChildren(el("h2", {}, P.fail), el("p", {}, P.failp), el("div", { class: "chips" }, chip(q))); speak($("status"), HERE).textContent = P.fail;
  }
  timers.forEach(clearTimeout);
  box.querySelector(":scope > .wait")?.remove();
  box.removeAttribute("aria-busy"); box.classList.remove("busy");
}
const fromHash = () => { try { return new URLSearchParams(location.hash.slice(1)).get("q")?.slice(0, 300).trim() ?? ""; } catch { return ""; } };
function go(q) { const h = `#${new URLSearchParams({ q })}`; if (location.hash === h) run(q); else location.hash = h; }
// the same page in another language keeps the question
const carry = () => { for (const a of document.querySelectorAll(".tongues a")) a.hash = location.hash; };
function show() { carry(); const q = fromHash(); if (q) { $("q").value = q; run(q); } else { turn++; $("answer").hidden = true; $("answer").replaceChildren(); document.body.classList.remove("asked"); $("q").value = ""; document.title = P.name; } }
addEventListener("hashchange", show);
$("form").addEventListener("submit", (e) => { e.preventDefault(); const q = $("q").value.trim(); if (q) go(q); else $("q").focus(); });

// ---- the examples: rows of questions drifting past, each a button. A reader who asked for stillness gets a still list.
{
  const still = matchMedia("(prefers-reduced-motion: reduce)"), rows = $("rows"), n = Math.ceil(P.examples.length / 3);
  for (let r = 0; r < 3; r++) {
    const list = P.examples.slice(r * n, (r + 1) * n), set = (copy) => el("ul", copy ? { "aria-hidden": "true" } : {}, ...list.map((q) => { const li = el("li", {}, chip(q)); if (copy) li.firstChild.tabIndex = -1; return li; }));
    rows.append(el("div", { class: "row" }, el("div", { class: "drift" }, set(false), set(true))));
  }
  $("examples").hidden = false;
  const pause = $("pause"), set = (p) => { document.body.classList.toggle("paused", p); pause.setAttribute("aria-pressed", String(p)); };
  pause.addEventListener("click", () => set(!document.body.classList.contains("paused")));
  // the question box types an example of its own while nobody is using it
  const box = $("q"), idle = P.placeholder; let k = 0, i = 0, wait = 8;
  setInterval(() => {
    if (still.matches || document.hidden || document.body.matches(".paused, .asked") || box.value || document.activeElement === box) { if (box.placeholder !== idle) box.placeholder = idle; i = 0; wait = 8; return; }
    if (wait > 0) { wait--; return; }
    const q = P.examples[k % P.examples.length]; i++; box.placeholder = q.slice(0, i);
    if (i >= q.length) { k += 5; i = 0; wait = 40; }
  }, 55);
}
for (const b of document.querySelectorAll("[data-copy]")) { const said = b.textContent, from = $(b.dataset.copy); b.addEventListener("click", async () => { try { await navigator.clipboard.writeText(from.textContent); b.textContent = P.copied; $("status").textContent = P.copied; } catch { getSelection().selectAllChildren(from); } setTimeout(() => { b.textContent = said; $("status").textContent = ""; }, 2500); }); }
// The model's server sleeps when nobody asks. Wake it as the English page opens, and again when the reader comes back to
// the box after a while. It sends no question, and a release without the model just says no.
if (HERE === "en") { const rouse = waker(() => post({ warm: true })); rouse(); for (const t of ["focus", "input"]) $("q").addEventListener(t, rouse); }
show();
