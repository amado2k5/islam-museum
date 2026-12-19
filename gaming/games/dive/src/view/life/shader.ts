// How a fish is drawn: placed and bent by its own shader, its skin read from the painted atlas.
//
// The vertex stage does the swimming. A travelling wave runs down the body from head to tail, its amplitude growing
// toward the tail (c0 + c1·s + c2·s², s the distance from the snout), so the head barely yaws and the tail sweeps;
// the whole body is bent into an arc when the fish turns; the paired fins turn on their bases (a pectoral beat that
// fans and rows); and the normals are carried through the same shear so the light slides over a bending flank.
// Then the animal is scaled, turned by its quaternion and put where it is. Every number that changes with time
// comes in the per-animal buffers, so a still picture is exact and the sea's clock is not needed here.
import * as THREE from "three/webgpu";
import { Fn, abs, attribute, cos, cross, dFdx, dFdy, dot, float, floor, fract, fwidth, length, max, mix, normalLocal, normalView, normalize, positionGeometry, positionView, normalGeometry, sign, sin, smoothstep, step, texture, uniform, varying, vec2, vec3, vec4, positionWorld, reflect, normalWorld } from "three/tsl";
import { type Medium, openWater } from "../optics";
import type { F, V3, V4 } from "../tsl";
import { ATLAS, BODY_PX, FIN_PAD, FIN_PX, FIN_TILES, GILL, type MedianFin, NOSE_Z, outline } from "./fish";
import { SCALE_TILT } from "./skin";
import type { FishSpecies } from "./species";

/** how much of a wholly silver skin is mirror, and so is not there to scatter light as paint does */
export const SILVER = 0.8;

/** Turn a vector by a unit quaternion. */
export const rotateQ = (q: V4, v: V3): V3 => v.add(cross(q.xyz, cross(q.xyz, v).add(v.mul(q.w))).mul(2));
/** Turn a vector about a unit axis (Rodrigues). */
export const rotateAxis = (v: V3, a: V3, ang: F): V3 => v.mul(cos(ang)).add(cross(a, v).mul(sin(ang))).add(a.mul(dot(a, v)).mul(float(1).sub(cos(ang))));

/**
 * A surface relief given as a height in metres over the surface (Mikkelsen's surface gradient): returns the view
 * normal bent by it. Works on any surface without tangents, which a bending fish does not keep.
 */
export const bumped = (height: F, n: V3): V3 => {
  const sx = dFdx(positionView);
  const sy = dFdy(positionView);
  const r1 = cross(sy, n);
  const r2 = cross(n, sx);
  const det = dot(sx, r1);
  const grad = sign(det).mul(dFdx(height).mul(r1).add(dFdy(height).mul(r2)));
  return normalize(abs(det).mul(n).sub(grad));
};

/** The per-animal buffers, as the shaders read them. */
export const inst = () => ({ ip: attribute("ip", "vec4") as unknown as V4, iq: attribute("iq", "vec4") as unknown as V4, ia: attribute("ia", "vec4") as unknown as V4, il: attribute("il", "vec4") as unknown as V4 });

