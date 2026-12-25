// Puts one release together:  npm --prefix ask run site [-- --release <id>]
//   dist/release/index.html, ar/index.html, ur/ fr/ es/ tr/ id/            the page, once in each of the seven languages
//   dist/release/404.html, robots.txt, sitemap.xml, llms.txt               the other pages of the host
//   dist/release/app.js, style.css, text/, engine/, fonts/, brand/         the page's own files
//   dist/release/i/, i/ar/ ...                                             the index in English and in the other languages
// The page names its files by release (/r/<id>/...), and a release is never changed, so a browser may keep them.
import { createHash } from "node:crypto";
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { share } from "./files.mjs";
import { LANGS, RTL } from "../src/engine/lang/list.js";
import { TEXT } from "../src/ui/text/index.js";

const ASK = join(dirname(fileURLToPath(import.meta.url)), "..");
const arg = (n) => { const i = process.argv.indexOf(`--${n}`); return i > 0 ? process.argv[i + 1] : undefined; };
const CRAWLERS = "Googlebot Google-Extended Bingbot Applebot Applebot-Extended GPTBot OAI-SearchBot ChatGPT-User ClaudeBot Claude-SearchBot Claude-User anthropic-ai PerplexityBot Perplexity-User CCBot Amazonbot Bytespider Meta-ExternalAgent DuckAssistBot MistralAI-User cohere-ai YandexBot".split(" ");
/** A release id: the commit's date, then a fingerprint of everything the release is made of. The index holds the text of
 *  four sites, one of them another repository's, so the museum's commit alone would give two different releases one name. */
export function releaseId({ index = join(ASK, "dist", "i"), cwd = ASK } = {}) {
  const all = createHash("sha256"), add = (root, name) => { for (const f of readdirSync(root, { recursive: true, withFileTypes: true }).filter((e) => e.isFile()).map((e) => relative(root, join(e.parentPath, e.name)).split(sep).join("/")).sort()) all.update(`${name}/${f}\0`).update(createHash("sha256").update(readFileSync(join(root, f))).digest()); };
  add(join(ASK, "src"), "src"); all.update(readFileSync(fileURLToPath(import.meta.url))); add(index, "i");
  return `${execFileSync("git", ["log", "-1", "--format=%cd", "--date=format:%Y%m%d"], { cwd, encoding: "utf8" }).trim()}-${all.digest("hex").slice(0, 11)}`;
}

const HOST = "https://ask.islam.museum", NATIVE = { ar: "العربية", en: "English", ur: "اردو", fr: "Français", es: "Español", tr: "Türkçe", id: "Bahasa Indonesia" };
const pathOf = (l) => (l === "en" ? "/" : `/${l}/`), dirOf = (l) => (RTL.includes(l) ? "rtl" : "ltr");
const alternates = [...LANGS.map((l) => [l, l]), ["x-default", "en"]].map(([tag, l]) => `<link rel="alternate" hreflang="${tag}" href="${HOST}${pathOf(l)}">`).join("\n");
/** The page in one language: every {{name}} of index.html is a text of src/ui/text/<lang>.js or is worked out here. */
export function pageOf(template, lang, { release, figures, deep = false }) {
  const t = TEXT[lang], li = (list, l) => list.map((x) => `<li${l ? ` lang="${l}" dir="${dirOf(l)}"` : ""}>${x}</li>`).join("");
  const values = { ...Object.fromEntries(Object.entries(t).filter(([, v]) => typeof v === "string")), lang, dir: dirOf(lang), path: pathOf(lang), alternates, base: `/r/${release}/`, figures,
    font: RTL.includes(lang) ? "noto-naskh-arabic-600.woff2" : "source-serif-4-600.woff2", noscript: t.noscript.replace("{browse}", `https://islam.museum/${lang}/browse/`),
    tongues: LANGS.map((l) => `<a href="${pathOf(l)}" hreflang="${l}" lang="${l}" dir="${dirOf(l)}"${l === lang ? ' aria-current="page"' : ""}>${NATIVE[l]}</a>`).join(""),
    tries: li(t.tries), m_tries: li(t.m_tries), th: t.th.map((x) => `<th scope="col">${x}</th>`).join(""), lang_en: t.langs.en,
    ...Object.fromEntries(["claude", "chatgpt", "gemini", "devin"].map((a) => [`copyfor_${a}`, t.copyfor.replace("{x}", { claude: "Claude", chatgpt: "ChatGPT", gemini: "Gemini", devin: "Devin" }[a])])) };
  // a release that asks the model's server says so
  if (deep) Object.assign(values, { finds: t.findsDeep, stays: t.staysDeep });
  return template.replace(/\{\{([a-z0-9_]+)\}\}/g, (_, k) => { if (values[k] === undefined) throw new Error(`index.html asks for {{${k}}}, which ${lang}.js does not have`); return values[k]; });
}
/** How much is searched in a language: only cards with a text in it are counted. */
export const figuresOf = (ix, lang) => { const n = (x) => { if (!(x > 0)) throw new Error(`the ${lang} index does not say how much it holds: ${JSON.stringify(ix.texts)}`); return x.toLocaleString({ ar: "en-US", ur: "en-US", en: "en-US" }[lang] ?? lang); }, c = ix.texts ?? {}; return TEXT[lang].figures({ p: n(ix.passages), m: n(c.m), u: n(c.u), s: lang === "en" ? n(c.s) : "", t: n(c.t) }); };

