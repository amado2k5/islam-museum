#!/usr/bin/env node
// Prints what a reviewer needs in order to approve a record: its id, its exact hash, and which
// approvals the policy still requires. It writes nothing. An approval is added by the reviewer,
// by hand, to reviews/approvals.yaml (see docs/reviews/how-to-approve.md).
//   node tools/review-hashes.mjs               everything, with what is still missing
//   node tools/review-hashes.mjs is-g06.u1.l1  one record
//   node tools/review-hashes.mjs --json        machine-readable
import { loadSite } from "../src/lib/load.mjs";
import { checkRelease } from "../src/lib/release.mjs";

const args = process.argv.slice(2);
const only = args.find((a) => !a.startsWith("--"));
const site = loadSite();
const gate = checkRelease(site);
const roles = site.policy?.roles ?? [];
const approvals = site.approvals?.approvals ?? [];
const has = (role, target, hash) => approvals.some((a) => a.role === role && a.target === target && a.hash === hash);

const rows = gate.records.filter((r) => !only || r.id === only).map((r) => {
  const needed = roles.filter((role) => role.scope !== "release" && (role.kinds ?? []).includes(r.kind)).map((role) => role.id);
  return { id: r.id, kind: r.kind, title: r.title, hash: r.hash, needs: needed, missing: needed.filter((role) => !has(role, r.id, r.hash)) };
});
const edition = { digest: gate.digest, needs: roles.filter((r) => r.scope === "release").map((r) => r.id) };
edition.missing = edition.needs.filter((role) => !has(role, "release", gate.digest));

if (args.includes("--json")) {
  console.log(JSON.stringify({ edition, records: rows }, null, 1));
} else {
  if (only && !rows.length) { console.error(`No record with id "${only}".`); process.exit(1); }
  for (const r of rows) {
    console.log(`${r.id}  (${r.kind})  ${r.title}`);
    console.log(`  hash: ${r.hash}`);
    if (r.needs.length) console.log(`  approvals: ${r.needs.map((role) => `${role} ${r.missing.includes(role) ? "MISSING" : "ok"}`).join(", ")}`);
  }
  if (!only) {
    console.log(`\nEdition digest (target "release"): ${edition.digest}`);
    console.log(`  approvals: ${edition.needs.map((role) => `${role} ${edition.missing.includes(role) ? "MISSING" : "ok"}`).join(", ")}`);
    console.log(`\n${gate.ok ? "Every condition for a release is met." : `${gate.missing.length} condition(s) still stand between this edition and a release.`} Route: ${gate.basis === "ai-review" ? "AI review (decision D20): the approvals above are not required" : "approvals by named people (decision D10)"}. Approvals or conditions no person has settled: ${gate.unreviewed.length}.`);
  }
}
