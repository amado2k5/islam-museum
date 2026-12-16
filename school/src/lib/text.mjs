// Turns an author's plain text into safe HTML. There is no way to write markup in a lesson:
// everything is escaped first, then a very small set of marks is recognised.
//   blank line        new paragraph          > at line start   quoted lines
//   *word*            emphasis               **word**          strong
// The honorific after "Prophet Muhammad" is added here and is never typed (decision D13).
import { esc } from "./util.mjs";

const HON = '<span class="hon" role="img" aria-label="peace and blessings be upon him">ﷺ</span>';

/** One line of text to inline HTML. */
export function inline(s) {
  return esc(String(s ?? "").trim())
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/\*([^*]+)\*/g, "<em>$1</em>")
    .replace(/Prophet Muhammad(?!(?:&#39;|['’])s)/g, `Prophet Muhammad ${HON}`)
    .replace(/&quot;([^&]*?)&quot;/g, "“$1”")
    .replace(/(\w)'(\w)/g, "$1’$2");
}

/** Paragraphs and quoted lines to block HTML. */
export function prose(s, cls = "") {
  const blocks = String(s ?? "").trim().split(/\n\s*\n/).filter(Boolean);
  const c = cls ? ` class="${cls}"` : "";
  return blocks.map((b) => {
    const lines = b.split("\n").map((l) => l.trim());
    if (lines.every((l) => l.startsWith(">"))) return `<blockquote${c}><p>${lines.map((l) => inline(l.replace(/^>\s?/, ""))).join(" ")}</p></blockquote>`;
    return `<p${c}>${inline(lines.join(" "))}</p>`;
  }).join("\n");
}

/** Plain text for search, descriptions and the print pack: marks removed, nothing escaped. */
export const plain = (s) => String(s ?? "").replace(/\*\*?([^*]+)\*\*?/g, "$1").replace(/^>\s?/gm, "").replace(/\s+/g, " ").trim();
