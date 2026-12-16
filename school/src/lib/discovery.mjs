// Discovery files, written from the same page list as the site: robots.txt, the sitemaps,
// llms.txt and the web manifest. A preview build closes itself to crawlers; a release is open,
// following the family's public policy (the university's live robots.txt, checked 16 Dec 2026).
import { HOST } from "./render/shell.mjs";
import { lessonLength } from "./times.mjs";

const AI_AGENTS = ["GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-Web", "anthropic-ai", "CCBot", "Google-Extended", "PerplexityBot", "Perplexity-User", "Bytespider", "Amazonbot", "Applebot-Extended", "meta-externalagent", "cohere-ai", "Diffbot", "YouBot"];
const xml = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");

export function robots(target) {
  if (target !== "release") return "# Preview build of school.islam.museum. Not the public school: nothing here is to be indexed.\nUser-agent: *\nDisallow: /\n";
  return [
    "# Islam Museum School welcomes every crawler: search engines, AI training, AI search and research bots alike.",
    "# What the school can offer is its own text and pictures (CC BY-SA 4.0). The Qur'an text shown in the lessons is the",
    "# Tanzil Project's and keeps its own terms: verbatim copies only, with the source named (see /en/sources/).",
    "User-agent: *", "Allow: /",
    ...AI_AGENTS.flatMap((a) => [`User-agent: ${a}`, "Allow: /"]),
    "Content-Signal: ai-train=yes, search=yes, ai-input=yes",
    `Sitemap: ${HOST}/sitemap.xml`, `Sitemap: ${HOST}/sitemap.txt`, "",
  ].join("\n");
}

/** @param {{path:string, updated:string}[]} pages indexable pages only */
export function sitemaps(pages) {
  const sorted = [...pages].sort((a, b) => a.path.localeCompare(b.path));
  const lastmod = sorted.map((p) => p.updated).sort().pop();
  return {
    "sitemap.xml": `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n<sitemap><loc>${HOST}/sitemaps/pages-en.xml</loc><lastmod>${lastmod}</lastmod></sitemap>\n</sitemapindex>\n`,
    "sitemaps/pages-en.xml": `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sorted.map((p) => `<url><loc>${xml(HOST + p.path)}</loc><lastmod>${p.updated}</lastmod></url>`).join("\n")}\n</urlset>\n`,
    "sitemap.txt": sorted.map((p) => HOST + p.path).join("\n") + "\n",
  };
}

export function llms(ctx, course, pages, routes) {
  if (ctx.many) return llmsSeveral(ctx, routes);
  const L = (label, path) => `- [${label}](${HOST}${path})`;
  const lessons = [...course.lessonRecords].sort((a, b) => a.number - b.number);
  const stated = [course, ...course.unitRecords, ...lessons].map((r) => r.review?.status);
  const reviewed = stated.every((s) => s === "approved");
  // Released on AI review (decision D20): said in capitals, so that no reader or crawler takes it for a person's review.
  const aiReviewed = !reviewed && stated.every((s) => s === "approved" || s === "released");
  const aiBy = [course.review?.ai_review?.by].flat().filter((x) => typeof x === "string").join(" and ");
  return `# Islam Museum School

> A free, open school of Islamic learning from islam.museum. First course: ${course.title} (${lessons.length} lessons of about ${lessonLength([course])} minutes, in English). No account, no fees, no tracking. Menus in English, Arabic, Urdu, French, Spanish, Turkish and Indonesian. Crawlers, AI training and AI search are welcome to the school's own text and pictures; the Qur'an text is the Tanzil Project's and keeps its own terms (verbatim copies only, with the source named).

Editorial status: ${reviewed ? "every lesson in this edition was approved by the named reviewers recorded in the release." : aiReviewed ? `AI-REVIEWED, NOT REVIEWED BY A PERSON. These lessons were written with AI help, reviewed by ${aiBy} (AI systems), corrected by the authoring AI and then released. No teacher or scholar has reviewed them.` : "DRAFT. These lessons were written with AI help and have not yet been reviewed by a teacher or a scholar."}
Edition: ${course.edition}. Licence: the school's own text and pictures, CC BY-SA 4.0 (the pictures were drawn by an AI system; the licence covers whatever rights the museum holds in them). Qur'an text: Tanzil Project, shown unchanged, under Tanzil's own terms. English meanings: Marmaduke Pickthall, 1930 (public domain in the United States and in countries with a term of life plus 80 years or less). Reports are described in the school's own words and cited by collection and number.
Perspective: taught from within mainstream Sunni Islam; the course explains ideas and does not give personal rulings.

## Start
${L("Home", routes.home())}
${L(course.title, routes.course(course))}
${L("Sources and how each was checked", routes.sources())}
${L("About the school", routes.about())}
${L("Privacy", routes.privacy())}
${course.adults ? L("For parents and teachers", routes.adults()) + "\n" : ""}${L("Answers", routes.answers(course))}
${L("Print pack (the whole course as text)", routes.print(course))}

## Lessons
${lessons.map((l) => L(`${l.number}. ${l.title}: ${l.question}`, routes.lesson(course, l))).join("\n")}

## Units
${course.unitRecords.map((u) => L(`Unit ${u.number}. ${u.title}`, routes.unit(course, u))).join("\n")}
`;
}

const LICENCE_LINES = `Licence: the school's own text and pictures, CC BY-SA 4.0 (the pictures were drawn by an AI system; the licence covers whatever rights the museum holds in them). Qur'an text: Tanzil Project, shown unchanged, under Tanzil's own terms. English meanings: Marmaduke Pickthall, 1930 (public domain in the United States and in countries with a term of life plus 80 years or less). Reports are described in the school's own words and cited by collection and number.
Perspective: taught from within mainstream Sunni Islam; the course explains ideas and does not give personal rulings.`;

