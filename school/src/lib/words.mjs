// The two ways a course may show Arabic words (decision D28), and everything they share.
//
//  1. Course vocabulary (content/courses/<id>/vocabulary.yaml): the only place typed Arabic script is
//     allowed. Text cites an entry with `{w:<id>}`; the page puts the Arabic and its Latin letters there.
//  2. Words of a verse: Qur'an text is never typed. It comes whole from the snapshot and words are
//     pointed at by number, with markup around whole words and never inside one.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { REPO, esc } from "./util.mjs";

// ---- words of a verse ----------------------------------------------------------------------------
/** A word holds a letter. Pause marks, the sajdah and hizb signs standing alone hold none. */
const isWord = (token) => /\p{Lo}/u.test(token);
const bare = (s) => String(s).normalize("NFD").replace(/[\p{M}ـ]/gu, "");

/** How many tokens at the start of this verse are the line that opens its surah (Tanzil puts it in verse 1). */
function openingLength(v, quran) {
  const opening = quran.verses?.["1:1"]?.text;
  if (!opening || Number(v.sura) === 1 || Number(v.aya) !== 1) return 0;
  const n = opening.split(" ").length;
  // Compared without vowel marks: Tanzil spells the line slightly differently before surahs 95 and 97.
  return bare(String(v.text).split(" ").slice(0, n).join(" ")) === bare(opening) ? n : 0;
}

/**
 * The verse cut at its spaces, the spaces kept: joining the parts gives the snapshot's text back exactly.
 * `n` is the number of a word of the verse, from 1. Spaces, pause marks and the surah's opening line have none.
 */
export function verseParts(v, quran) {
  let skip = openingLength(v, quran), n = 0;
  return String(v.text).split(/(\s+)/).map((t) => ({ t, n: isWord(t) && skip-- <= 0 ? ++n : null }));
}
export const wordCount = (v, quran) => verseParts(v, quran).filter((p) => p.n !== null).length;

/** The line break between the surah's opening line and the verse, so that word 1 starts its own line. The text is not changed. */
const BREAK = '<br class="q-open">';

/** The whole verse as HTML with no word marked: the opening line, where Tanzil gives one, on a line of its own. */
export function verseHtml(v, quran) {
  const n = openingLength(v, quran);
  if (!n) return esc(v.text);
  const head = String(v.text).split(" ").slice(0, n).join(" ") + " ";
  return `${esc(head)}${BREAK}${esc(String(v.text).slice(head.length))}`;
}

/**
 * The whole verse as inline HTML, each word in its own element.
 * @param {Map<number, string[]>} marked  word number to the tags of the marks on it ([] marks it without a tag)
 */
export function verseSpans(v, quran, marked = new Map()) {
  const opening = openingLength(v, quran);
  // The parts alternate words and spaces, so the space that ends the opening line is part 2n-1.
  return verseParts(v, quran).map(({ t, n }, i) => {
    if (n === null) return esc(t) + (opening && i === 2 * opening - 1 ? BREAK : "");
    const tags = marked.get(n);
    if (!tags) return `<span class="qw" data-w="${n}">${esc(t)}</span>`;
    return `<mark class="qw qw-on" data-w="${n}"${tags.length ? ` data-tag="${esc(tags.join(" "))}"` : ""}>${esc(t)}</mark>`;
  }).join("");
}

// ---- typed Arabic: what a vocabulary entry may hold ------------------------------------------------
/** The letters of a text, word by word, with vowel marks and spelling variants of alef and its like removed. */
export function skeleton(s) {
  const words = String(s).normalize("NFD")
    .replace(/[\p{M}\p{Cf}ـۥۦء]/gu, "")
    .replace(/ٱ/g, "ا")
    .replace(/[ىی]/g, "ي")
    .replace(/ک/g, "ك")
    .replace(/[ةہھ]/g, "ه")
    .split(/[^\p{Lo}]+/u).filter(Boolean);
  // A conjunction "waw" typed apart still belongs to the word after it.
  return words.reduce((out, w) => { if (out.at(-1) === "و") out[out.length - 1] += w; else out.push(w); return out; }, []);
}

