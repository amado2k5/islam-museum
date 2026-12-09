// The animals one at a time, for the test room (src/room.ts): each kind alone, heading east, at its finest level,
// drawn by the same geometry, skin and shader as in the sea. Nothing here is used by the sea itself.
//
// An animal in the room does not travel. It is held where it is put and its stroke runs with the room's clock, so
// a frozen clock gives one moment of the stroke, the same every time, and a running clock shows it swim in place.
import * as THREE from "three/webgpu";
import type { Medium } from "../optics";
import { FINE, NOSE_Z, buildFish, flankX, outline } from "./fish";
import { Herd } from "./herd";
import { MANTA_EYE, mantaGeometry, mantaMaterial, mantaSkin } from "./manta";
import { fishMaterial } from "./shader";
import { headingQuat } from "./sim";
import { paintSkin } from "./skin";
import { FISH } from "./species";
import { TURTLE_EYE, turtleEyeOut, turtleGeometry, turtleMaterial, turtleSkin } from "./turtle";
import { mixKey } from "./util";

/** The fish the room shows, by their keys in `FISH` (the humphead wrasse is not in the sea yet, and not here). */
const ROOM_FISH = ["sohal", "parrot", "butterfly", "sergeant", "fusilier", "anthias", "chromis"] as const;
export const ANIMALS = ["animal:turtle", ...ROOM_FISH.map((k) => `animal:${k}` as const), "animal:manta"] as const;
export type AnimalName = (typeof ANIMALS)[number];

export interface Specimen {
  group: THREE.Group;
  /** its length as the species gives it (a turtle's carapace, a fish's standard length, a manta's disc width), metres */
  size: number;
  /** how far it reaches from its own origin: ahead, behind, to either side, up and down, metres */
  box: { fore: number; aft: number; half: number; up: number; down: number };
  /** its eye, from its origin: ahead, up and out to the side, metres */
  eye: { fore: number; up: number; out: number };
  /** Put it at a place, heading east (+x), at the moment `time` of its stroke; `shown` false takes it out. */
  set(x: number, y: number, z: number, time: number, shown?: boolean): void;
}

/** The per-animal numbers of one moment of a stroke: the wave's phase, its strength, the bend, the fins' phase. */
type Stroke = (time: number) => [number, number, number, number];

function specimen(name: string, geometry: THREE.BufferGeometry, material: THREE.Material, size: number, eye: Specimen["eye"], stroke: Stroke, look: readonly [number, number, number, number]): Specimen {
  const herd = new Herd(name, [{ geometry, capacity: 1, shadow: true }], material);
  geometry.computeBoundingBox();
  const b = geometry.boundingBox!;
  const box = { fore: b.max.z * size, aft: -b.min.z * size, half: Math.max(b.max.x, -b.min.x) * size, up: b.max.y * size, down: -b.min.y * size };
  const q = [0, 0, 0, 1];
  headingQuat(1, 0, 0, 0, q);
  return {
    group: herd.group,
    size,
    box,
    eye,
    set: (x, y, z, time, shown = true) => {
      herd.begin();
      if (shown) herd.push(0, [x, y, z, size], q, stroke(time), look);
      herd.end();
    },
  };
}

/** Every animal of the room, built once. */
export function specimens(medium: Medium, seed: number): Record<AnimalName, Specimen> {
  const out = {} as Record<AnimalName, Specimen>;
  // the green turtle: an adult, a metre of carapace; a stroke every three seconds or so, at full strength. (At the
  // twelfth second, where the room's clock is held for a picture, the flippers are a little under level, going down.)
  out["animal:turtle"] = specimen("room-turtle", turtleGeometry(0), turtleMaterial(turtleSkin(seed + 101), medium), 1, { fore: TURTLE_EYE.z, up: TURTLE_EYE.y, out: turtleEyeOut() }, (t) => [4.37 + t * 2.0, 1, 0, 3], [0, 1, 1, 0]);
  for (const key of ROOM_FISH) {
    const sp = FISH[key]!;
    const atlas = paintSkin(sp.shape, sp.paint, sp.variants, mixKey(seed, sp.key.length, sp.key.charCodeAt(0)));
    const o = outline(sp.shape);
    const e = sp.shape.eye;
    const eye = { fore: (NOSE_Z - e.t) * sp.length, up: e.y * sp.length, out: flankX(o, e.t, e.y) * sp.length };
    const beat = sp.swim.beat0 + sp.swim.beatPerSpeed * (sp.cruise / sp.length) * 0.5;
    const pec = sp.swim.pecBeat0 + sp.swim.pecPerSpeed * (sp.cruise / sp.length) * 0.5;
    out[`animal:${key}`] = specimen(`room-${key}`, buildFish(sp.shape, FINE, sp.variants), fishMaterial(sp, atlas, medium), sp.length, eye, (t) => [0.9 + t * 2 * Math.PI * beat, 0.5, 0, 0.6 + t * 2 * Math.PI * pec], [0, 1, 1, 0]);
  }
  // the reef manta: three metres across its wings; its eye is on the side of its head, behind a cephalic fin
  const wide = 3;
  out["animal:manta"] = specimen("room-manta", mantaGeometry(0), mantaMaterial(mantaSkin(seed + 202)), wide, { fore: MANTA_EYE.z * wide, up: MANTA_EYE.y * wide, out: (MANTA_EYE.x + MANTA_EYE.r * 0.5) * wide }, (t) => [1.2 + t * 1.3, 0.85, 0, 2], [0, 1, 1, 0]);
  return out;
}
