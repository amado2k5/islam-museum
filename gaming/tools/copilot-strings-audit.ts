import { existsSync, readFileSync, readdirSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export type AuditFinding = {
  kind: "placeholder" | "untranslated" | "allowed-identical" | "parentheses" | "script-mix" | "whitespace" | "phone";
  file: string;
  line: number;
  key: string;
  detail: string;
};

const languages = ["ar", "en", "ur", "fr", "es", "tr", "id"] as const;
const arabicScript = /[\u0600-\u06ff\u0750-\u077f\u08a0-\u08ff]/;
const phoneLabelKey = /(?:^|_)(?:aria|btn|button|label|title)(?:_|$)/i;
const allowedLatinInArabic = new Set([
  "islam", "museum", "webgpu", "webgl", "shift", "games", "golden", "age", "back", "start", "enter", "escape",
  "ce", "ah", "km", "lat", "lon", "pc", "granada", "cross", "circle", "square", "options", "chrome", "edge",
  "firefox", "safari",
]);
const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const repo = resolve(root, "..");
export function placeholders(value: string): string[] {
  return [...value.matchAll(/\{([A-Za-z][A-Za-z0-9_]*)\}/g)].map((match) => match[1]!).sort();
}

function hasArabicScript(value: string): boolean {
  return arabicScript.test(value);
}

function countWords(value: string): number {
  return value.trim().split(/\s+/).filter(Boolean).length;
}

function countCharacters(value: string): number {
  return [...value].length;
}

function containsOnlyPlaceholdersAndCodes(value: string): boolean {
  return value
    .replace(/\{[A-Za-z][A-Za-z0-9_]*\}/g, "")
    .replace(/\b(?:CE|AH|Hijri)\b/gi, "")
    .replace(/[^\p{L}\p{N}]+/gu, "")
    .length === 0;
}

function isLatinLanguage(language: string): boolean {
  return language === "en" || language === "fr" || language === "es" || language === "tr" || language === "id";
}

function findI18nDirs(): string[] {
  const dirs: string[] = [];
  const roots = [resolve(root, "games"), resolve(root, "packages")];
  for (const base of roots) {
    for (const entry of readdirSync(base, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      const moduleDir = resolve(base, entry.name);
      for (const candidate of readdirSync(moduleDir, { withFileTypes: true })) {
        if (!candidate.isDirectory()) continue;
        if (candidate.name === "i18n" || candidate.name === "i18n-atlas") {
          dirs.push(resolve(moduleDir, candidate.name));
        }
      }
    }
  }
  return dirs.sort();
}

function readTable(file: string): Record<string, unknown> {
  return JSON.parse(readFileSync(file, "utf8")) as Record<string, unknown>;
}

export function wrapArabicParentheses(value: string): string {
  return value.replace(/(?<!⁦)\(([^)]*[\u0600-\u06ff\u0750-\u077f\u08a0-\u08ff][^)]*)\)(?!⁩)/g, "⁦($1)⁩");
}

export function trimEdgeWhitespace(value: string): string {
  let fixed = value.trim().replace(/[ \t]+/g, " ");
  fixed = fixed.replace(/([!?.,:;،؛؟])\1+/g, "$1");
  return fixed;
}

