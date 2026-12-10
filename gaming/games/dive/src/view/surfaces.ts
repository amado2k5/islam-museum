// How a photographed material is laid on a shape that has no map of its own: the ground, a rock, a wall.
//
// A photograph is projected along the three axes of the world and the three are blended by which way the surface
// faces, so a cliff is not smeared and a boulder has no seam. The photograph's relief comes with it: each
// projection carries a normal, and the three are joined to the shape's own normal (the "whiteout" blend).
import type * as THREE from "three/webgpu";
import { abs, dot, float, max, mix, mx_fractal_noise_float, mx_noise_float, normalize, pow, smoothstep, sqrt, texture, vec2, vec3 } from "three/tsl";
import type { Pair } from "./media";
import type { F, V3 } from "./tsl";

export interface Surface {
  colour: V3;
  /** world normal, unit */
  normal: V3;
  rough: F;
}

/** A packed data texel to a tangent normal (x, y from red and green; z worked out). */
function tangent(d: V3, strength: number): V3 {
  const xy = vec2(d.x, d.y).mul(2).sub(1).mul(strength);
  return vec3(xy.x, xy.y, sqrt(max(float(1).sub(dot(xy, xy)), 0.04)));
}

/** Three projections, blended. `p` is the position already multiplied by tiles-per-metre. */
export function triplanar(pair: Pair, p: V3, n: V3, strength = 1, sharp = 5, facing: V3 = n): Surface {
  // (`facing` chooses between the three projections; it is the true face of the surface where the shape's own
  // normal has been smoothed across a steep step, or a wall would be painted from above and smear)
  const w0 = pow(abs(facing), vec3(sharp, sharp, sharp));
  const w = w0.div(w0.x.add(w0.y).add(w0.z));
  const ux = vec2(p.z, p.y);
  const uy = vec2(p.x, p.z);
  const uz = vec2(p.x, p.y);
  const colour = texture(pair.c, ux).rgb.mul(w.x).add(texture(pair.c, uy).rgb.mul(w.y)).add(texture(pair.c, uz).rgb.mul(w.z));
  const dx = texture(pair.n, ux).rgb;
  const dy = texture(pair.n, uy).rgb;
  const dz = texture(pair.n, uz).rgb;
  const tx = tangent(dx, strength);
  const ty = tangent(dy, strength);
  const tz = tangent(dz, strength);
  // each tangent normal is laid over the shape's normal in its own plane, then the three are blended
  const nx = vec3(tx.z.mul(n.x), tx.y.add(n.y), tx.x.add(n.z));
  const ny = vec3(ty.x.add(n.x), ty.z.mul(n.y), ty.y.add(n.z));
  const nz = vec3(tz.x.add(n.x), tz.y.add(n.y), tz.z.mul(n.z));
  const normal = normalize(nx.mul(w.x).add(ny.mul(w.y)).add(nz.mul(w.z)));
  const rough = dx.z.mul(w.x).add(dy.z.mul(w.y)).add(dz.z.mul(w.z));
  return { colour, normal, rough };
}

/** One projection from above, for ground that is nearly level. */
export function planar(pair: Pair, p: V3, n: V3, strength = 1): Surface {
  const uv = vec2(p.x, p.z);
  const d = texture(pair.n, uv).rgb;
  const t = tangent(d, strength);
  return { colour: texture(pair.c, uv).rgb, normal: normalize(vec3(t.x.add(n.x), t.z.mul(n.y), t.y.add(n.z))), rough: d.z };
}

/** A model's own photograph, read with its own map; the normal is left to the caller (it is in the model's tangent space). */
export function mapped(pair: Pair, uv: ReturnType<typeof vec2>): { colour: V3; data: V3 } {
  return { colour: texture(pair.c, uv).rgb, data: texture(pair.n, uv).rgb };
}

/**
 * The grain of reef limestone, finer than its photograph holds (review of 8 December 2026, D07: the rock's
 * photograph goes soft at arm's length): grains the size of coarse sand, and the pin-holes of the worms and
 * sponges that bore into lime, which keep to colonies. It is DIVE's own, by rule, and is drawn only as near as a
 * pixel can hold it. `far` is the distance from the eye in metres. Returns what to multiply the colour by, and a
 * height in metres for the relief.
 */
