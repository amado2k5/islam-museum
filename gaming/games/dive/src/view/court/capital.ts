// The carving of the court's capitals.
//
// A capital of the Nasrid kind is two things set one on the other. Below, a collar no wider than the shaft: a ring
// of upright leaves, each a smooth ribbon bent to a point, with a smaller leaf inside it and a bud between each
// two. Above, a block that swells out of the collar and becomes square: each of its four faces a framed panel of
// leafwork, a tall palmette in the middle and a scroll on a stem to either side, with split leaves in the corners.
// The carving is in two planes, as carved stucco and marble of that school are: the leafwork is left standing as
// the flat face of the stone and the ground between is cut straight back, so that it reads by its shadows.
//
// It is drawn once here, as a picture of that relief (white the face, black the ground), and used twice: the shape
// of the capital is cut from it (court.ts, column) and the marble reads it for the edges a mesh cannot hold. The
// leafwork is DIVE's own drawing in that manner: it copies no one capital, and nothing in it is writing or
// imitates writing.
import * as THREE from "three/webgpu";

/** Where the parts of a capital lie, as shares of its height from its foot: the collar, the ring over it, the block, the abacus. */
export const CAPITAL = { collar: 0.34, block: 0.42, abacus: 0.9 } as const;

export interface Carving {
  /** the relief as a picture: white is the face of the stone, black the ground cut back from it */
  texture: THREE.Texture;
  /** the relief at a place: `u` round the capital (it repeats every 1), `v` from its foot (0) to its top (1) */
  at(u: number, v: number): number;
}

const W = 2048;
const H = 1024;

