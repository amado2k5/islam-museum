// Disk is the source of completion; no manifest or progress file is read.
// Requires python3 + Pillow, also used by the Granada art intake.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { basename, isAbsolute, join, relative, resolve } from "node:path";
import { pathToFileURL } from "node:url";

export interface ExpectedFile { path: string; transparent: boolean; character?: string }
export interface ExpectedGroup { id: string; directories: string[]; files: ExpectedFile[] }
export interface Inventory { version: number; sources: string[]; notes: string[]; groups: ExpectedGroup[] }
export interface ImageInfo {
  width: number; height: number; sha256: string; transparent: boolean;
  corners: number[]; bbox: [number, number, number, number] | null;
  opaqueBbox: [number, number, number, number] | null;
}
export interface FileStatus extends ExpectedFile {
  exists: boolean; faults: string[]; image?: ImageInfo;
}
export interface Counts { expected: number; present: number; valid: number; missing: string[] }
export interface CharacterStatus extends Counts { id: string; faults: Array<{ path: string; faults: string[] }> }
export interface GroupStatus extends Counts {
  id: string; files: FileStatus[]; unexpected: FileStatus[]; characters: CharacterStatus[];
}
export interface ArtStatus {
  date: string; scannedAt: string; root: string; sources: string[]; notes: string[];
  totals: Counts; groups: GroupStatus[];
}

export const DEFAULT_ART_ROOT = "/Users/ahmedabdelaal/Documents/islam-museum-game-art";
export const DEFAULT_EVIDENCE = resolve(import.meta.dirname, "../../docs/gaming/evidence/copilot");
export const inventory = JSON.parse(readFileSync(new URL("./copilot-art-status.json", import.meta.url), "utf8")) as Inventory;

export function sizeFromName(file: string): [number, number] | null {
  const match = basename(file).match(/-(\d+)(?:x(\d+))?\.png$/i);
  return match ? [Number(match[1]), Number(match[2] ?? match[1])] : null;
}

const INSPECT = `import sys,json,io,hashlib
from PIL import Image
with open(sys.argv[1], 'rb') as source: raw=source.read()
with Image.open(io.BytesIO(raw)) as im:
 im.load()
 if im.format != 'PNG': raise ValueError('file is not a PNG')
 a=im.convert('RGBA').getchannel('A')
 w,h=im.size
 print(json.dumps({'width':w,'height':h,'sha256':hashlib.sha256(raw).hexdigest(),'transparent':a.getextrema()[0]==0,'corners':[a.getpixel(p) for p in [(0,0),(w-1,0),(0,h-1),(w-1,h-1)]],'bbox':a.getbbox(),'opaqueBbox':a.point([0]*255+[255]).getbbox()}))
`;

export function inspectImage(file: string): ImageInfo {
  // Decode and hash the same bytes, even while an art session is adding files.
  const result = spawnSync("python3", ["-c", INSPECT, file], { maxBuffer: 1024 * 1024, timeout: 30_000 });
  if (result.error || result.status !== 0) throw new Error(result.error?.message ?? result.stderr.toString().trim());
  return JSON.parse(result.stdout.toString()) as ImageInfo;
}

function inside(root: string, path: string): string {
  const result = resolve(root, path), rel = relative(root, result);
  if (isAbsolute(path) || rel === ".." || rel.startsWith("../")) throw new Error(`Inventory path escapes art root: ${path}`);
  return result;
}

function walk(root: string, folder: string): string[] {
  const directory = inside(root, folder);
  if (!existsSync(directory)) return [];
  return readdirSync(directory, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name)).flatMap(entry => {
    // QA, web exports and rejected originals are not requested source art. Never follow symlinks.
    if (entry.name.startsWith("_") || entry.name.startsWith(".")) return [];
    const path = relative(root, join(directory, entry.name)).replaceAll("\\", "/");
    return entry.isDirectory() ? walk(root, path) : entry.isFile() && /\.png$/i.test(entry.name) ? [path] : [];
  });
}

function counts(files: FileStatus[]): Counts {
  return { expected: files.length, present: files.filter(f => f.exists).length,
    valid: files.filter(f => f.exists && !f.faults.length).length,
    missing: files.filter(f => !f.exists).map(f => f.path) };
}

function fullFigure(file: string): boolean {
  const size = sizeFromName(file);
  return Boolean(size && ((size[0] === 1024 && size[1] === 1536) || (size[0] === 512 && size[1] === 768)));
}

