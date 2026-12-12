// The governor: what keeps the picture smooth when the level is left to the page ("Auto").
//
// It reads how long each frame took and moves three levers, none of which needs the sea built again: the share of
// the level's pixels that is drawn, how far rock and coral keep their finer shapes, and how far the reef reaches.
// It is slow on purpose. A lever moves one rung at a time; after a move nothing moves again until the picture has
// had time to show what the move did; two bad seconds in a row are needed to lower anything, and one long frame
// (a stall is a fault to be found, not a load to be shed) lowers nothing. Going back up is a trial: a rung is
// given back, watched, and taken away again if the picture cannot hold it, and each failed trial doubles the wait
// before the next, so the picture never swings between two rungs.
//
// It never touches a lever the visitor set by hand, and with every lever set by hand it does nothing at all. It
// keeps no record but the last few moves, for the page's own diagnostics; nothing is sent anywhere.
//
// (The outside review of 9 December 2026, finding E02a: adapt by measured frame time with hysteresis, cooldowns
// and bounded steps; no change of level frame by frame; no oscillation.)

export interface Rung {
  /** the share of the level's own pixels */
  scale: number;
  /** the share of the level's fineness of rock and coral */
  detail: number;
  /** the share of the reef's reach */
  density: number;
}

/** The rungs, from everything the level has down to the least it is drawn with. */
export const LADDER: readonly Rung[] = [
  { scale: 1, detail: 1, density: 1 },
  { scale: 0.9, detail: 1, density: 1 },
  { scale: 0.9, detail: 0.85, density: 1 },
  { scale: 0.8, detail: 0.85, density: 0.9 },
  { scale: 0.8, detail: 0.7, density: 0.9 },
  { scale: 0.7, detail: 0.7, density: 0.8 },
  { scale: 0.6, detail: 0.6, density: 0.8 },
  { scale: 0.5, detail: 0.55, density: 0.7 },
];

export interface Free {
  scale: boolean;
  detail: boolean;
  density: boolean;
}

export interface Move {
  /** seconds since the governor began */
  t: number;
  from: number;
  to: number;
  /**
   * "slow": frames were too long; "trial": a rung given back to see whether it holds; "trial failed": it did not;
   * "proof": the whole ladder was gone down and the picture is still slow, so the levers are put back where the
   * going down began for a few seconds, to see whether the ladder made the frames any shorter; "no gain": it had
   * not, and the picture stays given back (the levers do not move: `from` and `to` are the same rung); "gain": it
   * had, and the ladder is gone down again
   */
  why: "slow" | "trial" | "trial failed" | "proof" | "no gain" | "gain";
  /** the mean frame of the second(s) that decided it, and what it was held against, ms */
  mean: number;
  target: number;
}

/** Seconds of frames that are judged together. */
const WINDOW = 1;
/** A second is slow when its mean frame is this much over what is held to, and easy when this much under. */
const SLOW = 1.15;
const EASY = 0.8;
/** Seconds after a move in which nothing is judged (the move itself costs a frame or two, and the picture settles). */
const SETTLE = 1.5;
/** Seconds at the start in which nothing is judged, and until which one slow second is enough to lower a rung. */
const WARM = 2;
const CALIBRATING = 12;
/** Seconds without a slow one before a rung is given back, at first, and at the most; and how long a trial is watched. */
const PATIENCE = 15;
const MOST_PATIENCE = 240;
const TRIAL = 8;
/** Seconds at the lowest rung and still slow before the page is told a lower level is needed; at the top and never slow, a finer one is possible. */
const STUCK = 20;
const AT_EASE = 45;
/** the share by which frames must be shorter at the foot of the ladder than at its top for the ladder to have been worth going down */
const GAIN = 0.1;
/** Seconds the picture is watched with its levers given back (after it has settled), to see what the ladder gained; and how many seconds at the foot it is set against. */
const PROOF = 4;
const FOOT = 4;

/** The rates screens are made with, ticks a second. */
const RATES = [24, 30, 48, 50, 60, 72, 75, 85, 90, 100, 120, 144, 165, 170, 175, 180, 200, 240, 280, 300, 360, 480, 500];
/** A measured interval set to the nearest rate screens are made with, where it is within 4% of one; else as measured. */
export function snapRefresh(ms: number): number {
  let best = ms;
  let off = 0.04;
  for (const hz of RATES) {
    const tick = 1000 / hz;
    const d = Math.abs(ms - tick) / tick;
    if (d < off) {
      off = d;
      best = tick;
    }
  }
  return Math.max(2, best);
}