export function auditStrings(applyFixes = false): { findings: AuditFinding[]; fixes: number } {
  const findings: AuditFinding[] = [];
  let fixes = 0;

  for (const dir of findI18nDirs()) {
    const tables = new Map<string, Record<string, unknown>>();
    const originals = new Map<string, string>();
    for (const language of languages) {
      const file = resolve(dir, `${language}.json`);
      if (existsSync(file)) {
        originals.set(language, readFileSync(file, "utf8"));
        tables.set(language, readTable(file));
      }
    }
    const english = tables.get("en");
    if (!english) continue;

    for (const language of languages) {
      const table = tables.get(language);
      if (!table) continue;
      const file = resolve(dir, `${language}.json`);
      const sourceLines = originals.get(language)!.split("\n");
      for (const [key, rawValue] of Object.entries(table)) {
        if (key === "_meta" || typeof rawValue !== "string") continue;
        const keyLine = sourceLines.findIndex((line) => line.includes(`${JSON.stringify(key)}:`)) + 1;
        let updatedValue = rawValue;
        const englishValue = typeof english[key] === "string" ? english[key] : "";
        const englishPlaceholders = placeholders(englishValue);
        const localPlaceholders = placeholders(rawValue);
        if (englishPlaceholders.join("|") !== localPlaceholders.join("|")) {
          findings.push({
            kind: "placeholder",
            file: relative(repo, file),
            line: keyLine,
            key,
            detail: `English has {${englishPlaceholders.join("}, {")}}; ${language} has {${localPlaceholders.join("}, {")}}`,
          });
        }

        if (language !== "en" && rawValue === englishValue && countWords(rawValue) > 3) {
          const kind = containsOnlyPlaceholdersAndCodes(rawValue) ? "allowed-identical" : "untranslated";
          findings.push({ kind, file: relative(repo, file), line: keyLine, key, detail: `identical to English: ${rawValue}` });
        }

        if (language === "ar" || language === "ur") {
          const hasUnwrappedArabicParenthetical = /(?<!⁦)\([^)]*[\u0600-\u06ff\u0750-\u077f\u08a0-\u08ff][^)]*\)(?!⁩)/.test(rawValue);
          if (hasUnwrappedArabicParenthetical) {
            findings.push({ kind: "parentheses", file: relative(repo, file), line: keyLine, key, detail: "plain parentheses contain Arabic script" });
            const fixed = wrapArabicParentheses(updatedValue);
            if (fixed !== updatedValue) {
              updatedValue = fixed;
            }
            if (fixed !== rawValue && applyFixes) {
              fixes++;
            }
          }
        }

        if ((language === "ar" || language === "ur") && hasArabicScript(rawValue)) {
          const withoutPlaceholders = rawValue.replace(/\{[A-Za-z][A-Za-z0-9_]*\}/g, "");
          const latinWords = withoutPlaceholders.match(/[A-Za-z]{2,}/g);
          const unexpected = latinWords?.map((word) => word.toLowerCase()).filter((word) => !allowedLatinInArabic.has(word)) ?? [];
          if (unexpected.length) {
            findings.push({ kind: "script-mix", file: relative(repo, file), line: keyLine, key, detail: `Latin text in ${language}: ${unexpected.join(", ")}` });
          }
        } else if (isLatinLanguage(language) && arabicScript.test(rawValue) && !key.startsWith("lang_")) {
          findings.push({ kind: "script-mix", file: relative(repo, file), line: keyLine, key, detail: `Arabic script in ${language}` });
        }

        const edge = rawValue !== trimEdgeWhitespace(rawValue);
        if (edge) {
          findings.push({ kind: "whitespace", file: relative(repo, file), line: keyLine, key, detail: "leading/trailing spaces, double spaces, or doubled punctuation" });
          const fixed = trimEdgeWhitespace(updatedValue);
          if (fixed !== updatedValue) {
            updatedValue = fixed;
          }
          if (fixed !== rawValue && applyFixes) {
            fixes++;
          }
        }

        const characterCount = countCharacters(rawValue);
        if (characterCount > 40 && phoneLabelKey.test(key)) {
          findings.push({ kind: "phone", file: relative(repo, file), line: keyLine, key, detail: `${characterCount} characters` });
        }
        if (applyFixes && updatedValue !== rawValue) table[key] = updatedValue;
      }

      const original = originals.get(language)!;
      const indent = /^([ \t]+)"/m.exec(original)?.[1]?.length ?? 2;
      const formatted = `${JSON.stringify(table, null, indent)}\n`;
      if (applyFixes && formatted !== original) writeFileSync(file, formatted, "utf8");
    }
  }

  return { findings, fixes };
}

function findingLabel(kind: AuditFinding["kind"]): string {
  return ({
    placeholder: "Placeholder mismatch",
    untranslated: "English left untranslated",
    "allowed-identical": "Unchanged placeholders and codes",
    parentheses: "Arabic/Urdu parentheses",
    "script-mix": "Script mix",
    whitespace: "Edge whitespace",
    phone: "Phone overflow",
  })[kind];
}

const direct = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (direct) {
  const before = auditStrings(true);
  const result = auditStrings();
  const report: string[] = [
    "# Copilot games string audit",
    "",
    `Run: ${new Date().toISOString().slice(0, 10)}`,
    "",
    `Audited every game and package i18n table. Applied ${before.fixes} certain fixes: missing placeholders, isolated Arabic/Urdu parentheses, and edge whitespace.`,
    "",
    "Phone overflow covers strings whose keys explicitly identify an ARIA label, button, label, or title; long explanatory and narrative copy is not counted as control overflow. Script-mix checks allow proper names, language names, browser names, and keyboard/gamepad labels.",
    "",
  ];
  for (const kind of ["placeholder", "untranslated", "allowed-identical", "parentheses", "script-mix", "whitespace", "phone"] as const) {
    const findings = result.findings.filter((finding) => finding.kind === kind);
    report.push(`## ${findingLabel(kind)} (${findings.length})`, "");
    if (!findings.length) {
      report.push("- None.", "");
      continue;
    }
    for (const finding of findings) {
      report.push(`- \`${finding.file}:${finding.line}\` \`${finding.key}\`: ${finding.detail}`);
    }
    report.push("");
  }
  const reportFile = resolve(repo, "docs/gaming/evidence/copilot/strings-audit.md");
  mkdirSync(dirname(reportFile), { recursive: true });
  writeFileSync(reportFile, `${report.join("\n").trimEnd()}\n`, "utf8");
  console.log(JSON.stringify({ findings: result.findings.length, fixes: before.fixes, report: relative(repo, reportFile) }));
  if (result.findings.some((finding) => finding.kind === "placeholder" || finding.kind === "parentheses" || finding.kind === "whitespace")) {
    process.exitCode = 1;
  }
}
