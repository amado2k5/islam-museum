// Small shared helpers for the school build, checker and tools. No dependency beyond Node and `yaml`.
import { createHash } from "node:crypto";
import { readFileSync, readdirSync, statSync, mkdirSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import YAML from "yaml";

export const SCHOOL = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
export const REPO = join(SCHOOL, "..");

/** The hash that goes into a file's name: ten characters, or more until one of them is a letter. The host keeps a file
 *  for a year only when its name carries such a hash, and reads ten digits as a date or a count. */
export const nameHash = (hex) => hex.slice(0, Math.max(10, hex.search(/[a-f]/) + 1));
export const sha256 = (data) => createHash("sha256").update(data).digest("hex");

/** HTML-escape text for element content and double-quoted attributes. */
export const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export const readText = (file) => readFileSync(file, "utf8");
export const readYaml = (file) => YAML.parse(readText(file), { uniqueKeys: true, strict: true });
export const exists = existsSync;

/** Every file under `dir`, sorted, as paths relative to `dir` with forward slashes. */
export function walk(dir, base = dir) {
  if (!existsSync(dir)) return [];
  const out = [];
  for (const name of readdirSync(dir).sort()) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) out.push(...walk(full, base));
    else out.push(relative(base, full).split(sep).join("/"));
  }
  return out;
}

export function writeFile(file, data) {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, data);
}

/** JSON with sorted keys, so the same data always hashes to the same value. */
export function stableJson(value) {
  const sort = (v) => {
    if (Array.isArray(v)) return v.map(sort);
    if (v && typeof v === "object") return Object.fromEntries(Object.keys(v).sort().map((k) => [k, sort(v[k])]));
    return v;
  };
  return JSON.stringify(sort(value));
}

/** Expand "49:11-13" to ["49:11","49:12","49:13"]; "49:6" to ["49:6"]. Throws on anything else. */
export function expandVerses(ref) {
  const m = /^(\d{1,3}):(\d{1,3})(?:-(\d{1,3}))?$/.exec(String(ref));
  if (!m) throw new Error(`Not a Qur'an reference: "${ref}" (expected sura:aya or sura:aya-aya)`);
  const sura = Number(m[1]), from = Number(m[2]), to = Number(m[3] ?? m[2]);
  if (sura < 1 || sura > 114 || from < 1 || to < from) throw new Error(`Qur'an reference out of range: "${ref}"`);
  return Array.from({ length: to - from + 1 }, (_, i) => `${sura}:${from + i}`);
}

export const words = (s) => String(s ?? "").trim().split(/\s+/).filter(Boolean).length;
