// Release notes as separate files: the command-line tool (docs/engineering/15-release-notes-and-versioning.md).
//
//   npm run canary:new -- --slug school-hadith-8 --kind Added "What changed and why it matters."
//                         [--kind Tests "A second entry of another kind."] [--bump minor] [--date 2026-12-16]
//       writes canary.d/<date>-<slug>.md and refuses to overwrite a note that exists
//   npm run canary:check
//       every note in canary.d/ is well formed (part of `npm run validate`)
//   npm run canary:fold -- [--date 2026-12-16] [--dry-run]
//       moves the notes into CANARY.md and deletes the folded files; one writer at a time, in a pull request
//   tsx scripts/canary.ts pr-check --base <ref> [--head <ref>]
//       a pull request carries its release note: it adds a note, or it changes CANARY.md
//
// The format and the fold live in scripts/lib/canary.ts; this file only reads arguments and files.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { BUMPS, CANARY_KINDS, NOTES_DIR, NOTES_README, NOTE_NAME, foldNotes, noteProblems, noteSlug, parseNote, readNotes, renderNote, type Bump, type CanaryKind } from "./lib/canary";

const ROOT = process.cwd();
const fail = (msg: string): never => { console.error(msg); process.exit(1); };
const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
const isKind = (s: string): s is CanaryKind => (CANARY_KINDS as readonly string[]).includes(s);
const isBump = (s: string): s is Bump => (BUMPS as readonly string[]).includes(s);

function cmdNew(args: string[]): void {
  let slug = "";
  let date = today();
  let bump: Bump | null = null;
  let kind: CanaryKind | null = null;
  const entries: { kind: CanaryKind; text: string }[] = [];
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    const value = () => args[++i] ?? fail(`${a} needs a value`);
    if (a === "--slug") slug = value();
    else if (a === "--date") date = value();
    else if (a === "--bump") { const b = value(); bump = isBump(b) ? b : fail(`--bump must be one of ${BUMPS.join(", ")}`); }
    else if (a === "--kind") { const k = value(); kind = isKind(k) ? k : fail(`--kind must be one of ${CANARY_KINDS.join(", ")}`); }
    else if (a.startsWith("--")) fail(`unknown option ${a}`);
    else if (!kind) fail("give --kind before the text of an entry");
    else entries.push({ kind, text: a });
  }
  if (!entries.length) fail("give at least one entry: --kind Added \"What changed and why it matters.\"");
  if (!slug) slug = noteSlug(entries[0].text.split(/\s+/).slice(0, 6).join(" "));
  const name = `${date}-${slug}.md`;
  const text = renderNote(entries, bump);
  const note = parseNote(name, text);
  if (note.problems.length) fail(`not written: ${note.problems.join("; ")}`);
  const dir = join(ROOT, NOTES_DIR);
  mkdirSync(dir, { recursive: true });
  if (existsSync(join(dir, name))) fail(`${NOTES_DIR}/${name} exists already; choose another --slug (a note is never overwritten)`);
  writeFileSync(join(dir, name), text);
  console.log(`${NOTES_DIR}/${name}`);
}

function cmdCheck(): void {
  const problems = noteProblems(ROOT);
  if (problems.length) fail(`Release notes (${NOTES_DIR}/): ${problems.length} problem(s)\n` + problems.map((p) => `  ${p}`).join("\n"));
  console.log(`Release notes (${NOTES_DIR}/): ${readNotes(ROOT).notes.length} note(s) waiting to be folded, no problems.`);
}

function cmdFold(args: string[]): void {
  let date = today();
  let dry = false;
  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--date") date = args[++i] ?? fail("--date needs a value");
    else if (args[i] === "--dry-run") dry = true;
    else fail(`unknown option ${args[i]}`);
  }
  const problems = noteProblems(ROOT);
  if (problems.length) fail(`Not folded: ${problems.length} problem(s)\n` + problems.map((p) => `  ${p}`).join("\n"));
  const { notes } = readNotes(ROOT);
  if (!notes.length) { console.log("Nothing to fold: canary.d/ holds no note."); return; }
  const file = join(ROOT, "CANARY.md");
  const result = foldNotes(readFileSync(file, "utf8"), notes, date);
  const where = result.opened ? `a new block, v${result.version} — ${date}` : `the current block, v${result.version}`;
  console.log(`${dry ? "Would fold" : "Folded"} ${result.added} entr${result.added === 1 ? "y" : "ies"} from ${notes.length} note(s) into ${where}.`);
  if (result.skipped) console.log(`  ${result.skipped} left out: the block already had them word for word.`);
  if (result.tidied) console.log(`  ${result.tidied} repeated subhead(s) or entr(ies) of the block put in order on the way.`);
  if (dry) return;
  writeFileSync(file, result.text);
  for (const n of notes) unlinkSync(join(ROOT, NOTES_DIR, n.name));
  console.log(`  Removed ${notes.length} folded file(s) from ${NOTES_DIR}/. Commit CANARY.md and the removals together.`);
}

function cmdPrCheck(args: string[]): void {
  let base = "";
  let head = "HEAD";
  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--base") base = args[++i] ?? fail("--base needs a value");
    else if (args[i] === "--head") head = args[++i] ?? fail("--head needs a value");
    else fail(`unknown option ${args[i]}`);
  }
  if (!base) fail("give --base <ref>, the commit the change starts from");
  const out = execFileSync("git", ["diff", "--name-status", "--no-renames", base, head, "--", "CANARY.md", NOTES_DIR], { cwd: ROOT, encoding: "utf8" });
  const rows = out.split("\n").filter(Boolean).map((l) => l.split("\t"));
  const note = rows.find(([status, path]) => status === "A" && path.startsWith(`${NOTES_DIR}/`) && path !== `${NOTES_DIR}/${NOTES_README}` && NOTE_NAME.test(path.slice(NOTES_DIR.length + 1)));
  const direct = rows.find(([status, path]) => status !== "D" && path === "CANARY.md");
  if (note) console.log(`Release note found: ${note[1]}`);
  else if (direct) console.log("Release note found: CANARY.md is changed directly (the older way, still accepted).");
  else fail(`This change carries no release note. Add one file under ${NOTES_DIR}/ (npm run canary:new -- --slug <slug> --kind <Kind> "<text>"); see ${NOTES_DIR}/${NOTES_README}.`);
}

const [command, ...rest] = process.argv.slice(2);
if (command === "new") cmdNew(rest);
else if (command === "check") cmdCheck();
else if (command === "fold") cmdFold(rest);
else if (command === "pr-check") cmdPrCheck(rest);
else fail("usage: tsx scripts/canary.ts new | check | fold | pr-check   (see the head of scripts/canary.ts)");
