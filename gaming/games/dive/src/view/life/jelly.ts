// The moon jellyfish, Aurelia aurita: a clear saucer of a bell with four horseshoe gonads seen through it, a fringe
// of short fine tentacles round its margin, four frilled oral arms hanging from its middle.
//
// Units are the bell's radius (1; a moon jelly is twenty to thirty centimetres across). It swims by pulsing: the
// bell closes quickly, pushing water out under its margin, and opens again slowly; the margin curls in as it
// closes, the tentacles flare and then trail.
import * as THREE from "three/webgpu";
import { Fn, abs, attribute, dot, float, fract, length, max, mix, normalLocal, normalGeometry, normalize, positionGeometry, positionWorld, sin, smoothstep, step, texture, vec2, vec3, vec4, normalWorld, cameraPosition } from "three/tsl";
import type { F, V3, V4 } from "../tsl";
import { Builder } from "./fish";
import { inst, rotateQ } from "./shader";
import { mixc } from "./skin";
import { clamp, noise2, smooth } from "./util";

const BELL = 0, FRINGE = 1, ARM = 2;
const H = 0.42;
const bellY = (r: number) => H * Math.pow(Math.max(0, 1 - r * r), 0.62);
const topUV = (x: number, z: number): [number, number] => [clamp(x * 0.5 + 0.5, 0.002, 0.998), clamp(z * 0.5 + 0.5, 0.002, 0.998)];

export function jellyGeometry(level: 0 | 1 | 2): THREE.BufferGeometry {
  const b = new Builder();
  const around = [56, 24, 10][level]!;
  const rings = [12, 6, 3][level]!;
  // ---- the bell
  let first = b.idx.length;
  const apex = b.vert([0, H, 0], topUV(0, 0), BELL, 0);
  const starts: number[] = [];
  for (let i = 1; i <= rings; i++) {
    const r = (i / rings) ** 0.85;
    starts.push(b.count);
    for (let j = 0; j < around; j++) {
      const a = (j / around) * Math.PI * 2;
      // the margin is scalloped into eight lobes
      const scallop = i === rings ? 1 - 0.025 * Math.abs(Math.sin(a * 4)) : 1;
      const x = Math.cos(a) * r * scallop;
      const z = Math.sin(a) * r * scallop;
      b.vert([x, bellY(r) - (i === rings ? 0.02 : 0), z], topUV(x, z), BELL, r);
    }
  }
  for (let j = 0; j < around; j++) b.tri(apex, starts[0]! + ((j + 1) % around), starts[0]! + j);
  for (let i = 0; i < rings - 1; i++)
    for (let j = 0; j < around; j++) {
      const j1 = (j + 1) % around;
      const a0 = starts[i]! + j, a1 = starts[i]! + j1, c0 = starts[i + 1]! + j, c1 = starts[i + 1]! + j1;
      b.tri(a0, a1, c0);
      b.tri(a1, c1, c0);
    }
  b.normals(first);
  // ---- the fringe of tentacles: fine ribbons from the margin
  const count = [120, 40, 0][level]!;
  if (count) {
    first = b.idx.length;
    for (let k = 0; k < count; k++) {
      const a = ((k + 0.5) / count) * Math.PI * 2;
      const cx = Math.cos(a), cz = Math.sin(a);
      const root = [cx * 0.99, -0.02, cz * 0.99];
      const len = 0.08 + 0.09 * ((k * 7919) % 13) / 13;
      const w = 0.0035;
      const seg = level === 0 ? 4 : 2;
      const start = b.count;
      for (let i = 0; i <= seg; i++) {
        const v = i / seg;
        // hanging down and a little out, then curving under
        const out = 0.04 * v - 0.05 * v * v;
        const px = cx * (0.99 + out), pz = cz * (0.99 + out), py = -0.02 - len * v;
        for (const s of [-1, 1]) b.vert([px - cz * w * s, py, pz + cx * w * s], [0.5 + cx * 0.49, 0.5 + cz * 0.49], FRINGE, v, 0, root, [cx, 0, cz]);
      }
      for (let i = 0; i < seg; i++) {
        const a0 = start + i * 2;
        b.tri(a0, a0 + 1, a0 + 2);
        b.tri(a0 + 1, a0 + 3, a0 + 2);
      }
    }
    b.normals(first);
  }
  // ---- the four oral arms: frilled ribbons hanging from the middle
  if (level < 2) {
    first = b.idx.length;
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * Math.PI * 2 + Math.PI / 4;
      const cx = Math.cos(a), cz = Math.sin(a);
      const seg = level === 0 ? 14 : 6;
      const across = level === 0 ? 4 : 2;
      const start = b.count;
      for (let i = 0; i <= seg; i++) {
        const v = i / seg;
        const width = 0.13 * (1 - 0.55 * v) + 0.02;
        const y = 0.06 - 0.8 * v;
        const spread = 0.06 + 0.12 * v;
        for (let j = 0; j <= across; j++) {
          const u = j / across - 0.5;
          // the frill: the ribbon's edges ripple
          const frill = 0.045 * Math.sin(v * 26 + u * 3) * Math.abs(u) * 2;
          const x = cx * spread + (-cz) * u * width + cx * frill;
          const z = cz * spread + cx * u * width + cz * frill;
          b.vert([x, y + Math.abs(u) * 0.03, z], [0.5 + x * 0.4, 0.5 + z * 0.4], ARM, v, 0, [0, 0.06, 0], [cx, 0, cz]);
        }
      }
      for (let i = 0; i < seg; i++)
        for (let j = 0; j < across; j++) {
          const a0 = start + i * (across + 1) + j;
          const c0 = a0 + across + 1;
          b.tri(a0, c0, a0 + 1);
          b.tri(a0 + 1, c0, c0 + 1);
        }
    }
    b.normals(first);
  }
  return b.geometry();
}

