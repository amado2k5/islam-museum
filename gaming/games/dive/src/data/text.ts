// Turning a record's stored text into what DIVE shows. The museum's summaries carry three kinds of marks inside
// the sentence: citations (`{cite:<source> p.9}`), links to other records (`[[class/slug|words]]`) and honest
// sourcing notes left by the mining pipeline (`needs_source`). The museum's pages turn the first into footnotes,
// the second into links and never print the third (site/src/lib/graph.ts, summaryOf and NEEDS_SOURCE). DIVE does
// the same, and keeps each citation with the place in the sentence it stood, so that the reader can go from a
// claim to the page of the book it rests on. Nothing here writes or rewords a sentence.
import type { Cite, Lang, Localized } from "./types";

/** The same pattern as site/src/lib/graph.ts NEEDS_SOURCE. */
const NEEDS_SOURCE = /⁦?\(\s*needs_source(?:[^()]|\([^()]*\))*\)⁩?|\bneeds_source\b/g;
/** A citation mark. One closed twice by mistake (`…}}`) is still one mark. */
const CITE = /\{cite:([^{}]*)\}+/g;
/** What stands inside a sound citation mark: the source's id, then where in the source. */
const CITE_BODY = /^\s*([a-z0-9][a-z0-9-]*)\s*([^}]*)$/;
/** Where in a source: a short word and a page or a range of pages (" p. 408-409", "، ص 12", ", hlm. 3"). */
const LOCATOR = "(?:[\\s,،]*(?:\\p{L}{1,5}\\.?)?\\s*[\\d٠-٩۰-۹]+(?:\\s*[-–/:]\\s*[\\d٠-٩۰-۹]+)*)?";
// A mark its writer never closed runs on into the sentences after it, up to the next mark. Close it where its
// locator ends, so that those sentences stay sentences and the citation stays a citation.
const UNCLOSED = new RegExp(`\\{cite:(?![^{}]*\\})\\s*([A-Za-z0-9][A-Za-z0-9_-]*)(${LOCATOR})`, "gu");
const LOCATOR_AT_START = new RegExp(`^${LOCATOR}`, "u");
/** A locator longer than this is not a locator: the mark has swallowed prose (closed late, by a stray brace). */
const LOCATOR_MAX = 60;
const WIKI = /\[\[([a-z]+\/[a-z0-9-]+)(?:\|([^\]]*))?\]\]/g;
// A mark that a translation has damaged (a source id it capitalised, a record id it translated) names nothing any
// more. The museum's plain-text path drops such a citation whole (summaryOf: /\{cite:[^}]*\}/); DIVE does the same,
// and takes the brackets off a damaged link, keeping the words the sentence needs. The compile report counts them.
const BROKEN_WIKI = /\[\[([^[]{0,240}?)\]\]/g;
/** What is left of a mark that was never closed: the opening of a link, or of a citation and the id after it. */
const STRAY = /\[\[|\]\]|\{cite:[^\s}]*\}?/g;

export interface CleanText {
  text: string;
  cites: Cite[];
  /** records the text links to */
  links: string[];
  /** marks a translation damaged, taken off without a citation or a link to show for them */
  broken: number;
}

/**
 * Clean one stored text. `labelOf` gives the words for a link that has none of its own.
 * The offsets in `cites` are positions in the returned text: the citation applies to what stands before it.
 */