export function buildSite({ out = join(ASK, "dist", "release"), index = join(ASK, "dist", "i"), release = releaseId({ index }), link = false } = {}) {
  const ui = join(ASK, "src", "ui"), template = readFileSync(join(ui, "index.html"), "utf8"), figures = {};
  const deep = !!JSON.parse(readFileSync(join(index, "index.json"), "utf8")).deep;
  rmSync(out, { recursive: true, force: true }); mkdirSync(out, { recursive: true });
  for (const f of ["app.js", "theme.js", "honour.js", "style.css", "text", "brand", "fonts"]) cpSync(join(ui, f), join(out, f), { recursive: true });
  cpSync(join(ASK, "src", "engine"), join(out, "engine"), { recursive: true });
  for (const l of LANGS) {
    figures[l] = figuresOf(JSON.parse(readFileSync(join(index, ...(l === "en" ? [] : [l]), "index.json"), "utf8")), l);
    const dir = l === "en" ? out : join(out, l); mkdirSync(dir, { recursive: true }); writeFileSync(join(dir, "index.html"), pageOf(template, l, { release, figures: figures[l], deep }));
  }
  writeFileSync(join(out, "404.html"), `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>404 | Ask islam.museum</title><link rel="stylesheet" href="/r/${release}/style.css"><main class="more">${["en", ...LANGS.filter((l) => l !== "en")].map((l, i) => `<div lang="${l}" dir="${dirOf(l)}"><${i ? "h2" : "h1"}>${TEXT[l].nf}</${i ? "h2" : "h1"}><p><a href="${pathOf(l)}">${TEXT[l].nfgo}</a></p></div>`).join("")}</main></html>\n`);
  writeFileSync(join(out, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${LANGS.map((l) => `<url><loc>${HOST}${pathOf(l)}</loc>${LANGS.map((x) => `<xhtml:link rel="alternate" hreflang="${x}" href="${HOST}${pathOf(x)}"/>`).join("")}</url>`).join("")}</urlset>\n`);
  // everything is open, to search engines and to AI crawlers by name (founder's instruction, 21 December 2026)
  writeFileSync(join(out, "robots.txt"), `${["*", ...CRAWLERS].map((b) => `User-agent: ${b}`).join("\n")}\nAllow: /\nContent-Signal: ai-train=yes, search=yes, ai-input=yes\n\nSitemap: ${HOST}/sitemap.xml\n`);
  writeFileSync(join(out, "llms.txt"), `# Ask islam.museum\n\n> Answers questions in Arabic, English, Urdu, French, Spanish, Turkish and Indonesian with passages from islam.museum, university.islam.museum, school.islam.museum and theory.islam.museum, each with its page and sources. It finds passages and writes nothing of its own. ${deep ? "For a question in English an embedding model of the museum's may help find them; the question is sent to it and not kept." : "It runs no AI model."}\n\n${LANGS.map((l) => `- [${NATIVE[l]}](${HOST}${pathOf(l)}): ${figures[l]}`).join("\n")}\n\n- MCP server (Streamable HTTP, no sign-in): ${HOST}/mcp\n- Tools: ask_islam_museum (a question in any of the seven languages), read_card (a card by its id)\n- Prose CC BY-SA 4.0, data CC0. Written with the help of AI from cited sources; most pages have not been read by a scholar. It gives no religious rulings.\n`);
  if (link) symlinkSync(index, join(out, "i")); else share(index, join(out, "i"));
  return { out, release, figures: Object.values(figures).join("\n") };
}
if (process.argv[1] === fileURLToPath(import.meta.url)) { if (!existsSync(join(ASK, "dist", "i", "index.json"))) throw new Error("run the corpus and index steps first"); const r = buildSite({ release: arg("release") ?? releaseId() }); writeFileSync(join(ASK, "dist", "release.id"), r.release); console.log(`${r.release} in ${r.out}\n${r.figures}`); }
