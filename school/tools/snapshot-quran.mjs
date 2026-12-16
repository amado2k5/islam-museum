#!/usr/bin/env node
// Copies the Qur'an verses the course cites from the museum's frozen records into
// sources/quran.snapshot.json. The text is copied, never typed, and each verse carries the
// SHA-256 of its text and the git blob id of the record it came from.
//
//   node tools/snapshot-quran.mjs            write the snapshot from the records at HEAD
//   node tools/snapshot-quran.mjs --verify   compare the snapshot with the records at HEAD; change nothing
//   add --rev <commit>                       read the records at another commit
//
// The records are read from git objects (`git show <rev>:data/passage/quran-S-A.yaml`), so a
// sparse checkout without `data/` works. This is an editorial tool: the build never runs it and
// never reads the museum's data; it reads only the snapshot.
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import YAML from "yaml";
import { REPO, SCHOOL, expandVerses, readYaml, readText, sha256, writeFile, exists } from "../src/lib/util.mjs";
import { compareSnapshot } from "../src/lib/snapshot-check.mjs";

const argv = process.argv.slice(2);
const verify = argv.includes("--verify");
const rev = argv.includes("--rev") ? argv[argv.indexOf("--rev") + 1] : "HEAD";
const git = (...args) => execFileSync("git", ["-C", REPO, ...args], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
const OUT = join(SCHOOL, "sources", "quran.snapshot.json");
const NOTICE_PATH = "data/work/quran-source/tanzil-uthmani-v1.1.txt";

function record(ref) {
  const [sura, aya] = ref.split(":");
  const path = `data/passage/quran-${sura}-${aya}.yaml`;
  const blob = git("rev-parse", `${rev}:${path}`).trim();
  const rec = YAML.parse(git("cat-file", "blob", blob));
  if (rec.ref !== ref || typeof rec.text !== "string" || !rec.text) throw new Error(`${path}: unexpected record shape`);
  const en = rec.translations?.en;
  if (!en?.text || en.translator !== "Marmaduke Pickthall" || en.license !== "PD") throw new Error(`${path}: the English translation is not the public-domain Pickthall text this project is cleared to show`);
  const name = /\(sura ([^,]+), verse/.exec(rec.summary?.en ?? "")?.[1];
  if (!name) throw new Error(`${path}: no sura name in the record summary`);
  return { sura: Number(sura), aya: Number(aya), sura_name: name, text: rec.text, text_sha256: sha256(rec.text), en: en.text, record_blob: blob };
}

/** The licence block Tanzil asks to be kept with the text: the comment lines of the source file. */
function notice() {
  const lines = git("show", `${rev}:${NOTICE_PATH}`).split("\n").filter((l) => l.startsWith("#"));
  if (!lines.some((l) => /tanzil\.net/i.test(l))) throw new Error(`${NOTICE_PATH}: licence notice not found`);
  return lines.map((l) => l.replace(/^#\s?/, "")).join("\n").trim();
}

const refs = readYaml(join(SCHOOL, "sources", "quran.refs.yaml")).passages.flatMap(expandVerses);
// The last commit that changed any record the snapshot copies, or the notice. The records are frozen,
// so this does not move when the rest of the repository does, and --verify stays true at any later commit.
const lastChange = () => git("log", "-1", "--format=%H", rev, "--", NOTICE_PATH, ...refs.map((r) => `data/passage/quran-${r.replace(":", "-")}.yaml`)).trim();
// A shallow checkout holds one commit, so `git log` above names that commit whatever really changed the
// records last. GitHub's workflows check out that way. There the commit is not worked out, a snapshot is
// never written, and --verify compares everything else (src/lib/snapshot-check.mjs).
const shallow = git("rev-parse", "--is-shallow-repository").trim() === "true";
const verses = Object.fromEntries(refs.map((r) => [r, record(r)]));
const snapshot = {
  format: "im.school.quran-snapshot/1",
  source: {
    repository: "amado2k5/islam-museum",
    records: "data/passage/quran-<sura>-<aya>.yaml",
    commit: lastChange(),
    text: "Tanzil Project, Uthmani text v1.1, unchanged",
    link: "https://tanzil.net",
    notice_file: NOTICE_PATH,
    notice: notice(),
  },
  translation: { language: "en", translator: "Marmaduke Pickthall", work: "The Meaning of the Glorious Koran", year: 1930, license: "Public domain" },
  verses,
};
const text = JSON.stringify(snapshot, null, 1) + "\n";

if (verify) {
  if (!exists(OUT)) { console.error("No snapshot to verify."); process.exit(1); }
  const res = compareSnapshot(readText(OUT), text, { shallow });
  if (!res.ok) { console.error(`The snapshot does not match the records at ${rev}: ${res.why}. Run the tool without --verify, in a full checkout, and review the change.`); process.exit(1); }
  console.log(`Snapshot verified: ${refs.length} verses match the records at ${git("rev-parse", "--short", rev).trim()}.`);
  if (!res.commitChecked) console.log("This checkout is shallow, so the commit the snapshot names could not be compared with the history. Every verse, its hash and the blob id of its record were compared.");
} else if (shallow) {
  console.error("This checkout is shallow: the commit that last changed the records cannot be worked out here, so no snapshot is written. Run the tool in a full checkout.");
  process.exit(1);
} else {
  writeFile(OUT, text);
  console.log(`Wrote ${refs.length} verses to sources/quran.snapshot.json from the records at ${git("rev-parse", "--short", rev).trim()}.`);
}
