// The radar: a small round chart in the bottom-left corner, asked for by the founder on 10 December 2026, so that a
// diver always knows which way the court lies.
//
// The diver is the dot in the middle, and the chart turns with them: straight up on it is the way they are facing.
// North is marked on the rim. A place further away than the chart's reach (`REACH` metres, about a hundred feet) is
// drawn on the rim, in its true direction from the diver, so that a place behind them shows at the bottom and they
// know to turn round; nearer than that it comes inside the rim, nearer the dot the nearer it is, and on the dot when
// the diver is in it. Places come as a list, so that the court is the first of them and others are added as the
// ocean gains them. The second, since 18 December 2026, is the Observatory of the Meridian: each kind of place has a
// mark and a colour of its own (the court a gold horseshoe arch, the observatory a turquoise arc under a star, the wheel of waters a rose wheel of eight spokes, the well of measure a violet column cut in equal parts, the dark chamber two green rays that cross in a hole in a wall, the mill of the winds an orange wheel of six vanes behind half a wall).
//
// The chart is shown at every graphics level and by default; the graphics card has a box to hide it, and the choice
// is not kept: a page loaded again shows it again. It is drawn on a small canvas of its own, at most twenty times a
// second, and only when what it shows has changed. What it says to a screen reader is updated when the nearest
// place's direction or distance changes by a step, never every frame.

export interface Place {
  key: string;
  /** what the place is called, in the diver's language */
  name: string;
  /** metres east */
  x: number;
  /** metres south */
  z: number;
  /** how it is drawn on the chart: each kind of place has a mark and a colour of its own */
  icon: "court" | "observatory" | "wheel" | "well" | "chamber" | "mill" | "tower";
}

/** metres from the dot to the rim */
export const REACH = 30;

/** Where a place falls on the chart, as a share of its radius (0 the dot, 1 the rim), from the diver at (x, z) facing
 * `yaw` (0 north, rising clockwise toward the east; the page's own convention: forward is (sin yaw, -cos yaw)). `dx`,
 * `dy` are the place's offset on the chart, right and down, in shares of the radius. */
export function onChart(from: { x: number; z: number; yaw: number }, to: { x: number; z: number }, reach = REACH): { dx: number; dy: number; r: number; metres: number; turn: number } {
  const ex = to.x - from.x;
  const ez = to.z - from.z;
  const metres = Math.hypot(ex, ez);
  // its bearing from north, clockwise; and how far round from the way the diver faces
  const bearing = Math.atan2(ex, -ez);
  let turn = bearing - from.yaw;
  turn = Math.atan2(Math.sin(turn), Math.cos(turn));
  const r = Math.min(1, metres / reach);
  return { dx: Math.sin(turn) * r, dy: -Math.cos(turn) * r, r, metres, turn };
}

/** Which way a place lies, in words: ahead, behind, left or right (each a quarter of the circle), or here. */
export function side(turn: number, metres: number): "here" | "ahead" | "right" | "behind" | "left" {
  if (metres < 4) return "here";
  const a = Math.abs(turn);
  if (a <= Math.PI / 4) return "ahead";
  if (a >= (3 * Math.PI) / 4) return "behind";
  return turn > 0 ? "right" : "left";
}

export class Radar {
  readonly element: HTMLElement;
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D | null;
  private last = -1e9;
  private drawn = "";
  private said = "";
  private shown = true;

  constructor(
    private readonly t: Record<string, string | undefined>,
    private readonly places: readonly Place[],
    private readonly size = 132,
  ) {
    this.element = document.createElement("div");
    this.element.className = "radar";
    this.element.setAttribute("role", "img");
    this.canvas = document.createElement("canvas");
    this.canvas.setAttribute("aria-hidden", "true");
    this.element.append(this.canvas);
    this.ctx = this.canvas.getContext("2d");
    this.fit();
    addEventListener("resize", () => {
      this.fit();
      this.drawn = "";
    });
  }

  /** Show or hide the chart (the graphics card's box). Not kept: a page loaded again shows it. */
  set visible(on: boolean) {
    this.shown = on;
    this.element.hidden = !on;
    this.drawn = "";
  }
  get visible(): boolean {
    return this.shown;
  }

