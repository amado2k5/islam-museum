// The pure rules of DIVE's marine life: the body curves, the shared surge, and the heading of an animal.
import { describe, expect, it } from "vitest";
import { headingQuat } from "../src/view/life/sim";
import { SURGE_PERIOD, curve, surge } from "../src/view/life/util";
import { gillAt, outline, rayAt, rayOf } from "../src/view/life/fish";
import { MANTA_EYE, mantaGeometry } from "../src/view/life/manta";
import { finRayLine, hash1, scaleCell } from "../src/view/life/skin";
import { DEPTHS, SKIN } from "../src/view/life/life";
import { FISH } from "../src/view/life/species";
import { TURTLE, TURTLE_EYE, TURTLE_HEAD, carapacePoint, dome, limbLength, outAt, rim, scuteAt, turtleEyeOut, turtleGeometry, underY } from "../src/view/life/turtle";

function rotate(q: ArrayLike<number>, v: [number, number, number]): [number, number, number] {
  const [x, y, z, w] = [q[0]!, q[1]!, q[2]!, q[3]!];
  const [vx, vy, vz] = v;
  const tx = 2 * (y * vz - z * vy), ty = 2 * (z * vx - x * vz), tz = 2 * (x * vy - y * vx);
  return [vx + w * tx + (y * tz - z * ty), vy + w * ty + (z * tx - x * tz), vz + w * tz + (x * ty - y * tx)];
}

describe("life rules", () => {
  it("a body curve passes through its knots and does not overshoot between them", () => {
    const f = curve([[0, 0], [0.3, 1], [0.7, 1], [1, 0]]);
    expect(f(0)).toBeCloseTo(0, 6);
    expect(f(0.3)).toBeCloseTo(1, 6);
    expect(f(1)).toBeCloseTo(0, 6);
    for (let x = 0; x <= 1; x += 0.01) expect(f(x)).toBeLessThanOrEqual(1 + 1e-9);
  });

  it("the surge is gentle, the same at the same time, and drifts on the whole toward the reef", () => {
    const a = surge(12, { x: 0, z: 0 });
    expect(surge(12, { x: 0, z: 0 })).toEqual(a);
    let mean = 0, peak = 0;
    const n = 2000;
    for (let k = 0; k < n; k++) {
      const s = surge((k / n) * SURGE_PERIOD * 61, { x: 0, z: 0 });
      mean += s.z / n;
      peak = Math.max(peak, Math.hypot(s.x, s.z));
    }
    expect(mean).toBeLessThan(0);
    expect(peak).toBeLessThan(0.25);
  });

  it("an animal's heading turns its nose (+Z) to where it swims", () => {
    const q = new Float32Array(4);
    for (const h of [[1, 0, 0], [0, 0, -1], [0.6, 0.3, 0.74]] as const) {
      const n = Math.hypot(...h);
      headingQuat(h[0] / n, h[1] / n, h[2] / n, 0, q);
      const v = rotate(q, [0, 0, 1]);
      expect(v[0]).toBeCloseTo(h[0] / n, 4);
      expect(v[1]).toBeCloseTo(h[1] / n, 4);
      expect(v[2]).toBeCloseTo(h[2] / n, 4);
    }
  });
});

describe("the green turtle's carapace", () => {
  // sample the shell seen from above on a fine grid, inside the rim
  const seen = new Map<string, number>();
  const seams: number[] = [];
  for (let x = -0.45; x <= 0.45; x += 0.006)
    for (let z = -0.5; z <= 0.5; z += 0.006) {
      if (Math.hypot(x, z) > rim(Math.atan2(x, z)) * 0.995) continue;
      const s = scuteAt(x, z);
      seen.set(`${s.kind}:${s.index}`, (seen.get(`${s.kind}:${s.index}`) ?? 0) + 1);
      seams.push(s.seam);
    }
  const kinds = (k: string) => [...seen.keys()].filter((key) => key.startsWith(k + ":")).map((key) => +key.split(":")[1]!);
  it("has five vertebrals down the middle", () => {
    expect(kinds("vertebral").sort((a, b) => a - b)).toEqual([1, 2, 3, 4, 5]);
  });
  it("has four costals on each side", () => {
    expect(kinds("costal").sort((a, b) => a - b)).toEqual([-4, -3, -2, -1, 1, 2, 3, 4]);
  });
  it("has marginals all round the rim, the nuchal among them", () => {
    const m = kinds("marginal");
    expect(m).toContain(0);
    expect(m.length).toBeGreaterThanOrEqual(24);
  });
  it("is never across a seam", () => {
    expect(Math.min(...seams)).toBeGreaterThanOrEqual(-1e-9);
  });
  it("is mirrored left and right", () => {
    for (const [x, z] of [[0.15, 0.1], [0.3, -0.2], [0.05, -0.3]] as const) {
      const a = scuteAt(x, z), b = scuteAt(-x, z);
      expect(a.kind).toBe(b.kind);
      expect(Math.abs(a.seam - b.seam)).toBeLessThan(1e-9);
    }
  });
});