export function cleanText(raw: string, labelOf: (id: string) => string | undefined): CleanText {
  const links: string[] = [];
  let broken = 0;
  let s = raw.replace(NEEDS_SOURCE, "");
  s = s.replace(WIKI, (_m, id: string, custom?: string) => {
    links.push(id);
    return custom ?? labelOf(id) ?? id.split("/")[1]!.replace(/-/g, " ");
  });
  s = s.replace(BROKEN_WIKI, (_m, inner: string) => {
    broken++;
    return inner.includes("|") ? inner.slice(inner.lastIndexOf("|") + 1) : inner;
  });
  s = s.replace(UNCLOSED, (_m, id: string, where: string) => {
    broken++;
    return `{cite:${id}${where}}`;
  });
  // Walk the text once, taking each citation out and noting where it stood.
  const cites: Cite[] = [];
  let out = "";
  let last = 0;
  for (const m of s.matchAll(CITE)) {
    out += s.slice(last, m.index);
    // the citation follows its sentence: spaces before it belong to the mark, not to the text
    out = out.replace(/[ \t]+$/, "");
    const body = CITE_BODY.exec(m[1] ?? "");
    if (!body) broken++;
    else if ((body[2] ?? "").length <= LOCATOR_MAX) cites.push([out.length, body[1]!, (body[2] ?? "").trim()]);
    else {
      // the mark closed late: what follows its locator is the sentence, and goes back where it belongs
      const where = LOCATOR_AT_START.exec(body[2]!)?.[0] ?? "";
      cites.push([out.length, body[1]!, where.replace(/^[\s,،]+/, "").trim()]);
      out += body[2]!.slice(where.length);
      broken++;
    }
    last = m.index! + m[0].length;
  }
  out += s.slice(last);
  if (STRAY.test(out)) {
    STRAY.lastIndex = 0;
    // a stray opening before a sound citation would move its offset: move it with the text
    let shifted = "";
    let from = 0;
    for (const m of out.matchAll(STRAY)) {
      shifted += out.slice(from, m.index);
      for (const c of cites) if (c[0] > m.index!) c[0] -= Math.min(m[0].length, c[0] - m.index!);
      from = m.index! + m[0].length;
      broken++;
    }
    out = shifted + out.slice(from);
  }
  // Tidy the spacing the marks left behind, keeping every offset true.
  // The museum's own two rules (summaryOf): no space before a mark of punctuation, and never two spaces together.
  const tidy = (t: string, marks: Cite[]): string => {
    let res = "";
    // where each position of `t` lands in `res`
    const at: number[] = new Array(t.length + 1).fill(0);
    let i = 0;
    while (i < t.length) {
      const ch = t[i]!;
      if (ch === " " || ch === "\t") {
        let j = i;
        while (j < t.length && (t[j] === " " || t[j] === "\t")) j++;
        const keep = j < t.length && /[.,:;!؟?]/.test(t[j]!) ? "" : " ";
        for (let k = i; k < j; k++) at[k] = res.length;
        res += keep;
        i = j;
      } else {
        at[i] = res.length;
        res += ch;
        i++;
      }
    }
    at[t.length] = res.length;
    for (const c of marks) c[0] = at[Math.min(c[0], t.length)]!;
    return res;
  };
  let text = tidy(out, cites);
  const lead = text.length - text.trimStart().length;
  text = text.trim();
  for (const c of cites) c[0] = Math.min(text.length, Math.max(0, c[0] - lead));
  return { text, cites, links, broken };
}

const LATIN: readonly string[] = ["en", "fr", "es", "tr", "id"];
const slugTitle = (slug: string) => slug.replace(/-/g, " ").replace(/\b[a-z]/g, (c) => c.toUpperCase());

/**
 * The label of a record in a language, and the language it is really in when that is another one. The order is the
 * museum's own (site/src/lib/graph.ts labelOf): the record's label in the language; for a Latin-script language a
 * Latin name the record lists, then the English label; for Arabic-script languages the Arabic label.
 */
export function pickLabel(label: Localized | undefined, lang: Lang, slug: string, names?: unknown): [string, string | undefined] {
  const l = label ?? {};
  const own = l[lang];
  if (own) return [own, undefined];
  if (LATIN.includes(lang)) {
    if (l.en) return [l.en, "en"];
    const latin = (Array.isArray(names) ? names : [])
      .map((x) => (x && typeof x === "object" && typeof (x as { value?: unknown }).value === "string" ? ((x as { value: string }).value) : ""))
      .find((v) => /^[\x20-\x7eÀ-ɏḀ-ỿ‘’ʿʾ]+$/.test(v) && /[A-Za-z]/.test(v));
    if (latin) return [latin, "en"];
    if (l.ar) return [l.ar, "ar"];
    return [slugTitle(slug), "en"];
  }
  if (l.ar) return [l.ar, lang === "ar" ? undefined : "ar"];
  if (l.en) return [l.en, "en"];
  return [slugTitle(slug), "en"];
}

/** A text of a record in a language, falling back to English and then Arabic, and saying when it fell back. */
export function pickText(text: Localized | undefined, lang: Lang): [string, string | undefined] {
  const t = text ?? {};
  if (t[lang]) return [t[lang]!, undefined];
  if (t.en) return [t.en, "en"];
  if (t.ar) return [t.ar, "ar"];
  return ["", undefined];
}