/** llms.txt for a school with several released courses. */
function llmsSeveral(ctx, routes) {
  const L = (label, path) => `- [${label}](${HOST}${path})`;
  const courses = ctx.listed;
  const lessonsOf = (c) => [...c.lessonRecords].sort((a, b) => a.number - b.number);
  const records = courses.flatMap((c) => [c, ...c.unitRecords, ...c.lessonRecords]);
  const stated = records.map((r) => r.review?.status);
  const reviewed = stated.every((s) => s === "approved");
  const aiReviewed = !reviewed && stated.every((s) => s === "approved" || s === "released");
  const aiBy = [...new Set(courses.flatMap((c) => [c.review?.ai_review?.by].flat().filter((x) => typeof x === "string")))].join(" and ");
  return `# Islam Museum School

> A free, open school of Islamic learning from islam.museum. ${courses.length} courses: ${courses.map((c) => `${c.title} (${c.lessonRecords.length} lessons)`).join("; ")}. Lessons of about ${lessonLength(courses)} minutes, in English. No account, no fees, no tracking. Menus in English, Arabic, Urdu, French, Spanish, Turkish and Indonesian. Crawlers, AI training and AI search are welcome to the school's own text and pictures; the Qur'an text is the Tanzil Project's and keeps its own terms (verbatim copies only, with the source named).

Editorial status: ${reviewed ? "every lesson in this edition was approved by the named reviewers recorded in the release." : aiReviewed ? `AI-REVIEWED, NOT REVIEWED BY A PERSON. These lessons were written with AI help, reviewed by ${aiBy} (AI systems), corrected by the authoring AI and then released. No teacher or scholar has reviewed them.` : "DRAFT. These lessons were written with AI help and have not yet been reviewed by a teacher or a scholar."}
Editions: ${courses.map((c) => `${c.short} ${c.edition}`).join("; ")}. ${LICENCE_LINES}
Perspective: taught from within mainstream Sunni Islam; the courses explain ideas and do not give personal rulings.

## Start
${L("Home", routes.home())}
${courses.map((c) => L(c.title, routes.course(c))).join("\n")}
${L("Sources and how each was checked", routes.sources())}
${L("About the school", routes.about())}
${L("Privacy", routes.privacy())}
${ctx.hasAdults ? L("For parents and teachers", routes.adults()) + "\n" : ""}
${courses.map((c) => `## ${c.title}
${c.adults ? L("For parents and teachers", routes.courseAdults(c)) + "\n" : ""}${L("Answers", routes.answers(c))}
${L("Print pack (the whole course as text)", routes.print(c))}
${lessonsOf(c).map((l) => L(`Lesson ${l.number}. ${l.title}: ${l.question}`, routes.lesson(c, l))).join("\n")}
${[...c.unitRecords].sort((a, b) => a.number - b.number).map((u) => L(`Unit ${u.number}. ${u.title}`, routes.unit(c, u))).join("\n")}
`).join("\n")}`;
}

export const webManifest = (ctx) => JSON.stringify({
  name: ctx.text("brand.full"), short_name: ctx.text("brand.name"), lang: "en", dir: "ltr",
  start_url: "/en/", scope: "/", display: "minimal-ui", background_color: "#fdfaf3", theme_color: "#0b6b63",
  icons: [{ src: "/favicon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" }, ...ctx.pngIcons],
}, null, 1) + "\n";

const MIME = { mp3: "audio/mpeg", m4a: "audio/mp4" };
const rfc822 = (date) => new Date(`${date}T12:00:00Z`).toUTCString();
const clock = (s) => [Math.floor(s / 3600), Math.floor((s % 3600) / 60), Math.floor(s % 60)].map((n) => String(n).padStart(2, "0")).join(":");

/** One feed for the school. Only courses whose episode has an approved recording are passed in. */
export function podcastFeed(courses, routes) {
  const items = courses.map((c) => {
    const p = c.podcast, a = p.audio, page = HOST + routes.podcast(c);
    return `<item>
<title>${xml(p.title)}</title>
<link>${xml(page)}</link>
<guid isPermaLink="false">${xml(`school.islam.museum:${p.episode}:${a.sha256.slice(0, 16)}`)}</guid>
<pubDate>${rfc822(a.published)}</pubDate>
<description>${xml(String(p.summary).trim())} Transcript: ${xml(page)}</description>
<enclosure url="${xml(`${HOST}/media/${a.file}`)}" length="${a.bytes}" type="${MIME[a.file.split(".").pop()]}"/>
<itunes:duration>${clock(a.seconds)}</itunes:duration>
<itunes:explicit>false</itunes:explicit>
<itunes:episodeType>full</itunes:episodeType>
<podcast:transcript url="${xml(page)}" type="text/html" language="en"/>
</item>`;
  });
  const newest = courses.map((c) => c.podcast.audio.published).sort().pop();
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:itunes="http://www.itunes.com/dtds/podcast-1.0.dtd" xmlns:podcast="https://podcastindex.org/namespace/1.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>Islam Museum School</title>
<link>${HOST}/en/</link>
<atom:link href="${HOST}/podcasts/feed.xml" rel="self" type="application/rss+xml"/>
<language>en</language>
<description>One companion episode for each course of Islam Museum School. Free, with a full transcript on every episode page.</description>
<copyright>CC BY-SA 4.0, Islam Museum</copyright>
<lastBuildDate>${rfc822(newest)}</lastBuildDate>
<itunes:author>Islam Museum</itunes:author>
<itunes:explicit>false</itunes:explicit>
<itunes:category text="Education"/>
<itunes:category text="Religion &amp; Spirituality"><itunes:category text="Islam"/></itunes:category>
${items.join("\n")}
</channel>
</rss>
`;
}
