#!/usr/bin/env node
// The approval registry from the command line (docs/authoring/review.md).
//
//   node tools/approvals.mjs template <unit>            print a record for the unit as it stands (hashes filled in)
//   node tools/approvals.mjs keygen <private-key-file>  a reviewer makes a key pair: the private key goes to the file
//                                                       (keep it yourself, never in the repository); the public key is
//                                                       printed for the founder to enrol in the trust root
//   node tools/approvals.mjs sign <record> --reviewer <id> --role <role> --date <YYYY-MM-DD> --key <private-key-file>
//                                                       a reviewer adds their signature to a record
//   node tools/approvals.mjs check [--approvals <dir>] [--trust <file>]
//                                                       every record, and whether it approves its unit as it stands;
//                                                       ends with EMPTY (exit 0), READY (exit 0) or INVALID (exit 1)
//
// <unit> is CODE (a course specification), CODE/NN-NN (a lesson) or lab/<id>.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { parse, stringify } from "yaml";
import { UNI, parseLesson } from "./lib/lesson.mjs";
import { APPROVALS, isDay, approvalProblems, envelope, fileHash, lessonSources, loadApprovals, loadTrust, sourcesHash } from "./lib/approvals.mjs";

const argv = process.argv.slice(2);
const opt = (n, d) => { const i = argv.indexOf("--" + n); return i >= 0 ? argv[i + 1] : d; };
const [cmd, arg1] = argv;
const dir = path.resolve(opt("approvals", APPROVALS));
const trustFile = opt("trust", process.env.OIE_TRUST_ROOT || path.join(dir, "trust.yaml"));

/** The files a unit is judged on: its own text, and the sources it rests on. */
function filesOf(u) {
  if (u.startsWith("lab/")) return { kind: "lab", contentFile: path.join(UNI, "src", "client", "labs", u.slice(4) + ".ts"), sourceFiles: [path.join(UNI, "curriculum", "labs.yaml")] };
  const [code, id] = u.split("/");
  const spec = path.join(UNI, "curriculum", "courses", code, "course.yaml");
  if (!id) return { kind: "course", contentFile: spec, sourceFiles: [] };
  const f = path.join(UNI, "curriculum", "courses", code, "lessons", `${id}.en.md`);
  if (!fs.existsSync(f)) throw new Error(`no lesson ${u}`);
  return { kind: "lesson", contentFile: f, sourceFiles: lessonSources(spec, parseLesson(fs.readFileSync(f, "utf8"))) };
}

if (cmd === "template" && arg1) {
  const x = filesOf(arg1);
  const { trust } = loadTrust(trustFile);
  process.stdout.write(stringify({ unit: arg1, kind: x.kind, locale: "en", revision: 1, decision: "pending", rights: "pending", content_sha256: fileHash(x.contentFile), sources_sha256: sourcesHash(x.sourceFiles), policy: trust.policy ?? 1, signatures: [], notes: "" }));
  console.error("decision and rights start as pending: the reviewers set them before anyone signs, and every signature covers them.");
} else if (cmd === "keygen" && arg1) {
  if (fs.existsSync(arg1)) { console.error(`${arg1} exists; refusing to overwrite a key`); process.exit(1); }
  if (path.resolve(arg1).startsWith(path.resolve(UNI, ".."))) console.error("warning: the private key is inside the repository folder; move it somewhere only you can read");
  const { publicKey, privateKey } = crypto.generateKeyPairSync("ed25519");
  fs.writeFileSync(arg1, privateKey.export({ type: "pkcs8", format: "pem" }), { mode: 0o600, flag: "wx" });
  console.log(`private key written to ${arg1}. Public key, for the trust root:\n${publicKey.export({ type: "spki", format: "der" }).toString("base64")}`);
} else if (cmd === "sign" && arg1) {
  const rec = parse(fs.readFileSync(arg1, "utf8"));
  const sig = { reviewer: opt("reviewer"), role: opt("role"), date: opt("date") };
  if (!sig.reviewer || !sig.role || !isDay(String(sig.date)) || !opt("key")) { console.error("sign needs --reviewer, --role, --date YYYY-MM-DD and --key"); process.exit(1); }
  const key = crypto.createPrivateKey(fs.readFileSync(opt("key")));
  console.log(`about to sign ${rec.unit} (${rec.kind}, ${rec.locale}, revision ${rec.revision}): decision ${rec.decision}, rights ${rec.rights}
  content ${rec.content_sha256}
  sources ${rec.sources_sha256}`);
  try { const x = filesOf(rec.unit); if (fileHash(x.contentFile) !== rec.content_sha256 || sourcesHash(x.sourceFiles) !== rec.sources_sha256) { console.error("refusing to sign: the record's hashes do not match the files as they stand; run template again and re-read the unit"); process.exit(1); } } catch (e) { console.error("refusing to sign: " + e.message); process.exit(1); }
  sig.signature = crypto.sign(null, Buffer.from(envelope(rec, sig)), key).toString("base64");
  rec.signatures = [...(rec.signatures || []).filter((s) => !(s.reviewer === sig.reviewer && s.role === sig.role)), sig];
  fs.writeFileSync(arg1, stringify(rec));
  console.log(`signed ${rec.unit} as ${sig.reviewer} (${sig.role})`);
} else if (cmd === "check") {
  const { records, errors } = loadApprovals(dir);
  const { trust, errors: te } = loadTrust(trustFile);
  for (const e of [...te, ...errors]) console.log(`ERR  ${e}`);
  console.log(`trust root: ${fs.existsSync(trustFile) ? trustFile : "none"}; ${trust.reviewers.size} enrolled reviewers`);
  let invalid = 0;
  for (const [u, r] of records) { let p; try { const x = filesOf(u); p = approvalProblems(r, { ...x, unit: u, trust }); } catch (e) { p = [String(e.message)]; } if (p.length) invalid++; console.log(p.length ? `no   ${u}: ${p.join("; ")}` : `ok   ${u}`); }
  console.log(`${records.size} records, ${invalid} that do not approve their unit, ${errors.length + te.length} registry errors`);
  // One overall state. EMPTY and READY exit 0, INVALID exits 1. Neither EMPTY nor READY means a release may be made:
  // a release also needs a trust root outside the repository and its pinned SHA-256 (docs/authoring/review.md).
  if (errors.length + te.length || invalid) { console.log("INVALID: the registry or the trust root has problems, listed above"); process.exit(1); }
  if (!records.size) { console.log("EMPTY: nothing is approved"); process.exit(0); }
  console.log(`READY: all ${records.size} records approve their units as they stand (this is not by itself a release)`);
  process.exit(0);
} else {
  console.log("usage: node tools/approvals.mjs template <unit> | keygen <file> | sign <record> --reviewer --role --date --key | check");
  process.exit(1);
}
