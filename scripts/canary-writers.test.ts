// The programs that write release notes write files under canary.d/, in the one format, and never CANARY.md
// (docs/delegation/canary-writers-proposal.md; docs/engineering/15-release-notes-and-versioning.md).
//
// The format has one definition, scripts/lib/canary.ts. The landers are Python, so they have a small writer of their
// own (scripts/research/canary_note.py); the tests here hold it to that definition: the same bytes as renderNote, no
// problem from parseNote, the same kinds, names the folder accepts. The Python tests of the landers themselves are run
// from here too, so `npm test` covers every writer that was moved.
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { CANARY_KINDS, NOTES_DIR, NOTE_NAME, parseNote, renderNote, type Bump, type CanaryKind } from "./lib/canary";

const ROOT = resolve(__dirname, "..");
const WRITER = join(ROOT, "scripts", "research", "canary_note.py");
const made: string[] = [];
afterAll(() => { for (const d of made) rmSync(d, { recursive: true, force: true }); });

const python = (args: string[], input?: string) => spawnSync("python3", args, { cwd: ROOT, encoding: "utf8", input });

interface Case { entries: [CanaryKind, string][]; bump?: Bump; packet: string; date: string }
const CASES: Case[] = [
  { packet: "islamenc-104-1", date: "2026-12-16", entries: [["Data", "25 pages now cite the islamenc.com card."]] },
  { packet: "claude-persons-12", date: "2026-12-16", entries: [["Added", "  An entry\nthat came\r\nover three lines,\twith a tab.  "]] },
  { packet: "Vast_Miner.Book-7", date: "2026-12-31", entries: [["Changed", "### Added looks like a subhead, and - this like an entry; --- like front matter."]] },
  { packet: "حزمة-٣", date: "2026-02-28", entries: [["Data", "صفحة ⁦(مثال)⁩ gains an Arabic section — with `code`, \"quotes\", 'apostrophes' and 100% of its $ signs."]] },
  { packet: "x".repeat(200), date: "2026-12-16", entries: [["Fixed", "No break space, a line separator, a paragraph separator and an ideographic　space."]] },
  { packet: "many-kinds-1", date: "2026-12-16", bump: "minor", entries: [["Tests", "A test."], ["Added", "First."], ["Rolled back", "A rollback."], ["Added", "Second."], ["Breaking", "A break."]] },
  { packet: "a", date: "2026-12-16", bump: "patch", entries: [["Performance", "x".repeat(5000)]] },
];

describe("the Python writer of release notes (scripts/research/canary_note.py)", () => {
  it("knows the same kinds as scripts/lib/canary.ts, in the same order", () => {
    const r = python([WRITER, "kinds"]);
    expect(r.status, r.stderr).toBe(0);
    expect(JSON.parse(r.stdout)).toEqual([...CANARY_KINDS]);
  });

  it("writes the same bytes as renderNote, and parseNote reads every note with no problem", () => {
    const r = python([WRITER, "render"], JSON.stringify(CASES));
    expect(r.status, r.stderr).toBe(0);
    const out: { text: string; name: string }[] = JSON.parse(r.stdout);
    expect(out).toHaveLength(CASES.length);
    const names = new Set<string>();
    CASES.forEach((c, i) => {
      const { text, name } = out[i];
      expect(text).toBe(renderNote(c.entries.map(([kind, t]) => ({ kind, text: t })), c.bump ?? null));
      // The name the lander gives a packet's note: accepted by the folder, the date in front, never used twice.
      expect(name).toMatch(NOTE_NAME);
      expect(name.startsWith(`${c.date}-`)).toBe(true);
      expect(names.has(name)).toBe(false);
      names.add(name);
      const note = parseNote(name, text);
      expect(note.problems).toEqual([]);
      expect(note.bump).toBe(c.bump ?? null);
      // Every entry comes back as one item under its kind, as one line of text.
      const want = new Map<string, string[]>();
      for (const [kind, t] of c.entries) want.set(kind, [...(want.get(kind) ?? []), t.replace(/\s+/g, " ").trim()]);
      expect(new Map(note.groups.map((g) => [g.kind, g.items]))).toEqual(want);
    });
  });
});

describe("the landers", () => {
  // The Python tests print nothing on success; on a failure the whole report is the message.
  it.each(["test_canary_note.py", "test_land_train.py", "test_pr_land.py"])("%s passes", (file) => {
    const r = python(["-m", "unittest", "discover", "-s", "scripts/research", "-p", file]);
    expect(r.status, r.stdout + r.stderr).toBe(0);
    expect(r.stderr).toMatch(/Ran [1-9]\d* tests? in/);
  });
});

describe("the translation ship scripts", () => {
  it("write the note of a shipment as a file under canary.d/ that the reader accepts", () => {
    // The helper runs `npx tsx scripts/canary.ts new` in the folder it is called from: a scratch folder with the real
    // scripts/ and node_modules/ linked in.
    const dir = mkdtempSync(join(tmpdir(), "canary-ship-"));
    made.push(dir);
    mkdirSync(join(dir, NOTES_DIR));
    symlinkSync(join(ROOT, "scripts"), join(dir, "scripts"));
    symlinkSync(join(ROOT, "node_modules"), join(dir, "node_modules"));
    const entry = "476 prose files are added or updated from Word for Mac translated document wd-es-001: machine translation, checked by script; not read by a human. Spanish now has 13833 prose files and French 7946.";
    const r = spawnSync("sh", ["scripts/local-mt/release_note.sh", "Word for Mac translated document wd-es-001 (é, ñ)", entry], { cwd: dir, encoding: "utf8" });
    expect(r.status, r.stdout + r.stderr).toBe(0);
    const path = r.stdout.trim();
    expect(path).toMatch(/^canary\.d\/\d{4}-\d{2}-\d{2}-local-mt-word-for-mac-translated-document-wd-es-001-\d{6}\.md$/);
    expect(readdirSync(join(dir, NOTES_DIR))).toEqual([path.slice(NOTES_DIR.length + 1)]);
    const note = parseNote(path.slice(NOTES_DIR.length + 1), readFileSync(join(dir, path), "utf8"));
    expect(note.problems).toEqual([]);
    expect(note.groups).toEqual([{ kind: "Data", items: [entry] }]);
    // Without an entry it writes nothing.
    expect(spawnSync("sh", ["scripts/local-mt/release_note.sh", "only a name"], { cwd: dir, encoding: "utf8" }).status).toBe(2);
    expect(readdirSync(join(dir, NOTES_DIR))).toHaveLength(1);
  });

  it("no longer open or stage CANARY.md, and call the helper for their note", () => {
    for (const file of ["ship.sh", "ship_gt.sh"]) {
      const text = readFileSync(join(ROOT, "scripts", "local-mt", file), "utf8");
      const code = text.split("\n").filter((l) => !l.trimStart().startsWith("#")).join("\n");
      expect(code).not.toMatch(/CANARY/);
      expect(code).toMatch(/NOTE=\$\(sh scripts\/local-mt\/release_note\.sh /);
      expect(code).toMatch(/git add -- "\$NOTE"/);
    }
  });
});
