// Release notes as separate files (canary.d/): the format, the fold, the changelog page's view and the tool.
// docs/engineering/15-release-notes-and-versioning.md, "Notes as separate files".
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { parse } from "yaml";
import { CANARY_KINDS, NOTES_DIR, NOTES_README, bumpVersion, foldNotes, highestBump, noteProblems, noteSlug, parseNote, readNotes, renderNote, withPendingNotes } from "./lib/canary";
import { canaryBlocks } from "../site/src/lib/version";

const ROOT = resolve(__dirname, "..");
const note = (name: string, text: string) => parseNote(name, text);
const good = (name: string, text: string) => {
  const n = note(name, text);
  expect(n.problems).toEqual([]);
  return n;
};

const SAMPLE = `# Canary

Preamble that the fold never touches.

---

## v3.9.2 — 2026-12-16

### Added
- First added entry.
- Second added entry.

### Tests
- A test entry.

### Added
- Third added entry, under a subhead that a union merge repeated.
- Second added entry.

## v3.9.1 — 2026-12-15

### Fixed
- An older fix that is history.
`;

describe("a note", () => {
  it("is read: kinds, entries, a continued entry and the version step", () => {
    const n = good("2026-12-16-school-hadith-8.md", "---\nbump: minor\n---\n### Added\n- One thing was added,\n  and the entry runs on.\n- A second thing.\n\n### Tests\n- A test now holds it.\n");
    expect(n.date).toBe("2026-12-16");
    expect(n.bump).toBe("minor");
    expect(n.groups).toEqual([
      { kind: "Added", items: ["One thing was added, and the entry runs on.", "A second thing."] },
      { kind: "Tests", items: ["A test now holds it."] },
    ]);
  });

  it("without front matter asks for no version step, and a kind written twice is one group", () => {
    const n = good("2026-12-16-abc.md", "### Fixed\n- One.\n\n### Data\n- Two.\n\n### Fixed\n- Three.\n");
    expect(n.bump).toBeNull();
    expect(n.groups).toEqual([{ kind: "Fixed", items: ["One.", "Three."] }, { kind: "Data", items: ["Two."] }]);
  });

  it("is refused when its name, its date, a kind or a line is wrong", () => {
    const problems = (name: string, text: string) => note(name, text).problems.join(" | ");
    expect(problems("Hadith 8.md", "### Added\n- x\n")).toMatch(/file name must be/);
    expect(problems("2026-02-30-abc.md", "### Added\n- x\n")).toMatch(/not a real date/);
    expect(problems("2026-12-16-abc.md", "### Docs\n- x\n")).toMatch(/"### Docs" is not a kind/);
    expect(problems("2026-12-16-abc.md", "- x\n")).toMatch(/before any "### Kind" subhead/);
    expect(problems("2026-12-16-abc.md", "### Added\n- x\n\nLoose words.\n")).toMatch(/neither a "### Kind" subhead/);
    expect(problems("2026-12-16-abc.md", "### Added\n- x\n## v9.9.9 — 2026-12-16\n")).toMatch(/neither a "### Kind" subhead/);
    expect(problems("2026-12-16-abc.md", "### Added\n- \n")).toMatch(/entry is empty|no entry/);
    expect(problems("2026-12-16-abc.md", "### Added\n")).toMatch(/has no entry/);
    expect(problems("2026-12-16-abc.md", "---\nbump: huge\n---\n### Added\n- x\n")).toMatch(/bump must be one of/);
    expect(problems("2026-12-16-abc.md", "---\nversion: 4\n---\n### Added\n- x\n")).toMatch(/the only key is bump/);
    expect(problems("2026-12-16-abc.md", "---\nbump: minor\n### Added\n- x\n")).toMatch(/never closed/);
  });

  it("written by the tool reads back as the same entries", () => {
    const text = renderNote([{ kind: "Tests", text: "Second\n  kind." }, { kind: "Added", text: "First kind." }, { kind: "Added", text: "Again." }], "patch");
    const n = good("2026-12-16-round-trip.md", text);
    expect(n.bump).toBe("patch");
    expect(n.groups).toEqual([{ kind: "Added", items: ["First kind.", "Again."] }, { kind: "Tests", items: ["Second kind."] }]);
    expect(noteSlug("Islam Museum School: Hadith 8 is released!")).toBe("islam-museum-school-hadith-8-is-released");
    expect(`2026-12-16-${noteSlug("é")}.md`).toMatch(/^\d{4}-\d{2}-\d{2}-[a-z0-9][a-z0-9-]{2,79}\.md$/);
  });
});