describe("fish scales", () => {
  it("hash1 stays in [0, 1)", () => {
    for (let i = -500; i < 500; i++) {
      const h = hash1(i * 0.37);
      expect(h).toBeGreaterThanOrEqual(0);
      expect(h).toBeLessThan(1);
    }
  });
  it("gives the same cell for the same point", () => {
    expect(scaleCell(0.31, 0.04, 0.02)).toEqual(scaleCell(0.31, 0.04, 0.02));
  });
  it("does not line its rows up into a grid", () => {
    // the column offset of row k against row 0 at the same t: a grid would give the same few values (0 and 1/2)
    const offs = new Set<number>();
    for (let k = 1; k < 12; k++) {
      const a = scaleCell(0.2, 0, 0.02), b = scaleCell(0.2, k * 0.02 * 0.72 + 0.001, 0.02);
      offs.add(+(((b.sx - a.sx) % 1 + 1) % 1).toFixed(2));
    }
    expect(offs.size).toBeGreaterThan(4);
  });
});

/** every vertex of a built animal is a real place with a real normal, and it is the same on both sides */
function sound(g: { getAttribute(name: string): { array: ArrayLike<number>; count: number }; index: { count: number } | null }): { triangles: number; span: number[] } {
  const p = g.getAttribute("position"), n = g.getAttribute("normal");
  const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < p.count; i++) {
    for (let k = 0; k < 3; k++) {
      const v = p.array[i * 3 + k]!;
      expect(Number.isFinite(v)).toBe(true);
      lo[k] = Math.min(lo[k]!, v);
      hi[k] = Math.max(hi[k]!, v);
    }
    expect(Math.hypot(n.array[i * 3]!, n.array[i * 3 + 1]!, n.array[i * 3 + 2]!)).toBeCloseTo(1, 3);
  }
  expect(lo[0]).toBeCloseTo(-hi[0]!, 5);
  return { triangles: g.index!.count / 3, span: [hi[0]! - lo[0]!, hi[1]! - lo[1]!, hi[2]! - lo[2]!] };
}

describe("the green turtle's body", () => {
  it("is deep: a dome over the plane of its rim and a plastron under it", () => {
    expect(dome(0)).toBeCloseTo(TURTLE.high, 9);
    expect(dome(1)).toBe(0);
    for (let i = 1; i <= 40; i++) expect(dome(i / 40)).toBeLessThanOrEqual(dome((i - 1) / 40));
    expect(underY(0, 0)).toBeCloseTo(-TURTLE.deep, 9);
    // (a green turtle is about a third of its carapace's length deep, or a little more)
    expect(TURTLE.high + TURTLE.deep).toBeGreaterThan(0.3);
    expect(TURTLE.high + TURTLE.deep).toBeLessThan(0.42);
  });
  it("lays its plates out by the length of its own surface, so none is stretched where the shell is steep", () => {
    expect(outAt(0)).toBe(0);
    expect(outAt(1)).toBeCloseTo(1, 9);
    const steps: number[] = [];
    let last = carapacePoint(Math.PI / 2, 0);
    for (let i = 1; i <= 20; i++) {
      expect(outAt(i / 20)).toBeGreaterThan(outAt((i - 1) / 20));
      const p = carapacePoint(Math.PI / 2, i / 20);
      steps.push(Math.hypot(p[0] - last[0], p[1] - last[1], p[2] - last[2]));
      last = p;
    }
    expect(Math.max(...steps) / Math.min(...steps)).toBeLessThan(1.05);
  });
  it("is closed underneath: the underside lies below the carapace everywhere and meets it at the rim", () => {
    for (let j = 0; j < 36; j++) {
      const u = (j / 36) * Math.PI * 2;
      for (const rho of [0, 0.3, 0.6, 0.85, 0.97]) {
        const p = carapacePoint(u, rho);
        expect(underY(p[0], p[2])).toBeLessThan(p[1]);
      }
      const edge = carapacePoint(u, 1);
      expect(Math.hypot(edge[0], edge[2])).toBeCloseTo(rim(u), 9);
      // (the rim is blunt: at most two centimetres thick on a metre of shell, thickest over the tail)
      expect(Math.abs(edge[1] - underY(edge[0], edge[2]))).toBeLessThan(0.02);
    }
  });
  it("carries its head ahead of the shell on a short neck, an eye on each side of it", () => {
    expect(TURTLE_EYE.z).toBeGreaterThan(rim(0));
    expect(TURTLE_EYE.z - rim(0)).toBeLessThan(TURTLE_HEAD.long);
    expect(turtleEyeOut()).toBeGreaterThan(0.03);
    expect(turtleEyeOut()).toBeLessThan(TURTLE_HEAD.wide / 2 + 0.012);
    // (the head is about a seventh of the carapace's length wide, and longer than it is wide)
    expect(TURTLE_HEAD.wide).toBeGreaterThan(0.11);
    expect(TURTLE_HEAD.wide).toBeLessThan(0.17);
    expect(TURTLE_HEAD.long).toBeGreaterThan(TURTLE_HEAD.wide);
  });
  it("has fore-flippers more than half as long as its shell, and rear ones about half of those", () => {
    expect(limbLength("fore")).toBeGreaterThan(0.55);
    expect(limbLength("fore")).toBeLessThan(0.72);
    expect(limbLength("rear") / limbLength("fore")).toBeGreaterThan(0.4);
    expect(limbLength("rear") / limbLength("fore")).toBeLessThan(0.65);
  });
  it("is built whole at each of its three finenesses, the same on both sides", () => {
    const built = ([0, 1, 2] as const).map((level) => sound(turtleGeometry(level)));
    expect(built[0]!.triangles).toBeGreaterThan(built[1]!.triangles * 4);
    expect(built[1]!.triangles).toBeGreaterThan(built[2]!.triangles * 3);
    for (const b of built) {
      // wider across its flippers than it is long, and as deep as its measures say
      expect(b.span[0]).toBeGreaterThan(b.span[2]!);
      expect(b.span[1]).toBeGreaterThan(TURTLE.high + TURTLE.deep - 0.02);
      expect(b.span[1]).toBeLessThan(TURTLE.high + TURTLE.deep + 0.03);
    }
  });
});

