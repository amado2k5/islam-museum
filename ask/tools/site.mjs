// Puts one release together:  npm --prefix ask run site [-- --release <id>]
//   dist/release/index.html, 404.html, robots.txt, sitemap.xml, llms.txt   the pages of the host
//   dist/release/app.js, style.css, engine/, fonts/, logo.svg              the page's own files
//   dist/release/i/                                                        the index (moved here by tools/index.mjs' output)
// The page names its files by release (/r/<id>/...), and a release is never changed, so a browser may keep them.
import { createHash } from "node:crypto";
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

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

export function buildSite({ out = join(ASK, "dist", "release"), index = join(ASK, "dist", "i"), release = releaseId({ index }), link = false } = {}) {
  const ix = JSON.parse(readFileSync(join(index, "index.json"), "utf8")), n = (x) => x.toLocaleString("en-US"), ui = join(ASK, "src", "ui");
  rmSync(out, { recursive: true, force: true }); mkdirSync(out, { recursive: true });
  for (const f of ["app.js", "theme.js", "examples.js", "honour.js", "style.css", "logo.svg", "fonts"]) cpSync(join(ui, f), join(out, f), { recursive: true });
  cpSync(join(ASK, "src", "engine"), join(out, "engine"), { recursive: true });
  const figures = `It searches ${n(ix.passages)} passages from ${n(ix.cards.m)} museum cards, ${n(ix.cards.u)} university pages, ${n(ix.cards.s)} school pages and ${n(ix.cards.t)} pages of the Theory of Islam.`;
  const page = readFileSync(join(ui, "index.html"), "utf8").replaceAll("{{base}}", `/r/${release}/`).replace("{{figures}}", figures);
  if (page.includes("{{")) throw new Error("index.html has a placeholder nobody filled");
  writeFileSync(join(out, "index.html"), page);
  writeFileSync(join(out, "404.html"), `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Not found</title><link rel="stylesheet" href="/r/${release}/style.css"><main class="more"><h1>This page is not here</h1><p><a href="/">Ask a question instead</a></p></main></html>\n`);
  writeFileSync(join(out, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>https://ask.islam.museum/</loc></url></urlset>\n`);
  // everything is open, to search engines and to AI crawlers by name (founder's instruction, 21 December 2026)
  writeFileSync(join(out, "robots.txt"), `${["*", ...CRAWLERS].map((b) => `User-agent: ${b}`).join("\n")}\nAllow: /\nContent-Signal: ai-train=yes, search=yes, ai-input=yes\n\nSitemap: https://ask.islam.museum/sitemap.xml\n`);
  writeFileSync(join(out, "llms.txt"), `# Ask islam.museum\n\n> Answers questions in English with passages from islam.museum, university.islam.museum, school.islam.museum and theory.islam.museum, each with its page and sources. It finds passages and runs no AI model.\n\n${figures}\n\n- MCP server (Streamable HTTP, no sign-in): https://ask.islam.museum/mcp\n- Tools: ask_islam_museum (a question), read_card (a card by its id)\n- Prose CC BY-SA 4.0, data CC0. Written with the help of AI from cited sources; most pages have not been read by a scholar. It gives no religious rulings.\n`);
  if (link) symlinkSync(index, join(out, "i")); else cpSync(index, join(out, "i"), { recursive: true });
  return { out, release, figures };
}
if (process.argv[1] === fileURLToPath(import.meta.url)) { if (!existsSync(join(ASK, "dist", "i", "index.json"))) throw new Error("run the corpus and index steps first"); const r = buildSite({ release: arg("release") ?? releaseId() }); console.log(`${r.release} in ${r.out}\n${r.figures}`); }
