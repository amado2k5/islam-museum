import { posix } from "node:path";

/** Source-size suffixes in GR-H names are part of the game's existing media contract. */
export function artOutputs(path: string, width: number, height: number): Array<{ path: string; width: number; height: number; png: boolean }> {
  if (!path.startsWith("granada/") || path.includes("\\") || path.split("/").includes("..")) throw new Error(`Unsafe art path: ${path}`);
  const rel = path.slice("granada/".length).replace(/\.png$/i, "");
  const output = (w: number, h: number, suffix = "", png = false) => ({ path: `${rel}${suffix}.${png ? "png" : "webp"}`, width: w, height: h, png });
  if (rel.startsWith("icons/cursors/")) return [output(32, 32, "-32", true)];
  if (rel.startsWith("icons/")) return [output(128, 128, "-128"), output(256, 256, "-256")];
  if (rel.startsWith("ui/crest/")) return [output(256, 256, "-256")];
  if (rel.startsWith("ui/placement/")) return [output(512, 512, "-512")];
  if (rel.startsWith("ui/frames/")) return [output(width, height)];
  if (rel.startsWith("catalogue/")) return [output(384, 288)];
  if (rel.startsWith("chains/")) return [output(384, 256)];
  if (rel.startsWith("fields/")) return [output(384, 384)];
  if (rel.startsWith("events/") || (rel.startsWith("map/") && !posix.basename(rel).startsWith("parchment-panel-tile-"))) {
    const sizes = rel.startsWith("events/") ? [[1536, 864], [768, 432]] : [[3072, 2048], [1536, 1024]];
    return sizes.map(([w, h]) => ({ ...output(w, h), path: `${rel.replace(/-\d+x\d+$/, "")}-${w}x${h}.webp` }));
  }
  if (rel.startsWith("map/")) return [output(width, height)];
  return []; // Reference sheets are deliberately not converted.
}
