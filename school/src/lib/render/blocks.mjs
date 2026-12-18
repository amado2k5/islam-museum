// Renders content blocks to semantic HTML that works without scripts: every question shows
// its feedback and answer through native <details>, and the browser scripts only add to that.
import { esc, expandVerses } from "../util.mjs";
import { inline, prose } from "../text.mjs";
import { verseHtml, verseSpans } from "../words.mjs";

export const domId = (id) => String(id).replace(/[^a-zA-Z0-9_-]+/g, "-");

/**
 * @param {object} ctx  { U, A, site, svg(assetId), recordId, outcomeId, h (heading level for activity titles) }
 */
export function renderBlocks(blocks, ctx) {
  return (blocks ?? []).map((b) => renderBlock(b, ctx)).join("\n");
}

export function renderBlock(b, ctx) {
  const fn = RENDER[b.type];
  if (!fn) throw new Error(`No renderer for block type "${b.type}"`);
  return fn(b, ctx);
}

const H = (ctx, extra = 0) => `h${Math.min(6, (ctx.h ?? 3) + extra)}`;
const actAttrs = (b, ctx, type) => {
  const full = `${ctx.recordId}.${b.id}`;
  return { full, dom: domId(full), attrs: `id="${domId(full)}" data-act="${type}" data-id="${esc(full)}"${b.evidence ? ` data-evidence="${b.evidence}"` : ""}${ctx.outcomeId ? ` data-outcome="${esc(ctx.outcomeId)}"` : ""}` };
};

// ---- sources ---------------------------------------------------------------------------------
export function verseList(ref, ctx) {
  const q = ctx.site.quran;
  const verses = expandVerses(ref.slice(2)).map((k) => ({ key: k, ...q.verses[k] }));
  const first = verses[0], last = verses[verses.length - 1];
  const label = `Qur’an ${first.sura}:${first.aya}${last.aya !== first.aya ? `–${last.aya}` : ""}`;
  return { verses, label, sura: first.sura_name };
}

/**
 * In Tanzil's text the first verse of a surah carries the line that opens the surah (the basmalah) in front
 * of it, and the English meaning does not. The Arabic is shown as it is; this note tells the reader why the
 * two differ. The line is recognised by comparing with verse 1:1 of the snapshot: it is never typed here.
 */
export function openingNote(v, ctx) {
  const opening = ctx.site.quran.verses?.["1:1"]?.text;
  return opening && Number(v.sura) !== 1 && Number(v.aya) === 1 && String(v.text).startsWith(opening) ? `<p class="note opening-note">${ctx.U("source.opening")}</p>` : "";
}

function sourceQuran(b, ctx) {
  const { U } = ctx;
  const { verses, label, sura } = verseList(b.ref, ctx);
  const id = `src-${domId(b.ref)}-${ctx.seq()}`;
  // The number is real text, not a list marker: a lesson that says "verse 12" must be able to point at it.
  const rows = verses.map((v) => `<li class="ayah" value="${v.aya}"><p class="ayah-n">${v.sura}:${v.aya}</p>
<p class="ar quran" lang="ar" dir="rtl">${verseHtml(v, ctx.site.quran)}</p>
${openingNote(v, ctx)}<p class="tr">${esc(v.en)}</p></li>`).join("\n");
  return `<figure class="source source-quran" aria-labelledby="${id}">
<figcaption id="${id}"><span class="source-ref">${esc(label)}</span> <span class="source-sura">${U("source.surah")} ${esc(sura)}</span></figcaption>
<ol class="ayat">${rows}</ol>
<p class="credit">${U("source.arabicCredit")} <a href="https://tanzil.net" rel="noopener external">tanzil.net</a>. ${U("source.translationCredit")}</p>
${b.teach ? `<div class="teach"><${H(ctx)}>${esc(b.teach_heading ?? ctx.text("source.teach"))}</${H(ctx)}>${prose(b.teach)}</div>` : ""}
${b.applies ? `<div class="applies"><${H(ctx, 1)}>${U("source.applies")}</${H(ctx, 1)}>${prose(b.applies)}</div>` : ""}
<p class="recite-note">${U("source.noRecitation")}</p>
</figure>`;
}

