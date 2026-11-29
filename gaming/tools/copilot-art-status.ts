// Reads the art folders as truth and compares them with the campaign briefs.
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { basename, join, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import { pathToFileURL } from "node:url";

export type ImageFault = { file: string; faults: string[] };
export type StatusGroup = { id: string; done: number; expected: number; missing: string[]; faults: ImageFault[] };
export type ArtStatus = { date: string; groups: StatusGroup[] };

const ART_ROOT = "/Users/ahmedabdelaal/Documents/islam-museum-game-art";
const EXPECTED = JSON.parse(readFileSync(resolve(import.meta.dirname, "copilot-art-status.json"), "utf8")) as any;

export function sizeFromName(file: string): [number, number] | null {
  const m = file.match(/(\d+)x(\d+)(?:\.png)?$/);
  return m ? [Number(m[1]), Number(m[2])] : null;
}

export function inspectImage(file: string): { width: number; height: number; sha: string; transparent: boolean; corners: number[]; bbox: number[] | null } {
  if (!existsSync(file)) throw new Error(`missing ${file}`);
  const code = [
    "import sys,json",
    "from PIL import Image",
    "p=sys.argv[1]",
    'im=Image.open(p).convert("RGBA")',
    "w,h=im.size",
    'a=im.getchannel("A")',
    "opaque=[(x,y) for y in range(h) for x in range(w) if a.getpixel((x,y))>0]",
    'print(json.dumps({"width":w,"height":h,"transparent":len(opaque)<w*h,"corners":[a.getpixel((0,0)),a.getpixel((w-1,0)),a.getpixel((0,h-1)),a.getpixel((w-1,h-1))],"bbox":None if not opaque else [min(x for x,y in opaque),min(y for x,y in opaque),max(x for x,y in opaque),max(y for x,y in opaque)]}))',
  ].join("\n");
  const r = spawnSync("python3", ["-c", code, file], { encoding: "utf8" });
  if (r.status !== 0) throw new Error(r.stderr);
  const i = JSON.parse(r.stdout);
  const sha = createHash("sha256").update(readFileSync(file)).digest("hex");
  return { ...i, sha };
}

function checkImage(file: string, expectedTransparent: boolean, baseline: boolean): string[] {
  const faults: string[] = [];
  const i = inspectImage(file);
  const named = sizeFromName(file);
  if (named && (named[0] !== i.width || named[1] !== i.height)) faults.push(`name size ${named[0]}x${named[1]} != picture ${i.width}x${i.height}`);
  if (expectedTransparent) {
    if (!i.transparent) faults.push("alpha is not real: no transparent pixels");
    if (!i.corners.every((a) => a === 0)) faults.push(`corner alpha ${i.corners.join(",")} != 0,0,0,0`);
  }
  if (baseline && i.bbox) {
    const bottomPct = (i.bbox[3] + 1) / i.height;
    if (Math.abs(bottomPct - 0.94) > 0.02) faults.push(`feet baseline ${(bottomPct * 100).toFixed(1)}% is outside 94% ±2%`);
  }
  return faults;
}

const groupFiles = (folder: string, names: string[], suffix: string): string[] =>
  names.map((n) => join(folder, `${n}${suffix}`));

function granadaGroups(root: string): StatusGroup[] {
  const out: StatusGroup[] = [];
  for (const [folder, map] of Object.entries(EXPECTED.granada["GR-A"] as Record<string, string[]>)) {
    const files = groupFiles(join(root, folder), map, "-1024x1024.png");
    out.push(statusGroup(`GR-A ${folder}`, files, true));
  }
  out.push(statusGroup("GR-B catalogue", groupFiles(join(root,"catalogue"), EXPECTED.granada["GR-B"], "-1024x768.png"), true));
  out.push(statusGroup("GR-G reference", groupFiles(join(root,"reference"), EXPECTED.granada["GR-G"], "-1672x941.png"), false));
  for (const [folder,names] of Object.entries(EXPECTED.granada["GR-H"] as Record<string,string[]>)) {
    if (folder === "ui/frames") {
      const dir=join(root,folder);
      const files=existsSync(dir)?readdirSync(dir).filter((f)=>f.endsWith(".png")&&f!=="nine-slice.json").filter((f)=>names.some((n)=>f.startsWith(n+"-"))):[];
      out.push(statusGroup(`GR-H ${folder}`, files.map((f)=>join(dir,f)), false));
      continue;
    }
    const suffix = folder === "icons/cursors" ? "-128x128.png" : folder.startsWith("icons/") ? "-1024x1024.png"
      : folder === "ui/crest" ? "-1024x1024.png"
      : folder === "ui/placement" ? "-1024x1024.png"
      : folder === "ui/frames" ? "-1024x1024.png" : "-1024x1024.png";
    out.push(statusGroup(`GR-H ${folder}`, groupFiles(join(root,folder), names, suffix), folder !== "ui/frames"));
  }
  return out;
}

function statusGroup(id: string, expected: string[], transparent: boolean): StatusGroup {
  const missing: string[] = [];
  const faults: ImageFault[] = [];
  for (const file of expected) {
    if (!existsSync(file)) missing.push(file);
    else {
      const f = checkImage(file, transparent, false);
      if (f.length) faults.push({ file, faults: f });
    }
  }
  return { id, done: expected.length - missing.length - faults.length, expected: expected.length, missing, faults };
}

function hudhudGroups(root: string): StatusGroup[] {
  const out: StatusGroup[] = [];
  for (const c of EXPECTED.hudhud.characters as any[]) {
    const folder = join(root, "hudhud","characters",c.id);
    const files: string[] = [join(folder, `${c.id}-sheet-2048x1024.png`)];
    for (const pose of c.poses) files.push(join(folder, `${c.id}-${pose}-1024x1536.png`));
    if (c.kind === "scholar" || c.kind === "storykeeper" || c.kind === "guide" || c.kind === "light") {
      const busts = c.kind === "light" ? ["neutral","speaking"] : ["neutral","speaking","smiling","thinking"];
      for (const mood of busts) files.push(join(folder, `${c.id}-bust-${mood}-768x768.png`));
    }
    const doneFiles = files.filter((f) => existsSync(f));
    const faults: ImageFault[] = [];
    const heights: number[] = [];
    for (const file of doneFiles) {
      const f = checkImage(file, file.includes("-bust-") || file.includes("-1024x1536"), false);
      if (f.includes("size") || f.length) faults.push({ file, faults: f });
      if (file.includes("-1024x1536")) {
        const i = inspectImage(file);
        if (i.bbox) heights.push(i.bbox[3] - i.bbox[1] + 1);
        const bottomPct = i.bbox ? (i.bbox[3] + 1) / i.height : 0;
        if (Math.abs(bottomPct - 0.94) > 0.02) faults.push({ file, faults: [`feet baseline ${(bottomPct * 100).toFixed(1)}% is outside 94% ±2%`] });
      }
    }
    if (heights.length > 1) {
      const lo = Math.min(...heights), hi = Math.max(...heights), median = heights.sort((a,b)=>a-b)[Math.floor(heights.length/2)]!;
      if ((hi-lo)/median > 0.08) faults.push({ file: folder, faults: [`pose heights vary ${(hi-lo)/median*100 > 100 ? "over" : ""}${((hi-lo)/median*100).toFixed(1)}%`] });
    }
    const missing = files.filter((f) => !existsSync(f));
    out.push({ id: `HH-CHAR ${c.id}`, done: doneFiles.length - faults.filter((x)=>x.file!==folder).length, expected: files.length, missing, faults });
  }
  return out;
}

function peopleGroups(root: string): StatusGroup[] {
  const out: StatusGroup[] = [];
  for (const game of ["granada","golden-age"]) {
    const ids = (EXPECTED.people as any)[game] as string[];
    const files: string[] = [];
    for (const id of ids) {
      files.push(join(root,"people",game,"sheets",`${id}-turnaround-2048x1024.png`));
      for (const pose of ["front","side","back","walk-side-1","walk-side-2","walk-side-3","walk-side-4","work"]) files.push(join(root,"people",game,"sprites",`${id}-${pose}-512x768.png`));
      files.push(join(root,"people",game,"faces",`${id}-front-512.png`), join(root,"people",game,"faces",`${id}-side-512.png`));
    }
    const missing=files.filter((f)=>!existsSync(f));
    const faults:ImageFault[]=[];
    for(const f of files.filter((f)=>existsSync(f))) {
      const x=checkImage(f,true || f.includes("sprites") || f.includes("faces"),f.includes("512x768"));
      if(x.length) faults.push({file:f,faults:x});
    }
    out.push({id:`PEOPLE ${game}`,done:files.length-missing.length-faults.length,expected:files.length,missing,faults});
  }
  return out;
}

function emblemGroups(root: string): StatusGroup[] {
  const files:string[]=[];
  for(const id of EXPECTED.emblems as string[]) files.push(join(root,"emblems",`${id}-emblem-1024.png`),join(root,"emblems",`${id}-emblem-flat-1024.png`));
  const missing=files.filter((f)=>!existsSync(f));
  const faults:ImageFault[]=[];
  for(const f of files.filter((f)=>existsSync(f))) {
    const x=checkImage(f,true,false);
    if(x.length) faults.push({file:f,faults:x});
  }
  return [{id:"EM emblems",done:files.length-missing.length-faults.length,expected:files.length,missing,faults}];
}

export function buildArtStatus(root=ART_ROOT):ArtStatus {
  const date=new Date().toISOString().slice(0,10);
  const groups=[...granadaGroups(join(root,"granada")),...hudhudGroups(root),...peopleGroups(root),...emblemGroups(root)];
  return {date,groups};
}

export function writeArtStatus(status:ArtStatus):{md:string;json:string} {
  const evidence=resolve(import.meta.dirname,"../../docs/gaming/evidence/copilot");
  mkdirSync(evidence,{recursive:true});
  const md=["# Art status", "", `Date: ${status.date}`, ""];
  for(const g of status.groups) {
    md.push(`## ${g.id}: ${g.done}/${g.expected}`);
    if(g.missing.length) md.push(`Missing: ${g.missing.map((f)=>basename(f)).join(", ")}`);
    for(const x of g.faults) md.push(`FAULT ${x.file}: ${x.faults.join("; ")}`);
  }
  const mdPath=resolve(evidence,`art-status-${status.date}.md`);
  const jsonPath=resolve(evidence,"art-status.json");
  writeFileSync(mdPath,md.join("\n")+"\n");
  writeFileSync(jsonPath,JSON.stringify(status,null,2)+"\n");
  return {md:mdPath,json:jsonPath};
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const status=buildArtStatus();
  console.log(JSON.stringify(writeArtStatus(status),null,2));
}