/**
 * The screen's own interval. A page that draws slowly is only called when it has finished a frame, so its frames
 * say nothing of how fast the screen is: a sea drawn at thirty a second on a screen of sixty looks, from inside,
 * like a screen of thirty. So the screen is listened to while the page is still starting and nothing is drawn
 * (`listen`): those ticks are the screen's own, and the interval is taken from them. Once the sea is drawn the
 * interval is only ever shortened (a frame that came sooner than believed shows a faster screen), never lengthened.
 */
export class Screen {
  /** milliseconds between two ticks of the screen: sixty a second until it has been heard */
  refresh = 1000 / 60;
  private readonly gaps: number[] = [];
  private last = -1;
  /** `idle`: nothing is drawn on these ticks, so they are the screen's own. */
  tick(now: number, idle = false): void {
    if (this.last >= 0) {
      const gap = now - this.last;
      if (gap > 2 && gap < 250) {
        this.gaps.push(gap);
        if (this.gaps.length > 120) this.gaps.shift();
        if (this.gaps.length >= 20 && this.gaps.length % 5 === 0) {
          const sorted = [...this.gaps].sort((a, b) => a - b);
          if (idle) {
            // While nothing is drawn, the middle gap, set to the nearest rate screens are made with: a tick's own
            // jitter, early and late by turns, does not move it. (The tenth of the way up, used until 9 December
            // 2026, read a screen of 120 a second as one of about 135, for the early ticks are the short ones.)
            this.refresh = snapRefresh(sorted[Math.floor(sorted.length / 2)]!);
          } else {
            // Once the sea is drawn, the middle gap, when it is a screen's own rate, may shorten it: a sea drawn at
            // every tick of a faster screen than was heard (the window moved to another screen). A sea drawn more
            // slowly has longer gaps and moves nothing. (Until the fifth outside review the tenth of the way up was
            // used here too, and its early ticks walked a 120 Hz screen down to 6.3 ms, D5-21.)
            const mid = sorted[Math.floor(sorted.length / 2)]!;
            const rate = snapRefresh(mid);
            if (rate !== mid) this.refresh = Math.min(this.refresh, rate);
          }
        }
      }
    }
    this.last = now;
  }
  /** Listen to the screen until told to stop (the returned function), drawing nothing. */
  listen(): () => void {
    let on = true;
    const heard = (now: number): void => {
      if (!on) return;
      this.tick(now, true);
      requestAnimationFrame(heard);
    };
    requestAnimationFrame(heard);
    return () => {
      on = false;
      this.gaps.length = 0;
      this.last = -1;
    };
  }
  /**
   * Whether a frame is drawn on this tick, when `hold` milliseconds a frame are asked for (0: every tick). Ticks are
   * passed over only where the screen is nearly twice as fast as what is asked or faster, so that the frames come
   * evenly; `since` is the milliseconds since the last frame drawn.
   */
  draws(hold: number, since: number): boolean {
    if (hold <= 0 || this.refresh >= hold * 0.6) return true;
    return since >= hold - this.refresh * 0.5;
  }
}

export class Governor {
  /** the rung of `rungs` the picture is on */
  rung = 0;
  /** the rungs that differ in a lever the governor may move (the whole ladder when all are free; one rung when none is) */
  readonly rungs: readonly Rung[];
  readonly moves: Move[] = [];
  /** what the page should be told, once: that a lower level is needed, or that a finer one could be tried */
  advice?: "lower" | "raise";
  /** the lowest rung it settled on for a minute or more (for what the device is remembered by), and frames too long to be load */
  settled = 0;
  stalls = 0;
  /** the screen's own interval as the page was told it (`Screen`), ms, and the last second's mean frame */
  refresh = 1000 / 60;
  mean = 0;

  private began = -1;
  private sum = 0;
  private n = 0;
  private longSum = 0;
  private longs = 0;
  private windowFrom = 0;
  private slowRun = 0;
  private easyRun = 0;
  private lastMove = -1e9;
  private lastSlow = -1e9;
  private patience = PATIENCE;
  private trial?: { until: number; back: number };
  private stuckSince = -1;
  private easeSince = -1;
  private rungSince = 0;
  /** the rung the going down began from */
  private before?: number;
  /** the last few seconds' mean frames on the rung the picture is on, newest last */
  private readonly recent: number[] = [];
  /** the levers given back to see what the ladder gained: until when, the frames at its foot, the rung to go back to, and the frames seen meanwhile */
  private proof?: { until: number; foot: number; back: number; sum: number; n: number };
  /** the ladder was gone down for nothing: it is not gone down again until the frames have eased of themselves */
  private spent = false;

