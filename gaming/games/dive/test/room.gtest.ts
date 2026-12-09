// The test room (src/room.ts): one asset alone, in the conditions it is judged in before it is trusted in the sea.
// What is tested here is what can be tested without a picture: the room's ground, where the colonies stand, where
// the camera stands, and that each of the review's conditions has its light. Whether a kind passes is judged by eye.
import { describe, expect, it } from "vitest";
import type { Terrain } from "../src/data/terrain";
import { CLOSEST, DOWN, LIGHT_OF, Level, PICTURES, ROOM, THREE_AGES, VIEW_OF, animalViews, hoverOf, nearOf, pieceViews, standings, viewsOf } from "../src/room";
import { PIECES } from "../src/view/court/court";

describe("the test room's ground", () => {
  // (asked as the stage asks any ground)
  const ground: Terrain = new Level(ROOM.floor);
  it("is level sand at one depth, everywhere", () => {
    for (const [x, z] of [[0, 0], [3, 362], [-250, 480], [1e4, -1e4]] as const) {
      expect(ground.height(x, z)).toBe(ROOM.floor);
      expect(ground.rock(x, z)).toBe(0);
      expect(ground.normal(x, z)).toEqual([0, 1, 0]);
    }
  });
  it("is in the shallows, where a diver has daylight and the waves' light", () => {
    expect(ROOM.floor).toBeLessThan(-2);
    expect(ROOM.floor).toBeGreaterThan(-10);
  });
});

describe("the colonies the room shows", () => {
  it("are three of one kind: the greatest, a middling one and the least, each in another colour and shape", () => {
    expect(THREE_AGES.map((a) => a.grown)).toEqual([1, 0.45, 0]);
    expect(new Set(THREE_AGES.map((a) => a.colour)).size).toBe(3);
    expect(new Set(THREE_AGES.map((a) => a.variant)).size).toBe(3);
  });
  it("stand clear of one another, the oldest in the middle", () => {
    for (const wide of [[2.6, 1.7, 0.9], [0.3, 0.2, 0.1], [1, 1, 1], [0.05, 3, 0.4]] as const) {
      const [old, mid, young] = standings(wide);
      expect(old.dx).toBe(0);
      expect(mid.dx).toBeLessThan(0);
      expect(young.dx).toBeGreaterThan(0);
      // the water between two neighbours: a hand's breadth and more
      expect(old.dx - old.wide / 2 - (mid.dx + mid.wide / 2)).toBeGreaterThanOrEqual(0.25 - 1e-9);
      expect(young.dx - young.wide / 2 - (old.dx + old.wide / 2)).toBeGreaterThanOrEqual(0.25 - 1e-9);
      expect([old.wide, mid.wide, young.wide]).toEqual([...wide]);
    }
  });
});

describe("where the camera stands", () => {
  const aspect = 16 / 9;
  const half = Math.atan(Math.tan((31 * Math.PI) / 180) * aspect);
  for (const [wide, tall] of [[[2.6, 1.7, 0.9], 0.5], [[0.3, 0.2, 0.1], 0.25], [[0.7, 0.45, 0.2], 1.6], [[1.2, 0.8, 0.4], 0.05]] as const) {
    const stand = standings(wide);
    const views = viewsOf(stand, tall, aspect);
    it(`is south of the colonies looking north, over the sand (widths ${wide.join(", ")}; ${tall} m tall)`, () => {
      for (const v of Object.values(views)) {
        expect(v.z).toBeGreaterThan(ROOM.z);
        expect(v.yaw).toBe(0);
        expect(v.y).toBeGreaterThan(ROOM.floor + 0.15);
        // (it looks at the colony, a little down or level: never at the sky)
        expect(v.pitch).toBeLessThanOrEqual(0.05);
        expect(v.pitch).toBeGreaterThan(-1.2);
      }
    });
    it(`looks down on the oldest from over it, from an arm's length or as far as takes it in (widths ${wide.join(", ")}; ${tall} m tall)`, () => {
      const v = views.above;
      expect(v.pitch).toBeCloseTo(-DOWN, 9);
      expect(v.x).toBeCloseTo(ROOM.x + stand[0].dx, 9);
      // the eye is above the top of the colony, and no nearer the point it looks at than an arm's length
      expect(v.y).toBeGreaterThan(ROOM.floor + tall);
      const aim = ROOM.floor + tall * 0.6;
      const away = Math.hypot(v.y - aim, v.z - ROOM.z);
      expect(away).toBeGreaterThanOrEqual(0.7 - 1e-9);
      // (and the line of sight meets the middle of the colony)
      expect(Math.atan2(aim - v.y, v.z - ROOM.z)).toBeCloseTo(-DOWN, 9);
      // far enough that the colony's breadth is within the picture
      expect(Math.atan2(stand[0].wide / 2, away)).toBeLessThan(half);
    });
    it(`takes in all three in the whole view, and the top of the tallest (widths ${wide.join(", ")}; ${tall} m tall)`, () => {
      const v = views.whole;
      const back = v.z - ROOM.z;
      for (const s of stand)
        for (const edge of [s.dx - s.wide / 2, s.dx + s.wide / 2]) {
          // the edge nearest the camera is the one that subtends most: half the colony's width nearer than its middle
          const near = Math.max(0.05, back - s.wide / 2);
          expect(Math.abs(Math.atan2(ROOM.x + edge - v.x, near))).toBeLessThan(half);
        }
      const up = Math.atan2(ROOM.floor + tall - v.y, back) - v.pitch;
      expect(up).toBeLessThan((31 * Math.PI) / 180);
    });
    it(`comes to an arm's length of the oldest, and then as near as an eye can focus (widths ${wide.join(", ")})`, () => {
      const front = ROOM.z + stand[0].wide / 2;
      expect(views.arm.z - front).toBeCloseTo(0.7, 6);
      expect(views.close.z - front).toBeCloseTo(0.3, 6);
      // (the view of all three has no fixed distance: three small colonies are framed from nearer than an arm's length)
      expect(views.whole.z - ROOM.z).toBeGreaterThanOrEqual(0.6);
    });
  }
});

