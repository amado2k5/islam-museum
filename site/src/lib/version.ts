// The museum's product version, read at build time from the top release block of
// CANARY.md (repo root) — the single source of truth for the version shown in the
// footer and on the changelog page. See docs/engineering/15-release-notes-and-versioning.md.
import { readFileSync } from "node:fs";
import { repoPath, REPO_ROOT } from "./paths";
import { NOTES_DIR, readNotes, withPendingNotes, type CanaryNote } from "../../../scripts/lib/canary";

export interface SiteVersion {
  version: string;
  date: string;
  /** The raw CANARY.md text, for the changelog page to render. */
  canary: string;
  /** The release notes in `canary.d/` that are not folded into CANARY.md yet (scripts/lib/canary.ts). */
  pending: CanaryNote[];
}

let cached: SiteVersion | null = null;

export function siteVersion(): SiteVersion {
  if (cached) return cached;
  let canary = "";
  try {
    canary = readFileSync(repoPath("CANARY.md"), "utf8");
  } catch {
    canary = "";
  }
  const m = canary.match(/^## v(\d+\.\d+\.\d+) — (\d{4}-\d{2}-\d{2})/m);
  // A note that cannot be read stops the build here, as it stops `npm run validate`: it is never dropped silently.
  const { notes, strays } = readNotes(REPO_ROOT);
  const bad = [...strays.map((f) => `${NOTES_DIR}/${f}: not a release note`), ...notes.flatMap((n) => n.problems.map((p) => `${NOTES_DIR}/${n.name}: ${p}`))];
  if (bad.length) throw new Error(`Release notes in ${NOTES_DIR}/ cannot be read:\n  ${bad.join("\n  ")}`);
  cached = { version: m ? m[1] : "", date: m ? m[2] : "", canary, pending: notes };
  return cached;
}

/** The release blocks the changelog page shows: CANARY.md, with the notes not folded yet in the newest block. */
export function changelogBlocks(v: SiteVersion = siteVersion()): CanaryBlock[] {
  return withPendingNotes(canaryBlocks(v.canary), v.pending);
}

export interface CanaryBlock {
  version: string;
  date: string;
  groups: { title: string; items: string[] }[];
}

/** Parse CANARY.md into release blocks (newest first), skipping the file's preamble. */
export function canaryBlocks(md: string): CanaryBlock[] {
  const blocks: CanaryBlock[] = [];
  let block: CanaryBlock | null = null;
  let group: { title: string; items: string[] } | null = null;
  for (const raw of md.split("\n")) {
    const line = raw.trimEnd();
    const vm = line.match(/^## v(\d+\.\d+\.\d+) — (\d{4}-\d{2}-\d{2})/);
    if (vm) {
      block = { version: vm[1], date: vm[2], groups: [] };
      blocks.push(block);
      group = null;
      continue;
    }
    if (!block) continue;
    const gm = line.match(/^### (.+)$/);
    if (gm) {
      group = { title: gm[1].trim(), items: [] };
      block.groups.push(group);
      continue;
    }
    const im = line.match(/^- (.+)$/);
    if (im) {
      if (!group) {
        group = { title: "", items: [] };
        block.groups.push(group);
      }
      group.items.push(im[1].trim());
    }
  }
  return blocks;
}