describe("the fold", () => {
  const a = good("2026-12-16-first-note.md", "### Added\n- A new entry from the first note.\n\n### Fixed\n- A fix, in a kind the block does not have yet.\n");
  const b = good("2026-12-17-second-note.md", "### Tests\n- A new test entry.\n\n### Added\n- Second added entry.\n");

  it("puts each entry under its subhead in the current block and puts the block in order", () => {
    const r = foldNotes(SAMPLE, [a, b], "2026-12-17");
    expect(r.opened).toBe(false);
    expect(r.version).toBe("3.9.2");
    expect(r.added).toBe(3); // "Second added entry." is in the block already
    expect(r.skipped).toBe(1);
    expect(r.tidied).toBe(2); // the repeated "### Added" subhead and the repeated entry under it
    const top = r.text.slice(r.text.indexOf("## v3.9.2"), r.text.indexOf("## v3.9.1"));
    expect(top).toBe(`## v3.9.2 — 2026-12-16

### Added
- First added entry.
- Second added entry.
- Third added entry, under a subhead that a union merge repeated.
- A new entry from the first note.

### Fixed
- A fix, in a kind the block does not have yet.

### Tests
- A test entry.
- A new test entry.

`);
  });

  it("leaves everything outside the block it writes byte for byte", () => {
    const r = foldNotes(SAMPLE, [a, b], "2026-12-17");
    const head = SAMPLE.indexOf("## v3.9.2");
    expect(r.text.slice(0, head)).toBe(SAMPLE.slice(0, head));
    expect(r.text.slice(r.text.indexOf("## v3.9.1"))).toBe(SAMPLE.slice(SAMPLE.indexOf("## v3.9.1")));
  });

  it("opens a new block on top for the highest version step asked for, and leaves the old top block alone", () => {
    const minor = good("2026-12-17-feature.md", "---\nbump: minor\n---\n### Added\n- A new page.\n");
    const patch = good("2026-12-17-fix.md", "---\nbump: patch\n---\n### Fixed\n- A correction.\n");
    expect(highestBump([a, patch, minor])).toBe("minor");
    const r = foldNotes(SAMPLE, [a, patch, minor], "2026-12-18");
    expect(r.opened).toBe(true);
    expect(r.version).toBe("3.10.0");
    expect(r.added).toBe(4);
    const head = SAMPLE.indexOf("## v3.9.2");
    expect(r.text.slice(0, head)).toBe(SAMPLE.slice(0, head));
    expect(r.text.slice(r.text.indexOf("## v3.9.2"))).toBe(SAMPLE.slice(head));
    expect(r.text.slice(head, r.text.indexOf("## v3.9.2"))).toBe(`## v3.10.0 — 2026-12-18

### Added
- A new entry from the first note.
- A new page.

### Fixed
- A fix, in a kind the block does not have yet.
- A correction.

`);
    expect(bumpVersion([3, 9, 2], "patch")).toEqual([3, 9, 3]);
    expect(bumpVersion([3, 9, 2], "minor")).toEqual([3, 10, 0]);
    expect(bumpVersion([3, 9, 2], "major")).toEqual([4, 0, 0]);
  });

  it("changes nothing when there is nothing to fold, and adds nothing the second time", () => {
    expect(foldNotes(SAMPLE, [], "2026-12-17").text).toBe(SAMPLE);
    const once = foldNotes(SAMPLE, [a], "2026-12-17");
    const twice = foldNotes(once.text, [a], "2026-12-17");
    expect(twice.added).toBe(0);
    expect(twice.text).toBe(once.text);
  });

  it("keeps a closing rule, works on a file with one block, and refuses a bad note, a bad date or a file with no block", () => {
    const ruled = "intro\n\n## v1.0.0 — 2026-01-01\n\n### Added\n- One.\n\n---\n\n## v0.9.0 — 2025-12-01\n\n### Added\n- Old.\n";
    const r = foldNotes(ruled, [a], "2026-12-17");
    expect(r.text).toContain("- A new entry from the first note.\n\n### Fixed\n- A fix, in a kind the block does not have yet.\n\n---\n\n## v0.9.0");
    const single = "## v1.0.0 — 2026-01-01\n\n### Added\n- One.\n";
    expect(foldNotes(single, [a], "2026-12-17").text).toBe("## v1.0.0 — 2026-01-01\n\n### Added\n- One.\n- A new entry from the first note.\n\n### Fixed\n- A fix, in a kind the block does not have yet.\n");
    expect(() => foldNotes(SAMPLE, [note("2026-12-16-bad.md", "### Docs\n- x\n")], "2026-12-17")).toThrow(/cannot fold/);
    expect(() => foldNotes(SAMPLE, [a], "tomorrow")).toThrow(/is not a date/);
    expect(() => foldNotes("no blocks here\n", [a], "2026-12-17")).toThrow(/no release block/);
  });

  it("works on the museum's own CANARY.md: older releases untouched, the entry readable by the changelog page", () => {
    const real = readFileSync(join(ROOT, "CANARY.md"), "utf8");
    const before = canaryBlocks(real);
    expect(before.length).toBeGreaterThan(1);
    const entry = "A release note that exists only inside this test, 7f3a9c.";
    const n = good("2026-12-16-only-a-test.md", `### Tests\n- ${entry}\n`);
    const r = foldNotes(real, [n], "2026-12-16");
    const second = `## v${before[1].version} — ${before[1].date}`;
    expect(r.text.slice(r.text.indexOf(second))).toBe(real.slice(real.indexOf(second)));
    const top = `## v${before[0].version} — ${before[0].date}`;
    expect(r.text.slice(0, r.text.indexOf(top))).toBe(real.slice(0, real.indexOf(top)));
    const after = canaryBlocks(r.text);
    expect(after.length).toBe(before.length);
    expect(after[0].version).toBe(before[0].version);
    expect(after[0].groups.find((g) => g.title === "Tests")?.items).toContain(entry);
    // No entry of the top block is lost: every one that was there is still there.
    const items = (bs: typeof before) => new Set(bs[0].groups.flatMap((g) => g.items));
    for (const item of items(before)) expect(items(after).has(item)).toBe(true);
    // The block is in order afterwards: one subhead per kind, in the order of the release notes.
    const titles = after[0].groups.map((g) => g.title);
    expect(new Set(titles).size).toBe(titles.length);
    const known = titles.filter((t) => (CANARY_KINDS as readonly string[]).includes(t));
    expect(known).toEqual([...known].sort((x, y) => CANARY_KINDS.indexOf(x as never) - CANARY_KINDS.indexOf(y as never)));
  });
});

