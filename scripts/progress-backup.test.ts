// Saving and loading learning progress (site/public/shell/progress-backup.js): what goes in the file, how a loaded file
// is merged and what it may not do.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parse } from "yaml";
import { p } from "./lib.js";

const script = readFileSync(p("site", "public", "shell", "progress-backup.js"), "utf8");
new Function(script)();
const { collect, apply, MAX } = (globalThis as any).museumProgress;

const store = (init: Record<string, string> = {}) => {
  const m = new Map(Object.entries(init));
  return { get length() { return m.size; }, key: (i: number) => [...m.keys()][i] ?? null, getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => { m.set(k, v); }, all: () => Object.fromEntries(m) };
};
const file = (data: Record<string, unknown>) => JSON.stringify({ format: "islam.museum/progress", version: 1, data });
const j = JSON.stringify;

describe("saving and loading progress", () => {
  const progress = {
    "courses:done": j({ "a/b": "2026-12-01" }),
    "courses:last": j({ course: "a", lesson: "b", title: "B", href: "/en/learn/courses/a/b/", nextHref: null }),
    "edu-passport": j({ v: 1, stamps: { bee: "2026-12-01" } }),
    "kids-bee-score": "7",
    "kids-journal": j([{ text: "x", ts: 1 }]),
    "edu-quiz:q": "pass",
    "pw:trail": "3",
  };

  it("carries progress to a new device unchanged, and leaves preferences out", () => {
    const out = collect(store({ ...progress, theme: "dark", lang: "ur", "a11y:textsize": "120", "edu-level": "2" }));
    expect(out.data).toEqual(progress);
    const fresh = store();
    expect(apply(fresh, j(out))).toBe(Object.keys(progress).length);
    expect(fresh.all()).toEqual(progress);
  });

  it("adds to what is already on the device and removes nothing", () => {
    const s = store({
      "courses:done": j({ "a/b": "2026-12-01" }), "kids-bee-score": "9", "kids-kindness": j([1, 2]), "pw:t": "done",
      "cards-challenge-x": j({ "0": true, "1": false }), "kids-retell-s": j({ text: "old", ts: 1 }),
      "edu-srs": j({ d: { c: { box: 3, due: "2026-12-20" } } }), "edu-dilemma:z": "mine", "edu-shelf": j(["person/a"]),
    });
    apply(s, file({
      "courses:done": j({ "a/c": "2026-12-02" }), "kids-bee-score": "4", "kids-kindness": j([2, 3]), "pw:t": "1",
      "cards-challenge-x": j({ "1": true }), "kids-retell-s": j({ text: "new", ts: 2 }),
      "edu-srs": j({ d: { c: { box: 1, due: "2026-12-18" }, e: { box: 1, due: "2026-12-19" } } }), "edu-dilemma:z": "theirs",
    }));
    const got = s.all();
    expect(JSON.parse(got["courses:done"])).toEqual({ "a/b": "2026-12-01", "a/c": "2026-12-02" });
    expect(got["kids-bee-score"]).toBe("9");
    expect(JSON.parse(got["kids-kindness"])).toEqual([1, 2, 3]);
    expect(got["pw:t"]).toBe("done");
    expect(JSON.parse(got["cards-challenge-x"])).toEqual({ "0": true, "1": true });
    expect(JSON.parse(got["kids-retell-s"])).toEqual({ text: "new", ts: 2 });
    expect(JSON.parse(got["edu-srs"]).d).toEqual({ c: { box: 3, due: "2026-12-20" }, e: { box: 1, due: "2026-12-19" } });
    expect(got["edu-dilemma:z"]).toBe("mine");
    expect(got["edu-shelf"]).toBe(j(["person/a"]));
  });

  it("refuses a file that is not a progress file", () => {
    const s = store();
    for (const bad of ["", "not json", "[]", "{}", j({ format: "islam.museum/progress", version: 2, data: {} }), "x".repeat(MAX + 1)]) expect(apply(s, bad)).toBe(-1);
    expect(s.all()).toEqual({});
  });

  it("takes only listed keys, in the right shape, and no link that leaves the site", () => {
    const s = store();
    const last = (href: string, nextHref?: string) => j({ course: "a", lesson: "b", href, nextHref });
    expect(apply(s, file({ theme: "dark", constructor: "1", "pw:": "1", "courses:done": "[1]", "kids-bee-score": "\"9\"", "edu-shelf": "{}", "edu-quiz:q": 5 }))).toBe(0);
    for (const href of ["javascript:alert(1)", "https://example.org/", "//example.org/", "/\\example.org/", "/\t/example.org/"]) {
      expect(apply(s, file({ "courses:last": last(href) })), href).toBe(0);
      expect(apply(s, file({ "courses:last": last("/en/", href) })), href).toBe(0);
    }
    expect(s.all()).toEqual({});
  });

  it("sends nothing anywhere", () => {
    for (const banned of ["fetch(", "XMLHttpRequest", "WebSocket", "EventSource", "sendBeacon", "document.cookie", "innerHTML", "eval("]) expect(script, banned).not.toContain(banned);
  });

  it("has every string in all seven languages", () => {
    const tables = ["ar", "en", "ur", "fr", "es", "tr", "id"].map((l) => parse(readFileSync(p("i18n", `${l}.yaml`), "utf8")).progress_backup);
    for (const t of tables) {
      expect(Object.keys(t).sort()).toEqual(Object.keys(tables[0]).sort());
      for (const v of Object.values(t)) expect(String(v).trim()).not.toBe("");
    }
  });
});