export function capitalCarving(): Carving {
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const c = canvas.getContext("2d", { willReadFrequently: true })!;
  const Y = (v: number): number => (1 - v) * H;
  c.fillStyle = "#fff";
  c.fillRect(0, 0, W, H);
  c.strokeStyle = "#fff";
  c.lineCap = "round";
  c.lineJoin = "round";
  const line = (width: number, draw: () => void): void => {
    c.lineWidth = width;
    c.beginPath();
    draw();
    c.stroke();
  };
  const dot = (x: number, y: number, r: number): void => {
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
  };
  const drop = (x: number, y: number, rx: number, ry: number, turn: number): void => {
    c.beginPath();
    c.ellipse(x, y, rx, ry, turn, 0, Math.PI * 2);
    c.fill();
  };

  // ---- the collar: eight leaves round it
  const c0 = Y(0);
  const c1 = Y(CAPITAL.collar);
  c.fillStyle = "#000";
  c.fillRect(0, c1, W, c0 - c1);
  c.fillStyle = "#fff";
  c.fillRect(0, c0 - 22, W, 22);
  c.fillRect(0, c1, W, 28);
  const leaf = W / 8;
  const tall = c0 - c1;
  for (let i = 0; i <= 8; i++) {
    const x = i * leaf;
    const cx = x + leaf / 2;
    const foot = c0 - 18;
    // the leaf: a ribbon bent to a point
    line(25, () => {
      c.moveTo(cx - leaf * 0.4, foot);
      c.bezierCurveTo(cx - leaf * 0.4, foot - tall * 0.42, cx - leaf * 0.27, foot - tall * 0.7, cx, foot - tall * 0.84);
      c.bezierCurveTo(cx + leaf * 0.27, foot - tall * 0.7, cx + leaf * 0.4, foot - tall * 0.42, cx + leaf * 0.4, foot);
    });
    // the smaller leaf inside it, and its midrib ending in a bud
    line(19, () => {
      c.moveTo(cx - leaf * 0.2, foot);
      c.bezierCurveTo(cx - leaf * 0.2, foot - tall * 0.3, cx - leaf * 0.13, foot - tall * 0.5, cx, foot - tall * 0.6);
      c.bezierCurveTo(cx + leaf * 0.13, foot - tall * 0.5, cx + leaf * 0.2, foot - tall * 0.3, cx + leaf * 0.2, foot);
    });
    line(15, () => {
      c.moveTo(cx, foot);
      c.lineTo(cx, foot - tall * 0.36);
    });
    dot(cx, foot - tall * 0.41, 14);
    // between two leaves: a bud on a stalk from below, and a dart hanging from the lip above
    line(13, () => {
      c.moveTo(x, foot);
      c.lineTo(x, foot - tall * 0.26);
    });
    dot(x, foot - tall * 0.31, 15);
    c.beginPath();
    c.moveTo(x - 27, c1 + 24);
    c.lineTo(x + 27, c1 + 24);
    c.lineTo(x, c1 + 24 + tall * 0.2);
    c.closePath();
    c.fill();
  }

  // ---- the block: four faces, each a framed panel
  const b0 = Y(CAPITAL.block);
  const b1 = Y(CAPITAL.abacus);
  c.fillStyle = "#000";
  c.fillRect(0, b1, W, b0 - b1);
  c.fillStyle = "#fff";
  c.fillRect(0, b1, W, 24);
  c.fillRect(0, b0 - 24, W, 24);
  const face = W / 4;
  const high = b0 - b1;
  for (let k = 0; k <= 4; k++) {
    // the corner post between two faces
    c.fillRect(k * face - 17, b1, 34, high);
    if (k === 4) break;
    const cx = k * face + face / 2;
    const low = b0 - 24;
    const top = b1 + 24;
    // the palmette: a pointed oval with a midrib and veins
    line(24, () => {
      c.moveTo(cx, low - 14);
      c.bezierCurveTo(cx - 96, low - 120, cx - 84, top + 150, cx, top + 26);
      c.bezierCurveTo(cx + 84, top + 150, cx + 96, low - 120, cx, low - 14);
    });
    line(16, () => {
      c.moveTo(cx, low - 40);
      c.lineTo(cx, top + 84);
    });
    for (let j = 0; j < 4; j++) {
      const y = low - 100 - j * 72;
      const reach = 46 * (1 - j * 0.15);
      line(14, () => {
        c.moveTo(cx - reach, y - 40);
        c.lineTo(cx, y);
        c.lineTo(cx + reach, y - 40);
      });
    }
    for (const s of [-1, 1]) {
      // the scroll: a stem that rises from the foot of the palmette and winds in on itself
      const sx = cx + s * 166;
      const sy = top + 168;
      const turns = 2.1;
      // (a dot of the picture is wider than it is tall on the block's face: the scroll is drawn narrow to come out round)
      const narrow = 0.76;
      line(22, () => {
        c.moveTo(cx + s * 44, low - 12);
        c.quadraticCurveTo(sx + s * 40, low - 30, sx + s * 70, sy + 64);
        for (let i = 0; i <= 90; i++) {
          const q = i / 90;
          const r = 84 * Math.pow(1 - q, 0.85) + 12;
          const a = q * turns * Math.PI * 2 + 0.6;
          c.lineTo(sx + s * r * narrow * Math.cos(a), sy + r * Math.sin(a));
        }
      });
      // leaves off the stem, a split leaf in the upper corner, and buds in what room is left
      drop(cx + s * 214, low - 74, 19, 46, s * -0.35);
      drop(cx + s * 150, low - 92, 16, 38, s * 0.5);
      drop(cx + s * 212, top + 46, 17, 40, s * 1.15);
      drop(cx + s * 150, top + 40, 15, 34, s * -1.2);
      dot(cx + s * 100, top + 46, 13);
      dot(cx + s * 106, low - 150, 12);
      dot(cx + s * 228, top + 300, 11);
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
 * full turn, the middle of a face at 0; `t` its height as a share. On the collar the picture runs evenly round;
 * on the block each quarter of it lies flat on one face (so the leafwork is not stretched toward the corners).
 */
export function carvingPlace(a: number, t: number): [number, number] {
  if (t < CAPITAL.block) return [a / (Math.PI * 2) + 0.125, t];
  const k = Math.floor((a + Math.PI / 4) / (Math.PI / 2));
  const f = Math.tan(a - (k * Math.PI) / 2);
  return [(k + (f + 1) / 2) / 4, t];
}