describe("the conditions an asset is judged in", () => {
  it("are the four of the review record and two more, each with a light and a view of its own", () => {
    expect([...PICTURES]).toEqual(["studio", "shallow", "lamp", "close", "close-studio", "above"]);
    // plain light with no water; the light of the shallows; the lamp alone; very close (in the sea, and in plain
    // light raked across the face, which is what shows relief and gloss); and from above in the shallows
    expect(LIGHT_OF).toEqual({ studio: "studio", shallow: "sea", lamp: "night", close: "sea", "close-studio": "raked", above: "sea" });
    expect(VIEW_OF.above).toBe("above");
    expect(VIEW_OF.studio).toBe("whole");
    expect(VIEW_OF.shallow).toBe("whole");
    expect(VIEW_OF.lamp).toBe("arm");
    expect(VIEW_OF.close).toBe("close");
    expect(VIEW_OF["close-studio"]).toBe("close");
  });
});

describe("where the camera stands for a piece of the court", () => {
  // (a column: narrow and tall, its capital the detail; and a length of wall with a cornice that stands out from it)
  type Shown = Parameters<typeof pieceViews>[0];
  const column: Shown = { wide: 0.5, tall: 2.66, detail: { y: 2.37, out: 0.18 }, aslant: { yaw: 38, pitch: 24, far: 0.75 } };
  const cornice: Shown = { wide: 2.6, tall: 2.42, detail: { y: 1.9, out: 0.34 }, aslant: { yaw: 25, pitch: 48, far: 0.9 } };
  // (and one sample in a row of samples: the detail is off to one side of the piece's middle, and is looked at from the other side)
  const sample: Shown = { wide: 4.34, tall: 0.72, detail: { y: 0.42, out: 0.035, x: -1.86 }, aslant: { yaw: -58, pitch: 6, far: 0.9 } };

  it("names the four pieces the review asked for (a capital, a bay, a plaster panel, a run of muqarnas), the instrument, shut and open, and the row of materials", () => {
    expect([...PIECES]).toEqual([
      "court:capital", "court:bay", "court:panel", "court:muqarnas", "court:astrolabe", "court:astrolabe-open",
      // the review's seventh task: every material of the sea side by side under one light, then its metals and its stones close
      "court:materials", "court:metals", "court:stones",
    ]);
  });

  for (const [name, piece] of [["a column", column], ["a cornice", cornice], ["one sample of a row", sample]] as const) {
    const east = piece.detail.x ?? 0;
    it(`takes in the whole of ${name}, and comes to its detail at an arm's length and at a hand's`, () => {
      const views = pieceViews(piece, 16 / 9);
      const fov = (62 * Math.PI) / 180;
      // the whole: level with its middle, far enough that neither its height nor its breadth leaves the picture
      const back = views.whole.z - ROOM.z - piece.detail.out;
      expect(views.whole.y - ROOM.floor).toBeCloseTo(piece.tall / 2, 6);
      expect(Math.tan(fov / 2) * back).toBeGreaterThan(piece.tall / 2);
      expect(Math.tan(fov / 2) * (16 / 9) * back).toBeGreaterThan(piece.wide / 2);
      // the detail: square on, level with it, from in front of its face
      for (const [view, off] of [[views.arm, 0.7], [views.close, 0.3]] as const) {
        expect(view.x).toBeCloseTo(ROOM.x + east, 9);
        expect(view.y - ROOM.floor).toBeCloseTo(piece.detail.y, 6);
        expect(view.z - ROOM.z - piece.detail.out).toBeCloseTo(off, 6);
        expect(view.pitch).toBe(0);
      }
    });

    it(`looks at the detail of ${name} aslant, from below, from as far off as it says`, () => {
      const v = pieceViews(piece, 16 / 9).above;
      const eye = [v.x - ROOM.x - east, v.y - ROOM.floor - piece.detail.y, v.z - ROOM.z - piece.detail.out];
      expect(Math.hypot(...eye)).toBeCloseTo(piece.aslant.far, 6);
      expect(eye[1]).toBeLessThan(0);
      expect(eye[2]).toBeGreaterThan(0);
      // the line it looks down passes through the detail
      const look = [Math.sin(v.yaw) * Math.cos(v.pitch), Math.sin(v.pitch), -Math.cos(v.yaw) * Math.cos(v.pitch)];
      for (let i = 0; i < 3; i++) expect(eye[i]! + look[i]! * piece.aslant.far).toBeCloseTo(0, 6);
    });
  }
});

