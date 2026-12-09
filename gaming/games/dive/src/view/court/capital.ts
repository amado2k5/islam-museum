// The capital of the court's columns, built from the document and not from a drawing of DIVE's own.
//
// The document is Owen Jones, "The Alhambra Court in the Crystal Palace" (London, 1854), page 71, which draws four
// capitals of the Court of the Lions in elevation, and pages 69 to 71, which describe them. Measured on his second
// capital, in diameters of the shaft at its neck, from the foot up:
//
//  - a round ring at the neck, 0.11 tall and 1.14 wide;
//  - a drum hardly wider than the shaft, 0.97 tall: a flat ribbon bent up and down round it in tall loops, the
//    heads of the loops turned outward under the block;
//  - no ring between the drum and the block: the block grows out of the drum, and is square, 0.85 tall and 1.45
//    wide, its sides upright. On each face a pointed arch of lobes in the middle with a cone in it, a scroll at each
//    lower corner, a rosette in each upper corner and a small hatched cone beside each scroll;
//  - a round moulding, 0.12 tall and 1.6 wide;
//  - a hollow moulding 0.34 tall, opening to 1.8 wide, and a flat band 0.11 tall over it.
//
// The whole is two and a half diameters tall. Jones: the capitals, "though similar in outline, offer great variety
// in their foliage", and the passage "from the round of the column to the square form of the abacus" is made
// gradually.
//
// What is DIVE's own: the exact drawing of the leafwork (Jones's figures are small; the parts he shows are all
// here, each in its place, but no line of this is traced from his), and that all the court's capitals are alike.
// Nothing in it is writing or imitates writing.
//
// The carving is in two planes, as carved stucco and marble of that school are: the leafwork is left standing as
// the flat face of the stone and the ground between is cut straight back. It is drawn once here, as a picture of
// that relief (white the face, black the ground), and used twice: the shape of the capital is cut from it (court.ts,
// column) and the marble reads it for the edges a mesh cannot hold.
import * as THREE from "three/webgpu";

/** Where the parts of a capital end, as shares of its height from its foot: the neck ring, the drum, the block, the round moulding, the hollow one. */
export const CAPITAL = { neck: 0.044, drum: 0.432, block: 0.772, torus: 0.82, cove: 0.956 } as const;
/** How wide each part is, and how tall the whole, in diameters of the shaft at its neck. */
export const WIDE = { neck: 1.14, drum: 1.03, block: 1.45, torus: 1.6, abacus: 1.8, high: 2.5 } as const;

const ramp = (t: number, a: number, b: number): number => Math.max(0, Math.min(1, (t - a) / (b - a)));
const ease = (t: number): number => t * t * (3 - 2 * t);
const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

/**
 * Half the width of a capital at a share `t` of its height, in diameters of the shaft: its outline before it is
 * carved. Where the section is square (`capitalSquare`), this is half the side.
 */
export function capitalProfile(t: number): number {
  const C = CAPITAL;
  if (t < C.neck) return 0.5 + (WIDE.neck / 2 - 0.5) * Math.sin(Math.PI * (t / C.neck));
  if (t < C.drum) {
    const q = ramp(t, C.neck, C.drum);
    // (the heads of the loops turn outward under the block)
    return lerp(0.5, WIDE.drum / 2, ease(ramp(q, 0, 0.12))) + 0.04 * ease(ramp(q, 0.84, 1));
  }
  if (t < C.block) {
    // the block grows out of the drum and then stands upright
    const q = ramp(t, C.drum, C.block);
    return lerp(WIDE.drum / 2 + 0.04, WIDE.block / 2, 1 - Math.pow(1 - ramp(q, 0, 0.42), 2.2));
  }
  if (t < C.torus) return WIDE.block / 2 + ((WIDE.torus - WIDE.block) / 2) * Math.sin(Math.PI * ramp(t, C.block, C.torus));
  if (t < C.cove) return lerp(WIDE.block / 2 + 0.02, WIDE.abacus / 2, 1 - Math.cos((ramp(t, C.torus, C.cove) * Math.PI) / 2));
  return WIDE.abacus / 2;
}

/** How square the section is at a share `t` of the height: round to the top of the drum, square a third of the way up the block. */
export const capitalSquare = (t: number): number => ease(ramp(t, CAPITAL.drum, CAPITAL.drum + 0.34 * (CAPITAL.block - CAPITAL.drum)));