export const RUN = 3;
const TANZIL = ["tanzil-simple-clean-v1.1.txt", "tanzil-uthmani-v1.1.txt"];
let runs = null;
/** Every run of three words inside any verse, from both full Tanzil texts (modern and Uthmani spelling). */
function verseRuns() {
  if (runs) return runs;
  const found = new Map();
  for (const file of TANZIL) {
    let verses = 0;
    for (const line of readFileSync(join(REPO, "data", "work", "quran-source", file), "utf8").split("\n")) {
      const m = /^(\d+)\|(\d+)\|(.+)$/.exec(line);
      if (!m) continue;
      verses++;
      const w = skeleton(m[3]);
      // The first verse that holds a run is the one reported.
      for (let i = 0; i + RUN <= w.length; i++) { const key = w.slice(i, i + RUN).join(" "); if (!found.has(key)) found.set(key, `${m[1]}:${m[2]}`); }
    }
    if (verses !== 6236) throw new Error(`data/work/quran-source/${file} holds ${verses} verses, not 6236`);
  }
  return (runs = found);
}

/** The first verse (as "sura:aya") of which the text repeats three words in a row, or null. */
export function verseRunIn(text) {
  const found = verseRuns(), w = skeleton(text);
  for (let i = 0; i + RUN <= w.length; i++) { const ref = found.get(w.slice(i, i + RUN).join(" ")); if (ref) return ref; }
  return null;
}

const HONORIFIC_SIGN = /[ؐ-ؔﷰ-﷿]/;
const HONORIFIC_WORDS = /صلي الله علي|علي(?:ه|ها|هم|هما) (?:الصلاه و)?السلام|علي(?:ه|ها|هم) الصلاه|رضي الله (?:تعالي )?عن(?:ه|ها|هم|هما)(?: |$)|رحم(?:ه|ها|هم) الله|كرم الله وجهه|قدس (?:الله )?سره/;
const ARABIC_ONLY = /^[ء-ٟ٠-٩ٰٱ\s.،؛؟!:«»()⁦⁩-]+$/u;

// One letter of the alphabet: alone, or with the joining line (tatweel) before or after it to show the shape it
// takes at the start, in the middle or at the end of a word, with at most one vowel mark.
const ONE_LETTER = /^ـ?[ء-ؿف-ي][ً-ْ]?ـ?$/u;

/**
 * What is wrong with the typed Arabic of one entry, apart from repeating a verse. An entry marked as a letter
 * holds exactly one letter and needs no vowel mark; no word, and so no verse, can be typed through it.
 */
export function arabicProblems(ar, { letter = false } = {}) {
  const out = [];
  if (/[﴾﴿]/.test(ar)) out.push("holds a Qur'an bracket. Qur'an text is never typed");
  const plainAr = String(ar).normalize("NFC").replace(/[ً-ٰٟـ]/g, "").replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/[^\p{Lo} ]+/gu, " ").replace(/\s+/g, " ");
  if (HONORIFIC_SIGN.test(ar) || HONORIFIC_WORDS.test(plainAr)) out.push("contains a typed honorific. Honorifics are added by the renderer");
  if (!ARABIC_ONLY.test(ar.replace(/[﴾﴿ؐ-ؔﷰ-﷿]/g, ""))) out.push("may hold only Arabic letters, vowel marks and simple punctuation");
  if (letter) { if (!ONE_LETTER.test(String(ar).normalize("NFC"))) out.push("a letter entry holds one Arabic letter, alone or with the joining line before or after it, and at most one vowel mark. A word is an ordinary entry, with its vowel marks"); return out; }
  const unmarked = String(ar).split(/[^\p{L}\p{M}]+/u).find((w) => /\p{Lo}/u.test(w) && !/[ً-ْٰ]/.test(w));
  if (unmarked) out.push(`"${unmarked}" has no vowel marks`);
  if (/(?<!⁦)\([^)]*\p{Script=Arabic}[^)]*\)|\([^)]*\p{Script=Arabic}[^)]*\)(?!⁩)/u.test(ar)) out.push("wrap the Arabic-script parenthesis in U+2066 and U+2069");
  return out;
}

