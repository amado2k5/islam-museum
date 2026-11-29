// One-off audit: how much geometry memory the town's static batching holds, grouped by piece.
// Loads the built release in visible Chrome at one preset, walks the scene graph and sums every
// BufferGeometry's CPU-side attribute/index bytes once per unique geometry, grouped by the kind of
// mesh that references it. Usage: npx tsx --tsconfig tsconfig.json tools/granada-geom-audit.ts [preset=medium] [WxH=1280x800]
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { chromium } from "playwright-core";
import { startLocalHost } from "./local-host";

const root = resolve(import.meta.dirname, "../..");
const preset = process.argv[2] ?? "medium";
const [w, h] = (process.argv[3] ?? "1280x800").split("x").map(Number);
const served = await startLocalHost(resolve(root, "gaming/dist/release"));
if (!served.withModels) { served.close(); throw new Error("Build with build:release:media first."); }
const browser = await chromium.launch({ channel: "chrome", headless: false,
  args: ["--mute-audio", "--window-size=1960,1200", "--window-position=0,0", "--force-device-scale-factor=1"] });
try {
  const context = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  await page.goto(`${served.base}/granada/?difficulty=medium&lang=en&seed=7&music=off&fresh=1&q=${preset}&debug=1&counters=1`);
  await page.waitForFunction(() => Boolean((window as any).__GR__?.ready));
  await page.locator("#brief-start").click();
  await page.waitForFunction(() => (window as any).__GR__.threeD !== "pending", undefined, { timeout: 180_000 });
  await page.waitForFunction(() => (window as any).__GR__.stage().info().models.includes("granada/town"), undefined, { timeout: 60_000 });
  const report = await page.evaluate(() => {
    const stage = (window as any).__GR__.stage();
    const scene = stage.renderer.scene as any;
    const geomBytes = new Map<object, number>();
    const geomKey = new Map<object, string>();
    const geomRefs = new Map<object, number>();
    const geomAttrs = new Map<object, Record<string, string>>();
    const geomIndexed = new Map<object, boolean>();
    scene.traverse((obj: any) => {
      const g = obj.geometry;
      if (!g) return;
      geomRefs.set(g, (geomRefs.get(g) ?? 0) + 1);
      if (geomBytes.has(g)) return;
      let bytes = g.index ? g.index.array.byteLength : 0;
      const verts = g.getAttribute("position")?.count ?? 0;
      const attrs: Record<string, string> = {};
      for (const name of Object.keys(g.attributes)) {
        const a = g.attributes[name];
        attrs[name] = `${a.itemSize}x${a.array.constructor.name}:${a.array.byteLength}`;
        bytes += a.array.byteLength;
      }
      geomAttrs.set(g, attrs);
      geomIndexed.set(g, g.index !== null);
      for (const name of Object.keys(g.morphAttributes ?? {})) for (const a of g.morphAttributes[name]) bytes += (a.array as ArrayBufferView).byteLength;
      geomBytes.set(g, bytes);
      const ud = obj.userData ?? {};
      const piece = ud.pieceName ?? obj.name ?? obj.type;
      const kind = obj.isInstancedMesh ? "instanced" : (String(piece).startsWith("batch-") ? "batch" : "mesh");
      const lod = ud.lod1 ? "lod1" : ud.lodCenter ? "lod0" : "-";
      geomKey.set(g, `${kind}|${lod}|${piece}|v${verts}`);
    });
    const groups = new Map<string, { bytes: number; geoms: number; refs: number }>();
    for (const [g, bytes] of geomBytes) {
      const key = geomKey.get(g)!;
      const row = groups.get(key) ?? { bytes: 0, geoms: 0, refs: 0 };
      row.bytes += bytes; row.geoms += 1; row.refs += geomRefs.get(g)!;
      groups.set(key, row);
    }
    const rows = [...groups.entries()].map(([key, g]) => ({ key, ...g })).sort((a, b) => b.bytes - a.bytes);
    const refCounts = [...geomRefs.values()];
    const topGeoms = [...geomBytes.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8)
      .map(([g, bytes]) => ({ key: geomKey.get(g), bytes, indexed: geomIndexed.get(g), refs: geomRefs.get(g), attrs: geomAttrs.get(g) }));
    // Geometry held by objects that never made it into the scene (the batched-away InstancedMeshes
    // sit in renderer.disposables): the "originals" the batching was suspected of keeping.
    const deadBytes = new Map<object, number>();
    const deadAttrs = new Map<object, string>();
    const instBufBytes = { matrix: 0, color: 0, meshes: 0 };
    const rendererAny = stage.renderer as any;
    for (const d of rendererAny.disposables ?? []) {
      for (const g of [d?.geometry, d]) {
        if (!g || typeof g !== "object" || !g.attributes) continue;
        let bytes = g.index ? g.index.array.byteLength : 0;
        for (const name of Object.keys(g.attributes)) bytes += (g.attributes[name].array as ArrayBufferView).byteLength;
        deadBytes.set(g, bytes);
        deadAttrs.set(g, Object.keys(g.attributes).join(","));
      }
      if (d?.isInstancedMesh) {
        instBufBytes.meshes += 1;
        if (d.instanceMatrix?.array) instBufBytes.matrix += d.instanceMatrix.array.byteLength;
        if (d.instanceColor?.array) instBufBytes.color += d.instanceColor.array.byteLength;
      }
    }
    const sceneGeoms = new Set(geomBytes.keys());
    let deadOnlyBytes = 0, deadOnlyCount = 0;
    for (const [g, bytes] of deadBytes) if (!sceneGeoms.has(g)) { deadOnlyBytes += bytes; deadOnlyCount += 1; }
    return {
      heapMb: (performance as any).memory ? Math.round(((performance as any).memory.usedJSHeapSize / 1048576) * 10) / 10 : null,
      deadOnlyGeomBytes: deadOnlyBytes,
      deadOnlyGeomCount: deadOnlyCount,
      deadInstancedMeshes: instBufBytes,
      deadSampleAttrs: [...deadAttrs.entries()].slice(0, 5),
      rows: rows.slice(0, 40),
      groupCount: rows.length,
      totalGeomBytes: rows.reduce((s, r) => s + r.bytes, 0),
      uniqueGeometries: geomBytes.size,
      geometryReferences: refCounts.reduce((a, b) => a + b, 0),
      mostShared: Math.max(0, ...refCounts),
      geometriesUsedByMany: refCounts.filter((n) => n > 4).length,
      topGeoms,
      byKind: rows.reduce((acc, r) => { const k = r.key.split("|")[0]; acc[k] = (acc[k] ?? 0) + r.bytes; return acc; }, {} as Record<string, number>),
      byLod: rows.reduce((acc, r) => { const k = r.key.split("|").slice(0, 2).join("|"); acc[k] = (acc[k] ?? 0) + r.bytes; return acc; }, {} as Record<string, number>),
    };
  });
  console.log(JSON.stringify(report, null, 2));
  writeFileSync(resolve(root, "docs/gaming/evidence/copilot/granada", `geom-audit-${preset}-${w}x${h}.json`), JSON.stringify(report, null, 2) + "\n");
  await context.close();
} finally { await browser.close(); served.close(); }
