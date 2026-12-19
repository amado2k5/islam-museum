// Turns a parsed lesson into HTML that reads without scripts, plus the data the page's scripts use.
import fs from "node:fs";
import path from "node:path";
import { parse } from "yaml";
import { marked } from "marked";
import { REPO, parseQuranRef, quranFile } from "./lesson.mjs";

marked.setOptions({ gfm: true, breaks: false });

export const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
export const json = (o) => JSON.stringify(o).replace(/</g, "\\u003c").replace(/-->/g, "--\\u003e");
const AR_DIGITS = "٠١٢٣٤٥٦٧٨٩";
export const arNum = (n) => String(n).replace(/\d/g, (d) => AR_DIGITS[+d]);

/** Wrap runs of Arabic in text nodes so that they get the Arabic face and direction. */
export function wrapArabic(html) {
  let skip = 0; // inside an element that is already Arabic
  return html.split(/(<[^>]+>)/).map((chunk) => {
    if (chunk.startsWith("<")) {
      if (/^<[a-z][^>]*\blang="ar"/.test(chunk) && !chunk.endsWith("/>")) skip++;
      else if (skip && /^<\/(span|div|p|blockquote|td|li)>/.test(chunk) && --skip < 0) skip = 0;
      return chunk;
    }
    if (skip) return chunk;
    return chunk.replace(/[\u0600-\u06FF\u0750-\u077F][\u0600-\u06FF\u0750-\u077F\u200c\u200d]*(?:[ \u00A0،؛:.]+[\u0600-\u06FF\u0750-\u077F][\u0600-\u06FF\u0750-\u077F\u200c\u200d]*)*/g, (m) => `<span lang="ar" dir="rtl" class="ar">${m}</span>`);
  }).join("");
}

