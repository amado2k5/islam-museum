// What each frame cost, and why: the page's own account of its pacing.
//
// A visitor feels a frame that takes too long, and an average hides it. So the page keeps, for every frame, the gap
// since the frame before and how many milliseconds of that gap each piece of its own work took (making reef, dealing
// out levels of detail, moving the animals, handing the picture to the graphics chip). A long frame is kept with
// that account beside it, so that what caused it is read and not guessed: the outside review of 9 December 2026
// (finding E01) asked for exactly this before anything was changed.
//
// It also keeps the short history the page's own governor reads (view/govern.ts): how long the frames of the last
// few seconds were, and how much of each was the page's own work on the processor.
//
// Nothing here knows what a reef is, and nothing here touches the browser but a clock: a test can drive it.

export interface LongFrame {
  /** seconds since the first frame */
  t: number;
  /** the gap that was long, ms */
  gap: number;
  /** ms of the page's own work in the frame that the gap followed, by its name */
  work: Record<string, number>;
  /** the work that took most of it, or "" when the page's own work was under two fifths of the gap */
  cause: string;
  /** what the page said it was doing then ("made crust 12,7") */
  notes: string[];
}
export interface Tally {
  count: number;
  totalMs: number;
  worstMs: number;
}
export interface PaceReport {
  frames: number;
  seconds: number;
  framesPerSecond: number;
  medianMs: number;
  p95Ms: number;
  p99Ms: number;
  worstMs: number;
  over33Ms: number;
  over50Ms: number;
  over100Ms: number;
  /** long frames by what took most of each */
  causes: Record<string, number>;
  work: Record<string, Tally>;
  longs: LongFrame[];
}

/** The gaps a report is made from are kept whole for this many frames (an hour at sixty a second is 216,000). */
const KEEP = 400000;

export class Pace {
  private gaps = new Float32Array(4096);
  private n = 0;
  private first = -1;
  private last = -1;
  private now: Record<string, number> = {};
  private notes: string[] = [];
  private readonly tally = new Map<string, Tally>();
  readonly longs: LongFrame[] = [];
  /** the page's own work in the frame before this one, ms (all of it together) */
  workMs = 0;
  /** the gap before this frame, ms */
  gapMs = 0;
  /**
   * `long`: a gap of this many ms or more is kept with its account. `clock`: milliseconds, from anywhere.
   */
  constructor(private readonly long = 50, private readonly clock: () => number = () => performance.now()) {}

  /**
   * A frame begins at `at` ms. The work timed since the frame before is that frame's, and it is the gap now ending
   * that it made long or did not: so the two are set side by side here. Returns the gap, ms (0 for the first frame).
   */
  frame(at: number): number {
    if (this.first < 0) {
      this.first = this.last = at;
      this.now = {};
      this.notes = [];
      return 0;
    }
    const gap = at - this.last;
    this.last = at;
    this.gapMs = gap;
    let work = 0;
    // (a name with a colon after another name is a part of that work, told apart: "draw: seabed made" is inside "draw")
    for (const k in this.now) if (!this.partOf(k)) work += this.now[k]!;
    this.workMs = work;
    if (this.n < KEEP) {
      if (this.n === this.gaps.length) {
        const grown = new Float32Array(this.gaps.length * 2);
        grown.set(this.gaps);
        this.gaps = grown;
      }
      this.gaps[this.n++] = gap;
    }
    if (gap >= this.long && this.longs.length < 4000) {
      let cause = "";
      let most = 0;
      for (const k in this.now) if (!this.partOf(k) && this.now[k]! > most) { most = this.now[k]!; cause = k; }
      if (most < gap * 0.4) cause = "";
      // (the part of it that took most, where it tells its parts apart)
      let part = 0;
      for (const k in this.now) if (cause && k.startsWith(`${cause}: `) && this.now[k]! > part && this.now[k]! >= most * 0.5) { part = this.now[k]!; cause = k; }
      const rounded: Record<string, number> = {};
      for (const k in this.now) if (this.now[k]! >= 0.5) rounded[k] = Math.round(this.now[k]! * 10) / 10;
      this.longs.push({ t: Math.round((at - this.first) / 10) / 100, gap: Math.round(gap * 10) / 10, work: rounded, cause, notes: this.notes });
    }
    this.now = {};
    this.notes = [];
    return gap;
  }

  private partOf(name: string): boolean {
    const colon = name.indexOf(": ");
    return colon > 0 && name.slice(0, colon) in this.now;
  }

  /** Count `ms` of work under a name, in the frame now being made. */
  add(name: string, ms: number): void {
    this.now[name] = (this.now[name] ?? 0) + ms;
    let t = this.tally.get(name);
    if (!t) this.tally.set(name, (t = { count: 0, totalMs: 0, worstMs: 0 }));
    t.count++;
    t.totalMs += ms;
    if (ms > t.worstMs) t.worstMs = ms;
  }
  /** Do a piece of work and count how long it took. */
  time<T>(name: string, work: () => T): T {
    const t0 = this.clock();
    try {
      return work();
    } finally {
      this.add(name, this.clock() - t0);
    }
  }
  /** Say what was done in this frame, in a few words (kept only if the frame turns out long). */
  note(text: string): void {
    if (this.notes.length < 12) this.notes.push(text);
  }

  /** Forget everything: the next frame is the first (a measurement begins here). */
  reset(): void {
    this.n = 0;
    this.first = this.last = -1;
    this.now = {};
    this.notes = [];
    this.tally.clear();
    this.longs.length = 0;
    this.workMs = this.gapMs = 0;
  }

  /** The mean of the last `count` gaps, ms, and what share of them were over `over` ms. */
  recent(count: number, over: number): { frames: number; meanMs: number; shareOver: number } {
    const from = Math.max(0, this.n - count);
    let sum = 0;
    let long = 0;
    for (let i = from; i < this.n; i++) {
      sum += this.gaps[i]!;
      if (this.gaps[i]! > over) long++;
    }
    const frames = this.n - from;
    return { frames, meanMs: frames ? sum / frames : 0, shareOver: frames ? long / frames : 0 };
  }

  report(): PaceReport {
    const sorted = Float32Array.from(this.gaps.subarray(0, this.n)).sort();
    const at = (q: number): number => (sorted.length ? Math.round(sorted[Math.min(sorted.length - 1, Math.floor(q * sorted.length))]! * 10) / 10 : 0);
    let total = 0;
    let over33 = 0;
    let over50 = 0;
    let over100 = 0;
    for (let i = 0; i < this.n; i++) {
      const g = this.gaps[i]!;
      total += g;
      if (g > 33.4) over33++;
      if (g > 50) over50++;
      if (g >= 100) over100++;
    }
    const causes: Record<string, number> = {};
    for (const l of this.longs) causes[l.cause || "not the page's own work"] = (causes[l.cause || "not the page's own work"] ?? 0) + 1;
    const work: Record<string, Tally> = {};
    for (const [k, t] of this.tally) work[k] = { count: t.count, totalMs: Math.round(t.totalMs), worstMs: Math.round(t.worstMs * 10) / 10 };
    return { frames: this.n, seconds: Math.round(total / 100) / 10, framesPerSecond: total ? Math.round((this.n * 10000) / total) / 10 : 0, medianMs: at(0.5), p95Ms: at(0.95), p99Ms: at(0.99), worstMs: sorted.length ? Math.round(sorted[sorted.length - 1]! * 10) / 10 : 0, over33Ms: over33, over50Ms: over50, over100Ms: over100, causes, work, longs: this.longs.slice(0, 400) };
  }
}
