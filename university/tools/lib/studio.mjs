// The lesson studio (B2 of the fifth independent review): load and check a studio packet, split its item bank so
// that no answer reaches a page before the learner commits, and write the studio's pages.
//
// A studio packet is a folder studio/<lesson-id>/ with lesson.yaml (steps, practice, sources) and bank.yaml (the
// assessment forms). The pages are built in the preview only: nothing here is reviewed, so a release carries none.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { parse } from "yaml";
import { UNI, forbidden, typedQuran } from "./lesson.mjs";
import { esc, json, md, inline } from "./render.mjs";
import { shell, dirOf, LANGS } from "./pages.mjs";

export const STUDIO_DIR = path.join(UNI, "studio");
const AVAILABILITY = ["fixture_only", "draft", "source_checked", "rights_cleared", "review_pending", "eligible_for_private_pilot"];
const RELATIONS = ["exact_excerpt", "paraphrase", "independent_evidence", "inference", "disagrees", "insufficient"];
const STEPS = ["S0", "S1", "S2", "S3", "S4", "S5", "S6"];
const OUTCOMES = ["O1", "O2", "O3", "O4", "calendar", "evidence", "research"];
const sha = (s) => crypto.createHash("sha256").update(s).digest("hex");
/** Canonical JSON (sorted keys), so a hash does not depend on the order fields were written in. */
export const canonical = (x) => (Array.isArray(x) ? `[${x.map(canonical).join(",")}]` : x && typeof x === "object" ? `{${Object.keys(x).sort().map((k) => JSON.stringify(k) + ":" + canonical(x[k])).join(",")}}` : JSON.stringify(x));
export const slugOf = (id) => id.toLowerCase();

export function listStudios(dir = STUDIO_DIR) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).filter((e) => e.isDirectory() && fs.existsSync(path.join(dir, e.name, "lesson.yaml"))).map((e) => e.name).sort();
}

export function loadStudio(slug, dir = STUDIO_DIR) {
  const base = path.join(dir, slug);
  const raw = { lesson: fs.readFileSync(path.join(base, "lesson.yaml"), "utf8"), bank: fs.readFileSync(path.join(base, "bank.yaml"), "utf8") };
  const lesson = parse(raw.lesson), bank = parse(raw.bank);
  const meta = {
    lesson_id: lesson.lesson_id, lesson_version: lesson.lesson_version, locale_content: lesson.content_locale,
    activity_version: sha(canonical({ steps: lesson.steps, practice: lesson.practice })).slice(0, 12),
    source_packet_hash: sha(canonical(lesson.sources)),
    source_packet_version: sha(canonical(lesson.sources)).slice(0, 12),
    bank_version: bank.bank_version, form: (lesson.steps.find((s) => s.id === "S5") || {}).form || "C",
  };
  return { slug, base, raw, lesson, bank, meta };
}

