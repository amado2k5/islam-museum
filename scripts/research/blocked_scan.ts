// Scan texts for blocked organisations with the validator's own patterns (scripts/lib/extremism.ts), for Python tools
// of the prose-gaps lane (vast_orders_extract.py). Reads a JSON object {key: text} on stdin and prints a JSON object
// {key: ["label: matched text", ...]} with only the keys that have a hit. Writes nothing.
//   echo '{"a":"some text"}' | npx tsx scripts/research/blocked_scan.ts
import { readFileSync } from "node:fs";
import { findBlocked } from "../lib/extremism";

const input = JSON.parse(readFileSync(0, "utf8")) as Record<string, string>;
const out: Record<string, string[]> = {};
for (const [k, text] of Object.entries(input)) {
  const hits = findBlocked(String(text ?? ""));
  if (hits.length) out[k] = hits.map((h) => `${h.label}: ${h.text}`);
}
process.stdout.write(JSON.stringify(out));