export function buildArtStatus(root = DEFAULT_ART_ROOT, expected = inventory,
  inspect: (file: string) => ImageInfo = inspectImage, now = new Date()): ArtStatus {
  root = resolve(root);
  const seen = new Set<string>();
  const check = (file: ExpectedFile): FileStatus => {
    const path = inside(root, file.path);
    const result: FileStatus = { ...file, exists: existsSync(path), faults: [] };
    if (!result.exists) return result;
    try {
      const info = result.image = inspect(path);
      const size = sizeFromName(file.path);
      if (!size) result.faults.push("filename has no size suffix");
      else if (size[0] !== info.width || size[1] !== info.height)
        result.faults.push(`name size ${size.join("x")} != picture ${info.width}x${info.height}`);
      if (!info.bbox) result.faults.push("image has no visible content");
      if (file.transparent) {
        if (!info.transparent) result.faults.push("no alpha-zero pixels; transparent background required");
        if (info.corners.some(a => a !== 0)) result.faults.push(`corner alpha ${info.corners.join(",")} != 0,0,0,0`);
      }
      if (fullFigure(file.path) && !info.opaqueBbox) result.faults.push("full figure has no opaque (alpha 255) pixels");
      if (fullFigure(file.path) && info.opaqueBbox) {
        // Fully opaque pixels exclude near-transparent edge speckles. Pillow's bottom is exclusive.
        const row = info.opaqueBbox[3] - 1, fraction = row / info.height;
        if (Math.abs(fraction - 0.94) > 0.02)
          result.faults.push(`lowest opaque row ${row} (${(fraction * 100).toFixed(2)}%) is outside 94% ±2% of height`);
      }
    } catch (error) { result.faults.push(`cannot inspect PNG: ${String(error)}`); }
    return result;
  };
  const groups = expected.groups.map(group => {
    for (const file of group.files) {
      if (seen.has(file.path)) throw new Error(`Duplicate expected file: ${file.path}`);
      seen.add(file.path);
    }
    const files = group.files.map(check);
    const paths = new Set(group.files.map(f => f.path));
    const unexpected = [...new Set(group.directories.flatMap(dir => walk(root, dir)))].filter(path => !paths.has(path))
      .sort().map(path => check({ path, transparent: group.files.find(f => path.startsWith(f.path.slice(0, f.path.lastIndexOf("/") + 1)))?.transparent ?? false }));
    const characterIds = [...new Set(group.files.flatMap(f => f.character ? [f.character] : []))];
    const characters = characterIds.map(id => {
      const poses = files.filter(f => f.character === id);
      const figures = poses.filter(f => fullFigure(f.path) && f.image?.opaqueBbox);
      if (figures.length > 1) {
        const heights = figures.map(f => f.image!.opaqueBbox![3] - f.image!.opaqueBbox![1]);
        const min = Math.min(...heights), max = Math.max(...heights);
        // Pairwise: tallest may be at most 108% of shortest. A median could conceal an outlier.
        if (max > min * 1.08) for (const file of figures)
          file.faults.push(`character pose heights ${min}–${max}px vary ${((max / min - 1) * 100).toFixed(2)}%, above 8%`);
      }
      return { id, ...counts(poses), faults: poses.filter(f => f.faults.length).map(f => ({ path: f.path, faults: f.faults })) };
    });
    return { id: group.id, ...counts(files), files, unexpected, characters };
  });
  return { date: new Intl.DateTimeFormat("en-CA", { timeZone: "America/Toronto", year: "numeric", month: "2-digit", day: "2-digit" }).format(now),
    scannedAt: now.toISOString(), root, sources: expected.sources, notes: expected.notes,
    totals: counts(groups.flatMap(g => g.files)), groups };
}

export function writeArtStatus(status: ArtStatus, evidence = DEFAULT_EVIDENCE): { md: string; json: string } {
  mkdirSync(evidence, { recursive: true });
  const lines = ["# Art status", "", `Date: ${status.date} (America/Toronto). Scanned: ${status.scannedAt}.`,
    `Root: ${status.root}`, "", `Present: ${status.totals.present}/${status.totals.expected}; passing technical checks: ${status.totals.valid}.`,
    "Counts describe files on disk, not visual approval. Corner checks apply only where transparency is required.", "",
    ...status.notes.map(note => `- ${note}`), ""];
  for (const group of status.groups) {
    lines.push(`## ${group.id}: ${group.present}/${group.expected} present; ${group.valid} passing`, "");
    for (const c of group.characters) lines.push(`- ${c.id}: ${c.present}/${c.expected} present; ${c.valid} passing`);
    lines.push("", "### Missing (brief order)", "", ...(group.missing.length ? group.missing.map(path => `- ${path}`) : ["None."]), "",
      "### Files on disk", "", "| File | Size | SHA-256 | Faults |", "|---|---|---|---|");
    for (const f of [...group.files.filter(f => f.exists), ...group.unexpected])
      lines.push(`| ${f.path}${group.unexpected.includes(f) ? " (unexpected; not counted)" : ""} | ${f.image ? `${f.image.width}×${f.image.height}` : "unreadable"} | ${f.image?.sha256 ?? "unavailable"} | ${f.faults.join("; ").replaceAll("|", "\\|") || "OK"} |`);
    lines.push("");
  }
  const md = join(evidence, `art-status-${status.date}.md`), json = join(evidence, "art-status.json");
  writeFileSync(md, lines.join("\n") + "\n");
  writeFileSync(json, JSON.stringify(status, null, 2) + "\n");
  return { md, json };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const status = buildArtStatus(process.env.ART_ROOT ?? DEFAULT_ART_ROOT);
  const output = writeArtStatus(status, process.env.ART_EVIDENCE ?? DEFAULT_EVIDENCE);
  console.log(JSON.stringify({ ...output, present: status.totals.present, expected: status.totals.expected, valid: status.totals.valid }, null, 2));
}
