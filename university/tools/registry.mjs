#!/usr/bin/env node
// The evidence registry (fifth independent review, section B3). Reads only; never changes a packet or a source.
//   node tools/registry.mjs check [packet.yaml ...]      schema and graph (all packets in registry/packets/ by default);
//                                                         prints the eligibility of each. Exit 1 if any is invalid.
//   node tools/registry.mjs eligibility <packet.yaml>     exit 0 only if release-eligible, 3 if valid but not eligible
//   node tools/registry.mjs digest <packet.yaml> <id>     the content and dependency digests a reviewer signs
// Options: --objects <dir> (the byte store, default registry/objects), --trust <file> (default approvals/trust.yaml
// or $OIE_TRUST_ROOT), --json.
import fs from "node:fs";
import path from "node:path";
import { OBJECTS, PACKETS, checkPacket, courseOutcomesFrom, dependencyDigest, evaluateFile, parsePacket, recordDigest } from "./lib/registry.mjs";

const args = process.argv.slice(2);
const opt = (name) => { const i = args.indexOf(name); if (i < 0) return undefined; const v = args[i + 1]; args.splice(i, 2); return v; };
const flag = (name) => { const i = args.indexOf(name); if (i < 0) return false; args.splice(i, 1); return true; };
const objectsDir = path.resolve(opt("--objects") ?? OBJECTS);
const trustFile = opt("--trust");
const json = flag("--json");
const [cmd, ...rest] = args;
const run = (f) => evaluateFile(f, { objectsDir, ...(trustFile ? { trustFile } : {}) });

function report(f, r) {
  console.log(`${path.relative(process.cwd(), f)}`);
  if (!r.ok) { console.log("  INVALID"); for (const e of r.errors) console.log(`    - ${e}`); return; }
  console.log(`  valid (schema and graph)`);
  console.log(`  technical closure: ${r.technical.closed ? "closed" : "open"}`);
  for (const b of r.technical.blockers) console.log(`    - ${b}`);
  console.log(`  human approval: ${r.human.approved ? "approved" : "not approved"}`);
  for (const b of r.human.blockers) console.log(`    - ${b}`);
  for (const fl of r.flags) console.log(`  flag: ${fl}`);
  console.log(`  release-eligible: ${r.eligible ? "yes" : "no"}`);
}

if (cmd === "check") {
  const files = rest.length ? rest : fs.existsSync(PACKETS) ? fs.readdirSync(PACKETS).filter((f) => f.endsWith(".yaml")).sort().map((f) => path.join(PACKETS, f)) : [];
  if (!files.length) { console.log("No packets."); process.exit(1); }
  let bad = 0;
  const out = [];
  for (const f of files) { const r = run(f); if (!r.ok) bad++; json ? out.push({ file: f, ...r }) : report(f, r); }
  if (json) console.log(JSON.stringify(out, null, 2));
  process.exit(bad ? 1 : 0);
} else if (cmd === "eligibility" && rest[0]) {
  const r = run(rest[0]);
  json ? console.log(JSON.stringify(r, null, 2)) : report(rest[0], r);
  process.exit(!r.ok ? 1 : r.eligible ? 0 : 3);
} else if (cmd === "digest" && rest[0] && rest[1]) {
  const { packet, errors } = parsePacket(fs.readFileSync(rest[0]));
  const c = errors.length ? { ok: false, errors } : checkPacket(packet, { courseOutcomes: courseOutcomesFrom() });
  if (!c.ok) { for (const e of c.errors) console.log(`- ${e}`); process.exit(1); }
  const hit = c.graph.byId.get(rest[1]);
  if (!hit) { console.log(`No record ${rest[1]}.`); process.exit(1); }
  console.log(JSON.stringify({ subject: { type: hit.type, id: rest[1] }, content_sha256: recordDigest(hit.rec), dependency_sha256: dependencyDigest(c.graph, rest[1]) }, null, 2));
} else {
  console.log("Usage: registry.mjs check [packet ...] | eligibility <packet> | digest <packet> <id>  [--objects dir] [--trust file] [--json]");
  process.exit(1);
}