  /** `target`: milliseconds a frame to hold, 0 for the screen's own. `free`: the levers that may be moved. */
  constructor(private readonly wanted: number, free: Free, start = 0) {
    const rungs: Rung[] = [];
    for (const r of LADDER) {
      const mine = { scale: free.scale ? r.scale : 1, detail: free.detail ? r.detail : 1, density: free.density ? r.density : 1 };
      const last = rungs[rungs.length - 1];
      if (!last || last.scale !== mine.scale || last.detail !== mine.detail || last.density !== mine.density) rungs.push(mine);
    }
    this.rungs = rungs;
    this.rung = Math.min(Math.max(0, start), rungs.length - 1);
  }

  /** The levers as they stand. */
  get levers(): Rung {
    return this.rungs[this.rung]!;
  }
  /** Milliseconds a frame is held to: what was asked for, and never less than the screen can show. */
  get target(): number {
    return Math.max(this.wanted, this.refresh);
  }
  /** True when there is nothing for it to move. */
  get idle(): boolean {
    return this.rungs.length < 2;
  }

  private move(t: number, to: number, why: Move["why"]): Move {
    const m: Move = { t: Math.round(t * 10) / 10, from: this.rung, to, why, mean: Math.round(this.mean * 10) / 10, target: Math.round(this.target * 10) / 10 };
    this.rung = to;
    this.lastMove = t;
    this.rungSince = t;
    this.slowRun = 0;
    this.easyRun = 0;
    this.stuckSince = -1;
    this.easeSince = -1;
    this.recent.length = 0;
    this.moves.push(m);
    if (this.moves.length > 24) this.moves.shift();
    return m;
  }