function sourceHadith(b, ctx) {
  const { U } = ctx;
  const r = ctx.site.hadith.reports.find((x) => `h:${x.id}` === b.ref);
  const id = `src-${domId(b.ref)}-${ctx.seq()}`;
  return `<figure class="source source-hadith" aria-labelledby="${id}">
<figcaption id="${id}"><span class="source-ref">${esc(r.collection)} ${esc(r.number)}</span> <span class="source-sura">${U("source.narratedBy")} ${esc(r.narrator)}</span></figcaption>
<p class="about"><span class="about-label">${U("source.inOurWords")}</span> ${inline(r.about)}</p>
${b.teach ? `<div class="teach"><${H(ctx)}>${esc(b.teach_heading ?? ctx.text("source.teach"))}</${H(ctx)}>${prose(b.teach)}</div>` : ""}
${b.applies ? `<div class="applies"><${H(ctx, 1)}>${U("source.applies")}</${H(ctx, 1)}>${prose(b.applies)}</div>` : ""}
<p class="credit">${U("source.hadithCredit")} <a href="${ctx.url("sources")}#${domId(`h-${r.id}`)}">${U("source.seeRegister")}</a></p>
</figure>`;
}

/** The source a check question asks about: the verses or the report, with no teaching note. */
export function shownSource(ref, ctx) { return ref.startsWith("q:") ? sourceQuran({ ref }, ctx) : sourceHadith({ ref }, ctx); }

// ---- pictures ---------------------------------------------------------------------------------
/**
 * A registered picture beside the words of an option or an item, or "" when there is none. The words are its
 * name, so the picture itself says nothing to a screen reader, and "Listen" reads the words alone.
 * A WebP picture is an <img> with its real width and height; a drawing is the SVG itself.
 * On a screen page the picture loads only when the reader comes near it. The print pack passes `eager`,
 * because not every browser fetches a waiting picture when a page is printed.
 */
export function pictureHtml(ctx, id, { eager = false } = {}) {
  if (!id) return "";
  const pic = ctx.picture(id);
  if (pic) return `<img class="pic" src="${pic.src}" width="${pic.width}" height="${pic.height}" alt=""${eager ? "" : ' loading="lazy"'} decoding="async"> `;
  return `<span class="pic pic-svg" aria-hidden="true">${ctx.svg(id)}</span> `;
}
/** One line under an activity whose options show a generated picture: made with an AI tool, not a photograph. */
const picturesCredit = (ctx, list) => (list.some((x) => x?.picture && ctx.asset(x.picture)?.generated) ? `\n<p class="credit pic-credit">${ctx.U("pic.creditMany")}</p>` : "");

// ---- shared pieces of an activity ---------------------------------------------------------------
function optionRows(options, name, ctx, /** @type {{ unsure?: string }} */ { unsure } = {}) {
  const { U } = ctx;
  const rows = options.map((o) => `<div class="opt" data-opt="${esc(o.id)}"${o.correct ? " data-correct" : ""}>
<label${o.picture ? ' class="opt-pic"' : ""}><input type="radio" name="${name}" value="${esc(o.id)}"> ${pictureHtml(ctx, o.picture)}<span class="opt-t">${inline(o.text)}</span></label>
<details class="fb"><summary>${U("act.ifChosen")}</summary><p class="fb-t">${inline(o.feedback)}</p></details>
</div>`);
  if (unsure) rows.push(`<div class="opt opt-unsure" data-opt="unsure">
<label><input type="radio" name="${name}" value="unsure"> <span class="opt-t">${U("act.unsure")}</span></label>
<details class="fb"><summary>${U("act.ifChosen")}</summary><p class="fb-t">${inline(unsure)}</p></details>
</div>`);
  return rows.join("\n");
}
const modelAnswer = (options, ctx) => options.filter((o) => o.correct).map((o) => `<p class="model"><strong>${inline(o.text)}</strong></p><p>${inline(o.feedback)}</p>`).join("\n");
const hintBox = (hint, ctx) => (hint ? `<details class="hint"><summary>${ctx.U("act.hint")}</summary><p>${inline(hint)}</p></details>` : "");
const checkBtn = (ctx) => `<p class="act-btns js-only"><button type="submit" class="btn">${ctx.U("act.check")}</button></p>`;
const outBox = () => `<div class="act-out" role="status" aria-live="polite"></div>`;