export function fishMaterial(sp: FishSpecies, atlas: THREE.Texture, m: Medium): THREE.MeshStandardNodeMaterial {
  const mat = new THREE.MeshStandardNodeMaterial({ side: THREE.DoubleSide });
  const { ip, iq, ia, il } = inst();
  const fin = attribute("fin", "vec4") as unknown as V4;
  const pivot = attribute("pivot", "vec3") as unknown as V3;
  const hinge = attribute("hinge", "vec3") as unknown as V3;
  const sw = sp.swim;
  const c0 = float(sw.env[0]);
  const c1 = float(sw.env[1]);
  const c2 = float(sw.env[2]);
  const k = float((2 * Math.PI) / sw.wave);
  const pecAmp = float(sw.pec);

  mat.positionNode = Fn(() => {
    const part = fin.x;
    const out = fin.y;
    const side = fin.z;
    const p0 = vec3(positionGeometry).toVar();
    const n0 = vec3(normalGeometry).toVar();
    // ---- the paired fins turn on their bases: the pectorals beat (fanning out and folding back), the pelvics trim
    const isPec = step(3.5, part).mul(step(part, 4.5));
    const isPel = step(4.5, part).mul(step(part, 5.5));
    const beat = sin(ia.w);
    // the stroke is not symmetric: a quick fling out and a slower recovery against the flank
    const stroke = beat.add(sin(ia.w.mul(2).add(0.6)).mul(0.25));
    const pecAng = isPec.mul(stroke.mul(pecAmp).mul(il.z).add(pecAmp.mul(il.z).mul(0.35)));
    const pelAng = isPel.mul(sin(ia.w.mul(0.5).add(1.3)).mul(0.12).add(0.05));
    // the outer part of a fin bends more than its root
    const ang = pecAng.add(pelAng).mul(side).mul(out.mul(0.4).add(0.75));
    const rel = p0.sub(pivot);
    const turned = pivot.add(rotateAxis(rel, hinge, ang));
    const isPaired = isPec.add(isPel);
    const p1 = mix(p0, turned, isPaired).toVar();
    const n1 = mix(n0, rotateAxis(n0, hinge, ang), isPaired).toVar();
    // ---- the male sea goldie's filament: folded away to nothing on a female
    const isFil = step(5.5, part);
    p1.assign(mix(p1, pivot, isFil.mul(float(1).sub(il.x))));
    // ---- the body wave and the bend of a turn
    const s = float(NOSE_Z).sub(p1.z);
    const env = c0.add(c1.mul(s)).add(c2.mul(s).mul(s));
    const denv = c1.add(c2.mul(s).mul(2));
    const ph = ia.x.sub(s.mul(k));
    const bendAt = s.sub(0.3);
    const lat = ia.y.mul(env).mul(sin(ph)).add(ia.z.mul(bendAt).mul(bendAt));
    const dlat = ia.y.mul(denv.mul(sin(ph)).sub(env.mul(k).mul(cos(ph)))).add(ia.z.mul(bendAt).mul(2));
    // a fin's outer rays trail the wave a little
    const trail = step(0.5, part).mul(out).mul(ia.y).mul(env).mul(cos(ph)).mul(-0.25);
    const p2 = vec3(p1.x.add(lat).add(trail), p1.y, p1.z);
    const n2 = normalize(vec3(n1.x, n1.y, n1.z.add(dlat.mul(n1.x))));
    normalLocal.assign(rotateQ(iq, n2));
    return rotateQ(iq, p2.mul(ip.w)).add(ip.xyz);
  })();

  // ---- the skin
  const variants = sp.variants;
  const bodyBand = BODY_PX / variants / ATLAS;
  const finRow = FIN_PX / variants / ATLAS;
  const isBodyV = step(attribute("fin", "vec4").x, 0.5);
  const vUv = varying(attribute("uv", "vec2").add(vec2(0, il.x.mul(mix(float(finRow), float(bodyBand), isBodyV)))), "vFishUv");
  const vBody = varying(vec3(float(NOSE_Z).sub(positionGeometry.z), positionGeometry.y, ip.w), "vFishBody");
  const vPart = varying(attribute("fin", "vec4").x, "vFishPart");
  const vLook = varying(il, "vFishLook");
  const tex = texture(atlas, vUv);
  const body = step(vPart, 0.5);
  // the eye: glossy as a lens
  const eye = sp.shape.eye;
  const eyeD = length(vec2(vBody.x.sub(eye.t), vBody.y.sub(eye.y))).div(eye.r);
  const inEye = body.mul(float(1).sub(smoothstep(0.85, 1.0, eyeD)));
  const colour = tex.rgb.mul(vLook.y);
  // A fin's membrane: where the painting thins it, it is not drawn as a partial coverage (four samples a pixel make a
  // visible checker of it) but as a whole surface that is darker in itself and lets the water's light through (below).
  // Only the cut margins (the notches between spines, the ragged edge) are cut, with a soft edge.
  const thin = float(1).sub(tex.a).mul(float(1).sub(body));
  const cover = mix(smoothstep(0.18, 0.42, tex.a), float(1), body);
  mat.colorNode = vec4(colour.mul(float(1).sub(thin.mul(0.55))), cover);
  mat.opacityNode = cover;
  // the fins' membranes are partly see-through: their alpha becomes the share of the pixel's samples they cover
  // (the picture is drawn with four samples and its alpha is set to one at the end), their cut margins none
  mat.alphaToCoverage = true;
  // Silvery skin is a mirror, not white paint (review of 8 December 2026, D12: "some fish look lit apart from
  // their surroundings"): its plates of guanine give the light back as a mirror does, so a silver flank in the
  // sea is the colour of the water it mirrors, and flashes only where it catches the sun or a lamp. Painted as a
  // white that scatters light it was the brightest thing in every view, and a school stood off its reef like
  // paper. So where the skin is silver it is given to the lights as metal, which takes it out of what scatters.
  const silver = tex.a.mul(body);
  mat.roughnessNode = mix(float(0.55), mix(mix(float(sp.rough), float(0.34), silver), float(0.12), inEye), body);
  mat.metalnessNode = silver.mul(SILVER).mul(float(1).sub(inEye));
  // scales: rows of overlapping scales, each a low dome that rises toward its free edge behind; drawn as a relief in
  // metres and faded where a scale is smaller than a few pixels
  const sz = sp.paint.scale;
  const sy = vBody.y.sub(vBody.x.mul(SCALE_TILT * sz * 2)).div(sz * 0.72);
  const ri = floor(sy);
  const sx = vBody.x.div(sz).add(fract(ri.mul(0.5))).add(fract(sin(ri.mul(12.9898)).mul(43758.5453)).mul(0.3)).add(sin(sy.mul(0.9).add(vBody.x.mul(7))).mul(0.12));
  const cx = fract(sx).sub(0.42);
  const cy = fract(sy).sub(0.5).mul(1.1);
  const dome = float(1).sub(smoothstep(0.32, 0.5, length(vec2(cx, cy)))).mul(cx.add(0.6));
  const fade = float(1).sub(smoothstep(0.12, 0.35, fwidth(sx)));
  // the gill cover: a thin plate whose free edge stands a little proud of the flank behind it
  const o = outline(sp.shape);
  const yr = vBody.y.div(o.H);
  // (a low step, not a cliff: its edge is rounded, and the flank rises to meet it)
  const dg = vBody.x.sub(float(sp.shape.gill).sub(yr.mul(yr).mul(GILL.curve)).sub(yr.mul(GILL.lean)));
  const operculum = smoothstep(-0.09, -0.008, dg).mul(float(1).sub(smoothstep(-0.008, 0.01, dg))).mul(0.0036);
  // the eye bulges as a lens in its socket
  const lens = float(1).sub(smoothstep(0.0, 1.0, eyeD)).mul(eye.r * 0.35).mul(inEye);
  const hBody = dome.mul(sz * 0.05 * sp.relief).mul(fade).mul(float(1).sub(inEye)).add(operculum).add(lens).mul(vBody.z).mul(body);
  // the fins: every ray stands proud of the membrane between it and the next, thickest at its root. The rays are
  // counted as the species has them (the spines sharing the front of a dorsal's or an anal's base, the soft rays the
  // rest), by the rule the painter draws them with, so the painted ray and its relief are one.
  const S = sp.shape;
  const tileF = attribute("uv", "vec2").x.mul(FIN_TILES);
  const vFin = varying(vec3(floor(tileF), fract(tileF).sub(FIN_PAD).div(1 - 2 * FIN_PAD), attribute("fin", "vec4").y), "vFishFin");
  const fu = vFin.y;
  const among = (f: MedianFin) => (f.spines > 0 ? mix(fu.div(f.spineEnd).mul(f.spines), fu.sub(f.spineEnd).div(1 - f.spineEnd).mul(f.rays).add(f.spines), step(f.spineEnd, fu)) : fu.mul(f.rays));
  const kRay = mix(mix(mix(mix(fu.mul(S.pelvic.rays), fu.mul(S.pectoral.rays), step(vFin.x, 3.5)), fu.mul(S.caudal.rays), step(vFin.x, 2.5)), among(S.anal), step(vFin.x, 1.5)), among(S.dorsal), step(vFin.x, 0.5));
  const ridge = cos(fract(kRay).sub(0.5).mul(Math.PI * 2)).mul(0.5).add(0.5);
  const seen = float(1).sub(smoothstep(0.15, 0.4, fwidth(kRay)));
  const hFin = ridge.mul(ridge).mul(ridge).mul(0.0024).mul(float(1).sub(vFin.z.mul(0.55))).mul(seen).mul(vBody.z).mul(float(1).sub(body));
  mat.normalNode = bumped(hBody.add(hFin), normalView);
  // the body shades itself: the belly and the underside of the head see little of the light that comes down through
  // the water, and less of the light scattered from all round than the back does (indirect light only)
  const nWo = normalize(normalWorld);
  mat.aoNode = mix(float(1), mix(float(0.38), float(1), smoothstep(-0.85, 0.7, nWo.y)), body);
  // and it mirrors the water about it: the open water in the reflected direction, by its silver share
  const view = normalize(positionWorld.sub(m.eye));
  const nW = normalize(normalWorld);
  const r = reflect(view, nW);
  const depth = max(positionWorld.y.negate(), 0);
  const fres = float(1).sub(max(dot(view.negate(), nW), 0)).pow(2).mul(0.6).add(0.4);
  const mirror = openWater(m, depth, r).mul(silver).mul(fres).mul(0.9);
  // the eye: a wet lens holds a small bright image of the window of light overhead
  const hl = length(vec2(vBody.x.sub(eye.t - eye.r * 0.28), vBody.y.sub(eye.y + eye.r * 0.32))).div(eye.r);
  const glint = float(1).sub(smoothstep(0.1, 0.22, hl)).mul(inEye);
  const sky = openWater(m, depth, vec3(0, 1, 0));
  // a fin's membrane lets the water's light through it, coloured by the membrane
  const through = openWater(m, depth, view).mul(tex.rgb.mul(0.7).add(0.3)).mul(thin.mul(0.9).add(float(1).sub(body).mul(0.15)));
  let own: V3 = mirror.add(sky.mul(glint).mul(2.2)).add(through);
  if (sp.glow) {
    // an organ of light: a bean of the body that shines by itself, as bright to the eye in the dark as in the dim
    // (so it is divided by how far the eye has opened), and that the fish covers now and then
    const g = sp.glow;
    const bean = float(1).sub(smoothstep(0.7, 1, length(vec2(vBody.x.sub(g.t).div(g.long), vBody.y.sub(g.y).div(g.high))))).mul(body);
    const blink = smoothstep(-0.9, -0.75, sin(m.time.mul(0.9).add(vBody.z.mul(37))));
    own = own.add(vec3(g.colour[0], g.colour[1], g.colour[2]).mul(bean).mul(blink).mul(float(g.strength).div(m.open)));
  }
  mat.emissiveNode = own;
  return mat;
}