/** Every rule the packet must meet. Returns a list of problems; empty means it may be built. */
export function checkStudio(st) {
  const e = [];
  const { lesson: L, bank: B, raw } = st;
  for (const [name, text] of Object.entries(raw)) { for (const p of forbidden(text)) e.push(`${name}.yaml: ${p}`); const q = typedQuran(text); if (q) e.push(`${name}.yaml: typed Qur'an text: ${q}`); }
  if (!/^[A-Z]{3}\d{3}-\d\d-\d\d$/.test(L.lesson_id || "")) e.push("lesson_id must look like ISL101-01-01");
  if (slugOf(L.lesson_id || "") !== st.slug) e.push(`folder ${st.slug} does not match lesson_id ${L.lesson_id}`);
  if (!/^\d+\.\d+\.\d+$/.test(L.lesson_version || "")) e.push("lesson_version must be MAJOR.MINOR.PATCH");
  if (!AVAILABILITY.includes(L.availability)) e.push(`availability ${L.availability} is not one of ${AVAILABILITY.join(", ")}`);
  if (L.content_locale !== "en") e.push("content_locale: only en content exists; say so rather than claim another");
  const ids = (L.steps || []).map((s) => s.id);
  if (ids.join() !== STEPS.join()) e.push(`steps must be ${STEPS.join(", ")} in order`);
  const mins = (L.steps || []).reduce((a, s) => a + (s.minutes || 0), 0);
  if (mins !== L.minutes) e.push(`step minutes add up to ${mins}, not ${L.minutes}`);
  // Sources: every reference resolves; a missing source is a build failure, never an empty citation box.
  const src = new Map((L.sources || []).map((s) => [s.id, s]));
  for (const s of L.sources || []) { if (!AVAILABILITY.includes(s.availability)) e.push(`source ${s.id}: availability ${s.availability}`); for (const k of ["title", "type", "version", "rights", "limitations"]) if (!s[k]) e.push(`source ${s.id}: ${k} missing`); }
  const refs = new Set([...(L.sources_from_lesson || [])]);
  for (const s of L.steps || []) for (const id of s.sources || []) refs.add(id);
  for (const s of L.steps || []) for (const m of JSON.stringify(s).matchAll(/\[([a-z0-9][a-z0-9-]*)\]/g)) refs.add(m[1]);
  const S2 = (L.steps || []).find((s) => s.id === "S2") || {};
  if (S2.source) refs.add(S2.source);
  for (const id of refs) if (!src.has(id)) e.push(`source ${id} is cited but not in the packet`);
  const s2src = src.get(S2.source);
  if (s2src) {
    const ents = new Set((s2src.entries || []).map((x) => x.id));
    for (const id of [...(S2.entries || []), ...(S2.correct_entry || [])]) if (!ents.has(id)) e.push(`S2 entry ${id} is not in source ${S2.source}`);
    // The source activity runs on cleared material or on a fixture that says it is one; nothing in between.
    if (s2src.availability !== "fixture_only" && !["rights_cleared", "eligible_for_private_pilot"].includes(s2src.availability)) e.push(`S2 source ${s2src.id} is neither cleared nor a labelled fixture`);
    if (s2src.availability === "fixture_only" && !/fictional/i.test(s2src.title)) e.push(`S2 fixture ${s2src.id} must say in its title that it is fictional`);
    for (const j of S2.judge || []) if (!RELATIONS.includes(j.answer)) e.push(`S2 judge ${j.id}: ${j.answer} is not a relation`);
    if (!(S2.judge || []).some((j) => j.answer === "insufficient")) e.push("S2 must ask the learner to mark an unsupported claim as insufficient");
  }
  // Practice: original items, one keyed answer each, and none repeats an assessment item.
  const pids = new Set();
  const bankPrompts = new Set((B.items || []).map((i) => String(i.prompt).toLowerCase()));
  for (const p of L.practice || []) {
    if (pids.has(p.id)) e.push(`practice ${p.id} twice`); pids.add(p.id);
    if (bankPrompts.has(String(p.prompt).toLowerCase())) e.push(`practice ${p.id} repeats an assessment prompt`);
    for (const c of [p, p.remedy].filter((x) => x?.options)) { const n = c.options.filter((o) => o.correct).length; if (n !== 1) e.push(`practice ${p.id}: ${n} keyed options`); if (new Set(c.options.map((o) => o.id)).size !== c.options.length) e.push(`practice ${p.id}: option ids repeat`); }
    if (p.kind === "rewrite" && (!p.model || !p.rubric?.length)) e.push(`practice ${p.id}: a rewrite needs a model and a rubric`);
  }
  // S1 is either the root explorer (kind: roots, the default) or a general explorer (kind: explore): key terms that a
  // page shows without script, and an optional ordering activity.
  const S1 = (L.steps || []).find((s) => s.id === "S1") || {};
  if ((S1.kind || "roots") === "roots") { if (!S1.words?.length || !S1.letters?.answer) e.push("S1 (roots) needs words and a letters activity"); }
  else if (S1.kind === "explore") {
    if (!Array.isArray(S1.terms) || !S1.terms.length || S1.terms.some((x) => !x.term || !x.text)) e.push("S1 (explore) needs terms, each with a term and a text");
    if (S1.order) e.push(...orderProblems(S1.order, "S1 order"));
  } else e.push(`S1 kind ${S1.kind} is not roots or explore`);
  for (const p of L.practice || []) if (p.kind === "order") e.push(...orderProblems(p, `practice ${p.id}`));
  if (L.outcomes?.some((o) => !o.id || !o.text)) e.push("every outcome needs an id and a text");
  const S4 = (L.steps || []).find((s) => s.id === "S4") || {};
  for (const a of S4.activities || []) if (!pids.has(a)) e.push(`S4 names practice ${a}, which does not exist`);
  e.push(...checkBank(B));
  return e;
}

