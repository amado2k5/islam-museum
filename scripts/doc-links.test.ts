// Documentation links that point at a file which is not there. Docs pages are renumbered and renamed as plans are
// rewritten, and a link keeps pointing at the old number until someone opens the page and clicks it. This test reads
// every relative link in docs/ and in the documents at the repository root and fails on one whose target is missing.
import { describe, expect, it } from "vitest";
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative, resolve } from "node:path";

const root = join(import.meta.dirname, "..");

function markdownUnder(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return markdownUnder(path);
    return entry.name.endsWith(".md") ? [path] : [];
  });
}

const rootDocuments = readdirSync(root, { withFileTypes: true })
  .filter((entry) => entry.isFile() && entry.name.endsWith(".md"))
  .map((entry) => join(root, entry.name));

// Inline links and images: [label](target) and ![alt](target), with an optional title after the target.
const LINK = /\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
const EXTERNAL = /^(https?:|mailto:|tel:|#)/i;

export function brokenDocumentLinks(files: string[], repoRoot = root): string[] {
  const broken: string[] = [];
  for (const file of files) {
    const text = readFileSync(file, "utf8").replace(/```[\s\S]*?```/g, "");
    for (const match of text.matchAll(LINK)) {
      const raw = match[1];
      if (EXTERNAL.test(raw)) continue;
      const target = raw.split("#")[0].split("?")[0];
      if (!target) continue;
      const path = target.startsWith("/") ? join(repoRoot, target) : resolve(dirname(file), target);
      if (!existsSync(path)) broken.push(`${relative(repoRoot, file)} → ${raw}`);
    }
  }
  return broken;
}

describe("documentation links", () => {
  it("every relative link in docs/ and the root documents points at a file that exists", () => {
    const broken = brokenDocumentLinks([...markdownUnder(join(root, "docs")), ...rootDocuments]);
    expect(broken).toEqual([]);
  });

  it("reports the missing target and leaves a good one, an anchor and a web address alone", () => {
    const dir = mkdtempSync(join(tmpdir(), "doc-links-"));
    writeFileSync(join(dir, "present.md"), "# here\n");
    const file = join(dir, "page.md");
    writeFileSync(file, [
      "[good](present.md) [bad](gone.md) [anchor](#section) [web](https://islam.museum)",
      "```", "[inside a fence](also-gone.md)", "```",
    ].join("\n"));
    expect(brokenDocumentLinks([file], dir)).toEqual(["page.md → gone.md"]);
    rmSync(dir, { recursive: true, force: true });
  });
});