function choiceForm(b, dom, ctx, /** @type {{ stage?: string, prompt?: string, options: any[], unsure?: string, hint?: string }} */ { stage = "main", prompt, options, unsure, hint }) {
  const { U } = ctx;
  const name = `${dom}-${stage}`;
  return `<form class="act-form" data-stage="${stage}">
<fieldset class="opts${options.some((o) => o.picture) ? " opts-pics" : ""}" aria-labelledby="${name}-q ${name}-how"><legend class="vh" id="${name}-how">${U("act.chooseOne")}</legend>
${optionRows(options, name, ctx, { unsure })}
</fieldset>
${checkBtn(ctx)}
${outBox()}
${hintBox(hint, ctx)}
<details class="answer"><summary>${U("act.showMe")}</summary>${modelAnswer(options, ctx)}</details>
</form>`;
}

// ---- block renderers ------------------------------------------------------------------------------
const RENDER = {
  story: (b) => `<div class="story">${prose(b.text)}</div>`,
  text: (b) => `<div class="text">${prose(b.text)}</div>`,
  more: (b, ctx) => `<details class="more"><summary>${ctx.U("lesson.readMore")}: ${inline(b.title)}</summary>${prose(b.text)}${b.source ? `<p class="credit">${sourceLabel(b.source, ctx)}</p>` : ""}</details>`,
  source: (b, ctx) => (b.ref.startsWith("q:") ? sourceQuran(b, ctx) : sourceHadith(b, ctx)),
  gloss: (b, ctx) => {
    const t = ctx.terms.find((x) => x.id === b.term);
    return `<aside class="gloss"><p><span class="gloss-label">${ctx.U("lesson.word")}</span> <dfn id="term-${domId(t.id)}">${esc(t.term)}</dfn> ${ctx.U("lesson.means")} ${inline(t.plain)}.</p></aside>`;
  },
  figure: (b, ctx) => {
    const a = ctx.site.assets.assets.find((x) => x.id === b.asset);
    const state = b.state ?? "before";
    const alt = state === "after" ? a.alt_after : a.alt_before;
    const pic = ctx.picture(a.id);
    // Keep existing drawing names. An unnamed SVG image inherits the registered description
    // already used by its wrapper, without hiding any of the diagram’s own text.
    let svg = pic ? "" : ctx.svg(a.id);
    if (/^<svg\b[^>]*\brole="img"/.test(svg)
      && !/^<svg\b[^>]*\b(?:aria-label|aria-labelledby|title)=/.test(svg)
      && !/<title\b/.test(svg)) {
      svg = svg.replace(/^<svg\b/, `<svg aria-label="${esc(alt)}"`);
    }
    // A generated picture is an image with its real size (no jump while it loads), fetched only when it comes
    // near the screen. The words that say what it shows stay beside it, for a reader who has pictures off.
    const art = pic
      ? `<div class="fig-art"><img class="pic" src="${pic.src}" width="${pic.width}" height="${pic.height}" alt="${esc(alt)}" loading="lazy" decoding="async"></div>
<div class="pic-alt">${ctx.U("fig.pictureSays")} ${inline(alt)}</div>`
      : `<div class="fig-art" role="img" aria-label="${esc(alt)}">${svg}</div>`;
    return `<figure class="fig${pic ? " fig-pic" : ""}" data-asset="${esc(a.id)}" data-state="${state}">
${art}
${state === "after" && a.note ? `<aside class="paper-note"><p class="paper-note-h">${inline(a.note.heading)}</p><p>${inline(a.note.text)}</p><p class="paper-note-s">${inline(a.note.signed)}</p></aside>` : ""}
<figcaption>${inline(b.caption ?? a.caption ?? a.title)}</figcaption>
${pic && a.generated ? `<p class="credit pic-credit">${ctx.U("pic.credit")}</p>\n` : ""}<details class="fig-desc"><summary>${ctx.U("fig.describe")}</summary>${state === "after" ? `<p>${inline(a.alt_after)}</p>` : `<ul>${a.text_equivalent.map((t) => `<li>${inline(t)}</li>`).join("")}</ul>`}</details>
</figure>`;
  },
  example: (b, ctx) => `<section class="example"><${H(ctx)}>${inline(b.title)}</${H(ctx)}>
<p class="setup">${inline(b.setup)}</p>
<dl>${b.moves.map((m) => `<div><dt>${inline(m.label)}</dt><dd>${inline(m.text)}</dd></div>`).join("")}</dl></section>`,
  compare: (b) => `<div class="table-wrap" tabindex="0" role="group"${b.title ? ` aria-label="${esc(b.title)}"` : ""}><table class="compare">${b.title ? `<caption>${inline(b.title)}</caption>` : ""}
<thead><tr><td></td>${b.columns.map((c) => `<th scope="col">${inline(c)}</th>`).join("")}</tr></thead>
<tbody>${b.rows.map((r) => `<tr><th scope="row">${inline(r.label)}</th>${r.cells.map((c) => `<td>${inline(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`,
  sequence: (b, ctx) => `<section class="sequence">${b.title ? `<${H(ctx)}>${inline(b.title)}</${H(ctx)}>` : ""}
<ol>${b.items.map((it) => `<li>${it.label ? `<strong>${inline(it.label)}</strong> ` : ""}${inline(it.text)}</li>`).join("")}</ol>${b.note ? `<p class="note">${inline(b.note)}</p>` : ""}</section>`,
  verse: (b, ctx) => {
    const { U } = ctx;
    const { verses: [v], label, sura } = verseList(b.ref, ctx);
    const id = `src-${domId(b.ref)}-${ctx.seq()}`;
    const marks = (b.marks ?? []).map((m, i) => ({ ...m, tag: String.fromCharCode(65 + i) }));
    const marked = new Map();
    for (const m of marks) for (const n of m.words) marked.set(n, [...(marked.get(n) ?? []), m.tag]);
    // Colour is never the only cue: each marked word is underlined and lettered, and listed below by number.
    const list = marks.map((m) => `<li><strong>${U("vocab.mark", { tag: m.tag })}</strong>, ${m.words.length > 1 ? U("vocab.wordsList", { n: m.words.join(", ") }) : U("vocab.word", { n: m.words[0] })}: ${inline(m.label)}</li>`).join("");
    return `<figure class="source source-quran verse-words${b.numbered ? " q-numbered" : ""}" aria-labelledby="${id}">
<figcaption id="${id}"><span class="source-ref">${esc(label)}</span> <span class="source-sura">${U("source.surah")} ${esc(sura)}</span></figcaption>
<p class="ayah-n">${v.sura}:${v.aya}</p>
<p class="ar quran" lang="ar" dir="rtl">${verseSpans(v, ctx.site.quran, marked)}</p>
${openingNote(v, ctx)}<p class="tr">${esc(v.en)}</p>
${list ? `<ul class="mark-list">${list}</ul>` : ""}
<p class="credit">${U("source.arabicCredit")} <a href="https://tanzil.net" rel="noopener external">tanzil.net</a>. ${U("source.translationCredit")}</p>
${b.teach ? `<div class="teach">${prose(b.teach)}</div>` : ""}
<p class="recite-note">${U("source.noRecitation")}</p>
</figure>`;
  },
  words: (b, ctx) => {
    const { U } = ctx;
    const q = ctx.site.quran;
    let ofVerse = false;
    const rows = b.entries.map((id) => {
      // The build has qualified tokens by course; an entry listed by id is looked up in this course.
      const e = ctx.words.get(`${ctx.course.id}/${id}`);
      let arabic;
      if (e.quran) {
        ofVerse = true;
        const v = q.verses[e.quran];
        arabic = `<p class="ar quran" lang="ar" dir="rtl">${verseSpans(v, q, new Map([[e.word, []]]))}</p>${openingNote(v, ctx)}<p class="tr">${esc(v.en)}</p><p class="note">${U("vocab.inVerse", { n: e.word, ref: e.quran })}</p>`;
      } else arabic = `<bdi class="w-ar" lang="ar" dir="rtl">${esc(e.ar)}</bdi>`;
      return `<tr><td>${arabic}</td><th scope="row">${esc(e.translit)}</th><td>${inline(e.meaning)}${e.note ? `<p class="note">${inline(e.note)}</p>` : ""}</td></tr>`;
    }).join("");
    return `<div class="table-wrap" tabindex="0" role="group" aria-label="${esc(b.title ?? ctx.text("vocab.words"))}"><table class="compare vocab">${b.title ? `<caption>${inline(b.title)}</caption>` : ""}
<thead><tr><th scope="col">${U("vocab.arabic")}</th><th scope="col">${U("vocab.translit")}</th><th scope="col">${U("vocab.meaning")}</th></tr></thead>
<tbody>${rows}</tbody></table></div>${ofVerse ? `
<p class="credit">${U("source.arabicCredit")} <a href="https://tanzil.net" rel="noopener external">tanzil.net</a>. ${U("source.translationCredit")}</p>` : ""}`;
  },
  safety: (b, ctx) => `<aside class="safety" role="note"><${H(ctx)}>${inline(b.title)}</${H(ctx)}>${prose(b.text)}</aside>`,

  choice: (b, ctx) => {
    const { dom, attrs } = actAttrs(b, ctx, "choice");
    const { U } = ctx;
    const reason = b.reason ? `<div class="act-reason" data-part="reason"><${H(ctx, 1)} id="${dom}-reason-q" class="act-q2">${inline(b.reason.prompt)}</${H(ctx, 1)}>
${choiceForm(b, dom, ctx, { stage: "reason", options: b.reason.options })}</div>` : "";
    const retry = b.retry ? `<details class="act-retry" data-part="retry"><summary>${U("act.another")}</summary><p id="${dom}-retry-q" class="act-q2">${inline(b.retry.prompt)}</p>
${choiceForm(b, dom, ctx, { stage: "retry", options: b.retry.options })}</details>` : "";
    return `<section class="act act-choice" role="group" ${attrs} aria-labelledby="${dom}-main-q">
<${H(ctx)} class="act-q" id="${dom}-main-q">${inline(b.prompt)}</${H(ctx)}>
${choiceForm(b, dom, ctx, { stage: "main", options: b.options, unsure: b.unsure, hint: b.hint })}
${reason}
${retry}${picturesCredit(ctx, [...b.options, ...(b.reason?.options ?? []), ...(b.retry?.options ?? [])])}
</section>`;
  },

  sort: (b, ctx) => {
    const { dom, attrs } = actAttrs(b, ctx, "sort");
    const { U } = ctx;
    const label = (id) => b.categories.find((c) => c.id === id).label;
    // An item with `also` has more than one right place: the model answer names every one of them.
    const labels = (it) => [it.category, ...(it.also ?? [])].map(label).join(" / ");
    const items = b.items.map((it) => `<fieldset class="sort-item" data-item="${esc(it.id)}" data-answer="${esc([it.category, ...(it.also ?? [])].join(" "))}">
<legend>${pictureHtml(ctx, it.picture)}${inline(it.text)}</legend>
<div class="sort-cats">${b.categories.map((c) => `<label><input type="radio" name="${dom}-${esc(it.id)}" value="${esc(c.id)}"> <span>${inline(c.label)}</span></label>`).join("")}</div>
<details class="fb"><summary>${U("act.whereGoes")}</summary><p class="fb-t"><strong>${inline(labels(it))}</strong> ${inline(it.feedback)}</p></details>
<p class="item-out" hidden></p>
</fieldset>`).join("\n");
    return `<section class="act act-sort" role="group" ${attrs} aria-labelledby="${dom}-q">
<${H(ctx)} class="act-q" id="${dom}-q">${inline(b.prompt)}</${H(ctx)}>
<form class="act-form">
${items}
${checkBtn(ctx)}
${outBox()}
${hintBox(b.hint, ctx)}
</form>
${b.after ? `<p class="act-after">${inline(b.after)}</p>` : ""}${picturesCredit(ctx, b.items)}
</section>`;
  },

  order: (b, ctx) => {
    const { dom, attrs } = actAttrs(b, ctx, "order");
    const { U, A } = ctx;
    const text = (id) => b.items.find((i) => i.id === id).text;
    // Shown in the order written in the record, which authors keep different from the model order.
    const items = b.items.map((it) => `<li class="order-item${it.picture ? " order-pic" : ""}" data-item="${esc(it.id)}">${pictureHtml(ctx, it.picture)}<span class="order-t">${inline(it.text)}</span>
<span class="order-btns js-only"><button type="button" class="btn-icon" data-move="up" ${A("aria-label", "act.moveUp")}><span aria-hidden="true">↑</span></button><button type="button" class="btn-icon" data-move="down" ${A("aria-label", "act.moveDown")}><span aria-hidden="true">↓</span></button></span></li>`).join("\n");
    return `<section class="act act-order" role="group" ${attrs} data-orders="${esc(JSON.stringify(b.orders))}" aria-labelledby="${dom}-q">
<${H(ctx)} class="act-q" id="${dom}-q">${inline(b.prompt)}</${H(ctx)}>
<p class="act-how js-only">${U("act.orderHow")}</p>
<form class="act-form">
<ol class="order-list">${items}</ol>
${checkBtn(ctx)}
${outBox()}
${hintBox(b.hint, ctx)}
<details class="answer"><summary>${U("act.showOrder")}</summary><ol>${b.orders[0].map((id) => `<li>${inline(text(id))}</li>`).join("")}</ol><p>${inline(b.why)}</p>${b.orders.length > 1 ? `<p>${U("act.otherOrders")}</p>` : ""}</details>
</form>${picturesCredit(ctx, b.items)}
</section>`;
  },

  case: (b, ctx) => {
    const { dom, attrs } = actAttrs(b, ctx, "case");
    const { U } = ctx;
    const branches = b.branches.map((br) => {
      const inner = br.follow ? renderBlock({ ...br.follow, id: `${b.id}.${br.id}.${br.follow.id}` }, { ...ctx, h: (ctx.h ?? 3) + 1 }) : "";
      return `<li class="branch" data-branch="${esc(br.id)}"><details name="${dom}">
<summary><span class="branch-label">${inline(br.label)}</span></summary>
<div class="branch-body"><p class="outcome"><span class="outcome-label">${U("case.whatHappens")}</span> ${inline(br.outcome)}</p>
${inner}
<p class="branch-back"><a href="#${dom}">${U("case.backToChoices")}</a></p></div>
</details></li>`;
    }).join("\n");
    return `<section class="act act-case" role="group" ${attrs} aria-labelledby="${dom}-q">
<${H(ctx)} class="act-q" id="${dom}-q" tabindex="-1">${inline(b.prompt)}</${H(ctx)}>
${b.note ? `<p class="act-how">${inline(b.note)}</p>` : `<p class="act-how">${U("case.how")}</p>`}
<ul class="branches">${branches}</ul>
</section>`;
  },

  inspect: (b, ctx) => {
    const { dom, attrs } = actAttrs(b, ctx, "inspect");
    return `<section class="act act-inspect" role="group" ${attrs} aria-labelledby="${dom}-q">
<${H(ctx)} class="act-q" id="${dom}-q">${inline(b.prompt)}</${H(ctx)}>
<ul class="clues">${b.clues.map((c) => `<li><details data-clue="${esc(c.id)}"><summary>${inline(c.label)}</summary><p>${inline(c.reveal)}</p></details></li>`).join("")}</ul>
</section>`;
  },

  listen: (b, ctx) => {
    const { dom, attrs } = actAttrs(b, ctx, "listen");
    const { U } = ctx;
    const phrases = b.phrases.map((p) => {
      const { verses, label } = verseList(p.ref, ctx);
      return `<li class="phrase"><p class="phrase-ref">${esc(label)}</p>
${verses.map((v) => `${verses.length > 1 ? `<p class="ayah-n">${v.sura}:${v.aya}</p>` : ""}<p class="ar quran" lang="ar" dir="rtl">${verseHtml(v, ctx.site.quran)}</p>${openingNote(v, ctx)}<p class="tr">${esc(v.en)}</p>`).join("\n")}
<p class="gist"><span class="about-label">${U("listen.gist")}</span> ${inline(p.gist)}</p></li>`;
    }).join("\n");
    return `<section class="act act-listen" role="group" ${attrs} aria-labelledby="${dom}-q">
<${H(ctx)} class="act-q" id="${dom}-q">${U("listen.title")}</${H(ctx)}>
${prose(b.intro)}
<p class="recite-note">${U("source.noRecitation")}</p>
<ol class="phrases">${phrases}</ol>
<p class="credit">${U("source.arabicCredit")} <a href="https://tanzil.net" rel="noopener external">tanzil.net</a>. ${U("source.translationCredit")}</p>
${b.note ? `<p class="note">${inline(b.note)}</p>` : ""}
</section>`;
  },

  teachback: (b, ctx) => {
    const { dom, attrs } = actAttrs(b, ctx, "teachback");
    const { U } = ctx;
    return `<section class="act act-teachback" role="group" ${attrs} aria-labelledby="${dom}-q">
<${H(ctx)} class="act-q" id="${dom}-q">${inline(b.prompt)}</${H(ctx)}>
<p class="act-how">${U("teach.how")}</p>
<details class="answer"><summary>${U("teach.showModel")}</summary>${prose(b.model)}
<p>${U("teach.criteria")}</p><ul class="criteria">${b.criteria.map((c, i) => `<li><label><input type="checkbox" name="${dom}-c${i}"> <span>${inline(c)}</span></label></li>`).join("")}</ul></details>
</section>`;
  },

  selfcheck: (b, ctx) => {
    const { dom, attrs } = actAttrs(b, ctx, "selfcheck");
    return `<section class="act act-selfcheck" role="group" ${attrs} aria-labelledby="${dom}-q">
<${H(ctx)} class="act-q" id="${dom}-q">${inline(b.prompt)}</${H(ctx)}>
<ul class="criteria">${b.criteria.map((c, i) => `<li><label><input type="checkbox" name="${dom}-c${i}"> <span>${inline(c)}</span></label></li>`).join("")}</ul>
<p class="act-how">${ctx.U("selfcheck.note")}</p>
</section>`;
  },
};

/** A short readable label for a source reference, used in lists. */
export function sourceLabel(ref, ctx) {
  if (ref.startsWith("q:")) { const { label, sura } = verseList(ref, ctx); return `${esc(label)} (${esc(sura)})`; }
  if (ref.startsWith("h:")) { const r = ctx.site.hadith.reports.find((x) => `h:${x.id}` === ref); return `${esc(r.collection)} ${esc(r.number)}, ${esc(ctx.text("source.narratedBy"))} ${esc(r.narrator)}`; }
  const w = ctx.site.register.works.find((x) => `w:${x.id}` === ref); return esc(w.title);
}

/** The answer to one activity as plain reading, for the answer key and the print pack. */
export function answerOf(b, ctx) {
  const { U } = ctx;
  const opts = (options) => options.filter((o) => o.correct).map((o) => `<p><strong>${inline(o.text)}</strong> ${inline(o.feedback)}</p>`).join("");
  const others = (options) => { const wrong = options.filter((o) => !o.correct); return wrong.length ? `<ul class="why-not">${wrong.map((o) => `<li><em>${inline(o.text)}</em> ${inline(o.feedback)}</li>`).join("")}</ul>` : ""; };
  switch (b.type) {
    case "choice": return `<div class="ans"><p class="ans-q">${inline(b.prompt)}</p>${opts(b.options)}${others(b.options)}${b.reason ? `<p class="ans-q">${inline(b.reason.prompt)}</p>${opts(b.reason.options)}` : ""}${b.retry ? `<p class="ans-q">${inline(b.retry.prompt)}</p>${opts(b.retry.options)}` : ""}</div>`;
    case "sort": return `<div class="ans"><p class="ans-q">${inline(b.prompt)}</p><ul>${b.items.map((it) => `<li>${inline(it.text)} <strong>${inline([it.category, ...(it.also ?? [])].map((id) => b.categories.find((c) => c.id === id).label).join(" / "))}</strong> ${inline(it.feedback)}</li>`).join("")}</ul></div>`;
    case "order": return `<div class="ans"><p class="ans-q">${inline(b.prompt)}</p><ol>${b.orders[0].map((id) => `<li>${inline(b.items.find((i) => i.id === id).text)}</li>`).join("")}</ol><p>${inline(b.why)}</p></div>`;
    case "case": return `<div class="ans"><p class="ans-q">${inline(b.prompt)}</p><ul>${b.branches.map((br) => `<li><strong>${inline(br.label)}</strong> ${inline(br.outcome)}${br.follow ? answerOf(br.follow, ctx) : ""}</li>`).join("")}</ul></div>`;
    case "inspect": return `<div class="ans"><p class="ans-q">${inline(b.prompt)}</p><ul>${b.clues.map((c) => `<li><strong>${inline(c.label)}</strong> ${inline(c.reveal)}</li>`).join("")}</ul></div>`;
    case "teachback": return `<div class="ans"><p class="ans-q">${inline(b.prompt)}</p>${prose(b.model)}</div>`;
    default: return "";
  }
}