/** An ordering activity: a prompt, items with unique ids, and an answer that is an order of exactly those ids. */
function orderProblems(o, at) {
  const e = [];
  const ids = (o.items || []).map((x) => x.id);
  if (!o.prompt || ids.length < 3 || ids.length > 8) e.push(`${at}: a prompt and three to eight items`);
  if (new Set(ids).size !== ids.length || (o.items || []).some((x) => !x.id || !x.text)) e.push(`${at}: each item needs a unique id and a text`);
  const ans = o.answer || [];
  if (ans.length !== ids.length || new Set(ans).size !== ans.length || !ans.every((x) => ids.includes(x))) e.push(`${at}: the answer must be an order of exactly its items`);
  if (ans.join() === ids.join()) e.push(`${at}: the items are listed in the answer's order, so the task is already solved`);
  if (!o.explain) e.push(`${at}: explanation missing`);
  return e;
}

export function checkBank(B) {
  const e = [];
  // A bank may declare its own outcome ids (another course has other outcomes); otherwise ISL101's apply.
  const outcomes = Array.isArray(B.outcomes) && B.outcomes.length ? B.outcomes : OUTCOMES;
  if (!B.bank_version) e.push("bank_version missing");
  if (B.validated !== false) e.push("bank: validated must stay false until a specialist validates the forms");
  const items = new Map();
  for (const it of B.items || []) {
    if (items.has(it.id)) e.push(`item ${it.id} twice`); items.set(it.id, it);
    if (!outcomes.includes(it.outcome)) e.push(`item ${it.id}: outcome ${it.outcome}`);
    for (const c of it.cards || []) if (!B.cards?.[c]) e.push(`item ${it.id}: card ${c} missing`);
    if (it.kind === "written") { if (!B.rubrics?.[it.rubric]) e.push(`item ${it.id}: rubric ${it.rubric} missing`); if (!it.model) e.push(`item ${it.id}: model answer missing`); continue; }
    const opts = it.options || [];
    if (opts.length < 3) e.push(`item ${it.id}: fewer than three options`);
    if (opts.filter((o) => o.correct).length !== 1) e.push(`item ${it.id}: needs exactly one keyed option`);
    if (new Set(opts.map((o) => o.id)).size !== opts.length) e.push(`item ${it.id}: option ids repeat`);
    for (const o of opts) if (!/^[a-z0-9][a-z0-9+'-]*$/.test(o.id)) e.push(`item ${it.id}: option id ${o.id} is not stable-id shaped`);
    for (const o of opts) if (!o.correct && !o.why) e.push(`item ${it.id}: distractor ${o.id} has no explanation`);
    if (!it.explain) e.push(`item ${it.id}: explanation missing`);
  }
  for (const c of Object.values(B.cards || {})) if (c.fictional !== true) e.push(`card ${c.title}: every card must be fictional`);
  for (const [f, def] of Object.entries(B.forms || {})) for (const id of def.items) { if (!items.has(id)) e.push(`form ${f}: item ${id} missing`); else if (!id.startsWith(f) && !id.startsWith("W" + f)) e.push(`form ${f}: item ${id} belongs to another form`); }
  const expect = { A: 14, B: 14, C: 5, D: 7 };
  for (const [f, n] of Object.entries(expect)) if ((B.forms?.[f]?.items || []).length !== n) e.push(`form ${f} should have ${n} items`);
  // No item may appear in two forms: forms A and B are pre and post, C is the lesson's own, D is delayed.
  const seen = new Map();
  for (const [f, def] of Object.entries(B.forms || {})) for (const id of def.items) { if (seen.has(id)) e.push(`item ${id} is in forms ${seen.get(id)} and ${f}`); seen.set(id, f); }
  return e;
}

/** What a page may carry of a form: prompts, options with their stable ids, the cards and the rubric. No key. */
export function publicForm(B, formId) {
  const def = B.forms[formId];
  const byId = new Map(B.items.map((i) => [i.id, i]));
  const items = def.items.map((id) => { const it = byId.get(id); const kind = it.kind === "written" ? "written" : "choice"; return { id, outcome: it.outcome, kind, prompt: it.prompt, ...(kind === "choice" ? { options: it.options.map((o) => ({ id: o.id, text: o.text })) } : { rubric: it.rubric }), cards: it.cards || [] }; });
  const cards = {}; for (const it of items) for (const c of it.cards) cards[c] = B.cards[c];
  const rubrics = {}; for (const it of items) if (it.rubric) rubrics[it.rubric] = B.rubrics[it.rubric];
  return { bank_version: B.bank_version, form: formId, purpose: def.purpose, minutes: def.minutes, validated: false, items, cards, rubrics };
}

/** The key: fetched by the page only after the learner commits. */
export function formKey(B, formId) {
  const byId = new Map(B.items.map((i) => [i.id, i]));
  const key = {};
  for (const id of B.forms[formId].items) { const it = byId.get(id); key[id] = it.kind === "written" ? { model: it.model } : { correct: it.options.find((o) => o.correct).id, explain: it.explain, why: Object.fromEntries(it.options.filter((o) => o.why).map((o) => [o.id, o.why])) }; }
  return { bank_version: B.bank_version, form: formId, key };
}

/** The data a lesson page carries: teaching, practice (with its formative key), the public form, the sources. */
export function pageData(st, { lang, target }) {
  const L = st.lesson; const step = (id) => L.steps.find((s) => s.id === id);
  return {
    meta: st.meta, lang, target, title: L.title, availability: L.availability,
    steps: L.steps.map((s) => ({ id: s.id, minutes: s.minutes, title: s.title })),
    entry: step("S0").entry, s1: (({ body, minutes, title, ...r }) => ({ kind: "roots", ...r }))(step("S1")), s2: (({ body, ...r }) => r)(step("S2")), s3: (({ minutes, title, ...r }) => r)(step("S3")),
    practice: L.practice, s4: step("S4").activities, form: publicForm(st.bank, st.meta.form), keyUrl: `/assets/studio/${st.slug}/key-${st.meta.form.toLowerCase()}.json`,
    sources: L.sources, next_step: L.next_step, packUrl: `/assets/studio/${st.slug}/pack-${lang}.json`,
  };
}

// ---------------------------------------------------------------- pages
const badge = (T, a) => `<span class="ls-badge ls-av-${esc(a)}">${esc(T("studio.av." + a))}</span>`;
const ctx = (L) => { const ids = L.sources.map((s) => s.id); return { sourceIds: new Set(ids), sourceNo: new Map(ids.map((id, i) => [id, i + 1])) }; };

export function sourceCard(T, s, n, lang = "en") {
  const ui = ` lang="${lang}" dir="${dirOf(lang)}"`;
  const ents = (s.entries || []).length ? `<table class="ls-entries"><caption${ui}>${esc(T("studio.entries"))}</caption><thead><tr><th scope="col"${ui}>${esc(T("studio.form"))}</th><th scope="col"${ui}>${esc(T("studio.annotation"))}</th><th scope="col"${ui}>${esc(T("studio.locator"))}</th></tr></thead><tbody>${s.entries.map((x) => `<tr id="ent-${esc(x.id)}"><th scope="row">${x.ar ? `<bdi lang="ar" dir="rtl" class="ar">${esc(x.ar)}</bdi> ` : ""}${x.form ? `<i>${esc(x.form)}</i><br>` : ""}<small>${esc(x.label)}</small></th><td>${esc(x.annotation)}<p class="ls-author"><b${ui}>${esc(T("studio.authorNote"))}</b> ${esc(x.author)}</p></td><td><bdi>${esc(x.locator)}</bdi></td></tr>`).join("")}</tbody></table>` : "";
  return `<article class="ls-src" id="src-${esc(s.id)}" data-src-card="${esc(s.id)}">
  <h3><span class="ls-srcn">${n}</span> ${esc(s.title)}</h3>
  <p><span${ui}>${badge(T, s.availability)}</span> <span class="ls-type">${esc(s.type)}</span></p>
  <dl class="ls-dl"><dt${ui}>${esc(T("studio.version"))}</dt><dd>${esc(s.version)}</dd><dt${ui}>${esc(T("studio.rights"))}</dt><dd>${esc(s.rights)}</dd><dt${ui}>${esc(T("studio.limits"))}</dt><dd>${esc(s.limitations)}</dd>${s.author_note ? `<dt${ui}>${esc(T("studio.layers"))}</dt><dd>${esc(s.author_note)}</dd>` : ""}</dl>
  ${ents}
</article>`;
}

function stepHead(T, s, i, lang) { return `<header class="ls-sh"><p class="ls-kicker" lang="${lang}" dir="${dirOf(lang)}">${esc(T("studio.step", { n: i, of: 6 }))} · ${esc(T("studio.minutes", { n: s.minutes }))}</p><h2 id="h-${s.id}" tabindex="-1">${esc(s.title)}</h2></header>`; }

export function studioPage(site, lang, st) {
  const T = site.T(lang);
  const L = st.lesson; const c = ctx(L); const step = (id) => L.steps.find((s) => s.id === id);
  const data = pageData(st, { lang, target: site.target });
  const S0 = step("S0"), S1 = step("S1"), S2 = step("S2"), S3 = step("S3"), S5 = step("S5"), S6 = step("S6");
  const notEn = lang !== "en";
  const ui = ` lang="${lang}" dir="${dirOf(lang)}"`;
  const langName = (code) => LANGS.find((l) => l.code === code)?.name || code;
  const steps = L.steps.map((s, i) => `<li><a href="#${s.id}" data-goto="${s.id}"><span class="ls-dot" aria-hidden="true">${i}</span><span class="ls-stt">${esc(s.title)}</span><small>${esc(T("studio.minutes", { n: s.minutes }))}</small></a></li>`).join("");
  const explore = (S1.kind || "roots") === "explore";
  const terms = explore ? `<dl class="ls-terms">${S1.terms.map((x) => `<dt>${esc(x.term)}</dt><dd>${inline(x.text, c)}</dd>`).join("")}</dl>` : "";
  const words = explore ? "" : `<div class="table-wrap" tabindex="0"><table class="ls-words"><caption>${esc(T("studio.wordsCaption"))}</caption><thead><tr><th scope="col">${esc(T("studio.arabic"))}</th><th scope="col">${esc(T("studio.translit"))}</th><th scope="col">${esc(T("studio.kind"))}</th><th scope="col">${esc(T("studio.pattern"))}</th><th scope="col">${esc(T("studio.meaning"))}</th></tr></thead><tbody>${S1.words.map((w) => `<tr><td data-label="${esc(T("studio.arabic"))}"><bdi lang="ar" dir="rtl" class="ar ls-ar">${esc(w.ar)}</bdi></td><td data-label="${esc(T("studio.translit"))}"><i>${esc(w.tr)}</i></td><td data-label="${esc(T("studio.kind"))}">${esc(w.kind)}</td><td data-label="${esc(T("studio.pattern"))}"><bdi dir="ltr">${esc(w.pattern)}</bdi></td><td data-label="${esc(T("studio.meaning"))}">${esc(w.gloss)}</td></tr>`).join("")}</tbody></table></div>`;
  const body = `
<div class="lstudio" data-lstudio="${esc(st.slug)}">
<script type="application/json" id="studio-data">${json(data)}</script>
<header class="ls-head">
  <p class="ls-crumbs"><a href="/${lang}/courses/${esc(L.course)}/">${esc(L.course)}</a> · ${esc(T("studio.lessonN", { n: String(L.lesson || "").split("-").map((x) => String(Number(x))).join(".") }))} · ${esc(T("studio.kindLabel"))}</p>
  <h1 lang="en" dir="ltr">${esc(L.title)}<span class="ls-sub">${esc(L.subtitle)}</span></h1>
  <p class="ls-badges">${badge(T, L.availability)}<span class="ls-badge ls-draft">${esc(T("studio.unreviewed"))}</span><span class="ls-badge">${esc(T("studio.minutesTotal", { n: L.minutes }))}</span></p>
  <p class="ls-locales" data-locales><span>${esc(T("studio.uiLocale"))}: <b>${esc(langName(lang))}</b></span> <span>${esc(T("studio.contentLocale"))}: <b lang="en">English</b></span></p>
  ${notEn ? `<p class="ls-note ls-note-lang" role="note">${esc(T("studio.englishOnly", { ui: langName(lang) }))}</p>` : ""}
  <p class="ls-note" role="note">${esc(T("studio.fixtureAny"))}</p>
  <div class="ls-msgs" data-msgs role="status" aria-live="polite"></div>
  <p class="ls-nojs" data-nojs>${esc(T("studio.noScript"))}</p>
</header>
<nav class="ls-steps" aria-label="${esc(T("studio.steps"))}"><ol>${steps}</ol></nav>
<div class="ls-bar" data-lsbar hidden>
  <span class="ls-progress" data-progress></span>
  <button class="btn" type="button" data-evidence aria-controls="ls-evidence" aria-expanded="true">${esc(T("studio.evidence"))}</button>
  <button class="btn" type="button" data-textmode aria-pressed="false">${esc(T("studio.textMode"))}</button>
  <button class="btn" type="button" data-exit>${esc(T("studio.saveExit"))}</button>
</div>
<div class="ls-layout">
<div class="ls-main" lang="en" dir="ltr">
  <section class="ls-step" id="S0" data-step="S0" aria-labelledby="h-S0">
    ${stepHead(T, S0, 0, lang)}
    <h3${ui}>${esc(T("studio.outcomes"))}</h3>
    <ul class="ls-outcomes">${L.outcomes.map((o) => `<li><b>${o.id}</b> ${esc(o.text)}</li>`).join("")}</ul>
    <p class="ls-status-line"><b${ui}>${esc(T("studio.status"))}:</b> ${esc(L.availability_note)}</p>
    <fieldset class="ls-entry" data-entry><legend>${esc(S0.entry.prompt)}</legend>
      ${S0.entry.cards.map((k) => `<label class="ls-card-opt"><input type="radio" name="entry" value="${esc(k.id)}"><span><b>${esc(k.title)}</b><br>${esc(k.text)}</span></label>`).join("")}
      <label class="ls-reason"><span${ui}>${esc(T("studio.reasonOptional"))}</span><textarea name="reason" rows="2" maxlength="2000"></textarea></label>
      <p class="muted">${esc(S0.entry.later)}</p>
    </fieldset>
    <p class="ls-cta"><button class="btn btn-primary btn-xl" type="button" data-start${ui}>${esc(T("studio.start"))}</button></p>
  </section>
  <section class="ls-step" id="S1" data-step="S1" aria-labelledby="h-S1">
    ${stepHead(T, S1, 1, lang)}
    ${md(S1.body, c)}
    ${explore ? terms : `<div class="ls-layers" data-layers><p class="muted">${esc(S1.layers_note)}</p></div>`}
    ${words}
    ${explore ? (S1.order ? `<div class="ls-act" data-order><h3${ui}>${esc(T("studio.tryIt"))}</h3><p>${esc(S1.order.prompt)}</p><ol class="ls-order-static">${S1.order.items.map((x) => `<li>${esc(x.text)}</li>`).join("")}</ol></div>` : "") : `<div class="ls-act" data-letters><h3${ui}>${esc(T("studio.tryIt"))}</h3><p>${esc(S1.letters.prompt)}</p></div>`}
    ${S1.advanced ? `<details class="ls-adv"><summary${ui}>${esc(T("studio.advanced"))}</summary><p>${esc(S1.advanced)}</p></details>` : ""}
  </section>
  <section class="ls-step" id="S2" data-step="S2" aria-labelledby="h-S2">
    ${stepHead(T, S2, 2, lang)}
    ${md(S2.body, c)}
    <div class="ls-claimbox"><p class="ls-k"${ui}>${esc(T("studio.claim"))}</p><p class="ls-claim">${esc(S2.claim)}</p><p><a class="btn" href="#src-${esc(S2.source)}" data-show-evidence="${esc(S2.source)}"${ui}>${esc(T("studio.showEvidence"))}</a></p></div>
    <div class="ls-act" data-s2></div>
  </section>
  <section class="ls-step" id="S3" data-step="S3" aria-labelledby="h-S3">
    ${stepHead(T, S3, 3, lang)}
    <div class="ls-claimbox"><p class="ls-k"${ui}>${esc(T("studio.claimToTest"))}</p><p class="ls-claim">${esc(S3.claim)}</p></div>
    <div class="ls-act" data-s3choose><p>${esc(S3.choose.prompt)}</p></div>
    <ol class="ls-trace" data-trace>${S3.steps.map((s) => `<li class="ls-tr ls-tr-${esc(s.kind)}" data-after><h3>${esc(s.title)}</h3>${inline(s.text, c)}</li>`).join("")}</ol>
    <div class="ls-claimbox ls-revised" data-after><p class="ls-k"${ui}>${esc(T("studio.revised"))}</p><p class="ls-claim">${esc(S3.revised)}</p><p class="muted">${esc(S3.caution)}</p></div>
  </section>
  <section class="ls-step" id="S4" data-step="S4" aria-labelledby="h-S4">
    ${stepHead(T, step("S4"), 4, lang)}
    <ol class="ls-plist" data-practice>${L.practice.map((p) => `<li><b>${esc(p.title)}.</b> ${esc(p.prompt)}</li>`).join("")}</ol>
  </section>
  <section class="ls-step" id="S5" data-step="S5" aria-labelledby="h-S5">
    ${stepHead(T, S5, 5, lang)}
    <p>${esc(S5.note)}</p>
    <div data-form></div>
  </section>
  <section class="ls-step" id="S6" data-step="S6" aria-labelledby="h-S6">
    ${stepHead(T, S6, 6, lang)}
    <p>${esc(S6.body)}</p>
    <div data-note></div>
    <div data-summary></div>
  </section>
</div>
<aside class="ls-evidence" id="ls-evidence" aria-labelledby="ev-h" lang="en" dir="ltr">
  <div class="ls-ev-head"><h2 id="ev-h"${ui}>${esc(T("studio.evidence"))}</h2><a href="/${lang}/studio/${esc(st.slug)}/sources/"${ui}>${esc(T("studio.fullPage"))}</a></div>
  ${L.sources.map((s, i) => sourceCard(T, s, i + 1, lang)).join("")}
</aside>
</div>
<section class="ls-tools" aria-labelledby="tools-h" data-tools hidden>
  <h2 id="tools-h">${esc(T("studio.yourRecord"))}</h2>
  <p>${esc(T("studio.recordLede"))}</p>
  <div class="ls-toolrow"><button class="btn" type="button" data-export-json>${esc(T("studio.exportJson"))}</button><button class="btn" type="button" data-export-text>${esc(T("studio.exportText"))}</button><label class="btn">${esc(T("studio.import"))}<input type="file" accept="application/json,.json" data-import class="sr-only"></label><button class="btn btn-danger" type="button" data-delete>${esc(T("studio.delete"))}</button></div>
  <h3>${esc(T("studio.offline"))}</h3>
  <p class="ls-pack" data-pack-state></p>
  <div class="ls-toolrow"><button class="btn" type="button" data-pack-get>${esc(T("studio.download"))}</button><button class="btn" type="button" data-pack-del>${esc(T("studio.removeDownload"))}</button></div>
  <p class="muted">${esc(T("studio.offlineLede"))}</p>
</section>
${site.target === "preview" ? `<section class="ls-tools ls-states" aria-labelledby="states-h"><h2 id="states-h">${esc(T("studio.testStates"))}</h2><p class="muted">${esc(T("studio.testStatesLede"))}</p><ul class="ls-statelist">${["offline", "interrupted", "pending-rights", "missing-source", "obsolete", "unsupported", "no-storage", "invalid-import"].map((k) => `<li><a href="?state=${k}">${esc(T("studio.state." + k))}</a></li>`).join("")}${notEn ? "" : `<li><a href="/ar/studio/${esc(st.slug)}/">${esc(T("studio.state.translation"))}</a></li>`}</ul></section>` : ""}
<dialog class="ls-drawer" data-drawer aria-labelledby="drawer-h"><div class="ls-drawer-in"><div class="ls-ev-head"><h2 id="drawer-h">${esc(T("studio.evidence"))}</h2><button class="btn" type="button" data-drawer-close>${esc(T("studio.close"))}</button></div><div data-drawer-body lang="en" dir="ltr"></div></div></dialog>
</div>`;
  return shell(site, lang, { page: "studio", title: `${L.title} · ${L.lesson_id}`, desc: L.outcomes.map((o) => o.text).join(" "), body, rest: `studio/${st.slug}/` });
}

/** The sources as a page of their own: the drawer's full-page alternative. */
/** The pilot route (studio/pilot.yaml). */
export function loadPilot(dir = STUDIO_DIR) {
  const f = path.join(dir, "pilot.yaml");
  return fs.existsSync(f) ? parse(fs.readFileSync(f, "utf8")) : null;
}

/** Problems of the route against the studios that exist: every lesson exists, minutes add up, prerequisites come first. */
export function checkPilot(pilot, studios) {
  const e = [];
  const by = new Map(studios.map((st) => [st.slug, st]));
  const seen = new Set(); let sum = 0;
  for (const l of pilot.lessons || []) {
    const st = by.get(l.slug);
    if (!st) { e.push(`pilot: lesson ${l.slug} has no studio packet`); continue; }
    if (seen.has(l.slug)) e.push(`pilot: lesson ${l.slug} twice`);
    if (!l.goal) e.push(`pilot: lesson ${l.slug} has no goal`);
    for (const a of l.after || []) if (!seen.has(a)) e.push(`pilot: ${l.slug} builds on ${a}, which does not come before it`);
    seen.add(l.slug); sum += st.lesson.minutes;
  }
  if (sum !== pilot.minutes) e.push(`pilot: the lessons add up to ${sum} minutes, not ${pilot.minutes}`);
  return e;
}

/** The route page: each lesson, its goal, its minutes and what it builds on. Readable without script. */
export function pilotPage(site, lang, pilot, studios) {
  const T = site.T(lang);
  const by = new Map(studios.map((st) => [st.slug, st]));
  const ui = ` lang="${lang}" dir="${dirOf(lang)}"`;
  const title = (slug) => by.get(slug).lesson.title;
  const items = pilot.lessons.map((l, i) => {
    const L = by.get(l.slug).lesson;
    const after = (l.after || []).length ? l.after.map((a) => `<a href="/${lang}/studio/${esc(a)}/" lang="en" dir="ltr">${esc(title(a))}</a>`).join(", ") : esc(T("studio.pilotNone"));
    return `<li class="ls-route-item" data-route-lesson="${esc(L.lesson_id)}">
  <h2><span class="ls-dot" aria-hidden="true">${i + 1}</span> <a href="/${lang}/studio/${esc(l.slug)}/" lang="en" dir="ltr">${esc(L.title)}</a></h2>
  <p class="ls-crumbs" lang="en" dir="ltr">${esc(L.lesson_id)} · ${esc(L.subtitle)}</p>
  <p lang="en" dir="ltr">${esc(l.goal)}</p>
  <p class="ls-badges">${badge(T, L.availability)}<span class="ls-badge">${esc(T("studio.minutes", { n: L.minutes }))}</span></p>
  <p><b${ui}>${esc(T("studio.pilotPrereq"))}:</b> ${after}</p>
</li>`;
  }).join("");
  const body = `<div class="lstudio ls-route">
<header class="ls-head"><h1>${esc(T("studio.pilotTitle"))}</h1>
<p class="ls-badges"><span class="ls-badge ls-draft">${esc(T("studio.unreviewed"))}</span><span class="ls-badge">${esc(T("studio.pilotTotal", { n: pilot.minutes }))}</span></p>
<p class="ls-note" role="note">${esc(T("studio.pilotLede"))}</p>
${lang !== "en" ? `<p class="ls-note ls-note-lang" role="note">${esc(T("studio.englishOnly", { ui: LANGS.find((x) => x.code === lang)?.name || lang }))}</p>` : ""}
</header>
<ol class="ls-route-list">${items}</ol>
</div>`;
  return shell(site, lang, { page: "studio-route", title: T("studio.pilotTitle"), desc: T("studio.pilotLede"), body, rest: "studio/" });
}

export function sourcesPage(site, lang, st) {
  const T = site.T(lang); const L = st.lesson;
  const body = `<div class="lstudio ls-sources-page"><header class="ls-head"><p class="ls-crumbs"><a href="/${lang}/studio/${esc(st.slug)}/">${esc(L.title)}</a></p><h1>${esc(T("studio.evidence"))}</h1>${lang !== "en" ? `<p class="ls-note ls-note-lang" role="note">${esc(T("studio.englishOnly", { ui: LANGS.find((l) => l.code === lang)?.name || lang }))}</p>` : ""}</header><div class="ls-main" lang="en" dir="ltr">${L.sources.map((s, i) => sourceCard(T, s, i + 1, lang)).join("")}</div><p><a class="btn" href="/${lang}/studio/${esc(st.slug)}/#S2">${esc(T("studio.back"))}</a></p></div>`;
  return shell(site, lang, { page: "studio-sources", title: `${T("studio.evidence")} · ${L.lesson_id}`, body, rest: `studio/${st.slug}/sources/` });
}

/** Files of one offline pack, with their digests. Paths are site paths. */
export function packManifest(OUT, st, lang, files, target) {
  const list = files.map((rel) => { const f = path.join(OUT, rel.replace(/^\//, "").replace(/\/$/, "/index.html")); const b = fs.readFileSync(f); return { path: rel, sha256: crypto.createHash("sha256").update(b).digest("hex"), bytes: b.length }; });
  const bytes = list.reduce((a, f) => a + f.bytes, 0);
  const version = sha(canonical(list)).slice(0, 16);
  return { pack: `oie-studio-${target}-${st.slug}-${lang}`, version, target, locale_ui: lang, locale_content: st.meta.locale_content, lesson_id: st.meta.lesson_id, source_packets: st.lesson.sources.map((s) => ({ id: s.id, availability: s.availability })), licences: ["Lesson text and items: licence not yet decided (founder decision F6); test fixtures only, not for reuse", "Code: MIT", "Fonts: SIL Open Font License 1.1"], bytes, files: list };
}

export { STEPS, RELATIONS, AVAILABILITY, dirOf };