// ---- The Qur'an: always from the frozen passage files, never from an author's keyboard. ----
const verseCache = new Map();
export function verse(sura, aya) {
  const k = `${sura}:${aya}`;
  if (verseCache.has(k)) return verseCache.get(k);
  const f = quranFile(sura, aya);
  let v = null;
  if (fs.existsSync(f)) { const d = parse(fs.readFileSync(f, "utf8")); v = { text: d.text, en: d.translations?.en?.text || "", translator: d.translations?.en?.translator || "Marmaduke Pickthall" }; }
  verseCache.set(k, v);
  return v;
}
const museumCache = new Map();
function museumText(id) {
  if (museumCache.has(id)) return museumCache.get(id);
  const f = path.join(REPO, "data", "passage", String(id).replace(/^passage\//, "") + ".yaml");
  let t = null;
  if (fs.existsSync(f)) { const d = parse(fs.readFileSync(f, "utf8")); t = { text: d.text || "", label: d.label?.en || "" }; }
  museumCache.set(id, t);
  return t;
}

function inlineQuran(text) {
  return text.replace(/\[\[quran:(\d+:\d+(?:-\d+)?)(?:#(\d+)(?:-(\d+))?)?\]\]/g, (all, ref, w1, w2) => {
    const r = parseQuranRef(ref);
    if (!r) return all;
    const parts = [];
    for (let a = r.from; a <= r.to; a++) { const v = verse(r.sura, a); if (v) parts.push(v.text); }
    let t = parts.join(" ");
    if (w1) { const w = t.split(/\s+/); t = w.slice(+w1 - 1, w2 ? +w2 : +w1).join(" "); }
    return `<span class="q-inline" lang="ar" dir="rtl" title="Qur'an ${esc(ref)}">${esc(t)}</span>`;
  });
}

function cites(text, ctx) {
  if (!ctx?.sourceIds?.size) return text;
  return text.replace(/\[([a-z0-9][a-z0-9-]*)\](?!\()/g, (all, id) => (ctx.sourceIds.has(id) ? `<a class="cite" href="#src-${id}" data-src="${id}">${ctx.sourceNo.get(id)}</a>` : all));
}

const CALLOUTS = { "key idea": "key", careful: "careful", definition: "def", example: "eg", "in arabic": "ar", note: "note", remember: "key", tip: "note" };
function post(html) {
  html = html.replace(/<blockquote>\s*<p><strong>([^<]{2,24}?)[.:]?<\/strong>/g, (all, label) => {
    const k = CALLOUTS[label.trim().toLowerCase()];
    return k ? `<blockquote class="callout callout-${k}"><p><strong class="callout-label">${label.trim()}</strong> ` : all;
  });
  html = html.replace(/<table>/g, '<div class="table-wrap" tabindex="0"><table>').replace(/<\/table>/g, "</table></div>");
  return wrapArabic(html);
}
export function md(text, ctx) { return post(marked.parse(cites(inlineQuran(String(text ?? "")), ctx))); }
export function inline(text, ctx) { return post(marked.parseInline(cites(inlineQuran(String(text ?? "")), ctx))); }

const slug = (s) => String(s).toLowerCase().replace(/<[^>]+>/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "x";
export const SECTION_SLUG = { "Why this matters": "why", "Before you start": "before", Learn: "learn", "Read the source": "source", "Worked example": "example", "Your turn": "turn", "Common mistakes": "mistakes", Summary: "summary", "Review cards": "cards", "Going further": "further" };

/** The compact form of an exercise that the page's script reads; all text already rendered to HTML. */
function exerciseData(x, ctx) {
  const h = (s) => inline(s, ctx);
  const base = { id: x.id, type: x.type, prompt: h(x.prompt), explain: x.explain ? h(x.explain) : "" };
  if (x.type === "choice") return { ...base, multiple: x.multiple === true, options: x.options.map((o) => ({ h: h(o.text), ok: o.correct === true, why: o.why ? h(o.why) : "" })) };
  if (x.type === "match") return { ...base, pairs: x.pairs.map((p) => ({ l: h(p.left), r: h(p.right) })) };
  if (x.type === "order") return { ...base, items: x.items.map(h) };
  if (x.type === "cloze") {
    const parts = String(x.text).split(/(\{\{[^}]+\}\})/).filter((p) => p !== "").map((p) => (p.startsWith("{{") ? { a: p.slice(2, -2).split("|").map((s) => s.trim()) } : h(p).replace(/^\s+|\s+$/g, (m) => (m ? " " : ""))));
    return { ...base, parts, bank: Array.isArray(x.bank) ? x.bank.map(String) : null };
  }
  if (x.type === "numeric") return { ...base, answer: String(x.answer), tol: Number(x.tolerance) || 0, unit: x.unit ? String(x.unit) : "", steps: (x.steps || []).map(h) };
  if (x.type === "classify") return { ...base, cats: x.categories.map(h), items: x.items.map((i) => ({ h: h(i.text), c: x.categories.indexOf(i.category), why: i.why ? h(i.why) : "" })) };
  if (x.type === "label") return { ...base, labels: x.labels.map(h), segs: x.segments.map((s) => ({ h: h(s.text), l: x.labels.indexOf(s.label) })), rtl: x.dir === "rtl" };
  if (x.type === "respond") return { ...base, min: x.min_words, rubric: x.rubric.map(h), model: h(x.model) };
  return base;
}

/** What a reader without scripts sees: the question, and the answer behind a disclosure. */
function exerciseStatic(d, T) {
  let q = "", a = "";
  if (d.type === "choice") { q = `<ol class="ex-opts" type="a">${d.options.map((o) => `<li>${o.h}</li>`).join("")}</ol>`; a = `<ul>${d.options.map((o) => `<li>${o.ok ? "✓" : "✗"} ${o.h}${o.why ? `: ${o.why}` : ""}</li>`).join("")}</ul>`; }
  else if (d.type === "match") { q = `<div class="ex-cols"><ul>${d.pairs.map((p) => `<li>${p.l}</li>`).join("")}</ul><ul>${[...d.pairs].reverse().map((p) => `<li>${p.r}</li>`).join("")}</ul></div>`; a = `<ul>${d.pairs.map((p) => `<li>${p.l} → ${p.r}</li>`).join("")}</ul>`; }
  else if (d.type === "order") { q = `<ul>${[...d.items].sort((x, y) => x.length - y.length).map((i) => `<li>${i}</li>`).join("")}</ul>`; a = `<ol>${d.items.map((i) => `<li>${i}</li>`).join("")}</ol>`; }
  else if (d.type === "cloze") { q = `<p>${d.parts.map((p) => (typeof p === "string" ? p : "______")).join("")}</p>${d.bank ? `<p class="ex-bank">${d.bank.map(esc).join(" · ")}</p>` : ""}`; a = `<p>${d.parts.map((p) => (typeof p === "string" ? p : `<strong>${esc(p.a[0])}</strong>`)).join("")}</p>`; }
  else if (d.type === "numeric") { a = `<p><strong>${esc(d.answer)}${d.unit ? " " + esc(d.unit) : ""}</strong></p><ol>${d.steps.map((s) => `<li>${s}</li>`).join("")}</ol>`; }
  else if (d.type === "classify") { q = `<p class="ex-bank">${d.cats.join(" · ")}</p><ul>${d.items.map((i) => `<li>${i.h}</li>`).join("")}</ul>`; a = `<ul>${d.items.map((i) => `<li>${i.h} → <strong>${d.cats[i.c]}</strong>${i.why ? `: ${i.why}` : ""}</li>`).join("")}</ul>`; }
  else if (d.type === "label") { q = `<p class="ex-bank">${d.labels.join(" · ")}</p><p${d.rtl ? ' dir="rtl"' : ""}>${d.segs.map((s) => `<span class="seg">${s.h}</span>`).join(" ")}</p>`; a = `<ul>${d.segs.map((s) => `<li>${s.h} → <strong>${d.labels[s.l]}</strong></li>`).join("")}</ul>`; }
  else if (d.type === "respond") { q = `<p class="ex-hint">${T("ex.write", { n: d.min })}</p>`; a = `<ul>${d.rubric.map((r) => `<li>${r}</li>`).join("")}</ul><div class="ex-model">${d.model}</div>`; }
  return `<div class="ex-static"><div class="ex-q">${q}</div><details><summary>${T("ex.show")}</summary>${a}${d.explain ? `<p class="ex-explain">${d.explain}</p>` : ""}</details></div>`;
}

function passageHtml(p, T, ctx) {
  if (p.quran !== undefined) {
    const r = parseQuranRef(p.quran);
    const rows = [];
    for (let a = r.from; a <= r.to; a++) { const v = verse(r.sura, a); if (v) rows.push({ a, ...v }); }
    const ar = rows.map((v) => `${esc(v.text)} <span class="aya">${arNum(v.a)}</span>`).join(" ");
    const en = rows.map((v) => (rows.length > 1 ? `<sup>${v.a}</sup> ` : "") + esc(v.en)).join(" ");
    return `<figure class="passage passage-quran" data-ref="${esc(p.quran)}"><figcaption><span class="p-ref">${T("p.quran")} ${esc(p.quran)}</span><span class="p-kind">${T("p.primary")}</span></figcaption><div class="q-ar" lang="ar" dir="rtl">${ar}</div><blockquote class="p-en">${en}</blockquote><p class="p-credit">${T("p.quranCredit")}</p>${p.note ? `<p class="p-note">${inline(p.note, ctx)}</p>` : ""}</figure>`;
  }
  const m = p.museum ? museumText(p.museum) : null;
  const ar = m?.text || p.ar || "";
  const who = p.paraphrase === true ? T("p.paraphrase") : `${T("p.translation")}: ${esc(p.translation === "Course translation" ? T("p.course") : p.translation)}`;
  return `<figure class="passage"${p.museum ? ` data-museum="${esc(p.museum)}"` : ""}><figcaption><span class="p-ref">${inline(p.cite, ctx)}</span><span class="p-kind">${T("p.primary")}</span></figcaption>${ar ? `<div class="p-ar" lang="ar" dir="rtl">${esc(ar)}</div>` : ""}<blockquote class="p-en">${inline(p.en, ctx)}</blockquote><p class="p-credit">${who}${p.museum ? ` · ${T("p.museum")}` : ""}</p>${p.note ? `<p class="p-note">${inline(p.note, ctx)}</p>` : ""}</figure>`;
}

function timelineHtml(d, ctx) {
  const items = d.items.map((i) => { const y = i.year !== undefined && i.ce !== undefined ? `${i.year}/${i.ce}` : i.year !== undefined ? `${i.year} AH` : `${i.ce} CE`; return `<li><span class="tl-y">${esc(y)}</span><span class="tl-dot"></span><span class="tl-l">${inline(i.label, ctx)}</span></li>`; }).join("");
  return `<figure class="viz timeline">${d.title ? `<figcaption>${inline(d.title, ctx)}</figcaption>` : ""}<ol>${items}</ol></figure>`;
}
function chainHtml(d, ctx) {
  return `<figure class="viz chain">${d.title ? `<figcaption>${inline(d.title, ctx)}</figcaption>` : ""}<ol>${d.links.map((l, i) => `<li><span class="ch-n">${i + 1}</span><span class="ch-l">${inline(l, ctx)}</span></li>`).join("")}</ol></figure>`;
}
function compareHtml(d, ctx) {
  return `<figure class="viz compare">${d.title ? `<figcaption>${inline(d.title, ctx)}</figcaption>` : ""}<div class="table-wrap" tabindex="0"><table><thead><tr><th></th>${d.columns.map((c) => `<th>${inline(c, ctx)}</th>`).join("")}</tr></thead><tbody>${d.rows.map((r) => `<tr><th scope="row">${inline(r.label ?? "", ctx)}</th>${r.cells.map((c) => `<td>${inline(c, ctx)}</td>`).join("")}</tr>`).join("")}</tbody></table></div></figure>`;
}

/**
 * Render one lesson. `T(key, vars)` gives interface text in the page's language.
 * Returns { html, outline, exercises, cards, sources }.
 */
export function renderLesson(lesson, T) {
  const L = lesson.parsed;
  const sources = Array.isArray(L.meta.sources) ? L.meta.sources : [];
  const ctx = { sourceIds: new Set(sources.map((s) => s.id)), sourceNo: new Map(sources.map((s, i) => [s.id, i + 1])) };
  const outline = [];
  const exercises = [];
  // Preserve the first historical fragment, then disambiguate repeated headings
  // across sections (non-Latin headings share the legacy "x" slug).
  const headingIds = new Set();
  let cards = [];
  let html = "";
  for (const s of L.sections) {
    const key = SECTION_SLUG[s.title] || slug(s.title);
    outline.push({ id: `s-${key}`, key, title: s.title, sub: [] });
    let inner = "";
    for (const p of s.parts) {
      if (p.md !== undefined) {
        let h = md(p.md, ctx);
        h = h.replace(/<h3>([\s\S]*?)<\/h3>/g, (all, t) => {
          const base = `h-${slug(t)}-${outline[outline.length - 1].sub.length + 1}`;
          let id = base, n = 2;
          while (headingIds.has(id)) id = `${base}-${n++}`;
          headingIds.add(id);
          outline[outline.length - 1].sub.push({ id, title: t.replace(/<[^>]+>/g, "") });
          return `<h3 id="${id}">${t}</h3>`;
        });
        inner += h;
      } else if (p.block?.data) {
        const b = p.block;
        if (b.kind === "exercise") { const d = exerciseData(b.data, ctx); exercises.push({ id: d.id, type: d.type, section: key }); inner += `<section class="ex" id="ex-${esc(d.id)}" data-ex="${esc(d.id)}" data-type="${d.type}"><script type="application/json">${json(d)}</script><p class="ex-prompt">${d.prompt}</p>${exerciseStatic(d, T)}</section>`; }
        else if (b.kind === "passage") inner += passageHtml(b.data, T, ctx);
        else if (b.kind === "cards") { cards = b.data.map((c) => ({ q: inline(c.q, ctx), a: inline(String(c.a), ctx) })); inner += `<div class="cards" data-cards><script type="application/json">${json(cards)}</script>${cards.map((c) => `<details class="card"><summary>${c.q}</summary><p>${c.a}</p></details>`).join("")}</div>`; }
        else if (b.kind === "timeline") inner += timelineHtml(b.data, ctx);
        else if (b.kind === "chain") inner += chainHtml(b.data, ctx);
        else if (b.kind === "compare") inner += compareHtml(b.data, ctx);
      }
    }
    html += `<section class="ls ls-${key}" id="s-${key}" data-section="${key}"><h2>${esc(T("sec." + key))}</h2>${inner}</section>`;
  }
  const src = `<section class="ls ls-sources" id="s-sources"><h2>${esc(T("sec.sources"))}</h2><ol class="sources">${sources.map((s) => `<li id="src-${esc(s.id)}"><span class="src-kind src-${esc(s.kind)}">${esc(T("kind." + s.kind))}</span> ${inline(s.cite)}</li>`).join("")}</ol></section>`;
  return { html: html + src, outline, exercises, cards, sources };
}