describe("where the camera stands for an animal", () => {
  // three animals of the sizes the room shows, each heading east from its own origin: a damselfish of eight
  // centimetres, a surgeonfish of thirty, a turtle of a metre with its flippers out
  const fish = (size: number) => ({ size, box: { fore: 0.36 * size, aft: 0.95 * size, half: 0.07 * size, up: 0.36 * size, down: 0.33 * size }, eye: { fore: 0.19 * size, up: 0.1 * size, out: 0.06 * size } });
  const animals = { "a damselfish": fish(0.08), "a surgeonfish": fish(0.3), "a turtle": { size: 1, box: { fore: 0.72, aft: 0.62, half: 0.74, up: 0.2, down: 0.16 }, eye: { fore: 0.62, up: -0.01, out: 0.07 } } };
  const fov = (62 * Math.PI) / 180;
  const aspect = 16 / 9;
  /** the sea's own camera draws nothing nearer than this (stage.ts) */
  const NEAR = 0.12;

  it("comes no nearer than a visitor can in the sea", () => {
    expect(CLOSEST).toBeGreaterThan(NEAR);
    expect(CLOSEST).toBeLessThanOrEqual(0.3);
  });

  for (const [name, a] of Object.entries(animals)) {
    const v = animalViews(a, aspect);
    const origin = { x: ROOM.x, y: ROOM.floor + hoverOf(a), z: ROOM.z };

    it(`hangs ${name} clear of the sand`, () => {
      expect(hoverOf(a) - a.box.down).toBeGreaterThanOrEqual(0.25 - 1e-9);
    });

    it(`takes in the whole of ${name} from its side, level with its middle`, () => {
      const back = v.whole.z - (origin.z + a.box.half);
      expect(back).toBeGreaterThanOrEqual(CLOSEST - 1e-9);
      expect(Math.tan(fov / 2) * aspect * back).toBeGreaterThanOrEqual((a.box.fore + a.box.aft) / 2);
      expect(Math.tan(fov / 2) * back).toBeGreaterThanOrEqual((a.box.up + a.box.down) / 2);
      expect(v.whole.x).toBeCloseTo(origin.x + (a.box.fore - a.box.aft) / 2, 9);
      expect(v.whole.y).toBeCloseTo(origin.y + (a.box.up - a.box.down) / 2, 9);
      expect(v.whole.pitch).toBe(0);
    });

    it(`comes to the eye of ${name} at an arm's length, and then as near as the sea lets a visitor come`, () => {
      for (const [view, off] of [[v.arm, 0.7], [v.close, nearOf(a)]] as const) {
        expect(view.x).toBeCloseTo(origin.x + a.eye.fore, 9);
        expect(view.y).toBeCloseTo(origin.y + a.eye.up, 9);
        expect(view.z - (origin.z + a.eye.out)).toBeCloseTo(off, 9);
      }
      expect(nearOf(a)).toBeGreaterThanOrEqual(CLOSEST);
      expect(nearOf(a)).toBeLessThanOrEqual(0.3);
    });

    it(`meets ${name} from ahead and above, looking back along it, its head not cut by the camera`, () => {
      const c = v.above;
      expect(c.x).toBeGreaterThan(origin.x + (a.box.fore - a.box.aft) / 2);
      expect(c.y).toBeGreaterThan(origin.y);
      expect(c.z).toBeGreaterThan(origin.z);
      expect(c.pitch).toBeLessThan(0);
      const look = [Math.sin(c.yaw) * Math.cos(c.pitch), Math.sin(c.pitch), -Math.cos(c.yaw) * Math.cos(c.pitch)];
      // how far ahead of the camera, along its own line of sight, the animal's nose and its near flank are
      for (const p of [[origin.x + a.box.fore, origin.y, origin.z], [origin.x + a.eye.fore, origin.y + a.eye.up, origin.z + a.box.half]] as const) {
        const depth = (p[0] - c.x) * look[0]! + (p[1] - c.y) * look[1]! + (p[2] - c.z) * look[2]!;
        expect(depth).toBeGreaterThan(NEAR);
      }
    });
  }
});
