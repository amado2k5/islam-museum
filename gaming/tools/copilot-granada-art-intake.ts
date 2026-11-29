// Validates and prepares ChatGPT's Granada art manifest entries.
// Usage: npm --prefix gaming run art:granada-intake
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { basename, dirname, extname, join, relative, resolve } from "node:path";
import { spawnSync } from "node:child_process";

const ART_ROOT = "/Users/ahmedabdelaal/Documents/islam-museum-game-art";
const MANIFEST = join(ART_ROOT, "manifest.jsonl");
const WEB_ROOT = join(ART_ROOT, "granada", "_web");
const evidence = resolve(import.meta.dirname, "../../docs/gaming/evidence/copilot/granada");
mkdirSync(WEB_ROOT, { recursive: true });
mkdirSync(evidence, { recursive: true });

type Entry = { path: string; width?: number; height?: number; sha256?: string; alpha?: boolean; group?: string; [key: string]: unknown };
type Result = { path: string; ok: boolean; faults: string[]; repairs: string[] };

const sha256 = (path: string) => createHash("sha256").update(readFileSync(path)).digest("hex");
const run = (cmd: string, args: string[]) => {
  const r = spawnSync(cmd, args, { encoding: "utf8" });
  if (r.status !== 0) throw new Error(`${cmd} ${args.join(" ")}: ${r.stderr || r.stdout}`);
};
const inspect = (path: string) => {
  const code = [
    "import sys,json",
    "from PIL import Image",
    "p=sys.argv[1]",
    'im=Image.open(p).convert("RGBA")',
    "w,h=im.size",
    'a=im.getchannel("A")',
    "pix=list(a.getdata())",
    "opaque=[(x,y) for y in range(h) for x in range(w) if pix[y*w+x]>0]",
    'print(json.dumps({"width":w,"height":h,"alpha":bool(opaque and len(opaque)<w*h),"transparent":len(opaque)<w*h,"corners":[a.getpixel((0,0)),a.getpixel((w-1,0)),a.getpixel((0,h-1)),a.getpixel((w-1,h-1))],"bbox":None if not opaque else (min(x for x,y in opaque),min(y for x,y in opaque),max(x for x,y in opaque),max(y for x,y in opaque))}))',
  ].join("\n");
  const r = spawnSync("python3", ["-c", code, path], { encoding: "utf8" });
  if (r.status !== 0) throw new Error(`Pillow inspection failed for ${path}: ${r.stderr}`);
  return JSON.parse(r.stdout) as { width: number; height: number; alpha: boolean; transparent: boolean; corners: number[]; bbox: number[] | null };
};

const entries: Entry[] = readFileSync(MANIFEST, "utf8").split(/\r?\n/).filter(Boolean).map((line) => JSON.parse(line));
const groups = new Set(["GR-A", "GR-B", "GR-C", "GR-D", "GR-E", "GR-F", "GR-G", "GR-H"]);
const selected = entries.filter((e) => e.path.startsWith("granada/") && e.group && groups.has(String(e.group)));
const results: Result[] = [];
const draftAssets: unknown[] = [];
const draftByGroup = new Map<string, { id: string; title: string; files: unknown[] }>();

