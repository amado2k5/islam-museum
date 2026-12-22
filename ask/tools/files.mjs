// How an index is written and how a release takes it. The two go together: a release holds the index's files under a
// second name and not as copies, so a file of the index is never written over, only replaced by a new one.
import { cpSync, linkSync, mkdirSync, readdirSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";

/** Puts a new file in the place of the old one. Whoever holds the old one under another name keeps it as it was. */
export function putFile(to, data) { writeFileSync(`${to}.new`, data); renameSync(`${to}.new`, to); }
/** The same files in another folder, under a second name where the disk allows it. */
export function share(from, to) {
  mkdirSync(to, { recursive: true });
  for (const e of readdirSync(from, { withFileTypes: true })) { const a = join(from, e.name), b = join(to, e.name); if (e.isDirectory()) share(a, b); else try { linkSync(a, b); } catch { cpSync(a, b); } }
}
