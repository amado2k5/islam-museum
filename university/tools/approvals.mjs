#!/usr/bin/env node
// The approval registry from the command line (docs/authoring/review.md).
//   node tools/approvals.mjs hash ISL101/01-01   print the hashes a record for that unit must carry
//   node tools/approvals.mjs check               list every record and whether it approves its unit as it stands
import fs from "node:fs";
import path from "node:path";
import { UNI, parseLesson } from "./lib/lesson.mjs";
import { approvalProblems, fileHash, lessonSources, loadApprovals, sourcesHash } from "./lib/approvals.mjs";

const [cmd, unit] = process.argv.slice(2);
const filesOf = (u) => {
  const [code, id] = u.split("/");
  const spec = path.join(UNI, "curriculum", "courses", code, "course.yaml");
  if (!id) return { contentFile: spec, sourceFiles: [] };
  const f = path.join(UNI, "curriculum", "courses", code, "lessons", `${id}.en.md`);
  if (!fs.existsSync(f)) throw new Error(`no lesson ${u}`);
  return { contentFile: f, sourceFiles: lessonSources(spec, parseLesson(fs.readFileSync(f, "utf8"))) };
};

if (cmd === "hash" && unit) {
  const x = filesOf(unit);
  console.log(`unit: ${unit}\ncontent_sha256: ${fileHash(x.contentFile)}\nsources_sha256: ${sourcesHash(x.sourceFiles)}`);
} else if (cmd === "check") {
  const { records, errors } = loadApprovals();
  for (const e of errors) console.log(`ERR  ${e}`);
  for (const [u, r] of records) { const p = approvalProblems(r, filesOf(u)); console.log(p.length ? `no   ${u}: ${p.join("; ")}` : `ok   ${u}`); }
  console.log(`${records.size} records, ${errors.length} registry errors`);
  process.exit(errors.length ? 1 : 0);
} else {
  console.log("usage: node tools/approvals.mjs hash <CODE>[/<lesson>] | check");
  process.exit(1);
}
