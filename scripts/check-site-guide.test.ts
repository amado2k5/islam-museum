// checkIslamGuide runs only on a fully built site, so a markup change could otherwise surface hours into a build.
// These fixtures hold its reading of the homepage: a header, the first part of <main>, and the footer directory.
import { afterAll, describe, expect, it } from "vitest";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative } from "node:path";
import { checkIslamGuide } from "./check-site.js";
import { ROOT } from "./lib.js";
import { ALL_LANGS } from "../site/src/lib/i18n";

const HOST = "https://islam.museum";
const dirs: string[] = [];
afterAll(() => dirs.forEach((d) => rmSync(d, { recursive: true, force: true })));

function build(directory: (link: string) => string): string[] {
  const dist = mkdtempSync(join(tmpdir(), "guide-"));
  dirs.push(dist);
  const write = (path: string, text: string) => {
    const file = join(dist, path);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, text);
  };
  const urls: string[] = [];
  for (const lang of ALL_LANGS) {
    const gate = `/${lang}/for/curious/`;
    const guide = `/${lang}/questions/what-is-islam/`;
    const link = `<a href="${gate}">door</a>`;
    const head = (url: string) =>
      `<link rel="canonical" href="${HOST}${url}"><meta name="description" content="d">` +
      ALL_LANGS.map((l) => `<link rel="alternate" hreflang="${l}" href="${HOST}${url.replace(`/${lang}/`, `/${l}/`)}">`).join("");
    write(`${lang}/index.html`, `<header>${link}</header><main>${link}<div id="viewpoints"></div>${directory(link)}</main>"@type":"WebSite" "@type":"Organization"`);
    write(`${gate.slice(1)}index.html`, `${head(gate)}<div id="intro-topics"><a href="${guide}">q</a></div>"@type":"CollectionPage"`);
    write(`${guide.slice(1)}index.html`, `${head(guide)}<div id="islam-guide"></div>"@type":"BreadcrumbList"`);
    urls.push(HOST + gate, HOST + guide);
  }
  write("llms.txt", urls.join("\n"));
  return checkIslamGuide(relative(ROOT, dist), (text) => urls.some((u) => text === `<loc>${u}</loc>`));
}

describe("homepage links to the introductory door", () => {
  it("accepts the homepage resource directory in place of a footer", () => {
    expect(build((link) => `<nav class="museum-resource-directory" id="museum-footer">${link}</nav>`)).toEqual([]);
  });

  it("reports every language whose directory lost the link, even with the link elsewhere on the page", () => {
    const errors = build((link) => `<nav id="museum-footer"></nav><nav>${link}</nav>`);
    expect(errors).toEqual(ALL_LANGS.map((l) => `homepage footer missing link to /${l}/for/curious/`));
  });
});