export function limeGrain(p: V3, far: F): { shade: F; height: F } {
  const near = smoothstep(1.5, 0.5, far);
  const nearest = smoothstep(0.85, 0.32, far);
  // (turned off the world's axes, so that the grain shows no lines along them)
  const q = vec3(p.x.mul(0.8).sub(p.y.mul(0.36)).add(p.z.mul(0.48)), p.x.mul(0.6).add(p.y.mul(0.48)).sub(p.z.mul(0.64)), p.y.mul(0.8).add(p.z.mul(0.6)));
  const grain = mx_noise_float(q.mul(210)).mul(near).mul(0.6).add(mx_noise_float(q.mul(620).add(vec3(3.1, 7.7, 1.9))).mul(nearest).mul(0.4));
  const colony = smoothstep(0.05, 0.45, mx_noise_float(q.mul(6.3).add(vec3(9.2, 1.4, 5.5))));
  const hole = smoothstep(0.5, 0.7, mx_noise_float(q.mul(330).add(vec3(1.7, 4.2, 8.8)))).mul(colony).mul(nearest);
  return { shade: grain.mul(0.2).add(1).mul(float(1).sub(hole.mul(0.6))) as unknown as F, height: grain.mul(0.0006).sub(hole.mul(0.0018)) as unknown as F };
}

/** The brightness of a colour, for keeping a photograph's light and shade while changing its hue. */
export const luma = (c: V3): F => dot(c, vec3(0.2126, 0.7152, 0.0722));

/**
 * What grows on reef rock in the light: the pink and violet crust of coralline algae, in patches, and olive turf
 * on the faces that look up. `stone` is the rock's own colour, `p` a place in the world (so the growth runs on
 * from one rock to the next and onto the ground between them), `up` how far the surface faces the sky.
 */
export function reefGrowth(stone: V3, p: V3, up: F): V3 {
  // Reef rock is almost never bare (the reef's reference board, R4 and R5: docs/gaming/dive/reference-board-reef-2026-12-09.md):
  // olive turf and golden-brown leafy algae cover the faces that look up to the light, pink and mauve coralline crust
  // the shaded and downward ones, and bare limestone shows only in small patches between them.
  const light = luma(stone);
  const crust = smoothstep(0.02, 0.3, mx_fractal_noise_float(p.mul(0.58).add(vec3(7.1, 0, 3.3)), 3, 2, 0.5));
  const violet = smoothstep(0.1, 0.5, mx_noise_float(p.mul(0.21).add(vec3(1.3, 4.4, 9.2))));
  const coralline = mix(vec3(1.25, 0.62, 0.72), vec3(0.84, 0.56, 1.0), violet).mul(light).mul(1.15);
  const shaded = smoothstep(0.6, -0.2, up);
  // (a wall that stands upright is lit from above too, and carries turf, thinner than a ledge)
  const lit = smoothstep(-0.6, 0.5, up);
  const bare = smoothstep(0.25, 0.55, mx_noise_float(p.mul(0.9).add(vec3(5.5, 2.2, 8.1))));
  const turf = smoothstep(-0.45, 0.25, mx_noise_float(p.mul(1.9).add(vec3(3.7, 8.8, 1.1)))).mul(lit).mul(float(1).sub(bare.mul(0.7)));
  const leafy = smoothstep(0.15, 0.5, mx_fractal_noise_float(p.mul(3.1).add(vec3(9.4, 1.7, 6.2)), 2, 2, 0.5)).mul(lit);
  const crusted = mix(stone, coralline, crust.mul(mix(float(0.42), float(0.78), shaded)).mul(float(1).sub(bare.mul(0.6))));
  // (turf is a fur: its tone flickers at the scale of a finger)
  const fur = mx_noise_float(p.mul(14)).mul(0.22).add(1);
  const algae = mix(vec3(0.32, 0.36, 0.12), vec3(0.52, 0.37, 0.12), leafy).mul(light.mul(1.7).add(0.12)).mul(fur);
  return mix(crusted, algae, turf.mul(0.85));
}

export type { THREE };
