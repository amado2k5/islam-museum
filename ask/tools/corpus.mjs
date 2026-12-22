// Gathers everything the four sites say in one language into one corpus: cards (a museum record, a chapter of the Theory of Islam, a university lesson, a
// school lesson) and passages (a paragraph or two, a question with its answer, a verse in translation).
//   npm --prefix ask run corpus          all seven languages, one after the other; one: node ... tools/corpus.mjs --lang ar
//                                        English goes to .cache/, another language to .cache/<lang>/
//                                        needs .cache/graph.json (npm run graph) university/ and school/ installed,
//                                        and the Theory's repository in .cache/theory (or where THEORY_DIR points)
//
// Nothing is written or rephrased here. A passage is the site's own text, cut at paragraphs, with its citations kept.
// Only what the sites publish goes in: museum records (not wanted stubs), and the courses each release gate releases.
import { createWriteStream, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { once } from "node:events";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { readBigJson } from "../../scripts/lib/graph-file.mjs";
import { LANGS, PACKS } from "../src/engine/lang/index.js";
import { plain } from "../src/engine/text.js";
import { answerless } from "./answers.mjs";
import { factDate } from "./dates.mjs";
import { skipHeadings } from "./headings.mjs";

const ASK = join(dirname(fileURLToPath(import.meta.url)), "..");
const REPO = join(ASK, "..");
const { parse } = createRequire(join(REPO, "package.json"))("yaml");
const asked = process.argv.indexOf("--lang"), LANG = asked > 0 ? process.argv[asked + 1] : "en", EN = LANG === "en";
if (!LANGS.includes(LANG)) throw new Error(`--lang is one of ${LANGS.join(", ")}`);
const { normalize, sentences } = PACKS[LANG].text;
const CACHE = join(ASK, ".cache"), OUT = EN ? CACHE : join(CACHE, LANG);
mkdirSync(OUT, { recursive: true });

export const SITES = { m: "https://islam.museum", u: "https://university.islam.museum", s: "https://school.islam.museum", t: "https://theory.islam.museum" };
const NO_CARD = new Set(["source", "media", "dataset"]);
// Sections that speak about the record or the page, not about its subject.
const SKIP_HEADING = /^(references?|sources?( and .*)?|curatorial notes?|about this record|notes for researchers|place in the museum|its (location|place) in the museum|introduction to (the section|hadith|the record)|in the encyclopa?edia of islamic content|full report.*|try this|think about it|into the museum|go deeper|earlier text|nature and selection|further reading|see also|for researchers|provenance|image credits?|links?)$/i;
const NEEDS_SOURCE = /\u2066?\(\s*needs_source(?:[^()]|\([^()]*\))*\)\u2069?|\bneeds_source\b/;

let SKIP_HERE = new Set(); // the same headings in this language (headings.mjs)
const docs = [], chunks = [];
/** How much of a text is in the script of this language: a passage left in another script is not text of this language. */
const ARABIC = LANG === "ar" || LANG === "ur", AR = /[\u0600-\u06ff]/;
const share = (s) => { const l = (s.match(EN ? /[A-Za-z]/g : /[A-Za-z\u00c0-\u024f]/g) || []).length, a = (s.match(/[\u0600-\u06ff]/g) || []).length; return (ARABIC ? a : l) / Math.max(1, l + a); };
const enough = (t) => (ARABIC ? share(t) >= 0.5 : share(t) >= 0.6);

/** One card. `site` is m, u or s; `path` is its address on that site. */
function doc(d) { docs.push(d); return docs.length - 1; }
function chunk(di, kind, heading, text, cites = [], q) {
  const t = text.replace(/[ \t]+/g, " ").replace(/ +([.,;:!?])/g, "$1").replace(/\n{2,}/g, "\n").trim();
  if (t.length < (q ? 2 : 40) || !enough(t)) return;
  chunks.push({ d: di, k: kind, h: heading, t, c: cites.slice(0, 4), ...(q ? { q } : {}) });
}

/** Markdown to the light text the answers show: links stay as [[id|label]], everything else becomes words. */
function light(md, known) {
  return md
    .replace(/```[\s\S]*?```/g, "\n").replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[\[([^\]|]+)\|([^\]]*)\]\]/g, (_m, id, l) => (known(id) ? `[[${id}|${l.replace(/[*_]/g, "")}]]` : l))
    .replace(/\[\[([^\]|]+)\]\]/g, (_m, id) => id.split("/").pop().replace(/-/g, " "))
    .replace(/\[([^\]]+)\]\((?:[^()]|\([^()]*\))*\)/g, "$1")
    .replace(/^:::.*$/gm, "").replace(/^\s*>\s?/gm, "").replace(/^#{1,6}\s+(.*)$/gm, "$1:").replace(/^\s*(?:[-*+]|\d+\.)\s+/gm, "• ")
    .replace(/\*\*([^*]+)\*\*/g, "$1").replace(/__([^_]+)__/g, "$1").replace(/(^|[^\w*])\*([^*\n]+)\*/g, "$1$2").replace(/(^|[^\w])_([^_\n]+)_(?!\w)/g, "$1$2")
    .replace(/`([^`]*)`/g, "$1").replace(/<[^>]+>/g, "").replace(/\\([*_[\]])/g, "$1");
}
const CITE = /\s*\{cite:([^}]*)\}/g;

/** Cuts a section into passages of about 90 words at paragraph and sentence ends, each with the sources it cites. */
function cut(di, kind, heading, md, { known, title }) {
  if (SKIP_HEADING.test(heading.trim()) || SKIP_HERE.has(heading.trim())) return;
  const paras = md.split(/\n\s*\n/).filter((x) => x.trim() && !/^\s*\|/.test(x));
  let buf = [], n = 0;
  const flush = () => {
    if (!buf.length) return;
    const raw = buf.join("\n");
    const cites = [];
    for (const m of raw.matchAll(CITE)) { const [id, ...loc] = m[1].trim().split(/\s+/); const s = title(id); const k = [s, loc.join(" ")]; if (s && !cites.some((c) => c[0] === k[0] && c[1] === k[1])) cites.push(k); }
    chunk(di, kind, heading, raw.replace(CITE, ""), cites);
    buf = []; n = 0;
  };
  for (const p of paras) {
    const text = light(p, known);
    for (const s of sentences(text)) {
      if (/^(• )?(Museum records linked to this|Linked records)/i.test(s)) continue; // a list of links, not a statement
      if (NEEDS_SOURCE.test(s)) continue; // a claim the record itself marks as unsourced is never given as an answer
      const w = s.split(/\s+/).length;
      if (n && n + w > 120) flush();
      buf.push(s); n += w;
    }
    if (n >= 60) flush(); else if (buf.length) buf[buf.length - 1] += "\n";
  }
  flush();
}

// ---------------------------------------------------------------- the museum
console.time("museum");
const graph = readBigJson(join(REPO, ".cache", "graph.json"));
const byId = new Map(graph.nodes.map((n) => [n.id, n]));
const alias = new Map();
for (const n of graph.nodes) for (const a of n.aliases ?? []) if (!byId.has(a)) alias.set(a, n.id);
const canon = (id) => alias.get(id) ?? id;
const isCard = (id) => { const n = byId.get(canon(id)); return !!n && !n.stub && !NO_CARD.has(n.class); };
const SEG = { question: "questions", exhibit: "exhibits" };
const PART = new Set(["al", "ibn", "bint", "bin", "abi", "abu", "umm", "of", "the", "and", "wa", "li", "bi", "fi"]);
const NO = /^(?:ii|iii|iv|vi|vii|viii|ix|xi|xii|xiii|xiv|xv|xvi)$/; // the number of a ruler: Selim III
const slugTitle = (s) => { const w = s.split("-").filter(Boolean), o = []; for (let i = 0; i < w.length; i++) { if (w[i] === "al" && w[i + 1]) { o.push(`${i ? "al" : "Al"}-${w[i + 1][0].toUpperCase()}${w[++i].slice(1)}`); continue; } o.push(i && NO.test(w[i]) ? w[i].toUpperCase() : i && PART.has(w[i]) ? w[i] : w[i][0].toUpperCase() + w[i].slice(1)); } return o.join(" "); };
const latin = (v) => typeof v === "string" && /[A-Za-z]/.test(v) && /^[\x20-\x7e\u00c0-\u024f\u1e00-\u1eff‘’ʿʾ–]+$/.test(v);
const clean = (l) => (typeof l === "string" && l.trim() ? l.replace(/[\u2066-\u2069]/g, "").trim() : undefined);
/** The card's name in this language. Where it has none yet: Arabic for Urdu, English for the rest. */
const label = (n) => (EN ? undefined : clean(n.label?.[LANG]) ?? (LANG === "ur" ? clean(n.label?.ar) : undefined)) ?? n.label?.en ?? (n.data?.names ?? []).map((x) => x.value).find(latin) ?? slugTitle(n.slug);
const enName = (n) => n.label?.en ?? slugTitle(n.slug); // by which the English pages are asked for more (engine.js, `also`)
const sourceTitle = (id) => { const n = byId.get(canon(`source/${id.replace(/^source\//, "")}`)); if (!n) return ""; const t = (ARABIC ? clean(n.label?.[LANG]) ?? clean(n.label?.ar) : undefined) ?? n.label?.en ?? n.data?.title ?? slugTitle(n.slug); return String(t).slice(0, 110); };

// The relations a question can ask for, by the graph's own predicate names (both directions are in the compiled graph).
const FACTS = new Set(("born_in died_in buried_in lived_in traveled_to student_of teacher_of child_of parent_of spouse_of sibling_of member_of has_member founder_of founded_by ruler_of ruled_by ruled_over " +
  "successor_of predecessor_of patron_of patronized_by authored authored_by written_by commentary_on has_commentary translation_of translated_as built built_by commissioned commissioned_by located_in contains capital_of had_capital allied_with fought opposed invented_by transmitted made_by composed_by directed_by " +
  "occurred_at site_of participated_in had_participant part_of has_part caused caused_by influenced influenced_by invented invented_by improved improved_by converted_under example_of").split(" "));
/** The year alone, for counting how long a marriage lasted: 1 BCE is 0. A second number says that the record calls it rough. */
const year = (d) => { const m = /^(-?\d{4})(?:-\d{2}){0,2}([~?%]?)$/.exec(String(d?.edtf ?? "")); return m ? (m[2] ? [Number(m[1]), 1] : [Number(m[1])]) : 0; };
const seenTypes = {};
const facts = new Map(), wed = new Map(); // wed: the years a recorded marriage began and ended
for (const e of graph.edges) {
  seenTypes[e.type] = (seenTypes[e.type] ?? 0) + 1;
  const from = byId.get(e.from), to = byId.get(e.to);
  if (!from || !to || from.stub || NO_CARD.has(from.class) || NO_CARD.has(to.class)) continue;
  if (!FACTS.has(e.type) && !/^(member|founder|wrote|author|teacher|birth|death|burial|place_|home)/.test(e.type)) continue;
  let f = facts.get(e.from); if (!f) facts.set(e.from, (f = {}));
  (f[e.type] ??= []).push(e.to);
  if (e.type === "spouse_of" && (e.start || e.end)) { const k = `${e.from} ${e.to}`, was = wed.get(k) ?? ["", ""]; wed.set(k, [was[0] || factDate(e.start, LANG) || "", was[1] || factDate(e.end, LANG) || "", ...(EN ? [] : [was[2] || year(e.start), was[3] || year(e.end)])]); }
}
writeFileSync(join(OUT, "predicates.json"), JSON.stringify(seenTypes, null, 1));

const inbound = new Map(); // how often the museum's own prose links to a card: how well known it is here
for (const n of graph.nodes) for (const s of n.prose?.en?.sections ?? []) for (const m of s.markdown.matchAll(/\[\[([a-z]+\/[a-z0-9-]+)/g)) { const id = canon(m[1]); inbound.set(id, (inbound.get(id) ?? 0) + 1); }

if (!EN) SKIP_HERE = skipHeadings(graph.nodes, LANG, SKIP_HEADING);
const unanswered = (n) => n.data.kind === "fatwa" && answerless(plain([n.summary?.en ?? "", ...(n.prose?.en?.sections ?? []).map((s) => s.markdown)].join("\n").replace(CITE, "")));
const nodeDoc = new Map();
for (const n of graph.nodes) {
  if (n.stub || NO_CARD.has(n.class)) continue;
  const f = facts.get(n.id);
  const deg = (id) => byId.get(id)?.degree ?? 0;
  const fact = f && Object.fromEntries(Object.entries(f).map(([k, ids]) => { const u = [...new Set(ids)].sort((a, b) => deg(b) - deg(a) || a.localeCompare(b)); return [k, [u.length, u.slice(0, 24).map((id) => [byId.get(id).stub ? "" : id, label(byId.get(id)), ...(["child_of", "parent_of", "sibling_of"].includes(k) ? [{ male: "m", female: "f" }[byId.get(id).data?.gender] ?? ""] : k === "spouse_of" && wed.has(`${n.id} ${id}`) ? ["", ...wed.get(`${n.id} ${id}`)] : [])])]]; }));
  const dates = {};
  for (const [k, v] of Object.entries({ born: n.data.born, died: n.data.died, start: n.data.date?.start ?? n.data.start ?? n.data.founded, end: n.data.date?.end ?? n.data.end ?? n.data.dissolved, built: n.data.built, made: n.data.made, composed: n.data.composed })) { const t = v && factDate(v, LANG); if (t) dates[k] = t; }
  const names = new Set();
  for (const x of n.data.names ?? []) for (const v of [x.value, x.translit]) if (latin(v)) names.add(v);
  for (const parts of Object.values(n.data.name_parts ?? {})) for (const x of Array.isArray(parts) ? parts : []) if (latin(x?.translit) && x.translit.length > 5) names.add(x.translit);
  for (const a of n.aliases ?? []) names.add(slugTitle(a.split("/")[1]));
  for (const x of n.data.labelled ?? []) if (latin(x?.label?.en)) names.add(x.label.en.replace(/\s*\(.*$/, ""));
  if (n.label?.en) names.add(slugTitle(n.slug));
  if (!EN) {
    // the names in this language's own script, and the English name, which readers of every language also type
    for (const x of n.data.names ?? []) if (ARABIC && typeof x.value === "string" && AR.test(x.value)) names.add(clean(x.value));
    if (LANG === "ur" && n.label?.ar) names.add(clean(n.label.ar));
    if (n.label?.en) names.add(clean(n.label.en));
    for (const x of n.data.labelled ?? []) if (typeof x?.label?.[LANG] === "string") names.add(clean(x.label[LANG]).replace(/\s*\(.*$/, ""));
    names.delete(label(n)); names.delete(undefined); names.delete("");
  }
  const summary = (n.summary?.[LANG] ?? "").replace(CITE, "").trim();
  const di = doc({
    id: n.id, s: "m", p: `/${LANG}/${SEG[n.class] ?? n.class}/${n.slug}/`, l: label(n), c: n.class, r: n.data.status?.review ?? "draft",
    pop: Math.round((n.degree ?? 0) + 3 * (inbound.get(n.id) ?? 0) + (n.data.importance === 1 ? 400 : n.data.importance === 2 ? 120 : 0)),
    ...(Object.keys(dates).length ? { dt: dates } : {}), ...(fact ? { f: fact } : {}), ...(EN ? {} : { en: enName(n), ...(year(n.data.died) ? { yd: year(n.data.died) } : {}) }), ...(names.size ? { n: [...names] } : {}),
    ...(n.data.gender === "female" ? { g: "f" } : {}), ...((n.data.story_roles ?? []).some((r) => r?.role === "prophet-figure") && n.id !== "person/muhammad" ? { op: 1 } : {}),
    ...(n.data.kind ? { kd: String(n.data.kind) } : {}), ...(unanswered(n) ? { x: 1 } : {}),
  });
  nodeDoc.set(n.id, di);
  const known = (id) => isCard(id);
  const isQuran = n.class === "passage" && /^quran-\d+-\d+$/.test(n.slug);
  if (isQuran) {
    const tr = n.data.translations?.[LANG], was = chunks.length;
    // the Arabic is the frozen Tanzil text as the record holds it; its plain spelling (`s`) is only for finding it
    if (LANG === "ar" && n.data.text) { chunk(di, "quran", `القرآن ${n.data.ref}`, n.data.text, [["Tanzil Project", ""]]); if (chunks.length > was && n.data.text_search) chunks.at(-1).s = n.data.text_search; }
    if (LANG === "ur" && tr?.text) chunk(di, "quran", `قرآن ${n.data.ref}، ترجمہ: فتح محمد جالندھری`, tr.text, [["Tanzil Project؛ ترجمہ: فتح محمد جالندھری", ""]]);
    if (EN && tr?.text) chunk(di, "quran", `Qur'an ${n.data.ref}, English translation by Pickthall`, tr.text, [["Tanzil Project; translation: M. Pickthall (1930)", ""]]);
  } else if (summary && share(summary) > (ARABIC ? 0.5 : 0.7)) {
    const cites = [...(n.summary?.[LANG] ?? "").matchAll(/\{cite:([^}]*)\}/g)].map((m) => { const [id, ...loc] = m[1].trim().split(/\s+/); return [sourceTitle(id), loc.join(" ")]; }).filter((c) => c[0]);
    if (!cites.length) for (const s of (n.data.sources ?? []).slice(0, 2)) { const t = sourceTitle(String(s)); if (t) cites.push([t, ""]); }
    const text = sentences(light(summary, known)).filter((s) => !NEEDS_SOURCE.test(s) && enough(s)).join(" ");
    chunk(di, "summary", "", text, cites);
    docs[di].sm = plain(text).slice(0, 420);
  }
  for (const s of n.prose?.[LANG]?.sections ?? []) cut(di, "prose", s.heading, s.markdown.replace(NEEDS_SOURCE, (x) => ` ${x} `), { known, title: sourceTitle });
  for (const p of n.data.perspectives ?? []) if (p?.summary?.[LANG]) chunk(di, "view", String(p.label?.[LANG] ?? (EN ? p.tradition : undefined) ?? ""), light(p.summary[LANG].replace(CITE, ""), known), (p.sources ?? []).slice(0, 2).map((s) => [sourceTitle(String(s)), ""]).filter((c) => c[0]));
}
const commit = graph.commit;
graph.nodes.length = 0; graph.edges.length = 0;
console.timeEnd("museum");
console.log(`museum: ${docs.length} cards, ${chunks.length} passages`);

// ---------------------------------------------------------------- the university
{
  const before = [docs.length, chunks.length];
  const { loadCurriculum } = await import("../../university/tools/lib/curriculum.mjs");
  const { applyAiReleases } = await import("../../university/tools/lib/release.mjs");
  const cur = loadCurriculum();
  const rel = applyAiReleases(cur, { uni: join(REPO, "university") });
  if (rel.problems.length) throw new Error("university release gate: " + rel.problems.slice(0, 3).join("; "));
  const released = new Set(rel.courses.map((c) => c.code ?? c));
  // the lesson files keep these section names in English in every language
  const SECTIONS = ["Why this matters", "Learn", "Read the source", "Worked example", "Common mistakes", "Summary"];
  let courses = 0;
  for (const code of [...released].sort()) {
    const dir = join(REPO, "university", "curriculum", "courses", code);
    const spec = parse(readFileSync(join(dir, "course.yaml"), "utf8"));
    const ctitle = typeof spec.title === "string" ? spec.title : spec.title?.[LANG] ?? spec.title?.en ?? code;
    // in another language, only the lessons that are translated; their pages say that no one has read the translation yet
    const files = readdirSync(join(dir, "lessons")).filter((x) => x.endsWith(`.${LANG}.md`)).sort(); if (!files.length) continue; courses++;
    const titles = new Map((spec.modules ?? []).flatMap((m) => (m.lessons ?? []).map((l) => [`${String(m.n).padStart(2, "0")}-${String(l.n).padStart(2, "0")}`, l.title?.[LANG]])));
    const cd = doc({ id: `university/${code}`, s: "u", p: `/${LANG}/courses/${code}/`, l: `${code}: ${ctitle}`, c: "lesson", r: "published", pop: 40 });
    const about = EN ? spec.description ?? spec.summary ?? spec.overview ?? spec.about : undefined;
    if (typeof about === "string") cut(cd, "lesson", "About this course", about, { known: () => false, title: () => "" });
    for (const f of files) {
      const raw = readFileSync(join(dir, "lessons", f), "utf8").replace(/\r\n/g, "\n");
      const fm = /^---\n([\s\S]*?)\n---\n/.exec(raw);
      if (!fm) { if (EN) throw new Error(`${f} has no frontmatter`); console.log(`left out, no frontmatter: ${f}`); continue; }
      const meta = parse(fm[1]);
      const lid = f.replace(`.${LANG}.md`, "");
      const di = doc({ id: `university/${code}/${lid}`, s: "u", p: `/${LANG}/courses/${code}/${lid}/`, l: (EN ? undefined : titles.get(lid)) ?? meta.title, c: "lesson", r: "published", pop: 10, ct: ctitle });
      const src = new Map((meta.sources ?? []).map((s) => [s.id, String(s.cite).slice(0, 140)]));
      const body = raw.slice(fm[0].length);
      for (const sec of body.split(/^## /m).slice(1)) {
        const nl = sec.indexOf("\n"), h = sec.slice(0, nl).trim(), md = sec.slice(nl + 1);
        if (h === "Review cards") {
          const m = /```cards\n([\s\S]*?)```/.exec(md);
          for (const c of (m && parse(m[1])) || []) if (c?.q && c?.a) chunk(di, "qa", EN ? "Review card" : "", light(String(c.a), () => false), [], light(String(c.q), () => false));
          continue;
        }
        if (!SECTIONS.includes(h)) continue;
        // `[lane]` names a source of the lesson: it becomes a citation of the passage, as {cite:} does in the museum
        const cited = md.replace(/\s*\[([a-z][a-z0-9-]*)\]/g, (x, id) => (src.has(id) ? ` {cite:${id}}` : x));
        // `### Title` opens a passage of its own
        for (const part of `\n${cited}`.split(/\n### /)) {
          const own = part.startsWith("\n") || !cited.includes("### ") ? null : part.slice(0, part.indexOf("\n")).trim();
          cut(di, "lesson", own ?? (EN ? h : ""), own ? part.slice(part.indexOf("\n") + 1) : part, { known: () => false, title: (id) => src.get(id) ?? "" });
        }
      }
    }
  }
  console.log(`university: ${docs.length - before[0]} cards, ${chunks.length - before[1]} passages, ${courses} of ${released.size} released courses`);
}

// ---------------------------------------------------------------- the school (in English only, so far)
if (EN) {
  const before = [docs.length, chunks.length];
  const S = join(REPO, "school", "content");
  const cat = parse(readFileSync(join(S, "catalog.yaml"), "utf8"));
  const gnum = (id) => cat.grades.find((g) => g.id === id).number;
  const tidy = (t) => light(String(t).replace(/\{w:([^}|]*)(?:\|[^}]*)?\}/g, "$1").replace(/\{[a-z]+:[^}]*\}/g, ""), () => false);
  for (const cid of cat.courses) {
    const dir = join(S, "courses", cid);
    const c = parse(readFileSync(join(dir, "course.yaml"), "utf8"));
    if (c.review?.status !== "released") { console.log(`school: ${cid} is not released, left out`); continue; }
    const g = gnum(c.grade), base = `/en/grades/${g}/${c.slug}/`;
    const cd = doc({ id: `school/${cid}`, s: "s", p: base, l: c.title, c: "lesson", r: "published", pop: 30, ct: `Grade ${g}` });
    if (c.about) cut(cd, "lesson", "About this course", c.about, { known: () => false, title: () => "" });
    for (const f of readdirSync(join(dir, "lessons")).filter((x) => x.endsWith(".yaml")).sort()) {
      const l = parse(readFileSync(join(dir, "lessons", f), "utf8"));
      if (l.review?.status !== "released") continue;
      const di = doc({ id: `school/${l.id}`, s: "s", p: `${base}${l.slug}/`, l: l.title, c: "lesson", r: "published", pop: 5, ct: `Grade ${g}: ${c.title}` });
      for (const t of l.terms ?? []) if (t.term && t.plain) chunk(di, "qa", "Word of the lesson", tidy(t.plain), [], `What does ${tidy(t.term)} mean?`);
      for (const st of l.steps ?? []) {
        for (const b of st.blocks ?? []) {
          if (b.type === "text" || b.type === "more") cut(di, "lesson", b.title ?? st.title ?? "", tidy(b.text ?? ""), { known: () => false, title: () => "" });
          else if (b.type === "source" && b.teach) cut(di, "lesson", st.title ?? "", tidy(b.teach), { known: () => false, title: () => "" });
        }
      }
    }
  }
  console.log(`school: ${docs.length - before[0]} cards, ${chunks.length - before[1]} passages`);
}

// ---------------------------------------------------------------- the Theory of Islam
// It is kept in a repository of its own, github.com/amado2k5/islam-museum-theory. The build checks it out; without it
// there is no complete corpus, so its absence is an error and not a smaller index.
{
  const before = [docs.length, chunks.length];
  const T = process.env.THEORY_DIR ?? join(CACHE, "theory");
  if (!existsSync(join(T, "docs", "steps"))) throw new Error(`the Theory of Islam is not at ${T}: git clone --depth 1 https://github.com/amado2k5/islam-museum-theory ${T}`);
  const D = join(T, "docs", ...(EN ? [] : [LANG])), at = EN ? "" : `/${LANG}`, whole = /^# (.+)$/m.exec(readFileSync(join(D, "theory.md"), "utf8"))[1].trim();
  const PAGES = { theory: "theory", challenges: "questions", gaps: "objections", "prior-work": "before", method: "method", about: "about", experiments: "experiments", "independent-check": "independent-check", data: "sources" };
  const files = readdirSync(join(D, "steps")).filter((f) => /^[A-Z]\d\d\.md$/.test(f)).sort(), steps = new Set(files.map((f) => f.slice(0, 3)));
  const pages = [...files.map((f) => [`steps/${f}`, `theory/${f.slice(0, 3).toLowerCase()}`, `${at}/steps/${f.slice(0, 3).toLowerCase()}/`]), ...Object.entries(PAGES).map(([f, slug]) => [`${f}.md`, `theory/${slug}`, `${at}/${slug}/`])];
  for (const [f, id, path] of pages) {
    const md = readFileSync(join(D, f), "utf8").replace(/\r\n/g, "\n"), title = /^# (?:[A-Z]\d\d\. )?(.+)$/m.exec(md)[1].trim();
    const di = doc({ id, s: "t", p: path, l: title, c: "idea", r: "published", pop: 12, ct: EN ? "The Theory of Islam" : whole });
    // "Q33" in the text names another chapter: it becomes a link to it, and stays as written
    const linked = (x) => x.replace(/\[([QHO]\d\d)\]\([^)]*\)/g, "$1").replace(/(?<![A-Za-z0-9])([QHO]\d\d)(?![A-Za-z0-9])/g, (m, s) => (steps.has(s) ? `[[theory/${s.toLowerCase()}|${s}]]` : m));
    for (const [n, sec] of md.slice(md.indexOf("\n", md.indexOf("# ")) + 1).split(/^## /m).entries()) {
      const nl = n ? sec.indexOf("\n") : -1, h = n ? sec.slice(0, nl).trim() : "";
      cut(di, "lesson", h, linked(sec.slice(nl + 1).replace(/^### (.*)$/gm, "$1:")), { known: (x) => x.startsWith("theory/"), title: () => "" });
    }
  }
  console.log(`theory: ${docs.length - before[0]} cards, ${chunks.length - before[1]} passages`);
}

// ---------------------------------------------------------------- boilerplate and duplicates
// A sentence the sites repeat on many pages ("Its place: verse 255 of 286 verses in the surah.") says nothing that
// answers a question. Counted with its numbers and linked names taken out; more than 25 times is boilerplate.
const shape = (s) => normalize(s.replace(/\[\[[^\]]*\]\]/g, " x ")).replace(/\d+/g, "0");
const seen = new Map();
for (const c of chunks) if (c.k !== "qa" && c.k !== "quran") for (const s of sentences(c.t)) { const k = shape(s); seen.set(k, (seen.get(k) ?? 0) + 1); }
const kept = [], whole = new Set();
let boiler = 0, dup = 0;
for (const c of chunks) {
  if (c.k !== "qa" && c.k !== "quran") {
    const all = sentences(c.t), ok = all.filter((s) => (seen.get(shape(s)) ?? 0) <= 25);
    if (ok.length < all.length) { boiler += all.length - ok.length; c.t = ok.join(" "); }
    if (c.t.length < 40) continue;
  }
  const k = `${c.q ?? ""}|${normalize(plain(c.t))}`;
  if (whole.has(k)) { dup++; continue; }
  whole.add(k);
  kept.push(c);
}
console.log(`${boiler} boilerplate sentences and ${dup} repeated passages left out; ${kept.length} passages of ${docs.length} cards`);

async function lines(file, list) { const w = createWriteStream(join(OUT, file)); for (const x of list) if (!w.write(JSON.stringify(x) + "\n")) await once(w, "drain"); w.end(); await once(w, "finish"); }
await lines("docs.jsonl", docs);
await lines("chunks.jsonl", kept);
const by = (k) => kept.reduce((o, c) => { const v = k(c); o[v] = (o[v] ?? 0) + 1; return o; }, {});
writeFileSync(join(OUT, "corpus.json"), JSON.stringify({ commit, lang: LANG, docs: docs.length, chunks: kept.length, cards: docs.reduce((o, d) => { o[d.s] = (o[d.s] ?? 0) + 1; return o; }, {}), passages: by((c) => docs[c.d].s), kinds: by((c) => c.k) }, null, 1));
console.log(readFileSync(join(OUT, "corpus.json"), "utf8"));