  private fit(): void {
    const dpr = Math.min(2, devicePixelRatio || 1);
    this.canvas.width = Math.round(this.size * dpr);
    this.canvas.height = Math.round(this.size * dpr);
    this.canvas.style.inlineSize = `${this.size}px`;
    this.canvas.style.blockSize = `${this.size}px`;
    this.ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  /** Called with every frame; draws at most twenty times a second, and only what has changed. */
  update(now: number, pose: { x: number; z: number; yaw: number }): void {
    if (!this.shown || now - this.last < 50) return;
    this.last = now;
    const marks = this.places.map((p) => ({ p, at: onChart(pose, p) }));
    // (what is drawn, rounded to what the eye can tell apart on a chart this size: the same picture is not drawn twice)
    const key = `${pose.yaw.toFixed(2)}|${marks.map((m) => `${m.at.dx.toFixed(3)},${m.at.dy.toFixed(3)}`).join("|")}`;
    if (key !== this.drawn) {
      this.drawn = key;
      this.draw(pose.yaw, marks);
    }
    this.say(marks);
  }

  private draw(yaw: number, marks: { p: Place; at: ReturnType<typeof onChart> }[]): void {
    const g = this.ctx;
    if (!g) return;
    const s = this.size;
    const c = s / 2;
    const rim = c - 15;
    g.clearRect(0, 0, s, s);
    // the disc, and a ring at half the reach
    g.fillStyle = "rgba(4, 20, 31, 0.62)";
    g.beginPath();
    g.arc(c, c, c - 2, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = "rgba(127, 196, 216, 0.55)";
    g.lineWidth = 1.5;
    g.beginPath();
    g.arc(c, c, rim, 0, Math.PI * 2);
    g.stroke();
    g.strokeStyle = "rgba(127, 196, 216, 0.22)";
    g.lineWidth = 1;
    g.beginPath();
    g.arc(c, c, rim / 2, 0, Math.PI * 2);
    g.stroke();
    // the way the diver faces: a faint wedge up from the dot
    g.fillStyle = "rgba(207, 238, 247, 0.1)";
    g.beginPath();
    g.moveTo(c, c);
    g.arc(c, c, rim, -Math.PI / 2 - 0.4, -Math.PI / 2 + 0.4);
    g.closePath();
    g.fill();
    // north, on the rim: where north is from the way the diver faces
    const n = -yaw;
    const nx = c + Math.sin(n) * (rim + 8);
    const ny = c - Math.cos(n) * (rim + 8);
    g.fillStyle = "#e76f51";
    g.beginPath();
    g.moveTo(c + Math.sin(n) * (rim - 1), c - Math.cos(n) * (rim - 1));
    g.lineTo(c + Math.sin(n + 0.09) * (rim - 9), c - Math.cos(n + 0.09) * (rim - 9));
    g.lineTo(c + Math.sin(n - 0.09) * (rim - 9), c - Math.cos(n - 0.09) * (rim - 9));
    g.closePath();
    g.fill();
    g.font = "700 11px system-ui, sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillStyle = "#ffffff";
    g.fillText(this.t.radar_north ?? "N", nx, ny);
    // the places
    for (const { p, at } of marks) {
      const x = c + at.dx * rim;
      const y = c + at.dy * rim;
      MARKS[p.icon](g, x, y, at.r >= 1 ? 1 : 1.15);
    }
    // the diver
    g.fillStyle = "#ffffff";
    g.strokeStyle = "rgba(4, 20, 31, 0.9)";
    g.lineWidth = 2;
    g.beginPath();
    g.arc(c, c, 4.2, 0, Math.PI * 2);
    g.fill();
    g.stroke();
  }

  /** what a screen reader is told: the nearest place, which way it lies and about how far */
  private say(marks: { p: Place; at: ReturnType<typeof onChart> }[]): void {
    const near = marks.reduce<(typeof marks)[number] | undefined>((a, m) => (!a || m.at.metres < a.at.metres ? m : a), undefined);
    const way = near ? side(near.at.turn, near.at.metres) : undefined;
    const step = near ? (near.at.metres < 100 ? 10 : 50) : 1;
    const metres = near ? Math.max(step, Math.round(near.at.metres / step) * step) : 0;
    const text = near && way
      ? (this.t[`radar_${way}`] ?? "{place}: {metres} m").replace("{place}", near.p.name).replace("{metres}", new Intl.NumberFormat(document.documentElement.lang || undefined).format(metres))
      : this.t.radar ?? "Radar";
    if (text === this.said) return;
    const lang = document.documentElement.lang || undefined;
    this.said = text;
    // (a sentence that opens with the place's name opens with a capital, where the language has capitals)
    this.element.setAttribute("aria-label", `${this.t.radar ?? "Radar"}. ${text.charAt(0).toLocaleUpperCase(lang)}${text.slice(1)}`);
  }
}

/** The colour of each kind of place on the chart: no two are alike, so that a mark is known at a glance. */
export const COLOURS: Readonly<Record<Place["icon"], string>> = { court: "#e9c46a", observatory: "#4fdfd3", wheel: "#ff6fa5", well: "#b08cff", chamber: "#7ddc5a", mill: "#ff8a4c", tower: "#ffe066" };

/**
 * The observatory's mark, in turquoise: the instrument it is known by, a sixth of a circle with its two radii,
 * standing on its point, and over it a star of four rays.
 */
function observatory(g: CanvasRenderingContext2D, x: number, y: number, scale: number): void {
  g.save();
  g.translate(x, y);
  g.fillStyle = "rgba(4, 20, 31, 0.85)";
  g.beginPath();
  g.arc(0, 0, 9.5 * scale, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = COLOURS.observatory;
  g.fillStyle = COLOURS.observatory;
  // (a thin ring round it, the round wall of the observatory: with it the mark is not taken for a pin)
  g.lineWidth = 1.1;
  g.beginPath();
  g.arc(0, 0, 9.5 * scale, 0, Math.PI * 2);
  g.stroke();
  g.lineWidth = 2.3;
  g.lineJoin = "round";
  g.lineCap = "round";
  // the arc: its middle below the mark's own, opening upward, thirty degrees to either side
  const r = 10 * scale;
  const cy = 6 * scale;
  const half = Math.PI / 6 + 0.12;
  g.beginPath();
  g.moveTo(0, cy);
  g.lineTo(-Math.sin(half) * r, cy - Math.cos(half) * r);
  g.arc(0, cy, r, -Math.PI / 2 - half, -Math.PI / 2 + half);
  g.closePath();
  g.stroke();
  // the star, between the radii: four rays
  const sy = cy - r * 0.52;
  const long = 2.9 * scale;
  const short = 0.85 * scale;
  g.beginPath();
  for (let k = 0; k < 8; k++) {
    const a = (k * Math.PI) / 4;
    const d = k % 2 ? short : long;
    if (k === 0) g.moveTo(Math.sin(a) * d, sy - Math.cos(a) * d);
    else g.lineTo(Math.sin(a) * d, sy - Math.cos(a) * d);
  }
  g.closePath();
  g.fill();
  g.restore();
}

/** The court's mark: a horseshoe arch in gold, the shape the court is known by. */
function court(g: CanvasRenderingContext2D, x: number, y: number, scale: number): void {
  const w = 7 * scale;
  const h = 9 * scale;
  g.save();
  g.translate(x, y);
  g.fillStyle = "rgba(4, 20, 31, 0.85)";
  g.beginPath();
  g.arc(0, 0, 9.5 * scale, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = COLOURS.court;
  g.lineWidth = 2;
  g.lineJoin = "round";
  g.beginPath();
  // a horseshoe arch: a circle carried past its half on either side, on two piers, over a sill
  const r = w / 2 + 1;
  const turn = 0.45;
  const spring = -h * 0.08;
  const px = r * Math.cos(turn);
  const py = spring + r * Math.sin(turn);
  g.moveTo(-px, h / 2);
  g.lineTo(-px, py);
  g.arc(0, spring, r, Math.PI - turn, turn);
  g.lineTo(px, h / 2);
  g.moveTo(-px - 2.5, h / 2);
  g.lineTo(px + 2.5, h / 2);
  g.stroke();
  g.restore();
}

/** The wheel of waters' mark, in rose: a wheel of eight spokes with its paddles standing out of the rim. */
function wheel(g: CanvasRenderingContext2D, x: number, y: number, scale: number): void {
  g.save();
  g.translate(x, y);
  g.scale(scale, scale);
  g.strokeStyle = COLOURS.wheel;
  g.lineWidth = 1.9;
  g.lineCap = "round";
  g.beginPath();
  g.arc(0, 0, 6.2, 0, Math.PI * 2);
  for (let k = 0; k < 8; k++) {
    const [c, s] = [Math.cos((k * Math.PI) / 4 + 0.39), Math.sin((k * Math.PI) / 4 + 0.39)];
    g.moveTo(c * 1.6, s * 1.6);
    g.lineTo(c * 8.6, s * 8.6);
  }
  g.stroke();
  g.fillStyle = COLOURS.wheel;
  g.beginPath();
  g.arc(0, 0, 1.7, 0, Math.PI * 2);
  g.fill();
  g.restore();
}

/** The well of measure's mark, in violet: a column on its base under its capital, cut across in equal parts. */
function well(g: CanvasRenderingContext2D, x: number, y: number, scale: number): void {
  g.save();
  g.translate(x, y);
  g.scale(scale, scale);
  g.strokeStyle = COLOURS.well;
  g.lineWidth = 2.2;
  g.lineCap = "round";
  g.beginPath();
  g.moveTo(0, -7.5);
  g.lineTo(0, 7.5);
  g.moveTo(-5, 8);
  g.lineTo(5, 8);
  g.moveTo(-4, -8);
  g.lineTo(4, -8);
  g.stroke();
  g.lineWidth = 1.5;
  g.beginPath();
  for (let k = -2; k <= 2; k++) {
    g.moveTo(0, k * 2.6);
    g.lineTo(k % 2 === 0 ? 4.6 : 3, k * 2.6);
  }
  g.stroke();
  g.restore();
}

/** The dark chamber's mark, in green: a wall with a hole in it, and two rays of light that cross in the hole. */
function chamber(g: CanvasRenderingContext2D, x: number, y: number, scale: number): void {
  g.save();
  g.translate(x, y);
  g.scale(scale, scale);
  g.strokeStyle = COLOURS.chamber;
  g.lineCap = "round";
  g.lineWidth = 2.4;
  g.beginPath();
  g.moveTo(0, -8.5);
  g.lineTo(0, -2.2);
  g.moveTo(0, 2.2);
  g.lineTo(0, 8.5);
  g.stroke();
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(-8, -5.5);
  g.lineTo(8, 5.5);
  g.moveTo(-8, 5.5);
  g.lineTo(8, -5.5);
  g.stroke();
  g.restore();
}

/** The mill of the winds' mark, in orange: six vanes about a shaft seen from above, and the half of a wall that shields one side. */
function mill(g: CanvasRenderingContext2D, x: number, y: number, scale: number): void {
  g.save();
  g.translate(x, y);
  g.scale(scale, scale);
  g.strokeStyle = COLOURS.mill;
  g.lineCap = "round";
  g.lineWidth = 1.6;
  g.beginPath();
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2 + 0.3;
    g.moveTo(Math.cos(a) * 1.6, -1 + Math.sin(a) * 1.6);
    g.lineTo(Math.cos(a) * 6.6, -1 + Math.sin(a) * 6.6);
  }
  g.stroke();
  g.lineWidth = 2.6;
  g.beginPath();
  g.moveTo(-8.5, 8);
  g.lineTo(0.5, 8);
  g.stroke();
  g.restore();
}

/** The light tower's mark, in pale yellow: a tower of three stages, each narrower than the last, with rays from its top. */
function tower(g: CanvasRenderingContext2D, x: number, y: number, scale: number): void {
  g.save();
  g.translate(x, y);
  g.scale(scale, scale);
  g.strokeStyle = COLOURS.tower;
  g.fillStyle = COLOURS.tower;
  g.lineWidth = 1.5;
  g.lineJoin = "round";
  g.lineCap = "round";
  g.beginPath();
  g.rect(-4, 1, 8, 6);
  g.rect(-2.8, -3, 5.6, 4);
  g.rect(-1.6, -5.6, 3.2, 2.6);
  g.stroke();
  g.beginPath();
  g.arc(0, -7.4, 1.3, 0, Math.PI * 2);
  g.fill();
  g.lineWidth = 1.2;
  g.beginPath();
  for (const a of [-0.5, 0.5, Math.PI - 0.5, Math.PI + 0.5]) {
    g.moveTo(Math.cos(a) * 3, -7.4 + Math.sin(a) * 3);
    g.lineTo(Math.cos(a) * 6, -7.4 + Math.sin(a) * 6);
  }
  g.stroke();
  g.restore();
}
/** How each kind of place is drawn. */
const MARKS: Readonly<Record<Place["icon"], (g: CanvasRenderingContext2D, x: number, y: number, scale: number) => void>> = { court, observatory, wheel, well, chamber, mill, tower };