  /**
   * One frame: `gap` is the milliseconds since the frame before, `now` the page's clock in seconds, `screen` the
   * screen's own interval. Returns a move when a lever is to be changed (the caller changes it), otherwise nothing.
   */
  frame(gap: number, now: number, screen = this.refresh): Move | undefined {
    this.refresh = screen;
    if (this.began < 0) {
      this.began = now;
      this.windowFrom = now;
      return undefined;
    }
    const t = now - this.began;
    // the tab was away, or the machine asleep: what went before says nothing of now
    if (gap > 1000) {
      this.sum = this.n = this.longSum = this.longs = 0;
      this.windowFrom = now;
      this.slowRun = this.easyRun = 0;
      return undefined;
    }
    const target = this.target;
    // a long frame among ordinary ones is a stall: counted, and left out of the load (below)
    if (gap > Math.max(50, target * 4)) {
      this.longSum += Math.min(gap, target * 8);
      this.longs++;
    } else {
      this.sum += Math.min(gap, target * 3);
      this.n++;
    }
    if (now - this.windowFrom < WINDOW) return undefined;
    // (but a second in which three frames or more were that long, or every frame was, is not stalling: it is a
    // sea too heavy for the machine, and those frames are the load)
    if (this.longs >= 3 || (this.longs > 0 && this.n === 0)) {
      this.sum += this.longSum;
      this.n += this.longs;
    } else this.stalls += this.longs;
    this.longSum = this.longs = 0;
    const mean = this.n ? this.sum / this.n : target;
    this.mean = mean;
    this.sum = this.n = 0;
    this.windowFrom = now;
    if (this.idle || t < WARM || t - this.lastMove < SETTLE) return undefined;
    const slow = mean > target * SLOW;
    const easy = mean < target * EASY;
    this.recent.push(mean);
    if (this.recent.length > FOOT) this.recent.shift();
    if (slow) this.lastSlow = t;
    this.slowRun = slow ? this.slowRun + 1 : 0;
    this.easyRun = easy ? this.easyRun + 1 : 0;
    if (t - this.rungSince >= 60) this.settled = Math.max(this.settled, this.rung);
    const last = this.rungs.length - 1;

    // The levers given back for a moment, to see what the ladder gained. The frames at its top are measured now,
    // beside the frames at its foot, and not taken from when the going down began: a page is slower while it is
    // still starting, and a ladder gone down during a start would look as if it had shortened frames that
    // shortened of themselves (seen on 9 December 2026: 30.9 ms as the going down began, 24.2 ms at the foot,
    // and 25 ms at the top once the start was over).
    if (this.proof) {
      this.proof.sum += mean;
      this.proof.n++;
      if (t < this.proof.until) return undefined;
      const { foot, back } = this.proof;
      const top = this.proof.sum / this.proof.n;
      this.proof = undefined;
      this.before = undefined;
      // (the frames have eased of themselves meanwhile: the picture stays given back, and nothing is said of the ladder)
      if (top <= target * SLOW) return undefined;
      if (foot > top * (1 - GAIN)) {
        // What holds this machine back is not what a lever lightens. A coarser picture that is no smoother is the
        // worse of both, so what was taken stays given back, and the ladder is left alone until the frames have
        // eased of themselves. That a lower level is needed has been said.
        this.spent = true;
        return this.move(t, this.rung, "no gain");
      }
      return this.move(t, back, "gain");
    }

    // a rung given back on trial: taken away again at the first slow second, kept once it has held
    if (this.trial) {
      if (slow) {
        const back = this.trial.back;
        this.trial = undefined;
        this.patience = Math.min(MOST_PATIENCE, this.patience * 2);
        return this.move(t, back, "trial failed");
      }
      if (t >= this.trial.until) {
        this.trial = undefined;
        this.patience = PATIENCE;
        // (what is measured against, when it next goes down, is measured afresh)
        this.before = undefined;
      }
      return undefined;
    }

    if (slow) {
      if (this.spent) return undefined;
      const need = t < CALIBRATING ? 1 : 2;
      if (this.slowRun >= need && this.rung < last) {
        if (this.before === undefined) this.before = this.rung;
        // (twice too slow: two rungs at once, and no more)
        return this.move(t, Math.min(last, this.rung + (mean > target * 2 ? 2 : 1)), "slow");
      }
      if (this.rung >= last) {
        if (this.stuckSince < 0) this.stuckSince = t;
        else if (t - this.stuckSince >= STUCK) {
          if (!this.advice) this.advice = "lower";
          // (too much for this device, wherever the levers are put afterwards: what the device is remembered by)
          this.settled = last;
          // The whole ladder was gone down and the picture is still slow. Whether the going down shortened the
          // frames at all is now put to the proof, once (seen on 9 December 2026, where the weight was the number
          // of triangles and a picture at half its pixels took as long as a whole one).
          if (this.before !== undefined && this.before < last && this.recent.length >= FOOT) {
            const foot = this.recent.reduce((a, b) => a + b, 0) / this.recent.length;
            const back = this.rung;
            const m = this.move(t, this.before, "proof");
            this.proof = { until: t + SETTLE + PROOF, foot, back, sum: 0, n: 0 };
            return m;
          }
        }
      }
      return undefined;
    }
    this.stuckSince = -1;
    if (this.spent && t - this.lastSlow >= this.patience) this.spent = false;

    if (this.rung > 0) {
      // Room to give a rung back. Where frames are held to less than the screen shows, room can be seen (easy
      // seconds); where they are held to the screen's own interval it cannot, and only a trial tells.
      const room = this.target > this.refresh * 1.05 ? this.easyRun >= 3 : true;
      if (room && t - this.lastSlow >= this.patience && t - this.lastMove >= this.patience) {
        const back = this.rung;
        const m = this.move(t, this.rung - 1, "trial");
        this.trial = { until: t + TRIAL, back };
        return m;
      }
      return undefined;
    }
    // at the top, and never slow for a good while: a finer level could be tried
    if (this.easeSince < 0) this.easeSince = Math.max(t, this.lastSlow);
    else if (t - Math.max(this.easeSince, this.lastSlow) >= AT_EASE && !this.advice) this.advice = "raise";
    return undefined;
  }

  /** For the page's diagnostics. */
  state(): Record<string, unknown> {
    return { rung: this.rung, of: this.rungs.length, levers: this.levers, targetMs: Math.round(this.target * 10) / 10, screenMs: Math.round(this.refresh * 10) / 10, lastSecondMeanMs: Math.round(this.mean * 10) / 10, stalls: this.stalls, onTrial: !!this.trial, onProof: !!this.proof, waitBeforeTrialS: this.patience, advice: this.advice ?? null, lastMove: this.moves[this.moves.length - 1] ?? null };
  }
}
