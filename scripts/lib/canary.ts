// Release notes as separate files: `canary.d/` (docs/engineering/15-release-notes-and-versioning.md, "Notes as
// separate files"; proposal docs/delegation/canary-fragments-proposal.md, approved by the founder in chat on
// 16 December 2026).
//
// Every writer used to append to the top block of the one file CANARY.md. With many agents at work at once that
// is one hot spot for all of them: the union merge that keeps both sides (`.gitattributes`) repeats headings and
// entries, and GitHub's own merge check stops on the file until the branch has merged `main` again. A note in a
// file of its own has no second writer, so it never conflicts. One step, the fold, moves the notes into CANARY.md.
//
// This file is the one reader of the format. The command-line tool (scripts/canary.ts), the validator, the
// changelog page (site/src/lib/version.ts) and the tests all use it, so they cannot disagree about a note.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

/** The category subheads of CANARY.md, in the order the release notes print them. */
export const CANARY_KINDS = ["Added", "Changed", "Fixed", "Removed", "Performance", "Tests", "Data", "Breaking", "Rolled back"] as const;
export type CanaryKind = (typeof CANARY_KINDS)[number];

export const BUMPS = ["patch", "minor", "major"] as const;
export type Bump = (typeof BUMPS)[number];

/** The folder of notes, at the root of the repository beside CANARY.md. */
export const NOTES_DIR = "canary.d";
/** The one file in the folder that is not a note. */
export const NOTES_README = "README.md";
/** `<date>-<slug>.md`: the day the note was written, then a lower-case slug that names the change. */
export const NOTE_NAME = /^(\d{4}-\d{2}-\d{2})-([a-z0-9][a-z0-9-]{2,79})\.md$/;

const VERSION_LINE = /^## v(\d+)\.(\d+)\.(\d+) — (\d{4}-\d{2}-\d{2})[^\n]*$/m;
const isKind = (s: string): s is CanaryKind => (CANARY_KINDS as readonly string[]).includes(s);
const isBump = (s: string): s is Bump => (BUMPS as readonly string[]).includes(s);

export interface CanaryNote {
  /** The file name, without the folder. */
  name: string;
  /** The date in the file name. */
  date: string;
  /** The version step the note asks for, or null when its entries join the current release block. */
  bump: Bump | null;
  /** The entries, by kind, in the order of the file. */
  groups: { kind: CanaryKind; items: string[] }[];
  /** What is wrong with the note; empty when it is well formed. */
  problems: string[];
}

function realDate(s: string): boolean {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (!m) return false;
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return d.getUTCFullYear() === +m[1] && d.getUTCMonth() === +m[2] - 1 && d.getUTCDate() === +m[3];
}

/**
 * Read one note. The body is written exactly as the entries would have been written in CANARY.md: a `### Kind`
 * subhead, then one `- ` bullet per change. A bullet may run over several lines; the lines after the first are
 * indented and are joined with a space. An optional front matter block carries `bump: patch | minor | major`.
 * Nothing else may stand in the file, so a note can never smuggle a heading or loose text into the release notes.
 */
