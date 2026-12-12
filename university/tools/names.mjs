// Names of years, strands, specializations, domains, labs and courses in the other interface languages.
//
//   node tools/names.mjs check            what each language has, and anything wrong
//   node tools/names.mjs source [file]    the English (and Arabic where it exists) of every name, as JSON, for a translator
//   node tools/names.mjs missing <lang>   the keys a language still lacks
//
// The texts themselves are in curriculum/names/<lang>.yaml (see tools/lib/names.mjs).
import fs from "node:fs";
import { loadCurriculum } from "./lib/curriculum.mjs";
import { nameEntries, checkNames, NAME_LANGS } from "./lib/names.mjs";

const [cmd = "check", arg] = process.argv.slice(2);
const cur = loadCurriculum({ withLessons: false });
const entries = nameEntries(cur);

if (cmd === "source") {
  // Arabic is given only where the curriculum file itself carries it, so a translator can tell the two apart.
  const own = cur.names.ar || {};
  const out = Object.fromEntries(entries.map(([k, o]) => [k, o.ar && !own[k] ? { en: o.en, ar: o.ar } : { en: o.en }]));
  const json = JSON.stringify(out, null, 1);
  if (arg) { fs.writeFileSync(arg, json); console.log(`${entries.length} names written to ${arg}`); } else console.log(json);
} else if (cmd === "missing") {
  if (!NAME_LANGS.includes(arg)) { console.error(`give one of: ${NAME_LANGS.join(" ")}`); process.exit(2); }
  const miss = entries.filter(([, o]) => !o[arg]).map(([k]) => k);
  console.log(miss.length ? miss.join("\n") : `nothing is missing in ${arg}`);
} else {
  const r = checkNames(cur, cur.names);
  for (const b of cur.namesBroken) console.log(`error: ${b}`);
  for (const e of r.errors) console.log(`error: ${e}`);
  console.log(`${r.total} names. ` + NAME_LANGS.map((l) => `${l}: ${r.counts[l].have}`).join(", "));
  if (r.errors.length || cur.namesBroken.length) process.exit(1);
}
