// The search index: one small JSON file, searched in the browser. Nothing a visitor types
// leaves the device. Each entry: k kind, t title, u address, x a line to show, w words to match.
import { plain } from "./text.mjs";
import { verseList } from "./render/blocks.mjs";
import { TOKEN } from "./words.mjs";

const norm = (s) => plain(s).toLowerCase().normalize("NFKD").replace(/[̀-ͯ‘’'`]/g, "").replace(/[^a-z0-9]+/g, " ").trim();

export function searchIndex(ctx, courses, routes) {
  const out = [];
  // A vocabulary word is found by its Latin letters and its meaning, never by a token.
  const found = (s) => norm(ctx.latin(s));
  const meanings = (l) => {
    const ids = new Set([...JSON.stringify(l).matchAll(TOKEN)].map((m) => m[1]));
    for (const s of l.steps) for (const b of s.blocks) if (b.type === "words") for (const id of b.entries) ids.add(`${l.id.split(".")[0]}/${id}`);
    return [...ids].map((id) => ctx.words.get(id)).filter(Boolean).map((e) => `${e.translit} ${e.meaning}`).join(" ");
  };
  // With several courses a result also says which course it is from.
  const of = (c, line) => (ctx.many ? `${plain(c.short)} · ${line}` : line);
  for (const c of courses) {
    if (ctx.many) out.push({ k: "page", t: plain(c.title), u: routes.course(c), x: plain(c.headline), w: found(`${c.title} ${c.short} ${c.headline} ${c.lede}`) });
    for (const u of c.unitRecords) out.push({ k: "unit", t: `Unit ${u.number}: ${plain(u.title)}`, u: routes.unit(c, u), x: of(c, plain(u.intro)), w: found(`${u.title} ${u.question} ${u.intro} ${u.summary_points.join(" ")}`) });
    for (const l of c.lessonRecords) {
      const stepText = l.steps.flatMap((s) => [s.title, ...s.blocks.filter((b) => ["story", "text"].includes(b.type)).map((b) => b.text)]).join(" ");
      const srcs = l.sources.map((s) => (s.startsWith("q:") ? `quran ${s.slice(2).replace(":", " ")} ${verseList(s, ctx).sura}` : s.slice(2).replace(/-/g, " "))).join(" ");
      out.push({ k: "lesson", n: l.number, t: plain(l.title), u: routes.lesson(c, l), x: of(c, plain(l.question)), w: found(`${l.title} ${l.question} ${l.outcome.can} ${l.terms.map((t) => `${t.term} ${t.plain}`).join(" ")} ${stepText} ${srcs} ${meanings(l)}`) });
      for (const t of l.terms) out.push({ k: "word", t: t.term, u: `${ctx.many ? routes.courseExplore(c) : routes.explore()}#word-${t.id}-${l.number}`, x: of(c, plain(t.plain)), w: found(`${t.term} ${t.plain}`) });
    }
  }
  for (const [key, label] of [["help", "Help and settings"], ["about", "About the school"], ["privacy", "Privacy"], ["sources", "Sources"], ["adults", "For parents and teachers"]]) out.push({ k: "page", t: label, u: routes[key](), x: "", w: found(label) });
  return out.map((it) => ({ ...it, t: ctx.latin(it.t), x: ctx.latin(it.x) }));
}

/** Other spellings a learner may type. Matched after the same normalising as the index. */
export const ALIASES = [
  ["salah", "salat", "prayer", "pray", "namaz"], ["wudu", "wudhu", "ablution", "washing"], ["zakat", "zakah", "charity", "giving"], ["sawm", "siyam", "fasting", "fast", "roza"],
  ["hajj", "haj", "pilgrimage"], ["quran", "koran", "qur an"], ["hadith", "hadeeth", "report"], ["madinah", "medina", "madina"], ["makkah", "mecca", "makka"],
  ["rumour", "rumor", "gossip", "news"], ["dua", "supplication"], ["iman", "faith", "belief"], ["ihsan", "excellence"], ["tawakkul", "trust", "reliance"], ["sadaqah", "sadaqa", "charity"],
  ["hijrah", "hijra", "migration"], ["ramadan", "ramadhan"], ["surah", "sura", "chapter"], ["ayah", "aya", "verse"], ["musa", "moses"], ["ibrahim", "abraham"], ["yusuf", "joseph"], ["qiblah", "qibla", "direction"],
];