export function parseNote(name: string, text: string): CanaryNote {
  const problems: string[] = [];
  const nm = NOTE_NAME.exec(name);
  const date = nm ? nm[1] : "";
  if (!nm) problems.push(`the file name must be <YYYY-MM-DD>-<slug>.md, the slug in lower-case letters, digits and hyphens (3 to 80 characters)`);
  else if (!realDate(date)) problems.push(`the date in the file name, ${date}, is not a real date`);

  const lines = text.replace(/^﻿/, "").replace(/\r\n?/g, "\n").split("\n");
  let i = 0;
  let bump: Bump | null = null;
  while (i < lines.length && lines[i].trim() === "") i++;
  if (lines[i]?.trim() === "---") {
    const close = lines.findIndex((l, j) => j > i && l.trim() === "---");
    if (close === -1) problems.push("the front matter opened with --- is never closed");
    else {
      for (const raw of lines.slice(i + 1, close)) {
        if (raw.trim() === "") continue;
        const m = /^bump:\s*(\S+)\s*$/.exec(raw);
        if (!m) problems.push(`front matter line "${raw.trim()}" is not understood; the only key is bump`);
        else if (!isBump(m[1])) problems.push(`bump must be one of ${BUMPS.join(", ")}, got "${m[1]}"`);
        else bump = m[1];
      }
      i = close + 1;
    }
  }

  const groups: CanaryNote["groups"] = [];
  let group: CanaryNote["groups"][number] | null = null;
  let open = false; // true while the previous line belongs to an entry that may continue
  for (; i < lines.length; i++) {
    const raw = lines[i].replace(/\s+$/, "");
    const at = `line ${i + 1}`;
    if (raw.trim() === "") { open = false; continue; }
    const head = /^### (.+)$/.exec(raw);
    if (head) {
      const title = head[1].trim();
      open = false;
      if (!isKind(title)) { problems.push(`${at}: "### ${title}" is not a kind; use one of ${CANARY_KINDS.join(", ")}`); group = null; continue; }
      group = groups.find((g) => g.kind === title) ?? null;
      if (!group) { group = { kind: title, items: [] }; groups.push(group); }
      continue;
    }
    const item = /^- (.*)$/.exec(raw);
    if (item) {
      const body = item[1].trim();
      if (!group) problems.push(`${at}: an entry stands before any "### Kind" subhead`);
      else if (!body) problems.push(`${at}: the entry is empty`);
      else { group.items.push(body); open = true; }
      continue;
    }
    if (/^\s+\S/.test(raw) && open && group && group.items.length) {
      group.items[group.items.length - 1] += " " + raw.trim();
      continue;
    }
    open = false;
    problems.push(`${at}: "${raw.trim().slice(0, 60)}" is neither a "### Kind" subhead, a "- " entry nor an indented continuation of one`);
  }
  if (!groups.some((g) => g.items.length)) problems.push("the note has no entry");
  return { name, date, bump, groups: groups.filter((g) => g.items.length), problems };
}

/** What `canary.d/` holds: the notes, oldest name first, and any file that has no business there. */
export function readNotes(root: string): { notes: CanaryNote[]; strays: string[] } {
  const dir = join(root, NOTES_DIR);
  if (!existsSync(dir)) return { notes: [], strays: [] };
  const notes: CanaryNote[] = [];
  const strays: string[] = [];
  for (const e of readdirSync(dir, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0))) {
    if (e.name === NOTES_README) continue;
    if (!e.isFile() || !e.name.endsWith(".md")) { strays.push(e.name); continue; }
    notes.push(parseNote(e.name, readFileSync(join(dir, e.name), "utf8")));
  }
  return { notes, strays };
}

/** Every problem of the folder, one line each, ready to print. Empty when the folder is in order. */
export function noteProblems(root: string): string[] {
  const { notes, strays } = readNotes(root);
  const out: string[] = [];
  for (const s of strays) out.push(`${NOTES_DIR}/${s}: only release notes named <YYYY-MM-DD>-<slug>.md and ${NOTES_README} belong in this folder`);
  for (const n of notes) for (const p of n.problems) out.push(`${NOTES_DIR}/${n.name}: ${p}`);
  return out;
}

const rank = (b: Bump | null) => (b ? BUMPS.indexOf(b) : -1);

/** The highest version step any of the notes asks for, or null when none asks for one. */
export function highestBump(notes: CanaryNote[]): Bump | null {
  let top: Bump | null = null;
  for (const n of notes) if (rank(n.bump) > rank(top)) top = n.bump;
  return top;
}

export function bumpVersion(v: [number, number, number], bump: Bump): [number, number, number] {
  if (bump === "major") return [v[0] + 1, 0, 0];
  if (bump === "minor") return [v[0], v[1] + 1, 0];
  return [v[0], v[1], v[2] + 1];
}