describe("a fish's gill cover and fins", () => {
  it("curves the gill cover's edge back at mid-height and forward toward the nape and the throat", () => {
    expect(gillAt(0.26, 0)).toBe(0.26);
    for (const yr of [-0.9, -0.5, 0.5, 0.9]) expect(gillAt(0.26, yr)).toBeLessThan(0.26);
    expect(gillAt(0.26, 0.9)).toBeLessThan(gillAt(0.26, 0.5));
  });
  it("counts a fin's rays as the species has them, the spines sharing the front of the base", () => {
    for (const sp of Object.values(FISH)) {
      for (const fin of [sp.shape.dorsal, sp.shape.anal]) {
        expect(rayAt(fin, 0)).toBe(0);
        expect(rayAt(fin, 1)).toBeCloseTo(fin.spines + fin.rays, 9);
        if (fin.spines > 0) expect(rayAt(fin, fin.spineEnd)).toBeCloseTo(fin.spines, 9);
        for (let i = 1; i <= 50; i++) expect(rayAt(fin, i / 50)).toBeGreaterThan(rayAt(fin, (i - 1) / 50));
      }
      expect(rayOf(sp.shape, 2, 1)).toBe(sp.shape.caudal.rays);
      expect(rayOf(sp.shape, 3, 1)).toBe(sp.shape.pectoral.rays);
      expect(rayOf(sp.shape, 4, 1)).toBe(sp.shape.pelvic.rays);
    }
  });
  it("paints a ray where its relief stands: at the middle of each count, none between two", () => {
    const s = FISH.sohal!.shape;
    const d = s.dorsal;
    // the third spine, and the gap between the third and the fourth
    expect(finRayLine(s, 0, (2.5 / d.spines) * d.spineEnd)).toBe(1);
    expect(finRayLine(s, 0, (3 / d.spines) * d.spineEnd)).toBe(0);
    // the tenth soft ray of the tail
    expect(finRayLine(s, 2, 9.5 / s.caudal.rays)).toBe(1);
    expect(finRayLine(s, 2, 10 / s.caudal.rays)).toBe(0);
  });
});

describe("the sohal surgeonfish", () => {
  const s = FISH.sohal!.shape;
  const o = outline(s);
  it("has the fin counts of its species", () => {
    expect([s.dorsal.spines, s.dorsal.rays]).toEqual([9, 30]);
    expect([s.anal.spines, s.anal.rays]).toEqual([3, 28]);
    expect(s.caudal.shape).toBe("lunate");
  });
  it("is a deep oval, about half as deep as it is long, and thin", () => {
    let deep = 0, wide = 0;
    for (let i = 0; i <= 100; i++) {
      deep = Math.max(deep, o.up(i / 100) + o.down(i / 100));
      wide = Math.max(wide, 2 * o.w(i / 100));
    }
    expect(deep).toBeGreaterThan(0.44);
    expect(deep).toBeLessThan(0.54);
    expect(wide).toBeLessThan(deep / 3);
  });
  it("has a steep forehead over a small mouth set low, and its eye high on the head", () => {
    expect(s.mouthY).toBeLessThan(0);
    // a twelfth of its length back from the snout, the forehead has risen far more than the chin has dropped
    const t = 0.08;
    const rise = o.c(t) + o.up(t) - s.mouthY;
    const drop = s.mouthY - (o.c(t) - o.down(t));
    expect(rise).toBeGreaterThan(2 * drop);
    expect(drop).toBeGreaterThan(0);
    expect(s.eye.y).toBeGreaterThan(0.5 * (o.c(s.eye.t) + o.up(s.eye.t)) - 0.02);
    expect(s.eye.y + s.eye.r).toBeLessThan(o.c(s.eye.t) + o.up(s.eye.t));
  });
});

