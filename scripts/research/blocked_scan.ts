// Scan texts for blocked organisations with the validator's own patterns (scripts/lib/extremism.ts), for Python tools
// (vast_orders_extract.py, scripts/local-mt/blocked.py). Reads a JSON object {key: text} on stdin and prints a JSON object
// {key: ["label: matched text", ...]} with only the keys that have a hit. Writes nothing.
// With --exceptions, a key that is a record id ("class/slug") on the founder-approved exceptions list
// (docs/delegation/extremism-firewall-exceptions.md) is skipped, exactly as scripts/check-extremism.ts skips it (run from the repository root).
//   echo '{"a":"some text"}' | npx tsx scripts/research/blocked_scan.ts
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { findBlocked, parseExceptions } from "../lib/extremism";

const skip = process.argv.includes("--exceptions")
  ? parseExceptions(readFileSync(join(process.cwd(), "docs/delegation/extremism-firewall-exceptions.md"), "utf8"))
  : new Set<string>();
const input = JSON.parse(readFileSync(0, "utf8")) as Record<string, string>;
const out: Record<string, string[]> = {};
for (const [k, text] of Object.entries(input)) {
  if (skip.has(k)) continue;
  const hits = findBlocked(String(text ?? ""));
  if (hits.length) out[k] = hits.map((h) => `${h.label}: ${h.text}`);
}
process.stdout.write(JSON.stringify(out));
