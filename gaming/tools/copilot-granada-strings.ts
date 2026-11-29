// Reusable string checks for Granada translations.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

export type StringFault = { lang: string; key: string; check: string; value: string };

export function auditGranadaStrings(dir: string): StringFault[] {
  const faults: StringFault[] = [];
  for (const file of readdirSync(dir).filter((f) => f.endsWith(".json")).sort()) {
    const lang = file.replace(/\.json$/, "");
    const data = JSON.parse(readFileSync(resolve(dir, file), "utf8")) as Record<string, unknown>;
    for (const [key, raw] of Object.entries(data)) {
      if (typeof raw !== "string") continue;
      const value = raw;
      if (/\{[^{}]+\}/.test(value) && value.includes("{}")) faults.push({ lang, key, check: "placeholder", value });
      if (value !== value.trim()) faults.push({ lang, key, check: "whitespace", value });
      if (value.length > 40) faults.push({ lang, key, check: "label-length", value });
      if (lang === "ar" || lang === "ur") {
        if (/\([^)]*[A-Za-z\u0600-\u06FF][^)]*\)/.test(value) && !value.includes("\u2066(")) faults.push({ lang, key, check: "parentheses", value });
        if (/[A-Za-z]{4}/.test(value) && lang === "ar") faults.push({ lang, key, check: "script-mix", value });
      }
    }
  }
  return faults;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const dir = resolve(import.meta.dirname, "../games/granada/i18n");
  const faults = auditGranadaStrings(dir);
  console.log(JSON.stringify({ faults }, null, 2));
  if (faults.length) process.exit(1);
}
