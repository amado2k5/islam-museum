import { afterEach, expect, test } from "vitest";
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { check, measure } from "./check-weight";

const temporary: string[] = [];
afterEach(() => { for (const dir of temporary.splice(0)) rmSync(dir, { recursive: true, force: true }); });

test.each(["", "?v=museum-2", "#revision", "?v=museum-2#revision"])(
  "counts shared shell bytes with URL suffix %s and still rejects an exceeded budget", suffix => {
    const dist = mkdtempSync(join(tmpdir(), "museum-weight-")); temporary.push(dist);
    mkdirSync(join(dist, "ar")); mkdirSync(join(dist, "shell"));
    const shell = "/* A cached shell still contributes bytes to the page budget. */";
    const html = `<html><script src="/shell/shell.js${suffix}" defer></script></html>`;
    writeFileSync(join(dist, "ar/index.html"), html);
    writeFileSync(join(dist, "shell/shell.js"), shell);
    const total = Buffer.byteLength(html) + Buffer.byteLength(shell);
    expect(measure(dist, "/ar/")?.html).toBe(total);
    expect(check(dist, [{ route: "/ar/", family: "fixture", html: total - 1, js: 0 }]).errors).toHaveLength(1);
    expect(check(dist, [{ route: "/ar/", family: "fixture", html: total, js: 0 }]).errors).toEqual([]);
  },
);