interface Section { title: string; lines: string[] }

/** Subheads in the order of the release notes; a subhead that is not a known kind keeps its place after them. */
function ordered(sections: Section[]): Section[] {
  const known = CANARY_KINDS.map((k) => sections.find((s) => s.title === k)).filter((s): s is Section => Boolean(s));
  return [...known, ...sections.filter((s) => !isKind(s.title))];
}

function renderSections(lead: string[], sections: Section[]): string {
  const parts: string[] = [];
  if (lead.length) parts.push(lead.join("\n"));
  for (const s of ordered(sections)) if (s.lines.length) parts.push(`### ${s.title}\n${s.lines.join("\n")}`);
  return parts.join("\n\n");
}

export interface FoldResult {
  /** The new text of CANARY.md. */
  text: string;
  /** The version of the top block after the fold. */
  version: string;
  /** True when the fold opened a new release block. */
  opened: boolean;
  /** Entries the fold wrote. */
  added: number;
  /** Entries left out because the block already had them word for word. */
  skipped: number;
  /** Repeated subheads and repeated entries the fold removed from the block it wrote into. */
  tidied: number;
}

/**
 * Move the notes into CANARY.md. With no version step asked for, the entries join the current top block, each
 * under its subhead; the block is put in order on the way (one subhead per kind, in the order of the release
 * notes, and no entry twice). When a note asks for a version step, a new block opens on top with the highest step
 * asked for and the given date, and every folded entry goes there. Everything outside the block that is written
 * is kept byte for byte: older releases are history and are never rewritten.
 */
export function foldNotes(canary: string, notes: CanaryNote[], today: string): FoldResult {
  const bad = notes.filter((n) => n.problems.length);
  if (bad.length) throw new Error(`cannot fold: ${bad.map((n) => `${NOTES_DIR}/${n.name}: ${n.problems[0]}`).join("; ")}`);
  if (!realDate(today)) throw new Error(`cannot fold: "${today}" is not a date (YYYY-MM-DD)`);
  const m = VERSION_LINE.exec(canary);
  if (!m) throw new Error("cannot fold: CANARY.md has no release block (a line that starts \"## v1.2.3 — 2026-01-31\")");
  const current: [number, number, number] = [+m[1], +m[2], +m[3]];
  const headStart = m.index;
  const headEnd = headStart + m[0].length;

  // The entries to write, by kind, in the order of the notes; the same entry from two notes is written once.
  const incoming = new Map<string, string[]>();
  let skipped = 0;
  for (const n of notes) for (const g of n.groups) for (const item of g.items) {
    const list = incoming.get(g.kind) ?? [];
    if (list.includes(item)) skipped++;
    else list.push(item);
    incoming.set(g.kind, list);
  }
  const count = [...incoming.values()].reduce((a, l) => a + l.length, 0);
  const versionOf = (v: number[]) => v.join(".");
  if (!count) return { text: canary, version: versionOf(current), opened: false, added: 0, skipped, tidied: 0 };

  const bump = highestBump(notes);
  if (bump) {
    const next = bumpVersion(current, bump);
    const sections = [...incoming].map(([title, items]) => ({ title, lines: items.map((s) => `- ${s}`) }));
    const block = `## v${versionOf(next)} — ${today}\n\n${renderSections([], sections)}\n\n`;
    return { text: canary.slice(0, headStart) + block + canary.slice(headStart), version: versionOf(next), opened: true, added: count, skipped, tidied: 0 };
  }

  // The body of the top block runs to the next release heading, or to the end of the file.
  const rest = canary.slice(headEnd);
  const nextHead = /^## v\d+\.\d+\.\d+ /m.exec(rest);
  const bodyEnd = nextHead ? headEnd + nextHead.index : canary.length;
  const body = canary.slice(headEnd, bodyEnd);
  // A `---` rule that closes the block, with the blank lines around it, stays where it is.
  const tailMatch = /(\n[ \t]*)*(\n---[ \t]*)?(\n[ \t]*)*$/.exec(body);
  const tail = tailMatch ? tailMatch[0] : "";
  const core = body.slice(0, body.length - tail.length);

  const lead: string[] = [];
  const sections: Section[] = [];
  let section: Section | null = null;
  let tidied = 0;
  const seen = new Set<string>();
  for (const raw of core.split("\n")) {
    const line = raw.replace(/\s+$/, "");
    if (line.trim() === "") continue;
    const head = /^### (.+)$/.exec(line);
    if (head) {
      const title = head[1].trim();
      const again = sections.find((s) => s.title === title);
      if (again) { section = again; tidied++; }
      else { section = { title, lines: [] }; sections.push(section); }
      continue;
    }
    if (line.startsWith("- ")) {
      if (seen.has(line)) { tidied++; continue; }
      seen.add(line);
    }
    (section ? section.lines : lead).push(line);
  }
  let added = 0;
  for (const [title, items] of incoming) {
    let target = sections.find((s) => s.title === title);
    if (!target) { target = { title, lines: [] }; sections.push(target); }
    for (const item of items) {
      const line = `- ${item}`;
      if (seen.has(line)) { skipped++; continue; }
      seen.add(line);
      target.lines.push(line);
      added++;
    }
  }
  const closing = tail.trim() === "" ? (nextHead ? "\n\n" : "\n") : tail;
  const text = canary.slice(0, headEnd) + "\n\n" + renderSections(lead, sections) + closing + canary.slice(bodyEnd);
  return { text, version: versionOf(current), opened: false, added, skipped, tidied };
}