for (const e of selected) {
  const source = join(ART_ROOT, e.path);
  const faults: string[] = [];
  const repairs: string[] = [];
  if (!existsSync(source)) faults.push("file does not exist");
  else {
    if (e.sha256 && sha256(source) !== e.sha256) faults.push("sha256 mismatch");
    let info: ReturnType<typeof inspect>;
    try { info = inspect(source); } catch (err) { faults.push(String(err)); continue; }
    if (e.width !== undefined && info.width !== e.width) faults.push(`width ${info.width} != manifest ${e.width}`);
    if (e.height !== undefined && info.height !== e.height) faults.push(`height ${info.height} != manifest ${e.height}`);
    if (e.alpha === true) {
      if (!info.transparent) faults.push("alpha:true but no transparent pixels");
    }
    const isIcon = e.path.includes("/icons/");
    const isCursor = e.path.includes("/icons/cursors/");
    const isFrame = e.path.includes("/ui/frames/");
    const isCrest = e.path.includes("/ui/crest/");
    const isPlacement = e.path.includes("/ui/placement/");
    if (isIcon) {
      if (info.width !== info.height) faults.push(`icon is not square: ${info.width}x${info.height}`);
      if (info.bbox) {
        const bw = info.bbox[2] - info.bbox[0] + 1;
        const bh = info.bbox[3] - info.bbox[1] + 1;
        const fill = (bw * bh) / (info.width * info.height);
        const badCorners = info.corners.some((a) => a !== 0);
        if (fill > 0.90 || badCorners) {
          repairs.push(`cropped to opaque box; padded to 80%; centred${badCorners ? "; transparent corners" : ""}`);
        }
      }
    }
    if (!faults.length) {
      const rel = e.path.slice("granada/".length).replace(/\.[^.]+$/, "");
      const outDir = join(WEB_ROOT, dirname(rel));
      mkdirSync(outDir, { recursive: true });
      const sizes: number[][] = isCursor ? [[32,32]]
        : isIcon ? [[128,128],[256,256]]
        : isCrest ? [[256,256]]
        : isPlacement ? [[512,512]]
        : isFrame ? [[info.width,info.height]]
        : e.path.includes("/catalogue/") ? [[384, 288]]
        : e.path.includes("/chain/") ? [[384, 256]]
        : e.path.includes("/field/") ? [[384, 384]]
        : e.path.includes("/event/") ? [[1536, 864], [768, 432]]
        : e.path.includes("/map/") ? [[3072, 2048], [1536, 1024]]
        : [];
      const files: unknown[] = [];
      for (const [width, height] of sizes) {
        const suffix = isCursor ? "-32" : isCrest ? "-256" : isPlacement ? "-512" : isIcon ? (width === 128 ? "-128" : "-256") : "";
        const destination = join(WEB_ROOT, `${rel}${suffix}${isCursor ? ".png" : ".webp"}`);
        let webpSource = source;
        if (repairs.length) {
          const repairDir = "/tmp/granada-art-repairs";
          mkdirSync(repairDir, { recursive: true });
          webpSource = join(repairDir, `${basename(rel)}-${width}x${height}.png`);
          const repairCode = [
            "import sys",
            "from PIL import Image",
            "src,dst,w,h=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4])",
            'im=Image.open(src).convert("RGBA")',
            'a=im.getchannel("A")',
            "box=a.getbbox()",
            "if box:",
            " crop=im.crop(box)",
            " side=target=min(w,h)",
            " scale=min((side*0.80)/crop.width,(side*0.80)/crop.height)",
            " cw=max(1,int(round(crop.width*scale))); ch=max(1,int(round(crop.height*scale)))",
            " crop=crop.resize((cw,ch),Image.Resampling.LANCZOS)",
            " canvas=Image.new('RGBA',(w,h),(0,0,0,0))",
            " canvas.alpha_composite(crop,((w-cw)//2,(h-ch)//2))",
            " pa=canvas.getchannel('A')",
            " pa=pa.copy(); pa.putpixel((0,0),0); pa.putpixel((w-1,0),0); pa.putpixel((0,h-1),0); pa.putpixel((w-1,h-1),0)",
            " canvas.putalpha(pa)",
            " canvas.save(dst,'PNG')",
          ].join("\n");
          run("python3", ["-c", repairCode, source, webpSource, String(width), String(height)]);
        }
        if (isCursor) {
          const pngCode = [
            "import sys",
            "from PIL import Image",
            "src,dst,w,h=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4])",
            'im=Image.open(src).convert("RGBA")',
            "im.resize((w,h),Image.Resampling.LANCZOS).save(dst,'PNG')",
          ].join("\n");
          run("python3", ["-c", pngCode, webpSource, destination, String(width), String(height)]);
        } else {
          run("cwebp", ["-quiet", "-q", "80", ...(e.alpha ? ["-alpha_q", "90"] : []), "-resize", String(width), String(height), webpSource, "-o", destination]);
        }
        const digest = createHash("sha256").update(readFileSync(destination)).digest("hex");
        files.push({ path: `granada/ns-ui/${relative(WEB_ROOT, destination).replace(/\\\\/g, "/")}`, bytes: statSync(destination).size, sha256: digest });
      }
      const groupKey = String(e.group);
      const existing = draftByGroup.get(groupKey);
      if (existing) existing.files.push(...files);
      else draftByGroup.set(groupKey, { id: `granada/ns-ui-${groupKey.toLowerCase()}`, title: `Granada north-star ${groupKey}`, files });
    }
  }
  results.push({ path: e.path, ok: faults.length === 0, faults, repairs });
}