describe("the reef manta", () => {
  it("has an eye on each side of its head, outside the cephalic fins", () => {
    expect(MANTA_EYE.x).toBeGreaterThan(0.07);
    expect(MANTA_EYE.x).toBeLessThan(0.14);
    expect(MANTA_EYE.z).toBeGreaterThan(0.15);
  });
  it("is built whole at each of its three finenesses, the same on both sides, as wide as its measure", () => {
    const built = ([0, 1, 2] as const).map((level) => sound(mantaGeometry(level)));
    expect(built[0]!.triangles).toBeGreaterThan(built[1]!.triangles * 2);
    expect(built[1]!.triangles).toBeGreaterThan(built[2]!.triangles * 2);
    for (const b of built) expect(b.span[0]).toBeCloseTo(1, 2);
  });
});

describe("the fishes by depth", () => {
  it("keeps the fishes of the reef's top above the fishes of the deeper slope", () => {
    // the sergeants and the chromis leave off first, then the butterflyfish; the bannerfish begins above where
    // the butterflyfish ends, so the two share the middle slope; the bigeyes and the barracuda are deeper still
    expect(DEPTHS.sergeant).toBeGreaterThan(DEPTHS.chromis);
    expect(DEPTHS.chromis).toBeGreaterThan(DEPTHS.butterfly);
    expect(DEPTHS.banner).toBeGreaterThan(DEPTHS.butterfly);
    expect(DEPTHS.bigeye).toBeLessThan(DEPTHS.banner);
    expect(DEPTHS.barracuda).toBeLessThan(DEPTHS.bigeye);
    for (const d of Object.values(DEPTHS)) expect(d).toBeLessThan(-10);
    // the flashlight fish is the deepest of all: out only where the sea is dark as night; the needlefish keep to the top
    expect(DEPTHS.flashlight).toBeLessThan(DEPTHS.barracuda);
    expect(DEPTHS.flashlight).toBeLessThan(-40);
    expect(SKIN.least).toBeGreaterThan(0.5);
    expect(SKIN.most).toBeLessThan(3);
    const [flashlight, needle] = [FISH.flashlight!, FISH.needle!];
    expect(flashlight.name).toContain("Photoblepharon steinitzi");
    expect(needle.name).toContain("Tylosurus choram");
    expect(flashlight.glow).toBeDefined();
    expect(flashlight.length).toBeLessThan(0.15);
    expect(needle.length).toBeGreaterThan(0.4);
    for (const sp of Object.values(FISH)) if (sp.key !== "flashlight") expect(sp.glow).toBeUndefined();
  });

  it("has the three fishes of the deeper slope, each the size of its kind", () => {
    const [banner, bigeye, barracuda] = [FISH.banner!, FISH.bigeye!, FISH.barracuda!];
    expect(banner.name).toContain("Heniochus intermedius");
    expect(bigeye.name).toContain("Priacanthus hamrur");
    expect(barracuda.name).toContain("Sphyraena qenie");
    expect(banner.length).toBeGreaterThan(0.12);
    expect(banner.length).toBeLessThan(0.25);
    expect(bigeye.length).toBeGreaterThan(0.2);
    expect(bigeye.length).toBeLessThan(0.45);
    expect(barracuda.length).toBeGreaterThan(0.6);
    expect(barracuda.length).toBeLessThan(1.4);
    // a barracuda is long and low, a bannerfish tall: the body's greatest depth as a share of its length
    const deep = (sp: (typeof FISH)[string]) => { const o = outline(sp.shape); return Math.max(...Array.from({ length: 41 }, (_, i) => o.up(i / 40) + o.down(i / 40))); };
    expect(deep(barracuda)).toBeLessThan(0.2);
    expect(deep(banner)).toBeGreaterThan(deep(bigeye));
    expect(deep(bigeye)).toBeGreaterThan(deep(barracuda) * 1.5);
    // the bigeye is red, as its kind is
    const [r, g, b] = bigeye.paint.body(0.5, 0.3, 0, outline(bigeye.shape));
    expect(r).toBeGreaterThan(g * 1.5);
    expect(r).toBeGreaterThan(b * 1.5);
  });
});