/**
 * For the changelog page: the release blocks as parsed from CANARY.md, with the entries of the notes that are
 * not folded yet shown in the newest block, each under its subhead. Nothing is written; the page reads both
 * places so that a note is public from the first build after it lands, folded or not.
 */
export function withPendingNotes<B extends { groups: { title: string; items: string[] }[] }>(blocks: B[], notes: CanaryNote[]): B[] {
  if (!blocks.length || !notes.length) return blocks;
  const groups = blocks[0].groups.map((g) => ({ title: g.title, items: [...g.items] }));
  const has = new Set(groups.flatMap((g) => g.items));
  for (const n of notes) for (const g of n.groups) {
    let target = groups.find((x) => x.title === g.kind);
    if (!target) {
      target = { title: g.kind, items: [] };
      // Keep the order of the release notes: before the first known kind that comes later.
      const later = groups.findIndex((x) => isKind(x.title) && CANARY_KINDS.indexOf(x.title) > CANARY_KINDS.indexOf(g.kind));
      if (later === -1) groups.push(target);
      else groups.splice(later, 0, target);
    }
    for (const item of g.items) if (!has.has(item)) { has.add(item); target.items.push(item); }
  }
  return [{ ...blocks[0], groups }, ...blocks.slice(1)];
}

/** A note's text, as the helper tool writes it. */
export function renderNote(entries: { kind: CanaryKind; text: string }[], bump: Bump | null): string {
  const groups: { kind: CanaryKind; items: string[] }[] = [];
  for (const e of entries) {
    const g = groups.find((x) => x.kind === e.kind);
    const text = e.text.replace(/\s+/g, " ").trim();
    if (g) g.items.push(text);
    else groups.push({ kind: e.kind, items: [text] });
  }
  const body = CANARY_KINDS.flatMap((k) => groups.filter((g) => g.kind === k)).map((g) => `### ${g.kind}\n${g.items.map((s) => `- ${s}`).join("\n")}`).join("\n\n");
  return (bump ? `---\nbump: ${bump}\n---\n` : "") + body + "\n";
}

/** A slug for a note's file name from free words: lower case, hyphens, at most 60 characters. */
export function noteSlug(words: string): string {
  const s = words.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60).replace(/-+$/, "");
  return s.length >= 3 ? s : `note-${s}`.replace(/-+$/, "").padEnd(6, "x");
}