// Simple contact sheets for each icon group; both sizes and both backgrounds.
const PythonSheet = [
  "import sys,os",
  "from PIL import Image,ImageDraw",
  "root,group,out,files=sys.argv[1],sys.argv[2],sys.argv[3],sys.argv[4:]",
  "icons=[]",
  "for p in files:",
  " im=Image.open(p).convert('RGBA')",
  " icons.append((p,im))",
  "for bg_name,bg in [('dark',(29,43,42,255)),('cream',(239,230,210,255))]:",
  " for px in (32,64):",
  "  cols=max(1,min(8,len(icons)))",
  "  rows=(len(icons)+cols-1)//cols",
  "  canvas=(cols*(px+12)+12,rows*(px+24)+12)",
  "  sheet=Image.new('RGBA',canvas,bg)",
  "  d=ImageDraw.Draw(sheet)",
  "  for i,(p,im) in enumerate(icons):",
  "   x=12+(i%cols)*(px+12); y=12+(i//cols)*(px+24)",
  "   r=im.resize((px,px),Image.Resampling.LANCZOS)",
  "   sheet.alpha_composite(r,(x,y))",
  "   d.text((x,y+px+2),os.path.basename(p),(255,255,255,255) if bg_name=='dark' else (29,43,42,255))",
  "  dest=os.path.join(out,f'contact-{group}-{bg_name}-{px}.png')",
  "  sheet.save(dest,'PNG')",
].join("\n");
for (const group of groups) {
  const iconSources = selected
    .filter((e) => e.group === group && e.path.includes("/icons/"))
    .map((e) => join(WEB_ROOT, e.path.slice("granada/".length).replace(/\.[^.]+$/, "-128.webp")))
    .filter((p) => existsSync(p));
  if (!iconSources.length) continue;
  run("python3", ["-c", PythonSheet, ART_ROOT, group, evidence, ...iconSources]);
  for (const bg of ["dark", "cream"]) for (const px of [32, 64]) {
    const png = join(evidence, `contact-${group}-${bg}-${px}.png`);
    if (existsSync(png) && statSync(png).size > 400_000) {
      const webp = png.replace(/\\.png$/, ".webp");
      run("cwebp", ["-quiet", "-q", "80", png, "-o", webp]);
    }
  }
}

writeFileSync(join(evidence, "manifest-draft.json"), JSON.stringify({ format: "im.play.art", version: 1, assets: [...draftByGroup.values()] }, null, 2));
const md = ["# Granada art intake", "", `Manifest: ${MANIFEST}`, `Images selected: ${selected.length}`, "", ...results.map((r) => `- ${r.ok ? (r.repairs.length ? "OK (repaired)" : "OK") : "FAULT"} ${r.path}${r.faults.length ? ` — ${r.faults.join("; ")}` : r.repairs.length ? ` — ${r.repairs.join("; ")}` : ""}`)];
writeFileSync(join(evidence, "art-intake.md"), md.join("\n") + "\n");
console.log(JSON.stringify({ selected: selected.length, faults: results.filter((r) => !r.ok).length, report: join(evidence, "art-intake.md") }, null, 2));