describe("the changelog page's view", () => {
  const blocks = canaryBlocks(SAMPLE);

  it("shows the notes that are not folded yet in the newest block, under their subheads, once each", () => {
    const n = good("2026-12-17-waiting.md", "### Changed\n- A change waiting to be folded.\n\n### Tests\n- A test entry.\n- A waiting test.\n");
    const view = withPendingNotes(blocks, [n]);
    expect(view[0].version).toBe("3.9.2");
    const titles = view[0].groups.map((g) => g.title);
    expect(titles.indexOf("Changed")).toBeGreaterThan(titles.indexOf("Added"));
    expect(titles.indexOf("Changed")).toBeLessThan(titles.indexOf("Tests"));
    expect(view[0].groups.find((g) => g.title === "Changed")?.items).toEqual(["A change waiting to be folded."]);
    expect(view[0].groups.find((g) => g.title === "Tests")?.items).toEqual(["A test entry.", "A waiting test."]);
    expect(view.slice(1)).toEqual(blocks.slice(1));
    // The parsed blocks themselves are not changed.
    expect(blocks[0].groups.some((g) => g.title === "Changed")).toBe(false);
  });

  it("is the parsed file itself when no note waits", () => {
    expect(withPendingNotes(blocks, [])).toBe(blocks);
  });
});