// ---- the {w:id} token --------------------------------------------------------------------------------
/** An id as an author writes it, or `course/id` as the build rewrites it (two courses may share an id). */
export const TOKEN = /\{w:((?:[a-z0-9.-]+\/)?[a-z0-9]+(?:-[a-z0-9]+)*)\}/g;

export const vocabularyOf = (course) => new Map((Array.isArray(course?.vocabulary?.entries) ? course.vocabulary.entries : []).map((e) => [e?.id, e]));

/**
 * Rewrite every token of a course as `{w:<course>/<id>}`, so that a page holding text of several courses
 * reads each in its own vocabulary. Runs after the release gate has hashed the records as written.
 * @returns {Map<string, any>} the entry of each qualified id
 */
export function qualifyTokens(site) {
  const all = new Map();
  for (const c of site.courses) {
    if (!c.vocabulary) continue;
    for (const [id, e] of vocabularyOf(c)) all.set(`${c.id}/${id}`, e);
    const walk = (v) => {
      if (typeof v === "string") return v.replace(TOKEN, (m, id) => (id.includes("/") ? m : `{w:${c.id}/${id}}`));
      if (v && typeof v === "object") for (const k of Object.keys(v)) v[k] = walk(v[k]);
      return v;
    };
    for (const rec of [...c.unitRecords, ...c.lessonRecords, c.bridges, c.exhibition, c.podcast]) if (rec) walk(rec);
  }
  return all;
}

/** Tokens replaced by their Latin letters: for titles, attributes, search, llms.txt and JSON-LD. */
export const translitText = (s, entries) => String(s).replace(TOKEN, (m, id) => entries.get(id)?.translit ?? m);

/** One entry in running text: the Arabic then its Latin letters, or the whole verse with the word marked. */
function inlineWord(e, ctx) {
  const tl = `<i class="w-tl">${esc(e.translit)}</i>`;
  if (!e.quran) return `<span class="w"><bdi class="w-ar" lang="ar" dir="rtl">${esc(e.ar)}</bdi> <span class="w-t">(${tl})</span></span>`;
  const q = ctx.site.quran;
  return `<span class="w w-q"><bdi class="quran" lang="ar" dir="rtl">${verseSpans(q.verses[e.quran], q, new Map([[e.word, []]]))}</bdi> <span class="w-t">(${tl}: ${ctx.U("vocab.inVerse", { n: e.word, ref: e.quran })})</span></span>`;
}

/**
 * Put the words into one built page. In the text of the page a token becomes the word; inside a tag, the
 * title or a data script it becomes the Latin letters. With `latin`, the whole page takes Latin letters
 * (the podcast script, which is read aloud).
 */
export function expandHtml(html, ctx, { latin = false } = {}) {
  if (!html.includes("{w:")) return html;
  let verseShown = false;
  const parts = html.split(/(<script\b[^>]*>[\s\S]*?<\/script>|<title>[\s\S]*?<\/title>|<[^>]*>)/);
  const out = parts.map((part, i) => {
    if (i % 2 || latin) return translitText(part, ctx.words);
    return part.replace(TOKEN, (m, id) => {
      const e = ctx.words.get(id);
      if (!e) return m;
      if (e.quran) verseShown = true;
      return inlineWord(e, ctx);
    });
  }).join("");
  // Tanzil asks that its text is shown with its source named.
  if (!verseShown) return out;
  return out.replace("</main>", () => `<p class="credit q-credit">${ctx.U("source.arabicCredit")} <a href="https://tanzil.net" rel="noopener external">tanzil.net</a>.</p>\n</main>`);
}