export interface Carving {
  /** the relief as a picture: white is the face of the stone, black the ground cut back from it */
  texture: THREE.Texture;
  /** the relief at a place: `u` round the capital (it repeats every 1), `v` from its foot (0) to its top (1) */
  at(u: number, v: number): number;
}

const W = 2048;
const H = 1024;
/** How many loops the ribbon of the drum makes round it. */
export const LOOPS = 8;

export function capitalCarving(): Carving {
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const c = canvas.getContext("2d", { willReadFrequently: true })!;
  const Y = (v: number): number => (1 - v) * H;
  c.fillStyle = "#fff";
  c.fillRect(0, 0, W, H);
  c.lineCap = "round";
  c.lineJoin = "round";
  const line = (width: number, draw: () => void, style = "#fff"): void => {
    c.strokeStyle = style;
    c.lineWidth = width;
    c.beginPath();
    draw();
    c.stroke();
  };
  const dot = (x: number, y: number, r: number, style = "#fff"): void => {
    c.fillStyle = style;
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
  };
  const drop = (x: number, y: number, rx: number, ry: number, turn: number, style = "#fff"): void => {
    c.fillStyle = style;
    c.beginPath();
    c.ellipse(x, y, rx, ry, turn, 0, Math.PI * 2);
    c.fill();
  };
  /** a cone: an oval, its face cut by a net of crossed lines */
  const cone = (x: number, y: number, rx: number, ry: number, turn: number): void => {
    drop(x, y, rx, ry, turn);
    c.save();
    c.beginPath();
    c.ellipse(x, y, rx, ry, turn, 0, Math.PI * 2);
    c.clip();
    c.translate(x, y);
    c.rotate(turn);
    const step = Math.max(9, rx * 0.5);
    for (let k = -8; k <= 8; k++) {
      line(3.2, () => {
        c.moveTo(k * step - ry, -ry);
        c.lineTo(k * step + ry, ry);
      }, "#000");
      line(3.2, () => {
        c.moveTo(k * step + ry, -ry);
        c.lineTo(k * step - ry, ry);
      }, "#000");
    }
    c.restore();
  };
  /** a rosette of six petals round a boss */
  const rosette = (x: number, y: number, r: number): void => {
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2 + Math.PI / 6;
      drop(x + Math.cos(a) * r * 0.58, y + Math.sin(a) * r * 0.58, r * 0.42, r * 0.27, a);
    }
    dot(x, y, r * 0.24);
  };

  // ---- the drum: a flat ribbon bent up and down round it, eight loops
  const d0 = Y(CAPITAL.neck);
  const d1 = Y(CAPITAL.drum);
  c.fillStyle = "#000";
  c.fillRect(0, d1, W, d0 - d1);
  const half = W / (LOOPS * 2);
  const bend = half / 2;
  const foot = d0 - 20 - bend;
  const head = d1 + 26 + bend;
  // (drawn once with a wide line and once, dark, with a narrow one: a ribbon with a raised edge to either side)
  for (const [width, style] of [[40, "#fff"], [9, "#5a5a5a"]] as const) {
    line(width, () => {
      c.moveTo(-half * 0.5, foot);
      for (let i = -1; i <= LOOPS * 2; i++) {
        const x = (i + 0.5) * half;
        if (i % 2 === 0) {
          // up one side, over the head of the loop
          c.lineTo(x, head);
          c.arc(x + bend, head, bend, Math.PI, 0, false);
        } else {
          // down the other, under its foot
          c.lineTo(x, foot);
          c.arc(x + bend, foot, bend, Math.PI, 0, true);
        }
      }
    }, style);
  }
  // inside each loop a leaf with a rib; between two loops a bud hanging from the block
  for (let i = -1; i <= LOOPS; i++) {
    const x = (i * 2 + 1) * half;
    line(13, () => {
      c.moveTo(x, d0 - 8);
      c.lineTo(x, head + bend * 0.5);
    });
    drop(x, head + bend * 0.2, 13, 30, 0);
    const between = x + half;
    drop(between, d1 + 48, 12, 34, 0);
    dot(between, d1 + 100, 9);
  }

  // ---- the block: four faces
  const b0 = Y(CAPITAL.drum);
  const b1 = Y(CAPITAL.block);
  c.fillStyle = "#000";
  c.fillRect(0, b1, W, b0 - b1);
  c.fillStyle = "#fff";
  c.fillRect(0, b1, W, 16);
  const face = W / 4;
  for (let k = 0; k <= 4; k++) {
    if (k === 4) break;
    const cx = k * face + face / 2;
    const low = b0;
    const top = b1 + 16;
    const high = low - top;
    // the arch of lobes in the middle: two sides of five lobes meeting in a point
    const side = (s: number): [number, number][] => {
      const pts: [number, number][] = [];
      for (let i = 0; i <= 60; i++) {
        const q = i / 60;
        const lobe = 10 * Math.abs(Math.sin(q * Math.PI * 5));
        const x = 92 * Math.pow(1 - q, 0.62) + lobe * (1 - q * 0.6);
        pts.push([cx + s * x, low - 26 - q * (high - 62)]);
      }
      return pts;
    };
    for (const s of [-1, 1])
      line(17, () => {
        side(s).forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
      });
    line(15, () => {
      c.moveTo(cx - 104, low - 22);
      c.lineTo(cx + 104, low - 22);
    });
    // in it: a cone on a calyx of three lobes
    cone(cx, low - 150, 40, 72, 0);
    for (const s of [-1, 0, 1]) drop(cx + s * 30, low - 58, 13, 24, s * 0.6);
    dot(cx, top + 34, 11);
    for (const s of [-1, 1]) {
      // the scroll at the lower corner: a stem that comes down the corner and winds in on itself
      const sx = cx + s * 186;
      const sy = low - 92;
      line(19, () => {
        c.moveTo(cx + s * (face / 2 - 14), top + 8);
        c.quadraticCurveTo(cx + s * (face / 2 - 8), sy - 40, sx + s * 66, sy + 8);
        for (let i = 0; i <= 90; i++) {
          const q = i / 90;
          const r = 68 * Math.pow(1 - q, 0.8) + 9;
          const a = q * 2.2 * Math.PI * 2 + 0.2;
          c.lineTo(sx + s * r * Math.cos(a), sy + r * Math.sin(a));
        }
      });
      // the rosette in the upper corner, the small cone beside the scroll, and leaves in what room is left
      rosette(cx + s * 158, top + 62, 40);
      cone(cx + s * 206, top + 126, 15, 30, s * -0.2);
      drop(cx + s * 118, top + 150, 12, 30, s * 0.5);
      dot(cx + s * 100, top + 40, 10);
    }
  }
  // (the edges of a cut are not knife edges: a little softness, so that the relief has a slope to catch the light;
  // a browser whose canvas has no `filter` draws it unsoftened, which is only a little crisper)
  const soft = document.createElement("canvas");
  soft.width = W;
  soft.height = H;
  const s = soft.getContext("2d", { willReadFrequently: true })!;
  s.filter = "blur(1.4px)";
  s.drawImage(canvas, 0, 0);
  const data = s.getImageData(0, 0, W, H).data;
  const px = (x: number, y: number): number => data[(Math.max(0, Math.min(H - 1, y)) * W + (((x % W) + W) % W)) * 4]! / 255;
  const texture = new THREE.CanvasTexture(soft);
  texture.colorSpace = THREE.NoColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.anisotropy = 8;
  texture.generateMipmaps = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  return {
    texture,
    at(u: number, v: number): number {
      const x = (u - Math.floor(u)) * W - 0.5;
      const y = (1 - v) * H - 0.5;
      const xi = Math.floor(x);
      const yi = Math.floor(y);
      const fx = x - xi;
      const fy = y - yi;
      return (px(xi, yi) * (1 - fx) + px(xi + 1, yi) * fx) * (1 - fy) + (px(xi, yi + 1) * (1 - fx) + px(xi + 1, yi + 1) * fx) * fy;
    },
  };
}

/**
 * Where a point of a capital falls in the picture of its carving. `a` is the angle round the capital, from 0 to a
 * full turn, the middle of a face at 0; `t` its height as a share. On the drum the picture runs evenly round;
 * on the block each quarter of it lies flat on one face (so the leafwork is not stretched toward the corners).
 */
export function carvingPlace(a: number, t: number): [number, number] {
  if (t < CAPITAL.drum) return [a / (Math.PI * 2) + 0.125, t];
  const k = Math.floor((a + Math.PI / 4) / (Math.PI / 2));
  const f = Math.tan(a - (k * Math.PI) / 2);
  return [(k + (f + 1) / 2) / 4, t];
}