describe("the folder in this repository", () => {
  it("holds only well-formed notes and its README", () => {
    expect(existsSync(join(ROOT, NOTES_DIR, NOTES_README))).toBe(true);
    expect(noteProblems(ROOT)).toEqual([]);
    for (const n of readNotes(ROOT).notes) expect(n.groups.length).toBeGreaterThan(0);
  });
});

describe("the tool", () => {
  const dir = mkdtempSync(join(tmpdir(), "canary-tool-"));
  afterAll(() => rmSync(dir, { recursive: true, force: true }));
  // The tool reads the folder it is run in, so it runs in the scratch folder; tsx is named by its path because a
  // bare `--import tsx` would be looked up from there.
  const tool = (...args: string[]) => spawnSync(process.execPath, [join(ROOT, "node_modules", "tsx", "dist", "cli.mjs"), join(ROOT, "scripts", "canary.ts"), ...args], { cwd: dir, encoding: "utf8" });
  const git = (...args: string[]) => execFileSync("git", ["-c", "user.name=test", "-c", "user.email=test@example.invalid", "-c", "commit.gpgsign=false", ...args], { cwd: dir, encoding: "utf8" });

  it("writes a note, checks the folder, proves a change carries its note, and folds", () => {
    writeFileSync(join(dir, "CANARY.md"), SAMPLE);
    git("init", "-q");
    git("add", "CANARY.md");
    git("commit", "-q", "-m", "base");
    const base = git("rev-parse", "HEAD").trim();

    // A change with no note is refused.
    writeFileSync(join(dir, "other.txt"), "a change\n");
    git("add", "other.txt");
    git("commit", "-q", "-m", "no note");
    const bare = tool("pr-check", "--base", base);
    expect(bare.status).toBe(1);
    expect(bare.stderr).toMatch(/carries no release note/);

    // The tool writes one, and never over a note that exists.
    const made = tool("new", "--date", "2026-12-17", "--slug", "tool-test", "--kind", "Added", "A thing the tool wrote.", "--kind", "Tests", "And its test.");
    expect(made.status).toBe(0);
    expect(made.stdout.trim()).toBe(`${NOTES_DIR}/2026-12-17-tool-test.md`);
    expect(readFileSync(join(dir, NOTES_DIR, "2026-12-17-tool-test.md"), "utf8")).toBe("### Added\n- A thing the tool wrote.\n\n### Tests\n- And its test.\n");
    expect(tool("new", "--date", "2026-12-17", "--slug", "tool-test", "--kind", "Added", "Again.").status).toBe(1);
    expect(tool("new", "--kind", "Docs", "x").status).toBe(1);
    expect(tool("check").stdout).toMatch(/1 note\(s\) waiting to be folded, no problems/);

    git("add", NOTES_DIR);
    git("commit", "-q", "-m", "with a note");
    const withNote = tool("pr-check", "--base", base);
    expect(withNote.status).toBe(0);
    expect(withNote.stdout).toMatch(/Release note found: canary\.d\/2026-12-17-tool-test\.md/);

    // A stray or malformed file stops the check and the fold.
    mkdirSync(join(dir, NOTES_DIR), { recursive: true });
    writeFileSync(join(dir, NOTES_DIR, "notes.txt"), "x");
    expect(tool("check").status).toBe(1);
    expect(tool("fold").status).toBe(1);
    rmSync(join(dir, NOTES_DIR, "notes.txt"));

    // A dry run writes nothing; the fold writes CANARY.md and removes the folded file.
    const dry = tool("fold", "--dry-run", "--date", "2026-12-17");
    expect(dry.status).toBe(0);
    expect(readFileSync(join(dir, "CANARY.md"), "utf8")).toBe(SAMPLE);
    const fold = tool("fold", "--date", "2026-12-17");
    expect(fold.status).toBe(0);
    expect(fold.stdout).toMatch(/Folded 2 entries from 1 note\(s\) into the current block, v3\.9\.2/);
    expect(readFileSync(join(dir, "CANARY.md"), "utf8")).toContain("- A thing the tool wrote.");
    expect(readdirSync(join(dir, NOTES_DIR))).toEqual([]);
    expect(tool("fold").stdout).toMatch(/Nothing to fold/);

    // A change to CANARY.md itself, the older way, still counts.
    git("add", "-A");
    git("commit", "-q", "-m", "fold");
    const folded = git("rev-parse", "HEAD~1").trim();
    expect(tool("pr-check", "--base", folded).stdout).toMatch(/CANARY\.md is changed directly/);
  });
});