export function jellySkin(seed: number): THREE.Texture {
  const N = 512;
  const canvas = document.createElement("canvas");
  canvas.width = N;
  canvas.height = N;
  const ctx = canvas.getContext("2d")!;
  const img = ctx.createImageData(N, N);
  const d = img.data;
  const n = noise2(seed + 41);
  for (let py = 0; py < N; py++)
    for (let px = 0; px < N; px++) {
      const x = ((px + 0.5) / N) * 2 - 1;
      const z = ((py + 0.5) / N) * 2 - 1;
      const r = Math.hypot(x, z);
      const a = Math.atan2(z, x);
      // the clear bell, faintly milky, a little denser toward the margin
      let c: [number, number, number] = [0.86, 0.9, 0.95];
      let alpha = 0.16 + 0.14 * smooth(0.75, 1, r);
      // radial canals: fine lines out to the margin, branching
      const canals = Math.abs(Math.sin(a * 8)) < 0.04 + 0.03 * r ? 1 : 0;
      const branch = Math.abs(Math.sin(a * 16 + 0.5)) < 0.03 && r > 0.55 ? 1 : 0;
      alpha += Math.max(canals, branch) * 0.12 * smooth(0.25, 0.5, r);
      // the four gonads: horseshoes round four points, open toward the centre
      for (let k = 0; k < 4; k++) {
        const ga = (k / 4) * Math.PI * 2 + Math.PI / 4;
        const gx = Math.cos(ga) * 0.3, gz = Math.sin(ga) * 0.3;
        const dx = x - gx, dz = z - gz;
        const dr = Math.hypot(dx, dz);
        const open = Math.cos(Math.atan2(dz, dx) - ga - Math.PI); // 1 facing the centre
        const ring = (1 - smooth(0.035, 0.055, Math.abs(dr - 0.14))) * smooth(0.55, 0.3, open);
        if (ring > 0) {
          const g = 0.85 + 0.3 * n(x * 30, z * 30);
          c = mixc(c, [0.82 * g, 0.42 * g, 0.85 * g], ring);
          alpha = Math.max(alpha, 0.8 * ring);
        }
      }
      // the margin's rim of sense organs and the fringe's root
      if (r > 0.96) { c = mixc(c, [0.95, 0.95, 0.98], 0.6); alpha = Math.max(alpha, 0.45); }
      const i = (py * N + px) * 4;
      d[i] = c[0] * 255;
      d[i + 1] = c[1] * 255;
      d[i + 2] = c[2] * 255;
      d[i + 3] = clamp(alpha, 0, 1) * 255;
    }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.flipY = false;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** The contraction of the bell at a phase: quick to close, slow to open. */
const pulse = (ph: F): F => {
  const f = fract(ph.div(Math.PI * 2));
  return smoothstep(0, 0.28, f).mul(float(1).sub(smoothstep(0.28, 1, f)));
};

export function jellyMaterial(tex: THREE.Texture): THREE.MeshStandardNodeMaterial {
  const mat = new THREE.MeshStandardNodeMaterial({ side: THREE.DoubleSide, transparent: true, depthWrite: false });
  const { ip, iq, ia } = inst();
  const fin = attribute("fin", "vec4") as unknown as V4;
  const pivot = attribute("pivot", "vec3") as unknown as V3;
  mat.positionNode = Fn(() => {
    const part = fin.x;
    const out = fin.y;
    const p = vec3(positionGeometry).toVar();
    const n = vec3(normalGeometry).toVar();
    const c = pulse(ia.x);
    const isBell = step(part, 0.5);
    const isFringe = step(0.5, part).mul(step(part, 1.5));
    const isArm = step(1.5, part);
    // the bell closes: narrower, taller, its margin curled in and down
    const r = length(vec2(p.x, p.z));
    const sc = float(1).sub(c.mul(0.17).mul(r.pow(1.5)));
    const bell = vec3(p.x.mul(sc), p.y.add(c.mul(0.1).mul(float(1).sub(r.mul(r)))).sub(c.mul(0.16).mul(r.pow(4))), p.z.mul(sc));
    // a tentacle hangs from the margin where it now is, flaring as the bell closes and trailing as it opens
    const root = vec3(pivot.x.mul(float(1).sub(c.mul(0.17))), pivot.y.sub(c.mul(0.16)), pivot.z.mul(float(1).sub(c.mul(0.17))));
    const rel = p.sub(pivot);
    const flare = c.mul(0.6).sub(0.15).mul(out);
    const fringe = root.add(vec3(rel.x.add(pivot.x.mul(flare).mul(0.25)), rel.y.mul(float(1).sub(c.mul(0.25))), rel.z.add(pivot.z.mul(flare).mul(0.25))));
    // the arms sway slowly
    const sway = sin(ia.x.mul(0.5).add(out.mul(2.5))).mul(0.05).mul(out);
    const arm = vec3(p.x.add(sway), p.y.add(c.mul(0.05)), p.z.add(sway.mul(0.6)));
    const pl = bell.mul(isBell).add(fringe.mul(isFringe)).add(arm.mul(isArm));
    normalLocal.assign(rotateQ(iq, n));
    return rotateQ(iq, pl.mul(ip.w)).add(ip.xyz);
  })();
  const t = texture(tex);
  const isBellF = step(attribute("fin", "vec4").x, 0.5);
  // seen edge-on the bell is denser: the clear jelly shows most at its outline
  const view = normalize(cameraPosition.sub(positionWorld));
  const edge = float(1).sub(abs(dot(normalize(normalWorld), view))).pow(2);
  const isFringeF = step(0.5, attribute("fin", "vec4").x).mul(step(attribute("fin", "vec4").x, 1.5));
  const alpha = mix(mix(float(0.3), float(0.22), isFringeF), t.a.add(edge.mul(0.35)), isBellF);
  mat.colorNode = vec4(mix(vec3(0.85, 0.82, 0.9), t.rgb, isBellF), alpha.min(0.85));
  mat.emissiveNode = t.rgb.mul(0.06);
  mat.roughnessNode = float(0.2);
  mat.metalnessNode = float(0);
  void max;
  return mat;
}
