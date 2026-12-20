// The three addresses printed as QR codes on the board game Islam-o-polee can never change: the boxes, boards and
// rulebooks cannot be reprinted once they are in people's homes (AGENTS.md, "Printed addresses never change").
// The addresses are written out again here on purpose. If this test fails, restore the address; do not edit the list.
import { describe, expect, it } from "vitest";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { parseRedirects, resolve } from "../workers/site/src/route.js";

const root = join(import.meta.dirname, "..");
const read = (path: string) => readFileSync(join(root, path), "utf8");

const PRINTED = [
  { address: "/islam-o-polee", code: "URL_GAME", page: "site/src/pages/[lang]/islam-o-polee/index.astro" },
  { address: "/islam-o-polee/video", code: "URL_VIDEO", page: "site/src/pages/[lang]/islam-o-polee/video/index.astro" },
  { address: "/islam-o-polee/rules", code: "URL_RULES", page: "site/src/pages/[lang]/islam-o-polee/rules/index.astro" },
] as const;

describe("the board game's printed addresses", () => {
  const art = read("boardgame/build/art.py");
  const rules = parseRedirects(read("site/public/_redirects"));

  for (const { address, code, page } of PRINTED) {
    describe(address, () => {
      it("is what the print files put in the QR code", () => {
        expect(art).toContain(`${code} = "https://islam.museum${address}"`);
      });

      it("leads to an existing page, with and without the closing slash", () => {
        for (const from of [address, `${address}/`]) {
          const rule = rules.get(from);
          expect(rule, `${from} is missing from site/public/_redirects`).toBeTruthy();
          // 302, not 301: a browser must not remember the destination for ever, so the page can be moved later.
          expect(rule!.status, from).toBe(302);
          expect(rule!.to, from).toMatch(/^\/en\/[a-z0-9/-]+\/$/);
          expect(resolve(rule!.to).type, `${rule!.to} is not served as a page`).toBe("r2");
        }
        expect(rules.get(address)!.to).toBe(rules.get(`${address}/`)!.to);
        expect(existsSync(join(root, page)), `${page} is gone`).toBe(true);
      });
    });
  }

  // Cloudflare's asset layer answers these addresses, not the Worker's code. It counts every rule after the first
  // wildcard or placeholder rule as "dynamic", keeps 100 of those and drops the rest without failing the deploy.
  it("keeps the printed addresses above every wildcard rule, where Cloudflare can never drop them", () => {
    const froms = read("site/public/_redirects").split("\n").map((l) => l.trim()).filter((l) => l && !l.startsWith("#")).map((l) => l.split(/\s+/)[0]);
    const firstDynamic = froms.findIndex((f) => f.includes("*") || f.includes("/:"));
    for (const { address } of PRINTED) {
      for (const from of [address, `${address}/`]) {
        const at = froms.indexOf(from);
        expect(at, from).toBeGreaterThanOrEqual(0);
        expect(firstDynamic === -1 || at < firstDynamic, `${from} must stay above the first wildcard rule`).toBe(true);
      }
    }
  });

  it("ships the redirect file with the site's assets", () => {
    expect(read(".github/workflows/deploy-env.yml")).not.toMatch(/--exclude=['"]?\/?_redirects/);
  });

  // site/public/media/ is ignored by git except for named folders: a picture left out never reaches the built site.
  it("keeps the pages' pictures in git", () => {
    const tracked = execFileSync("git", ["ls-files", "site/public/media/board-game"], { cwd: root, encoding: "utf8" });
    for (const name of ["box", "board", "cards", "contents", "howto"]) {
      expect(tracked, name).toContain(`site/public/media/board-game/islam-o-polee-${name}.webp`);
    }
  });

  it("has a page where each redirect points today", () => {
    for (const { address, page } of PRINTED) {
      const to = rules.get(address)!.to.replace(/^\/en\//, "").replace(/\/$/, "");
      expect(page).toBe(`site/src/pages/[lang]/${to}/index.astro`);
    }
  });
});
