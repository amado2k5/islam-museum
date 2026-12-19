// Build-time assertions on the rendered site (dist/), run after `npm run build` (see site/package.json).
// Fails on: a Hijri year 0 ("0 هـ"), replacement characters, garbled era marks, footnote links that resolve to nothing,
// placeholder dates, links to a Modern Islam Browser year page that was not built. Warns on empty meta descriptions.
import { closeSync, existsSync, openSync, readFileSync, readdirSync, readSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { parse } from "yaml";
import { listFiles, p, rel } from "./lib.js";
import { ALL_LANGS, ui, type Lang } from "../site/src/lib/i18n";

// Accepts a lazy iterable so callers can read one page at a time; holding every page's HTML in memory
// at once exhausted the Node heap on the full site (about 4 GB).
export function scan(files: Iterable<{ path: string; html: string }>): { errors: string[]; warns: string[] } {
  const errors: string[] = [];
  const warns: string[] = [];
  for (const { path, html } of files) {
    const file = rel(path);
    if (/(^|[^\d٠-٩])0 هـ/.test(html)) errors.push(`${file}: renders year 0 of the Hijri calendar ("0 هـ")`);
    if (html.includes("�")) errors.push(`${file}: contains U+FFFD (replacement character)`);
    if (html.includes("ق.م هـ")) errors.push(`${file}: renders the garbled "ق.م هـ"`);
    if (/\d{4}-\d{2}-\dX/.test(html)) errors.push(`${file}: renders a date with a placeholder digit`);
    // Audit of 13 November 2026, S13: the pipeline's scaffolding is not content. "Draft card for …" and "has not been
    // written yet" must not be printed on any page; a draft record carries the designed badge and sentence instead.
    // The changelog quotes both phrases when it tells this story, inside its own page only.
    if (!/\/changelog\//.test(file) && /Draft card for|has not been written yet|بطاقة أولية ل[^ا]|لم يُكتب النص المطوّل/.test(html)) errors.push(`${file}: prints pipeline scaffolding ("Draft card for" or "has not been written yet")`);
    // Transcript-mining markers are data annotations, never prose: the parenthesised marker form
    // ((needs_source), (needs_source: …), isolate-wrapped) must not reach a published page. Prose that
    // merely names the mechanism ("needs_source flags", `needs_source` in backticks) is allowed —
    // including the marker syntax documented inside a <code> element (the changelog renders CANARY.md
    // verbatim, and release notes legitimately quote the exact marker forms). A real leaked marker
    // always renders as text: every prose path runs stripNeedsSource before markdown rendering, so a
    // marker can never legitimately arrive inside <code>.
    if (/\u2066?\(\s*needs_source(?:[^()]|\([^()]*\))*\)\u2069?/i.test(html)
      && /\u2066?\(\s*needs_source(?:[^()]|\([^()]*\))*\)\u2069?/i.test(html.replace(/<code\b[^>]*>[\s\S]*?<\/code>/gi, "")))
      errors.push(`${file}: renders a "needs_source" marker`);
    const anchors = new Set([...html.matchAll(/\sid="(note-\d+)"/g)].map((m) => m[1]));
    for (const m of html.matchAll(/href="#(note-\d+)"/g)) {
      if (!anchors.has(m[1])) errors.push(`${file}: footnote link #${m[1]} has no anchor on this page`);
    }
    if (/<meta name="description" content=""/.test(html)) warns.push(`${file}: empty meta description`);
    if (/<li>\s*<\/li>/.test(html)) warns.push(`${file}: empty <li> element`);
    // Media rule (WCAG 1.2): every <audio>/<video> needs a captions <track> or a working text
    // equivalent — aria-describedby to an element on the page, or a non-empty aria-label;
    // and media must never auto-play.
    for (const m of html.matchAll(/<(audio|video)\b[^>]*>/g)) {
      const open = m[0];
      if (/\sautoplay\b/i.test(open)) errors.push(`${file}: <${m[1]}> auto-plays (media must start on user action)`);
      let hasCaptions = false;
      if (!open.endsWith("/>")) {
        const rest = html.slice(m.index! + open.length);
        const close = rest.search(new RegExp(`</${m[1]}\\s*>`, "i"));
        const inner = close === -1 ? rest : rest.slice(0, close);
        hasCaptions = /<track\b[^>]*\bsrc=['"][^'"]+['"][^>]*\bkind=['"]?captions['"]?/.test(inner)
          || /<track\b[^>]*\bkind=['"]?captions['"]?[^>]*\bsrc=['"][^'"]+['"]/.test(inner);
      }
      const describedIds = [...open.matchAll(/\saria-describedby\s*=\s*['"]?([^'"\s>]+)['"]?/g)]
        .flatMap((x) => x[1].trim().split(/\s+/)).filter(Boolean);
      const anchored = describedIds.length > 0 && describedIds.every((id) =>
        new RegExp(`\\bid=['"]?${id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}['"\\s/>]`).test(html));
      const labelled = /\saria-label\s*=\s*['"]?[^'"\s>]/.test(open);
      if (!hasCaptions && !anchored && !labelled)
        errors.push(`${file}: <${m[1]}> without a captions <track> or a working text equivalent (aria-describedby)`);
    }
  }
  return { errors, warns };
}

// The fast and one-job builds both check the assembled multilingual site here.
// Verify the existing canonical guide, including links that work without JavaScript.
export function checkIslamGuide(dist: string, sitemapHas: (text: string) => boolean): string[] {
  const errors: string[] = [];
  const host = "https://islam.museum";
  const directory = p(dist, "llms.txt");
  // The full directory includes tens of megabytes of individual record links.
  const prefix = Buffer.alloc(8192);
  if (existsSync(directory)) {
    const fd = openSync(directory, "r");
    try { readSync(fd, prefix, 0, prefix.length, 0); } finally { closeSync(fd); }
  }
  const agents = prefix.toString("utf8");
  const guide = (lang: string) => `/${lang}/questions/what-is-islam/`;
  const read = (path: string) => {
    const file = p(dist, path.slice(1), "index.html");
    if (!existsSync(file)) { errors.push(`missing ${path}`); return ""; }
    return readFileSync(file, "utf8");
  };
  if (sitemapHas(`<loc>${host}/</loc>`) || sitemapHas(`hreflang="ar" href="${host}/"`)) {
    errors.push("sitemap: use /ar/ for the Arabic homepage instead of the root alias");
  }
  for (const lang of ALL_LANGS) {
    const path = guide(lang);
    const page = read(path);
    const home = read(`/${lang}/`);
    if (!sitemapHas(`<loc>${host}${path}</loc>`)) errors.push(`missing sitemap entry for ${path}`);
    const gate = `/${lang}/for/curious/`;
    // Since the redesign the homepage's footer is its resource directory, a <nav id="museum-footer"> (SiteFooter.astro,
    // `home`); inner pages keep a <footer> with the same id. Either way the door must be linked from that block.
    const foot = /<(footer|nav)\b[^>]*\bid="museum-footer"/.exec(home);
    const footer = (() => {
      if (!foot) return undefined;
      const edge = new RegExp(`<(/?)${foot[1]}\\b`, "g");
      edge.lastIndex = foot.index;
      for (let depth = 0, m = edge.exec(home); m; m = edge.exec(home)) {
        depth += m[1] ? -1 : 1;
        if (!depth) return home.slice(foot.index, m.index);
      }
      return undefined;
    })();
    for (const tag of ["header", "main", "footer"]) {
      const section = tag === "footer" ? footer
        : home.match(new RegExp(`<${tag}\\b[\\s\\S]*?</${tag}>`))?.[0];
      const entry = tag === "main" ? section?.split('id="viewpoints"')[0] : section;
      if (!entry?.includes(`href="${gate}"`)) errors.push(`homepage ${tag} missing link to ${gate}`);
    }
    const entrance = read(gate);
    if (!entrance.includes('id="intro-topics"') || !entrance.includes(`href="${path}"`) ||
        !sitemapHas(`<loc>${host}${gate}</loc>`)) errors.push(`check introductory door at ${gate}`);
    if (!home.includes('"@type":"WebSite"') || !home.includes('"@type":"Organization"')) errors.push(`missing publisher on /${lang}/`);
    if (!entrance.includes('"@type":"CollectionPage"')) errors.push(`missing collection metadata on ${gate}`);
    for (const [url, html] of [[gate, entrance], [path, page]]) {
      if (!agents.includes(host + url)) errors.push(`llms.txt missing ${url}`);
      if (!html.includes(`rel="canonical" href="${host}${url}"`) ||
          !/<meta name="description" content="[^"]+"/.test(html) ||
          /<meta[^>]+name="robots"[^>]+noindex/i.test(html)) errors.push(`check metadata of ${url}`);
      for (const other of ALL_LANGS) {
        const alternate = url.replace(`/${lang}/`, `/${other}/`);
        if (!html.includes(`hreflang="${other}" href="${host}${alternate}"`)) errors.push(`${url} missing alternate ${other}`);
      }
    }
    if (!page.includes('id="islam-guide"') || !page.includes('"@type":"BreadcrumbList"')) errors.push(`missing guide navigation at ${path}`);
  }
  return errors;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const dist = p("dist");
  if (!existsSync(dist)) { console.error("dist/ not found: run npm run build first"); process.exit(2); }
  const paths = listFiles(dist, ".html").filter((f) => !f.includes("/pagefind/"));
  // One page in memory at a time; only the findings are kept.
  // Every link to a Modern Islam Browser year page must have that page: the year pages run from the window start to
  // the build year only, and a future or pre-window year is rendered as text (site/src/lib/modern.ts yearHref).
  const yearLinks = new Map<string, string>();
  function* pages() {
    for (const path of paths) {
      const html = readFileSync(path, "utf8");
      for (const m of html.matchAll(/href="\/(ar|en|ur|fr|es|tr|id)\/modern\/year\/(\d+)\/"/g)) {
        const target = `${m[1]}/modern/year/${m[2]}/index.html`;
        if (!yearLinks.has(target)) yearLinks.set(target, rel(path));
      }
      yield { path, html };
    }
  }
  const { errors, warns } = scan(pages());
  for (const [target, from] of yearLinks) if (!existsSync(p("dist", target))) errors.push(`${from}: links to /${target.replace(/index\.html$/, "")}, which has no page`);
  // the teacher pathway landing pages (E2) must be in the sitemap in the three languages: outreach links to them
  const sitemapParts = listFiles(dist, ".xml").filter((f) => /sitemap/.test(f)).map((f) => readFileSync(f, "utf8"));
  const sitemapHas = (frag: string) => sitemapParts.some((s) => s.includes(frag));
  errors.push(...checkIslamGuide("dist", sitemapHas));
  for (const f of listFiles(p("data", "exhibit"), ".yaml").filter((f) => /\/pathway-/.test(f))) {
    const slug = f.replace(/.*\/pathway-/, "").replace(/\.yaml$/, "");
    for (const lang of ["ar", "en", "ur", "fr", "es", "tr", "id"]) if (!sitemapHas(`/${lang}/learn/teachers/pathways/${slug}/`)) errors.push(`sitemap: /${lang}/learn/teachers/pathways/${slug}/ is missing`);
  }
  // the teen 60-second pages (E4): every topic's route is in the sitemap in the three languages and
  // its page carries a schema.org Course JSON-LD block
  const topicIds = (readFileSync(p("edu", "topics-50.yaml"), "utf8").match(/^- id: ([a-z0-9-]+)/gm) ?? []).map((m) => m.replace("- id: ", ""));
  for (const lang of ["ar", "en", "ur", "fr", "es", "tr", "id"]) for (const id of topicIds) {
    if (!sitemapHas(`/${lang}/shabab/60s/${id}/`)) errors.push(`sitemap: /${lang}/shabab/60s/${id}/ is missing`);
    const f = p("dist", lang, "shabab", "60s", id, "index.html");
    if (!existsSync(f)) { errors.push(`missing page: ${lang}/shabab/60s/${id}/index.html`); continue; }
    if (!readFileSync(f, "utf8").includes('"@type":"Course"')) errors.push(`${lang}/shabab/60s/${id}/ has no Course JSON-LD`);
  }
  // the offline teacher packs (E3 step 5): one self-contained file per pack and language — it exists,
  // is at most 2 MB, and carries no <script src and no absolute http(s) URL (an xmlns is a namespace,
  // not a fetch), so it opens from file:// with no internet
  const packIds = (readFileSync(p("edu", "packs.yaml"), "utf8").match(/- id: ([a-z-]+)/g) ?? []).map((m) => m.replace("- id: ", ""));
  for (const lang of ["ar", "en", "ur", "fr", "es", "tr", "id"]) for (const id of packIds) {
    const f = p("dist", lang, "learn", "teachers", "offline", `${id}.html`);
    if (!existsSync(f)) { errors.push(`offline pack missing: ${lang}/learn/teachers/offline/${id}.html`); continue; }
    const buf = readFileSync(f);
    if (buf.byteLength > 2 * 1024 * 1024) errors.push(`${lang}/learn/teachers/offline/${id}.html is ${buf.byteLength} bytes; a pack is at most 2 MB`);
    const h = buf.toString("utf8");
    if (/<script[^>]*\ssrc=/.test(h)) errors.push(`${lang}/learn/teachers/offline/${id}.html has a <script src>`);
    const urls = h.replace(/xmlns="[^"]*"/g, "");
    if (/https?:\/\//.test(urls)) errors.push(`${lang}/learn/teachers/offline/${id}.html references an absolute http(s) URL`);
  }
  // the Job Browser home (docs/jobs/site.md section 1): it carries its in-the-making badge and at least one job row
  const jobsHome = p("dist", "ar", "jobs", "index.html");
  if (!existsSync(jobsHome)) errors.push("missing page: ar/jobs/index.html");
  else {
    const html = readFileSync(jobsHome, "utf8");
    const badge = parse(readFileSync(p("i18n", "ar.yaml"), "utf8")).jobs?.badge;
    if (!badge || !html.includes(badge)) errors.push("ar/jobs/ does not render its in-the-making badge");
    if (!html.includes("data-job-row")) errors.push("ar/jobs/ lists no job record (no data-job-row)");
  }
  // the Inventions Browser home: it carries its in-the-making badge and at least one invention row
  const inventionsHome = p("dist", "ar", "inventions", "index.html");
  if (!existsSync(inventionsHome)) errors.push("missing page: ar/inventions/index.html");
  else {
    const html = readFileSync(inventionsHome, "utf8");
    const badge = parse(readFileSync(p("i18n", "ar.yaml"), "utf8")).inventions?.badge;
    if (!badge || !html.includes(badge)) errors.push("ar/inventions/ does not render its in-the-making badge");
    if (!html.includes("data-invention-row")) errors.push("ar/inventions/ lists no invention record (no data-invention-row)");
  }
  // the Companions Browser home (docs/plan/29-companions-browser.md): its title and at least one Companion row
  const companionsHome = p("dist", "ar", "companions", "index.html");
  if (!existsSync(companionsHome)) errors.push("missing page: ar/companions/index.html");
  else {
    const html = readFileSync(companionsHome, "utf8");
    const title = parse(readFileSync(p("i18n", "ar.yaml"), "utf8")).companions?.title;
    if (!title || !html.includes(title)) errors.push("ar/companions/ does not render its title");
    if (!html.includes("data-companion-row")) errors.push("ar/companions/ lists no Companion record (no data-companion-row)");
  }
  // the Heroes of Islam explorer home (docs/plan/71-heroes-explorer.md): its title, the six virtue halls and at least one hero row
  const heroesHome = p("dist", "ar", "heroes", "index.html");
  if (!existsSync(heroesHome)) errors.push("missing page: ar/heroes/index.html");
  else {
    const html = readFileSync(heroesHome, "utf8");
    const title = parse(readFileSync(p("i18n", "ar.yaml"), "utf8")).heroes?.title;
    if (!title || !html.includes(title)) errors.push("ar/heroes/ does not render its title");
    for (const v of ["sacrifice", "courage", "mercy", "generosity", "knowledge", "steadfastness"])
      if (!html.includes(`hall-${v}`)) errors.push(`ar/heroes/ is missing the ${v} hall`);
    if (!html.includes("data-hero-row")) errors.push("ar/heroes/ lists no hero record (no data-hero-row)");
  }
  // the Modern Islam Browser home (docs/plan/26 section 4.2): its growing badge, the nineteen section tiles, and at least one row on the figures section
  const modernHome = p("dist", "ar", "modern", "index.html");
  if (!existsSync(modernHome)) errors.push("missing page: ar/modern/index.html");
  else {
    const html = readFileSync(modernHome, "utf8");
    const badge = parse(readFileSync(p("i18n", "ar.yaml"), "utf8")).modern?.badge;
    if (!badge || !html.includes(badge)) errors.push("ar/modern/ does not render its growing badge");
    const tiles = (html.match(/data-modern-section=/g) ?? []).length;
    if (tiles !== 19) errors.push(`ar/modern/ shows ${tiles} section tiles, expected 19`);
  }
  const modernFigures = p("dist", "ar", "modern", "figures", "index.html");
  if (!existsSync(modernFigures)) errors.push("missing page: ar/modern/figures/index.html");
  else if (!readFileSync(modernFigures, "utf8").includes("data-modern-row")) errors.push("ar/modern/figures/ lists no record (no data-modern-row)");
  // audit of 5 November 2026: each exhibit appears once on the exhibits index, entity pages show no review state or
  // completeness score, every language has its embed index and its own not-found page
  for (const lang of ["ar", "en", "ur", "fr", "es", "tr", "id"]) {
    // The same strings the pages were rendered with: a key a language has not translated yet is filled from English
    // (site/src/lib/i18n.ts), so a partly translated language is checked against what its pages really show.
    const T = ui(lang as Lang);
    const index = p("dist", lang, "exhibits", "index.html");
    if (!existsSync(index)) errors.push(`missing page: ${lang}/exhibits/index.html`);
    else {
      const titles = [...readFileSync(index, "utf8").matchAll(/<h2 class="card-title"[^>]*>([^<]*)<\/h2>/g)].map((m) => m[1].trim());
      const twice = [...new Set(titles.filter((t, i) => titles.indexOf(t) !== i))];
      if (twice.length) errors.push(`${lang}/exhibits/ lists the same title more than once: ${twice.join(", ")}`);
    }
    const abbasid = p("dist", lang, "exhibits", "path-abbasid-age", "index.html");
    if (existsSync(abbasid)) {
      const html = readFileSync(abbasid, "utf8");
      if (html.includes(`${T.entity.completeness} `) || html.includes(`<span class="chip">${T.status.draft}</span>`)) errors.push(`${lang}/exhibits/path-abbasid-age/ shows the review state or completeness score`);
    }
    const embed = p("dist", lang, "embed", "index.html");
    if (!existsSync(embed) || !readFileSync(embed, "utf8").includes(T.edu.embed_index_title)) errors.push(`${lang}/embed/ index is missing or not in its language`);
    const notFound = p("dist", lang, "404", "index.html");
    if (!existsSync(notFound) || !readFileSync(notFound, "utf8").includes(`<html lang="${lang}"`)) errors.push(`${lang}/404/ is missing or not in its language`);
  }
  // audit of 13 November 2026, Part I: the Tafsir Browser is verse first, a verse page presents its commentary as
  // commentary, a verse without one says so, and /{lang}/quran/ answers
  for (const lang of ["ar", "en"]) {
    const read = (...seg: string[]) => { const f = p("dist", lang, ...seg, "index.html"); return existsSync(f) ? readFileSync(f, "utf8") : null; };
    if (!read("quran")) errors.push(`missing page: ${lang}/quran/index.html`);
    const landing = read("tafsir");
    if (!landing?.includes('id="tafsir-by-verse"') || !landing.includes(`href="/${lang}/tafsir/surah/2/"`)) errors.push(`${lang}/tafsir/ does not lead with the verse-first picker`);
    if (!read("tafsir", "surah", "2")?.includes(`href="/${lang}/passage/quran-2-255/#tafsir"`)) errors.push(`${lang}/tafsir/surah/2/ does not link 2:255's Tafsir section`);
    const covered = read("passage", "quran-2-255");
    if (!covered || !/<section[^>]*\sid="tafsir"/.test(covered) || !covered.includes('class="tafsir-group"') || !covered.includes(`href="/${lang}/work/jami-al-bayan/"`)) errors.push(`${lang}/passage/quran-2-255/ has no Tafsir section naming its commentary`);
    // A verse without commentary must say so. Which verses those are changes as commentary is added (the verse named
    // here was 114:6, then 4:164, and each was covered in turn and broke the build), so the probe is found, not
    // named: the first verse page in the build that carries no commentary group. If every verse is covered there is
    // nothing to probe, and nothing is reported.
    const passages = p("dist", lang, "passage");
    let uncovered: { slug: string; html: string } | null = null;
    for (const slug of (existsSync(passages) ? readdirSync(passages) : []).filter((s) => /^quran-\d+-\d+$/.test(s)).sort()) {
      const html = read("passage", slug);
      if (html !== null && !html.includes('class="tafsir-group"')) { uncovered = { slug, html }; break; }
    }
    if (uncovered && (!/<section[^>]*\sid="tafsir"/.test(uncovered.html) || !uncovered.html.includes(`href="/${lang}/tafsir/"`))) errors.push(`${lang}/passage/${uncovered.slug}/ has no commentary and does not show the honest "not yet covered" Tafsir fallback`);
  }
  // audit of 13 November 2026, Part II: the Ten are ten; no person stands in a list of beings; Signs is scoped and the
  // four hereafter browsers say how they differ; a merged record's old id builds no page of its own
  for (const lang of ["ar", "en", "ur", "fr", "es", "tr", "id"]) {
    const read = (...seg: string[]) => { const f = p("dist", lang, ...seg, "index.html"); return existsSync(f) ? readFileSync(f, "utf8") : null; };
    const companions = read("companions") ?? "";
    const tenAt = companions.indexOf('id="ten-title"');
    const ten = tenAt < 0 ? [] : [...companions.slice(tenAt).split("</ul>")[0].matchAll(/class="chip" href="\/[a-z]+\/person\/[^"]+"/g)];
    if (ten.length !== 10) errors.push(`${lang}/companions/ lists ${ten.length} of the Ten promised Paradise`);
    const jd = read("jinn-devils") ?? "";
    if (!jd.includes('data-jd-group="figures"')) errors.push(`${lang}/jinn-devils/ does not group its records by what they are`);
    // A person-class record may stand among the beings only when its data types it as one (a `being.kind`, as Jibril and
    // Mika'il are); a human with no such type there is the fault this check exists to catch.
    const isTypedBeing = (slug: string) => { const f = p("data", "person", `${slug}.yaml`); return existsSync(f) && !!(parse(readFileSync(f, "utf8")) as any)?.being?.kind; };
    for (const m of jd.matchAll(/data-jd-group="beings"[\s\S]*?<\/ol>/g)) if ([...m[0].matchAll(/href="\/[a-z]+\/person\/([^/"]+)/g)].some((h) => !isTypedBeing(h[1]))) errors.push(`${lang}/jinn-devils/ lists a person-class record among the beings themselves`);
    for (const b of ["signs", "qiyama", "janna", "nar"]) if (!read(b)?.includes('id="esch-scope"')) errors.push(`${lang}/${b}/ does not say how the four hereafter browsers differ`);
    if (!read("signs", "all")) errors.push(`missing page: ${lang}/signs/all/index.html (the full eschatology index)`);
    for (const gone of ["abagha-khan", "sulayman-ibn-dawud"]) if (read("person", gone)) errors.push(`${lang}/person/${gone}/ is built although the record is merged: its id should resolve to the surviving record`);
  }
  for (const w of warns) console.log("warn  " + w);
  for (const e of errors) console.log("ERROR " + e);
  console.log(`checked ${paths.length} pages: ${errors.length} errors, ${warns.length} warnings`);
  process.exit(errors.length ? 1 : 0);
}