// The workflow the founder starts by hand to fold (.github/workflows/canary-fold.yml). It was tried step by step in
// a throw-away repository when it was written; this holds what must stay true of it.
describe("the fold workflow", () => {
  const text = readFileSync(join(ROOT, ".github", "workflows", "canary-fold.yml"), "utf8");
  const wf = parse(text) as { on: Record<string, unknown>; permissions: Record<string, string>; jobs: { fold: { steps: { name?: string; run?: string; if?: string; uses?: string }[] } } };
  const runs = wf.jobs.fold.steps.filter((s) => s.run).map((s) => s.run!);
  const all = runs.join("\n");

  it("is started by hand and by nothing else, and asks only for what it needs", () => {
    expect(Object.keys(wf.on)).toEqual(["workflow_dispatch"]);
    expect(wf.permissions).toEqual({ contents: "write", "pull-requests": "write" });
    for (const step of wf.jobs.fold.steps) if (step.uses) expect(step.uses).toMatch(/^actions\/(checkout|setup-node)@v\d+$/);
  });

  it("folds with the tool, checks before it changes anything and tests before it pushes", () => {
    const at = (needle: string) => { const i = all.indexOf(needle); expect(i, needle).toBeGreaterThan(-1); return i; };
    expect(at("scripts/canary.ts check")).toBeLessThan(at("scripts/canary.ts fold"));
    expect(at("scripts/canary.ts fold |")).toBeLessThan(at("vitest run scripts/canary.test.ts"));
    expect(at("vitest run scripts/canary.test.ts")).toBeLessThan(at("git push origin"));
    expect(at("git push origin")).toBeLessThan(at("gh pr create --base main"));
    // Nothing but CANARY.md and the notes is committed, and only by explicit path.
    expect(all).toContain("git add CANARY.md canary.d");
    expect(all).not.toMatch(/git add (-A|--all|\.)(\s|$)/m);
  });

  it("never merges, never pushes to main, and publishes nothing", () => {
    expect(all).not.toMatch(/gh pr (merge|review)|--admin|--force|push origin (HEAD:)?(refs\/heads\/)?main\b/);
    expect(all).not.toMatch(/wrangler|workflow run|r2 |pages deploy/);
    expect(all).toContain('git push origin "HEAD:refs/heads/$BRANCH"');
    expect(all).toMatch(/branch="chore\/canary-fold-/);
  });

  it("says so, and gives the link, when GitHub does not let it open the pull request", () => {
    expect(all).toContain("compare/main...$BRANCH?expand=1");
    expect(all).toContain("Allow GitHub Actions to create and approve pull requests");
  });
});
