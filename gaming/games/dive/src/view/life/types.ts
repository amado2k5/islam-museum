// What the sea's animals are given to live in, and what the page asks of them.
import type * as THREE from "three/webgpu";
import type { Terrain } from "../../data/terrain";
import type { Medium } from "../optics";
import type { Quality } from "../stage";

/** Something solid an animal must swim round: a rock, a column. A sphere is near enough. */
export interface Obstacle {
  x: number;
  y: number;
  z: number;
  r: number;
}
/** A place animals belong to: the top of a coral head, a spur, the wall, the court, open sand. */
export interface Home {
  x: number;
  /** the height of its top, metres (negative: under the sea) */
  y: number;
  z: number;
  /** its radius on the ground */
  r: number;
  kind: "head" | "spur" | "wall" | "court" | "sand";
}
export interface LifeContext {
  terrain: Terrain;
  seed: number;
  medium: Medium;
  quality: Quality;
  /** the solid things within `r` metres of a point on the map (rocks today; the court's columns later) */
  obstacles(x: number, z: number, r: number): Obstacle[];
  /** the places within `r` metres of a point on the map where animals live */
  homes(x: number, z: number, r: number): Home[];
  /** sheltered water among old stones where a shoal rests by day: its middle, its radius, its depth and how many */
  shelters?: Shelter[];
}
export interface Shelter {
  x: number;
  y: number;
  z: number;
  r: number;
  deep: number;
  count: number;
}
export interface Eye {
  x: number;
  y: number;
  z: number;
  /** unit vector the diver looks along */
  fx: number;
  fy: number;
  fz: number;
}
export interface LifeLayer {
  readonly group: THREE.Group;
  /** `dt` seconds since the last call (0 while the sea is frozen for a photograph), `time` the sea's own clock */
  update(dt: number, time: number, eye: Eye): void;
  info(): Record<string, unknown>;
}
